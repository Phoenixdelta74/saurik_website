// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-27 (AC-27, NFR-07) browser + zero-JS parts. Flag-on build = R2 at :4188 (hash-identical to QA's own flag-on rebuild);
// flag-off build = QA's fresh default build served from dist/ at :4193.
// Step 1: load /, /software, /hardware, /contact, /404 at 390 and 1440; scroll 200 px; wait 10 s; look for layer, pause control, bubble.
// Step 5: curl-equivalent fetch (no JS) of every pre-rendered route on the flag-off server: expected <main> and non-empty <h1>.
const L = require('./lib.cjs');
const fs = require('node:fs');
const path = require('node:path');
const BUILDS = { 'flag-on (R2 :4188)': 'http://127.0.0.1:4290', 'flag-off (QA dist :4193)': 'http://127.0.0.1:4193' };
const ROUTES = ['/', '/software', '/hardware', '/contact', '/404'];

(async () => {
  const table = [];
  for (const [build, origin] of Object.entries(BUILDS)) for (const v of [{ w: 390, h: 844, dpr: 2, mobile: true }, { w: 1440, h: 900, dpr: 1, mobile: false }]) {
    const b = await L.launch(); const p = await L.attach(b.port);
    try {
      const log = await L.setup(p, v);
      await p.cmd('Storage.clearDataForOrigin', { origin, storageTypes: 'all' });
      for (const route of ROUTES) {
        await L.nav(p, origin + route);
        await L.sleep(1500); await p.ev('scrollTo(0,200)'); await L.sleep(10000);
        const s = await p.ev(`({title:document.title,h1:document.querySelector('h1')?.innerText.slice(0,60),layer:document.querySelectorAll('.living-bg,.hero-stage').length,pause:[...document.querySelectorAll('button')].filter(b=>/pause background/i.test(b.getAttribute('aria-label')||b.innerText)).length+document.querySelectorAll('.living-bg-toggle').length,nudge:document.querySelectorAll('.pv-nudge').length,nudgeText:document.body.innerText.includes('Ask me about CCTV, computers'),record:(()=>{try{return localStorage.getItem('assistant-nudge')}catch(e){return 'err'}})(),scrollY})`);
        table.push({ build, viewport: `${v.w}x${v.h}`, route, ...s, pass: s.layer === 0 && s.pause === 0 && s.nudge === 0 && !s.nudgeText && s.record === null });
      }
      if (log.exceptions.length) table.push({ build, viewport: `${v.w}x${v.h}`, exceptions: log.exceptions });
    } finally { await b.close(); }
  }
  for (const r of table) console.log(r.build, r.viewport, r.route, r.pass, r.title, '| h1:', r.h1, '| y', r.scrollY, r.exceptions || '');
  // zero-JS fetch of every pre-rendered route in the flag-off dist
  const dist = path.resolve(__dirname, '../../../../../../../dist');
  const routes = [];
  (function walk(d, rel) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.isDirectory()) walk(path.join(d, e.name), rel + '/' + e.name); else if (e.name === 'index.html') routes.push(rel || '/'); } })(dist, '');
  const zeroJs = [];
  for (const r of routes.sort()) {
    const html = await (await fetch('http://127.0.0.1:4193' + (r === '/' ? '/' : r + '/'))).text();
    const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1].replace(/<[^>]+>/g, '').trim();
    const main = html.indexOf('<main'), mainEnd = html.lastIndexOf('</main>');
    const text = main >= 0 ? html.slice(main, mainEnd).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').length : 0;
    zeroJs.push({ route: r, h1: (h1 || '').slice(0, 70), mainTextChars: text, previewMarkers: /living-bg|pv-nudge|homepage-preview/.test(html), pass: !!h1 && text > 200 && !/living-bg|pv-nudge/.test(html) });
  }
  // 404.html
  const h404 = await (await fetch('http://127.0.0.1:4193/404.html')).text();
  zeroJs.push({ route: '/404.html', h1: (/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(h404)?.[1] || '').replace(/<[^>]+>/g, '').trim(), pass: /<main/.test(h404) && /<h1/.test(h404) });
  for (const z of zeroJs) console.log('ZEROJS', z.route, z.pass, z.h1, z.mainTextChars ?? '');
  L.write('tc27-results.json', { date: new Date().toISOString(), builds: BUILDS, routes: table, zeroJs, prerenderedIndexRoutes: routes.length });
})().catch((e) => { console.error(e); process.exitCode = 1; });
