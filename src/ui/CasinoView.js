import {casinoRealm,CASINO_VISIT_SECONDS} from '../rendering/DriftingCasinoArt.js';
import {CasinoTable,casinoBalance,recoverCasinoRound} from '../systems/CasinoTable.js';
import {evaluateBlackjackHand,rouletteLandingRotation} from '../systems/CasinoRules.js';
import {rouletteArtwork,cardArtwork} from './CasinoArtwork.js';
import {simpleIcon} from './SimpleIcons.js';
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clock=seconds=>{const remaining=Math.max(0,Math.ceil(seconds));return `${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}`;};

export function openIslandCasinoModal(ui,save,sound,island){
  if(island&&(!island.active||island.timer<=0)){ui.showToast('The casino has drifted away.');return;}
  const theme=casinoRealm(island?.seaId||save.getCurrentSea?.()||1);
  recoverCasinoRound(save);
  const table=new CasinoTable(save),timers=new Set(),animations=new Set();
  let disposed=false,tab='roulette',currency='coins',stake=50,bet='red',spinning=false,busy=false;
  let wheelAngle=0,rouletteResult=null,displayBalances=null;
  let hand=null,playerShown=0,dealerShown=0,hideDealer=true,newCard='';
  let rouletteStatus={kind:'ready',text:'Choose a side, then give the wheel a spin.'};
  let bjStatus={kind:'ready',text:'Get closer to 21 than the dealer, without going over.'};
  const available=()=>!island||(island.active&&island.timer>0);
  const balance=cur=>casinoBalance(save,cur);
  const locked=()=>spinning||busy||!!table.round;
  const money=(amount,cur=currency)=>`<span class="casino-amount">${simpleIcon(cur==='gems'?'gem':'coin')}<span>${cur==='coins'?'$':''}${Math.abs(amount).toLocaleString()}</span></span>`;
  const later=(callback,ms)=>{const id=setTimeout(()=>{timers.delete(id);if(!disposed)callback();},ms);timers.add(id);return id;};
  const cue=kind=>sound?.playCasinoCue?.(kind);
  const attempt=callback=>{try{callback();}catch(error){ui.showToast(error.message||'Could not place that wager.');}};
  const statusHtml=status=>`<div class="casino-result-banner result-${status.kind}" role="status" aria-live="polite" aria-atomic="true">${['win','loss','push'].includes(status.kind)?`<span class="casino-outcome-art" aria-hidden="true">${simpleIcon(status.kind==='win'?'sun':status.kind==='loss'?'moon':'compass')}</span><span class="casino-outcome-label">${status.kind==='win'?'YOU WON':status.kind==='loss'?'ROUND LOST':'WAGER RETURNED'}</span>`:''}<strong>${escape(status.text)}</strong>${status.detail?`<small>${escape(status.detail)}</small>`:''}</div>`;
  function body(){
    const disabled=locked()?'disabled':'',max=Math.max(1,balance(currency));
    stake=Math.max(1,Math.min(max,Math.floor(Number(stake)||1)));
    const presets=currency==='gems'?[1,2,5,10]:[25,100,500,2500];
    const viewBalance=cur=>spinning&&displayBalances?displayBalances[cur]:balance(cur);
    const playerTotal=hand?evaluateBlackjackHand(hand.player.slice(0,playerShown)).total:0;
    const dealerTotal=hand?evaluateBlackjackHand(hand.dealer.slice(0,hideDealer?1:dealerShown)).total:0;
    return `<section class="casino-panel" style="--casino-accent:${theme.accent};--casino-glow:${theme.glow};--casino-felt:${theme.felt};--casino-ink:${theme.ink}" data-game="${tab}" data-state="${spinning?'spinning':busy?'animating':table.round?'playing':'ready'}">
      <div class="casino-header"><div class="casino-npc-badge"><span class="casino-isle-icon">${simpleIcon('palm')}</span><div><strong>${theme.name}</strong><small id="casino-visit-status">${available()?`Drifting away in <span id="casino-timer-text">${clock(island?.timer??CASINO_VISIT_SECONDS)}</span>`:"Visit ended. Finish your current hand."}</small></div></div><div class="casino-balances"><span class="casino-bal-pill">${money(viewBalance('coins'),'coins')}</span><span class="casino-bal-pill is-gems">${money(viewBalance('gems'),'gems')}</span></div></div>
      <p class="casino-departure" role="status" aria-live="polite" id="casino-departure" ${available()?'hidden':''}>The casino has drifted away. Your current round can still finish.</p>
      <div class="casino-tabs" role="tablist" aria-label="Casino games">${['roulette','blackjack'].map(game=>`<button type="button" role="tab" aria-selected="${tab===game}" class="tab-btn ${tab===game?'active':''}" data-casino-tab="${game}" ${disabled}>${simpleIcon(game==='roulette'?'roulette':'cards')}${game==='roulette'?'Roulette':'Blackjack'}</button>`).join('')}</div>
      <div class="casino-wager-bar"><div class="casino-currency-toggle" aria-label="Wager currency">${['coins','gems'].map(cur=>`<button type="button" class="btn btn-sm ${currency===cur?'btn-primary':'btn-secondary'}" data-casino-cur="${cur}" aria-pressed="${currency===cur}" ${disabled}>${simpleIcon(cur==='coins'?'coin':'gem')}${cur==='coins'?'Gold':'Gems'}</button>`).join('')}</div><div class="casino-bet-row"><span class="casino-wager-label">Wager</span>${presets.map(n=>`<button type="button" class="btn btn-sm ${stake===n?'btn-buy':'btn-outline'}" data-casino-preset="${n}" ${disabled}>${currency==='coins'?'$':''}${n.toLocaleString()}</button>`).join('')}<input type="number" inputmode="numeric" id="casino-stake-input" min="1" max="${max}" step="1" value="${stake}" aria-label="Wager amount" ${disabled}></div></div>
      ${tab==='roulette'?`<div class="casino-game-box roulette-game"><div class="roulette-visual">${rouletteArtwork(wheelAngle,rouletteResult)}<p class="casino-table-caption">A pearl on the tide</p></div><div class="roulette-betting"><div class="casino-game-heading"><span>${simpleIcon('chip')}Choose your bet</span><small>All wins return 2× the wager</small></div><div class="roulette-options-grid">${['red','black','odd','even'].map(type=>`<button type="button" class="roulette-opt is-${type} ${bet===type?'selected':''}" data-rbet="${type}" aria-pressed="${bet===type}" ${disabled}><span class="bet-token token-${type}">${type==='odd'?'1 · 3':type==='even'?'2 · 4':''}</span><strong>${type[0].toUpperCase()+type.slice(1)}</strong><span class="bet-check">${bet===type?'✓':''}</span></button>`).join('')}</div>${statusHtml(rouletteStatus)}<button type="button" class="btn btn-buy casino-play-btn" id="btn-roulette-spin" ${locked()||balance(currency)<1||!available()?'disabled':''}>${simpleIcon('roulette')}${spinning?'Spinning…':`Spin the wheel · ${money(stake)}`}</button><p class="casino-rules">Wins return 2&times; including your wager. Zero loses all four bets.</p></div></div>`:
      `<div class="casino-game-box blackjack-game"><div class="blackjack-table"><div class="bj-hand-section"><div class="bj-label"><span>Dealer</span><strong>${dealerTotal?`${dealerTotal}${hideDealer?' + ?':''}`:'—'}</strong></div><div class="bj-cards">${hand?hand.dealer.slice(0,dealerShown).map((card,i)=>cardArtwork(card,{hidden:hideDealer&&i===1,fresh:newCard===`d${i}`})).join(''):`${cardArtwork(null,{hidden:true})}${cardArtwork(null,{hidden:true})}`}</div></div><div class="bj-table-mark">${simpleIcon('spade')}<span>BLACKJACK PAYS 3:2</span><small>Dealer stands on 17</small></div><div class="bj-hand-section"><div class="bj-label"><span>Your hand</span><strong>${playerTotal||'—'}</strong></div><div class="bj-cards">${hand?hand.player.slice(0,playerShown).map((card,i)=>cardArtwork(card,{fresh:newCard===`p${i}`})).join(''):'<span class="casino-empty-hand">Your next little adventure starts here.</span>'}</div></div></div>${statusHtml(bjStatus)}<div class="bj-actions">${table.round?`<button type="button" class="btn btn-primary" id="btn-bj-hit" ${busy?'disabled':''}>Draw a card</button><button type="button" class="btn btn-warning" id="btn-bj-stand" ${busy?'disabled':''}>Stand</button>${hand?.player.length===2?`<button type="button" class="btn btn-secondary" id="btn-bj-double" ${busy||balance(hand.currency)<hand.stake?'disabled':''}>Double</button>`:''}`:`<button type="button" class="btn btn-buy casino-play-btn" id="btn-bj-deal" ${busy||!available()||balance(currency)<1?'disabled':''}>${simpleIcon('cards')}${busy?'Dealing…':`Deal a hand · ${money(stake)}`}</button>`}</div><p class="casino-rules">Aces count as 1 or 11. Closing the table stands your current hand.</p></div>`}
    </section>`;
  }
  function render(){
    if(disposed||ui.activeModal!=='island_casino')return;
    const content=document.getElementById('modal-content'),focus=document.activeElement;
    const focusKey=focus?.id?`#${focus.id}`:focus?.dataset?.rbet?`[data-rbet="${focus.dataset.rbet}"]`:focus?.dataset?.casinoTab?`[data-casino-tab="${focus.dataset.casinoTab}"]`:null;
    content.innerHTML=body();bind();if(focusKey)content.querySelector(focusKey)?.focus({preventScroll:true});
  }
  function finishHand(result){
    busy=false;newCard='';hideDealer=false;hand=result.round;playerShown=hand.player.length;dealerShown=hand.dealer.length;
    const positive=result.net>0,returned=result.payout;
    bjStatus={kind:positive?'win':result.net===0?'push':'loss',text:`${result.reason} ${result.net>0?'+':''}${result.net<0?'-':''}${hand.currency==='coins'?'$':''}${Math.abs(result.net).toLocaleString()}${hand.currency==='gems'?' gems':''}`,detail:returned?`Returned ${returned.toLocaleString()} ${hand.currency==='coins'?'gold':'gems'}, including your wager.`:'A fresh hand is waiting for you.'};
    cue(positive?'win':result.net===0?'push':'lose');render();
    ui.showToast(`${positive?'You won':result.net===0?'Wager returned':'Round lost'} · ${result.net>0?'+':result.net<0?'−':''}${Math.abs(result.net).toLocaleString()} ${hand.currency==='gems'?'gems':'gold'}`);
  }
  function revealDealer(result){
    busy=true;hand=result.round;playerShown=hand.player.length;hideDealer=false;dealerShown=Math.min(2,hand.dealer.length);newCard='d1';
    bjStatus={kind:'playing',text:'The dealer reveals…'};cue('card');render();

    const step=matchMedia('(prefers-reduced-motion: reduce)').matches?70:350;
    for(let i=2;i<hand.dealer.length;i++)later(()=>{dealerShown=i+1;newCard=`d${i}`;cue('card');render();},(i-1)*step);
    later(()=>finishHand(result),Math.max(1,hand.dealer.length-1)*step+120);
  }
  function spin(){
    if(locked()||!available())return;
    attempt(()=>{
      displayBalances={coins:balance('coins'),gems:balance('gems')};displayBalances[currency]-=stake;
      const result=table.spin(bet,stake,currency);const target=rouletteLandingRotation(result.pocket,wheelAngle);
      spinning=true;rouletteResult=null;rouletteStatus={kind:'spinning',text:'Round and round the pearl goes…'};cue('chip');render();
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,duration=reduced?320:3600;

      const finish=()=>{if(!spinning||disposed)return;spinning=false;wheelAngle=target;rouletteResult=result;displayBalances=null;
        rouletteStatus={kind:result.won?'win':'loss',text:`${result.pocket} · ${result.color.toUpperCase()}${result.pocket?` · ${result.pocket%2?'ODD':'EVEN'}`:''}`,detail:result.won?`You won ${result.stake.toLocaleString()} ${result.currency==='coins'?'gold':'gems'}. ${result.payout.toLocaleString()} returned in total.`:`${result.stake.toLocaleString()} ${result.currency==='coins'?'gold':'gems'} wagered. Try another tide.`};
        cue('land');later(()=>cue(result.won?'win':'lose'),100);render();ui.showToast(`${result.won?'You won':'Round lost'} · ${result.won?'+':'−'}${Math.abs(result.payout-result.stake).toLocaleString()} ${result.currency==='gems'?'gems':'gold'}`);};
      if(!reduced){
        sound?.playCasinoSpin?.(duration/1000);
        const disc=document.getElementById('roulette-wheel-disc'),ball=document.getElementById('roulette-ball-track');
        const animation=disc.animate([{transform:`rotate(${wheelAngle}deg)`},{transform:`rotate(${target}deg)`}],{duration,easing:'cubic-bezier(.12,.7,.1,1)',fill:'forwards'});
        animations.add(animation);animation.onfinish=()=>{animations.delete(animation);finish();};
        const ballAnimation=ball.animate([{transform:'rotate(0deg)'},{transform:'rotate(-1080deg)'}],{duration,easing:'cubic-bezier(.12,.7,.1,1)',fill:'forwards'});animations.add(ballAnimation);ballAnimation.onfinish=()=>animations.delete(ballAnimation);
      }
      later(finish,duration+80);
    });
  }
  function bind(){
    document.querySelectorAll('[data-casino-tab]').forEach(button=>button.onclick=()=>{if(locked())return;tab=button.dataset.casinoTab;cue('chip');render();});
    document.querySelectorAll('[data-casino-cur]').forEach(button=>button.onclick=()=>{if(locked())return;currency=button.dataset.casinoCur;stake=currency==='gems'?1:50;cue('chip');render();});
    document.querySelectorAll('[data-casino-preset]').forEach(button=>button.onclick=()=>{if(locked())return;stake=Math.min(balance(currency),Number(button.dataset.casinoPreset));cue('chip');render();});
    document.getElementById('casino-stake-input').onchange=event=>{if(locked())return;stake=Math.max(1,Math.min(balance(currency),Math.floor(Number(event.target.value)||1)));render();};
    document.querySelectorAll('[data-rbet]').forEach(button=>button.onclick=()=>{if(locked())return;bet=button.dataset.rbet;cue('chip');render();});
    const spinButton=document.getElementById('btn-roulette-spin');if(spinButton)spinButton.onclick=spin;
    const deal=document.getElementById('btn-bj-deal');if(deal)deal.onclick=()=>{if(locked()||!available())return;attempt(()=>{
      const dealt=table.deal(stake,currency);hand=dealt.round;hideDealer=true;playerShown=0;dealerShown=0;busy=true;bjStatus={kind:'playing',text:'A fresh hand, a little sea breeze…'};render();
      const step=matchMedia('(prefers-reduced-motion: reduce)').matches?60:180;
      for(let i=0;i<4;i++)later(()=>{if(i%2===0){playerShown++;newCard=`p${playerShown-1}`;}else{dealerShown++;newCard=`d${dealerShown-1}`;}cue('card');render();},(i+1)*step);
      later(()=>{if(dealt.result)revealDealer(dealt.result);else{busy=false;newCard='';bjStatus={kind:'playing',text:'Draw another card, or stand with your hand.'};render();}},5*step);
    });};
    const hit=document.getElementById('btn-bj-hit');if(hit)hit.onclick=()=>{if(busy||!table.round)return;attempt(()=>{
      const next=table.hit();hand=next.round;playerShown=hand.player.length;newCard=`p${playerShown-1}`;busy=true;cue('card');render();
      later(()=>{if(next.result)revealDealer(next.result);else{busy=false;newCard='';render();}},250);
    });};
    const stand=document.getElementById('btn-bj-stand');if(stand)stand.onclick=()=>{if(!busy&&table.round)attempt(()=>revealDealer(table.stand()));};
    const double=document.getElementById('btn-bj-double');if(double)double.onclick=()=>{if(busy||!table.round)return;attempt(()=>{const result=table.double();cue('chip');revealDealer(result);});};
  }
  ui.activeModal='island_casino';ui.openModal('The Drifting Casino',body());bind();
  const interval=setInterval(()=>{
    if(disposed)return;const label=document.getElementById('casino-timer-text');if(label)label.textContent=clock(island?.timer??CASINO_VISIT_SECONDS);
    if(!available()){clearInterval(interval);const status=document.getElementById('casino-visit-status');if(status)status.textContent='Visit ended. Finish your current hand.';const notice=document.getElementById('casino-departure');if(notice)notice.hidden=false;if(!locked())render();}
  },1000);
  ui._activeModalCleanup=()=>{
    disposed=true;clearInterval(interval);for(const timer of timers)clearTimeout(timer);timers.clear();for(const animation of animations)animation.cancel();animations.clear();
    sound?.stopCasinoSounds?.();if(table.round)table.stand();
  };
}
