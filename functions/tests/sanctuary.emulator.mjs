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
test('real Firestore rapid feeding is replay-safe and music and drag placement persist in the public exhibit',async()=>{
 const uid='sanctuary-emulator-polish',at=Date.UTC(2026,10,29,17),saveRef=db.doc(`captainSaves/${uid}`),stateRef=db.doc(`aquariumSanctuaries/${uid}`);
 const snapshot={coins:5000,gems:1,level:50,unlockedSeas:[1],upgrades:{personalAquarium:2},inventory:[{instanceId:'minnow',id:'minnow',type:'fish'}],aquarium:{slottedItemIds:['minnow']}};
 await saveRef.set({snapshot:JSON.stringify(snapshot),revision:1});await db.doc(`players/${uid}`).set({gems:20});await stateRef.delete();
 const receipts=await db.collection('sanctuaryReceipts').where('uid','==',uid).get();for(const doc of receipts.docs)await doc.ref.delete();
 let r=await sanctuaryAction(db,uid,{op:'get',requestId:'polish-open',revision:1},FieldValue,at);
 const input={op:'feed',meals:Array.from({length:4},()=>({foodId:'basic',fishIds:['minnow']})),requestId:'same-rapid-meals',revision:r.revision};
 const results=await Promise.all(Array.from({length:6},()=>sanctuaryAction(db,uid,input,FieldValue,at)));
 assert.ok(results.every(r=>r.sanctuary.food.basic===6));r=results[0];
 r=await sanctuaryAction(db,uid,{op:'feed',foodId:'basic',fishIds:['minnow'],requestId:'immediate-meal',revision:r.revision},FieldValue,at+1);assert.equal(r.sanctuary.food.basic,5);
 r=await sanctuaryAction(db,uid,{op:'music',catalogId:'blue_depths',price:0,requestId:'unlock-music',revision:r.revision},FieldValue,at+2);
 assert.equal(r.gems,17);assert.equal(JSON.parse(r.snapshot).gems,0);assert.equal(r.sanctuary.musicId,'blue_depths');assert.ok(r.sanctuary.ownedMusic.includes('blue_depths'));
 r=await sanctuaryAction(db,uid,{op:'layout',placements:r.sanctuary.placements,anchors:{minnow:{x:.3,y:.45}},requestId:'drag-resident',revision:r.revision},FieldValue,at+3);
 const display=(await db.doc(`aquariums/${uid}`).get()).data().sanctuary;assert.equal(display.musicId,'blue_depths');assert.deepEqual(display.anchors.minnow,{x:.3,y:.45});assert.equal(display.ownedMusic,undefined);
 const balance=r.gems;r=await sanctuaryAction(db,uid,{op:'music',catalogId:'blue_depths',requestId:'free-reselection',revision:r.revision},FieldValue,at+4);assert.equal(r.gems,balance);assert.equal((await stateRef.get()).data().food.basic,5);
});
