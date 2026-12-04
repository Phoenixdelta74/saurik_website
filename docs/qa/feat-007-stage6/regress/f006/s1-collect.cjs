// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// Collect the lower-section model: hydrated at 5 widths, and SSR (JS disabled) at 390 and 1440.
// Output: s1-model.json. Also records console warnings/errors and exceptions per load.
const L = require('./lib.cjs');
const EXTRACT = require('./extract.cjs');
(async () => {
  const b = await L.launch();
  const c = await L.connect(b);
  const out = { browser: b.version, origin: L.ORIGIN, capturedAt: new Date().toISOString(), hydrated: {}, ssr: {}, console: {} };
  try {
    for (const [w, h, dpr] of L.WIDTHS) {
      for (const noScript of [false, true]) {
        if (noScript && ![390, 1440].includes(w)) continue;
        const setup = await L.reset(c, { w, h, dpr, mobile: false, noScript });
        await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE });
        c.console.length = 0; c.exceptions.length = 0;
        await L.nav(c, L.URL, 1500);
        if (!noScript) await c.ev(`document.fonts.ready.then(()=>true)`);
        // Scroll through so every section has entered once (rise settles), then back to top.
        if (!noScript) { const H = await c.ev('document.documentElement.scrollHeight'); for (let y = 0; y < H; y += 300) { await c.ev(`scrollTo(0,${y})`); await L.sleep(60); } await L.sleep(600); await c.ev('scrollTo(0,0)'); await L.sleep(300); }
        const m = await c.ev(EXTRACT);
        m.setup = setup; m.fontsStatus = noScript ? null : await c.ev('document.fonts.status');
        m.overflow = await c.ev('document.documentElement.scrollWidth - innerWidth');
        (noScript ? out.ssr : out.hydrated)[`${w}`] = m;
        out.console[`${w}-${noScript ? 'nojs' : 'js'}`] = { console: c.console.filter((x) => !/^(log|info|debug)$/.test(x.type)).slice(), exceptions: c.exceptions.slice() };
        if (w === 390 || w === 1440) await L.shot(c, `s1-${noScript ? 'nojs' : 'js'}-${w}-full.png`, { captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: await c.ev('document.documentElement.scrollHeight'), scale: 1 } });
        console.log(w, noScript ? 'nojs' : 'js', 'sections', m.sectionCount, 'h2', m.sections?.map((s) => s.h2[0]).join(' | '));
        await c.cmd('Page.removeScriptToEvaluateOnNewDocument', { identifier: '1' }).catch(() => {});
      }
    }
  } finally { L.write('s1-model.json', out); await b.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
