// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-20: gap between the last block in <main> and the footer, pre-change vs post-change preview (Gate B Q-5).
const L = require('./lib.cjs');
(async () => { const b = await L.launch(); const c = await L.connect(b); const out = [];
for (const [label, origin] of [['pre', L.PRE_ORIGIN], ['post', L.ORIGIN]]) for (const [w, h, dpr] of [[390, 844, 2], [1440, 900, 1]]) {
  await L.reset(c, { w, h, dpr, origin }); await L.nav(c, origin + '/', 1200);
  const r = await c.ev(`(()=>{const m=document.querySelector('main');const kids=[...m.querySelectorAll('section')];const last=kids[kids.length-1];const f=document.querySelector('footer');const lb=last.getBoundingClientRect().bottom,mb=m.getBoundingClientRect().bottom,ft=f.getBoundingClientRect().top;return {lastSection:last.id||last.className.slice(0,40),lastBottomToFooter:Math.round(ft-lb),mainBottomToFooter:Math.round(ft-mb),mainPb:getComputedStyle(m.firstElementChild).paddingBottom,footerMt:getComputedStyle(f).marginTop}})()`);
  out.push({ label, w, ...r }); console.log(label, w, JSON.stringify(r));
}
L.write('tc20-footer-gap.json', out); await b.close(); })();
