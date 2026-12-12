import { FISH_SPECIES } from '../data/FishData.js';
import { UPGRADE_DEFINITIONS } from '../data/UpgradesData.js';

// Actions come from successful gameplay operations, never from a timer or a Next button.
export function advanceFirstCast(step, action) {
  if (step === 'done') return step;
  if (action === 'sell') return 'done';
  if (action === 'catch' && ['cast', 'steer', 'catch'].includes(step)) return 'reel';
  if (action === 'land' && step === 'reel') return 'sell';
  if (action === 'empty' && step !== 'sell') return 'cast';
  if (step === 'cast' && action === 'cast') return 'steer';
  if (step === 'steer' && action === 'steer') return 'catch';
  return step;
}

export function nextVoyageObjective(data) {
  const lineLevel = data.upgrades?.lineLength || 0;
  const nextLine = UPGRADE_DEFINITIONS.lineLength.tiers[lineLevel + 1];
  const lineObjective = () => nextLine && ({
    id: lineLevel === 0 ? 'first-line' : 'deeper-line', title: `Reach ${nextLine.depth}m`,
    text: data.level < nextLine.reqLevel ? `Catch fish to reach Lv. ${nextLine.reqLevel}, then upgrade your line.` : `Buy ${lineLevel === 0 ? 'your first' : 'the next'} line upgrade in the Shop.`,
    current: Math.min(data.coins || 0, nextLine.cost), target: nextLine.cost,
    detail: `${Math.min(data.coins || 0, nextLine.cost).toLocaleString()} / ${nextLine.cost.toLocaleString()} Gold${data.level < nextLine.reqLevel ? ` · Lv. ${nextLine.reqLevel} needed` : ''}`,
    action: 'shop', button: 'Open Shop',
  });
  if (!lineLevel) return lineObjective();
  const coastal = FISH_SPECIES.filter(s => s.zone === 1 && !s.isEasterEgg && !s.caveExclusive && !s.caveExclusive);
  const discovered = coastal.filter(s => (data.journal?.[s.id]?.count || 0) > 0).length;
  if (discovered < 3) return { id: 'coastal-species', title: 'Discover three coastal species', text: 'Try different depths in Dawnkissed Shores; every new species fills your Field Journal.', current: discovered, target: 3, detail: `${discovered} / 3 species discovered`, action: 'journal', button: 'Field Journal' };
  if (nextLine) return lineObjective();
  return null;
}
