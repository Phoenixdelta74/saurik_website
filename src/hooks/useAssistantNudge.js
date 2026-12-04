import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { NUDGE_AUTO_HIDE, NUDGE_DELAY, NUDGE_GAP, NUDGE_KEY, NUDGE_MAX_HEIGHT, NUDGE_MAX_WIDTH, isNudgeAllowed, isTextField, parseNudgeRecord, readKey, rectsIntersect, serializeNudgeRecord, writeKey } from './assistantNudgePolicy';

const documentMemory = { shown: false, engaged: false };
const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const writeOutcome = (outcome) => {
  const existing = parseNudgeRecord(readKey(NUDGE_KEY));
  writeKey(NUDGE_KEY, serializeNudgeRecord({ v: 1, at: outcome === 'shown' ? Date.now() : existing?.at ?? Date.now(), outcome }));
};
const allowed = () => !documentMemory.shown && !documentMemory.engaged && isNudgeAllowed(parseNudgeRecord(readKey(NUDGE_KEY)));
const avoids = (rect) => [...document.querySelectorAll('[data-nudge-avoid], .living-bg-toggle, .pv-fab--whatsapp .pv-fab-launcher')]
  .some((el) => rectsIntersect(rect, el.getBoundingClientRect()));
const fitsViewport = (rect) => rect.left >= 0 && rect.right <= window.innerWidth && rect.top >= 0 && rect.bottom <= window.innerHeight;

export default function useAssistantNudge({ revealed, isOpen, whatsappOpen, launcherRef, bubbleRef }) {
  const [phase, setPhase] = useState('check');
  const [pulse, setPulse] = useState(false);
  const hideTimer = useRef(null);
  const appearY = useRef(0);
  const estimateHeight = useRef(NUDGE_MAX_HEIGHT);
  const hovered = useRef(false);
  const focused = useRef(false);
  const conditions = useCallback(() => revealed && !isOpen && !whatsappOpen
    && document.visibilityState === 'visible' && !isTextField(document.activeElement), [revealed, isOpen, whatsappOpen]);
  const clearHide = useCallback(() => { window.clearTimeout(hideTimer.current); hideTimer.current = null; }, []);
  const restoreFocus = useCallback(() => {
    if (bubbleRef.current?.contains(document.activeElement)) launcherRef.current?.focus();
  }, [bubbleRef, launcherRef]);
  const expire = useCallback(() => { clearHide(); restoreFocus(); setPhase('expired'); }, [clearHide, restoreFocus]);
  const restart = useCallback(() => {
    clearHide();
    if (!hovered.current && !focused.current) hideTimer.current = window.setTimeout(expire, NUDGE_AUTO_HIDE);
  }, [clearHide, expire]);

  useEffect(() => {
    if (!allowed()) { setPhase('suppressed'); return undefined; }
    setPhase('waiting');
    const timer = window.setTimeout(() => setPhase('pending'), Math.max(0, NUDGE_DELAY - performance.now()));
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    documentMemory.engaged = true;
    writeOutcome('engaged');
    clearHide();
    setPhase('engaged');
  }, [isOpen, clearHide]);

  const evaluate = useCallback(() => {
    if (phase === 'pending') {
      if (!conditions() || !launcherRef.current) return;
      if (!allowed()) { setPhase('suppressed'); return; }
      const launcher = launcherRef.current.getBoundingClientRect();
      const offset = window.innerWidth >= 768 ? 24 : 16;
      const width = Math.min(NUDGE_MAX_WIDTH, window.innerWidth - 2 * offset);
      const zone = { left: launcher.left, right: launcher.left + width, bottom: launcher.top - NUDGE_GAP, top: launcher.top - NUDGE_GAP - estimateHeight.current };
      if (fitsViewport(zone) && !avoids(zone)) setPhase('measuring');
    } else if (phase === 'visible') {
      const rect = bubbleRef.current?.getBoundingClientRect();
      if (!conditions() || window.scrollY - appearY.current > window.innerHeight || !rect || !fitsViewport(rect) || avoids(rect)) expire();
    }
  }, [phase, conditions, launcherRef, bubbleRef, expire]);

  useClientLayoutEffect(() => {
    if (phase !== 'measuring') return;
    const rect = bubbleRef.current?.getBoundingClientRect();
    if (!rect || !conditions() || !allowed() || !fitsViewport(rect) || avoids(rect)) {
      if (rect) estimateHeight.current = Math.max(estimateHeight.current, rect.height + 8);
      setPhase('pending');
      return;
    }
    documentMemory.shown = true;
    writeOutcome('shown');
    appearY.current = window.scrollY;
    setPhase('visible');
  }, [phase, conditions, bubbleRef]);

  useEffect(() => {
    if (phase !== 'visible') return undefined;
    restart();
    if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) setPulse(true);
    const pulseTimer = window.setTimeout(() => setPulse(false), 1900);
    const onKey = (event) => {
      if (event.key === 'Escape') { writeOutcome('dismissed'); clearHide(); restoreFocus(); setPhase('dismissed'); }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); window.clearTimeout(pulseTimer); clearHide(); setPulse(false); };
  }, [phase, restart, clearHide, restoreFocus]);

  useEffect(() => {
    if (phase !== 'pending' && phase !== 'visible') return undefined;
    let frame = 0;
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(() => { frame = 0; evaluate(); }); };
    evaluate();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    document.addEventListener('visibilitychange', schedule);
    document.addEventListener('focusin', schedule);
    document.addEventListener('focusout', schedule);
    return () => {
      window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule);
      document.removeEventListener('visibilitychange', schedule); document.removeEventListener('focusin', schedule); document.removeEventListener('focusout', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [phase, evaluate]);

  const dismiss = () => { writeOutcome('dismissed'); clearHide(); restoreFocus(); setPhase('dismissed'); };
  const select = (question, onSelect) => { documentMemory.engaged = true; writeOutcome('engaged'); clearHide(); setPhase('engaged'); onSelect(question); };
  return { phase, pulse, dismiss, select,
    onPointerEnter: () => { hovered.current = true; clearHide(); },
    onPointerLeave: () => { hovered.current = false; restart(); },
    onFocus: () => { focused.current = true; clearHide(); },
    onBlur: (event) => { if (!event.currentTarget.contains(event.relatedTarget)) { focused.current = false; restart(); } },
  };
}
