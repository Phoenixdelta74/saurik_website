// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-12 (AC-12, FR-07): launcher pulse <= 3 iterations, chat-aside getAnimations() empty at bubble + 5 s and after,
// flash rate < 3 per 1 s window. Page-side 100 ms polling for 6.5 s, started by a MutationObserver the moment the bubble turns visible.
const L = require('./lib.cjs');
const POLL = `(() => {
  window.__qaAnim = { samples: [], seen: {} };
  const go = (t0) => {
    const aside = document.querySelector('.pv-fab--chat');
    const tick = () => {
      const t = performance.now();
      const list = aside.getAnimations({ subtree: true });
      window.__qaAnim.samples.push({ dt: Math.round(t - t0), n: list.length, names: list.map((a) => (a.animationName || a.transitionProperty) + ':' + a.playState + ':' + Math.round(a.currentTime ?? -1)) });
      for (const a of list) {
        const k = (a.animationName || ('transition:' + a.transitionProperty)) + '@' + (a.effect.target.className && a.effect.target.className.baseVal === undefined ? a.effect.target.className : a.effect.target.tagName);
        if (!window.__qaAnim.seen[k]) { const tm = a.effect.getTiming(); window.__qaAnim.seen[k] = { firstDt: Math.round(t - t0), type: a.constructor.name, iterations: tm.iterations, duration: tm.duration, delay: tm.delay, keyframes: a.effect.getKeyframes().map((f) => ({ offset: f.offset, opacity: f.opacity, transform: f.transform, boxShadow: f.boxShadow, background: f.background || f.backgroundColor, outline: f.outlineColor })), targetRect: (() => { const r = a.effect.target.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })() }; }
      }
      if (t - t0 < 6500) setTimeout(tick, 100);
    };
    tick();
  };
  const watch = () => { const mo = new MutationObserver(() => { const n = document.querySelector('.pv-nudge'); if (n && n.dataset.state === 'visible') { mo.disconnect(); window.__qaAnim.t0 = performance.now(); go(performance.now()); } }); mo.observe(document.documentElement, { subtree: true, attributes: true, childList: true }); };
  if (document.documentElement) watch(); else document.addEventListener('DOMContentLoaded', watch);
})();`;
(async () => {
  const out = { tc: 'TC-12', url: L.URL, runs: [] };
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const mobile = w < 768; const b = await L.launch(); const c = await L.attach(b.port); out.browser = b.version;
    try {
      const env = await L.setup(c, { w, h, dpr: mobile ? 2 : 1, mobile, extraScripts: [POLL] });
      await L.navigate(c);
      await L.atPageTime(c, 1500, `scrollTo({top:${mobile ? 550 : 200},behavior:'instant'})`); // 400 px at 390 clears the hero (TC-10 deferral result)
      if (!(await L.waitFor(c, L.VISIBLE, 8000))) throw new Error('bubble did not appear');
      await L.sleep(7000);
      const A = await c.ev('window.__qaAnim');
      const after5 = A.samples.filter((s) => s.dt >= 5000);
      const pulses = Object.entries(A.seen).filter(([k]) => /pulse/i.test(k));
      const lastNonEmpty = [...A.samples].reverse().find((s) => s.n > 0);
      const flashes = pulses.map(([k, v]) => ({ k, cyclesPerSecond: Math.round((1000 / v.duration) * 100) / 100, maxCyclesInAny1s: Math.min(v.iterations, Math.ceil(1000 / v.duration)) }));
      const r = { width: `${w}x${h}`, env, seen: A.seen, lastNonEmptyDt: lastNonEmpty && lastNonEmpty.dt, samplesAfter5s: after5.length, nonEmptyAfter5s: after5.filter((s) => s.n > 0).length, flashes, samples: A.samples };
      r.checks = { pulseFound: pulses.length > 0, pulseIterationsLe3: pulses.every(([, v]) => v.iterations <= 3), emptyFrom5s: after5.length > 10 && r.nonEmptyAfter5s === 0, flashRateLt3: flashes.every((f) => f.cyclesPerSecond < 3) };
      r.pass = Object.values(r.checks).every(Boolean);
      console.log(r.width, r.checks, { lastNonEmptyDt: r.lastNonEmptyDt, seen: Object.fromEntries(Object.entries(A.seen).map(([k, v]) => [k, `${v.type} it=${v.iterations} dur=${v.duration} delay=${v.delay}`])), flashes });
      out.runs.push(r);
    } finally { await b.close(); }
  }
  out.pass = out.runs.every((r) => r.pass);
  L.writeJson('tc12-results.json', out); console.log('PASS', out.pass);
})().catch((e) => { console.error(e); process.exitCode = 1; });
