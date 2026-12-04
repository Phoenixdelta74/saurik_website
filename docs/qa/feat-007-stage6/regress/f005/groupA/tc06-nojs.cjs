// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-06: JavaScript blocked (run 1: Network.setBlockedURLs ['*/assets/*.js']) or disabled (run 2:
// Emulation.setScriptExecutionDisabled) at 360x640 and 1440x900. Screenshots 3 s apart (layer-area diff),
// document.getAnimations(), CLS (run 1, injected observer), pause-control state, and click-through of both hero
// actions and both cards, each from a fresh load. Plus SSR HTML check over plain HTTP (no JS).
// Usage: node docs/qa/feat-005-stage6/groupA/tc06-nojs.cjs
const { PNG } = require('pngjs');
const L = require('./lib.cjs');

const CLS_OBS = `window.__cls=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__cls.push({v:e.value,r:e.hadRecentInput,t:e.startTime})}).observe({type:'layout-shift',buffered:true})}catch(e){window.__clsErr=String(e)}`;
const TARGETS = [['action hardware', '.hero .action.hardware'], ['action software', '.hero .action.software'], ['card hardware', '.division-card--hardware'], ['card software', '.division-card--software']];

async function prepare(c, run, w, h) {
  const reset = await L.reset(c, { w, h });
  const blocked = [];
  c.on((m) => { if (m.method === 'Network.loadingFailed' && m.params.blockedReason) blocked.push(m.params.blockedReason); });
  const requests = []; c.on((m) => { if (m.method === 'Network.requestWillBeSent') requests.push(m.params.request.url.replace(L.ORIGIN, '')); });
  if (run === 1) { await c.cmd('Network.setBlockedURLs', { urls: ['*/assets/*.js'] }); await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: CLS_OBS }); }
  else await c.cmd('Emulation.setScriptExecutionDisabled', { value: true });
  return { reset: { ...reset, blockedURLs: run === 1 ? ['*/assets/*.js'] : [], scriptExecutionDisabled: run === 2 }, blocked, requests };
}

function clsMax(entries) { let max = 0, cur = 0, start = -1, last = -1; for (const e of entries.filter((x) => !x.r)) { if (start < 0 || e.t - last > 1000 || e.t - start > 5000) { cur = 0; start = e.t; } cur += e.v; last = e.t; max = Math.max(max, cur); } return max; }

