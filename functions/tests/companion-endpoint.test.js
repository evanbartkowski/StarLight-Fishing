import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { companionAction } from '../index.js';

test('the deployed callable rejects guests and anonymous identities before touching the database', async () => {
  for (const auth of [undefined, { uid: 'guest', token: { firebase: { sign_in_provider: 'anonymous' } } }]) {
    await assert.rejects(companionAction.run({ auth, data: { action: 'hatch' } }), error => error.code === 'unauthenticated');
  }
});
test('Firebase static function discovery includes the permanent companion callable', async () => {
  const manifest = JSON.parse(await readFile(new URL('../functions.yaml', import.meta.url), 'utf8'));
  assert.equal(manifest.endpoints.companionAction?.entryPoint, 'companionAction');
  assert.deepEqual(manifest.endpoints.companionAction?.callableTrigger, {});
  assert.equal(companionAction.__endpoint.platform, 'gcfv2');
});
