import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';

const browser=await chromium.launch({channel:'msedge',headless:true});
try {
 const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('console',message=>{if(message.type()==='error'&&/render|GameLoop|drawVessel/i.test(message.text()))errors.push(message.text());});
 await page.route(/googleapis\.com|cloudfunctions\.net/,route=>route.abort());
 await page.goto(process.env.GAME_TEST_URL||'http://127.0.0.1:5173/');
 const result=await page.evaluate(async()=>{
  const [{Fish},{FISH_SPECIES},{isEnhancedFishShape},{OceanWorld},{specimen},{drawCatchCard},{catchCardProfile},{getSeaById}]=await Promise.all([
   import('/src/entities/Fish.js'),import('/src/data/FishData.js'),import('/src/rendering/FishVisualUpgrade.js'),import('/src/world/OceanWorld.js'),
   import('/src/ui/CatchCard.js'),import('/src/ui/CatchCardArtwork.js'),import('/src/ui/CatchCardProfile.js'),import('/src/entities/SeasData.js'),
  ]);
  const check=(ok,message)=>{if(!ok)throw Error(message);};
  const canvas=document.createElement('canvas');canvas.width=800;canvas.height=600;const c=canvas.getContext('2d',{willReadFrequently:true});
  let balance=0;const save=c.save,restore=c.restore;
  c.save=function(){balance++;return save.call(this);};c.restore=function(){balance--;check(balance>=0,'Extra canvas restore');return restore.call(this);};
  const state=()=>JSON.stringify({matrix:[...c.getTransform().toFloat64Array()],alpha:c.globalAlpha,filter:c.filter,blend:c.globalCompositeOperation,dash:c.getLineDash()});
  const original=state();let fishCount=0;
  for(const species of FISH_SPECIES.filter(isEnhancedFishShape))for(const trait of ['albino','albino_pearl','legacy_albino']){
   const fish=new Fish(species,250,200,{shinyChance:0,disableSpecialRolls:true});fish.x=250;fish.y=200;fish.scale=1;fish.direction=fish.facingScale=1;fish._inTank=true;
   fish.rareTrait=null;if(trait==='albino')fish.geneticMutation=trait;else if(trait==='legacy_albino')fish.mutation='Albino';else fish.rareTrait=trait;
   c.clearRect(0,0,800,600);fish.render(c,0);
   check(balance===0&&state()===original,`${species.id}/${trait} leaked canvas state`);
   if(species.id==='deep_anglerfish'){
    const pixels=c.getImageData(257,190,15,15).data;let red=0;
    for(let i=0;i<pixels.length;i+=4)if(pixels[i]>150&&pixels[i]>pixels[i+1]*1.5&&pixels[i]>pixels[i+2]*1.2&&pixels[i+3]>100)red++;
    check(red>=3,`${trait} lost its ruby eye`);
   }
   fishCount++;
  }
  const world=new OceanWorld(canvas);world.boat.x=400;world.boat.y=220;world.driftItems=null;world.optics.state.night=1;let vessels=0;
  for(const hull of ['standard','pirate','submarine','chinese_junk','viking','ghost_ship','steampunk','cavern_geode'])for(let tier=0;tier<9;tier++){
   world.saveSystem={data:{boatHullStyle:hull},getBoatHull:()=>hull,getUpgradeLevel:()=>tier,isPetEquipped:()=>true};
   world.renderBoatAndFisherman(c,0,true);check(balance===0&&state()===original,`${hull}/${tier} with crew and night lamps leaked canvas state`);vessels++;
  }
  const species=FISH_SPECIES.find(s=>s.id==='deep_anglerfish'),item={speciesId:species.id,name:species.name,zone:3,size:140,weight:450,isShiny:true,isCelestial:true,isMythic:true,isGodTier:true,geneticMutation:'albino',mutation:'Glow',crown:'gold'};
  const saved=JSON.stringify(item),profile=catchCardProfile(item,species);check(profile.badges.includes('Record specimen')&&profile.badges.includes('Exceptional weight'),'Rare traits hid exceptional measurements');
  const card=document.createElement('canvas');card.width=800;card.height=540;drawCatchCard(card.getContext('2d'),item,'Captain',getSeaById(3),profile,specimen(item,400,220),'#b5a0ea');
  check(card.toDataURL('image/png').length>20000,'Empty card export');check(JSON.stringify(item)===saved,'Card changed saved traits');
  return{fishCount,vessels,card:'800 x 540 PNG; saved traits intact'};
 });
 assert.deepEqual(errors,[]);console.log('PASS ocean immersion:',JSON.stringify(result));
}finally{await browser.close();}
