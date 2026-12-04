// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-21 / QA-Q10: effective hit-area height of every lower link, sampled with elementFromPoint every 1 px down
// the link's vertical axis (at 25%, 50% and 75% of its width). Records rows where another element wins the hit test.
const L = require('./lib.cjs');
(async () => { const b = await L.launch(); const c = await L.connect(b); const out = {};
for (const [w, h, dpr] of L.WIDTHS) {
  await L.reset(c, { w, h, dpr }); await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE });
  await L.nav(c, L.URL, 1200);
  const n = await c.ev(`document.querySelectorAll('[data-homepage-lower] a').length`);
  out[w] = [];
  for (let i = 0; i < n; i++) {
    await c.ev(`(()=>{const a=document.querySelectorAll('[data-homepage-lower] a')[${i}];const r=a.getBoundingClientRect();scrollTo({top:scrollY+r.top+r.height/2-innerHeight/2,behavior:'instant'})})()`); await L.sleep(300);
    out[w].push(await c.ev(`(()=>{const a=document.querySelectorAll('[data-homepage-lower] a')[${i}];const r=a.getBoundingClientRect();const res={href:a.getAttribute('href'),text:a.textContent.trim().slice(0,28),boxH:Math.round(r.height*10)/10,boxW:Math.round(r.width)};const cols=[0.25,0.5,0.75].map(f=>r.left+r.width*f);let minRun=999;const losers=new Set();for(const x of cols){let run=0;for(let y=Math.floor(r.top);y<=Math.ceil(r.bottom);y++){const e=document.elementFromPoint(x,y);if(e&&a.contains(e))run++;else if(y>r.top+0.5&&y<r.bottom-0.5&&e)losers.add(e.tagName+'.'+String(e.className?.baseVal??e.className).slice(0,30)+' "'+(e.textContent||'').trim().slice(0,20)+'"')}minRun=Math.min(minRun,run)}res.effectiveH=minRun;res.coveredBy=[...losers];return res})()`));
  }
  console.log(w, out[w].map((x) => `${x.text}:${x.boxH}/${x.effectiveH}`).join(' | '));
}
L.write('tc21-hitarea.json', out); await b.close(); })();
