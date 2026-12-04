// FEAT-007 Stage 5 (T-12): client-side navigation /software -> / under emulated slow network (400 ms RTT, ~1.6 Mbps),
// so the Inter Variable fetch is visible. Logs per animation frame whether the homepage CSS applies (display font size),
// the font status, and the h1 / actions geometry (to detect any layout shift at the font swap).
const fs = require('fs'); const L = require('./lib.cjs');
(async () => {
  const s = await L.launch(+process.argv[2]); const res = {};
  try {
    for (const [w, h] of [[360, 640], [390, 844], [1440, 900]]) {
      await L.open(s, w, h, `${L.NEW}/software`, { wait: 2500 });
      await s.send('Network.emulateNetworkConditions', { offline: false, latency: 400, downloadThroughput: 200000, uploadThroughput: 90000 });
      await s.ev(`window.__log=[];window.__t0=0;(function loop(){const h=document.querySelector('.homepage-opening h1');const d=h&&h.querySelector('.hero-title__display');const a=document.querySelectorAll('.actions .action')[1];
        const f=[...document.fonts].find(x=>x.family.replace(/"/g,'')==='Inter Variable');
        if(window.__t0&&h)window.__log.push({t:+(performance.now()-window.__t0).toFixed(1),dispFs:getComputedStyle(d).fontSize,font:f?f.status:'none',h1H:+h.getBoundingClientRect().height.toFixed(1),a2B:+(a.getBoundingClientRect().bottom+scrollY).toFixed(1),docW:document.documentElement.scrollWidth});
        if(window.__log.length<400)requestAnimationFrame(loop)})();1`);
      const shots = [];
      await s.ev(`window.__t0=performance.now();document.querySelector('header a[href="/"]').click()`);
      for (let i = 0; i < 4; i++) { await L.delay(i ? 350 : 60); shots.push(`spa-slow-${w}-t${i}.png`); await L.shot(s, shots[i]); }
      await L.delay(3500);
      await s.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
      const log = await s.ev('window.__log');
      const pending = log.filter(x => x.font !== 'loaded');
      res[w] = { firstHome: log[0], swapAtMs: pending.length ? pending[pending.length - 1].t : 0, framesBeforeSwap: pending.length,
        h1Heights: [...new Set(log.map(x => x.h1H))], action2Bottoms: [...new Set(log.map(x => x.a2B))], displaySizes: [...new Set(log.map(x => x.dispFs))], docWidths: [...new Set(log.map(x => x.docW))], last: log[log.length - 1], shots };
      console.log(w, JSON.stringify(res[w]));
    }
  } finally { await s.close(); }
  fs.writeFileSync(`${L.OUT}/spa-throttled.json`, JSON.stringify(res, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
