// TC-06/TC-13 follow-up: after 6 s at 1440, is the stage still changing? Pointer parked on the page (2,2) vs never moved.
const { L, mouse, nothingMoves, mat } = require('./h.cjs');
(async () => {
  const s = await L.launch(); const out = {};
  try {
    for (const park of ['page-2-2', 'none']) {
      await L.reset(s); await s.addInit(L.INSTR);
      if (park !== 'none') await mouse(s, 2, 2);
      await L.go(s, L.NEW + '/hardware/', { w: 1440, h: 900 }); await L.delay(6000);
      const t = []; const r0 = await s.ev('__qa.raf');
      for (let i = 0; i < 4; i++) { t.push(await s.ev(mat('.hw3d-tilt')) + ' | ' + await s.ev(`getComputedStyle(document.querySelector('.hw3d-tilt')).getPropertyValue('--hw3d-tx')+','+getComputedStyle(document.querySelector('.hw3d-tilt')).getPropertyValue('--hw3d-ty')`)); await L.delay(500); }
      const r1 = await s.ev('__qa.raf');
      const nm = await nothingMoves(s, park);
      const r2 = await s.ev('__qa.raf');
      out[park] = { tilt: t, rafIn2s: r1 - r0, rafDuringNm: r2 - r1, nm, cssVars: await s.ev(`document.querySelector('.hw3d-tilt').getAttribute('style')`) };
      console.log(park, JSON.stringify(out[park]));
    }
  } finally { out.left = await s.close(); L.save('tiltnoise.json', out); console.log('left', out.left); }
})();
