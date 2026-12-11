import test from 'node:test';import assert from 'node:assert/strict';
import * as events from '../functions/shared/ShopEvents.js';
import {profilePreviewMarkup} from '../src/ui/PremiumProfile.js';
test('a sale notice is claimed once per account and event in the browser session',()=>{
 assert.equal(typeof events.claimSaleNotice,'function');const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const event={id:'winter',startsAt:100,promotional:true,maxDiscount:50};assert.equal(events.claimSaleNotice(event,'captain',storage),true);assert.equal(events.claimSaleNotice(event,'captain',storage),false);assert.equal(events.claimSaleNotice(event,'other',storage),true);assert.equal(events.claimSaleNotice({...event,startsAt:200},'captain',storage),true);assert.equal(events.claimSaleNotice({...event,promotional:false},'guest',storage),false);
});
test('equipped titles have their own illustrated banner rather than bare colored text',()=>{
 const common=profilePreviewMarkup(null,null,'Captain',{},20,'matching','Voyager'),rare=profilePreviewMarkup(null,null,'Captain',{},20,'matching','Sovereign of the Deep Caves');
 assert.ok(common.includes('angler-title-banner'));assert.ok(rare.includes('data-title-rarity="legendary"'));assert.notEqual(common,rare);
});
