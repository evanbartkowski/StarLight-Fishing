import test from 'node:test';import assert from 'node:assert/strict';import {aquariumLinkTarget} from '../src/systems/FleetLinks.js';
test('radio aquarium links decode supported identities and isolate additional URL parameters',()=>{
 assert.equal(aquariumLinkTarget('Visit https://starlightfishing.com/?aquarium=Real%20Captain&other=value#reef'),'Real Captain');
 assert.equal(aquariumLinkTarget('?aquarium=uid_123-abc'),'uid_123-abc');
});
test('malformed or unsafe radio links remain plain text without throwing',()=>{
 for(const value of ['?aquarium=%','?aquarium=%E0%A4','?aquarium=%3Cscript%3E','?aquarium=Captain%0AImpostor','?aquarium='+('a'.repeat(129)),'no link',null])assert.equal(aquariumLinkTarget(value),null);
});
