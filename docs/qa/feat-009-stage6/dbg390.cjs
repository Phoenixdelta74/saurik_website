// Debug probe (not a TC): save 3 hero shots at 390 after 6 s to see what changes.
const { L, mouse, HIDE_CHROME } = require('./h.cjs');
(async () => {
  const s = await L.launch(); const out = {};
  try {
    await L.reset(s); await s.addInit(L.INSTR); await mouse(s, 2, 2);
    await L.go(s, L.NEW + '/hardware/', { w: 390, h: 844, mobile: true }); await L.delay(6000);
    out.pre = await s.ev(`[...document.querySelector('.hw-hero').attributes].map(a=>a.name+'='+a.value).join(' ')`);
    await s.ev(HIDE_CHROME); await L.delay(400);
    for (let i = 0; i < 3; i++) { await L.shot(s, `dbg390-${i}.png`, { clip: { x: 0, y: 0, width: 390, height: 844, scale: 1 } }); out['a' + i] = await s.ev(`(${L.HERO_ANIMS}).filter(a=>a.state!=='finished').map(a=>a.name+':'+a.state).join(' ')+' | tr:'+document.getAnimations().filter(a=>a instanceof CSSTransition).map(a=>a.transitionProperty+'@'+(a.effect.target.getAttribute('class')||'').slice(0,30)+':'+a.playState).join(' ')+' scrollY='+scrollY+' inner='+innerWidth+'x'+innerHeight`); await L.delay(1000); }
    out.post = await s.ev(`[...document.querySelector('.hw-hero').attributes].map(a=>a.name+'='+a.value).join(' ')`);
  } finally { out.left = await s.close(); console.log(JSON.stringify(out, null, 1)); }
})();
