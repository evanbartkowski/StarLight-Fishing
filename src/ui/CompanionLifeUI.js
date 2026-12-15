import {equippedCompanion} from '../../functions/shared/EmporiumCompanions.js';
import { COMPANION_SPECIES, companionVariant, companionBonuses } from '../../functions/shared/CompanionCatalog.js';
import { companionStory, GROWTH_NAMES, GROWTH_LEVELS } from '../../functions/shared/CompanionLife.js';
import { companionSVG, companionSprite } from '../rendering/MysteryCompanionArt.js';
import { companionAppearance } from '../rendering/CompanionEvolutionArt.js';
import { CompanionBehavior } from '../entities/CompanionBehavior.js';
import { discoverySVG, drawCompanionAction } from '../rendering/CompanionLifeVFX.js';
import { playCompanionCue } from '../audio/CompanionAudio.js';
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const realms = ['Dawnkissed Shores','Bioluminescent Expanse','Astral Shimmerfall','Forgotten Throne of Atlantis','Divine Aether Sea','Hellfire Abyss','Eternal Horizon'];
export function companionBenefit(state) {
  const v=companionVariant(state?.variantId), pet=v && COMPANION_SPECIES[v.speciesId];
  if(!pet)return '';
  const percent=Math.round(companionBonuses(v.id,state.growthStage)[pet.stat]*10000)/100;
  return pet.benefit.replace(/\d+%/,`${percent}%`);
}
export class CompanionLifeUI {
  constructor(owner) {
    this.owner=owner;this.service=owner.service;this.ui=owner.ui;
    this.petButton=this.button('companion-pet-button','Give your companion some affection',()=>this.interact());
    this.giftButton=this.button('companion-discovery-button','Collect your companion’s floating discovery',()=>this.collectDiscovery());
  }
  button(id,label,click) {const button=document.createElement('button');button.id=id;button.className='bond-surface-target';button.hidden=true;button.setAttribute('aria-label',label);button.title=label;button.addEventListener('click',click);document.body.appendChild(button);return button;}
  update(dt,safe) {
    const o=this.owner,s=this.service.state,v=companionVariant(s?.variantId);
    const identity=`${this.service.key}:${v?.id}`;
    if(identity!==this.identity) {this.identity=identity;this.behavior=v?new CompanionBehavior(v.speciesId):null;this.dismissedStage=0;this.previousRealms=null;this.stopSound?.();this.lastAction=null;}
    const active=!!(safe&&!equippedCompanion(this.service.save.data)&&v&&s.revealed&&s.visible&&this.service.verified);
    this.behavior?.update(Math.min(dt,50)/1000,active&&!o.reduced);
    if(this.behavior?.action!==this.lastAction) {this.lastAction=this.behavior?.action;if(active&&this.lastAction&&!o.reduced)this.cue(v.speciesId);}
    this.petButton.hidden=!active||!o.pose;
    if(!this.petButton.hidden) {this.place(this.petButton,{x:o.pose.x,y:o.pose.y+(o.world.boat.bobOffset||0)},25);this.petButton.setAttribute('aria-label',`Pet ${s.name||COMPANION_SPECIES[v.speciesId].name}`);}
    this.giftButton.hidden=!(safe&&s?.revealed&&(s?.discovery||this.service.pendingGift)&&this.service.verified);
    if(!this.giftButton.hidden) this.place(this.giftButton,this.giftPose(),26);
    if(v&&s.revealed&&this.service.verified) {
      const visited=s.loreRealms||[];
      if(this.previousRealms && visited.length>this.previousRealms.length) {
        const realm=visited.find(id=>!this.previousRealms.includes(id));
        if(realm) this.ui.showToast(`${s.name||COMPANION_SPECIES[v.speciesId].name}: ${companionStory(v.speciesId).realms[realm]}`);
      }
      this.previousRealms=[...visited];
      if(safe&&!o.busy&&!o.cinematic&&s.growthStage>s.evolutionSeen&&s.growthStage>this.dismissedStage)this.showEvolution();
    }
  }
  place(button,p,r) {
    const x=Math.round((p.x-r)*2)/2,y=Math.round((p.y-r)*2)/2,size=r*2;
    if(button._px===x&&button._py===y&&button._ps===size)return;
    button._px=x;button._py=y;
    if(button._ps!==size){button._ps=size;button.style.left='0px';button.style.top='0px';button.style.width=`${size}px`;button.style.height=`${size}px`;}
    button.style.transform=`translate3d(${x}px,${y}px,0)`;
  }
  giftPose() {const o=this.owner,w=o.world.worldWidth||innerWidth,p=this.service.state?.visible&&o.pose?o.pose:{x:o.world.boat.x+o.layout().halfWidth+10,y:o.world.surfaceY-35};return {x:Math.max(28,Math.min(w-28,p.x+34)),y:p.y-18+(o.world.boat.bobOffset||0)+(o.reduced?0:Math.sin(o.time*1.7)*2)};}

