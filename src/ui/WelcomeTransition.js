const departures = new WeakMap();

// Gameplay is ready before this fade starts. Release pointer/focus capture now,
// and finish on the compositor's opacity event, with a bounded fallback for
// background tabs or browsers that suppress transition events.
export function leaveWelcome(element, { reducedMotion = false } = {}) {
  if (departures.has(element)) return departures.get(element);
  let resolve, timer;
  const done = new Promise(complete => { resolve = complete; });
  departures.set(element, done);
  const finish = () => {
    clearTimeout(timer);
    element.removeEventListener('transitionend', onEnd);
    element.removeEventListener('transitioncancel', onEnd);
    if (element.classList.contains('welcome-overlay-hidden')) element.style.display = 'none';
    departures.delete(element);
    resolve();
  };
  const onEnd = event => { if (event.target === element && event.propertyName === 'opacity') finish(); };
  element.inert = true;
  element.setAttribute('aria-hidden', 'true');
  element.addEventListener('transitionend', onEnd);
  element.addEventListener('transitioncancel', onEnd);
  element.classList.add('welcome-overlay-hidden');
  if (reducedMotion) finish();
  else timer = setTimeout(finish, 220);
  return done;
}
