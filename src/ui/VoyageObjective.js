import { advanceFirstCast, nextVoyageObjective } from '../systems/VoyageGuidance.js';

const prompts={
  cast:['Make your first cast','Press the water, aim away from your boat, then release.'],
  steer:['Steer your hook','Move your pointer, drag underwater, or use ← → / A D.'],
  catch:['Guide your hook into a fish','Touch a swimming fish with the hook to catch it. Avoid the hazards.'],
  reel:['Bring your catch aboard','Tap the water, press Space, or use Reel Up. You can still steer on the way back.'],
  sell:['Sell your first catch','Choose Sell All in your catch summary, or sell a kept catch from Inventory.'],
};
export class VoyageObjective {
  constructor(ui) {
    this.ui=ui;this.save=ui.saveSystem;
    this.root=document.createElement('aside');this.root.id='voyage-objective';this.root.hidden=true;
    this.root.setAttribute('aria-label','Fishing guidance and next objective');
    this.root.innerHTML='<div class="voyage-objective-copy" role="status" aria-live="polite"><small></small><strong></strong><p></p><span></span></div><div class="voyage-objective-controls"><button type="button" id="voyage-objective-dismiss" aria-label="Hide fishing guidance and objective" title="Hide guidance">×</button><button type="button" id="voyage-objective-action"></button></div>';
    document.body.appendChild(this.root);
    this.root.querySelector('#voyage-objective-dismiss').onclick=()=>{this.save.data.settings.hideVoyageObjective=true;this.save.save();this.root.hidden=true;};
    this.root.querySelector('#voyage-objective-action').onclick=()=>{const step=this.save.data.settings.firstCastStep;if(step==='sell')ui.openInventory('fish');else if(this.objective?.action==='shop')ui.openShop();else if(this.objective?.action==='journal')ui.openJournal();};
    this.save.onInventorySold=()=>this.action('sell');
    const place=()=>{const bottom=document.getElementById('game-hud')?.getBoundingClientRect?.()?.bottom||60;this.root.style.top=`${Math.ceil(bottom+10)}px`;};
    place();
    if(globalThis.ResizeObserver){this.hudObserver=new ResizeObserver(place);this.hudObserver.observe(document.getElementById('game-hud'));}
    else globalThis.addEventListener?.('resize',place);
  }
  start({practice=false}={}) {
    const s=this.save.data.settings;
    if(practice){s.firstCastStep='cast';s.hideVoyageObjective=false;}
    else if(!s.firstCastStep&&!s.hasSeenTutorial){s.firstCastStep=(this.save.data.stats?.totalCasts||0)<3?'cast':'done';}
    if(['steer','catch','reel'].includes(s.firstCastStep))s.firstCastStep=this.save.getInventory().some(i=>i.speciesId||i.category==='fish')?'sell':'cast';
    s.hasSeenTutorial=true;this.save.save();this.refresh();
  }
  action(event) {
    const s=this.save.data.settings;
    if(!s.firstCastStep)return;
    const next=advanceFirstCast(s.firstCastStep,event);
    if(next!==s.firstCastStep){s.firstCastStep=next;this.save.save();this.refresh();}
  }
  refresh(hook,gameState) {
    if(hook){this.hook=hook;this.gameState=gameState;}
    const s=this.save.data.settings,state=this.gameState||'SURFACE_IDLE';
    const step=s.firstCastStep;
    const guiding=!!prompts[step];
    const blocked=!!this.ui.activeModal||this.ui.aquariumOpen||this.ui.introPlaying||!document.getElementById('welcome-popup')?.classList.contains('welcome-overlay-hidden');
    this.root.hidden=!!s.hideVoyageObjective||blocked||(!guiding&&state!=='SURFACE_IDLE');
    if(this.root.hidden)return;
    this.objective=guiding?null:nextVoyageObjective(this.save.data);
    if(!guiding&&!this.objective){this.root.hidden=true;return;}
    const title=guiding?prompts[step][0]:this.objective.title;
    const text=guiding?prompts[step][1]:this.objective.text;
    const detail=guiding?'':this.objective.detail;
    const key=[step,title,text,detail].join('|');
    if(key!==this.key){this.key=key;this.root.dataset.step=guiding?step:'objective';
      this.root.querySelector('small').textContent=guiding?'Your first catch':'Next objective · optional';
      this.root.querySelector('strong').textContent=title;this.root.querySelector('p').textContent=text;this.root.querySelector('.voyage-objective-copy > span').textContent=detail;
      const button=this.root.querySelector('#voyage-objective-action');button.hidden=guiding&&step!=='sell';button.textContent=guiding?'Open Inventory':this.objective.button;
    }
    const levelTip=document.getElementById('level-tip-banner');if(levelTip)levelTip.hidden=true;
  }
}
