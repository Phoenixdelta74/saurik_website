// TC-17 follow-up: focus visibility after scroll settles (800 ms), and FAQ answers in the AX tree.
const L = require('./lib.cjs');
(async () => {
  const c = await L.open(); const res = {};
  for (const [w, h] of [[1440, 900], [390, 800], [360, 800]]) {
    await L.fresh(c, { w, h }); await L.nav(c, L.B1 + '/hardware', 1500);
    res['scrollBehavior' + w] = await c.ev(`getComputedStyle(document.documentElement).scrollBehavior`);
    const out = [];
    for (let i = 0; i < 60; i++) {
      await L.key(c, 'Tab'); await L.sleep(900);
      const a = await c.ev(`(()=>{const a=document.activeElement;if(!a.closest('main'))return {inMain:false,t:a.tagName+' '+(a.textContent||'').trim().slice(0,25)};const t=a.tagName==='INPUT'?a.closest('label'):a;const r=t.getBoundingClientRect();const hb=document.querySelector('header').getBoundingClientRect().bottom;
        const pts=[[r.left+r.width/2,r.top+r.height/2],[r.left+3,r.top+3],[r.right-3,r.bottom-3]];const hits=pts.map(([x,y])=>{const e=document.elementFromPoint(x,y);return !e?'none':(t===e||t.contains(e))?'ok':e.tagName+'.'+e.className.toString().slice(0,30)+(e.closest('main')?'':'(outside-main)')});
        return {inMain:true,t:(t.textContent||'').trim().slice(0,30),top:Math.round(r.top),bottom:Math.round(r.bottom),hb:Math.round(hb),ih:innerHeight,underHeader:r.top<hb,offscreen:r.bottom>innerHeight||r.top<0,hits}})()`);
      out.push(a);
      if (out.some((x) => x.inMain) && !a.inMain) break;
    }
    res['focus' + w] = out;
  }
  await L.fresh(c, { w: 1440, h: 900 }); await L.nav(c, L.B1 + '/hardware', 1500);
  const { nodes } = await c.cmd('Accessibility.getFullAXTree');
  const byId = new Map(nodes.map((n) => [n.nodeId, n]));
  res.faqAx = nodes.filter((n) => n.role?.value === 'StaticText' && /site discussion|Remote viewing can be considered|Brand, model, condition, included|The scope may include hardware/.test(n.name?.value || '')).map((n) => ({ text: n.name.value.slice(0, 35), ignored: n.ignored }));
  res.faqDom = await c.ev(`[0,1,2,3].map(i=>{const a=document.getElementById('hw-faq-a-'+i);return {hidden:a.hidden,display:getComputedStyle(a).display,role:a.getAttribute('role'),labelledby:a.getAttribute('aria-labelledby')}})`);
  L.write('focus-probe.json', res); await c.close(); console.log('ok');
})();
