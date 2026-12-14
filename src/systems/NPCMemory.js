import { UPGRADE_DEFINITIONS } from '../data/UpgradesData.js';
import { FISH_SPECIES } from '../data/FishData.js';
import { FANTASY_SEAS } from '../entities/SeasData.js';

const count=value=>Math.max(0,Math.min(1000000,Math.floor(Number(value)||0)));
const location=raw=>raw&&Number.isFinite(raw.depth)&&raw.realmId>=1&&raw.realmId<=7
  ?{realmId:Math.floor(raw.realmId),depth:Math.max(8,Math.min(2990,Math.round(raw.depth))),visited:!!raw.visited}:null;
const surveyReceipt=mark=>mark?.source==='alden-survey'&&Number.isSafeInteger(mark.issuedAt)&&mark.issuedAt>0
  &&Number.isSafeInteger(mark.expiresAt)&&mark.expiresAt>mark.issuedAt&&mark.expiresAt-mark.issuedAt<=300000;
export function normalizeNPCMemories(raw={}){
  raw=raw&&typeof raw==='object'?raw:{};
  const tip=location(raw.nell?.tip);
  const mark=location(raw.alden?.mark);
  if(mark&&surveyReceipt(raw.alden.mark))Object.assign(mark,{source:'alden-survey',issuedAt:raw.alden.mark.issuedAt,expiresAt:raw.alden.mark.expiresAt});
  return{
    version:1,nights:count(raw.nights),wasNight:typeof raw.wasNight==='boolean'?raw.wasNight:null,
    mara:{fish:typeof raw.mara?.fish==='string'?raw.mara.fish.slice(0,100):null},
    alden:{mark},
    curtis:{debt:raw.curtis?.debt===null||raw.curtis?.debt===undefined?null:Math.min(75,count(raw.curtis.debt)),paid:!!raw.curtis?.paid,skips:count(raw.curtis?.skips)},
    issara:{refusals:count(raw.issara?.refusals),pendingNight:raw.issara?.pendingNight==null?null:count(raw.issara.pendingNight),quietNight:raw.issara?.quietNight==null?null:count(raw.issara.quietNight),letterPending:!!raw.issara?.letterPending},
    nell:{tip:tip?{...tip,wrong:!!raw.nell.tip.wrong,speciesId:String(raw.nell.tip.speciesId||''),species:String(raw.nell.tip.species||'silver fish').slice(0,100)}:null},
  };
}
export function npcMemory(save){save.data ||= {};return save.data.npcMemories ||= normalizeNPCMemories();}
// A remembered chart is permanent dialogue history, not a permanent world event.
export function activeAldenMark(save,realmId,now=Date.now()){
  const mark=save?.data?.npcMemories?.alden?.mark;
  return mark&&!mark.visited&&mark.realmId===realmId&&surveyReceipt(mark)&&now>=mark.issuedAt&&now<mark.expiresAt?mark:null;
}
const realm=save=>save.getCurrentSea?.()||save.data.currentSea||1;
const realmName=id=>FANTASY_SEAS.find(s=>s.id===id)?.name||'these waters';
export function reachableNPCDepth(save){
  const tier=UPGRADE_DEFINITIONS.lineLength.tiers[save.getUpgradeLevel?.('lineLength')||save.data.upgrades?.lineLength||0];
  return Math.max(20,Math.min(tier?.depth||60,FANTASY_SEAS.find(s=>s.id===realm(save))?.maxDepth||3000));
}
export function isQuietTide(save){const m=npcMemory(save);return m.wasNight===true&&m.issara.quietNight===m.nights;}
export function advanceNPCNight(save,isNight){
  const m=npcMemory(save);if(m.wasNight===isNight)return{changed:false,quiet:false};
  m.wasNight=isNight;let quiet=false;
  if(isNight){
    m.nights++;
    if(m.issara.pendingNight!==null&&m.issara.pendingNight<=m.nights){
      m.issara.pendingNight=null;m.issara.quietNight=m.nights;m.issara.letterPending=true;quiet=true;
    }
  }else{m.issara.quietNight=null;m.issara.letterPending=false;}
  save.save();return{changed:true,quiet};
}
export function dismissRememberedNPC(save,id){
  const m=npcMemory(save);let message='';
  if(id==='blind_siren'){
    m.issara.refusals++;m.issara.pendingNight=m.nights+1;
    message='Issara lowers her hands. “Then tomorrow night, I shall leave the water to you.”';
  }else if(id==='ghost_smuggler'){
    m.curtis.debt=75;m.curtis.skips++;
    message='Curtis writes one fresh line in his ledger. You owe $75 for this crossing.';
  }
  if(message)save.save();return message;
}
export function recordNPCDive(save,depth,realmId){
  const m=npcMemory(save);let changed=false;
  for(const point of[m.alden.mark,m.nell.tip]){
    if(point&&!point.visited&&point.realmId===realmId&&depth>=point.depth){point.visited=true;changed=true;}
  }
  if(changed)save.save();
}
function giftFish(save){
  return(save.getInventory?.()||save.data.inventory||[]).filter(f=>f.type==='fish'&&!f.isLocked&&!f.nonSellable&&!save.isItemInAquarium?.(f.instanceId)).sort((a,b)=>(b.caughtAt||0)-(a.caughtAt||0))[0];
}

