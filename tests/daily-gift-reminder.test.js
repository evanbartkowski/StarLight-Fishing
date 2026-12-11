import test from 'node:test';
import assert from 'node:assert/strict';
import * as reminder from '../src/systems/DailyGiftReminder.js';

test('currency reminders wait for five minutes of active play and stop immediately on claim', () => {
  assert.equal(typeof reminder.DailyGiftActivity, 'function');
  const clock = new reminder.DailyGiftActivity();
  for (let i=0;i<299;i++) clock.advance(1,true,'captain');
  assert.equal(clock.glowing(true),false);
  for (let i=0;i<600;i++) clock.advance(1,false,'captain');
  assert.equal(clock.glowing(true),false,'background, menus and idle time cannot trigger a reminder');
  clock.advance(1,true,'captain');
  assert.equal(clock.glowing(true),true);
  assert.equal(clock.glowing(false),false,'claim removes the reminder without another timer');
  assert.equal(clock.glowing(undefined),false,'unknown server status never pretends a gift is available');
});

test('a different captain starts their own active-play clock and suspended frames do not count', () => {
  assert.equal(typeof reminder.DailyGiftActivity, 'function');
  const clock = new reminder.DailyGiftActivity();
  for (let i=0;i<300;i++) clock.advance(1,true,'first');
  assert.equal(clock.glowing(true),true);
  clock.advance(1,true,'second');
  assert.equal(clock.glowing(true),false);
  clock.advance(600,true,'second');
  assert.equal(clock.glowing(true),false);
  for (const value of [NaN,Infinity,-50]) clock.advance(value,true,'second');
  assert.equal(clock.elapsed,2);
});
