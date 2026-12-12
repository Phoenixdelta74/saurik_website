// TC-32 step 3: full-page screenshots of /, /software, /services/cctv-installation and /contact on B0 vs B1 at 390 and 1440,
// reduced motion (freezes the shell's looping launcher animations and the homepage ambient motion), then a pixel compare.
const L = require('./lib.cjs');
const ROUTES = ['/', '/software', '/services/cctv-installation', '/contact'];
(async () => {
  const c = await L.open(); const res = {};
  for (const [w, h] of [[390, 800], [1440, 900]]) for (const route of ROUTES) {
    const bufs = {};
    for (const [tag, o] of [['B0', L.B0], ['B1', L.B1]]) {
      await L.fresh(c, { w, h, origin: o, features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      await L.nav(c, o + route, 2500); await c.ev('document.fonts.ready.then(()=>1)');
      // Settle: walk the page once (lazy content), return to top, hide the caret.
      const H = await c.ev('document.documentElement.scrollHeight');
      for (let y = 0; y <= H; y += 700) { await c.ev(`window.scrollTo({top:${y},behavior:'instant'})`); await L.sleep(60); }
      await c.ev(`window.scrollTo({top:0,behavior:'instant'})`); await c.ev(`(()=>{const s=document.createElement('style');s.textContent='*{caret-color:transparent!important}';document.head.appendChild(s)})()`); await L.sleep(1200);
      const H2 = await c.ev('document.documentElement.scrollHeight');
      const name = `r2/px-${tag}-${w}-${route === '/' ? 'home' : route.replace(/\//g, '_').slice(1)}.png`;
      bufs[tag] = { buf: await L.shot(c, name, { captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: Math.min(H2, 15000), scale: 1 } }), H: H2 };
    }
    const a = L.decodePNG(bufs.B0.buf), b = L.decodePNG(bufs.B1.buf);
    let diff = 0, first = null;
    if (a.w === b.w && a.h === b.h) {
      for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) { const i = (y * a.w + x) * a.ch, j = (y * b.w + x) * b.ch; if (a.data[i] !== b.data[j] || a.data[i + 1] !== b.data[j + 1] || a.data[i + 2] !== b.data[j + 2]) { diff++; if (!first) first = [x, y]; } }
    }
    res[`${route} ${w}`] = { sizeB0: `${a.w}x${a.h}`, sizeB1: `${b.w}x${b.h}`, sameSize: a.w === b.w && a.h === b.h, diffPixels: diff, firstDiff: first };
    console.log(route, w, JSON.stringify(res[`${route} ${w}`]));
  }
  L.write('r2/pixeldiff.json', res); await c.close();
})();
