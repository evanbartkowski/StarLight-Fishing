import test from 'node:test';import assert from 'node:assert/strict';
import {ENDGAME_UPGRADES} from '../functions/shared/EndgameCatalog.js';
import {ZONE_ALMANAC_DATA} from '../src/data/almanac.config.js';
import {renderEndgameShop} from '../src/ui/EndgameShop.js';
import {endgameBonuses} from '../src/systems/EndgameUpgrades.js';
import {rollCrateLoot,getCrateDropPreview} from '../src/data/CrateData.js';
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
const{ChatManager}=await import('../src/systems/ChatManager.js');
test('legacy prices are doubled from their prior tier and the hidden dominion requires every almanac fish',()=>{
 const ids=['chronosFavor','fortuneForgotten','echoesAbyss','heartOcean','starlightAscension'];[10000000,15000000,22000000,50000000,100000000].forEach((cost,i)=>assert.equal(ENDGAME_UPGRADES[ids[i]].tiers[1].cost,cost));
 assert.ok(ENDGAME_UPGRADES.sevenfoldDominion);const data={level:100,coins:1e9,upgrades:{sevenfoldDominion:1},journal:{}},save={data,getUpgradeLevel:id=>data.upgrades[id]||0};
 assert.equal(endgameBonuses(save).celestialChance,0);let html=renderEndgameShop(save);assert.ok(html.includes('???'));
 for(const z of Object.values(ZONE_ALMANAC_DATA))for(const id of z.speciesIds)data.journal[id]={count:1};assert.equal(endgameBonuses(save).celestialChance,1);assert.equal(endgameBonuses(save).fishValue,7);
 delete data.journal[ZONE_ALMANAC_DATA.sea_7.speciesIds.at(-1)];assert.equal(endgameBonuses(save).fishValue,1);
});
test('crate odds never change because of an old epic pity count',t=>{
 const fresh={data:{cratePityCount:0}},old={data:{cratePityCount:999},save(){}};assert.deepEqual(getCrateDropPreview(1,fresh).rates,getCrateDropPreview(1,old).rates);
 t.mock.method(Math,'random',()=>.5);assert.equal(rollCrateLoot(1,old).grade,'fair');assert.equal(old.data.cratePityCount,999);
});
test('realm previews work in production without changing save data or broadcasting',async()=>{
 const save={data:{level:1}},chat=new ChatManager(save),before=JSON.stringify(save.data);chat.developerCommandsEnabled=false;let called=0;chat.onRealmPreview=()=>{called++;return true;};chat.loadBackend=()=>{throw Error('must stay local');};assert.equal((await chat.sendMessage('/realm7')).success,true);assert.equal(called,1);assert.equal(JSON.stringify(save.data),before);
});
