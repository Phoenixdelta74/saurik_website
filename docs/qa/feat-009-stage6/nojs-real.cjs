// TC-16 / TC-01-02 supplement: real no-JS (Edge launched with --blink-settings=scriptEnabled=false) at all five widths.
// Records scripting media queries, scene visibility, overlap of the (CSS-scaled) scene with the text group, overflow, and stillness.
const { L, TEXT } = require('./h.cjs');
const CHECK = `(()=>{const R=e=>{const r=e.getBoundingClientRect();return {x:r.left,y:r.top,r:r.right,b:r.bottom}};
  const faces=[...document.querySelectorAll('.hw3d-f')].map(e=>e.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0);
  const vis=faces.length?{x:Math.min(...faces.map(r=>r.left)),y:Math.min(...faces.map(r=>r.top)),r:Math.max(...faces.map(r=>r.right)),b:Math.max(...faces.map(r=>r.bottom))}:null;
  const text=[...document.querySelectorAll('${TEXT}')].filter(e=>e.closest('.hw-hero')).map(e=>({k:(e.className||e.tagName)+'',...R(e)})).filter(t=>t.r>t.x);
  const inter=(a,b)=>a.x<b.r-0.5&&b.x<a.r-0.5&&a.y<b.b-0.5&&b.y<a.b-0.5;
  const f=document.querySelector('.hw3d-fade');const c=getComputedStyle(f);
  return {scriptingNone:matchMedia('(scripting: none)').matches,scriptingEnabled:matchMedia('(scripting: enabled)').matches,motion:document.querySelector('.hw-hero').dataset.hwMotion,op:c.opacity,vis:c.visibility,
    sceneVis:vis&&[vis.x,vis.y,vis.r,vis.b].map(Math.round),jumpTop:Math.round(document.querySelector('.hw-jump').getBoundingClientRect().top),hits:vis?text.filter(t=>inter(vis,t)).map(t=>t.k.slice(0,30)):null,sw:document.documentElement.scrollWidth,iw:innerWidth,
    anims:document.getAnimations().filter(a=>a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest('.hw-hero')).length}})()`;
(async () => {
  const s = await L.launch(['--blink-settings=scriptEnabled=false']); const out = { browser: s.browser, runs: {} };
  try {
    for (const [w, h] of [...L.WIDTHS, [1023, 768]]) {
      await s.send('Emulation.setEmulatedMedia', { media: '', features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }, { name: 'forced-colors', value: 'none' }] });
      await L.go(s, L.NEW + '/hardware/', { w, h, mobile: w < 1024 }); await L.delay(1500);
      const a = await s.ev(CHECK);
      const clip = await s.ev(`(()=>{const r=document.querySelector('.hw-hero').getBoundingClientRect();return {x:0,y:r.top+scrollY,width:innerWidth,height:Math.min(r.height,innerHeight-r.top),scale:1}})()`);
      await s.ev(require('./h.cjs').HIDE_CHROME); await L.delay(400); const sh = []; for (let i = 0; i < 3; i++) { sh.push((await s.send('Page.captureScreenshot', { format: 'png', clip })).data); await L.delay(1000); }
      a.still = sh[0] === sh[1] && sh[1] === sh[2]; { const { decode } = require('./h.cjs'); const md = (p, q) => { if (p === q) return 0; const A = decode(p), B = decode(q); let m = 0, n = 0; for (let i = 0; i < A.data.length; i++) { const d = Math.abs(A.data[i] - B.data[i]); if (d) n++; if (d > m) m = d; } return m + '/' + n; }; a.maxDiff = [md(sh[0], sh[1]), md(sh[1], sh[2])]; }
      const hasJsRan = await s.ev(`!!document.querySelector('.hw3d-traces')`);
      a.linesPresent = hasJsRan;
      if (w === 1024 || w === 768) await L.shot(s, `nojs-real-${w}.png`, { clip });
      out.runs[w] = a; console.log(w, JSON.stringify(a));
    }
  } catch (e) { out.error = String(e.stack || e); console.error(e); }
  finally { out.left = await s.close(); L.save('nojs-real.json', out); console.log('left', out.left); }
})();
