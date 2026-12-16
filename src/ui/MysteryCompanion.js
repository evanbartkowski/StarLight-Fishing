import {drawSignatureCompanion} from '../rendering/SignatureArtwork.js';
import { COMPANION_VARIANTS, COMPANION_SPECIES, COMPANION_RARITIES, COMPANION_DECOYS, companionVariant } from '../../functions/shared/CompanionCatalog.js';
import { companionSVG, companionDecoySVG, mysteryEggSVG, mysteryBoxSVG, companionPose, companionSprite } from '../rendering/MysteryCompanionArt.js';
import { getVesselLayout } from '../rendering/VesselRenderer.js';
import { playCompanionCue } from '../audio/CompanionAudio.js';
import { CompanionLifeUI, companionBenefit } from './CompanionLifeUI.js';
import { GROWTH_NAMES } from '../../functions/shared/CompanionLife.js';
import {companionAppearance} from '../rendering/CompanionEvolutionArt.js';
import {simpleIcon} from './SimpleIcons.js';
import { premiumLook, drawCompanionRegalia } from '../rendering/GemShopArt.js';
import {equippedCompanion} from '../../functions/shared/EmporiumCompanions.js';
import {drawEmporiumCompanion,emporiumCompanionPose,companionArtwork} from '../rendering/EmporiumCompanionArt.js';
import {startShopScene} from '../rendering/GemShopArt.js';

const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const starfield = () => `<div class="bond-atmosphere" aria-hidden="true">${Array.from({length:18},(_,i)=>`<i style="--i:${i};--x:${(i*37+11)%100}%;--y:${(i*23+7)%100}%"></i>`).join('')}</div>`;
const eggText = 'Inside the sealed box rests a mysterious egg. Keep it close as you explore the seas. Your lifelong companion will awaken when you reach Level 35.';
export const rarityBadge = rarity => {
  const key = rarity === 'mythic' ? 'mythical' : rarity;
  const r = COMPANION_RARITIES[key] || COMPANION_RARITIES.mythical || { color: '#ff9fc9', name: 'Mythic' };
  return `<span class="bond-rarity" style="--bond-rarity:${r.color}">${r.name}</span>`;
};

