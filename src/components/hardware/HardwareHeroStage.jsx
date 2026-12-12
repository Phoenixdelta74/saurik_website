import React, { useEffect, useRef, useState } from 'react';

// FEAT-009 (ADR-012): the /hardware hero's CSS 3D equipment scene and signal-line backdrop.
// Styles: HardwareHeroStage.css. All motion is CSS, gated on [data-hw-motion="ready"] and declared only under
// prefers-reduced-motion: no-preference, so the server-rendered markup is the still resting frame.
// Owner decision D-5 (2026-12-12): no pause control. Automatic motion is the entrance only and ends within 5 s;
// the idle motion runs only while a mouse is over the hero (visitor-initiated), so WCAG 2.2.2 needs no pause control.

const WIDE_QUERY = '(min-width: 1024px)';
const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';
const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';
const TILT_MAX = { x: 4, y: 7 }; // degrees (spec FR-06, A-5)
const ENTRANCE_MS = 4600; // the last entrance animation (one pulse per line) ends by about 4.1 s
const matches = (query) => typeof window.matchMedia === 'function' && window.matchMedia(query).matches;

/**
 * Motion state for the hero section.
 * - data-hw-motion "pending": server markup, no-JS, or before the tab is visible (resting frame; hidden until
 *   hydration when scripting runs). "ready": the entrance plays once.
 * - data-hw-entered: the entrance has finished. data-hw-active: a mouse is over the hero (idle motion runs).
 * - data-hw-offscreen: the hero is fully out of view or the tab is hidden (everything freezes).
 */
export function useHardwareHeroMotion(heroRef) {
  const [mode, setMode] = useState('pending');

  useEffect(() => {
    if (document.visibilityState === 'visible') { setMode('ready'); return undefined; }
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      setMode('ready');
      document.removeEventListener('visibilitychange', onVisible);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  // Mark the end of the entrance, so pulses fade away while the visitor is not hovering.
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || mode !== 'ready') return undefined;
    const timer = window.setTimeout(() => hero.setAttribute('data-hw-entered', ''), ENTRANCE_MS);
    return () => window.clearTimeout(timer);
  }, [heroRef, mode]);

  // Visitor-initiated idle motion: only while a mouse pointer is over the hero.
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return undefined;
    const enter = (event) => { if (event.pointerType === 'mouse' && matches(FINE_POINTER_QUERY)) hero.setAttribute('data-hw-active', ''); };
    const leave = () => hero.removeAttribute('data-hw-active');
    hero.addEventListener('pointerenter', enter);
    hero.addEventListener('pointerleave', leave);
    return () => { hero.removeEventListener('pointerenter', enter); hero.removeEventListener('pointerleave', leave); leave(); };
  }, [heroRef]);

  // FR-08: freeze while the hero is fully out of view or the tab is hidden.
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return undefined;
    let inView = true;
    const sync = () => hero.toggleAttribute('data-hw-offscreen', !inView || document.visibilityState !== 'visible');
    const observer = typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }, { threshold: 0 })
      : null;
    observer?.observe(hero);
    document.addEventListener('visibilitychange', sync);
    return () => { observer?.disconnect(); document.removeEventListener('visibilitychange', sync); };
  }, [heroRef]);

  return { mode, sectionProps: { 'data-hw-motion': mode } };
}

/* ---------- CSS 3D primitives ---------- */

const Face = ({ name, w, h, transform, className = '', children }) => (
  <div className={`hw3d-f hw3d-f--${name}${className ? ` ${className}` : ''}`} style={{ width: w, height: h, left: -w / 2, top: -h / 2, transform }}>
    {children}
  </div>
);

