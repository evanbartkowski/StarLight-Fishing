import {createShuffledDeck,evaluateBlackjackHand,resolveBlackjackRound,resolveRouletteSpin} from './CasinoRules.js';

export function casinoBalance(save,currency='coins') {
  // Only funds this wallet can actually debit are available to wager.
  return Math.max(0,Math.floor(Number(save.data[currency])||0));
}
function validate(stake,currency) {
  if(!['coins','gems'].includes(currency)||!Number.isSafeInteger(stake)||stake<1||stake>Number.MAX_SAFE_INTEGER/3)throw new RangeError('Enter a valid wager.');
}
function debit(save,stake,currency) {
  validate(stake,currency);
  if(casinoBalance(save,currency)<stake)throw new RangeError('Not enough funds for that wager.');
  const spend=currency==='gems'?save.spendGems:save.spendCoins;
  if(spend){const result=spend.call(save,stake);if(result!==true&&!result?.success)throw new Error('The wager could not be placed.');}
  else{save.data[currency]-=stake;save.save();}
}
function credit(save,payout,currency) {
  if(!payout)return;
  const add=currency==='gems'?save.addGems:save.addCoins;
  if(add)add.call(save,payout);else{save.data[currency]+=payout;save.save();}
}
const snapshot=round=>round?structuredClone(round):null;
const transact=(save,callback)=>save.mutateAtomically?save.mutateAtomically(callback):callback();

function recordCasino(save,result){
 const stats=save.data.stats||={},ledger=stats.casino||={since:Date.now()};const currency=result.currency||'coins',r=ledger[currency]||={rounds:0,won:0,lost:0,wagered:0,returned:0,wins:0,losses:0,pushes:0};const net=result.payout-result.stake;
 r.rounds++;r.wagered+=result.stake;r.returned+=result.payout;r.won+=Math.max(0,net);r.lost+=Math.max(0,-net);r[net>0?'wins':net<0?'losses':'pushes']++;save.save();
}
export class CasinoTable {
  constructor(save,rng=Math.random){this.save=save;this.rng=rng;}
  get round(){return this.save.data.casinoRound || null;}
  spin(bet,stake,currency='coins',forcedPocket=null){
    return transact(this.save,()=>{
    if(this.round)throw new Error('Finish the current hand first.');
    validate(stake,currency);
    const pocket=forcedPocket??Math.min(36,Math.floor(this.rng()*37));
    const result=Object.freeze(resolveRouletteSpin(bet,stake,currency,null,pocket));
    debit(this.save,stake,currency);
    // The financial result is committed before its visual reveal, so closing or
    // refreshing during a spin never drops a winning payout or replays it.
    credit(this.save,result.payout,currency);
    recordCasino(this.save,result);
    return result;
    });
  }
  deal(stake,currency='coins',customDeck=null){
    return transact(this.save,()=>{
    if(this.round)throw new Error('Finish the current hand first.');
    const deck=customDeck?structuredClone(customDeck):createShuffledDeck(this.rng);
    if(deck.length<4)throw new Error('Not enough cards.');
    debit(this.save,stake,currency);
    const player=[deck.pop()],dealer=[deck.pop()];player.push(deck.pop());dealer.push(deck.pop());
    this.save.data.casinoRound={version:1,type:'blackjack',stake,currency,player,dealer,deck};this.save.save();
    const round=snapshot(this.round);
    const natural=evaluateBlackjackHand(player).isBlackjack||evaluateBlackjackHand(dealer).isBlackjack;
    return {round,result:natural?this.finish():null};
    });
  }
  finish(){
    return transact(this.save,()=>{
    const round=this.round;if(!round)return null;
    const result=resolveBlackjackRound(round.player,round.dealer,round.stake,round.currency);
    this.save.data.casinoRound=null;
    credit(this.save,result.payout,round.currency);recordCasino(this.save,{...result,stake:round.stake,currency:round.currency});this.save.save();
    return {...result,round:snapshot(round)};
    });
  }
  stand(){
    const round=this.round;if(!round)return null;
    if(!evaluateBlackjackHand(round.player).isBust)while(evaluateBlackjackHand(round.dealer).total<17&&round.deck.length)round.dealer.push(round.deck.pop());
    return this.finish();
  }
  hit(){
    const round=this.round;if(!round||!round.deck.length)throw new Error('No active hand.');
    round.player.push(round.deck.pop());this.save.save();const evaluation=evaluateBlackjackHand(round.player);
    if(evaluation.isBust||evaluation.total===21){const result=this.stand();return {round:result.round,result};}
    return {round:snapshot(round),result:null};
  }
  double(){
    const round=this.round;if(!round||round.player.length!==2||!round.deck.length)throw new Error('Double is only available on your first two cards.');
    validate(round.stake*2,round.currency);
    debit(this.save,round.stake,round.currency);round.stake*=2;round.player.push(round.deck.pop());this.save.save();return this.stand();
  }
}

export function recoverCasinoRound(save){
  const round=save.data.casinoRound;if(!round)return null;
  const valid=round.version===1&&round.type==='blackjack'&&['coins','gems'].includes(round.currency)&&Number.isSafeInteger(round.stake)&&round.stake>0&&round.stake<Number.MAX_SAFE_INTEGER/3&&['player','dealer','deck'].every(key=>Array.isArray(round[key])&&round[key].length<=52&&round[key].every(card=>card&&/^(A|[2-9]|10|J|Q|K)$/.test(card.rank)));
  if(!valid){save.data.casinoRound=null;save.save();return null;}
  // Returning to an unfinished table stands the saved hand with its original deck.
  return new CasinoTable(save).stand();
}
