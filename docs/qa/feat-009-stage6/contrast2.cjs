// TC-18 follow-up.
// (1) Sheen: seek the H1 sheen to 10..90 % of its active duration. Glyph-core mask = pixels that are exactly the rest H1 colour
//     rgb(18,40,62) in the rest render. At each seek, the lightest core colour vs the background behind the H1 (text hidden) is the worst case.
// (2) Eyebrow: contrast measured on the text node's own line boxes (excludes the decorative dash).
// (3) Lead paragraph during hover idle: 10 frames, 0.5 s apart; low-contrast (<4.5) pixel count, where they are, and whether they sit
//     on glyph pixels (mask from the text-visible frame) or between glyphs.
const { L, TEXT, decode, mouse, hoverPoint, HIDE_CHROME } = require('./h.cjs');
const sels = TEXT.split(', ');
const HIDE_TEXT = `(()=>{const st=document.createElement('style');st.id='qa-t';st.textContent=${JSON.stringify(sels.concat(sels.map(x => x + ' *')).join(', ') + '{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important} main h1{background:none!important}')};document.head.appendChild(st)})()`;
const SHOW_TEXT = `document.getElementById('qa-t')&&document.getElementById('qa-t').remove()`;
(async () => {
  const s = await L.launch(); const out = {};
  try {
    for (const [w, h] of [[1440, 900], [360, 640]]) {
      const r = { sheen: [] };
      await L.reset(s); await mouse(s, 2, 2); await L.go(s, L.NEW + '/hardware/', { w, h, mobile: w < 1024 }); await L.delay(6000);
      await s.ev(HIDE_CHROME); await L.delay(300);
      const h1clip = await s.ev(`(()=>{const r=document.querySelector('main h1').getBoundingClientRect();return {x:r.left,y:r.top,width:r.width,height:r.height,scale:1}})()`);
      const rest = decode((await s.send('Page.captureScreenshot', { format: 'png', clip: h1clip })).data);
      const core = []; for (let i = 0; i < rest.data.length; i += 4) if (rest.data[i] === 18 && rest.data[i + 1] === 40 && rest.data[i + 2] === 62) core.push(i);
      r.corePixels = core.length;
      // eyebrow text-only boxes
      const eb = await s.ev(`(()=>{const e=document.querySelector('.hw-label');const tn=[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim());const rg=document.createRange();const rects=[];for(const n of tn){rg.selectNodeContents(n);rects.push(...[...rg.getClientRects()].map(q=>({x:q.left,y:q.top,w:q.width,h:q.height})))}return {rects,color:getComputedStyle(e).color}})()`);
      await s.ev(HIDE_TEXT); await L.delay(200);
      const bgFull = decode((await s.send('Page.captureScreenshot', { format: 'png' })).data);
      let ebWorst = 99; const fg = L.rgb(eb.color);
      for (const q of eb.rects) for (let y = Math.floor(q.y); y < Math.ceil(q.y + q.h); y++) for (let x = Math.floor(q.x); x < Math.ceil(q.x + q.w); x++) { const i = (y * bgFull.width + x) * 4; ebWorst = Math.min(ebWorst, L.ratio(fg, [bgFull.data[i], bgFull.data[i + 1], bgFull.data[i + 2]])); }
      r.eyebrow = { rects: eb.rects.length, color: eb.color, worst: Math.round(ebWorst * 100) / 100 };
      await s.ev(SHOW_TEXT);
      // sheen sweep on a fresh load
      await L.reset(s); await mouse(s, 2, 2); await L.go(s, L.NEW + '/hardware/', { w, h, mobile: w < 1024 }); await L.delay(200); await s.ev(HIDE_CHROME);
      await s.ev(`(()=>{const a=document.querySelector('main h1').getAnimations().find(x=>x.animationName==='hw3d-sheen');a.pause();window.__sheen=a})()`);
      for (const f of [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]) {
        const pos = await s.ev(`(()=>{const a=__sheen;const t=a.effect.getComputedTiming();a.currentTime=t.delay+t.activeDuration*${f};return getComputedStyle(document.querySelector('main h1')).backgroundPosition})()`);
        await L.delay(120);
        const g = decode((await s.send('Page.captureScreenshot', { format: 'png', clip: h1clip })).data);
        await s.ev(HIDE_TEXT); await L.delay(120);
        const b = decode((await s.send('Page.captureScreenshot', { format: 'png', clip: h1clip })).data);
        await s.ev(SHOW_TEXT);
        let light = null, lightL = -1, worst = 99, changed = 0;
        for (const i of core) { const c = [g.data[i], g.data[i + 1], g.data[i + 2]]; if (c[0] !== 18 || c[1] !== 40 || c[2] !== 62) changed++; const l = L.lum(c); if (l > lightL) { lightL = l; light = c; } const bc = [b.data[i], b.data[i + 1], b.data[i + 2]]; worst = Math.min(worst, L.ratio(c, bc)); }
        r.sheen.push({ f, pos, changedCore: changed, lightest: light, worstCoreVsBg: Math.round(worst * 100) / 100 });
      }
      // lead paragraph during hover idle (1440 only)
      if (w === 1440) {
        await L.reset(s); await mouse(s, 2, 2); await L.go(s, L.NEW + '/hardware/', { w, h }); await L.delay(6000); await s.ev(HIDE_CHROME);
        const ib = await s.ev(`(()=>{const e=document.querySelector('.hw-hero__intro');const r=e.getBoundingClientRect();return {x:r.left,y:r.top,width:r.width,height:r.height,scale:1,color:getComputedStyle(e).color}})()`);
        const clip = { x: ib.x, y: ib.y, width: ib.width, height: ib.height, scale: 1 };
        const textFrame = decode((await s.send('Page.captureScreenshot', { format: 'png', clip })).data);
        await s.ev(HIDE_TEXT); await L.delay(150);
        const bgRest = decode((await s.send('Page.captureScreenshot', { format: 'png', clip })).data);
        // glyph mask: pixels noticeably darker in the text frame than the background
        const glyph = new Uint8Array(textFrame.width * textFrame.height);
        for (let p = 0; p < glyph.length; p++) { const i = p * 4; const d = (bgRest.data[i] + bgRest.data[i + 1] + bgRest.data[i + 2]) - (textFrame.data[i] + textFrame.data[i + 1] + textFrame.data[i + 2]); glyph[p] = d > 60 ? 1 : 0; }
        const [x, y] = await hoverPoint(s); await mouse(s, x, y);
        const fgI = L.rgb(ib.color); r.idleIntro = [];
        for (let k = 0; k < 14; k++) {
          await L.delay(500);
          const b = decode((await s.send('Page.captureScreenshot', { format: 'png', clip })).data);
          let low = 0, lowOnGlyph = 0, worst = 99, worstPx = null; const ys = new Set();
          for (let p = 0; p < glyph.length; p++) { const i = p * 4; const c = [b.data[i], b.data[i + 1], b.data[i + 2]]; const cr = L.ratio(fgI, c); if (cr < 4.5) { low++; if (glyph[p]) lowOnGlyph++; ys.add(Math.floor(p / b.width)); } if (cr < worst) { worst = cr; worstPx = c; } }
          r.idleIntro.push({ t: (k + 1) * 0.5, low, lowOnGlyph, rows: ys.size, worst: Math.round(worst * 100) / 100, worstPx });
        }
        r.introBox = ib; r.glyphPixels = glyph.reduce((a, v) => a + v, 0);
      }
      out[w] = r; console.log(w, JSON.stringify(r));
    }
  } catch (e) { out.error = String(e.stack || e); console.error(e); }
  finally { out.left = await s.close(); L.save('contrast2.json', out); console.log('left', out.left); }
})();
