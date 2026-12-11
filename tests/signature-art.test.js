import test from 'node:test';
import assert from 'node:assert/strict';
import * as art from '../src/rendering/GemShopArt.js';
function context(){const calls=[],stack=[];return{calls,stack,ctx:new Proxy({save(){stack.push(1);},restore(){assert.ok(stack.pop());},createLinearGradient(){return{addColorStop(){}};},createRadialGradient(){return{addColorStop(){}};}},{get(o,k){return k in o?o[k]:(...a)=>{assert.ok(a.every(v=>typeof v!=='number'||Number.isFinite(v)));calls.push([k,...a]);};},set(o,k,v){o[k]=v;calls.push([k,v]);return true;}})};}
test('signature companion forms only replace matching species and stay animated with balanced canvas state',()=>{
 assert.equal(typeof art.drawSignatureCompanion,'function');
 const fixtures=[['celestial-voyager','fox'],['eternal-sakura','fox'],['abyssal-sovereign','dragon'],['heavens-embrace','phoenix'],['dreams-of-atlantis','dragon']];
 for(const[id,species]of fixtures){const a=context(),b=context(),wrong=context();assert.equal(art.drawSignatureCompanion(wrong.ctx,id+'-companion',0,0,62,0,'otter'),false);assert.equal(wrong.calls.length,0);assert.equal(art.drawSignatureCompanion(a.ctx,id+'-companion',0,0,62,0,species),true);assert.equal(art.drawSignatureCompanion(b.ctx,id+'-companion',0,0,62,1,species),true);assert.notDeepEqual(a.calls,b.calls);assert.equal(a.stack.length,0);assert.equal(b.stack.length,0);}
});
