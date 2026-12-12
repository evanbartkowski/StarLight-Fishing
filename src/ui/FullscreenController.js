const EDITABLE_SELECTOR = 'input, textarea, select, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]';

export function isEditableEventTarget(target) {
  if (!target || typeof target !== 'object') return false;
  if (target.isContentEditable) return true;
  if (typeof target.closest === 'function' && target.closest(EDITABLE_SELECTOR)) return true;
  const tag = typeof target.tagName === 'string' ? target.tagName.toUpperCase() : '';
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

export function isDocumentFullscreen() {
  if (typeof document === 'undefined') return false;
  return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
}

export async function setDocumentFullscreen(enabled) {
  if (typeof document === 'undefined') return false;
  const active = isDocumentFullscreen();
  if (enabled === active) return active;
  const root = document.documentElement;
  if (enabled) {
    if (typeof root?.requestFullscreen === 'function') {
      await root.requestFullscreen({ navigationUI: 'hide' });
    } else if (typeof root?.webkitRequestFullscreen === 'function') {
      await root.webkitRequestFullscreen();
    } else {
      throw new Error('Fullscreen is unavailable in this browser.');
    }
    return true;
  }
  if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
    await document.exitFullscreen();
  } else if (document.webkitFullscreenElement && typeof document.webkitExitFullscreen === 'function') {
    await document.webkitExitFullscreen();
  }
  return false;
}

export async function toggleDocumentFullscreen() {
  return setDocumentFullscreen(!isDocumentFullscreen());
}