// A cuboid of w x h x d centred on its own origin.
function Box({ w, h, d, x = 0, y = 0, z = 0, className, front, frontClass, right, rightClass }) {
  return (
    <div className={className ? `hw3d-box ${className}` : 'hw3d-box'} style={{ transform: `translate3d(${x}px, ${y}px, ${z}px)` }}>
      <Face name="back" w={w} h={h} transform={`rotateY(180deg) translateZ(${d / 2}px)`} />
      <Face name="left" w={d} h={h} transform={`rotateY(-90deg) translateZ(${w / 2}px)`} />
      <Face name="bottom" w={w} h={d} transform={`rotateX(-90deg) translateZ(${h / 2}px)`} />
      <Face name="top" w={w} h={d} transform={`rotateX(90deg) translateZ(${h / 2}px)`} />
      <Face name="right" w={d} h={h} transform={`rotateY(90deg) translateZ(${w / 2}px)`} className={rightClass}>{right}</Face>
      <Face name="front" w={w} h={h} transform={`translateZ(${d / 2}px)`} className={frontClass}>{front}</Face>
    </div>
  );
}

const Obj = ({ index, x, z, children }) => (
  <div className="hw3d-obj" style={{ transform: `translate3d(${x}px, 0, ${z}px)` }}>
    <div className="hw3d-rise" style={{ '--hw3d-i': index }}>{children}</div>
  </div>
);

const FLOOR = 330; // half the floor plane size, in px
const floorAt = (x, z, w, h) => ({ left: FLOOR + x - w / 2, top: FLOOR + z - h / 2, width: w, height: h });
const RACK_UNITS = Array.from({ length: 7 }, (_, k) => k);

function Scene() {
  return (
    <div className="hw3d-world">
      <div className="hw3d-floor">
        <div className="hw3d-floor__glow" />
        <div className="hw3d-floor__grid" />
        <div className="hw3d-shadow" style={floorAt(-175, -50, 190, 170)} />
        <div className="hw3d-shadow" style={floorAt(25, 95, 180, 110)} />
        <div className="hw3d-shadow" style={floorAt(205, -110, 50, 50)} />
        <div className="hw3d-cone" style={{ left: FLOOR + 205, top: FLOOR - 110 }} />
      </div>

      {/* Server rack */}
      <Obj index={0} x={-175} z={-50}>
        <Box w={120} h={230} d={110} y={-115} frontClass="hw3d-dark hw3d-rack" front={RACK_UNITS.map((k) => (
          <div className="hw3d-unit" key={k}>
            <span className="hw3d-led" style={{ '--hw3d-d': `${((k * 0.37) % 2).toFixed(2)}s` }} />
            <span className="hw3d-led" style={{ '--hw3d-d': `${((k * 0.61) % 2).toFixed(2)}s` }} />
          </div>
        ))} />
      </Obj>

      {/* Monitor with four abstract camera tiles */}
      <Obj index={1} x={25} z={95}>
        <Box w={112} h={6} d={64} y={-3} className="hw3d-monitor-base" />
        <Box w={14} h={58} d={10} y={-35} z={-14} />
        <Box w={224} h={138} d={10} y={-131} z={-10} frontClass="hw3d-dark hw3d-screen" front={(
          <>
            <div className="hw3d-feed" /><div className="hw3d-feed" /><div className="hw3d-feed" /><div className="hw3d-feed" />
            <div className="hw3d-scan" />
          </>
        )} />
      </Obj>

      {/* CCTV camera on a post; the lens points front-left and pans in idle */}
      <Obj index={2} x={205} z={-110}>
        <Box w={9} h={186} d={9} y={-93} />
        <Box w={30} h={10} d={30} y={-186} />
        <div className="hw3d-grp" style={{ transform: 'translate3d(0, -196px, 0) rotateY(-132deg)' }}>
          <div className="hw3d-sweep">
            <div className="hw3d-grp" style={{ transform: 'rotateZ(15deg)' }}>
              <Box w={34} h={8} d={8} x={17} />
              <Box w={100} h={40} d={44} x={80} />
              <Box w={116} h={4} d={52} x={88} y={-23} />
              <Box w={12} h={34} d={36} x={136} rightClass="hw3d-dark hw3d-lens" right={<i />} />
            </div>
          </div>
        </div>
      </Obj>
    </div>
  );
}