/** A small saved fact changes a greeting and an existing choice, not a new dialogue engine. */
export function withNPCMemory(npc,save){
  const m=npcMemory(save),options=npc.options.map(o=>({...o}));let greeting=npc.greeting;
  if(npc.id==='harbor_cook'){
    if(m.mara.fish)greeting=`That ${m.mara.fish} you brought me? I cooked it with lemon and the last of the fennel. The little girl from the ropewalk asked for seconds. Sit down; I kept you a bowl.`;
    const fish=giftFish(save);
    options.unshift({id:'give_fish',label:fish?`Give Mara your ${fish.name}`:'Bring Mara a fish from your hold',desc:fish?'Give this unlocked fish to the dockside kitchen. Mara will remember what you brought. Locked and aquarium fish stay with you.':'Keep an unlocked fish after a dive, then bring it to her kitchen.',disabled:!fish,
      action:s=>{
        const current=giftFish(s);
        if(!fish||current?.instanceId!==fish.instanceId)return{success:false,message:'That fish is no longer available. Bring Mara an unlocked fish from your hold.'};
        s.removeItemFromInventory(fish.instanceId);npcMemory(s).mara.fish=fish.name;s.addXp(60);s.save();
        return{success:true,message:`Mara wraps your ${fish.name} in a clean cloth. “Someone will eat well tonight.” +60 XP.`};
      }});
  }else if(npc.id==='wayward_cartographer'){
    const mark=m.alden.mark;
    if(mark)greeting=mark.visited?`You followed my ink circle to ${mark.depth}m in ${realmName(mark.realmId)}. Good. A mark is only a guess until somebody puts a line through it. I've kept your sounding on the chart.`:`I still have your chart. That small ink circle at ${mark.depth}m in ${realmName(mark.realmId)}—I drew it twice so the tide couldn't rub it out. Have you reached it yet?`;
    const option=options.find(o=>o.id==='trade_fossil_notes');
    if(option){const action=option.action;option.desc+=' He will ink a specific sounding on your chart.';option.action=s=>{
      const result=action(s);if(result.success){const depth=Math.max(12,Math.round(reachableNPCDepth(s)*.64)),issuedAt=Date.now();npcMemory(s).alden.mark={realmId:realm(s),depth,visited:false,source:'alden-survey',issuedAt,expiresAt:issuedAt+300000};s.save();result.message+=` Alden circles ${depth}m in ${realmName(realm(s))}.`;}
      return result;
    };}
  }else if(npc.id==='ghost_smuggler'){
    const due=m.curtis.debt??75;
    greeting=due?(m.curtis.skips?`There ye are. I kept the old receipt, and here's the crossing ye slipped past me on: $${due}. One line, captain. I don't charge interest to the living.`:`The ledger says ye owe $${due} for passage. Pay it and I'll put a line through it. Even a ghost should know when a debt is finished.`):`Paid in full, captain. See? Your name, one black line through the debt. I've no quarrel with a sailor who keeps their word.`;
    const option=options.find(o=>o.id==='pay_toll');
    if(option){option.label=due?`Settle your passage debt ($${due})`:'Show Curtis your paid receipt (Free)';option.desc=due?'Close this debt completely. Walking past Curtis on a later crossing opens a fresh $75 entry.':'He checks the ink and waves you through. Your debt stays closed.';option.action=s=>{
      const memory=npcMemory(s),amount=memory.curtis.debt??75;
      if(amount&&!s.spendCoins(amount))return{success:false,message:`You still owe Curtis $${amount}. Nothing more has been added.`};
      memory.curtis.debt=0;memory.curtis.paid=true;if(amount)s.addXp(option.scaledXp||90);s.save();
      return{success:true,message:amount?`Curtis draws a firm line through $${amount}. “Settled. Keep the receipt.”`:'Curtis holds your receipt to the moon. “Still good. On ye go.”'};
    };}
  }else if(npc.id==='blind_siren'){
    if(m.issara.refusals)greeting='I remember when you asked for silence. I kept it for you. There are things beneath us that can only be heard when nobody is singing. Shall we listen together this time?';
  }else if(npc.id==='tide_researcher'){
    const tip=m.nell.tip;
    if(tip)greeting=tip.visited?(tip.wrong?`Nothing at ${tip.depth}m in ${realmName(tip.realmId)}? Then I owe you an apology. I read the echo of my own probe as a school of fish. Look—I've crossed it out. Thank you for coming back to tell me.`:`You checked my ${tip.depth}m sounding in ${realmName(tip.realmId)}! I've put your observation beside mine, in ink this time. It's reassuring when the sea agrees with a notebook.`):`I still wonder about that ${tip.depth}m sounding in ${realmName(tip.realmId)}. My notes say ${tip.species}; my notes have been wrong before. Let me know what your line finds.`;
    const option=options.find(o=>o.id==='research_advice');
    if(option){option.desc='A personal depth tip for your next dive here. Nell is careful, curious, and occasionally mistaken.';option.action=s=>{
      const cap=reachableNPCDepth(s),sea=realm(s),pool=FISH_SPECIES.filter(f=>f.zone===sea&&['common','uncommon'].includes(f.rarity)&&!f.secretEncounter&&!f.caveExclusive&&!f.conditions&&f.minDepth<cap-5&&f.maxDepth>12);
      const species=pool[Math.floor(Math.random()*pool.length)];
      const low=Math.max(14,species?.minDepth||14),high=Math.max(low,Math.min(cap-6,species?.maxDepth||cap-6));
      const depth=Math.round(low+(high-low)*.58),wrong=!species||Math.random()<.28;
      npcMemory(s).nell.tip={realmId:sea,depth,visited:false,wrong,speciesId:species?.id||'',species:species?.name||'a small silver school'};
      s.addXp(option.scaledXp||45);s.save();
      return{success:true,message:`Nell taps her notebook. “${depth}m in ${realmName(sea)}. I think it's ${species?.name||'a silver school'}. Try there next time—and do tell me if I'm wrong.”`};
    };}
  }
  const dismissLabel = npc.id === 'blind_siren'
    ? 'Decline her song; sail into a quiet night'
    : npc.id === 'ghost_smuggler'
    ? 'Sail past; leave a $75 debt'
    : null;
  return { ...npc, greeting, options, dismissLabel };
}
