import test,{after}from'node:test';import assert from'node:assert/strict';import{initializeApp,deleteApp}from'firebase-admin/app';import{getFirestore,FieldValue}from'firebase-admin/firestore';import{sanctuaryAction}from'../sanctuary.js';
if(!process.env.FIRESTORE_EMULATOR_HOST||!/^127\.0\.0\.1:|^localhost:/.test(process.env.FIRESTORE_EMULATOR_HOST))throw Error('An isolated Firestore emulator is required.');
const app=initializeApp({projectId:'demo-starlight-fishing'},'sanctuary-transactions'),db=getFirestore(app);after(()=>deleteApp(app));
test('real Firestore transactions preserve one purchase and one manually collected Gem through concurrent retries',async()=>{
 const uid='sanctuary-emulator-owner',at=Date.UTC(2026,10,29,12),saveRef=db.doc(`captainSaves/${uid}`),stateRef=db.doc(`aquariumSanctuaries/${uid}`);
 for(const collection of ['sanctuaryReceipts','aquariumSanctuaries','captainSaves','players','aquariums']){const docs=await db.collection(collection).get();for(const doc of docs.docs)if(doc.id.startsWith(uid))await doc.ref.delete();}
 const snapshot={coins:5000,gems:1,level:50,unlockedSeas:[1],upgrades:{personalAquarium:2,tackleBox:0},inventory:[{instanceId:'legacy',name:'Old unlabeled fish',type:'fish'}],aquarium:{slottedItemIds:['legacy']}};
 await saveRef.set({snapshot:JSON.stringify(snapshot),revision:1});await db.doc(`players/${uid}`).set({gems:20});
 const request={op:'buy',catalogId:'shoals_pearl_clam',requestId:'same-purchase',revision:1,price:0};
 const results=await Promise.all(Array.from({length:6},()=>sanctuaryAction(db,uid,request,FieldValue,at)));
 assert.ok(results.every(r=>r.gems===16));assert.equal((await db.doc(`players/${uid}`).get()).data().gems,16);assert.equal((await stateRef.get()).data().ownedDecor.shoals_pearl_clam,1);
 await stateRef.update({rewards:[{id:'physical-gem',kind:'gem',amount:1,x:.4,y:.8,createdAt:at}]});
 const revision=(await saveRef.get()).data().revision;
 const collections=await Promise.allSettled(['collect-one','collect-two'].map(requestId=>sanctuaryAction(db,uid,{op:'collect',rewardId:'physical-gem',requestId,revision},FieldValue,at)));
 assert.equal(collections.filter(r=>r.status==='fulfilled').length,1);assert.equal(JSON.parse((await saveRef.get()).data().snapshot).gems,1);assert.equal((await stateRef.get()).data().rewards.length,0);
 const publicView=(await db.doc(`aquariums/${uid}`).get()).data();assert.equal(publicView.sanctuary._secret,undefined);assert.equal(publicView.sanctuary.rewards,undefined);assert.equal(publicView.sanctuary.food,undefined);
});
