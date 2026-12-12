// TC-14 follow-up: who calls requestAnimationFrame during the touch swipe? New build vs baseline build.
const { L } = require('./h.cjs');
(async () => {
  const s = await L.launch(); const out = {};
  try {
    for (const [label, origin] of [['new', L.NEW], ['old', L.OLD]]) {
      await L.reset(s, origin);
      await s.addInit(`(()=>{window.__rafs=[];const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>{__rafs.push((new Error().stack||'').split('\\n').slice(2,5).join(' / '));return r(cb)};})();`);
      await s.send('Emulation.setEmulatedMedia', { media: '', features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }, { name: 'hover', value: 'none' }, { name: 'pointer', value: 'coarse' }] });
      await s.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
      await L.go(s, origin + '/hardware/', { w: 1440, h: 900, mobile: true }); await L.delay(6000);
      const n0 = await s.ev('__rafs.length');
      const st = await s.ev(`(()=>{const e=document.querySelector('.hw3d-stage')||document.querySelector('.hw-hero');const r=e.getBoundingClientRect();return [r.left+10,r.top+10,r.right-10,Math.min(r.bottom-10,880)]})()`);
      await s.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: st[0], y: st[1] }] });
      for (let i = 1; i <= 8; i++) { await s.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: st[0] + (st[2] - st[0]) * i / 8, y: st[1] + (st[3] - st[1]) * i / 8 }] }); await L.delay(40); }
      await s.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await L.delay(1500);
      out[label] = { calls: await s.ev('__rafs.slice(' + n0 + ')'), scrollY: await s.ev('scrollY') };
      console.log(label, JSON.stringify(out[label]));
    }
  } finally { out.left = await s.close(); L.save('rafsrc.json', out); console.log('left', out.left); }
})();
