import test from 'node:test';
import assert from 'node:assert/strict';
import * as art from '../src/rendering/GemShopArt.js';
import {Hook} from '../src/entities/Hook.js';
function context(){const log=[],state=[];const c=new Proxy({log,save(){state.push(1);},restore(){assert.ok(state.pop());},createRadialGradient(){return{addColorStop(){}};},createLinearGradient(){return{addColorStop(){}};}},{get(o,k){return k in o?o[k]:(...args)=>{assert.ok(args.every(v=>typeof v!=='number'||Number.isFinite(v)));log.push([k,...args]);};},set(o,k,v){o[k]=v;log.push([k,v]);return true;}});return{c,log,state};}
test('equipped line colors preserve the original rod-to-hook curve and cannot alter handling',()=>{
 const h=new Hook();Object.assign(h,{x:170,y:900,vx:80,state:'DESCENDING',lineWaveTimer:2});const before={x:h.x,y:h.y,vx:h.vx};const base=context();h.renderLine(base.c,90,30,600);const original=base.log.find(x=>x[0]==='quadraticCurveTo');
 h.saveSystem={data:{ownedPremiumCosmetics:['moonlit-reverie-line'],premiumLoadout:{line:'moonlit-reverie-line'}}};const custom=context();h.renderLine(custom.c,90,30,600);
 assert.deepEqual(custom.log.find(x=>x[0]==='quadraticCurveTo'),original);assert.ok(custom.log.some(x=>x[0]==='strokeStyle'&&x[1]==='#dbedff'));assert.deepEqual({x:h.x,y:h.y,vx:h.vx},before);assert.equal(custom.state.length,0);
});
test('moment renderers reject wrong-slot cosmetics and finish without leaving canvas state behind',()=>{
 assert.equal(typeof art.drawCosmeticMoment,'function');
 const {c,log,state}=context();assert.equal(art.drawCosmeticMoment(c,'moonlit-reverie-line','catch',30,50,60,.4),false);assert.equal(log.length,0);
 for(const type of ['catch','treasure'])for(const theme of ['moonlit-reverie','ember-overture','aurora-depths'])for(const phase of [0,.2,.75,1]){assert.equal(art.drawCosmeticMoment(c,`${theme}-${type}`,type,30,50,60,phase),true);assert.equal(state.length,0);}
});
