// FEAT-007 Stage 5 (T-12): sampled contrast on the BUILT `/` (design.md section 7 and section 5 note).
// Method (as FEAT-006 Stage 5): text made transparent (layout kept), floating controls and nudge hidden, viewport
// screenshot at 1x, every pixel in each text box compared with the computed text colour -> conservative minimum.
// Hero intent/display lines: 5 frames ~7 s apart with motion allowed (moving living background). S-6: one frame per width.
// Usage: node contrast.cjs <cdpPort>
const fs = require('fs');
const { PNG } = require('pngjs');
const L = require('./lib.cjs');
const PORT = +process.argv[2];
const HERO = ['.hero-title__hw', '.hero-title__sw', '.hero-title__display'];
const S6 = ['#start-enquiry .lower-label', '#start-enquiry h2', '#start-enquiry .lower-intro'];
const HIDE = sels => `(()=>{const st=document.createElement('style');st.id='hide-text';st.textContent='${sels.map(x => `${x},${x} *`).join(',')}{color:transparent!important} #start-enquiry .lower-label::before{visibility:hidden} .pv-fab,.pv-nudge,.living-bg-toggle{visibility:hidden!important}';document.head.appendChild(st)})()`;
const BOXES = sels => `${JSON.stringify(sels)}.map(sel=>{const e=document.querySelector(sel);const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect();return {sel,x:b.x,y:b.y,w:b.width,h:b.height,color:getComputedStyle(e).color}})`;
function sample(png, b) {
  const fg = L.rgb(b.color); let min = Infinity, at = null;
  for (let y = Math.max(0, Math.floor(b.y)); y < Math.min(png.height, Math.ceil(b.y + b.h)); y++) for (let x = Math.max(0, Math.floor(b.x)); x < Math.min(png.width, Math.ceil(b.x + b.w)); x++) {
    const k = (y * png.width + x) * 4; const bg = [png.data[k], png.data[k + 1], png.data[k + 2]]; const r = L.ratio(fg, bg); if (r < min) { min = r; at = bg; }
  }
  return { min: +min.toFixed(2), at };
}
(async () => {
  const s = await L.launch(PORT); const rows = [];
  try {
    for (const [w, h] of L.WIDTHS) {
      await L.open(s, w, h, `${L.NEW}/`, { wait: 1500 });
      const boxes = await s.ev(BOXES(HERO));
      await s.ev(HIDE(HERO));
      const worst = {};
      for (let f = 0; f < 5; f++) {
        await L.delay(f ? 7000 : 300);
        const png = PNG.sync.read(Buffer.from((await s.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
        for (const b of boxes) { const r = sample(png, b); if (!worst[b.sel] || r.min < worst[b.sel].min) worst[b.sel] = { ...r, fg: b.color }; }
      }
      for (const b of boxes) { const row = { width: w, sel: b.sel, ...worst[b.sel], frames: 5 }; rows.push(row); console.log(JSON.stringify(row)); }
      await s.ev(`document.getElementById('hide-text').remove()`);
      await s.ev(`document.documentElement.style.scrollBehavior='auto';(()=>{const e=document.getElementById('start-enquiry');scrollTo(0,e.getBoundingClientRect().top+scrollY-Math.max(0,(innerHeight-e.getBoundingClientRect().height)/2))})()`);
      await L.delay(1000);
      await L.shot(s, `s6-viewport-${w}.png`);
      const b6 = await s.ev(BOXES(S6));
      const cta = await s.ev(`(()=>{const e=document.querySelector('#start-enquiry .lower-cta');const c=getComputedStyle(e);return {color:c.color,bg:c.backgroundColor}})()`);
      await s.ev(HIDE(S6)); await L.delay(250);
      const png = PNG.sync.read(Buffer.from((await s.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
      for (const b of b6) { const row = { width: w, sel: b.sel, fg: b.color, ...sample(png, b) }; rows.push(row); console.log(JSON.stringify(row)); }
      const r = { width: w, sel: '.lower-cta text on its fill', fg: cta.color, bg: cta.bg, min: +L.ratio(L.rgb(cta.color), L.rgb(cta.bg)).toFixed(2) }; rows.push(r); console.log(JSON.stringify(r));
    }
  } finally { await s.close(); }
  fs.writeFileSync(`${L.OUT}/contrast.json`, JSON.stringify(rows, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
