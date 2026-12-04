// FEAT-006 scroll-in rise policy (technical-design LH-7, design.md section 6). Side-effect-free so `node` can import it.
// The offset exists only inside a Web Animations call: there is no start state in HTML, CSS, attributes or state.
export const RISE_DISTANCE_PX = 16;
export const RISE_DURATION_MS = 200;
export const RISE_EASING = 'cubic-bezier(0.2, 0, 0, 1)';
export const RISE_MAX_DISTANCE_PX = 24;
export const RISE_MAX_DURATION_MS = 220;
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function canRise(win) {
  return Boolean(
    win
    && 'IntersectionObserver' in win
    && typeof win.Element?.prototype?.animate === 'function'
    && typeof win.matchMedia === 'function'
    && !win.matchMedia(REDUCED_MOTION_QUERY).matches,
  );
}

export const riseKeyframes = (distance) => [{ transform: `translateY(${distance}px)` }, { transform: 'none' }];
