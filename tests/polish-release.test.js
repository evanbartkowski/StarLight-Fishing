import test from 'node:test';
import assert from 'node:assert/strict';

test('atmosphere blends are continuous, bounded and independent of frame rate',async()=>{
 const {AtmosphereBlend}=await import('../src/rendering/AtmosphereBlend.js');
 const day={top:'#ffffff',middle:'#ccddee',horizon:'#aaccee',sunColor:'#ffffff',sunGlow:'#ffffaa',ambientLight:1,isNight:false};
 const night={...day,top:'#000000',ambientLight:.5,isNight:true};
 const a=new AtmosphereBlend(day),b=new AtmosphereBlend(day);a.update(night,1);for(let i=0;i<60;i++)b.update(night,1/60);
 assert.ok(a.value.top!=='#000000'&&a.value.top!=='#ffffff');assert.equal(a.value.top,b.value.top);assert.ok(a.value.nightMix>0&&a.value.nightMix<.2);
 for(let i=0;i<60;i++)a.update(night,1);assert.ok(a.value.ambientLight<.51);assert.ok(a.value.nightMix>.99);
});

test('tip jar collects rounded gold and keeps every remainder instead of losing earnings',async()=>{
 const {roundedTipGold}=await import('../functions/shared/SanctuaryModel.js');
 assert.equal(roundedTipGold(1119),1100);assert.equal(roundedTipGold(999),990);assert.equal(roundedTipGold(19),19);assert.equal(roundedTipGold(NaN),0);
 const {createSanctuary,applySanctuaryAction}=await import('../functions/shared/SanctuaryModel.js');
 const save={coins:0,inventory:[],aquarium:{slottedItemIds:[]}},now=Date.now(),state=createSanctuary(save,now);state.tier=2;state.tipJar={gold:1119,remainder:.4,lastAt:now,totalCollected:0};
 const result=applySanctuaryAction(save,state,{op:'collectTipJar'},now);assert.equal(result.collectedGold,1100);assert.equal(save.coins,1100);assert.equal(state.tipJar.gold,19);assert.equal(state.tipJar.remainder,.4);
});

test('native mermaid artwork uses vector paths and retains saved hair/tail appearance',async()=>{
 const {drawMermaid,setMermaidAssetImage,getMermaidAssetConfig}=await import('../src/rendering/MermaidArtwork.js');
 setMermaidAssetImage(getMermaidAssetConfig('realm_4_sunken_coral_mermaid').src,{width:640,height:384,naturalWidth:640,naturalHeight:384});
 const colors=[],calls=[];let depth=0;
 const gradient={addColorStop(_offset,color){colors.push(color);}};
 const c=new Proxy({save(){depth++;},restore(){depth--;},createLinearGradient(){return gradient;},createRadialGradient(){return gradient;}},{get(o,k){return o[k]||((...args)=>{assert.ok(!args.some(v=>typeof v==='number'&&!Number.isFinite(v)));calls.push(k);});},set(o,k,v){if(k==='fillStyle'||k==='strokeStyle')colors.push(v);o[k]=v;return true;}});
 assert.equal(drawMermaid(c,{shape:'mermaid',id:'realm_4_sunken_coral_mermaid'},1,{hairColor:'#ecafcf',tailColor:'#3377aa'}),true);
 assert.equal(depth,0);assert.ok(calls.includes('bezierCurveTo'));assert.ok(!calls.includes('drawImage'));assert.ok(colors.includes('#ecafcf'));assert.ok(colors.includes('#3377aa'));
});

test('realm freedom scene has bounded nearly invisible links and a completed fade',async()=>{
 const {realmFreedomFrame}=await import('../src/rendering/RealmFreedomScene.js');
 assert.equal(realmFreedomFrame(0).opacity,0);assert.equal(realmFreedomFrame(5).opacity,0);
 const f=realmFreedomFrame(1.2);assert.ok(f.opacity>0&&f.opacity<=.17);assert.ok(f.links<=72);assert.ok(f.separation>0);
});
