// FEAT-007 Stage 5 (T-12): which routes request the Inter Variable file before any client-side navigation, and which elements use it.
const L = require('./lib.cjs');
(async () => {
  const s = await L.launch(+process.argv[2]); const reqs = [];
  s.on(m => { if (m.method === 'Network.requestWillBeSent' && /woff2/.test(m.params.request.url)) reqs.push(m.params.request.url.replace(/^https?:\/\/[^/]+/, '')); });
  try {
    for (const route of ['/software', '/hardware', '/privacy']) {
      reqs.length = 0;
      await L.open(s, 390, 844, `${L.NEW}${route}`, { wait: 2500 });
      const r = await s.ev(`(()=>{const f=[...document.fonts].find(x=>x.family.replace(/"/g,'')==='Inter Variable');const users=[...document.querySelectorAll('body *')].filter(e=>getComputedStyle(e).fontFamily.includes('Inter Variable')).map(e=>e.tagName+'.'+String(e.className).slice(0,40));return {status:f?f.status:'none',users:users.slice(0,6),userCount:users.length}})()`);
      console.log(route, JSON.stringify(r), 'woff2 requests:', JSON.stringify([...new Set(reqs)]));
    }
  } finally { await s.close(); }
})().catch(e => { console.error(e); process.exit(1); });
