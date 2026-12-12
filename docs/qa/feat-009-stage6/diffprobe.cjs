// Debug probe (not a TC): where do hero pixels change after the entrance? Bounding box of changed pixels between screenshots.
const { L, decode, mouse, nothingMoves } = require('./h.cjs');
(async () => {
  const s = await L.launch(); const out = {};
  try {
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      await L.reset(s); await s.addInit(L.INSTR); await mouse(s, 2, 2);
      await L.go(s, L.NEW + '/hardware/', { w, h, mobile: w < 1024 }); await L.delay(6000);
      await s.ev("(()=>{for(const e of document.querySelectorAll('body *')){if(e.closest('.hw-hero'))continue;const p=getComputedStyle(e).position;if(p==='fixed'||p==='sticky')e.style.setProperty('visibility','hidden','important')}})()");
      const clip = { x: 0, y: 0, width: w, height: h, scale: 1 };
      const a = decode((await s.send('Page.captureScreenshot', { format: 'png', clip })).data); await L.delay(1000);
      const b = decode((await s.send('Page.captureScreenshot', { format: 'png', clip })).data);
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, n = 0;
      for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) { const i = (y * a.width + x) * 4; if (a.data[i] !== b.data[i] || a.data[i + 1] !== b.data[i + 1] || a.data[i + 2] !== b.data[i + 2]) { n++; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }
      const at = n ? await s.ev(`(()=>{const e=document.elementsFromPoint(${(x0 + x1) / 2},${(y0 + y1) / 2});return e.slice(0,6).map(x=>x.tagName+'.'+(x.getAttribute('class')||'').split(' ')[0])})()`) : null;
      const anims = await s.ev(`document.getAnimations().filter(a=>a.playState==='running').map(a=>(a.animationName||a.transitionProperty)+'@'+(a.effect.target.getAttribute('class')||a.effect.target.tagName).slice(0,40))`);
      out[w] = { n, box: [x0, y0, x1, y1], at, runningDocAnims: anims, focus: await s.ev('document.activeElement.tagName'), raf: await s.ev('__qa.raf') };
      await s.ev("document.querySelectorAll('body *').forEach(e=>e.style.removeProperty('visibility'))");
      out[w].nm = await nothingMoves(s, 'dbg');
      console.log(w, JSON.stringify(out[w]));
    }
  } finally { out.left = await s.close(); L.save('diffprobe.json', out); console.log('left', out.left); }
})();
