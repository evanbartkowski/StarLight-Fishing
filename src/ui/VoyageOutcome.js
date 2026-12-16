import { simpleIcon } from './SimpleIcons.js';

export function outcomeSnapshot({data = {}} = {}) {
  const { coins=0, gems=0, xp=0, level=1, buffs={} } = data;
  return { coins, gems, xp, level, buffs:{...buffs} };
}

export function showVoyageOutcome(before, save, result) {
  if (typeof document === 'undefined' || !document.body) return false;
  const after = outcomeSnapshot(save);
  const panel = document.createElement('aside');
  panel.className = 'voyage-outcome';
  panel.setAttribute('role','status');
  const gains = document.createElement('div');
  const chip = (icon, text, loss) => {
    const el = document.createElement('span');
    el.innerHTML = simpleIcon(icon);
    el.append(document.createTextNode(text));
    if (loss) el.className = 'loss';
    gains.append(el);
  };
  let xp = after.xp - before.xp;
  for (let level=before.level; level<after.level; level++) xp += save.getXpRequired(level);
  for (const [amount,icon,label] of [[after.coins-before.coins,'coin','gold'],[after.gems-before.gems,'gem','gems'],[xp,'star','XP']]) {
    if (amount) chip(icon, (amount>0?'+':'')+amount.toLocaleString()+' '+label, amount<0);
  }
  const bad = ['cursedBarnacles','foggedLens'];
  for (const id of new Set([...Object.keys(before.buffs), ...Object.keys(after.buffs)])) {
    if (after.buffs[id] === before.buffs[id]) continue;
    const seconds = save.getBuffRemainingSeconds?.(id) ?? Math.max(0,Math.ceil(((after.buffs[id]||0)-Date.now())/1000));
    const loss = bad.includes(id) === !!seconds;
    const label = id==='xpSurge'?'XP Surge':id==='sirensGrace'?"Siren's Grace":id.replace(/([A-Z])/g,' $1').replace(/^./,s=>s.toUpperCase());
    chip(loss?'aberration':'shield',label+(seconds?' · '+seconds+'s':' lifted'),loss);
  }
  const message = document.createElement('p');
  message.textContent = result.message;
  if (!result.success || (gains.childElementCount && !gains.querySelector('span:not(.loss)'))) message.className = 'loss';
  panel.append(gains,message);
  document.querySelector('.voyage-outcome')?.remove();
  document.body.append(panel);
  setTimeout(()=>panel.remove(),3600);
  return true;
}
