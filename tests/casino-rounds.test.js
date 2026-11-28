import test from 'node:test';
import assert from 'node:assert/strict';
import * as rules from '../src/ui/IslandCasino.js';
const {resolveRouletteSpin}=rules;
import {existsSync} from 'node:fs';

test('roulette supports only the four even-money choices and zero loses each one',()=>{
  for(const bet of ['red','black','odd','even']) {
    const zero=resolveRouletteSpin(bet,20,'coins',null,0);assert.equal(zero.payout,0);
    for(let pocket=1;pocket<=36;pocket++) {
      const res=resolveRouletteSpin(bet,20,'coins',null,pocket);
      assert.ok([0,40].includes(res.payout));assert.equal(res.net,res.payout-20);
    }
  }
  for(const bet of ['green','number','invalid'])assert.throws(()=>resolveRouletteSpin(bet,10));
  for(const stake of [0,-1,NaN,Infinity])assert.throws(()=>resolveRouletteSpin('red',stake));
});
test('every visible roulette landing aligns exactly with the selected pocket',()=>{
  const {rouletteLandingRotation,ROULETTE_POCKETS}=rules;assert.equal(typeof rouletteLandingRotation,'function');
  assert.equal(new Set(ROULETTE_POCKETS).size,37);
  for(const previous of [0,1870,9134])for(const pocket of ROULETTE_POCKETS){
    const rotation=rouletteLandingRotation(pocket,previous);
    assert.ok(rotation>=previous+4*360);
    const angle=((rotation+ROULETTE_POCKETS.indexOf(pocket)*360/37)%360+360)%360;
    assert.ok(Math.min(angle,360-angle)<1e-6);
  }
});
test('casino funds and unfinished blackjack settle once across close or reload',async()=>{
  assert.ok(existsSync(new URL('../src/systems/CasinoTable.js',import.meta.url)),'casino settlement module exists');
  const {CasinoTable,recoverCasinoRound}=await import('../src/systems/CasinoTable.js');
  const save={data:{coins:1000,gems:10,stats:{}},save(){this.snapshot=structuredClone(this.data);},spendCoins(n){if(this.data.coins<n)return false;this.data.coins-=n;this.save();return true;},spendGems(){return false;},addCoins(n){this.data.coins+=n;this.save();},addGems(n){this.data.gems+=n;this.save();}};
  const table=new CasinoTable(save);
  assert.throws(()=>table.spin('red',2,'gems',7));assert.equal(save.data.gems,10);
  const win=table.spin('red',50,'coins',7);assert.equal(win.payout,100);assert.equal(save.data.coins,1050);
  const card=rank=>({rank,suit:'S',isRed:false});
  const deck=[card('10'),card('6'),card('7'),card('10'),card('8')];
  table.deal(50,'coins',deck);assert.equal(save.data.coins,1000);assert.ok(save.snapshot.casinoRound);
  save.data=structuredClone(save.snapshot);const result=recoverCasinoRound(save);
  assert.ok(result);assert.equal(save.data.casinoRound,null);const balance=save.data.coins;
  assert.equal(recoverCasinoRound(save),null);assert.equal(save.data.coins,balance);
  assert.throws(()=>table.spin('red',Infinity));assert.equal(save.data.coins,balance);
});

test('the real save loader settles the original blackjack hand and does not replay it',async()=>{
  const storage=new Map();globalThis.localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)};
  const [{SaveSystem},{CasinoTable}]=await Promise.all([import('../src/systems/SaveSystem.js'),import('../src/systems/CasinoTable.js')]);
  const save=new SaveSystem();save.data.level=50;save.checkAchievements();save.data.coins=1000;
  const card=rank=>({rank,suit:'S',isRed:false});
  new CasinoTable(save).deal(50,'coins',[card('10'),card('6'),card('7'),card('9'),card('10')]);
  assert.equal(save.data.coins,950);
  const restored=new SaveSystem();restored.load();assert.equal(restored.data.coins,1050);assert.equal(restored.data.casinoRound,null);
  restored.load();assert.equal(restored.data.coins,1050);
});

test('doubling debits one extra wager and busts cannot replay a settled hand',async()=>{
  const {CasinoTable}=await import('../src/systems/CasinoTable.js');
  const save={data:{coins:1000,gems:0},save(){},spendCoins(n){if(this.data.coins<n)return false;this.data.coins-=n;return true;},addCoins(n){this.data.coins+=n;}};
  const table=new CasinoTable(save),card=rank=>({rank,suit:'S',isRed:false});
  table.deal(50,'coins',['10','10','7','6','9','5'].map(card));
  assert.throws(()=>table.spin('red',50));assert.equal(save.data.coins,950);
  const doubled=table.double();assert.equal(doubled.round.stake,100);assert.equal(doubled.payout,200);assert.equal(save.data.coins,1100);
  assert.throws(()=>table.double());assert.equal(save.data.coins,1100);
  table.deal(50,'coins',['10','6','7','9','10'].map(card));const bust=table.hit();
  assert.equal(bust.result.outcome,'loss');assert.equal(bust.result.playerTotal,27);assert.equal(save.data.coins,1050);assert.equal(table.round,null);
});
