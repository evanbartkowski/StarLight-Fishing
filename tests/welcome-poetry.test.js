import test from 'node:test';
import assert from 'node:assert/strict';
import { WELCOME_POEMS, drawWelcomePoem } from '../src/ui/WelcomePoetry.js';

function memoryStorage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

test('welcome poetry offers a large collection of complete, distinct short poems', () => {
  assert.ok(WELCOME_POEMS.length >= 60);
  assert.equal(new Set(WELCOME_POEMS.map(poem => poem.id)).size, WELCOME_POEMS.length);
  assert.equal(new Set(WELCOME_POEMS.map(poem => poem.lines.join('\n'))).size, WELCOME_POEMS.length);
  for (const poem of WELCOME_POEMS) {
    assert.ok(poem.lines.length >= 2 && poem.lines.length <= 4, poem.id);
    assert.ok(poem.lines.every(line => typeof line === 'string' && line.trim()), poem.id);
  }
});

test('reloads draw every poem before repeating and never repeat at the deck boundary', () => {
  const storage = memoryStorage(), selections = [];
  for (let index = 0; index < WELCOME_POEMS.length * 3; index++) {
    selections.push(drawWelcomePoem(storage, () => .37).id);
  }
  for (let index = 0; index < selections.length; index += WELCOME_POEMS.length) {
    assert.equal(new Set(selections.slice(index, index + WELCOME_POEMS.length)).size, WELCOME_POEMS.length);
  }
  for (let index = 1; index < selections.length; index++) assert.notEqual(selections[index], selections[index - 1]);
});

test('malformed or obsolete saved decks recover without losing the poem', () => {
  for (const raw of ['{broken', 'null', '[]', '{"remaining":["lost-id",null,"lost-id"]}', '{"remaining":"bad"}']) {
    const storage = memoryStorage();
    storage.getItem = () => raw;
    assert.ok(WELCOME_POEMS.includes(drawWelcomePoem(storage, () => .2)), raw);
  }
});

test('poetry still renders when browser storage is unavailable', () => {
  const unavailable = {getItem() {throw Error('blocked');},setItem() {throw Error('blocked');}};
  assert.ok(WELCOME_POEMS.includes(drawWelcomePoem(unavailable, () => .8)));
  assert.ok(WELCOME_POEMS.includes(drawWelcomePoem(undefined, () => .1)));
});
