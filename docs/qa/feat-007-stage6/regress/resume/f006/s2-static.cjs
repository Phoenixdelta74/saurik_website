// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-27 steps 2-4 and 7, TC-35 steps 2-3, TC-19 (whole preview <main>), TC-34 step 1 (raw SSR presence).
// Reads the served HTML (no scripts run) and the dist folders on disk.
const fs = require('fs'); const path = require('path'); const os = require('os');
const L = require('./lib.cjs');
const TEMP = process.env.TEMP || os.tmpdir();
const OFF_DIST = path.join(TEMP, 'saurik-f006v1-after-off'); // V1 regression: == repo dist/
const ON_DIST = path.join(TEMP, 'saurik-f006-v1-build');
const PRE_ON = path.join(TEMP, 'saurik-f006v1-before-on');
const PRE_OFF = path.join(TEMP, 'saurik-f006v1-before-off');
const R = {}; const add = (tc, ok, what, detail) => { (R[tc] ||= []).push({ ok: !!ok, what, ...(detail !== undefined ? { detail } : {}) }); };
const walk = (d, acc = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? walk(p, acc) : acc.push(p); } return acc; };
const meta = (html) => ({ title: (html.match(/<title[^>]*>([^<]*)<\/title>/) || [])[1], description: (html.match(/<meta name="description" content="([^"]*)"/) || [])[1], robots: (html.match(/<meta name="robots" content="([^"]*)"/) || [])[1] || null, canonical: (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1] });
const ROUTES = ['/', '/software', '/hardware', '/about', '/contact', '/privacy', '/terms', '/refund-policy', '/track', '/arthos', '/ai-chatbot', '/services/website-development', '/services/cctv-installation', '/services/custom-software', '/use-cases', '/use-cases/fmcg-demand-planning', '/use-cases/manufacturing-demand-planning', '/use-cases/apparel-demand-planning'];
(async () => {
  // TC-27 step 2: flag-off output search
  const offFiles = walk(OFF_DIST).map((p) => path.relative(OFF_DIST, p).split(path.sep).join('/'));
  add('TC-27', !offFiles.some((f) => /homepage-preview/.test(f)), 'flag-off: no homepage-preview files', offFiles.filter((f) => /homepage-preview/.test(f)));
  const needles = ['homepage-preview', 'homepage-preview-media', 'Who we work with', 'Based in Agartala', "Who it's for", 'Who it&#x27;s for', 'lower-illustration', 'IL-01', 'Original, SAURIK IT', 'data-homepage-lower', 'FEAT-006', 'Technology, Deliberately.'];
  const hits = {};
  for (const f of offFiles.filter((x) => /\.(html|js|css|xml|txt|json)$/.test(x))) {
    const s = fs.readFileSync(path.join(OFF_DIST, f), 'utf8');
    for (const n of needles) if (s.includes(n)) (hits[n] ||= []).push(f);
  }
  const preAll = {}; for (const f of walk(PRE_OFF).map((p) => path.relative(PRE_OFF, p).split(path.sep).join('/')).filter((x) => /.(html|js|css|xml|txt|json)$/.test(x))) { const t = fs.readFileSync(path.join(PRE_OFF, f), 'utf8'); for (const n of needles) if (t.includes(n)) (preAll[n] ||= []).push(f.replace(/-[A-Za-z0-9_-]{8}.js$/, '-[hash].js')); }
  const newHits = Object.fromEntries(Object.entries(hits).map(([n, fs_]) => [n, fs_.map((f) => f.replace(/-[A-Za-z0-9_-]{8}.js$/, '-[hash].js')).filter((f) => !(preAll[n] || []).includes(f))]).filter(([, v]) => v.length));
  add('TC-27', Object.keys(newHits).length === 0, 'flag-off: no FEAT-006 strings in any html/js/css beyond the pre-change flag-off build', { newHits, allHits: hits, preChangeHits: preAll });
  add('TC-27', true, 'flag-off: "homepage-preview" / "Technology, Deliberately." occurrences (triage: pre-existing?)', { hits: { hp: hits['homepage-preview'] || [], td: hits['Technology, Deliberately.'] || [] } });
  // pre-change flag-off comparison for those two needles
  const preOffFiles = walk(PRE_OFF).map((p) => path.relative(PRE_OFF, p).split(path.sep).join('/')).filter((x) => /\.(html|js|css)$/.test(x));
  const preHits = {};
  for (const f of preOffFiles) { const s = fs.readFileSync(path.join(PRE_OFF, f), 'utf8'); for (const n of ['homepage-preview', 'Technology, Deliberately.']) if (s.includes(n)) (preHits[n] ||= []).push(f.replace(/-[A-Za-z0-9_-]{8}\.js$/, '-[hash].js')); }
  add('TC-27', true, 'pre-change flag-off: same needles (for comparison)', preHits);
  // TC-27 step 3/4: robots + canonical on preview, sitemap
  const prevHtml = await (await fetch(L.ORIGIN + '/')).text();
  const pm = meta(prevHtml);
  add('TC-27', /noindex/.test(pm.robots || '') && pm.canonical === 'https://www.saurikit.in/', 'preview: noindex + canonical /', pm);
  for (const d of [ON_DIST, OFF_DIST]) { const sm = fs.readFileSync(path.join(d, 'sitemap.xml'), 'utf8'); add('TC-27', !/homepage-preview/.test(sm), `${path.basename(d)}: sitemap excludes preview`, (sm.match(/<loc>/g) || []).length); }
  // TC-27 step 7: zero-JS crawlability of default routes on flag-off build (served, trailing slash)
  const routeTable = [];
  for (const r of ROUTES) {
    const url = L.OFF_ORIGIN + (r === '/' ? '/' : r + '/');
    const res = await fetch(url); const html = await res.text();
    const main = html.indexOf('<main') >= 0 && html.indexOf('</main>') > 0;
    const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1];
    const can = meta(html).canonical;
    routeTable.push({ route: r, status: res.status, main, h1: h1 ? h1.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 70) : null, canonical: can });
  }
  add('TC-27', routeTable.every((x) => x.status === 200 && x.main && x.h1), `zero-JS: ${routeTable.length} routes have <main> and <h1> (17 default routes + /)`, routeTable);
  // TC-35: preview metadata vs pre-change; / metadata pre vs post flag-off
  const preOnHtml = fs.readFileSync(path.join(PRE_ON, 'homepage-preview', 'index.html'), 'utf8');
  const a = meta(preOnHtml), b = meta(fs.readFileSync(path.join(ON_DIST, 'homepage-preview', 'index.html'), 'utf8'));
  add('TC-35', JSON.stringify(a) === JSON.stringify(b), 'preview <title>/description/robots/canonical unchanged vs P-02', { pre: a, post: b });
  const c = meta(fs.readFileSync(path.join(PRE_OFF, 'index.html'), 'utf8')), e = meta(fs.readFileSync(path.join(OFF_DIST, 'index.html'), 'utf8'));
  add('TC-35', JSON.stringify(c) === JSON.stringify(e), '/ metadata unchanged (P-02 flag-off vs post flag-off)', { pre: c, post: e });
  const headOf = (h) => h.slice(0, h.indexOf('</head>'));
  add('TC-35', headOf(fs.readFileSync(path.join(PRE_OFF, 'index.html'), 'utf8')).replace(/index-[A-Za-z0-9_-]{8}\.(js|css)/g, '') === headOf(fs.readFileSync(path.join(OFF_DIST, 'index.html'), 'utf8')).replace(/index-[A-Za-z0-9_-]{8}\.(js|css)/g, ''), '/ <head> identical apart from bundle hashes');
  // TC-19 on the whole preview <main> (SSR), escaped and plain
  const mainHtml = prevHtml.slice(prevHtml.indexOf('<main'), prevHtml.lastIndexOf('</main>'));
  const old = ['Regional Operational Focus', 'Rubber & Bamboo', 'Rubber &amp; Bamboo', 'Tea & Agro-Horticulture', 'Tea &amp; Agro-Horticulture', 'FMCG & Wholesale', 'FMCG &amp; Wholesale', 'Healthcare & Pharma', 'Healthcare &amp; Pharma'];
  add('TC-19', old.every((o) => !mainHtml.includes(o)), 'SSR preview <main>: 0 old sector strings (plain + escaped)', old.filter((o) => mainHtml.includes(o)));
  // TC-34 step 1 on /homepage-preview.html alias
  const alias = await fetch(L.ORIGIN + '/homepage-preview.html'); const aliasHtml = await alias.text();
  add('TC-34', alias.status === 200 && aliasHtml.slice(aliasHtml.indexOf('<main'), aliasHtml.lastIndexOf('</main>')) === mainHtml, '/homepage-preview.html alias serves identical <main>', alias.status);
  const S = ['Who we work with.', 'Find the service you need.', 'From requirement to agreed handover.', 'One requirement can involve both infrastructure and software.', 'Technology, Deliberately.', 'Tell us what you need to install, build or service.', 'Who it&#x27;s for', 'What we do', 'How it goes', 'What you end up with', 'Who we are', 'Talk to us', 'Homes in Tripura.', 'Shops, offices and businesses in Tripura.', 'Businesses across India and worldwide.', 'href="/hardware#cctv"', 'href="/software#mobile-apps"', '<ol', 'A business with several premises in Tripura', 'Based in Agartala, Tripura.', 'href="/contact"'];
  add('TC-34', S.every((x) => mainHtml.includes(x)), 'raw SSR contains h2s, labels, groups, hrefs, ol, D-42, location, S-6 action', S.filter((x) => !mainHtml.includes(x)));
  fs.writeFileSync(path.join(__dirname, 's2-results.json'), JSON.stringify(R, null, 2));
  for (const [k, v] of Object.entries(R)) for (const x of v) console.log(x.ok ? 'PASS' : 'FAIL', k, x.what, x.ok ? '' : JSON.stringify(x.detail).slice(0, 600));
  console.log(JSON.stringify(R['TC-27'][1].detail), JSON.stringify(R['TC-27'][2].detail), JSON.stringify(R['TC-27'][3].detail));
})().catch((e) => { console.error(e); process.exitCode = 1; });
