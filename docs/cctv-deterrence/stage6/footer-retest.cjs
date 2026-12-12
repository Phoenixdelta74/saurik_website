// TC-20 retest: Footer "/hardware#cctv" (wrapped inline link) clicked on its first line box, at 1440 and 1024, from / and /hardware.
const L = require('./lib.cjs');
const MEASURE = `(()=>{const h=document.querySelector('#hw-cctv-heading');if(!h)return {missing:true,path:location.pathname};const r=h.getBoundingClientRect();const hb=document.querySelector('header').getBoundingClientRect().bottom;return {path:location.pathname+location.hash,headingTop:Math.round(r.top),headingBottom:Math.round(r.bottom),headerBottom:Math.round(hb),ih:innerHeight,ok:r.top>=hb-0.5&&r.bottom<=innerHeight}})()`;
(async () => {
  const c = await L.open(); const res = {};
  for (const from of ['/', '/hardware']) for (const [w, h] of [[1440, 900], [1024, 900], [390, 800]]) {
    await L.fresh(c, { w, h }); await L.nav(c, L.B1 + from, 1500);
    const p = await c.ev(`(async()=>{const a=document.querySelector('footer a[href="/hardware#cctv"]');a.scrollIntoView({block:'center',behavior:'instant'});await new Promise(r=>setTimeout(r,400));const b=a.getClientRects()[0];return {x:b.x+Math.min(20,b.width/2),y:b.y+b.height/2}})()`);
    await L.click(c, p.x, p.y); await L.sleep(2200);
    res[`${from} ${w}`] = await c.ev(MEASURE);
  }
  L.write('footer-retest.json', res); await c.close(); console.log(JSON.stringify(res));
})();