  hitPet(x,y) {const p=this.owner.pose;return !this.petButton.hidden&&p&&Math.hypot(x-p.x,y-p.y-(this.owner.world.boat.bobOffset||0))<25;}
  hitGift(x,y) {const p=this.giftPose();return !this.giftButton.hidden&&Math.hypot(x-p.x,y-p.y)<26;}
  cue(species) {this.stopSound?.();this.stopSound=playCompanionCue(this.owner.sound,`pet-${species}`);}
  interact() {
    const s=this.service.state,v=companionVariant(s?.variantId);
    if(!v||!s.revealed||!s.visible||!this.service.verified||!this.behavior?.interact())return;
    this.lastAction=this.behavior.action;this.cue(v.speciesId);
    const reactions={bunny:'leans into your hand, ears all a-twitch.',otter:'offers you its favourite pearl, then gently takes it back.',wisp:'glows a little brighter just for you.',moth:'settles on your hand in a flutter of velvet wings.',fox:'nuzzles your hand and curls its tails around you.',griffin:'bows its proud little crest for a scratch.',fairy:'draws a tiny heart in the air.',dragon:'purrs like a warm little thundercloud.',kirin:'touches your palm with its cool sea-glass horn.',phoenix:'wraps you in a brief, gentle dawn.'};
    this.ui.showToast(`${s.name||COMPANION_SPECIES[v.speciesId].name} ${reactions[v.speciesId]}`);
  }
  renderAction(ctx,v) {if(!this.owner.reduced){const look=companionAppearance(v,this.service.state);drawCompanionAction(ctx,this.behavior?.action,look.accent,look.light,this.owner.time);}}
  renderGift(ctx,cameraY) {
    const s=this.service.state;if((!s?.discovery&&!this.service.pendingGift)||!s.revealed||!this.service.verified)return;
    const p=this.giftPose();ctx.save();ctx.translate(p.x,p.y-cameraY);if(!this.owner.reduced)ctx.rotate(Math.sin(this.owner.time*1.1)*.08);
    const kind=s.discovery?.kind||'memory_bottle';const image=companionSprite(`gift:${kind}`,()=>discoverySVG(kind));if(image.complete&&image.naturalWidth)ctx.drawImage(image,-18,-20,36,36);
    if(!this.owner.reduced)this.owner.drawParticles(ctx,'#fff0bb',5,27);ctx.restore();
  }
  async collectDiscovery() {
    const gift=this.service.state?.discovery;
    if((!gift&&!this.service.pendingGift)||!this.service.verified||this.collecting||this.ui.socialBusy||this.ui.premiumBusy)return;
    this.collecting=true;this.giftButton.disabled=true;this.giftButton.hidden=true;this.ui.socialBusy=Boolean(this.ui.socialBusy);
    playCompanionCue(this.owner.sound,'open');
    const previousLevel=this.service.save.data.level;
    try{
      const result=await this.service.act('collect',{giftId:gift?.id});if(!result)return;
      if(this.owner)this.owner.observedLevel=this.service.save.data.level;
      if(this.service.save.data.level>previousLevel)this.service.save.onLevelUp?.(this.service.save.data.level);
      const r=result.collectedReward;
      const bountyMult=this.service.save?.hasActiveBuff?.('companions_bounty')?2:1;
      const baseCoins=r.coins||0;
      const extraBounty=bountyMult>1&&baseCoins>0?baseCoins:0;
      if(extraBounty>0)this.service.save.addCoins?.(extraBounty);
      const parts=[`+${(baseCoins+extraBounty).toLocaleString()} gold`];
      if(r.xp)parts.push(`+${r.xp.toLocaleString()} base XP`);
      if(r.gems)parts.push(`+${r.gems} 💎 Gem${r.gems>1?'s':''}`);
      if(r.crateRank)parts.push(`+${r.label||'Mystery Crate'}`);
      if(r.treasure?.name)parts.push(`+${r.treasure.name}`);
      this.ui.showToast(`✨ ${r.label||'Companion Treasure'} brought aboard! (${parts.join(' · ')})${extraBounty>0?' · 2x Bounty!':''}`);
    }catch(error){
      if(this.giftButton?.isConnected)this.giftButton.hidden=false;
      this.ui.showToast(error.message||'The treasure is safe. Click its marker to try again.');
    }
    finally{this.collecting=false;this.giftButton.disabled=false;this.ui.socialBusy=false;}
  }
  showEvolution() {
    const s=this.service.state,v=companionVariant(s?.variantId);if(!v)return;
    const old=Math.max(0,s.evolutionSeen||0),stage=s.growthStage,pet=COMPANION_SPECIES[v.speciesId],story=companionStory(v.speciesId);
    this.owner.show('A bond that grows',`<div id="bond-evolution"><p class="bond-eyebrow">LEVEL ${GROWTH_LEVELS[stage]} · YOUR BOND HAS GROWN</p><div class="bond-evolution-art"><div>${companionSVG(v.id,false,'full',{...s,growthStage:old})}<small>${GROWTH_NAMES[old]}</small></div><span aria-hidden="true">✦</span><div>${companionSVG(v.id,true,'full',s)}<small>${GROWTH_NAMES[stage]}</small></div></div><h2>${escape(s.name||pet.name)}, ${GROWTH_NAMES[stage]}</h2><p class="bond-story">${story.chapters[stage]}</p><div class="bond-ability"><strong>${pet.ability} has grown stronger</strong><span>${companionBenefit({...s,growthStage:old})} → ${companionBenefit(s)}</span><small>The same lifelong friend, carrying a little more magic.</small></div>${s.shiny?'<p class="bond-shiny">✦ Shiny · a once-in-512 appearance</p>':''}<button class="btn btn-primary" id="bond-evolution-accept">Keep growing together</button><p class="bond-error" role="status"></p></div>`);
    const root=document.getElementById('bond-evolution');this.dismissedStage=stage;
    this.owner.ui._activeModalCleanup=()=>{this.dismissedStage=stage;};
    if(!this.owner.reduced)playCompanionCue(this.owner.sound,'reveal');
    root.querySelector('#bond-evolution-accept').onclick=async event=>{const button=event.currentTarget;button.disabled=true;try{const result=await this.service.act('evolution-acknowledge');if(result&&root.isConnected)this.ui.closeModal();}catch(error){if(root.isConnected){root.querySelector('.bond-error').textContent=error.message;button.disabled=false;}}};
  }
  stageSeal(i) {
    const metal = 'bond-chain-'+i;
    const links=Array.from({length:11},(_,n)=>`<rect x="${n*10-6}" y="${n%2?8:6}" width="13" height="${n%2?4:8}" rx="${n%2?2:4}" fill="none" stroke="url(#${metal})" stroke-width="2"/>`).join('');
    return `<svg class="bond-seal" aria-hidden="true" viewBox="0 0 108 21"><defs><linearGradient id="${metal}" x2="0" y2="1"><stop stop-color="#fff9e1"/><stop offset=".42" stop-color="#8292a9"/><stop offset=".72" stop-color="#536076"/><stop offset="1" stop-color="#cad6e0"/></linearGradient></defs>
      <g transform="rotate(-5 54 10)">${links}</g><path d="M50 10V6a4 4 0 0 1 8 0v4" fill="none" stroke="#decdb1" stroke-width="2"/>
      <path d="M47 8h14v9l-7 3-7-3Z" fill="#39495a" stroke="#f5dca8"/><path d="M54 10l2 3-2 4-2-4Z" fill="#ffedbd"/></svg>`;
  }
  crewHTML(s) {
    const v=companionVariant(s?.variantId);if(!v)return '';
    const story=companionStory(v.speciesId),stage=s.growthStage||0,visited=s.loreRealms||[];
    return `<div class="bond-life"><div class="bond-growth-heading">${s.shiny?'<span class="bond-shiny">✦ Shiny · 1 in 512</span>':''}</div><div class="bond-growth-path">${GROWTH_LEVELS.map((level,i)=>`<span data-growth-stage="${i}" class="${i===stage?'is-grown is-current':i<stage?'is-grown':'is-locked'}" ${i===stage?'aria-current="step"':''}>${i>stage?this.stageSeal(i):i===stage?'<em>Current</em>':'<em>✦</em>'}<b>${GROWTH_NAMES[i]}</b><small>Level ${level}</small></span>`).join('')}</div><p class="bond-fine">${stage<3?`Next evolution at Level ${GROWTH_LEVELS[stage+1]}. Appearance and your original passive grow together.`:'Your companion has reached its eternal form. Your journey together is still being written.'}</p><div class="bond-life-actions">${stage>s.evolutionSeen?'<button class="btn btn-secondary" id="bond-evolution-review">See your evolution</button>':''}</div><details class="bond-lore"><summary>Companion chronicle <small>${stage+1} ${stage?'chapters':'chapter'} · ${visited.length}/7 seas</small></summary><div class="bond-records" tabindex="0" aria-label="Chronicle entries"><div class="bond-chapters">${story.chapters.map((text,i)=>`<article class="${i<=stage?'is-unlocked':'is-locked'}"><span>CHAPTER ${i+1} · LEVEL ${GROWTH_LEVELS[i]}</span><h4>${GROWTH_NAMES[i]}</h4><p>${i<=stage?text:'A memory waiting to awaken as your bond grows.'}</p></article>`).join('')}</div>${stage===3?`<blockquote class="bond-origin">${story.origin}</blockquote>`:'<p class="bond-fine">Its full origin is revealed in your eternal chapter at Level 65.</p>'}<h4 class="bond-travel-title">Memories across seven seas <small>${visited.length}/7</small></h4><div class="bond-travel-memories">${realms.map((name,i)=>`<article class="${visited.includes(i+1)?'is-unlocked':'is-locked'}"><h5>${name}</h5><p>${visited.includes(i+1)?story.realms[i+1]:'Sail here together to discover this memory.'}</p></article>`).join('')}</div></div></details><p class="bond-fine">Shiny appearances and your companion's identity are permanent.</p></div>`;
  }
  bindCrew() {
    document.getElementById('bond-evolution-review')?.addEventListener('click',()=>this.showEvolution());
  }
}
