// DES-02 regression check on B-DR: comparison segment widths, pill width and offset, label overflow, at 360/375/390.
const L = require('./lib.cjs');
(async () => {
  const c = await L.open(); const res = {};
  for (const w of [360, 375, 390]) {
    await L.fresh(c, { w, h: 800, origin: L.BDR }); await L.nav(c, L.BDR + '/hardware#cctv', 2000);
    const read = () => c.ev(`(()=>{const sw=document.querySelector('.hw-switch--view');const ls=[...sw.querySelectorAll('label')];const p=getComputedStyle(sw,'::before');const sr=sw.getBoundingClientRect();return {cols:getComputedStyle(sw).gridTemplateColumns,segs:ls.map(l=>{const r=l.getBoundingClientRect(),sp=l.querySelector('span');return {w:+r.width.toFixed(1),x:+(r.left-sr.left).toFixed(1),textOverflow:sp.scrollWidth>sp.clientWidth+1||sp.getBoundingClientRect().right>r.right+0.5}}),pillW:p.width,pillTransform:p.transform,pillLeft:p.left,scrollW:document.documentElement.scrollWidth}})()`);
    const a = await read();
    const pos = await c.ev(`(()=>{const l=document.querySelector('input[name=hw-view][value=without]').closest('label');l.scrollIntoView({block:'center',behavior:'instant'});const b=l.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()`);
    await L.sleep(150); await L.click(c, pos.x, pos.y); await L.sleep(600);
    res[w] = { withSelected: a, withoutSelected: await read() };
    await L.shot(c, `r2/des02-${w}-without.png`);
  }
  L.write('r2/des02-probe.json', res); await c.close(); console.log(JSON.stringify(res));
})();
