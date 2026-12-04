// FEAT-007 stage 6 Edge spot check (CP-5): TC-05 head on / (hydrated), TC-02 h1 + platform font, TC-16 first keyboard stops at 1440 and 390.
const L = require('./lib-edge.cjs');
(async () => {
  const b = await L.launch(); const c = await L.connect(b); const out = { browser: b.version, runs: {} };
  try {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      await L.fresh(c, { w, h }); await L.addInit(c, L.SUPPRESS_NUDGE); await c.cmd('DOM.enable'); await c.cmd('CSS.enable');
      await L.nav(c, L.URL, 3000);
      const head = await c.ev(`({title:document.title,desc:document.querySelector('meta[name=description]').content,robots:document.querySelector('meta[name=robots]').content,canonical:document.querySelector('link[rel=canonical]').href,h1:[...document.querySelectorAll('h1')].map(e=>e.textContent.replace(/\s+/g,' ').trim()),ld:document.querySelectorAll('script[type="application/ld+json"]').length})`);
      const doc = await c.cmd('DOM.getDocument', { depth: 0 }); const q = await c.cmd('DOM.querySelector', { nodeId: doc.root.nodeId, selector: 'h1 .hero-title__display' });
      const pf = (await c.cmd('CSS.getPlatformFontsForNode', { nodeId: q.nodeId })).fonts.map((f) => f.familyName + ':' + f.postScriptName);
      const stops = [];
      for (let i = 0; i < 8; i++) { await L.key(c, 'Tab'); await L.sleep(80); stops.push(await c.ev(`(()=>{const e=document.activeElement;const s=getComputedStyle(e);return (e.getAttribute('aria-label')||e.textContent).trim().slice(0,40)+' | fv='+e.matches(':focus-visible')+' | '+s.outlineStyle+' '+s.outlineWidth+' | h='+Math.round(e.getBoundingClientRect().height)})()`)); }
      out.runs[w] = { head, pf, stops, console: c.console.filter((m) => /error/.test(m.type)), exceptions: c.exceptions };
      console.log(w, JSON.stringify(out.runs[w], null, 1));
    }
  } finally { L.write('edge-spot-results.json', out); await b.close(); }
})();
