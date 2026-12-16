import { sanctuaryRequestSignature, legacySanctuarySignature } from './shared/SanctuaryRequests.js';
import { randomBytes, createHmac } from 'node:crypto';
import { createSanctuary, advanceSanctuary, applySanctuaryAction, ownerSanctuaryView, unlockSanctuaryMilestones } from './shared/SanctuaryModel.js';
import { UPGRADE_DEFINITIONS } from './shared/UpgradesData.js';
import { publicAquarium } from './shared/AquariumDisplay.js';

function parsePlainSnapshot(raw) {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('failed-precondition');
    return parsed;
  } catch {
    throw new Error('failed-precondition');
  }
}

export async function sanctuaryAction(db, uid, input, fieldValue, now = Date.now()) {
 if (!uid || !/^[\w-]{8,80}$/.test(input?.requestId || '')) throw new Error('invalid-argument');
 const signature=sanctuaryRequestSignature(input);
 return db.runTransaction(async tx=>{
  const saveRef=db.doc(`captainSaves/${uid}`), stateRef=db.doc(`aquariumSanctuaries/${uid}`), walletRef=db.doc(`players/${uid}`), receiptRef=db.doc(`sanctuaryReceipts/${uid}_${input.requestId}`), aquariumRef=db.doc(`aquariums/${uid}`), profileRef=db.doc(`captainProfiles/${uid}`);
  const [saved,stored,wallet,receipt,aquariumSnap,profileSnap]=await Promise.all([tx.get(saveRef),tx.get(stateRef),tx.get(walletRef),tx.get(receiptRef),tx.get(aquariumRef),tx.get(profileRef)]);
  const data=saved.data();if(!data)throw new Error('failed-precondition');
  const paid=Math.max(0,wallet.data()?.gems || 0);
  if(receipt.exists){if(receipt.data().signature!==signature&&!(input.meals===undefined&&input.anchors===undefined&&input.position===undefined&&receipt.data().signature===legacySanctuarySignature(input)))throw new Error('invalid-argument');return {snapshot:data.snapshot,revision:data.revision,gems:paid,serverNow:now,sanctuary:ownerSanctuaryView(stored.data()),duplicate:true};}
  if(data.revision!==input.revision)throw new Error('aborted');
  const snapshot=parsePlainSnapshot(data.snapshot);snapshot.aquarium ||= {};
  // The first migration accepts only the old display selection/styles. Every
  // subsequent care, gene, nursery and reward record comes from our private doc.
  delete snapshot.aquarium.sanctuary;
  if(stored.exists)snapshot.aquarium.sanctuary=stored.data();
  const state=createSanctuary(snapshot,now);delete snapshot.aquarium.sanctuary;
  state.tier=Math.max(state.tier,Math.min(6,snapshot.upgrades?.personalAquarium||0));
  state.stats.tips=Math.max(state.stats.tips||0,aquariumSnap.data()?.tipCount||0);
  state._secret ||= randomBytes(32).toString('hex');
  const random=key=>createHmac('sha256',state._secret).update(key).digest().readUInt32BE(0)/4294967296;
  advanceSanctuary(snapshot,state,now,{allowGems:true,random});
  const earned=Math.max(0,Number.isSafeInteger(snapshot.gems)?snapshot.gems:0);
  snapshot.gems=earned+paid;
  const result=applySanctuaryAction(snapshot,state,input,Math.max(now,state.lastAt),{allowGems:true,random,inventoryCapacity:UPGRADE_DEFINITIONS.tackleBox.tiers[snapshot.upgrades?.tackleBox||0]?.capacity||15});
  unlockSanctuaryMilestones(snapshot,state);
  const total=snapshot.gems, spent=Math.max(0,earned+paid-total), paidSpent=Math.max(0,spent-earned);
  snapshot.gems=total>=earned+paid ? earned+(total-earned-paid) : Math.max(0,earned-spent);
  const gems=paid-paidSpent;
  state.revision=(state.revision||0)+1;
  snapshot.aquarium.sanctuary=ownerSanctuaryView(state); snapshot.aquarium.bankedVisitorTips=0;
  const captainName = profileSnap?.data()?.username || aquariumSnap?.data()?.username || data.username;
  const response={snapshot:JSON.stringify(snapshot),revision:data.revision+1,gems,serverNow:now,sanctuary:ownerSanctuaryView(state),...result};
  tx.set(stateRef,state);tx.update(saveRef,{snapshot:response.snapshot,revision:response.revision,updatedAt:fieldValue.serverTimestamp()});
  if(paidSpent)tx.set(walletRef,{gems,updatedAt:fieldValue.serverTimestamp()},{merge:true});
  tx.create(receiptRef,{signature,uid,createdAt:fieldValue.serverTimestamp()});
  tx.set(db.doc(`aquariums/${uid}`),{...publicAquarium(snapshot,captainName),saveRevision:response.revision,updatedAt:fieldValue.serverTimestamp()},{merge:true});
  return response;
 });
}

export async function sanctuarySocial(db, uid, host, action, fieldValue, now=Date.now()) {
 if(!uid||uid===host||!['visit','like','visitorFeed'].includes(action)||!/^[\w -]{1,128}$/.test(host||''))throw new Error('invalid-argument');
 return db.runTransaction(async tx=>{
  const day=Math.floor(now/86400000), ref=db.doc(`aquariumSanctuaries/${host}`), marker=db.doc(`sanctuaryVisitors/${host}_${uid}`), dailyRef=db.doc(`sanctuaryFeeding/${uid}_${day}`);
  const [stored,previous,daily,saved]=await Promise.all([tx.get(ref),tx.get(marker),tx.get(dailyRef),tx.get(db.doc(`captainSaves/${host}`))]);
  if(!stored.exists&&!saved.exists)return {visitors:0,likes:0};
  let snapshot;if(!stored.exists){snapshot=parsePlainSnapshot(saved.data().snapshot);if(snapshot.aquarium)delete snapshot.aquarium.sanctuary;}
  const state=stored.exists?stored.data():createSanctuary(snapshot,now), seen=previous.data()||{}, fed=daily.data()||{hosts:[]};
  if(action==='visitorFeed'&&(fed.hosts.includes(host)||fed.hosts.length>=3))throw new Error('resource-exhausted');
  if(seen.day!==day){state.stats.visitors=(state.stats.visitors||0)+1;seen.day=day;}
  if(action==='like'&&!seen.liked){state.stats.likes=(state.stats.likes||0)+1;seen.liked=true;}
  if(action==='visitorFeed'){
   for(const care of Object.values(state.fish)){care.hunger=Math.min(1,care.hunger+.15);care.happiness=Math.min(1,care.happiness+.08);}
   tx.set(dailyRef,{hosts:[...fed.hosts,host],day,uid,updatedAt:fieldValue.serverTimestamp()});
  }
  tx.set(marker,seen);tx.set(ref,state);
  return {visitors:state.stats.visitors,likes:state.stats.likes,liked:!!seen.liked,canFeed:!fed.hosts.includes(host)&&fed.hosts.length<3&&action!=='visitorFeed'};
 });
}
