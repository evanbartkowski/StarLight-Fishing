import test from 'node:test';
import assert from 'node:assert/strict';
import * as artwork from '../src/rendering/SeahorseArtwork.js';

test('seahorse fins propel while the head and prehensile tail move smoothly',()=>{
 assert.equal(typeof artwork.seahorsePose,'function','seahorses need independent fin, neck and tail articulation');
 let previous=artwork.seahorsePose(0),finTravel=0,tailTravel=0;
 for(let i=1;i<=720;i++){
  const pose=artwork.seahorsePose(i/60);
  for(const value of Object.values(pose))assert.ok(Number.isFinite(value));
  assert.ok(Math.abs(pose.head)<.07,'the horse head should remain readable and upright');
  assert.ok(Math.abs(pose.curl-previous.curl)<.12,'the tail must curl without snapping');
  assert.ok(Math.abs(pose.flutter-previous.flutter)<.35,'fin strokes must be continuous');
  finTravel+=Math.abs(pose.flutter-previous.flutter);tailTravel+=Math.abs(pose.curl-previous.curl);previous=pose;
 }
 assert.ok(finTravel>tailTravel*4,'fast fin strokes and a slow tail create distinct motion');
});
test('reduced-motion seahorses hold one stable pose and invalid clocks stay safe',()=>{
 assert.equal(typeof artwork.seahorsePose,'function');
 assert.deepEqual(artwork.seahorsePose(0,true),artwork.seahorsePose(100,true));
 for(const clock of [NaN,Infinity,undefined])for(const value of Object.values(artwork.seahorsePose(clock)))assert.ok(Number.isFinite(value));
});
