// Exploratory probe (not a TC): list hero animations at 0.5/6 s and while hovering.
const L = require('./lib.cjs');
(async () => {
  const s = await L.launch(); const out = { browser: s.browser };
  try {
    await L.reset(s); await s.addInit(L.INSTR);
    await s.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 899 });
    await L.go(s, L.NEW + '/hardware/');
    out.attrs0 = await s.ev(`(()=>{const h=document.querySelector('.hw-hero');return [...h.attributes].map(a=>a.name+'='+a.value)})()`);
    await L.delay(500); out.a05 = await s.ev(L.HERO_ANIMS);
    await L.delay(5500); out.a6 = await s.ev(L.HERO_ANIMS);
    out.attrs6 = await s.ev(`(()=>{const h=document.querySelector('.hw-hero');return [...h.attributes].map(a=>a.name+'='+a.value)})()`);
    out.hover = await s.ev(`matchMedia('(hover: hover) and (pointer: fine)').matches`);
    const r = await s.ev(`(()=>{const b=document.querySelector('.hw3d-stage').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()`);
    await s.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: r[0], y: r[1] });
    await L.delay(1000); out.aHover = await s.ev(L.HERO_ANIMS);
    out.attrsH = await s.ev(`(()=>{const h=document.querySelector('.hw-hero');return [...h.attributes].map(a=>a.name+'='+a.value)})()`);
    out.svg = await s.ev(`(()=>{const sv=document.querySelector('.hw3d-backdrop svg');return sv?sv.outerHTML.slice(0,3000):null})()`);
    out.ev = await s.ev('__qa.ev.length');
  } finally { out.left = await s.close(); L.save('probe.json', out); console.log(JSON.stringify(out).length, 'left', out.left); }
})();
