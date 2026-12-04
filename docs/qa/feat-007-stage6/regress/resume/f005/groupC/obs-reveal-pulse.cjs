// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// Observation for TC-28: launcher animations 120 ms after the FIRST reveal, pre-change A1 (:4186) vs R2 (:4188, record "dismissed now").
const L = require('./lib.cjs');
const SEED = `(()=>{try{if((location.pathname==='/'))localStorage.setItem('assistant-nudge',JSON.stringify({v:1,at:Date.now(),outcome:'dismissed'}))}catch(e){}})()`;
(async () => {
  const out = [];
  for (const [origin, seed] of [['http://127.0.0.1:4186', false], ['http://127.0.0.1:4290', true], ['http://127.0.0.1:4290', false]]) {
    const b = await L.launch(); const p = await L.attach(b.port);
    try {
      await L.setup(p, { w: 1440, h: 900, preload: seed ? [SEED] : [] }); await p.cmd('Storage.clearDataForOrigin', { origin, storageTypes: 'all' });
      await L.nav(p, origin + '/'); await L.sleep(3000);
      await p.ev('scrollTo(0,200)'); await L.sleep(120);
      const a = await p.ev(`[...document.querySelectorAll('aside.pv-fab')].flatMap(a=>a.getAnimations({subtree:true}).map(x=>x.animationName+':'+x.playState))`);
      await L.sleep(3000);
      const a3 = await p.ev(`[...document.querySelectorAll('aside.pv-fab')].flatMap(a=>a.getAnimations({subtree:true}).map(x=>x.animationName+':'+x.playState))`);
      const r = { origin, seededDismissed: seed, at120ms: a, at3s: a3 }; out.push(r); console.log(JSON.stringify(r));
    } finally { await b.close(); }
  }
  L.write('obs-reveal-pulse.json', out);
})().catch((e) => { console.error(e); process.exitCode = 1; });
