export const INTRO_DIALOGUE='Beyond the horizon lie wonders yet unseen and secrets long forgotten. Tell me, traveler… are you ready to set sail into the unknown?';
// Measured from the supplied narration. Its first five seconds establish the sea.
export const INTRO_CUES=Object.freeze([
  {text:'Beyond the horizon',start:5.4,end:6.76,words:[5.4,5.91,6.15]},
  {text:'lie wonders yet unseen',start:6.76,end:9.12,words:[6.76,6.96,7.85,8.26]},
  {text:'and secrets long forgotten.',start:9.12,end:11.28,words:[9.12,9.36,9.94,10.26]},
  {text:'Tell me, traveler…',start:12.18,end:13.56,words:[12.18,12.36,12.56]},
  {text:'are you ready to set sail',start:13.56,end:16,words:[13.56,13.99,14.51,15.16,15.34,15.61]},
  {text:'into the unknown?',start:16,end:17.2,words:[16,16.28,16.52]},
]);
export const INTRO_DURATION=19.104;
export const introCueProgress=(cue,time)=>Math.max(0,Math.min(1,(time-cue.start)/(cue.end-cue.start)));

export function shouldPlayOpeningVoyage(data = {}, {newCaptain = false, guest = false, checkoutReturn = false} = {}) {
  if(checkoutReturn)return false;
  const settings=data.settings||{},stats=data.stats||{};
  if(settings.characterIntroductionPending)return true;
  if(!newCaptain&&!guest)return false;
  if(settings.hasStartedAdventure||settings.hasSeenCharacterIntroduction||settings.hasSeenOpeningVoyage||settings.hasSeenTutorial)return false;
  // Creating an account from an existing guest never resets their voyage.
  return !(data.level||data.xp||data.coins||stats.totalCasts||stats.totalFishCaught||data.inventory?.length||Object.keys(data.journal||{}).length);
}

export function completeOpeningVoyage(save, reason = 'ended') {
  Object.assign(save.data.settings,{hasSeenCharacterIntroduction:true,openingVoyagePending:false,characterIntroductionPending:false});
  save.save();
}

// The launch flow captures new-character eligibility before it records departure.
// A manual /intro replay never supplies that eligibility.
export function claimCaptainWelcome(save, {newCharacter = false, reason = 'unavailable'} = {}) {
  const settings = save.data.settings;
  if (!newCharacter || reason !== 'ended' || !settings.hasStartedAdventure || !settings.hasSeenCharacterIntroduction || settings.hasSeenCaptainWelcome) return false;
  settings.hasSeenCaptainWelcome = true;
  save.save();
  return true;
}
