// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-03: hero text and focus-outline contrast at animation phases 0, 0.25, 0.5, 0.75, at all five widths.
// The nudge is pre-set to "dismissed, now" (assistant-nudge) only so the bubble cannot overlay the samples.
// Usage: node docs/qa/feat-005-stage6/groupA/tc03-contrast.cjs
const L = require('./lib.cjs');
const { sampleFrame, setPhase } = require('./contrast.cjs');

(async () => {
  const results = []; let port = 9611;
  for (const [w, h] of L.WIDTHS) {
    const b = await L.launch(port++);
    try {
      const c = await L.connect(b.port);
      const state = await L.reset(c, { w, h });
      await L.nav(c);
      await c.ev(`localStorage.setItem('assistant-nudge',JSON.stringify({v:1,at:Date.now(),outcome:'dismissed'}))`);
      await L.nav(c, L.URL, 1500);
      const pre = await c.ev(`({scrollY,hydrated:!!document.querySelector('.living-bg[data-state]'),anims:${L.ANIMS},fonts:document.fonts.status})`);
      for (const p of [0, 0.25, 0.5, 0.75]) {
        const keep = w === 390 || w === 1440;
        const frame = await sampleFrame(c, { w, h, phase: p, shotName: keep ? `tc03-${w}-p${p}-backdrop.png` : null });
        if (keep) { await c.ev(setPhase(p)); await L.sleep(150); await L.shot(c, `tc03-${w}-p${p}.png`); }
        const phaseState = await c.ev(`${L.ANIMS}`);
        results.push({ width: w, height: h, browser: b.version, reset: state, pre, phaseState, ...frame });
        const tmin = Math.min(...frame.text.filter((t) => t.worst).map((t) => t.worst));
        const fmin = Math.min(...frame.focus.filter((t) => t.worst).map((t) => t.worst));
        const fails = [...frame.text, ...frame.focus].filter((t) => t.pass === false).map((t) => `${t.name}=${t.worst}`);
        console.log(w, 'p' + p, 'minText', tmin.toFixed(2), 'minFocus', fmin.toFixed(2), 'fails', fails.join(', ') || 'none', 'scrolls', JSON.stringify(frame.scrolls));
      }
    } finally { await b.close(); }
  }
  L.write('tc03-results.json', { origin: L.ORIGIN, date: new Date().toISOString(), results });
})().catch((e) => { console.error(e); process.exitCode = 1; });
