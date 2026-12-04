// FEAT-006 Amendment V1: S-6 background video policy (technical-design LH-V1-5). Constants and function
// declarations only, so `node` can import it and flag-off builds drop it; no window or document access here.
export const CLOSING_VIDEO_KEY = 'closing-band-video'; // ADR-006 Decision 2 naming; the only stored value is 'paused'
export const CLOSING_VIDEO_MIN_WIDTH_PX = 768; // VQ-3 A: narrower viewports get the poster only
export const CLOSING_VIDEO_ATTACH_MARGIN = '0px 0px 100% 0px'; // one viewport height below the viewport (FR-V1-03)
export const CLOSING_VIDEO_WEBM_TYPE = 'video/webm; codecs="vp9"';
export const CLOSING_VIDEO_MP4_TYPE = 'video/mp4';

// True only if every FR-V1-04 condition is clear. Evaluated after hydration and again just before attaching.
export function canPlayClosingVideo(win) {
  if (!win || typeof win.matchMedia !== 'function' || !('IntersectionObserver' in win)) return false;
  if (win.navigator?.connection?.saveData === true) return false;
  const mq = (query) => win.matchMedia(query).matches;
  return mq(`(min-width: ${CLOSING_VIDEO_MIN_WIDTH_PX}px)`)
    && !mq('(prefers-reduced-motion: reduce)')
    && !mq('(forced-colors: active)');
}

// At least one source is playable; canPlayType is passed in so node tests can stub it.
export function hasPlayableSource(canPlayType) {
  return typeof canPlayType === 'function' && Boolean(canPlayType(CLOSING_VIDEO_WEBM_TYPE) || canPlayType(CLOSING_VIDEO_MP4_TYPE));
}

// VQ-4 A: start paused if this control or the FEAT-005 living background was paused.
export function startsPaused(read, backgroundKey) {
  return read(CLOSING_VIDEO_KEY) === 'paused' || read(backgroundKey) === 'paused';
}

// DEF-V1-02: an error raised on the video element itself, which carries a MEDIA_ERR code. React also hands a
// <source> error to the parent video's onError; that one is not the element's own and must not fail the video.
export function isOwnMediaError(event) {
  return Boolean(event && event.target === event.currentTarget && event.currentTarget?.error);
}

// DEF-V1-02: after a <source> error, true while a later <source> remains that the video can play, so the browser
// moves on to it. The video fails only when this is false (LH-V1-6 item 6, "every source exhausted").
export function laterSourceRemains(source) {
  const video = source?.parentElement;
  for (let next = source?.nextElementSibling; next; next = next.nextElementSibling) {
    if (next.tagName === 'SOURCE' && typeof video?.canPlayType === 'function' && video.canPlayType(next.type)) return true;
  }
  return false;
}

// DEF-V1-01: the poster request finished without an image. Checked on mount too, as the error can precede hydration.
export function posterBroken(img) {
  return Boolean(img && img.complete && img.naturalWidth === 0);
}
