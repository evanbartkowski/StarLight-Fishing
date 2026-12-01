import test from 'node:test';
import assert from 'node:assert/strict';
const { sanctuaryAction, sanctuarySocial } = await import('../sanctuary.js').catch(e => e.code === 'ERR_MODULE_NOT_FOUND' ? {} : Promise.reject(e));
const fv = { serverTimestamp: () => 1 };
function database() {
 const snapshot={coins:5000,gems:1,level:50,unlockedSeas:[1,2,3,4,5,6,7],upgrades:{personalAquarium:2,tackleBox:0},inventory:[{instanceId:'a',id:'minnow',type:'fish'}],aquarium:{slottedItemIds:['a']}};
 const records=new Map([['captainSaves/owner',{snapshot:JSON.stringify(snapshot),revision:1}],['players/owner',{gems:20}]]); let queue=Promise.resolve();
 return {records,doc:path=>path,runTransaction(fn){ const job=queue.then(async()=>{const draft=structuredClone(records); const put=(path,data)=>draft.set(path,{...draft.get(path),...structuredClone(data)});const result=await fn({get:async path=>({exists:draft.has(path),data:()=>structuredClone(draft.get(path))}),set:put,update:put,create(path,data){assert.ok(!draft.has(path));put(path,data);}});records.clear();for(const entry of draft)records.set(...entry);return result;});queue=job.catch(()=>{});return job;}};
}
const at=Date.UTC(2026,10,29,12);
test('account hatch and adult events persist once across retries and stay out of public exhibits',async()=>{
 const db=database();let r=await sanctuaryAction(db,'owner',{op:'get',revision:1,requestId:'life-initial-open'},fv,at);
 const state=db.records.get('aquariumSanctuaries/owner');state.nests=[{id:'account-baby',speciesId:'minnow',createdAt:at,hatchesAt:at+1000,generation:1,parents:[],mutation:null}];
 const request={op:'advance',revision:r.revision,requestId:'hatch-account-baby'};
 r=await sanctuaryAction(db,'owner',request,fv,at+1000);assert.equal(r.sanctuary.events[0].kind,'birth');
 const replay=await sanctuaryAction(db,'owner',request,fv,at+2000);assert.equal(replay.duplicate,true);assert.equal(replay.sanctuary.events.length,1);assert.equal(replay.sanctuary.stats.born,1);
 db.records.get('aquariumSanctuaries/owner').fish['account-baby'].growthBonus=24*3600000;
 r=await sanctuaryAction(db,'owner',{op:'advance',revision:r.revision,requestId:'grow-account-baby'},fv,at+3000);
 assert.deepEqual(r.sanctuary.events.map(e=>e.kind),['birth','adult']);assert.equal(r.sanctuary.stats.raised,1);
 const published=db.records.get('aquariums/owner');assert.ok(published.items.some(i=>i.instanceId==='account-baby'));assert.equal(published.sanctuary.events,undefined);
});
test('sanctuary account purchases serialize, use canonical prices and cannot replay or trust a posted state', async()=>{
 assert.equal(typeof sanctuaryAction,'function');const db=database();
 const input={op:'buy',catalogId:'shoals_pearl_clam',revision:1,requestId:'purchase-clam',now:9e15,state:{rewards:[{kind:'gem',amount:999}]}};
 const [a,b]=await Promise.all([sanctuaryAction(db,'owner',input,fv,at),sanctuaryAction(db,'owner',input,fv,at)]);
 assert.equal(a.gems,16);assert.equal(b.gems,16);assert.equal(JSON.parse(a.snapshot).gems,0);assert.equal(a.sanctuary.ownedDecor.shoals_pearl_clam,1);assert.equal(a.serverNow,at);assert.equal(a.sanctuary._secret,undefined);
 assert.ok(db.records.get('aquariumSanctuaries/owner')._secret); assert.equal(a.sanctuary.rewards.length,0);
 await assert.rejects(sanctuaryAction(db,'owner',{...input,op:'collect'},fv,at),/invalid-argument/);
 await assert.rejects(sanctuaryAction(db,'owner',{...input,requestId:'stale-purchase'},fv,at),/aborted/);
});
test('physical reward collection survives concurrent requests, save tampering, refresh and reversed device clocks',async()=>{
 const db=database();let r=await sanctuaryAction(db,'owner',{op:'get',revision:1,requestId:'initial-open'},fv,at);
 const privateState=db.records.get('aquariumSanctuaries/owner');privateState.rewards=[{id:'real-gem',kind:'gem',amount:1,x:.5,y:.8,createdAt:at}];
 const forged=JSON.parse(r.snapshot);forged.aquarium.sanctuary.rewards.push({id:'fake-gem',kind:'gem',amount:1000});db.records.set('captainSaves/owner',{snapshot:JSON.stringify(forged),revision:r.revision});
 const input={op:'collect',rewardId:'real-gem',revision:r.revision,requestId:'collect-real'};
 const results=await Promise.allSettled([sanctuaryAction(db,'owner',input,fv,at),sanctuaryAction(db,'owner',{...input,requestId:'collect-another'},fv,at)]);
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1);r=results.find(r=>r.status==='fulfilled').value;assert.equal(JSON.parse(r.snapshot).gems,2);
 r=await sanctuaryAction(db,'owner',{op:'collect',rewardId:'fake-gem',revision:r.revision,requestId:'collect-forged'},fv,at-100000);
 assert.equal(JSON.parse(r.snapshot).gems,2);assert.ok(r.sanctuary.lastAt>=at);assert.equal(r.sanctuary.rewards.length,0);
});
test('account settlement removes retired Gold drops without letting stale collection requests pay out',async()=>{
 const db=database();let r=await sanctuaryAction(db,'owner',{op:'get',revision:1,requestId:'open-retired-gifts'},fv,at);
 const state=db.records.get('aquariumSanctuaries/owner');
 state.rewards=[{id:'old-gold',kind:'gold',amount:500},{id:'old-pearl',kind:'pearl',amount:50},{id:'earned-gem',kind:'gem',amount:1}];
 const input={op:'collect',rewardId:'old-gold',revision:r.revision,requestId:'collect-retired-gift'};
 r=await sanctuaryAction(db,'owner',input,fv,at+1);
 assert.equal(JSON.parse(r.snapshot).coins,5000);
 assert.deepEqual(r.sanctuary.rewards.map(r=>r.kind),['gem']);
 const replay=await sanctuaryAction(db,'owner',input,fv,at+2);
 assert.equal(JSON.parse(replay.snapshot).coins,5000);
 r=await sanctuaryAction(db,'owner',{op:'collect',rewardId:'earned-gem',revision:r.revision,requestId:'collect-kept-gem'},fv,at+3);
 assert.equal(JSON.parse(r.snapshot).gems,2);
});
test('likes, visitor counts and visitor feeding are persistent, isolated and daily limited',async()=>{
 const db=database();await sanctuaryAction(db,'owner',{op:'get',revision:1,requestId:'initial-open'},fv,at);
 await sanctuarySocial(db,'guest','owner','visit',fv,at);await sanctuarySocial(db,'guest','owner','visit',fv,at);
 await sanctuarySocial(db,'guest','owner','like',fv,at);await sanctuarySocial(db,'guest','owner','like',fv,at);
 let state=db.records.get('aquariumSanctuaries/owner');assert.equal(state.stats.visitors,1);assert.equal(state.stats.likes,1);
 await sanctuarySocial(db,'guest','owner','visitorFeed',fv,at);await assert.rejects(sanctuarySocial(db,'guest','owner','visitorFeed',fv,at),/resource-exhausted/);
 await assert.rejects(sanctuarySocial(db,'guest','owner','collect',fv,at),/invalid-argument/);
 await assert.rejects(sanctuarySocial(db,'owner','owner','like',fv,at),/invalid-argument/);
 assert.equal(db.records.get('aquariumSanctuaries/owner').rewards.length,0);
});
test('back-to-back account meals are atomic, consume stock per tap and replay exactly once',async()=>{
 const db=database();let r=await sanctuaryAction(db,'owner',{op:'get',revision:1,requestId:'feed-initial-open'},fv,at);const meals=Array.from({length:5},()=>({foodId:'basic',fishIds:['a']})),request={op:'feed',meals,revision:r.revision,requestId:'five-fast-taps'};const results=await Promise.all([sanctuaryAction(db,'owner',request,fv,at),sanctuaryAction(db,'owner',request,fv,at)]);assert.equal(results.at(-1).sanctuary.food.basic,5);r=results.at(-1);r=await sanctuaryAction(db,'owner',{op:'feed',foodId:'basic',fishIds:['a'],revision:r.revision,requestId:'immediate-next-tap'},fv,at+1);assert.equal(r.sanctuary.food.basic,4);assert.equal(JSON.parse(r.snapshot).gems,1);await assert.rejects(sanctuaryAction(db,'owner',{...request,meals:[{foodId:'breeding',fishIds:['a']}]},fv,at),/invalid-argument/);
});
test('receipts created before music and dragging still recover without accepting changed placement payloads',async()=>{
 const db=database(),request={op:'buy',catalogId:'shoals_pearl_clam',revision:1,requestId:'legacy-receipt'};let r=await sanctuaryAction(db,'owner',request,fv,at);
 const{legacySanctuarySignature}=await import('../shared/SanctuaryRequests.js');db.records.get('sanctuaryReceipts/owner_legacy-receipt').signature=legacySanctuarySignature(request);
 r=await sanctuaryAction(db,'owner',request,fv,at+1);assert.equal(r.duplicate,true);assert.equal(r.sanctuary.ownedDecor.shoals_pearl_clam,1);
 await assert.rejects(sanctuaryAction(db,'owner',{...request,position:{x:.4,y:.5}},fv,at+2),/invalid-argument/);
});
