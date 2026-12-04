// FEAT-007 Stage 5 (T-12): element-by-element comparison of the built `/` against the FEAT-006 Gate B reference
// (`/homepage-preview` in the preserved pre-V1 flag-on build) for the hero remainder, the "Why" story section and S-1..S-6.
// Geometry is relative to each section's top (hero: relative to the h1 bottom), so the intent line's growth is factored out.
// Reduced motion is emulated in both so the data-rise reveal transforms are not mid-flight.
// Usage: node lower-diff.cjs <cdpPort> [--fb]
const fs = require('fs');
const L = require('./lib.cjs');
const PORT = +process.argv[2]; const FB = process.argv.includes('--fb'); const TAG = FB ? 'blocked' : 'inter';
const PROPS = ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'color', 'backgroundColor', 'backgroundImage', 'borderTopColor', 'borderTopWidth', 'borderRadius', 'paddingTop', 'paddingLeft', 'boxShadow', 'textTransform', 'opacity', 'transform'];
const SNAP = `(()=>{
 const P=${JSON.stringify(PROPS)}; const out={};
 const h1=document.querySelector('main h1'); const hb=h1.getBoundingClientRect().bottom+scrollY;
 const groups=[['hero-rest',[...document.querySelectorAll('.hero .intro > :not(h1), .hero .intro > :not(h1) *')],hb],
  ['division-panel',[...document.querySelectorAll('.division-panel, .division-panel *')],null],
  ['story',[...document.querySelectorAll('section.story, section.story *')],null]];
 document.querySelectorAll('[data-homepage-lower] > section, [data-homepage-lower] > *').forEach((sec,i)=>{const k=sec.getAttribute('data-lower-section')||sec.id||('lower-'+i);groups.push([k,[sec,...sec.querySelectorAll('*')],null]);});
 for(const [k,els,base0] of groups){ if(!els.length)continue; const base=base0??(els[0].getBoundingClientRect().top+scrollY);
  out[k]={height:+els[0].getBoundingClientRect().height.toFixed(1),els:els.filter(e=>!e.closest('svg')||e.tagName==='svg').map(e=>{const r=e.getBoundingClientRect();const c=getComputedStyle(e);const o={tag:e.tagName.toLowerCase(),cls:String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).slice(0,60),
   x:+r.left.toFixed(1),y:+(r.top+scrollY-base).toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),text:(e.children.length?'':e.textContent.trim().slice(0,40))};P.forEach(p=>o[p]=c[p]);return o;})};}
 out.media={video:document.querySelectorAll('video').length,picture:document.querySelectorAll('[data-homepage-lower] picture').length,img:document.querySelectorAll('[data-homepage-lower] img, .lower-closing img').length,closingMedia:document.querySelectorAll('.closing-media').length,toggle:document.querySelectorAll('.closing-video-toggle, [data-closing-video-toggle], .lower-closing button').length};
 const band=document.querySelector('.lower-closing'); if(band){const c=getComputedStyle(band);out.s6={box:band.getBoundingClientRect().toJSON(),bg:c.backgroundImage,bgc:c.backgroundColor,children:[...band.querySelectorAll('*')].length,cta:document.querySelector('.lower-cta').getBoundingClientRect().toJSON()}}
 out.overflow=document.documentElement.scrollWidth-innerWidth; out.docH=document.documentElement.scrollHeight;
 return out;})()`;
async function snap(s, url, w, h) {
  await L.open(s, w, h, url, { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }], wait: 1800 });
  await s.ev(`document.documentElement.style.scrollBehavior='auto'`);
  const H = await s.ev('document.documentElement.scrollHeight');
  for (let y = 0; y < H; y += Math.floor(h * 0.6)) { await s.ev(`scrollTo(0,${y})`); await L.delay(60); }
  await s.ev('scrollTo(0,0)'); await L.delay(500);
  return s.ev(SNAP);
}
(async () => {
  const s = await L.launch(PORT); const res = { mode: TAG, widths: {} };
  try {
    if (FB) await s.send('Network.setBlockedURLs', { urls: ['*InterVariable*', '*.woff2'] });
    for (const [w, h] of L.WIDTHS) {
      const n = await snap(s, `${L.NEW}/`, w, h); const r = await snap(s, `${L.REF}/homepage-preview`, w, h);
      const diffs = [];
      for (const k of Object.keys(r)) {
        if (!r[k] || !r[k].els) continue;
        if (!n[k]) { diffs.push({ group: k, issue: 'missing in new' }); continue; }
        if (Math.abs(n[k].height - r[k].height) > 0.5) diffs.push({ group: k, issue: 'height', ref: r[k].height, new: n[k].height });
        if (n[k].els.length !== r[k].els.length) diffs.push({ group: k, issue: 'element count', ref: r[k].els.length, new: n[k].els.length });
        const m = Math.min(n[k].els.length, r[k].els.length);
        for (let i = 0; i < m; i++) {
          const a = r[k].els[i], b = n[k].els[i]; const d = {};
          for (const p of ['tag', 'text', ...PROPS]) if (a[p] !== b[p]) d[p] = [a[p], b[p]];
          for (const p of ['x', 'y', 'w', 'h']) if (Math.abs(a[p] - b[p]) > 0.5) d[p] = [a[p], b[p]];
          if (Object.keys(d).length) diffs.push({ group: k, i, tag: a.tag, cls: a.cls, d });
        }
      }
      res.widths[w] = { overflow: n.overflow, media: n.media, s6New: n.s6, s6Ref: r.s6, heights: Object.fromEntries(Object.keys(r).filter(k => r[k] && r[k].els).map(k => [k, [r[k].height, n[k] ? n[k].height : null]])), diffs };
      console.log(w, 'overflow', n.overflow, 'media', JSON.stringify(n.media), 'refMedia', JSON.stringify(r.media), 'diffs', diffs.length);
      diffs.slice(0, 12).forEach(d => console.log('  ', JSON.stringify(d).slice(0, 400)));
    }
  } finally { await s.close(); }
  fs.writeFileSync(`${L.OUT}/lower-diff-${TAG}.json`, JSON.stringify(res, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
