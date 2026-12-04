// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// Probe: rendered DOM of the floating controls before/after the nudge appears (selector discovery only).
const L = require('./lib.cjs');
(async () => {
  const b = await L.launch(); const c = await L.attach(b.port);
  try {
    await L.setup(c, { w: 1440, h: 900 });
    await L.navigate(c);
    await L.sleep(1000);
    const before = await c.ev(`(()=>{const a=[...document.querySelectorAll('aside')].map(x=>x.outerHTML.slice(0,2500));return {asides:a, pvnudge:document.querySelector('.pv-nudge')?.outerHTML}})()`);
    await c.ev('scrollTo(0,200)');
    await L.sleep(6500);
    const after = await c.ev(`(()=>({asides:[...document.querySelectorAll('aside')].map(x=>x.outerHTML.slice(0,4000)), log:window.__qa.log, store:localStorage.getItem('assistant-nudge')}))()`);
    console.log(b.version); console.log(JSON.stringify(before, null, 1)); console.log(JSON.stringify(after, null, 1));
  } finally { await b.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
