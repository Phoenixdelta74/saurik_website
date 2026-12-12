// TC-32 follow-up: is the / and /contact 390 px difference run-to-run noise? Capture B0, B1, B0, B1 and compare all pairs,
// and report the bounding box of differing pixels.
const L = require('./lib.cjs');
async function cap(c, o, route) {
  await L.fresh(c, { w: 390, h: 800, origin: o, features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await L.nav(c, o + route, 2500); await c.ev('Promise.race([document.fonts.ready.then(()=>1),new Promise(r=>setTimeout(()=>r(0),3000))])');
  const H = await c.ev('document.documentElement.scrollHeight'); for (let y = 0; y <= H; y += 700) { await c.ev(`window.scrollTo({top:${y},behavior:'instant'})`); await L.sleep(60); }
  await c.ev(`window.scrollTo({top:0,behavior:'instant'})`); await c.ev(`(()=>{const s=document.createElement('style');s.textContent='*{caret-color:transparent!important}';document.head.appendChild(s)})()`); await L.sleep(1200);
  const H2 = await c.ev('document.documentElement.scrollHeight');
  return L.decodePNG(await L.shot(c, null, { captureBeyondViewport: true, clip: { x: 0, y: 0, width: 390, height: Math.min(H2, 15000), scale: 1 } }));
}
function cmp(a, b) { if (a.w !== b.w || a.h !== b.h) return { size: `${a.w}x${a.h} vs ${b.w}x${b.h}` }; let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) { const i = (y * a.w + x) * a.ch, j = (y * b.w + x) * b.ch; if (a.data[i] !== b.data[j] || a.data[i + 1] !== b.data[j + 1] || a.data[i + 2] !== b.data[j + 2]) { n++; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } } return { diff: n, box: n ? [x0, y0, x1, y1] : null }; }
(async () => {
  const c = await L.open(); const res = {};
  for (const route of ['/', '/contact']) {
    const b0a = await cap(c, L.B0, route), b1a = await cap(c, L.B1, route), b0b = await cap(c, L.B0, route), b1b = await cap(c, L.B1, route);
    res[route] = { B0vsB0: cmp(b0a, b0b), B1vsB1: cmp(b1a, b1b), B0avsB1a: cmp(b0a, b1a), B0bvsB1b: cmp(b0b, b1b), B0avsB1b: cmp(b0a, b1b) };
    console.log(route, JSON.stringify(res[route]));
  }
  L.write('r2/pixel-noise.json', res); await c.close();
})();
