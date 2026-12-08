export function bestiaryMeter(current,total,label='Bestiary progress') {
  total=Math.max(0,Number(total)||0);current=Math.max(0,Math.min(total,Number(current)||0));
  const percent=total?Math.min(current>=total?100:99,Math.round(current/total*100)):0;
  const band=percent>=100?'complete':percent>=75?'nearly':percent>=50?'growing':percent>=25?'exploring':'beginning';
  const caption=percent>=100?'Every page brought to life':percent>=75?'A nearly complete collection':percent>=50?'Your field guide is flourishing':percent>=25?'An ocean of discoveries taking shape':'Every discovery begins a new story';
  return `<div class="bestiary-meter" data-progress-band="${band}"><div class="bestiary-meter-label"><span>${label}</span><strong>${current} / ${total} <small>${percent}%</small></strong></div><div class="bestiary-meter-track" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><span style="width:${percent}%"></span></div><p>${percent===100?'✦ ':''}${caption}</p></div>`;
}
export const DAILY_GIFT_BADGE='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 10h16v10H4zM3 6h18v5H3z" fill="#e5c88e" stroke="#fff2c9" stroke-width="1.2"/><path d="M12 6v14M12 6C5 7 5 0 9 2l3 4Zm0 0c7 1 7-6 3-4l-3 4Z" stroke="#685d94" stroke-width="2" stroke-linejoin="round"/></svg>';
