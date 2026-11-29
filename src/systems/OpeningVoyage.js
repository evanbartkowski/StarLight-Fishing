export const OPENING_PROMISE_LINES=Object.freeze([
  'The Starlight Seas remember every wish.',
  'Somewhere beneath them, a promise waits.',
  'Your voyage begins with a single cast.',
]);
export const OPENING_TIMINGS=Object.freeze({prologue:6200,filmFade:650,black:350,reveal:650});

export function shouldPlayOpeningVoyage(data = {}, {newCaptain = false, guest = false} = {}) {
  const settings = data.settings || {};
  if (settings.hasSeenOpeningVoyage) return false;
  if (newCaptain || settings.openingVoyagePending) return true;
  // Existing guest saves predate the intro. Do not interrupt their next visit.
  return guest && !settings.hasStartedAdventure && !settings.hasSeenTutorial &&
    !(data.stats?.totalCasts > 0) && !(data.stats?.totalFishCaught > 0) &&
    !(data.xp > 0) && !(data.inventory?.length > 0);
}

export function completeOpeningVoyage(save, reason = 'ended') {
  if(reason==='ended'||reason==='skipped')Object.assign(save.data.settings, {hasSeenOpeningVoyage:true, openingVoyagePending:false});
  else if(!save.data.settings.hasSeenOpeningVoyage)save.data.settings.openingVoyagePending=true;
  save.save();
}
