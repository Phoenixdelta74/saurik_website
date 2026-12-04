// FEAT-007 stage 6 TC-08 step 4 (browser part): /homepage-preview, /homepage-preview/ and /homepage-preview.html after hydration, 390 and 1440.
const L = require('./lib.cjs');
(async () => {
  const b = await L.launch(); const c = await L.connect(b); const out = { browser: b.version, rows: [] }; let ok = true;
  try {
    for (const [w, h] of [[390, 844], [1440, 900]]) for (const p of ['/no-such-page']) {
      await L.fresh(c, { w, h }); await L.addInit(c, L.SUPPRESS_NUDGE);
      let status = null; c.on((m) => { if (m.method === 'Network.responseReceived' && m.params.type === 'Document' && status === null) status = m.params.response.status; });
      await L.nav(c, (process.env.CMP_ORIGIN || L.ORIGIN) + p, 2500);
      const r = await c.ev(`({status:null,path:location.pathname,title:document.title,robots:[...document.querySelectorAll('meta[name=robots]')].map(m=>m.content),canonical:[...document.querySelectorAll('link[rel=canonical]')].map(l=>l.href),h1:(document.querySelector('h1')||{}).textContent,mainLinks:[...document.querySelectorAll('main a')].map(a=>a.getAttribute('href')),homeShell:!!document.querySelector('.living-bg,.pv-fab')})`);
      r.status = status; r.w = w; r.req = p;
      const pass = status === 404 && r.robots.length === 1 && r.robots[0] === 'noindex,follow' && /\/404$/.test(r.canonical[0]) && r.mainLinks.some((x) => /\/(software|hardware|services)/.test(x)) && !r.homeShell;
      ok = ok && pass; out.rows.push({ ...r, pass });
      console.log(pass ? 'PASS' : 'FAIL', 'TC-08', w, p, JSON.stringify({ status, robots: r.robots, canonical: r.canonical, h1: r.h1, links: r.mainLinks.slice(0, 8), shell: r.homeShell }));
    }
  } finally { out.ok = ok; L.write('f7-tc08-404-compare-' + (process.env.CMP_ORIGIN||'').slice(-4) + '.json', out); await b.close(); }
})();
