import { COMPANION_SPECIES, companionVariant, companionBonuses } from '../../functions/shared/CompanionCatalog.js';
import { companionStory, GROWTH_NAMES, GROWTH_LEVELS } from '../../functions/shared/CompanionLife.js';
import { companionSVG, companionSprite } from '../rendering/MysteryCompanionArt.js';
import { companionAppearance } from '../rendering/CompanionEvolutionArt.js';
import { CompanionBehavior } from '../entities/CompanionBehavior.js';
import { DISCOVERY_NAMES, discoverySVG, drawCompanionAction } from '../rendering/CompanionLifeVFX.js';
import { playCompanionCue } from '../audio/CompanionAudio.js';
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const realms = ['Sunlit Shoals','Bioluminescent Trench','Astral Shimmerfall','Sunken Atlantis','Whispering Aether Sea','Magma Caldera Trench','Eldritch Chrono Void'];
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
    this.giftButton=this.button('companion-discovery-button','Collect your companion’s floating discovery',()=>this.showDiscovery());
  }
  button(id,label,click) {const button=document.createElement('button');button.id=id;button.className='bond-surface-target';button.hidden=true;button.setAttribute('aria-label',label);button.title=label;button.addEventListener('click',click);document.body.appendChild(button);return button;}
  update(dt,safe) {
    const o=this.owner,s=this.service.state,v=companionVariant(s?.variantId);
    const identity=`${this.service.key}:${v?.id}`;
    if(identity!==this.identity) {this.identity=identity;this.behavior=v?new CompanionBehavior(v.speciesId):null;this.dismissedStage=0;this.previousRealms=null;this.stopSound?.();this.lastAction=null;}
    const active=!!(safe&&v&&s.revealed&&s.visible&&this.service.verified);
    this.behavior?.update(Math.min(dt,50)/1000,active&&!o.reduced);
    if(this.behavior?.action!==this.lastAction) {this.lastAction=this.behavior?.action;if(active&&this.lastAction&&!o.reduced)this.cue(v.speciesId);}
    this.petButton.hidden=!active||!o.pose;
    if(!this.petButton.hidden) {this.place(this.petButton,{x:o.pose.x,y:o.pose.y+(o.world.boat.bobOffset||0)},25);this.petButton.setAttribute('aria-label',`Pet ${s.name||COMPANION_SPECIES[v.speciesId].name}`);}
    this.giftButton.hidden=!(safe&&s?.revealed&&s?.discovery&&this.service.verified);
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
  place(button,p,r) {button.style.left=`${p.x-r}px`;button.style.top=`${p.y-r}px`;button.style.width=`${r*2}px`;button.style.height=`${r*2}px`;}
  giftPose() {const o=this.owner,w=o.world.worldWidth||innerWidth;return {x:Math.max(30,Math.min(w-30,o.world.boat.x+o.layout().halfWidth+53+Math.sin(o.time*.4)*12)),y:o.world.surfaceY-7+(o.reduced?0:Math.sin(o.time*1.7)*3)};}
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
    const s=this.service.state;if(!s?.discovery||!s.revealed||!this.service.verified)return;
    const p=this.giftPose();ctx.save();ctx.translate(p.x,p.y-cameraY);if(!this.owner.reduced)ctx.rotate(Math.sin(this.owner.time*1.1)*.08);
    const image=companionSprite(`gift:${s.discovery.kind}`,()=>discoverySVG(s.discovery.kind));if(image.complete&&image.naturalWidth)ctx.drawImage(image,-24,-29,48,48);
    if(!this.owner.reduced)this.owner.drawParticles(ctx,'#fff0bb',5,27);ctx.restore();
  }
  showDiscovery() {
    const s=this.service.state,gift=s?.discovery,recover=!!this.service.pendingGift;
    if(!gift&&!recover)return;
    const v=companionVariant(s.variantId),name=s.name||COMPANION_SPECIES[v.speciesId].name;
    this.owner.show('A gift from the current',`<div id="bond-discovery"><p class="bond-eyebrow">A LITTLE WONDER, FOUND TOGETHER</p><div class="bond-discovery-art">${discoverySVG(gift?.kind||'memory_bottle')}</div><h2>${gift?DISCOVERY_NAMES[gift.kind]:'Your treasure is safe'}</h2><p class="bond-story">${escape(name)} spotted something shimmering in your wake. Perhaps the sea has been keeping it for you.</p>${gift?`<div class="bond-gift-rewards"><span>+${gift.coins} gold</span>${gift.xp?`<span>+${gift.xp} base XP</span>`:''}</div>`:''}<p class="bond-fine">One small discovery at a time. It waits here until you collect it.</p><button class="btn btn-primary" id="bond-collect">${recover?'Recover saved treasure':'Bring it aboard'}</button><p id="bond-gift-error" class="bond-error" role="status"></p></div>`);
    const root=document.getElementById('bond-discovery');
    root.querySelector('#bond-collect').onclick=async event=>{
      const button=event.currentTarget;if(this.ui.socialBusy||this.ui.premiumBusy)return;button.disabled=true;this.ui.socialBusy=true;
      const previousLevel=this.service.save.data.level;
      try {const result=await this.service.act('collect',{giftId:gift?.id});if(!result)return;if(this.service.save.data.level>previousLevel)this.service.save.onLevelUp?.(this.service.save.data.level);if(root.isConnected){this.ui.closeModal();playCompanionCue(this.owner.sound,'open');const r=result.collectedReward;this.ui.showToast(`Treasure brought aboard! +${r.coins} gold${r.xp?` · ${r.xp} base XP`:''}.`);}}
      catch(error){if(root.isConnected){root.querySelector('#bond-gift-error').textContent=error.message;button.disabled=false;}}
      finally{this.ui.socialBusy=false;}
    };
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
  crewHTML(s) {
    const v=companionVariant(s?.variantId);if(!v)return '';
    const story=companionStory(v.speciesId),stage=s.growthStage||0,visited=s.loreRealms||[];
    return `<div class="bond-life"><div class="bond-growth-heading"><span class="bond-growth-badge">${GROWTH_NAMES[stage]} · Stage ${stage+1}/4</span>${s.shiny?'<span class="bond-shiny">✦ Shiny · 1 in 512</span>':''}</div><div class="bond-growth-path">${GROWTH_LEVELS.map((level,i)=>`<span class="${i<=stage?'is-grown':''}"><b>${GROWTH_NAMES[i]}</b><small>Level ${level}</small></span>`).join('')}</div><p class="bond-fine">${stage<3?`Next evolution at Level ${GROWTH_LEVELS[stage+1]}. Appearance and your original passive grow together.`:'Your companion has reached its eternal form. Your journey together is still being written.'}</p><div class="bond-life-actions"><button class="btn btn-secondary" id="bond-affection" ${!s.visible?'disabled':''}>Give some affection</button>${stage>s.evolutionSeen?'<button class="btn btn-secondary" id="bond-evolution-review">See your evolution</button>':''}${s.discovery||this.service.pendingGift?'<button class="btn btn-primary" id="bond-gift-inspect">A treasure is waiting</button>':''}</div><details class="bond-lore" ${stage===0?'open':''}><summary>${story.title} <small>Companion chronicle</small></summary><div class="bond-chapters">${story.chapters.map((text,i)=>`<article class="${i<=stage?'is-unlocked':'is-locked'}"><span>CHAPTER ${i+1} · LEVEL ${GROWTH_LEVELS[i]}</span><h4>${GROWTH_NAMES[i]}</h4><p>${i<=stage?text:'A memory waiting to awaken as your bond grows.'}</p></article>`).join('')}</div>${stage===3?`<blockquote class="bond-origin">${story.origin}</blockquote>`:'<p class="bond-fine">Its full origin is revealed in your eternal chapter at Level 65.</p>'}<h4 class="bond-travel-title">Memories across seven seas <small>${visited.length}/7</small></h4><div class="bond-travel-memories">${realms.map((name,i)=>`<article class="${visited.includes(i+1)?'is-unlocked':'is-locked'}"><h5>${name}</h5><p>${visited.includes(i+1)?story.realms[i+1]:'Sail here together to discover this memory.'}</p></article>`).join('')}</div></details><p class="bond-fine">Occasional surface finds wait until collected. Shiny appearances are cosmetic and locked when the sealed box opens. Exceptionally rare bonds are shared on Fleet Radio.</p></div>`;
  }
  bindCrew() {
    document.getElementById('bond-affection')?.addEventListener('click',()=>{this.ui.closeModal();this.interact();});
    document.getElementById('bond-evolution-review')?.addEventListener('click',()=>this.showEvolution());
    document.getElementById('bond-gift-inspect')?.addEventListener('click',()=>this.showDiscovery());
  }
}
