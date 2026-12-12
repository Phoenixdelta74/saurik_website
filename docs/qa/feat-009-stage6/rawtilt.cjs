// Probe: raw computed transforms of tilt/idle during hover, plus tilt custom properties.
const { L, mouse } = require('./h.cjs');
(async () => {
  const s = await L.launch(); const out = {};
  try {
    await L.reset(s); await s.addInit(L.INSTR); await mouse(s, 2, 2);
    await L.go(s, L.NEW + '/hardware/', { w: 1440, h: 900 }); await L.delay(6000);
    const st = await s.ev(`(()=>{const r=document.querySelector('.hw3d-stage').getBoundingClientRect();return [r.left+2,r.top+2]})()`);
    await mouse(s, st[0], st[1]); await L.delay(1500);
    out.raw = await s.ev(`['.hw3d-scene','.hw3d-scaler','.hw3d-tilt','.hw3d-idle','.hw3d-world'].map(q=>{const e=document.querySelector(q);const c=getComputedStyle(e);return q+' T='+c.transform+' style='+e.getAttribute('style')+' tx='+c.getPropertyValue('--hw3d-tx')+' ty='+c.getPropertyValue('--hw3d-ty')})`);
  } finally { out.left = await s.close(); console.log(JSON.stringify(out, null, 1)); }
})();