(async () => {
  const results = []; let port = 9641;
  for (const run of [1, 2]) for (const [w, h] of [[360, 640], [1440, 900]]) {
    const b = await L.launch(port++);
    try {
      const c = await L.connect(b.port);
      const p = await prepare(c, run, w, h);
      await L.nav(c, L.URL, 500);
      const s0 = await L.shot(c, `tc06-run${run}-${w}-0s.png`);
      await L.sleep(3000);
      const s3 = await L.shot(c, `tc06-run${run}-${w}-3s.png`);
      const info = await c.ev(`(()=>{const l=document.querySelector('.living-bg');const r=l?l.getBoundingClientRect():null;const t=document.querySelector('.living-bg-toggle');
        return {jsRan:!!window.__REACT_DEVTOOLS_GLOBAL_HOOK__||!!document.querySelector('.living-bg[data-state]'),anims:document.getAnimations().length,layerAnims:l?l.getAnimations({subtree:true}).length:null,
          layer:r?{x:r.x,y:r.y,w:r.width,h:r.height,display:getComputedStyle(l).display,dataState:l.dataset.state??null}:null,
          toggle:t?{display:getComputedStyle(t).display,visible:t.getBoundingClientRect().height>0}:null,
          nudgeVisible:!!document.querySelector('.pv-nudge')&&document.querySelector('.pv-nudge').getBoundingClientRect().height>0,
          h1:document.querySelector('h1')?.textContent,cls:window.__cls||null,clsErr:window.__clsErr||null,
          links:[...document.querySelectorAll('.hero a')].map(a=>({text:a.textContent.trim().slice(0,40),href:a.getAttribute('href')}))}})()`);
      const a = PNG.sync.read(s0), bb = PNG.sync.read(s3); let diff = 0, total = 0;
      const R = info.layer || { x: 0, y: 0, w, h };
      for (let y = Math.max(0, Math.floor(R.y)); y < Math.min(h, R.y + R.h); y++) for (let x = Math.max(0, Math.floor(R.x)); x < Math.min(w, R.x + R.w); x++) { total++; const k = (y * w + x) * 4; if (a.data[k] !== bb.data[k] || a.data[k + 1] !== bb.data[k + 1] || a.data[k + 2] !== bb.data[k + 2]) diff++; }
      // click-through, each from a fresh load
      const nav = [];
      for (const [name, sel] of TARGETS) {
        await L.nav(c, L.URL, 500);
        const pt = await c.ev(`(()=>{const e=document.querySelector('${sel}');let r=e.getBoundingClientRect();if(r.bottom>innerHeight||r.top<0){scrollTo({top:scrollY+r.top-innerHeight/2+r.height/2,behavior:'instant'});r=e.getBoundingClientRect()}return {x:r.x+r.width/2,y:r.y+r.height/2,href:e.getAttribute('href')}})()`);
        const loaded = c.once('Page.loadEventFired');
        for (const type of ['mousePressed', 'mouseReleased']) await c.cmd('Input.dispatchMouseEvent', { type, x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
        const ok = await Promise.race([loaded.then(() => true), L.sleep(8000).then(() => false)]);
        await L.sleep(300);
        const hist = await c.cmd('Page.getNavigationHistory');
        const dest = hist.entries[hist.currentIndex].url.replace(L.ORIGIN, '');
        nav.push({ name, href: pt.href, fullPageLoad: ok, destination: dest, title: hist.entries[hist.currentIndex].title, pass: ok && (dest === pt.href || dest === pt.href + '/' || dest === pt.href + '.html') });
      }
      const cls = run === 1 ? clsMax(info.cls || []) : null;
      const r = { run, mode: run === 1 ? 'assets/*.js blocked' : 'script execution disabled', width: w, height: h, browser: b.version, reset: p.reset, blockedRequests: p.blocked.length, requests: [...new Set(p.requests)].slice(0, 40), info, diff: { changedPixels: diff, comparedPixels: total }, cls, nav };
      r.checks = { jsDidNotRun: !info.jsRan, zeroAnimations: info.anims === 0 && info.layerAnims === 0, identical: diff === 0, toggleNotShown: !info.toggle || info.toggle.display === 'none', navOk: nav.every((n) => n.pass), cls: run === 1 ? cls <= 0.01 : 'n/a (run 2: observer cannot run)', heroText: /Infrastructure that runs/.test(info.h1 || '') };
      if (run === 1) r.checks.jsBlocked = p.blocked.length > 0;
      r.pass = Object.values(r.checks).every((v) => v === true || typeof v === 'string');
      results.push(r);
      console.log('run', run, w, JSON.stringify(r.checks), 'cls', cls, 'nav', nav.map((n) => `${n.href}->${n.destination}`).join(' '));
    } finally { await b.close(); }
  }
  // SSR HTML over plain HTTP
  const html = await (await fetch(L.URL)).text();
  const main = html.slice(html.indexOf('<main'), html.lastIndexOf('</main>') + 7);
  const ssr = { bytes: Buffer.byteLength(html), h1: (main.match(/<h1[^>]*>(.*?)<\/h1>/) || [])[1], introSnippet: (main.match(/<div class="intro"><h1[^>]*>.*?<\/h1><p>(.{0,80})/) || [])[1], heroHrefs: [...main.slice(0, main.indexOf('hero-strip')).matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]), layerInSSR: main.includes('class="living-bg"'), dataStateInSSR: /living-bg"[^>]*data-state/.test(main), toggleInSSR: main.includes('living-bg-toggle') };
  console.log('SSR', JSON.stringify(ssr));
  L.write('tc06-results.json', { origin: L.ORIGIN, date: new Date().toISOString(), results, ssr });
})().catch((e) => { console.error(e); process.exitCode = 1; });
