export const ROULETTE_RED_NUMBERS = new Set([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
]);

export function getRouletteColor(pocket) {
  if (pocket === 0) return 'green';
  return ROULETTE_RED_NUMBERS.has(pocket) ? 'red' : 'black';
}

export function resolveRouletteSpin(betType, stake, currency = 'coins', _legacyTarget = null, forcedPocket = null) {
  if (!['red','black','even','odd'].includes(betType)) throw new TypeError('Choose red, black, odd or even.');
  if (!Number.isFinite(stake) || stake < 1 || stake > Number.MAX_SAFE_INTEGER / 3) throw new RangeError('Invalid wager.');
  const cleanStake = Math.floor(stake);
  const pocket = Number.isInteger(forcedPocket) && forcedPocket >= 0 && forcedPocket <= 36
    ? forcedPocket
    : Math.floor(Math.random() * 37);
  const color = getRouletteColor(pocket);

  let won = false;
  let multiplier = 0;

  if (betType === 'red' && color === 'red') {
    won = true;
    multiplier = 2;
  } else if (betType === 'black' && color === 'black') {
    won = true;
    multiplier = 2;
  } else if (betType === 'even' && pocket > 0 && pocket % 2 === 0) {
    won = true;
    multiplier = 2;
  } else if (betType === 'odd' && pocket > 0 && pocket % 2 === 1) {
    won = true;
    multiplier = 2;

  }

  const payout = won ? cleanStake * multiplier : 0;
  return {
    pocket,
    color,
    won,
    multiplier,
    payout,
    stake: cleanStake,
    currency,
    net: payout - cleanStake,
  };
}

const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export function createShuffledDeck(rng = Math.random) {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ rank, suit, isRed: suit === '♥' || suit === '♦' });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }
  return deck;
}

export function evaluateBlackjackHand(cards = []) {
  let total = 0;
  let aces = 0;
  for (const c of cards) {
    if (c.rank === 'A') {
      total += 11;
      aces += 1;
    } else if (['K', 'Q', 'J'].includes(c.rank)) {
      total += 10;
    } else {
      total += Number(c.rank) || 0;
    }
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }
  const isBlackjack = cards.length === 2 && total === 21;
  return { total, isBust: total > 21, isBlackjack, isSoft: aces > 0 };
}

export function resolveBlackjackRound(playerCards, dealerCards, stake, currency = 'coins') {
  const cleanStake = Math.max(1, Math.floor(Number(stake) || 0));
  const pEval = evaluateBlackjackHand(playerCards);
  const dEval = evaluateBlackjackHand(dealerCards);

  if (pEval.isBust) {
    return { outcome: 'loss', reason: 'Bust over 21!', playerTotal: pEval.total, dealerTotal: dEval.total, payout: 0, net: -cleanStake, currency };
  }
  if (pEval.isBlackjack && !dEval.isBlackjack) {
    const payout = Math.ceil(cleanStake * 2.5);
    return { outcome: 'blackjack', reason: 'Natural Blackjack! (3:2 Payout)', playerTotal: pEval.total, dealerTotal: dEval.total, payout, net: payout - cleanStake, currency };
  }
  if (dEval.isBlackjack && !pEval.isBlackjack) {
    return { outcome: 'loss', reason: 'Dealer drew Blackjack.', playerTotal: pEval.total, dealerTotal: dEval.total, payout: 0, net: -cleanStake, currency };
  }
  if (dEval.isBust) {
    return { outcome: 'win', reason: 'Dealer busts over 21!', playerTotal: pEval.total, dealerTotal: dEval.total, payout: cleanStake * 2, net: cleanStake, currency };
  }
  if (pEval.total > dEval.total) {
    return { outcome: 'win', reason: 'Your hand beats the dealer!', playerTotal: pEval.total, dealerTotal: dEval.total, payout: cleanStake * 2, net: cleanStake, currency };
  }
  if (pEval.total === dEval.total) {
    return { outcome: 'push', reason: 'Push — stake returned.', playerTotal: pEval.total, dealerTotal: dEval.total, payout: cleanStake, net: 0, currency };
  }
  return { outcome: 'loss', reason: 'Dealer holds the higher hand.', playerTotal: pEval.total, dealerTotal: dEval.total, payout: 0, net: -cleanStake, currency };
}


export const ROULETTE_POCKETS = Object.freeze([0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26]);
export function rouletteLandingRotation(pocket, previous = 0, turns = 5) {
  const index = ROULETTE_POCKETS.indexOf(pocket);
  if (index < 0) throw new RangeError('Unknown roulette pocket.');
  const target = ((-index * 360 / 37) % 360 + 360) % 360;
  return previous + turns * 360 + (target - previous % 360 + 360) % 360;
}
