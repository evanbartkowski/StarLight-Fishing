import test from 'node:test';import assert from 'node:assert/strict';
import {readCaptainAppearances} from '../profileAppearance.js';
function database(records){return{doc:path=>({get:async()=>({exists:records.has(path),data:()=>records.get(path)})})};}
test('public scoreboard appearances use canonical saves and paid wallet ownership without exposing private data',async()=>{
 const records=new Map([
 ['leaderboard/captain',{username:'Captain'}],
 ['captainSaves/captain',{snapshot:JSON.stringify({coins:99999,achievements:{secret:{unlocked:true},locked:{unlocked:false}},private:'secret',profileCosmetics:['chart-of-stars','silver'],profileCustomization:{border:'silver',background:'chart-of-stars'},premiumLoadout:{profile:'sunlit-court-profile',title:'drowned-crown-title'},appearance:{coat:'#ef4444',skin:'<script>',password:'secret'}})}],
 ['players/captain',{cosmetics:['premium:sunlit-court-profile'],gems:999,private:'wallet'}]
 ]);
 let result=await readCaptainAppearances(database(records),{ids:['captain','captain']});assert.equal(Object.keys(result).length,1);assert.equal(result.captain.achievementCount,1);assert.equal(result.captain.profile,'sunlit-court-profile');assert.equal(result.captain.borderStyle,'silver');assert.equal(result.captain.title,undefined);assert.equal(result.captain.appearance.coat,'#ef4444');assert.equal(result.captain.appearance.skin,undefined);assert.ok(!JSON.stringify(result).includes('secret'));assert.ok(!JSON.stringify(result).includes('999'));
 records.get('players/captain').cosmetics=[];result=await readCaptainAppearances(database(records),{ids:['captain']});assert.equal(result.captain.background,'chart-of-stars');assert.equal(result.captain.profile,undefined);
});
test('appearance lookup rejects path injection and oversized reads, and excludes private unranked captains',async()=>{
 const db=database(new Map([['captainSaves/private',{snapshot:'{"profileCosmetics":["silver"]}'}]]));
 for(const ids of [['../private'],Array.from({length:51},(_,i)=>'captain'+i),null])await assert.rejects(readCaptainAppearances(db,{ids}),/invalid-argument/);
 assert.deepEqual(await readCaptainAppearances(db,{ids:['private']}),{});
});
