import test from 'node:test';import assert from 'node:assert/strict';import {CasinoTable} from '../src/systems/CasinoTable.js';
test('casino career records distinguish profit, loss and returned stakes by currency',()=>{
 const save={data:{coins:100,gems:20},save(){}};const table=new CasinoTable(save);table.spin('red',10,'coins',1);table.spin('black',7,'coins',1);table.spin('red',3,'gems',1);
 assert.equal(save.data.stats?.casino?.coins?.won,10);assert.equal(save.data.stats.casino.coins.lost,7);assert.equal(save.data.stats.casino.coins.wagered,17);assert.equal(save.data.stats.casino.gems.won,3);assert.equal(save.data.stats.casino.gems.rounds,1);assert.equal(table.finish(),null);assert.equal(save.data.stats.casino.coins.rounds,2);
});
