import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
const {CompanionSystem}=await import('../src/systems/CompanionSystem.js');
const {MysteryCompanion}=await import('../src/ui/MysteryCompanion.js');
const nav=await import('../src/systems/NavigationCoordinates.js').catch(()=>({}));

test('returning captains never get a replacement box while their existing pet loads',()=>{
  const service=new CompanionSystem({getActiveStorageKey:()=> 'captain-save',data:{level:40}},{accounts:{isGuest:()=>false},storage:{getItem:()=>null}});
  assert.equal(service.phase,'locked');
  service.state={phase:'bonded',revealed:true};service.verified=true;
  assert.equal(service.phase,'bonded');
});

test('the egg box stays beside the vessel with only a small bob on desktop and phones',()=>{
  for(const width of [390,1366]){
    const owner={world:{worldWidth:width,boat:{x:width/2},surfaceY:230},layout:()=>({halfWidth:65}),reduced:false};
    const points=Array.from({length:120},(_,i)=>MysteryCompanion.prototype.boxPose.call({...owner,time:i}));
    assert.ok(Math.max(...points.map(p=>p.x))-Math.min(...points.map(p=>p.x))<=8);
    assert.ok(points.every(p=>p.x>=32&&p.x<=width-32));
  }
});

test('navigation coordinates have a stable random voyage seed and drift smoothly over time',()=>{
  assert.equal(typeof nav.navigationCoordinates,'function');
  const a=nav.navigationCoordinates(2,12345,0),b=nav.navigationCoordinates(2,12345,120000);
  assert.equal(a,nav.navigationCoordinates(2,12345,0));
  assert.notEqual(a,b);
  assert.notEqual(a,nav.navigationCoordinates(2,76543,0));
  assert.match(a,/\d+° \d+' [NS], \d+° \d+' [EW]/);
});
