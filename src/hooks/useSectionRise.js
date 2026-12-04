import { useEffect } from 'react';
import {
  REDUCED_MOTION_QUERY,
  RISE_DISTANCE_PX,
  RISE_DURATION_MS,
  RISE_EASING,
  canRise,
  riseKeyframes,
} from './sectionRisePolicy';

// FEAT-006: one brief rise per [data-rise] element when its first pixel enters the viewport (Gate B G-3).
// Elements already in view at load never animate, each plays at most once, and the default fill leaves nothing
// behind, so a script failure can never leave content offset (technical-design LH-7 steps 1-6).
export default function useSectionRise(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !canRise(window)) return undefined;

    const reported = new Set();
    const running = new Set();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!reported.has(target)) {
          // First callback records the state at load; anything already visible is left alone.
          reported.add(target);
          if (isIntersecting) observer.unobserve(target);
          return;
        }
        if (!isIntersecting) return;
        observer.unobserve(target);
        if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
        const animation = target.animate(riseKeyframes(RISE_DISTANCE_PX), { duration: RISE_DURATION_MS, easing: RISE_EASING });
        running.add(animation);
        animation.onfinish = () => running.delete(animation);
        animation.oncancel = () => running.delete(animation);
      });
    }, { threshold: 0 });

    root.querySelectorAll('[data-rise]').forEach((target) => observer.observe(target));
    return () => {
      observer.disconnect();
      running.forEach((animation) => animation.cancel());
    };
  }, [rootRef]);
}
