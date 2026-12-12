// R2 probe (not a TC): backdrop structure after hydration at 1440.
const { L, mouse } = require('../h.cjs');
(async () => {
  const s = await L.launch(); const out = {};
  try {
    await L.reset(s); await mouse(s, 2, 2); await L.go(s, L.NEW + '/hardware/', { w: 1440, h: 900 }); await L.delay(5000);
    out.backdrop = await s.ev(`document.querySelector('.hw3d-backdrop').outerHTML.replace(/ d="[^"]*"/g,' d=…').slice(0,2500)`);
    out.masks = await s.ev(`[...document.querySelectorAll('.hw3d-backdrop svg')].map(v=>v.getAttribute('class')+' mask='+getComputedStyle(v).maskImage+' / '+getComputedStyle(v).webkitMaskImage)`);
  } finally { out.left = await s.close(); console.log(JSON.stringify(out, null, 1)); }
})();
