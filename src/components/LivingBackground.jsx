import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { LIVING_BACKGROUND_COPY } from '../data/livingSiteContent';
import { BACKGROUND_KEY, readKey, removeKey, writeKey } from '../hooks/assistantNudgePolicy';

export default function LivingHeroStage({ children }) {
  const stageRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  useEffect(() => {
    setPaused(readKey(BACKGROUND_KEY) === 'paused');
    const update = () => setTabVisible(document.visibilityState === 'visible');
    update();
    setReady(true);
    document.addEventListener('visibilitychange', update);
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    if (observer && stageRef.current) observer.observe(stageRef.current);
    return () => { document.removeEventListener('visibilitychange', update); observer?.disconnect(); };
  }, []);
  const toggle = () => setPaused((current) => {
    if (current) removeKey(BACKGROUND_KEY); else writeKey(BACKGROUND_KEY, 'paused');
    return !current;
  });
  return (
    <div className="hero-stage" data-living-stage ref={stageRef}>
      <div className="living-bg" aria-hidden="true" data-state={ready ? (paused || !inView || !tabVisible ? 'paused' : 'running') : undefined}>
        <span className="living-bg__field living-bg__field--a" />
        <span className="living-bg__field living-bg__field--b" />
        <span className="living-bg__field living-bg__field--c" />
      </div>
      {children}
      <button type="button" className="living-bg-toggle" aria-pressed={paused} onClick={toggle}>
        {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
        {LIVING_BACKGROUND_COPY.pauseLabel}
      </button>
    </div>
  );
}