/* ---------- Scene with tilt and fit ---------- */

export function HardwareHeroScene({ motion }) {
  const stageRef = useRef(null);
  const scalerRef = useRef(null);
  const tiltRef = useRef(null);
  const { mode } = motion;

  // Fit the fixed-size scene to its stage.
  useEffect(() => {
    const stage = stageRef.current;
    const scaler = scalerRef.current;
    if (!stage || !scaler || typeof ResizeObserver !== 'function') return undefined;
    const fit = () => {
      const { width, height } = stage.getBoundingClientRect();
      if (width && height) scaler.style.setProperty('--hw3d-scale', sceneScale(width, height).toFixed(3));
    };
    const observer = new ResizeObserver(fit);
    observer.observe(stage);
    fit();
    return () => observer.disconnect();
  }, []);

  // FR-06: eased pointer tilt; the rAF loop runs only while settling toward a target (ADR-012 Decision 3).
  const tiltActive = mode === 'ready';
  useEffect(() => {
    const tilt = tiltRef.current;
    if (!tilt) return undefined;
    let cx = 0; let cy = 0; let gx = 0; let gy = 0; let frame = 0;
    const write = () => { tilt.style.setProperty('--hw3d-tx', `${cx.toFixed(3)}deg`); tilt.style.setProperty('--hw3d-ty', `${cy.toFixed(3)}deg`); };
    const step = () => {
      cx += (gx - cx) * 0.06; cy += (gy - cy) * 0.06;
      if (Math.abs(gx - cx) + Math.abs(gy - cy) < 0.01) { cx = gx; cy = gy; frame = 0; } else frame = requestAnimationFrame(step);
      write();
    };
    const kick = () => { if (!frame) frame = requestAnimationFrame(step); };
    // DEF-03: nothing to settle (e.g. a touch swipe) means no animation frame is requested.
    const settle = () => { gx = 0; gy = 0; if (cx !== 0 || cy !== 0) kick(); };
    if (!tiltActive) { settle(); return () => cancelAnimationFrame(frame); }
    const onMove = (event) => {
      if (event.pointerType !== 'mouse' || !matches(FINE_POINTER_QUERY) || matches(REDUCED_QUERY)) return;
      gy = (event.clientX / window.innerWidth - 0.5) * 2 * TILT_MAX.y;
      gx = -(event.clientY / window.innerHeight - 0.5) * 2 * TILT_MAX.x;
      kick();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', settle);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', settle);
      cancelAnimationFrame(frame);
      cx = 0; cy = 0; write();
    };
  }, [tiltActive]);

  return (
    <div className="hw3d-stage" ref={stageRef}>
      <div className="hw3d-fade" aria-hidden="true">
        <div className="hw3d-scene">
          <div className="hw3d-scaler" ref={scalerRef}>
            <div className="hw3d-tilt" ref={tiltRef}>
              <div className="hw3d-idle">
                <Scene />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Signal-line backdrop ---------- */

// DEF-05: where the monitor base's left end sits in the resting frame, projected exactly as the CSS does
// (world: translateY(96px) rotateX(-21deg) rotateY(-36deg); scaler: scale(s); scene: perspective 1500px at its origin).
const sceneScale = (width, height) => Math.min(width / 620, height / 450, 1.15);
function projectRest([x, y, z], scale) {
  const ry = (-36 * Math.PI) / 180; const rx = (-21 * Math.PI) / 180;
  const x1 = x * Math.cos(ry) + z * Math.sin(ry); const z1 = -x * Math.sin(ry) + z * Math.cos(ry);
  const y2 = y * Math.cos(rx) - z1 * Math.sin(rx); const z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
  const px = x1 * scale; const py = (y2 + 96) * scale; const pz = z2 * scale;
  const k = 1500 / (1500 - pz);
  return [px * k, py * k];
}
const MONITOR_BASE_LEFT = [25 - 56, -3, 95]; // monitor object (25, 0, 95) + base box (w 112, y -3)

function routeTraces(hero) {
  const stage = hero.querySelector('.hw3d-stage');
  if (!stage) return null;
  const h = hero.getBoundingClientRect();
  const s = stage.getBoundingClientRect();
  const W = Math.round(h.width); const H = Math.round(h.height);
  if (!W || !H || !s.width) return null;
  const wide = matches(WIDE_QUERY);
  const [bx, by] = projectRest(MONITOR_BASE_LEFT, sceneScale(s.width, s.height));
  const tx = s.left - h.left + s.width / 2 + bx - 10;
  const ty = s.top - h.top + s.height / 2 + by;
  const starts = wide ? [0.2, 0.34, 0.5, 0.64, 0.78].map((p) => H * p) : [0.1, 0.3, 0.9, 1].map((p) => s.top - h.top + s.height * p);
  const lines = starts.map((y0, k) => {
    const yEnd = ty + (k - (starts.length - 1) / 2) * 7;
    const bend = wide ? W * 0.34 + ((k * 53) % 5) * W * 0.045 : W * 0.06 + k * W * 0.04;
    const x2 = Math.min(bend + Math.abs(yEnd - y0), tx - 30);
    const bendX = Math.min(bend, x2);
    return { d: `M -4 ${y0.toFixed(1)} H ${bendX.toFixed(1)} L ${x2.toFixed(1)} ${yEnd.toFixed(1)} H ${tx.toFixed(1)}`, node: [bendX, y0], k };
  });
  return { W, H, lines, end: [tx, ty] };
}

export function HardwareHeroBackdrop({ heroRef }) {
  const [traces, setTraces] = useState(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || typeof ResizeObserver !== 'function') return undefined;
    const update = () => setTraces(routeTraces(hero));
    const observer = new ResizeObserver(update);
    observer.observe(hero);
    update();
    return () => observer.disconnect();
  }, [heroRef]);

  return (
    <div className="hw3d-backdrop" aria-hidden="true">
      <div className="hw3d-glow" />
      {traces ? (
        <svg className="hw3d-traces" viewBox={`0 0 ${traces.W} ${traces.H}`} preserveAspectRatio="none" focusable="false">
          <defs>
            <linearGradient id="hw3d-pulse-gradient" x1="0" x2="1">
              <stop offset="0" stopColor="#087f72" stopOpacity="0" />
              <stop offset="0.6" stopColor="#087f72" />
              <stop offset="1" stopColor="#5fd3c2" />
            </linearGradient>
          </defs>
          {traces.lines.map(({ d, node, k }) => (
            <g key={k} className="hw3d-line" style={{ '--hw3d-k': k }}>
              <path className="hw3d-trace" d={d} pathLength="1" />
              <circle className="hw3d-node" cx={node[0].toFixed(1)} cy={node[1].toFixed(1)} r="2.6" />
            </g>
          ))}
          <circle className="hw3d-node" cx={traces.end[0].toFixed(1)} cy={traces.end[1].toFixed(1)} r="3.4" />
        </svg>
      ) : null}
      {traces ? (
        // DEF-04: pulses sit in their own layer, masked so they appear only beyond the hero text and flow into the scene.
        <svg className="hw3d-pulses" viewBox={`0 0 ${traces.W} ${traces.H}`} preserveAspectRatio="none" focusable="false">
          {traces.lines.map(({ d, k }) => (
            <g key={k} className="hw3d-pulse-wrap" style={{ '--hw3d-k': k, '--hw3d-dur': `${(5.5 + (k % 3) * 1.3).toFixed(1)}s` }}>
              <path className="hw3d-pulse" d={d} pathLength="1" />
            </g>
          ))}
        </svg>
      ) : null}
    </div>
  );
}
