// FEAT-008 DES-12: render the revised mockup.html (refreshes screens/a-*) and compare its hero, chips, AMC position and
// step H3 with the fix-round-1 release build. Usage: node r1/mock-vs-built.cjs <cdpPort>
const fs = require('fs'); const path = require('path');
const L = require('../lib.cjs');
const SCREENS = path.join(__dirname, '..', '..', 'screens');
const RM = [{ name: 'prefers-reduced-motion', value: 'reduce' }];
const M = `(()=>{const q=s=>document.querySelector(s);const R=e=>e.getBoundingClientRect();const hero=q('.hw-hero');const ht=R(hero).top;
 const chips=[...document.querySelectorAll('.hw-chip')].map(c=>{const r=R(c);return [+(r.left).toFixed(1),+(r.top-ht).toFixed(1),+r.width.toFixed(1),+r.height.toFixed(1)];});
 const lab=q('.hw-jump__label');const amc=q('.hw-amc');const steps=q('.hw-steps');
 return {hero:+R(hero).height.toFixed(1),chips,label:lab.getClientRects().length&&R(lab).width>1?[+R(lab).left.toFixed(1),+(R(lab).top-ht).toFixed(1)]:'hidden',
  amcInProcess:!!amc.closest('section').querySelector('.hw-steps'),amcGap:+(R(amc).top-R(steps).bottom).toFixed(1),amcH:+R(amc).height.toFixed(1),
  stepH3:getComputedStyle(q('.hw-step h3')).lineHeight,lead:q('.hw-plan__lead').textContent.trim(),compH2:q('#computers h2').textContent.trim(),overflow:document.documentElement.scrollWidth-innerWidth};})()`;
(async () => {
  const s = await L.launch(+process.argv[2]);
  try {
    for (const [w, h] of L.WIDTHS) {
      await L.open(s, w, h, `${L.MOCK}?img=missing`, { features: RM, wait: 1500 });
      const m = await s.ev(M);
      await s.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
      await L.open(s, w, h, L.MOCK, { features: RM, wait: 1500 });
      fs.writeFileSync(path.join(SCREENS, `a-${w}x${h}-first-viewport.png`), Buffer.from((await s.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
      const H = await s.ev('document.documentElement.scrollHeight');
      fs.writeFileSync(path.join(SCREENS, `a-${w}-full.png`), Buffer.from((await s.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: H, scale: w >= 1024 ? 0.5 : 1 } })).data, 'base64'));
      await s.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
      await L.open(s, w, h, `${L.NEW}/hardware`, { features: RM, wait: 2000 });
      const b = await s.ev(M);
      console.log(`== ${w}\n  mock  ${JSON.stringify(m)}\n  built ${JSON.stringify(b)}`);
    }
  } finally { await s.close(); }
})().catch(e => { console.error(e); process.exit(1); });
