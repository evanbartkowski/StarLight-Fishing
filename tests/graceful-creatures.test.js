import test from 'node:test';import assert from 'node:assert/strict';
globalThis.localStorage={getItem:()=>null};
const{Fish}=await import('../src/entities/Fish.js');const{FISH_SPECIES}=await import('../src/data/FishData.js');
test('seahorses stay upright and mermaids glide without eel-like pitching',()=>{
 for(const shape of ['seahorse','mermaid']){
  const species=FISH_SPECIES.find(s=>s.shape===shape),fish=new Fish(species,1500,5000,{shinyChance:0});fish.evasion=null;fish.isDashing=false;
  let pitch=0,step=0;
  for(let i=0;i<480;i++){const{x,y}=fish;fish.update(1000/60,5000,null);pitch=Math.max(pitch,Math.abs(fish.swimAngle));step=Math.max(step,Math.hypot(fish.x-x,fish.y-y));assert.ok(Number.isFinite(fish.x)&&Number.isFinite(fish.y));}
  assert.ok(pitch<=.18,`${shape} should use a gentle upright/gliding pitch, saw ${pitch}`);assert.ok(step<3,`${shape} moves continuously`);
 }
});
