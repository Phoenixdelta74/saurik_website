// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// Shared contrast sampler for TC-03 (four animation phases) and TC-05 step 4 (reduced-motion static frame).
// Method: hide hero text (color: transparent) so the screenshot shows only the composited backdrop, then for
// each text line box find the backdrop pixel giving the WORST contrast against the element's computed colour.
// Focus outlines: computed outline colour vs the backdrop in the offset gap and in a 2 px ring just outside
// the outline (corner zones excluded to avoid anti-aliased curves). DPR 1 so CSS px == image px.
const { PNG } = require('pngjs');
const L = require('./lib.cjs');

const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

const TEXT_SEL = [
  ['h1', '.hero h1'], ['intro p', '.hero .intro > p'], ['action hardware label', '.hero .action.hardware'], ['action software label', '.hero .action.software'],
  ['card hw label', '.division-card--hardware .division-card__label'], ['card hw line', '.division-card--hardware .division-card__line'],
  ['card sw label', '.division-card--software .division-card__label'], ['card sw line', '.division-card--software .division-card__line'],
  ['strip 1', '.hero-strip li:nth-child(1)'], ['strip 2', '.hero-strip li:nth-child(2)'], ['strip 3', '.hero-strip li:nth-child(3)'],
  ['pause control label', '.living-bg-toggle'],
];
const FOCUS_SEL = [['action hardware', '.hero .action.hardware'], ['action software', '.hero .action.software'], ['card hardware', '.division-card--hardware'], ['card software', '.division-card--software'], ['pause control', '.living-bg-toggle']];

// In-page: text line boxes (Range over own text nodes, excluding svg), colour, size, weight.
const MEASURE = (sels) => `(()=>{const out=[];for(const [name,sel] of ${JSON.stringify(sels)}){const el=document.querySelector(sel);if(!el){out.push({name,missing:true});continue}
  const cs=getComputedStyle(el);if(cs.display==='none'){out.push({name,hidden:true});continue}
  const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.textContent.trim()&&!n.parentElement.closest('svg')?1:2});const rects=[];let n;
  while((n=w.nextNode())){const r=document.createRange();r.selectNodeContents(n);for(const q of r.getClientRects())rects.push({x:q.x,y:q.y+scrollY,w:q.width,h:q.height})}
  const c=cs.color.match(/[\\d.]+/g).map(Number);const fs=parseFloat(cs.fontSize),fw=parseInt(cs.fontWeight);
  out.push({name,sel,color:c.slice(0,3),alpha:c[3]??1,fontSize:fs,fontWeight:fw,large:fs>=24||(fs>=18.66&&fw>=700),rects})}return out})()`;

const HIDE_TEXT = `(()=>{let s=document.getElementById('qa-hide');if(!s){s=document.createElement('style');s.id='qa-hide';document.head.append(s)}
  s.textContent='.hero-stage, .hero-stage *{color:transparent !important;text-shadow:none !important;-webkit-text-fill-color:transparent !important;caret-color:transparent !important}';})()`;
const SHOW_TEXT = `document.getElementById('qa-hide')?.remove()`;
const HIDE_FIXED = `(()=>{let s=document.getElementById('qa-fixed');if(!s){s=document.createElement('style');s.id='qa-fixed';document.head.append(s)}
  const els=[...document.querySelectorAll('body *')].filter(e=>['fixed','sticky'].includes(getComputedStyle(e).position));els.forEach(e=>e.setAttribute('data-qa-fixed',''));
  s.textContent='[data-qa-fixed]{visibility:hidden !important}';return els.length})()`;
const SHOW_FIXED = `document.getElementById('qa-fixed')?.remove()`;
const setPhase = (p) => `(()=>{const l=document.querySelector('.living-bg');const a=l?l.getAnimations({subtree:true}):[];a.forEach(x=>{x.pause();x.currentTime=x.effect.getTiming().duration*${p}});return a.map(x=>({name:x.animationName,t:x.currentTime,play:x.playState}))})()`;

function decode(buf) { return PNG.sync.read(buf); }
function px(png, x, y) { const k = (y * png.width + x) * 4; return [png.data[k], png.data[k + 1], png.data[k + 2]]; }

// Worst-case text ratio within the line boxes (in viewport coords for the given scrollY).
function worstText(png, item, sy) {
  let min = Infinity, at = null;
  for (const r of item.rects) {
    const y0 = Math.max(0, Math.floor(r.y - sy)), y1 = Math.min(png.height, Math.ceil(r.y - sy + r.h));
    const x0 = Math.max(0, Math.floor(r.x)), x1 = Math.min(png.width, Math.ceil(r.x + r.w));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const bg = px(png, x, y); const q = ratio(item.color, bg); if (q < min) { min = q; at = { x, y, bg }; } }
  }
  return { min, at };
}

function ringPixels(rect, d0, d1, corner, png) {
  // pixels at distance d in [d0,d1] outside the rect edges, excluding corner zones of size `corner`.
  const pts = [];
  const { x, y, w, h } = rect;
  for (let d = d0; d <= d1; d++) {
    for (let xx = Math.ceil(x + corner); xx < Math.floor(x + w - corner); xx++) { pts.push([xx, Math.floor(y - d)]); pts.push([xx, Math.ceil(y + h - 1 + d)]); }
    for (let yy = Math.ceil(y + corner); yy < Math.floor(y + h - corner); yy++) { pts.push([Math.floor(x - d), yy]); pts.push([Math.ceil(x + w - 1 + d), yy]); }
  }
  return pts.filter(([a, b]) => a >= 0 && b >= 0 && a < png.width && b < png.height);
}

