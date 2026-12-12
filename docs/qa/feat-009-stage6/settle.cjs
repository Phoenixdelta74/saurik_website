// TC-06 / TC-07 follow-up: (1) the pulse-wrap transitions near 5 s: timing and visible pixel change;
// (2) the H1 at rest vs JS-off at 1440: where and what colour the differing pixels are.
const { L, decode, mouse } = require('./h.cjs');
const fs = require('fs'); const path = require('path');
(async () => {
  const s = await L.launch(); const out = {};
  try {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      await L.reset(s); await s.addInit(L.INSTR); await mouse(s, 2, 2);
      await L.go(s, L.NEW + '/hardware/', { w, h, mobile: w < 1024 }); await L.delay(300);
      await s.ev(require('./h.cjs').HIDE_CHROME); const fin = (await s.ev(L.HERO_ANIMS)).filter(a => a.iters === 1 && a.start !== null); const es = Math.min(...fin.map(a => a.start));
      // poll every 50 ms from 4.3 s to 6.5 s after entrance start for transitions
      const tr = []; const shots = {}; const pin = [];
      while (true) {
        const now = await s.ev('performance.now()'); const rel = now - es; if (rel > 6500) break;
        if (rel > 4300) {
          const t = await s.ev(`document.getAnimations().filter(a=>a instanceof CSSTransition&&a.effect.target.closest('.hw-hero')).map(a=>{const c=a.effect.getComputedTiming();return {p:a.transitionProperty,tgt:a.effect.target.getAttribute('class'),start:Math.round(a.startTime),dur:c.duration,delay:c.delay,end:Math.round(a.startTime+c.endTime),state:a.playState}})`);
          if (t.length) tr.push(...t); if (t.length) pin.push(await s.ev("[...document.querySelectorAll('.hw3d-pulse')].map(p=>getComputedStyle(p).opacity+'/'+getComputedStyle(p.parentNode).opacity).join(' ')"));
          for (const mark of [4900, 5000, 5300, 6000]) if (rel >= mark && !shots[mark]) { const clip = await s.ev(`(()=>{const r=document.querySelector('.hw-hero').getBoundingClientRect();return {x:0,y:r.top+scrollY,width:innerWidth,height:Math.min(r.height,innerHeight-r.top),scale:1}})()`); shots[mark] = (await s.send('Page.captureScreenshot', { format: 'png', clip })).data; }
        }
        await L.delay(40);
      }
      const uniq = Object.values(Object.fromEntries(tr.map(t => [t.tgt + t.p + t.start, t])));
      const same = (a, b) => a === b;
      const attrT = await s.ev(`document.querySelector('.hw-hero').hasAttribute('data-hw-entered')`);
      const pw = await s.ev(`[...document.querySelectorAll('.hw3d-pulse')].map(p=>getComputedStyle(p).opacity+'/'+getComputedStyle(p.parentNode).opacity)`);
      out[w] = { es: Math.round(es), transitions: uniq.map(t => ({ ...t, startRel: t.start - Math.round(es), endRel: t.end - Math.round(es) })), shots4900_5000: same(shots[4900], shots[5000]), shots5000_5300: same(shots[5000], shots[5300]), shots5300_6000: same(shots[5300], shots[6000]), attrT, pw, pin: [...new Set(pin)] };
      console.log(w, JSON.stringify(out[w]));
    }
    // H1 diff at 1440
    const clipOf = `(()=>{const r=document.querySelector('main h1').getBoundingClientRect();return {x:r.left,y:r.top+scrollY,width:r.width,height:r.height,scale:1}})()`;
    await L.reset(s); await mouse(s, 2, 2); await L.go(s, L.NEW + '/hardware/', { w: 1440, h: 900 }); await L.delay(6500);
    const on = (await s.send('Page.captureScreenshot', { format: 'png', clip: await s.ev(clipOf) })).data;
    await L.reset(s); await s.send('Emulation.setScriptExecutionDisabled', { value: true }); await L.go(s, L.NEW + '/hardware/', { w: 1440, h: 900 }); await L.delay(1500);
    const off = (await s.send('Page.captureScreenshot', { format: 'png', clip: await s.ev(clipOf) })).data;
    await s.send('Emulation.setScriptExecutionDisabled', { value: false });
    fs.writeFileSync(path.join(__dirname, 'h1-1440-rest.png'), Buffer.from(on, 'base64')); fs.writeFileSync(path.join(__dirname, 'h1-1440-nojs.png'), Buffer.from(off, 'base64'));
    const A = decode(on), B = decode(off); let n = 0, blueish = 0, maxD = 0; const xs = []; const cols = {};
    for (let y = 0; y < A.height; y++) for (let x = 0; x < A.width; x++) { const i = (y * A.width + x) * 4; const d = Math.max(Math.abs(A.data[i] - B.data[i]), Math.abs(A.data[i + 1] - B.data[i + 1]), Math.abs(A.data[i + 2] - B.data[i + 2])); if (d > 2) { n++; maxD = Math.max(maxD, d); xs.push(x); const r = A.data[i], g = A.data[i + 1], b = A.data[i + 2]; // navy 18,40,62 blended with bg: hue check: g-r and b-r ratios
          if ((g - r) > 1.6 * (b - r) * 0.9 && g > 70 || (b - r) > 2.2 * (g - r) && b > 120) blueish++; } }
    // fully-covered glyph pixels in the rest image: colour histogram of darkest pixels
    const dark = []; for (let i = 0; i < A.data.length; i += 4) if (A.data[i] + A.data[i + 1] + A.data[i + 2] < 160) dark.push(A.data[i] + ',' + A.data[i + 1] + ',' + A.data[i + 2]);
    const hist = {}; dark.forEach(c => hist[c] = (hist[c] || 0) + 1); const top = Object.entries(hist).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const darkOff = []; for (let i = 0; i < B.data.length; i += 4) if (B.data[i] + B.data[i + 1] + B.data[i + 2] < 160) darkOff.push(B.data[i] + ',' + B.data[i + 1] + ',' + B.data[i + 2]);
    const hist2 = {}; darkOff.forEach(c => hist2[c] = (hist2[c] || 0) + 1); const top2 = Object.entries(hist2).sort((a, b) => b[1] - a[1]).slice(0, 6);
    out.h1diff = { n, maxD, blueishCandidates: blueish, xmin: Math.min(...xs), xmax: Math.max(...xs), width: A.width, topRest: top, topNoJs: top2 };
    console.log('h1', JSON.stringify(out.h1diff));
  } catch (e) { out.error = String(e.stack || e); console.error(e); }
  finally { out.left = await s.close(); L.save('settle.json', out); console.log('left', out.left); }
})();
