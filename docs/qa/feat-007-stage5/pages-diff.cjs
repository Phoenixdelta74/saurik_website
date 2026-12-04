// FEAT-007 Stage 5 (T-12): /software, /hardware and /privacy on the built default dist vs the T-08 pre-change dist.
// Element-by-element computed style and geometry diff of header, main and footer (reduced motion, Inter as served),
// plus a full-page screenshot of the new build per width.
// Usage: node pages-diff.cjs <cdpPort> <route> [<route>...]
const fs = require('fs');
const L = require('./lib.cjs');
const PORT = +process.argv[2]; const ROUTES = process.argv.slice(3);
const PROPS = ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'color', 'backgroundColor', 'backgroundImage', 'borderTopColor', 'borderTopWidth', 'borderRadius', 'paddingTop', 'paddingLeft', 'boxShadow', 'opacity', 'display', 'position'];
const SNAP = `(()=>{const P=${JSON.stringify(PROPS)};const out={};
 for(const [k,root] of [['header',document.querySelector('body header')],['main',document.querySelector('main')],['footer',document.querySelector('body footer')]]){
  if(!root){out[k]=null;continue;} const base=root.getBoundingClientRect().top+scrollY;
  const els=[root,...root.querySelectorAll('*')].filter(e=>!e.closest('svg')||e.tagName==='svg');
  out[k]={height:+root.getBoundingClientRect().height.toFixed(1),els:els.map(e=>{const r=e.getBoundingClientRect();const c=getComputedStyle(e);const o={tag:e.tagName.toLowerCase(),cls:String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).slice(0,70),
   x:+r.left.toFixed(1),y:+(r.top+scrollY-base).toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),text:(e.children.length?'':e.textContent.trim().slice(0,70))};P.forEach(p=>o[p]=c[p]);return o;})};}
 out.fixed=[...document.querySelectorAll('body > *, body > * > *')].filter(e=>getComputedStyle(e).position==='fixed'&&e.getClientRects().length).map(e=>String(e.className).slice(0,60)+' '+JSON.stringify(e.getBoundingClientRect().toJSON()));
 out.overflow=document.documentElement.scrollWidth-innerWidth;return out;})()`;
async function snap(s, url, w, h) {
  await L.open(s, w, h, url, { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }], wait: 2000 });
  await s.ev(`document.documentElement.style.scrollBehavior='auto'`);
  const H = await s.ev('document.documentElement.scrollHeight');
  for (let y = 0; y < H; y += Math.floor(h * 0.6)) { await s.ev(`scrollTo(0,${y})`); await L.delay(50); }
  await s.ev('scrollTo(0,0)'); await L.delay(600);
  return s.ev(SNAP);
}
(async () => {
  const s = await L.launch(PORT); const res = {};
  try {
    for (const route of ROUTES) {
      res[route] = {};
      for (const [w, h] of L.WIDTHS) {
        const n = await snap(s, `${L.NEW}${route}`, w, h);
        await L.shot(s, `page${route.replace(/\//g, '-')}-${w}.png`, { captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: Math.min(await s.ev('document.documentElement.scrollHeight'), 9000), scale: w >= 1024 ? 0.5 : 1 } });
        const b = await snap(s, `${L.BEFORE}${route}`, w, h);
        const diffs = [];
        for (const k of ['header', 'main', 'footer']) {
          if (!b[k] || !n[k]) { diffs.push({ k, issue: 'missing' }); continue; }
          if (Math.abs(n[k].height - b[k].height) > 0.5) diffs.push({ k, issue: 'height', before: b[k].height, new: n[k].height });
          if (n[k].els.length !== b[k].els.length) diffs.push({ k, issue: 'count', before: b[k].els.length, new: n[k].els.length });
          const m = Math.min(n[k].els.length, b[k].els.length);
          for (let i = 0; i < m; i++) {
            const a = b[k].els[i], c = n[k].els[i]; const d = {};
            for (const p of ['tag', 'text', ...PROPS]) if (a[p] !== c[p]) d[p] = [a[p], c[p]];
            for (const p of ['x', 'y', 'w', 'h']) if (Math.abs(a[p] - c[p]) > 0.5) d[p] = [a[p], c[p]];
            if (Object.keys(d).length) diffs.push({ k, i, tag: a.tag, cls: a.cls, d });
          }
        }
        res[route][w] = { overflow: n.overflow, fixedNew: n.fixed, fixedBefore: b.fixed, diffs };
        console.log(route, w, 'overflow', n.overflow, 'diffs', diffs.length);
        diffs.slice(0, 8).forEach(d => console.log('  ', JSON.stringify(d).slice(0, 360)));
      }
    }
  } finally { await s.close(); }
  fs.writeFileSync(`${L.OUT}/pages-diff${ROUTES.join('').replace(/\//g, '-')}.json`, JSON.stringify(res, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
