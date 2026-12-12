// Re-run of focus-probe.cjs at 1440 (first run rendered unstyled: invalid). Logs stylesheet state first.
const L = require('./lib.cjs');
(async () => {
  const c = await L.open(); const res = {}; const net = L.netlog(c);
  for (let attempt = 0; attempt < 2; attempt++) {
    await L.fresh(c, { w: 1440, h: 900 }); net.clear(); await L.nav(c, L.B1 + '/hardware', 2000);
    res['sheets' + attempt] = await c.ev(`[...document.styleSheets].map(s=>(s.href||'inline').split('/').pop()+':'+(()=>{try{return s.cssRules.length}catch(e){return 'x'}})())`);
    res['cssReq' + attempt] = net.all().filter((r) => /\.css/.test(r.url)).map((r) => r.url.split('/').pop() + ' ' + r.status + ' ' + (r.failed || ''));
    const out = [];
    for (let i = 0; i < 60; i++) {
      await L.key(c, 'Tab'); await L.sleep(700);
      const a = await c.ev(`(()=>{const a=document.activeElement;if(!a.closest('main'))return {inMain:false};const t=a.tagName==='INPUT'?a.closest('label'):a;const r=t.getBoundingClientRect();const hb=document.querySelector('header').getBoundingClientRect().bottom;
        const pts=[[r.left+r.width/2,r.top+r.height/2]];const hits=pts.map(([x,y])=>{const e=document.elementFromPoint(x,y);return !e?'none':(t===e||t.contains(e))?'ok':e.tagName+'.'+e.className.toString().slice(0,30)});
        return {inMain:true,t:(t.textContent||'').trim().slice(0,30),top:Math.round(r.top),bottom:Math.round(r.bottom),h:Math.round(r.height),hb:Math.round(hb),underHeader:r.top<hb,offscreen:r.bottom>innerHeight||r.top<0,hits,visibleHome:getComputedStyle(document.querySelector('#cctv a.hw-premises--home')).display}})()`);
      out.push(a); if (out.some((x) => x.inMain) && !a.inMain) break;
    }
    res['focus' + attempt] = out;
  }
  L.write('focus-probe-1440.json', res); await c.close(); console.log('ok');
})();
