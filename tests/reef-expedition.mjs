import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {openLayoutGame} from './browser-layout-fixture.mjs';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 for(const width of [1100,390]){
  const p=await browser.newPage({viewport:{width,height:780},hasTouch:width<500});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/render error|Error in render|drawVesselHull error|Error drawing vessel hull/.test(m.text()))errors.push(m.text());});
  await openLayoutGame(p);
  await p.locator('#voyage-objective-dismiss').click();
  const snap=name=>p.locator('#game-canvas').screenshot({path:'output/playwright/atelier/'+name+width+'.png'});
  await p.evaluate(()=>{
   const {worldCycle:cycle,render,save,oceanWorld:w}=layoutGame;
   save.data.upgrades.boatVessel=0;w.populateWorld(save);
   save.isPetEquipped=()=>false;
   cycle.getGlobalEvent=()=>({active:true,id:'abyssal_storm'});
   cycle.timer=.68/.34;render();
  });
  await snap('storm');
  const checks=await p.evaluate(async()=>{
   const {oceanWorld:w,save,worldCycle:cycle}=layoutGame;
   const {EXOTIC_BOAT_HULLS}=await import('/src/data/CustomizationData.js');
   const {getVesselLayout}=await import('/src/rendering/VesselRenderer.js');
   const {COMPANION_VARIANTS}=await import('/functions/shared/CompanionCatalog.js');
   const {EMPORIUM_COMPANIONS}=await import('/functions/shared/EmporiumCompanions.js');
   const {emporiumCompanionPose}=await import('/src/rendering/EmporiumCompanionArt.js');
   const {companionPose}=await import('/src/rendering/MysteryCompanionArt.js');
   const canvas=document.createElement('canvas');canvas.width=innerWidth;canvas.height=780;
   const ctx=canvas.getContext('2d');let count=0;
   save.isPetEquipped=()=>true;
   for(const hull of Object.keys(EXOTIC_BOAT_HULLS))for(let rank=0;rank<=8;rank++){
    save.data.boatHullStyle=hull;save.data.upgrades.boatVessel=rank;
    w.update(16,layoutGame.hook);
    w.renderBoatAndFisherman(ctx,0,true);
    const cat=w.shipsCat.getPose(rank,hull);
    if(!Number.isFinite(cat.x+cat.y+w.shark.x+w.dolphin.y))throw Error('nonfinite pet pose');
    const layout=getVesselLayout(rank,140,40,hull);
    const bird=w.pelican.getBowspritPosition(rank,hull);
    if(!w.shipsCat.hitTest(cat.x,cat.y,rank,hull)||!w.pelican.hitTest(bird.x,bird.y,rank,hull))throw Error('pet hit test failed '+hull+rank);
    for(const t of [0,1.5,6]){
     const poses=COMPANION_VARIANTS.map(v=>companionPose(v.id,t,w.boat,layout,innerWidth));
     for(const pet of EMPORIUM_COMPANIONS)poses.push(emporiumCompanionPose(pet,t,w.boat,layout,innerWidth,w.surfaceY));
     for(const {x,y,angle,size=48} of poses)if(!Number.isFinite(x+y+angle)||x<size/2||x>innerWidth-size/2||y<0)throw Error('offscreen companion '+hull+rank);
    }
    count++;
   }
   cycle.getGlobalEvent=()=>({active:false});save.data.boatHullStyle='standard';save.data.upgrades.boatVessel=0;
   cycle.timer=180;layoutGame.render();
   return count;
  });
  console.log(width,checks,'equipped hull and rank combinations');assert.ok(checks>=72);
  await snap('pets');
  for(let style=0;style<3;style++){
   const report=await p.evaluate(async style=>{
    const {save,oceanWorld:w,setCamera,hook,render,setState}=layoutGame;
    const {CORAL_REEF_STYLES}=await import('/functions/shared/CoralReefModel.js');
    save.data.upgrades.lineLength=5;w.populateWorld(save);
    const r=w.coralReefs;
    w.caverns.region=null;
    for(let i=1;i<60;i++){
      w.entities.fish=w.entities.fish.filter(f=>!f.reefResident);
      w.entities.treasures=w.entities.treasures.filter(f=>!f.isCoralReef);
      r.seed=i;r.lineDepth=160;r.install();
      if(r.region.style.id===CORAL_REEF_STYLES[style].id&&w.entities.fish.some(f=>f.species.habitat===r.region.style.id))break;
    }
    setState('DESCENDING');
    hook.x=innerWidth*.5;hook.y=r.region.topY+300;
    setCamera(r.region.topY-22);r.timer=1;render();
    const count=w.entities.treasures.length;
    for(const b of [...r.region.blooms,...r.region.blooms])r.update(16,{x:b.x,y:b.y,state:'DESCENDING',hazardCooldown:1});
    return [r.region.style.id,w.entities.treasures.length-count,w.entities.treasures.at(-1).id];
   },style);
   if(style===1){
    const stats=await p.evaluate(()=>{
     const {oceanWorld:w,render}=layoutGame;
     const start=performance.now();
     for(let i=0;i<20;i++){w.coralReefs.timer+=.05;render();}
     return ((performance.now()-start)/20).toFixed(2);
    });
    console.log(width,stats,'ms per frame submitting reef scene');
   }
   await p.evaluate(()=>layoutGame.render());
   console.log(report);assert.equal(report[1],1);assert.match(report[2],/^reef_/);await snap('reef'+style);
  }
  const hover=await p.evaluate(()=>{
    const {oceanWorld:w,render,setCamera,save}=layoutGame;
    const reef=w.coralReefs.region, canvas=document.querySelector('#game-canvas');
    const rect=canvas.getBoundingClientRect();
    save.data.settings.showHoverNames=true;
    // Isolate the fixed features from fish passing in front of them.
    for (const list of Object.values(w.entities)) if(Array.isArray(list)) list.length=0;
    const labels=[];
    for(const obj of [reef.clamSpot,reef.blooms[0],reef.urchins[0],reef.currents[0],reef.corals[0]]){
      setCamera(obj.y-310);
      canvas.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',clientX:rect.left+obj.x,clientY:rect.top+310}));
      render();labels.push(document.querySelector('#ocean-fish-nameplate strong').textContent);
    }
    return labels;
  });
  console.log('reef names',hover);
  assert.deepEqual(hover.slice(0,4),['Giant Pearl Clam','Sun Polyp (pollinated)','Reef Urchin','Anemone Updraft']);
  assert.ok(hover[4]);
  assert.deepEqual(errors,[]);await p.close();
 }
}finally{await browser.close()}