// One "frame": capture backdrop with text hidden for every element (scrolling as needed), plus focus checks.
async function sampleFrame(c, { w, h, phase, shotName }) {
  const items = await c.ev(MEASURE(TEXT_SEL));
  const out = { phase, text: [], focus: [], scrolls: [] };
  // group elements by the scroll position needed (0 if fully in view at top)
  const need = (r) => (r.y + r.h <= h ? 0 : Math.max(0, Math.round(r.y + r.h / 2 - h / 2)));
  const groups = new Map();
  for (const it of items) {
    if (it.missing || it.hidden) { out.text.push({ name: it.name, missing: !!it.missing, hidden: !!it.hidden }); continue; }
    const top = Math.min(...it.rects.map((r) => r.y)), bot = Math.max(...it.rects.map((r) => r.y + r.h));
    const sy = bot <= h ? 0 : Math.max(0, Math.round((top + bot) / 2 - h / 2));
    if (!groups.has(sy)) groups.set(sy, []); groups.get(sy).push(it);
  }
  await c.ev(HIDE_TEXT);
  for (const [sy, list] of [...groups.entries()].sort((a, b) => a[0] - b[0])) {
    await c.ev(`scrollTo({top:${sy},behavior:'instant'})`);
    let hidden = 0; if (sy > 0) hidden = await c.ev(HIDE_FIXED);
    if (phase !== null) await c.ev(setPhase(phase));
    await L.sleep(250);
    const actualY = await c.ev('scrollY');
    const buf = await L.shot(c, sy === 0 && shotName ? shotName : null);
    const png = decode(buf);
    out.scrolls.push({ requested: sy, actual: actualY, hiddenFixed: hidden });
    for (const it of list) {
      const { min, at } = worstText(png, it, actualY);
      const need45 = it.large ? 3 : 4.5;
      out.text.push({ name: it.name, scrollY: actualY, color: it.color, fontSize: it.fontSize, fontWeight: it.fontWeight, large: it.large, threshold: need45, worst: +min.toFixed(2), at, pass: min >= need45 });
    }
    if (sy > 0) await c.ev(SHOW_FIXED);
  }
  await c.ev(SHOW_TEXT); // focus checks run with text visible (outline may use currentColor)
  // focus outline contrast against the backdrop adjacent to the outline
  for (const [name, sel] of FOCUS_SEL) {
    const g = await c.ev(`(()=>{const el=document.querySelector('${sel}');if(!el||getComputedStyle(el).display==='none')return null;const r=el.getBoundingClientRect();return {y:r.y+scrollY,h:r.height}})()`);
    if (!g) { out.focus.push({ name, hidden: true }); continue; }
    const sy = g.y + g.h + 20 <= h && g.y - 20 >= 0 ? 0 : Math.max(0, Math.round(g.y + g.h / 2 - h / 2));
    await c.ev(`scrollTo({top:${sy},behavior:'instant'})`);
    if (sy > 0) await c.ev(HIDE_FIXED);
    if (phase !== null) await c.ev(setPhase(phase));
    // keyboard modality: dispatch a harmless Shift key, then focus without scrolling
    await c.cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Shift', code: 'ShiftLeft', windowsVirtualKeyCode: 16 });
    await c.cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Shift', code: 'ShiftLeft', windowsVirtualKeyCode: 16 });
    const f = await c.ev(`(()=>{const el=document.querySelector('${sel}');el.focus({preventScroll:true});const cs=getComputedStyle(el);const r=el.getBoundingClientRect();
      return {focusVisible:el.matches(':focus-visible'),active:document.activeElement===el,outlineStyle:cs.outlineStyle,outlineColor:cs.outlineColor.match(/[\\d.]+/g).map(Number).slice(0,3),outlineWidth:parseFloat(cs.outlineWidth),outlineOffset:parseFloat(cs.outlineOffset),radius:parseFloat(cs.borderTopLeftRadius)||0,boxShadow:cs.boxShadow,rect:{x:r.x,y:r.y,w:r.width,h:r.height},scrollY}})()`);
    await L.sleep(150);
    const focusedPng = decode(await L.shot(c, null));
    await c.ev('document.activeElement.blur()');
    await L.sleep(150);
    const backPng = decode(await L.shot(c, null));
    if (sy > 0) await c.ev(SHOW_FIXED);
    const ow = f.outlineWidth, off = f.outlineOffset, corner = Math.min(f.radius, f.rect.w / 2, f.rect.h / 2) + off + ow + 2;
    // confirm outline drawn: midpoint of top band in focused render vs computed colour
    const bandY = Math.round(f.rect.y - off - ow / 2), bandX = Math.round(f.rect.x + f.rect.w / 2);
    const drawn = bandY >= 0 ? px(focusedPng, bandX, bandY) : null;
    const drawnMatch = drawn ? drawn.every((v, i) => Math.abs(v - f.outlineColor[i]) <= 12) : null;
    const outside = ringPixels(f.rect, off + ow + 1, off + ow + 2, corner, backPng);
    const gap = off >= 2 ? ringPixels(f.rect, 1, off - 1, corner, backPng) : [];
    let min = Infinity, at = null;
    for (const [x, y] of [...outside, ...gap]) { const bg = px(backPng, x, y); const q = ratio(f.outlineColor, bg); if (q < min) { min = q; at = { x, y, bg }; } }
    out.focus.push({ name, ...f, drawnPixel: drawn, drawnMatch, samples: outside.length + gap.length, worst: Number.isFinite(min) ? +min.toFixed(2) : null, at, pass: outside.length + gap.length > 0 && f.focusVisible && f.outlineStyle !== 'none' && ow >= 2 && min >= 3 });
  }
  await c.ev(`scrollTo({top:0,behavior:'instant'})`);
  return out;
}

module.exports = { sampleFrame, ratio, setPhase, HIDE_TEXT, SHOW_TEXT };
