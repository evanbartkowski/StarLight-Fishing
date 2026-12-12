// @ts-check
import { computeDepthRewardMultiplier } from '../data/BalanceConfig.js';
/** @param {() => number} random */
export function rollCatchTraits(random = Math.random, {glowBoost=0} = {}) {
  const roll = random();
  const weight = roll < .15 ? ['Tiny', .5] : roll < .85 ? ['Regular', 1] : roll < .98 ? ['Giant', 1.5] : ['Colossal', 2];
  const palette = random();
  const glowEdge=.015+.01*Math.max(0,glowBoost);
  const mutation = palette < .005 ? 'Gold' : palette < glowEdge ? 'Bioluminescent' : palette < glowEdge+.015 ? 'Albino' : null;
  return { weightClass: String(weight[0]), weightMultiplier: Number(weight[1]), mutation,
    sellMultiplier: mutation === 'Gold' ? 4 : mutation === 'Bioluminescent' ? 3 : mutation === 'Albino' ? 2 : 1 };
}

/** @param {number} depth */
export const depthRewardMultiplier = depth => computeDepthRewardMultiplier(depth);

/** @param {string} value */
export const displaySpeciesName = value => value.replace(/^(?:sea|realm)[_ ]*\d+[_ :?-]+/i, '').replace(/_/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