export class MysteryCompanion {
  constructor(service, ui, world, sound) {
    this.service = service; this.ui = ui; this.world = world; this.sound = sound; this.time = 0; this.poll = 0; this.busy = false; this.postponed = false;
    this.surfaceButton = document.createElement('button'); this.surfaceButton.id = 'companion-surface-button'; this.surfaceButton.className = 'bond-surface-target'; this.surfaceButton.hidden = true;
    this.surfaceButton.addEventListener('click', () => this.open()); document.body.appendChild(this.surfaceButton);
    this.shopPetButton=document.createElement('button');this.shopPetButton.className='bond-surface-target';this.shopPetButton.hidden=true;this.shopPetButton.addEventListener('click',()=>this.ui.openJournalLogbook('journal','crew'));document.body.append(this.shopPetButton);
    window.addEventListener('online', () => service.refresh(true));
    this.life = new CompanionLifeUI(this);
  }
  get reduced() { return !!globalThis.__starlightSettings?.reducedMotion; }
  update(dt, safe) {
    const key = this.service.key; this.service.ensureIdentity();
    if (key !== this.service.key) { this.postponed = false; this.busy = false; }
    if (this.observedLevel !== this.service.save.data.level || this.observedSea !== this.world.currentSeaId) {
      const seaChanged = this.observedSea !== this.world.currentSeaId;
      const settledMatch = this.service._justSettledLevel === this.service.save.data.level;
      this.service._justSettledLevel = null;
      this.observedLevel = this.service.save.data.level;
      this.observedSea = this.world.currentSeaId;
      if (seaChanged || (!settledMatch && (this.service.phase !== 'bonded' || [25, 35, 45, 55, 65].some(m => this.observedLevel >= m)))) {
        this.service.nextSync = 0; this.poll = 1000;
      }
    }
    this.time += Math.min(dt, 50) / 1000; this.poll += dt;
    this.delta = Math.min(dt, 50) / 1000;
    if (this.poll >= 1000) { this.poll = 0; this.service.refresh(); }
    this.safe = safe;
    const phase = this.service.phase, pendingReveal = phase === 'bonded' && !this.service.state?.revealed;
    const readyToHatch = phase === 'egg' && this.service.save.data.level >= 35;
    this.surfaceButton.hidden = !safe || this.busy || !(['box', 'egg'].includes(phase) || pendingReveal);
    this.surfaceButton.classList.toggle('is-hatch-ready', readyToHatch);
    if (!this.surfaceButton.hidden) {
      const pose = this.boxPose();
      this.life.place(this.surfaceButton, pose, 28);
      this.surfaceButton.setAttribute('aria-label', phase === 'box' ? 'Open the mysterious sealed box' : readyToHatch ? 'Hatch your mystery egg' : 'Inspect your mystery egg');
      this.surfaceButton.title = phase === 'box' ? 'A sealed box…' : readyToHatch ? 'Your Mystery Egg is ready! Click to hatch.' : 'Mystery egg · hatches at Level 35';
    }
    if (safe && !this.busy && !this.postponed && this.service.verified) {
      if (pendingReveal && this.service.save.data.level >= 35) this.showHatch(this.service.state);
    }
    this.life.update(dt, safe);
    const pet=equippedCompanion(this.service.save.data);
    this.shopPetButton.hidden=!safe||!pet;
    if(pet){const p=this.premiumPose(pet);this.life.petButton.hidden=true;this.life.place(this.shopPetButton,p,31);this.shopPetButton.setAttribute('aria-label',`${pet.name}: open Vessel Crew`);this.shopPetButton.title=pet.name;}
  }
  premiumPose(pet){
    const w=this.world;
    const p=emporiumCompanionPose(pet,this.time,w.boat,this.layout(),w.worldWidth||innerWidth,w.surfaceY,this.reduced);
    if(p.waterline!==undefined){
      const wave=w.getWaveHeight?.(p.x,w.waveTimer)||0;
      p.y+=wave;
    }
    return p;
  }
  layout() { return getVesselLayout(this.service.save.getUpgradeLevel('boatVessel') || 0, this.world.boat.width, this.world.boat.height, this.service.save.getBoatHull()); }
  boxPose() {
    const width = this.world.worldWidth || innerWidth, halfWidth = this.layout().halfWidth;
    const anchor = Math.max(36, this.world.boat.x - halfWidth - 46);
    const x = anchor + (this.reduced ? 0 : Math.sin(this.time * .45) * 2);
    const y = this.world.surfaceY - 8 + (this.reduced ? 0 : Math.sin(this.time * 1.1) * 2);
    const tilt = this.reduced ? 0 : Math.sin(this.time * .9) * .025;
    return { x: Math.max(32, Math.min(width - 32, x)), y, tilt };
  }
  hitTest(x, y) { const p = this.boxPose(); return this.safe && !this.surfaceButton.hidden && Math.abs(x - p.x) <= 28 && Math.abs(y - p.y) <= 28; }
  render(ctx, cameraY, width, height) {
    const phase = this.service.phase, state = this.service.state;
    if (this.world.surfaceY - cameraY < -110 || this.world.surfaceY - cameraY > height + 100) return;
    const pet=equippedCompanion(this.service.save.data);
    if(pet){const p=this.premiumPose(pet);this.pose={...p,facingScale:p.facing||1};this.poseId=pet.id;ctx.save();ctx.translate(p.x,p.y-cameraY);if(pet.form==='leviathan'||pet.form==='serpent')ctx.scale(p.facing<0?-1:1,1);drawEmporiumCompanion(ctx,pet.id,0,0,p.size,this.reduced?0:this.time,p.waterline,p.angle);ctx.restore();}
    if(phase==='locked')return;
    this.life.renderGift(ctx, cameraY);
    if (phase !== 'bonded' || !state?.revealed) {
      const p = this.boxPose(), box = phase === 'box', eggReady = phase === 'egg' && this.service.save.data.level >= 35;
      ctx.save(); ctx.translate(p.x, p.y - cameraY);
      if (box || eggReady) {
        const pulse = this.reduced ? 0 : Math.sin(this.time * (eggReady ? 3.2 : 2.1));
        ctx.save();
        ctx.strokeStyle = eggReady ? 'rgba(253, 224, 71, 0.56)' : 'rgba(175, 232, 255, 0.38)';
        ctx.lineWidth = eggReady ? 1.8 : 1.3;
        ctx.beginPath(); ctx.ellipse(0, 12, 24 + pulse * 3, 5.5, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = eggReady ? 'rgba(245, 208, 254, 0.38)' : 'rgba(218, 200, 255, 0.24)';
        ctx.beginPath(); ctx.ellipse(0, 13, 33 - pulse * 2.5, 7, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        ctx.rotate(p.tilt || 0);
      }
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 48); glow.addColorStop(0, '#c7b9ff3d'); glow.addColorStop(1, '#c7b9ff00');
      ctx.fillStyle = glow; ctx.fillRect(-48, -48, 96, 96);
      const image = companionSprite(box ? 'sealed-box' : 'mystery-egg', () => box ? mysteryBoxSVG() : mysteryEggSVG());
      if (image.complete && image.naturalWidth) ctx.drawImage(image, -27, -32, 54, 54);
      if (!this.reduced) this.drawParticles(ctx, '#dcd0ff', 5, 29);
      ctx.restore(); return;
    }
    if (pet || !state.visible || !this.service.verified) return;
    const v = companionVariant(state.variantId); if (!v) return;
    const targetPose = companionPose(v.id, this.reduced ? 0 : this.time, this.world.boat, this.layout(), width, this.world.currentSeaId);
    const action = this.life.behavior?.action;
    if (action && !this.reduced) {
      const t = action.time;
      if (action.kind === 'butterflies') { targetPose.x += Math.sin(t * 3) * 12; targetPose.y -= Math.abs(Math.sin(t * 3)) * 9; }
      else if (action.kind === 'affection') { targetPose.y -= Math.sin(Math.min(1, t / .5) * Math.PI) * 7; targetPose.angle += Math.sin(t * 7) * .12; }
      else if (['feathers', 'dawn', 'stars'].includes(action.kind)) targetPose.y -= Math.sin(t / action.duration * Math.PI) * 10;
    }
    if (this.poseId !== v.id || this.reduced || !this.pose || Math.hypot(targetPose.x - this.pose.x, targetPose.y - this.pose.y) > width * .6) {
      this.poseId = v.id; this.pose = { ...targetPose, facingScale: targetPose.facing || 1 };
    } else {
      const follow = 1 - Math.exp(-8 * (this.delta || .016));
      for (const key of ['x', 'y', 'angle']) this.pose[key] += (targetPose[key] - this.pose[key]) * follow;
      this.pose.facingScale += ((targetPose.facing || 1) - this.pose.facingScale) * follow * .65;
      this.pose.special = targetPose.special;
    }
    const pose = this.pose;
    ctx.save(); ctx.translate(pose.x, pose.y - cameraY + (this.world.boat.bobOffset || 0)); ctx.rotate(pose.angle);
    ctx.scale(pose.facingScale, 1);
    const rarity = COMPANION_RARITIES[v.rarity];
    const size=['fox','griffin','bunny','dragon','kirin','phoenix'].includes(v.speciesId)?62:54;
    drawCompanionRegalia(ctx, premiumLook(this.world.saveSystem, 'companion'), 0, -size*.3, size*.28, this.reduced ? 0 : this.time);
    if(drawSignatureCompanion(ctx,premiumLook(this.world.saveSystem,'companion'),0,0,size,this.reduced?0:this.time,v.speciesId)){this.life.renderAction(ctx,v);ctx.restore();return;}
    const split = v.speciesId !== 'otter';
    const artKey = `${v.id}:${state.growthStage || 0}:${!!state.shiny}`;
    const image = companionSprite(`${artKey}:body`, () => companionSVG(v.id, false, split ? 'body' : 'full', state));
    const breathe = this.reduced ? 1 : 1 + Math.sin(this.time * 2.2) * .018;
    ctx.scale(breathe, breathe);
    if (split) {
      const limbs = companionSprite(`${artKey}:limbs`, () => companionSVG(v.id, false, 'limbs', state));
      ctx.save();
      if (!this.reduced) {
        if (['moth', 'griffin', 'fairy', 'dragon', 'phoenix'].includes(v.speciesId)) ctx.scale(1 + Math.sin(this.time * (v.speciesId === 'moth' ? 15 : v.speciesId === 'fairy' ? 11 : v.speciesId === 'griffin' ? 4.1 : v.speciesId === 'phoenix' ? 3.2 : 3.7)) * .14, 1);
        else if (v.speciesId === 'wisp') ctx.scale(1 + Math.sin(this.time * 3) * .04, 1 - Math.sin(this.time * 3) * .04);
        else { ctx.translate(0, -8); ctx.rotate(Math.sin(this.time * (v.speciesId === 'bunny' ? 3 : 2)) * .07); ctx.translate(0, 8); }
      }
      if (limbs.complete && limbs.naturalWidth) ctx.drawImage(limbs, -size/2, -size*.574, size, size);
      ctx.restore();
    }
    if (image.complete && image.naturalWidth) ctx.drawImage(image, -size/2, -size*.574, size, size);
    this.life.renderAction(ctx, v);
    if (!this.reduced) this.drawParticles(ctx, state.shiny ? '#fff0b5' : v.accent, this.life.behavior?.action ? 8 : ['common', 'uncommon'].includes(v.rarity) ? 3 : 5, 23);
    ctx.restore();
  }
  drawParticles(ctx, color, count, radius) {
    ctx.fillStyle = color;
    for (let i = 0; i < count; i++) { const t = this.time * .55 + i * 2.399, x = Math.cos(t) * radius, y = Math.sin(t * 1.3) * radius - 4; ctx.globalAlpha = .25 + .4 * (Math.sin(t * 2) * .5 + .5); ctx.beginPath();if(i%2){ctx.ellipse(x,y,1,1,0,0,Math.PI*2);}else{ctx.moveTo(x,y-2.6);ctx.quadraticCurveTo(x+.5,y-.5,x+2.6,y);ctx.quadraticCurveTo(x+.5,y+.5,x,y+2.6);ctx.quadraticCurveTo(x-.5,y+.5,x-2.6,y);ctx.quadraticCurveTo(x-.5,y-.5,x,y-2.6);}ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  previewNotice() { return this.service.preview ? '<p class="bond-preview">Local development preview · separate from your account companion</p>' : ''; }
  show(title, html) {
    this.ui.activeModal = 'mystery-companion';
    this.ui.openModal(title, `<div class="bond-panel">${starfield()}${this.previewNotice()}${html}</div>`);
  }
  async open() {
    if (this.busy) return;
    if (this.service.phase === 'bonded') { if (!this.service.state.revealed) this.showHatch(this.service.state); else this.ui.openJournal('crew'); return; }
    if (this.service.phase === 'egg') { this.showEgg(); return; }
    this.busy = true;
    this.show('Unsealing the mystery', `<div id="bond-opening-wait"><div class="bond-egg-scene"><div class="bond-egg-art">${mysteryBoxSVG()}</div></div><h2>The seal begins to shimmer…</h2><p class="bond-fine" role="status">Keeping your discovery safe. One moment…</p></div>`);
    const waiting = document.getElementById('bond-opening-wait');
    this.ui._activeModalCleanup = () => { this.postponed = true; };
    const stillOpen = () => waiting.isConnected && this.ui.activeModal === 'mystery-companion';
    try {
      const state = await this.service.act('open');
      if (!stillOpen()) return;
      if (state?.phase === 'egg') { playCompanionCue(this.sound, 'open'); this.showEgg(); }
      else if (state?.phase === 'bonded') this.showHatch(state);
    }
    catch (error) { if (stillOpen()) this.showError(error, () => this.open()); }
    finally { this.busy = false; }
  }
  showError(error, retry) {
    this.show('A bond worth keeping', `<div class="bond-egg-art">${mysteryEggSVG()}</div><h2>Your mystery is safe</h2><p>${escape(error.message)}</p><button class="btn btn-primary" id="bond-retry">Try again</button>`);
    document.getElementById('bond-retry').onclick = retry;
  }
  showEgg() {
    const ready = this.service.save.data.level >= 35;
    this.show('A mysterious discovery', `<p class="bond-eyebrow">A GIFT FROM AN UNKNOWN SHORE</p><div class="bond-egg-scene"><div class="bond-orbit"></div><div class="bond-egg-art">${mysteryEggSVG()}</div></div><h2>${ready ? 'Something is stirring.' : 'A little mystery, safely in your care.'}</h2><p class="bond-story">${eggText}</p><div class="bond-milestone"><span>Discovered at Level 25</span><span>${ready ? 'Ready to hatch' : `Hatches at Level 35 · ${Math.max(0, 35 - this.service.save.data.level)} levels to go`}</span></div><p class="bond-fine">One egg. One lifelong friend. Your companion is permanent and cannot be rerolled.</p><button class="btn btn-primary" id="bond-egg-continue">${ready ? 'Hatch Mystery Egg' : 'Keep it safe'}</button><details class="bond-odds"><summary>Discover the possible companions & odds</summary>${this.catalogHTML()}</details>`);
    this.postponed = false;
    document.getElementById('bond-egg-continue').onclick = () => ready ? this.hatch() : this.ui.closeModal();
  }
  async hatch() {
    if (this.busy) return;
    // Guard the presentation as well as the server transaction: inspecting the
    // level-25 gift must never start a hatch animation or a hatch request.
    if (this.service.save.data.level < 35) { this.showEgg(); return; }
    this.busy = true;
    this.show('Something is stirring', `<div id="bond-hatch-wait"><div class="bond-egg-scene"><div class="bond-orbit"></div><div class="bond-egg-art">${mysteryEggSVG()}</div></div><h2>A heartbeat beneath the shell…</h2><p class="bond-fine" role="status">Your lifelong bond is being saved. One moment…</p></div>`);
    const waiting = document.getElementById('bond-hatch-wait');
    this.ui._activeModalCleanup = () => { this.postponed = true; };
    const stillOpen = () => waiting.isConnected && this.ui.activeModal === 'mystery-companion';
    try { const state = await this.service.act('hatch'); if (state?.phase === 'bonded' && stillOpen()) this.showHatch(state); }
    catch (error) { this.postponed = true; if (stillOpen()) this.showError(error, () => { this.postponed = false; this.hatch(); }); }
    finally { this.busy = false; }
  }
  showHatch(state) {
    if (this.cinematic) return;
    if (this.service.save.data.level < 35) { this.showEgg(); return; }
    this.cinematic = true; this.postponed = true;
    const v = companionVariant(state.variantId); if (!v) { this.cinematic = false; return; }
    const pet = COMPANION_SPECIES[v.speciesId], rarity = COMPANION_RARITIES[v.rarity];
    const targetIndex = 77;
    // Build spinner strip containing all 20 rare unobtainable decoy illusions + real variants, landing strictly on the committed winner
    const decoyQueue = COMPANION_DECOYS.map((d, idx) => COMPANION_DECOYS[(idx * 7 + 3) % COMPANION_DECOYS.length]);
    let decoyPtr = 0;
    const cards = Array.from({ length: 85 }, (_, i) => {
      if (i === targetIndex) return { isDecoy: false, card: v, title: pet.name, sub: v.name, rarity: v.rarity, svg: companionSVG(v.id, false, 'full', state) };
      const nearWinner = i >= targetIndex - 2 && i <= targetIndex + 2;
      if ((nearWinner || i % 2 === 0) && decoyPtr < decoyQueue.length) {
        const d = decoyQueue[decoyPtr++];
        return { isDecoy: true, card: d, title: d.speciesName, sub: d.variantName, rarity: d.rarity, svg: companionDecoySVG(d.id) };
      }
      if (i % 3 === 1 && COMPANION_DECOYS.length) {
        const d = COMPANION_DECOYS[(i * 5 + 1) % COMPANION_DECOYS.length];
        return { isDecoy: true, card: d, title: d.speciesName, sub: d.variantName, rarity: d.rarity, svg: companionDecoySVG(d.id) };
      }
      const rVar = COMPANION_VARIANTS[(i * 17 + 7) % COMPANION_VARIANTS.length];
      return { isDecoy: false, card: rVar, title: COMPANION_SPECIES[rVar.speciesId].name, sub: rVar.name, rarity: rVar.rarity, svg: companionSVG(rVar.id, false) };
    });
    this.show('Written in the stars', `<div id="bond-cinema" style="--bond-rarity:${rarity.color}"><p class="bond-eyebrow" id="bond-stage-label">YOUR EGG IS AWAKENING</p><div class="bond-hatch-stage"><div class="bond-orbit"></div><div class="bond-hatching-egg">${mysteryEggSVG(true)}</div><div class="bond-hatch-light"></div></div><div class="bond-spinner-stage" hidden><h2 id="bond-suspense-copy">Somewhere among the stars…</h2><div class="bond-spinner-window"><div class="bond-spinner-shimmer" aria-hidden="true"></div><div class="bond-spinner-pointer"></div><div class="bond-spinner-strip">${cards.map(c => `<div class="bond-spinner-card${c.isDecoy ? ' bond-spinner-decoy' : ''}" data-card-id="${escape(c.card.id)}" style="--bond-rarity:${COMPANION_RARITIES[c.rarity].color}">${c.svg}<strong>${escape(c.title)}</strong><small>${escape(c.sub)}</small>${c.isDecoy ? '<span class="bond-illusion-label">Decorative illusion</span>' : rarityBadge(c.rarity)}</div>`).join('')}</div></div><div class="bond-spinner-constellation" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><p class="bond-fine" id="bond-spinner-whisper">A thousand journeys. One forever friend.</p><p class="bond-fine">Star illusions are decorative. Only the 30 field-guide appearances can be awarded.</p></div><div class="bond-result" hidden><p class="bond-eyebrow">OF ALL THE SEAS, IT CHOSE YOU</p><div class="bond-reveal-burst" aria-hidden="true">${Array.from({length:20},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</div><div class="bond-result-art"><div class="bond-portrait-radiance" aria-hidden="true"></div>${companionSVG(v.id, true, 'full', state)}</div>${state.shiny ? '<p class="bond-shiny">&#10022; SHINY DISCOVERY &middot; 1 IN 512</p>' : ''}${state.growthStage ? `<p class="bond-growth-badge">${GROWTH_NAMES[state.growthStage]} form</p>` : ''}${rarityBadge(v.rarity)}<h2 class="bond-companion-title">${pet.name}</h2><p class="bond-variant">${v.name} variant</p><p class="bond-story">${pet.description}</p><div class="bond-ability"><strong>${pet.ability}</strong><span>${companionBenefit(state)}</span><small>Always active, even when your companion is hidden.</small></div><button class="btn btn-primary" id="bond-accept">Sail together</button></div><p class="bond-error" id="bond-cinema-error" role="status"></p></div>`);
    const root = document.getElementById('bond-cinema'), timers = [], sounds = [], animations = [];
    let ended = false, cleaned = false;
    const finish = () => {
      if (ended || cleaned) return; ended = true;
      timers.forEach(clearTimeout); animations.forEach(a => a.cancel());
      root.querySelector('.bond-hatch-stage').hidden = true; root.querySelector('.bond-spinner-stage').hidden = true;
      root.querySelector('.bond-result').hidden = false; root.querySelector('#bond-stage-label').hidden = true;
      root.classList.add('is-revealed');
      sounds.push(playCompanionCue(this.sound, 'reveal'));
      document.getElementById('modal-container')?.classList.add('bond-reveal-modal');
      root.querySelector('#bond-accept').focus({ preventScroll: true });
    };
    const spin = () => {
      if (cleaned || ended) return;
      root.querySelector('.bond-hatch-stage').hidden = true; root.querySelector('.bond-spinner-stage').hidden = false;
      root.querySelector('#bond-stage-label').textContent = 'FOLLOW YOUR CONSTELLATION';
      const strip = root.querySelector('.bond-spinner-strip'), windowEl = root.querySelector('.bond-spinner-window'), winner = strip.children[targetIndex];
      const distance = winner.offsetLeft + winner.offsetWidth / 2 - windowEl.clientWidth / 2;
      const animation = strip.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-distance}px)` }], { duration: 13200, easing: 'cubic-bezier(.09,.54,.13,1)', fill: 'forwards' });
      animations.push(animation); animation.onfinish = () => {
        winner.classList.add('is-winner'); root.classList.add('is-settled');
        root.querySelector('#bond-suspense-copy').textContent = 'Your stars have aligned.';
        root.querySelector('#bond-spinner-whisper').textContent = 'It was always meant to be you.';
        sounds.push(playCompanionCue(this.sound, 'open'));
        timers.push(setTimeout(finish, 1200));
      };
      [[3300,'Following a distant heartbeat…'],[8100,'A little closer to home…'],[11600,'One last shimmering star…']].forEach(([delay,copy])=>timers.push(setTimeout(()=>{ if(!ended&&!cleaned) root.querySelector('#bond-suspense-copy').textContent=copy; },delay)));
      [60,150,250,370,510,660,830,1020,1240,1490,1770,2090,2450,2860,3320,3840,4420,5070,5800,6620,7540,8570,9710,10960,12340].forEach(delay => timers.push(setTimeout(() => sounds.push(playCompanionCue(this.sound, 'tick')), delay)));
    };
    this.ui._activeModalCleanup = () => { cleaned = true; timers.forEach(clearTimeout); animations.forEach(a => a.cancel()); sounds.forEach(stop => stop()); this.cinematic = false; this.postponed = true; document.getElementById('modal-container')?.classList.remove('bond-reveal-modal'); };
    root.querySelector('#bond-accept').onclick = async event => {
      const button = event.currentTarget; button.disabled = true;
      try { await this.service.act('acknowledge'); this.ui.closeModal(); this.ui.showToast(`${pet.name} is now your lifelong companion. Find your friend in Vessel Crew.`); }
      catch (error) { root.querySelector('#bond-cinema-error').textContent = error.message; button.disabled = false; }
    };
    if (this.reduced) finish();
    else { sounds.push(playCompanionCue(this.sound, 'hatch')); timers.push(setTimeout(spin, 2800)); }
  }
  catalogHTML() {
    return `<div class="bond-odds-rates">${Object.values(COMPANION_RARITIES).map(r => `<span style="color:${r.color}">${r.name} <b>${r.weight / 100}%</b></span>`).join('')}</div><p class="bond-fine">Each appearance within a rarity is equally likely. All 30 appearances can become your companion. Variants share their species' passive. Every new egg also has an independent 1 in 512 chance of a permanent Shiny appearance.</p><div class="bond-catalog">${Object.entries(COMPANION_SPECIES).map(([id, pet]) => `<article>${companionSVG(COMPANION_VARIANTS.find(v => v.speciesId === id).id, false)}<strong>${pet.name}</strong>${rarityBadge(pet.rarity)}<small>${pet.benefit}</small><span>${COMPANION_VARIANTS.filter(v => v.speciesId === id).map(v => `<i title="${escape(v.name)}" style="background:${v.body}"></i>`).join('')}</span></article>`).join('')}</div>`;
  }
  crewTheme(){
    const bundle = equippedCompanion(this.service.save.data);
    if (bundle) {
      return `--bond-primary:${bundle.colors?.[0] || '#90c8dc'};--bond-secondary:${bundle.colors?.[1] || bundle.colors?.[2] || '#7c96d8'}`;
    }
    const state=this.service.state,v=companionVariant(state?.variantId);
    const look=v?companionAppearance(v,state):{body:'#7497b5',accent:'#a298c4'};
    return `--bond-primary:${look.body};--bond-secondary:${look.accent}`;
  }
  crewHTML(switchButton = '') {
    const activeBundle = equippedCompanion(this.service.save.data);
    const state = this.service.state, v = companionVariant(state?.variantId), pet = v && COMPANION_SPECIES[v.speciesId];
    const level = this.service.save.data.level;
    if (activeBundle) {
      const rarity = activeBundle.rarity === 'mythic' ? 'mythical' : (activeBundle.rarity || 'mythical');
      const magic = ['epic', 'legendary', 'mythical'].includes(rarity);
      const portrait = `<div class="bond-crew-bundle-stage" data-companion-bundle="${escape(activeBundle.id)}" data-collection-id="${escape(activeBundle.collectionId)}">
        <canvas class="bond-crew-bundle-canvas" id="bond-crew-bundle-canvas" aria-label="${escape(activeBundle.name)}"></canvas>
        <div class="bond-crew-bundle-fallback">${companionArtwork(activeBundle.id)}</div>
      </div>`;
      const abilityBlock = v
        ? `<div class="bond-ability"><strong>Active Passive: ${pet.ability}</strong><span>${companionBenefit(state)}</span><small>${escape(activeBundle.name)} sails beside your vessel while ${escape(state.name || pet.name)}'s earned passive remains active.</small></div>`
        : `<div class="bond-ability"><strong>Exotic Bundle Companion</strong><span>Sails beside your vessel across every realm (${escape(activeBundle.movement || 'glide')} motion)</span><small>Reach Level 35 to hatch a Mystery Egg whose passive pairs alongside any equipped Companion Beast.</small></div>`;
      const eggFollowup = !v
        ? (level >= 35 && this.service.phase === 'egg'
            ? `<button type="button" class="btn btn-primary" id="bond-hatch-egg">Hatch Mystery Egg</button>`
            : level >= 25
            ? `<button type="button" class="btn btn-primary" id="bond-inspect">${this.service.phase === 'box' ? 'Open Mystery Box' : 'Inspect your mystery'}</button>`
            : `<span class="bond-milestone">Mystery Egg arrives at Level 25 &middot; ${Math.max(0, 25 - level)} levels to go</span>`)
        : `${!state.revealed ? '<button type="button" class="btn btn-primary" id="bond-hatch-egg">Hatch Mystery Egg</button>' : ''}${this.life.crewHTML(state)}`;
      return `<section class="bond-crew" style="${this.crewTheme()}" data-equipped-companion="${escape(activeBundle.id)}" data-stage="${state?.growthStage||0}" data-rarity="${rarity}" data-shiny="false" aria-label="Companion Beast">
        ${magic ? '<div class="bond-crew-aura" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' : ''}
        <header class="bond-crew-heading"><div class="bond-title"><h2>Companion Beast</h2>${switchButton}</div><div class="bond-corner">${rarityBadge(rarity)}<span class="bond-active-pill">Equipped</span></div></header>
        <div class="bond-crew-main"><div class="bond-crew-art">${portrait}</div><div class="bond-crew-identity">
          <div class="bond-name-heading"><h3>${escape(activeBundle.name)}</h3></div>
          <p class="bond-crew-species">${escape(activeBundle.collectionName)} &middot; ${escape(activeBundle.title)}</p><p>${escape(activeBundle.story)}</p>
        </div></div>
        ${abilityBlock}
        ${eggFollowup}
        <p class="bond-error" id="bond-preference-status" role="status">${escape(this.service.error)}</p><details class="bond-odds"><summary>Companion field guide &amp; drop rates</summary>${this.catalogHTML()}</details></section>`;
    }
    const rarity = v?.rarity || 'sealed';
    const magic = ['epic', 'legendary', 'mythical'].includes(rarity);
    const portrait = v ? companionSVG(v.id, true, 'full', state) : this.service.phase === 'box' ? mysteryBoxSVG() : mysteryEggSVG();
    return `<section class="bond-crew" style="${this.crewTheme()}" data-equipped-companion="bonded" data-stage="${state?.growthStage||0}" data-rarity="${rarity}" data-shiny="${!!state?.shiny}" aria-label="Companion Beast">
      ${magic ? '<div class="bond-crew-aura" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' : ''}
      <header class="bond-crew-heading"><div class="bond-title"><h2>Companion Beast</h2>${switchButton}</div>${v ? `<div class="bond-corner">${rarityBadge(rarity)}<button type="button" class="btn btn-secondary" id="bond-visibility" aria-pressed="${state.visible}">${state.visible ? 'Hide companion' : 'Show companion'}</button></div>` : '<span class="bond-awaiting">Awaiting first light</span>'}</header>
      ${this.previewNotice()}
      <div class="${v ? 'bond-crew-main' : 'bond-crew-unhatched'}"><div class="bond-crew-art">${portrait}</div><div class="bond-crew-identity">
        <div class="bond-name-heading"><h3>${v ? escape(state.name || pet.name) : this.service.phase === 'locked' ? 'A friend on the horizon' : this.service.phase === 'box' ? 'A sealed gift from the sea' : 'Something is stirring'}</h3>${v?`<button type="button" id="bond-edit-name" aria-label="Edit companion name" title="Edit companion name" aria-expanded="false" aria-controls="bond-name-form">${simpleIcon('pencil')}</button>`:''}</div>
        ${v ? `<p class="bond-crew-species">${pet.name} &middot; ${v.name}</p><p>${pet.description}</p>` : '<p>A floating box finds you at Level 25. Its egg hatches at Level 35, revealing one permanent magical companion.</p><p class="bond-fine">One lifelong bond. No swaps or rerolls.</p>'}
      </div></div>
      ${v ? `<div class="bond-ability"><strong>${pet.ability}</strong><span>${companionBenefit(state)}</span><small>${this.service.verified ? 'Always active, including when hidden.' : 'Connect to verify your bond.'}</small></div>
        <div class="bond-crew-controls"><form id="bond-name-form" hidden><label for="bond-name">Companion name <small>24 characters max</small></label><div class="bond-name-row"><input id="bond-name" value="${escape(state.name||'')}" placeholder="Choose a name" maxlength="48" required autocomplete="off"><button class="btn btn-secondary" type="submit">Save name</button><button class="btn btn-secondary" type="button" id="bond-name-cancel">Cancel</button></div></form></div>
        ${!state.revealed ? '<button type="button" class="btn btn-primary" id="bond-hatch-egg">Hatch Mystery Egg</button>' : ''}${this.life.crewHTML(state)}` : (level >= 35 && this.service.phase === 'egg') ? '<button type="button" class="btn btn-primary" id="bond-hatch-egg">Hatch Mystery Egg</button>' : level >= 25 ? `<button type="button" class="btn btn-primary" id="bond-inspect">${this.service.phase === 'box' ? 'Open Mystery Box' : 'Inspect your mystery'}</button>` : `<span class="bond-milestone">Reach Level 25 &middot; ${25 - level} levels to go</span>`}
      <p class="bond-error" id="bond-preference-status" role="status">${escape(this.service.error)}</p><details class="bond-odds"><summary>Companion field guide &amp; drop rates</summary>${this.catalogHTML()}</details></section>`;
  }

  cleanupCrew() {
    this._stopCrewBundlePreview?.();
    this._stopCrewBundlePreview = null;
  }

  bindCrew() {
    this.cleanupCrew();
    const bundleStage = document.querySelector('.bond-crew-bundle-stage');
    const bundleCanvas = document.getElementById('bond-crew-bundle-canvas');
    if (bundleStage && bundleCanvas && bundleStage.dataset.companionBundle) {
      this._stopCrewBundlePreview = startShopScene(bundleCanvas, [bundleStage.dataset.companionBundle], {
        collectionId: bundleStage.dataset.collectionId || undefined,
        maxFps: 30,
        preview: { mode: 'companion', night: true },
      });
      const fallback = bundleStage.querySelector('.bond-crew-bundle-fallback');
      if (fallback) fallback.hidden = true;
    }
    this.life.bindCrew();
    const editor=document.getElementById('bond-name-form'),pencil=document.getElementById('bond-edit-name');
    const editName=open=>{if(!editor||!pencil)return;editor.hidden=!open;pencil.setAttribute('aria-expanded',String(open));if(open)document.getElementById('bond-name').focus();else pencil.focus();};
    pencil?.addEventListener('click',()=>editName(editor.hidden));
    document.getElementById('bond-name-cancel')?.addEventListener('click',()=>editName(false));
    document.getElementById('bond-inspect')?.addEventListener('click', () => this.open());
    document.getElementById('bond-hatch-egg')?.addEventListener('click', () => this.open());
    const savePreferences = async (values, button) => {
      const panel = button.closest('.bond-crew');
      button.disabled = true;
      try { const state = await this.service.act('preferences', values); if (state && panel.isConnected && ['journal', 'journalLogbook'].includes(this.ui.activeModal)) this.ui.openJournal('crew'); }
      catch (error) { const status = panel.querySelector('#bond-preference-status'); if (status) status.textContent = error.message; button.disabled = false; }
    };
    document.getElementById('bond-name-form')?.addEventListener('submit', event => { event.preventDefault(); savePreferences({ name: document.getElementById('bond-name').value }, event.currentTarget.querySelector('button')); });
    document.getElementById('bond-visibility')?.addEventListener('click', event => savePreferences({ visible: !this.service.state.visible }, event.currentTarget));
  }
}
