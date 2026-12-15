import test,{before,after,beforeEach} from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,getDocs,collection,query,limit,serverTimestamp,writeBatch} from 'firebase/firestore';
import {getDocs as getQueryDocs,getFirestore,connectFirestoreEmulator} from 'firebase/firestore/lite';
import {initializeApp,deleteApp} from 'firebase/app';
import {buildLeaderboardQuery} from '../src/systems/LeaderboardFirebase.js';
if(!process.env.FIRESTORE_EMULATOR_HOST)throw Error('These tests require the isolated Firestore emulator');
globalThis.localStorage={getItem:()=>null};const{publicScore}=await import('../src/systems/LeaderboardManager.js');
const identity={username:'Captain',createdAt:123},data={level:10,xp:50,coins:125,stats:{totalFishCaught:7},weeklyDerby:{weekId:2969,challengeId:'heaviest_catch',score:12.7,bestCatchName:'Royal Glass Nautilus'}};
let env,queryApp;
before(async()=>{env=await initializeTestEnvironment({projectId:'demo-starlight-fishing',firestore:{rules:await readFile('firestore.rules','utf8')}});});
after(async()=>{await env?.cleanup();if(queryApp)await deleteApp(queryApp);});
beforeEach(async()=>{await env.clearFirestore();await env.withSecurityRulesDisabled(async ctx=>{const score=publicScore(identity,{...data,weeklyDerby:null});await setDoc(doc(ctx.firestore(),'leaderboard','captain-a'),{...score,updatedAt:serverTimestamp()});});});
test('payment records are server-only and wallets are owner-readable but never client writable',async()=>{
 const owner=env.authenticatedContext('owner').firestore(), stranger=env.authenticatedContext('stranger').firestore();
 await env.withSecurityRulesDisabled(async ctx=>setDoc(doc(ctx.firestore(),'players','owner'),{gems:12}));
 await assertSucceeds(getDoc(doc(owner,'players','owner')));
 await assertFails(getDoc(doc(stranger,'players','owner')));
 await assertFails(setDoc(doc(owner,'players','owner'),{gems:9999}));
 for(const name of ['stripeReceipts','stripeProducts','stripeEvents','gemCheckouts','gemShopOrders','gemShopClaims','gemPassClaimReceipts']){
  await assertFails(getDoc(doc(owner,name,'owner')));
  await assertFails(setDoc(doc(owner,name,'owner'),{uid:'owner',fulfilled:true}));
 }
});

test('real post-dive score payloads can create and update their own leaderboard row',async()=>{
 const db=env.authenticatedContext('captain-a').firestore(),score={...publicScore(identity,data),updatedAt:serverTimestamp()};
 await assertSucceeds(setDoc(doc(db,'leaderboard','captain-a'),score));
 await assertSucceeds(setDoc(doc(env.authenticatedContext('new-captain').firestore(),'leaderboard','new-captain'),score));
 const row=(await getDoc(doc(db,'leaderboard','captain-a'))).data();assert.equal(row.weeklyDerby.score,12.7);
});
test('ownership, immutable identity and strict derby validation remain enforced',async()=>{
 const db=env.authenticatedContext('captain-a').firestore(),ref=doc(db,'leaderboard','captain-a'),base={...publicScore(identity,{...data,weeklyDerby:null}),updatedAt:serverTimestamp()};
 await assertFails(setDoc(doc(env.unauthenticatedContext().firestore(),'leaderboard','guest'),base));
 await assertFails(setDoc(doc(env.authenticatedContext('captain-b').firestore(),'leaderboard','captain-a'),base));
 for(const change of [{username:'SomeoneElse'},{createdAt:456},{admin:true},{coins:-1}])await assertFails(setDoc(ref,{...base,...change}));
 const valid=data.weeklyDerby;
 for(const change of [{weekId:-1},{weekId:1.5},{challengeId:'invented'},{score:-1},{score:Infinity},{score:NaN},{bestCatchName:'x'.repeat(61)},{uid:'other'}])await assertFails(setDoc(ref,{...base,weeklyDerby:{...valid,...change}}));
});
test('guests retain bounded public scoreboard reads while unbounded lists are denied',async()=>{
 const db=env.unauthenticatedContext().firestore();assert.equal((await assertSucceeds(getDocs(query(collection(db,'leaderboard'),limit(100))))).size,1);
 await assertFails(getDocs(collection(db,'leaderboard')));
});
test('the native derby query includes low-level leaders and filters other weeks and challenges',async()=>{
 await env.withSecurityRulesDisabled(async ctx=>{
  const db=ctx.firestore(),batch=writeBatch(db),base={...publicScore(identity,data),updatedAt:serverTimestamp()};
  for(let i=0;i<110;i++)batch.set(doc(db,'leaderboard',`higher-level-${i}`),{...base,level:100+i,weeklyDerby:{...base.weeklyDerby,weekId:2968,score:9999}});
  for(const[id,level,score,challengeId]of[['low-level-derby',1,1000,'heaviest_catch'],['high-level-small',999,5,'heaviest_catch'],['wrong-challenge',1000,9999,'golden_haul']])batch.set(doc(db,'leaderboard',id),{...base,level,weeklyDerby:{...base.weeklyDerby,score,challengeId}});
  await batch.commit();
 });
 queryApp=initializeApp({projectId:'demo-starlight-fishing'},'derby-query-test');const db=getFirestore(queryApp),[host,port]=process.env.FIRESTORE_EMULATOR_HOST.split(':');connectFirestoreEmulator(db,host,Number(port));
 const result=await assertSucceeds(getQueryDocs(buildLeaderboardQuery(db,'derby',{weekId:2969,id:'heaviest_catch'})));
 assert.deepEqual(result.docs.map(d=>d.id),['low-level-derby','high-level-small']);
});

test('all native scoreboard modes return the leading fifty captains',async()=>{
 await env.withSecurityRulesDisabled(async ctx=>{
  const db=ctx.firestore(),batch=writeBatch(db);
  for(let i=1;i<=70;i++)batch.set(doc(db,'leaderboard',`rank-${i}`),{...publicScore({username:`Captain${i}`,createdAt:i},{...data,level:i,coins:i*100,weeklyDerby:{...data.weeklyDerby,score:i}}),updatedAt:serverTimestamp()});
  await batch.commit();
 });
 const db=getFirestore(queryApp);
 for(const mode of ['level','money','derby']){
  const result=await getQueryDocs(buildLeaderboardQuery(db,mode,{weekId:2969,id:'heaviest_catch'}));
  assert.equal(result.size,50);assert.equal(result.docs[0].id,'rank-70');assert.equal(result.docs.at(-1).id,'rank-21');
 }
 assert.equal((await getQueryDocs(buildLeaderboardQuery(db,'level',null,100))).size,71,'Aquarium directory retains its separate larger query');
});
