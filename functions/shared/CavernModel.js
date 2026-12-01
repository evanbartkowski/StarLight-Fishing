import {CAVERN_FISH,CAVERN_FLORA,CAVERN_STYLES} from './CavernCatalog.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function normalizeCavernState(raw,seed=1){
  const bounded=v=>Number.isFinite(v)?clamp(Math.floor(v),0,1e9):0;
  return {seed:Number(raw?.seed)>>>0||Number(seed)>>>0||1,serial:bounded(raw?.serial),visits:bounded(raw?.visits)};
}
export function cavernRandom(seed){let n=seed>>>0;return()=>{n=(n+0x6d2b79f5)>>>0;let x=Math.imul(n^(n>>>15),1|n);x^=x+Math.imul(x^(x>>>7),61|x);return((x^(x>>>14))>>>0)/4294967296;};}
export function cavernBounds(cave,y){
  const t=clamp((y-cave.topY)/(cave.bottomY-cave.topY),0,1),p=t*(cave.knots.length-1);
  const i=Math.min(cave.knots.length-2,Math.floor(p)),a=cave.knots[i],b=cave.knots[i+1];
  const u=p-i,s=u*u*(3-2*u);
  return {left:(a.left+(b.left-a.left)*s)*cave.width,right:(a.right+(b.right-a.right)*s)*cave.width};
}
export function inCavernWater(cave,x,y,padding=0){
  if(y<cave.topY||y>cave.bottomY)return false;
  const {left,right}=cavernBounds(cave,y);return x>=left+padding&&x<=right-padding;
}
export function constrainCavernHook(cave,hook){
  if(!cave||!['DESCENDING','REELING'].includes(hook.state)||hook.y<cave.topY||hook.y>cave.bottomY)return;
  const {left,right}=cavernBounds(cave,hook.y),x=clamp(hook.x,left+10,right-10);
  if(x!==hook.x){hook.x=x;hook.vx=0;}
  hook.targetX=clamp(hook.targetX,left+10,right-10);
}
export function generateCavern(seed,{width=1280,surfaceY=220,lineDepth=60}={}){
  const rng=cavernRandom(seed),depth=clamp(lineDepth,30,3000),end=Math.min(420,depth-3);
  const top=Math.min(60,Math.max(9,end*(.16+rng()*.08)));
  const cave={version:1,seed:seed>>>0,width:Math.max(240,width),lineDepth:depth,
    topY:surfaceY+top*15,bottomY:surfaceY+end*15,style:CAVERN_STYLES[Math.floor(rng()*CAVERN_STYLES.length)],
    knots:[],features:[],fish:[],flora:[],treasures:[]};
  const height=cave.bottomY-cave.topY,count=clamp(Math.ceil(height/190),5,22);
  for(let i=0;i<count;i++){
    const envelope=Math.sin(i/(count-1)*Math.PI);
    cave.knots.push({left:(.065+rng()*.09)*envelope,right:1-(.065+rng()*.09)*envelope});
  }
  const point=(t,fraction,pad=32)=>{
    const y=cave.topY+height*t,{left,right}=cavernBounds(cave,y);
    return{x:left+pad+(right-left-pad*2)*fraction,y};
  };
  const fishCount=clamp(Math.round(height/220),7,14),weights={common:15,uncommon:8,rare:2,epic:.45,legendary:.05};
  for(let i=0;i<fishCount;i++){
    let roll=rng()*CAVERN_FISH.reduce((sum,f)=>sum+weights[f.rarity],0);
    const species=CAVERN_FISH.find(f=>(roll-=weights[f.rarity])<=0)||CAVERN_FISH[0];
    cave.fish.push({...point(.12+(i+.2+rng()*.6)/fishCount*.76,.18+rng()*.64),speciesId:species.id,phase:rng()*6.28});
  }
  const floraCount=clamp(Math.ceil(height/180),6,18);
  for(let i=0;i<floraCount;i++){
    const side=i%2?'right':'left';
    cave.flora.push({...point(.1+(i+.5)/floraCount*.8,side==='left'?0:1,23),side,
      floraId:CAVERN_FLORA[Math.floor(rng()*CAVERN_FLORA.length)].id,phase:rng()*6.28});
  }
  const featureCount=clamp(Math.ceil(height/260),5,16),pool=cave.style.features;
  for(let i=0;i<featureCount;i++)cave.features.push({...point(.08+(i+.5)/featureCount*.84,i%2?1:0,8),
    kind:pool[(i+Math.floor(rng()*pool.length))%pool.length],side:i%2?'right':'left',size:25+rng()*25,phase:rng()*6.28});
  const loot=[['cavern_pearl','Cavern moon pearl',28,'uncommon'],['cavern_opal','Tide-washed opal',48,'rare'],['cavern_fossil_tooth','Fossilized cave tooth',38,'uncommon']];
  for(let i=0;i<clamp(Math.floor(height/700),1,4);i++){
    const [id,name,value,rarity]=loot[Math.floor(rng()*loot.length)];
    cave.treasures.push({...point(.2+(i+.5)/clamp(Math.floor(height/700),1,4)*.65,.2+rng()*.6),id,name,value,rarity});
  }
  return cave;
}
