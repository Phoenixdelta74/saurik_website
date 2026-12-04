// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// FEAT-006 stage 6 r2: TC-31 (e) print re-take on the r2 flag-on build (S-2 item CSS changed). Same step as s5-motion.cjs (e).
// Usage: ORIGIN=http://127.0.0.1:4197 node r2-tc31-print.cjs
const fs = require('fs'); const path = require('path'); const L = require('./lib.cjs');
(async () => { const b = await L.launch(); const c = await L.connect(b);
  try {
    await L.reset(c, { w: 1440, h: 900, media: 'print' }); await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE });
    await L.nav(c, L.URL, 1500);
    const pr = await c.ev(`[...document.querySelectorAll('[data-homepage-lower] > section')].map(s=>{const e=s.querySelector('[data-rise]');const c=getComputedStyle(e);const r=s.getBoundingClientRect();return [s.id,c.opacity,c.transform,getComputedStyle(s).display,Math.round(r.height),s.querySelectorAll('svg.lower-illustration').length?getComputedStyle(s.querySelector('svg.lower-illustration')).display:'-']})`);
    const pdf = await c.cmd('Page.printToPDF', { printBackground: false, preferCSSPageSize: true });
    fs.writeFileSync(path.join(L.OUT, 'r2-tc31-print-1440.pdf'), Buffer.from(pdf.data, 'base64'));
    const ok = pr.length === 6 && pr.every((x) => x[1] === '1' && x[2] === 'none' && x[3] !== 'none' && x[4] > 50);
    console.log(ok ? 'PASS' : 'FAIL', 'TC-31 (e) r2 print media: six sections displayed, opacity 1, transform none', JSON.stringify(pr));
    L.write('r2-tc31-print.json', { origin: L.ORIGIN, browser: b.version, ok, sections: pr });
  } finally { await b.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
