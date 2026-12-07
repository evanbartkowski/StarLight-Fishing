import test from 'node:test';
import assert from 'node:assert/strict';
const { leaveWelcome } = await import('../src/ui/WelcomeTransition.js').catch(()=>({}));
class Welcome extends EventTarget {
  constructor(){super();this.style={};this.classes=new Set();this.classList={add:name=>this.classes.add(name),contains:name=>this.classes.has(name)};this.attributes={};}
  setAttribute(key,value){this.attributes[key]=value;}
}
function transition(element,propertyName='opacity') { const event=new Event('transitionend');Object.defineProperty(event,'propertyName',{value:propertyName});element.dispatchEvent(event); }
test('sailing unlocks input immediately and finishes on its own opacity transition',async()=>{
  assert.equal(typeof leaveWelcome,'function');
  const element=new Welcome(),done=leaveWelcome(element,{reducedMotion:false});
  assert.equal(element.inert,true);assert.equal(element.attributes['aria-hidden'],'true');assert.ok(element.classes.has('welcome-overlay-hidden'));
  transition(element,'transform');assert.notEqual(element.style.display,'none');
  transition(element);await done;assert.equal(element.style.display,'none');
});
test('reduced-motion sailing has no timed pause',async()=>{
  assert.equal(typeof leaveWelcome,'function');
  const element=new Welcome(),done=leaveWelcome(element,{reducedMotion:true});
  assert.equal(element.style.display,'none');await done;
});
test('an interrupted transition still finishes and repeated launch requests share one handoff',async t=>{
  assert.equal(typeof leaveWelcome,'function');t.mock.timers.enable({apis:['setTimeout']});
  const element=new Welcome(),first=leaveWelcome(element,{reducedMotion:false}),again=leaveWelcome(element,{reducedMotion:false});
  assert.equal(first,again);t.mock.timers.tick(220);await first;assert.equal(element.style.display,'none');
});
test('reopening account entry during departure cannot be hidden by an old completion',async()=>{
  assert.equal(typeof leaveWelcome,'function');const element=new Welcome(),done=leaveWelcome(element,{reducedMotion:false});
  element.classes.delete('welcome-overlay-hidden');element.style.display='flex';element.inert=false;
  transition(element);await done;assert.equal(element.style.display,'flex');assert.equal(element.inert,false);
});
