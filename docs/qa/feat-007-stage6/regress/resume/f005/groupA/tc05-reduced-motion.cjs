// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-05: prefers-reduced-motion: reduce emulated BEFORE navigation, fresh state, all five widths.
// 1) layer.getAnimations({subtree:true}).length every 500 ms for 10 s; 2) screenshots at 0 s and 10 s, pixel diff of the
// layer area (excluding the nudge region); 3) pause control presence / display / tab stop; 4) TC-03 contrast on the static frame.
// Usage: node docs/qa/feat-005-stage6/groupA/tc05-reduced-motion.cjs
const { PNG } = require('pngjs');
const L = require('./lib.cjs');
const { sampleFrame } = require('./contrast.cjs');

(async () => {
  const results = []; let port = 9631;
  for (const [w, h] of L.WIDTHS) {
    const b = await L.launch(port++);
    try {
      const c = await L.connect(b.port);
      const reset = await L.reset(c, { w, h, features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      await L.nav(c, L.URL, 300);
      const mq = await c.ev(`matchMedia('(prefers-reduced-motion: reduce)').matches`);
      const samples = []; const t0 = Date.now(); let shot0 = null, shot10 = null;
      while (Date.now() - t0 <= 10000) {
        const s = await c.ev(`(()=>{const l=document.querySelector('.living-bg');return {n:l?l.getAnimations({subtree:true}).length:null,all:document.getAnimations().filter(a=>a.effect?.target?.closest?.('.living-bg')).length,dataState:l?.dataset.state??null}})()`);
        samples.push({ t: Date.now() - t0, ...s });
        if (!shot0) shot0 = await L.shot(c, `tc05-${w}-0s.png`);
        await L.sleep(500 - ((Date.now() - t0) % 500));
      }
      shot10 = await L.shot(c, `tc05-${w}-10s.png`);
      const geo = await c.ev(`(()=>{const l=document.querySelector('.living-bg');const r=l.getBoundingClientRect();const cs=getComputedStyle(l);
        const fields=[...l.querySelectorAll('.living-bg__field')].map(f=>{const s=getComputedStyle(f);return {display:s.display,bg:s.backgroundImage.slice(0,40),transform:s.transform}});
        const n=document.querySelector('.pv-nudge');const nr=n?n.getBoundingClientRect():null;
        const t=document.querySelector('.living-bg-toggle');const ts=t?getComputedStyle(t):null;
        return {layer:{x:r.x,y:r.y,w:r.width,h:r.height,display:cs.display,visibility:cs.visibility},fields,
          nudge:nr&&nr.width?{x:nr.x,y:nr.y,w:nr.width,h:nr.height}:null,
          toggle:t?{present:true,display:ts.display,visibility:ts.visibility,tabIndex:t.tabIndex,focusable:(()=>{t.focus({preventScroll:true});const f=document.activeElement===t;t.blur();return f})()}:{present:false}}})()`);
      // tab-stop check: Tab through the whole page and see whether the toggle is ever focused
      await c.ev(`document.body.focus();scrollTo({top:0,behavior:'instant'})`);
      let toggleReached = false; const seen = [];
      for (let i = 0; i < 40; i++) {
        await c.cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
        await c.cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
        const a = await c.ev(`(()=>{const e=document.activeElement;return {cls:(e.className&&e.className.baseVal===undefined?e.className:e.tagName)+'',text:(e.textContent||'').trim().slice(0,30),inHero:!!e.closest('.hero-stage')}})()`);
        seen.push(a); if (a.cls.includes('living-bg-toggle')) toggleReached = true;
        if (i > 4 && !a.inHero && seen.filter((x) => x.inHero).length >= 4 && seen.slice(-3).every((x) => !x.inHero)) break;
      }
      await c.ev(`document.activeElement.blur();scrollTo({top:0,behavior:'instant'})`); await L.sleep(300);
      // pixel diff of the layer area between 0 s and 10 s (excluding the nudge rect, if any)
      const p0 = PNG.sync.read(shot0), p1 = PNG.sync.read(shot10); let diff = 0, total = 0;
      const L0 = geo.layer; const nz = geo.nudge;
      for (let y = Math.max(0, Math.floor(L0.y)); y < Math.min(h, L0.y + L0.h); y++) for (let x = Math.max(0, Math.floor(L0.x)); x < Math.min(w, L0.x + L0.w); x++) {
        if (nz && x >= nz.x - 2 && x <= nz.x + nz.w + 2 && y >= nz.y - 2 && y <= nz.y + nz.h + 2) continue;
        total++; const k = (y * w + x) * 4; if (p0.data[k] !== p1.data[k] || p0.data[k + 1] !== p1.data[k + 1] || p0.data[k + 2] !== p1.data[k + 2]) diff++;
      }
      const contrast = await sampleFrame(c, { w, h, phase: null, shotName: `tc05-${w}-backdrop.png` });
      const r = {
        width: w, height: h, browser: b.version, reset, reducedMotionMatches: mq, samples, geo, toggleReached, tabSequence: seen,
        diff: { changedPixels: diff, comparedPixels: total }, contrast,
      };
      r.checks = {
        zeroAnimationsAlways: samples.every((s) => s.n === 0 && s.all === 0), samplesCount: samples.length,
        identical: diff === 0, layerPresentWithFields: L0.display !== 'none' && geo.fields.length >= 2 && geo.fields.every((f) => f.display !== 'none' && f.bg.includes('gradient')),
        toggleAbsentOrHidden: !geo.toggle.present || geo.toggle.display === 'none', noTabStop: !toggleReached && !geo.toggle.focusable,
        textContrast: contrast.text.every((t) => t.pass !== false), focusContrast: contrast.focus.every((t) => t.pass !== false),
      };
      r.pass = Object.entries(r.checks).every(([k, v]) => k === 'samplesCount' || v === true);
      results.push(r);
      console.log(w, JSON.stringify(r.checks), 'diff', diff, '/', total, 'minText', Math.min(...contrast.text.filter((t) => t.worst).map((t) => t.worst)), 'focus', contrast.focus.map((f) => f.name + ':' + (f.hidden ? 'hidden' : f.worst)).join(' '));
    } finally { await b.close(); }
  }
  L.write('tc05-results.json', { origin: L.ORIGIN, date: new Date().toISOString(), results });
})().catch((e) => { console.error(e); process.exitCode = 1; });
