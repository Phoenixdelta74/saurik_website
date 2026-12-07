import { useEffect, useState } from 'react';

export default function LivingHeroStage({ children }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (document.visibilityState === 'visible') {
      setReady(true);
      return undefined;
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        setReady(true);
        document.removeEventListener('visibilitychange', onVisible);
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  return (
    <div className="hero-stage" data-living-stage>
      <div className="living-bg" aria-hidden="true" data-state={ready ? 'ready' : undefined}>
        <span className="living-bg__field living-bg__field--a" />
        <span className="living-bg__field living-bg__field--b" />
        <span className="living-bg__field living-bg__field--c" />
      </div>
      {children}
    </div>
  );
}
