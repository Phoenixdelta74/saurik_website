// TC-20 follow-up: what covers the Footer "/hardware#cctv" link at 1440 on B1 and B0 (from / and /hardware).
const L = require('./lib.cjs');
(async () => {
  const c = await L.open(); const res = {};
  for (const [tag, o] of [['B1', L.B1], ['B0', L.B0]]) for (const from of ['/', '/hardware']) for (const [w, h] of [[1440, 900], [1024, 900]]) {
    await L.fresh(c, { w, h, origin: o }); await L.nav(c, o + from, 1500);
    const r = await c.ev(`(async()=>{const a=document.querySelector('footer a[href="/hardware#cctv"]');a.scrollIntoView({block:'center',behavior:'instant'});await new Promise(r=>setTimeout(r,500));const b=a.getBoundingClientRect();const x=b.x+b.width/2,y=b.y+b.height/2;const e=document.elementFromPoint(x,y);
      return {text:a.textContent.trim(),rect:[Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)],scrollY:Math.round(scrollY),max:document.documentElement.scrollHeight-innerHeight,hit:e===a||a.contains(e)?'link':(e.tagName+'.'+e.className.toString().slice(0,80)+' '+(e.getAttribute('aria-label')||e.textContent.trim().slice(0,30))),fixedAncestor:(()=>{for(let n=e;n;n=n.parentElement){if(getComputedStyle(n).position==='fixed')return n.className.toString().slice(0,80)}return null})()}})()`);
    await L.shot(c, `footer-probe-${tag}-${from === '/' ? 'home' : 'hardware'}-${w}.png`);
    res[`${tag} ${from} ${w}`] = r;
  }
  L.write('footer-probe.json', res); await c.close(); console.log(JSON.stringify(res, null, 1));
})();
