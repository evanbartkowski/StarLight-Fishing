export const OPENING_PROMISE_LINES=Object.freeze([
  'Somewhere beneath these endless waters, the stars are still dreaming.',
  'Every forgotten wish leaves a light in the deep.',
  'Cast your line. See what the sea remembers.',
]);
export const OPENING_TIMINGS=Object.freeze({
  firstLine:1100,lineSpacing:3900,lineReveal:2200,prologue:16200,
  filmFade:1600,black:650,reveal:1100,
});

export function shouldPlayOpeningVoyage(data = {}, {newCaptain = false, guest = false} = {}) {
  // The opening is opt-in from Settings. Legacy pending flags must never
  // interrupt registration, first-time guest play or returning logins.
  return false;
}

export function completeOpeningVoyage(save, reason = 'ended') {
  if(reason==='ended'||reason==='skipped')Object.assign(save.data.settings, {hasSeenOpeningVoyage:true, openingVoyagePending:false});
  else if(!save.data.settings.hasSeenOpeningVoyage)save.data.settings.openingVoyagePending=true;
  save.save();
}
