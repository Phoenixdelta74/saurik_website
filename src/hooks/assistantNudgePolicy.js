export const NUDGE_DELAY = 6000;
export const NUDGE_AUTO_HIDE = 20000;
export const NUDGE_WINDOW = 30 * 24 * 60 * 60 * 1000;
export const NUDGE_PULSE_CYCLES = 3;
export const NUDGE_KEY = 'assistant-nudge';
export const BACKGROUND_KEY = 'living-background';
export const NUDGE_MAX_WIDTH = 336;
export const NUDGE_MAX_HEIGHT = 300;
export const NUDGE_GAP = 12;

export function parseNudgeRecord(value) {
  try {
    const record = JSON.parse(value);
    return record && record.v === 1 && Number.isFinite(record.at) && record.at >= 0
      && ['shown', 'dismissed', 'engaged'].includes(record.outcome) ? record : null;
  } catch { return null; }
}
export const serializeNudgeRecord = (record) => JSON.stringify(record);
export function isNudgeAllowed(record, now = Date.now()) {
  if (!record) return true;
  if (record.at - now > 24 * 60 * 60 * 1000) return true;
  if (record.outcome === 'engaged') return false;
  return now - record.at > NUDGE_WINDOW;
}
export function safeStorage() {
  try { return window.localStorage; } catch { return null; }
}
export function readKey(key, storage = safeStorage()) {
  try { return storage?.getItem(key) ?? null; } catch { return null; }
}
export function writeKey(key, value, storage = safeStorage()) {
  try { if (!storage) return false; storage.setItem(key, value); return true; } catch { return false; }
}
export function removeKey(key, storage = safeStorage()) {
  try { if (!storage) return false; storage.removeItem(key); return true; } catch { return false; }
}
export function isTextField(el) {
  if (!el || !el.matches) return false;
  return el.matches('textarea, select, [contenteditable]:not([contenteditable="false"]), input:not([type="button"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="submit"])') || !!el.closest('[contenteditable]:not([contenteditable="false"])');
}
export function rectsIntersect(a, b) {
  return Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1
    && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
}
