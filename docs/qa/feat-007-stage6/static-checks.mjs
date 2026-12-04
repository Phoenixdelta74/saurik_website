// FEAT-007 stage 6 (T-13), QA static checks on the BUILT default output.
// Usage: node docs/qa/feat-007-stage6/static-checks.mjs <distDir> <beforeDistDir>
// Hash rule (qa-lessons 005): SHA-256 over UTF-8 bytes of the slice from the first "<main" to the end of the last "</main>".
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const DIST = path.resolve(process.argv[2] || path.join(repo, 'dist'));
const BEFORE = path.resolve(process.argv[3] || path.join(process.env.TEMP, 'saurik-feat007-before', 'dist'));
const out = { dist: DIST, before: BEFORE, results: {} };
const R = (tc, name, pass, detail) => { (out.results[tc] ||= []).push({ name, pass: !!pass, detail }); };

const read = (p) => fs.readFileSync(p, 'utf8');
const sha = (s) => crypto.createHash('sha256').update(Buffer.from(s, 'utf8')).digest('hex');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const rel = (root, f) => path.relative(root, f).split(path.sep).join('/');
const mainOf = (h) => { const a = h.indexOf('<main'); const b = h.lastIndexOf('</main>'); return a < 0 ? null : h.slice(a, b + 7); };
const headOf = (h) => h.slice(0, h.indexOf('</head>'));
const dec = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&#x([0-9a-f]+);/gi, (_, x) => String.fromCodePoint(parseInt(x, 16))).replace(/&#(\d+);/g, (_, x) => String.fromCodePoint(+x));
const textOf = (html) => dec(html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const metaVals = (head) => {
  const g = (re) => [...head.matchAll(re)].map((m) => dec(m[1]));
  return {
    title: g(/<title>([\s\S]*?)<\/title>/g),
    description: g(/<meta name="description" content="([^"]*)"/g),
    robots: g(/<meta name="robots" content="([^"]*)"/g),
    canonical: g(/<link rel="canonical" href="([^"]*)"/g),
    ogTitle: g(/<meta property="og:title" content="([^"]*)"/g),
    ogDescription: g(/<meta property="og:description" content="([^"]*)"/g),
    ogUrl: g(/<meta property="og:url" content="([^"]*)"/g),
    ogImage: g(/<meta property="og:image" content="([^"]*)"/g),
    twTitle: g(/<meta name="twitter:title" content="([^"]*)"/g),
    twDescription: g(/<meta name="twitter:description" content="([^"]*)"/g),
    twUrl: g(/<meta name="twitter:url" content="([^"]*)"/g),
  };
};
const jsonld = (h) => [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => ({ raw: m[1], at: m.index }));

// Spec copy (spec.md section 8, approved at Gate A).
const P = {
  P01: 'IT Infrastructure in Tripura, Software & AI Across India',
  P02: 'CCTV, intercom and server installation on-site in Tripura, and custom software and AI for businesses across India. Talk to SAURIK IT in Agartala.',
  P03: 'IT infrastructure in Tripura. Software and AI across India.',
  P04: 'Infrastructure that runs. Software that thinks.',
  P10: 'Commercial and residential CCTV surveillance, business computer sales and servicing, and server installation and service in Tripura.',
  P11: 'Website Development & Design for Businesses in India',
  P12: 'Mobile-first business websites, catalogues and portals, designed around your requirement and delivered remotely for businesses across India.',
  P13: 'Custom Software Development Company in India',
  P14: 'Custom web applications, operational portals, inventory tracking and workflow automation, built around your workflow and delivered remotely across India.',
  P15: 'AI Chatbot for Business Websites in India',
  P15b: 'AI assistant trained only on your approved business content. It answers customer questions with source citations, captures leads and hands off to WhatsApp.',
  P16: 'Custom websites, portals & local SEO for businesses across India.',
  P17: 'Delivered across India',
  P18: 'Website Development & Design',
  P19a: 'Arthos Invoice Studio — Local-First GST Invoicing',
  P19b: 'GST-aware invoicing, collections tracking and price history for small businesses, with your data stored locally on your computer. Arthos Cloud is planned.',
  P20: 'On our homepage, your browser may store small settings on your device: whether you paused the moving background and when the assistant invitation was last shown. They contain no personal data, are never sent to us, and you can clear them in your browser settings.',
};
const SUF = ' | SAURIK IT';
out.copy = P;

const { COMPANY_INFO, COMPANY_LOCATION, ON_SITE_SUPPORT } = await import(pathToFileURL(path.join(repo, 'src/data/companyData.js')).href);
const home = await import(pathToFileURL(path.join(repo, 'src/data/homepageContent.js')).href);
const lower = await import(pathToFileURL(path.join(repo, 'src/data/homepageLowerContent.js')).href);

const files = walk(DIST);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const idx = read(path.join(DIST, 'index.html'));
const idxMain = mainOf(idx);
const idxHead = headOf(idx);

// ---------- TC-01 (AC-01) ----------
{
  R('TC-01', 'exactly one <main>', (idx.match(/<main[\s>]/g) || []).length === 1);
  const t = textOf(idxMain);
  R('TC-01', 'C-02 intro equals src/data value', t.includes(home.HOMEPAGE_HERO.intro), home.HOMEPAGE_HERO.intro);
  R('TC-01', 'hero action /hardware "IT Infrastructure & Support"', /<a[^>]*data-placement="hero"[^>]*href="\/hardware"[^>]*>IT Infrastructure &amp; Support/.test(idxMain));
  R('TC-01', 'hero action /software "Software & AI"', /<a[^>]*data-placement="hero"[^>]*href="\/software"[^>]*>Software &amp; AI/.test(idxMain));
  for (const c of home.HOMEPAGE_DIVISION_CARDS) R('TC-01', `card ${c.id} link ${c.to} with accessible name`, idxMain.includes(`aria-label="${c.accessibleName.replace(/&/g, '&amp;')}" href="${c.to}"`) || idxMain.includes(`aria-label="${c.accessibleName.replace(/&/g, '&amp;')}"`) && idxMain.includes(`href="${c.to}"`), c.accessibleName);
  for (const s of home.HOMEPAGE_STRIP) R('TC-01', `strip item "${s}"`, idxMain.includes(`>${s}</li>`));
  R('TC-01', 'h2 "Why businesses choose SAURIK IT"', /<h2[^>]*id="home-reasons-title"[^>]*>Why businesses choose <span[^>]*>SAURIK IT<\/span><\/h2>/.test(idxMain));
  const ids = ['who-we-work-with-heading', 'service-paths-heading', 'how-we-work-heading', 'example-heading', 'about-saurik-it-heading', 'start-enquiry-heading'];
  const offs = ids.map((id) => ({ id, n: (idxMain.match(new RegExp(`id="${id}"`, 'g')) || []).length, at: idxMain.indexOf(`id="${id}"`) }));
  R('TC-01', 'six section heading ids once each', offs.every((o) => o.n === 1), offs);
  R('TC-01', 'section heading ids strictly increasing', offs.every((o, i) => i === 0 || o.at > offs[i - 1].at));
  const retired = ['Software, Field-Team Tools and IT Services in Tripura', 'Explore Saurik Track', 'Direct founder engineering', 'Spoofing', 'Tamper', 'Engineered for', 'Tripura &amp; Northeast deployment', 'Tripura & Northeast deployment'];
  const decMain = dec(idxMain);
  const hits = retired.filter((s) => idxMain.includes(s) || decMain.includes(s));
  R('TC-01', 'none of the AC-01 retired strings (raw and decoded)', hits.length === 0, hits);
  out.indexMainSha256 = sha(idxMain); out.indexMainChars = idxMain.length; out.indexMainBytes = Buffer.byteLength(idxMain);
}

// ---------- TC-02 step 5 (built HTML h1) ----------
{
  const h1s = [...idx.matchAll(/<h1[\s\S]*?<\/h1>/g)].map((m) => m[0]);
  const t = h1s[0] ? textOf(h1s[0]) : '';
  R('TC-02', 'built HTML: exactly one h1', h1s.length === 1, h1s.length);
  R('TC-02', 'built h1 starts with P-03 and ends with P-04', t.startsWith(P.P03) && t.endsWith(P.P04), t);
  R('TC-02', 'built h1 has whitespace separator between India. and Infrastructure', /India\.<\/span><\/span> <span/.test(h1s[0] || ''), (h1s[0] || '').replace(/ class="[^"]*"/g, ''));
}

// ---------- TC-05 step 1 / TC-27 (head of dist/index.html and source index.html) ----------
const expectHome = { title: P.P01 + SUF, description: P.P02, robots: 'index,follow', canonical: 'https://www.saurikit.in/', ogTitle: P.P01 + SUF, ogDescription: P.P02, ogUrl: 'https://www.saurikit.in/', ogImage: 'https://www.saurikit.in/og-image.png', twTitle: P.P01 + SUF, twDescription: P.P02, twUrl: 'https://www.saurikit.in/' };
{
  const m = metaVals(idxHead);
  for (const [k, v] of Object.entries(expectHome)) R('TC-05', `built / head ${k} once and = expected`, m[k].length === 1 && m[k][0] === v, m[k]);
  R('TC-05', 'built / head has no "Homepage Design Preview" / noindex', !/Homepage Design Preview|noindex/i.test(idxHead));
  const src = read(path.join(repo, 'index.html'));
  const sm = metaVals(headOf(src));
  for (const k of ['title', 'description', 'ogTitle', 'ogDescription', 'twTitle', 'twDescription']) R('TC-27', `source index.html ${k} = AC-05 value and = dist/index.html`, sm[k].length === 1 && sm[k][0] === expectHome[k] && sm[k][0] === m[k][0], sm[k]);
}

// ---------- TC-06 / TC-29 (JSON-LD) ----------
const BANNED_KEYS = ['aggregateRating', 'review', 'award', 'openingHours', 'openingHoursSpecification', 'priceRange', 'geo', 'streetAddress', 'postalCode', 'sameAs', 'availableLanguage'];
function checkLd(tc, label, html) {
  const blocks = jsonld(headOf(html));
  R(tc, `${label}: one JSON-LD block in <head>`, blocks.length === 1, blocks.length);
  let doc; try { doc = JSON.parse(blocks[0].raw); R(tc, `${label}: parses`, true); } catch (e) { R(tc, `${label}: parses`, false, e.message); return null; }
  const g = doc['@graph'] || [doc];
  const org = g.find((n) => n['@type'] === 'Organization'); const lb = g.find((n) => n['@type'] === 'LocalBusiness'); const ws = g.find((n) => n['@type'] === 'WebSite');
  const tel = '+91' + String(COMPANY_INFO.phone).replace(/\D/g, '').slice(-10);
  R(tc, `${label}: Organization @id #organization, name=legalName, email, telephone`, org && org['@id'].endsWith('#organization') && org.name === COMPANY_INFO.legalName && org.name === 'SAURIK IT Private Limited' && org.email === COMPANY_INFO.email && org.email === 'contact@saurikit.in' && org.telephone === '+919862087157' && org.telephone === tel && org.url && org.logo, { org, tel });
  const cp = org && (Array.isArray(org.contactPoint) ? org.contactPoint : [org.contactPoint]).filter(Boolean);
  R(tc, `${label}: exactly one contactPoint (customer service, tel, email, areaServed IN)`, cp && cp.length === 1 && cp[0].contactType === 'customer service' && cp[0].telephone === '+919862087157' && cp[0].email === 'contact@saurikit.in' && cp[0].areaServed === 'IN', cp);
  const addrKeys = lb && Object.keys(lb.address || {}).filter((k) => k !== '@type').sort();
  R(tc, `${label}: LocalBusiness linked to Organization @id, name/url/tel/email`, lb && lb['@id'].endsWith('#localbusiness') && JSON.stringify(lb).includes(org['@id']) && lb.name && lb.url && lb.telephone === '+919862087157' && lb.email === 'contact@saurikit.in', lb);
  R(tc, `${label}: LocalBusiness address only Agartala/Tripura/IN (= COMPANY_LOCATION)`, lb && JSON.stringify(addrKeys) === JSON.stringify(['addressCountry', 'addressLocality', 'addressRegion']) && lb.address.addressLocality === 'Agartala' && lb.address.addressRegion === 'Tripura' && lb.address.addressCountry === 'IN' && JSON.stringify(COMPANY_LOCATION).includes('Agartala') && JSON.stringify(COMPANY_LOCATION).includes('Tripura'), { address: lb && lb.address, COMPANY_LOCATION });
  const as = lb && (Array.isArray(lb.areaServed) ? lb.areaServed : [lb.areaServed]);
  R(tc, `${label}: LocalBusiness areaServed names Tripura only (= ON_SITE_SUPPORT.regions)`, as && as.length === 1 && (as[0] === 'Tripura' || as[0].name === 'Tripura') && JSON.stringify(ON_SITE_SUPPORT.regions) === '["Tripura"]', as);
  const keys = []; const strs = [];
  (function w(o) { if (Array.isArray(o)) return o.forEach(w); if (o && typeof o === 'object') { for (const [k, v] of Object.entries(o)) { keys.push(k); w(v); } } else if (typeof o === 'string') strs.push(o); })(doc);
  const bk = keys.filter((k) => BANNED_KEYS.includes(k));
  R(tc, `${label}: no banned keys at any depth`, bk.length === 0, bk);
  R(tc, `${label}: no Northeast/Assam value`, !strs.some((s) => /northeast|assam/i.test(s)));
  return { doc, ws };
}
const ldHome = checkLd('TC-06', '/', idx);
{
  const preIdx = read(path.join(BEFORE, 'index.html'));
  const preDoc = JSON.parse(jsonld(headOf(preIdx))[0].raw);
  const preWs = (preDoc['@graph'] || [preDoc]).find((n) => n['@type'] === 'WebSite');
  R('TC-06', 'WebSite node equals pre-change node', ldHome && JSON.stringify(ldHome.ws) === JSON.stringify(preWs), { now: ldHome && ldHome.ws, pre: preWs });
  out.preJsonLd = preDoc;
  const inMain = jsonld(idxMain);
  R('TC-06', 'no JSON-LD inside / <main> (no duplication in built HTML)', inMain.length === 0, inMain.length);
}
{
  const ref = JSON.stringify(ldHome && ldHome.doc);
  const per = {};
  for (const f of htmlFiles) {
    const r = rel(DIST, f); const h = read(f); const b = jsonld(headOf(h));
    if (!b.length) { per[r] = 'no head JSON-LD'; continue; }
    let same = false; try { same = JSON.stringify(JSON.parse(b[0].raw)) === ref; } catch {}
    per[r] = same ? 'identical' : 'DIFFERENT';
  }
  out.jsonldPerRoute = per;
  for (const r of ['software/index.html', 'hardware/index.html', 'contact/index.html']) { R('TC-29', `${r}: JSON-LD identical to /`, per[r] === 'identical', per[r]); checkLd('TC-29', r, read(path.join(DIST, r))); }
  const templated = Object.entries(per).filter(([r]) => !/^(track|arthos)\/|google/.test(r));
  R('TC-29', `all ${templated.length} templated routes identical (info)`, templated.every(([, v]) => v === 'identical'), per);
}

// ---------- TC-08 (AC-08) ----------
{
  const bad = ['homepage-preview', 'homepage-preview.html', 'hardware.html', 'software.html'].filter((p) => fs.existsSync(path.join(DIST, p)));
  R('TC-08', 'no dist/homepage-preview/, homepage-preview.html, hardware.html, software.html', bad.length === 0, bad);
  const routes = ['/', '/software', '/hardware', '/about', '/contact', '/privacy', '/terms', '/refund-policy', '/ai-chatbot', '/services/website-development', '/services/cctv-installation', '/services/custom-software', '/use-cases', '/use-cases/fmcg-demand-planning', '/use-cases/manufacturing-demand-planning', '/use-cases/apparel-demand-planning', '/404'];
  const map = routes.map((r) => (r === '/' ? 'index.html' : r === '/404' ? '404.html' : r.slice(1) + '/index.html'));
  const missing = map.filter((m) => !fs.existsSync(path.join(DIST, m)));
  const rendered = map.filter((m) => fs.existsSync(path.join(DIST, m)) && /<main[\s>]/.test(read(path.join(DIST, m))));
  R('TC-08', '17 prerendered routes (16 CLAUDE.md content routes + /404) present with SSR <main>', missing.length === 0 && rendered.length === 17, { missing, rendered: rendered.length });
  out.htmlFiles = htmlFiles.map((f) => rel(DIST, f));
  const grepRoots = ['src', 'scripts', 'public', 'index.html', 'vite.config.js'];
  const hits = [];
  for (const g of grepRoots) { const p = path.join(repo, g); const fl = fs.statSync(p).isDirectory() ? walk(p) : [p]; for (const f of fl) { if (/\.(png|jpe?g|webp|woff2?|ico|mp4|webm)$/i.test(f)) continue; const s = read(f); s.split('\n').forEach((l, i) => { if (/HOMEPAGE_PREVIEW|homepage[-_]?preview/i.test(l)) hits.push(`${rel(repo, f)}:${i + 1}`); }); } }
  R('TC-08', 'grep HOMEPAGE_PREVIEW|homepage[-_]?preview (case-insensitive) over src, scripts, public, index.html, vite.config.js', hits.length === 0, hits);
  const nf = read(path.join(DIST, '404.html')); const nm = metaVals(headOf(nf));
  R('TC-08', 'dist/404.html robots noindex,follow, canonical /404', nm.robots[0] === 'noindex,follow' && /\/404$/.test(nm.canonical[0]), nm);
}

// ---------- TC-09 step 2 (no /homepage-preview/ reference in output) ----------
{
  const refs = files.filter((f) => /\.(html|js|css|xml|txt)$/.test(f) && read(f).includes('/homepage-preview')).map((f) => rel(DIST, f));
  R('TC-09', 'no "/homepage-preview" in any dist html/js/css/xml/txt', refs.length === 0, refs);
  const homeUrls = [...idx.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]).filter((u) => u.startsWith('/'));
  out.homeLocalUrls = [...new Set(homeUrls)];
}

// ---------- TC-10 step 4 (retired unique strings in all dist html/js/css) ----------
{
  const uniq = ['Software, Field-Team Tools and IT Services in Tripura', 'Direct founder engineering', 'Tripura & Northeast deployment', 'Tripura &amp; Northeast deployment', 'Rubber & Bamboo Processing', 'Rubber &amp; Bamboo Processing', 'Hardware & Regional Support', 'Hardware &amp; Regional Support', 'home-heading'];
  const hits = [];
  for (const f of files.filter((x) => /\.(html|js|css)$/.test(x))) { const s = read(f); for (const u of uniq) { if (u === 'home-heading' ? /["'#]home-heading["'\s]/.test(s) : s.includes(u)) hits.push(`${rel(DIST, f)}: ${u}`); } }
  R('TC-10', 'retired unique strings absent from all dist HTML/JS/CSS', hits.length === 0, hits);
  // archive/ convention
  const arch = fs.existsSync(path.join(repo, 'archive/homepage-v1')) ? walk(path.join(repo, 'archive/homepage-v1')).map((f) => rel(repo, f)) : [];
  R('TC-10', 'archive/homepage-v1 holds Home.jsx and README.md', arch.includes('archive/homepage-v1/Home.jsx') && arch.includes('archive/homepage-v1/README.md'), arch);
  const srcImports = walk(path.join(repo, 'src')).filter((f) => /archive\/|homepage-v1/.test(read(f))).map((f) => rel(repo, f));
  R('TC-10', 'no src/ file references archive/ or homepage-v1', srcImports.length === 0, srcImports);
  const old = fs.existsSync(path.join(repo, 'archive/homepage-v1/Home.jsx')) ? read(path.join(repo, 'archive/homepage-v1/Home.jsx')) : '';
  R('TC-10', 'archived Home.jsx is the old implementation (contains retired strings)', old.includes('Direct founder engineering') || old.includes('Software, Field-Team Tools'), old.length);
}

// ---------- TC-11 steps 5-6 ----------
{
  const cb = files.filter((f) => /closing-band/i.test(rel(DIST, f))).map((f) => rel(DIST, f));
  R('TC-11', 'no closing-band* file anywhere in dist', cb.length === 0, cb);
  R('TC-11', 'no dist/media directory', !fs.existsSync(path.join(DIST, 'media')));
  const refs = {};
  for (const f of files.filter((x) => /\.(html|js|css)$/.test(x))) { const s = read(f); const m = s.match(/[^"'`\s]{0,40}closing-band[^"'`\s]{0,40}/g); if (m) refs[rel(DIST, f)] = [...new Set(m)]; }
  out.closingBandRefs = refs;
  R('TC-11', 'no closing-band reference in any dist HTML', !Object.keys(refs).some((k) => k.endsWith('.html')), Object.keys(refs));
  R('TC-11', 'closing-band string refs in dist JS (recorded, judged in task.md)', true, refs);
  const reg = lower.HOMEPAGE_LOWER_IMAGE_REGISTER.map((e) => e.id);
  R('TC-11', 'exported HOMEPAGE_LOWER_IMAGE_REGISTER has no VID-01/VID-02', !reg.includes('VID-01') && !reg.includes('VID-02'), reg);
  R('TC-11', 'CLOSING_VIDEO_ENABLED === false and hasClosingVideo() === false', lower.CLOSING_VIDEO_ENABLED === false && lower.hasClosingVideo() === false);
  R('TC-11', 'built / <main> has no <video> and no "Pause background video"', !/<video/i.test(idxMain) && !/Pause background video/i.test(idx));
}

// ---------- TC-12 step 1 (built privacy) ----------
{
  const pv = read(path.join(DIST, 'privacy/index.html'));
  const pm = textOf(mainOf(pv));
  R('TC-12', 'built /privacy contains P-20 verbatim (after whitespace normalisation)', pm.includes(P.P20));
  R('TC-12', 'built /privacy has no video clause', !/background video/i.test(pm));
  const sec = (mainOf(pv).match(/<section[^>]*id="website-privacy"[\s\S]*?<\/section>/) || [''])[0];
  R('TC-12', 'P-20 is the last <p> of section#website-privacy, after the analytics label', /<\/label><p[^>]*>On our homepage[\s\S]*?<\/p><\/section>$/.test(sec), sec.slice(-400));
  out.p20Apostrophes = (pm.match(/On our homepage[^.]*\./) || [''])[0];
}

// ---------- TC-13 (AC-13) isolation ----------
{
  const per = {};
  const beforeHtml = walk(BEFORE).filter((f) => f.endsWith('.html')).map((f) => rel(BEFORE, f)).sort();
  const afterHtml = htmlFiles.map((f) => rel(DIST, f)).sort();
  R('TC-13', 'same HTML file set before and after', JSON.stringify(beforeHtml) === JSON.stringify(afterHtml), { beforeHtml, afterHtml });
  const norm = (s) => s.replace(/\/assets\/index-[A-Za-z0-9_-]+\.(js|css)/g, '/assets/index-HASH.$1');
  const tokens = (s) => s.split(/(?=<)/);
  function diffHunks(a, b) {
    const A = tokens(a), B = tokens(b);
    let p = 0; while (p < A.length && p < B.length && A[p] === B[p]) p++;
    let s = 0; while (s < A.length - p && s < B.length - p && A[A.length - 1 - s] === B[B.length - 1 - s]) s++;
    const a2 = A.slice(p, A.length - s), b2 = B.slice(p, B.length - s);
    const n = a2.length, m = b2.length; if (n * m > 4e7) return [{ del: a2.join(''), add: b2.join('') }];
    const L = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a2[i] === b2[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const hunks = []; let i = 0, j = 0, cur = null;
    while (i < n || j < m) {
      if (i < n && j < m && a2[i] === b2[j]) { if (cur) { hunks.push(cur); cur = null; } i++; j++; }
      else if (j < m && (i === n || L[i][j + 1] >= L[i + 1][j])) { (cur ||= { del: '', add: '' }).add += b2[j++]; }
      else { (cur ||= { del: '', add: '' }).del += a2[i++]; }
    }
    if (cur) hunks.push(cur);
    return hunks;
  }
  const META_ROUTES = new Set(['hardware/index.html', 'services/website-development/index.html', 'services/custom-software/index.html', 'ai-chatbot/index.html', 'arthos/index.html']);
  function classify(route, h) {
    const t = h.del + '\n' + h.add;
    if (/application\/ld\+json|"@type"|"@context"|"@graph"|"@id"|availableLanguage|areaServed|contactPoint|addressLocality|"name":|"url":|"telephone"|"email"|"logo"|ImageObject|LocalBusiness|PostalAddress|parentOrganization|"publisher"|^\s*[{}\[\],\s]*$/.test(t) && !/<(title|meta|main|header|footer|nav|a |p |h2)/.test(h.add.replace(/<script type="application\/ld\+json">/, ''))) return 'JSON-LD (B-3)';
    if (/<title>|<meta (name|property)="(description|og:title|og:description|twitter:title|twitter:description)"/.test(t)) return META_ROUTES.has(route) ? 'metadata (B-4/B-7/B-8)' : 'METADATA ON NON-B ROUTE';
    if (/Northeast India|businesses across India\.|Delivered across India/.test(t)) return 'header P-16/P-17 (B-5)';
    if (/id="menu-title"|<h2|<\/h2>|<p id="menu-title"|<\/p>/.test(t) && /menu-title|Navigation/.test(t + h.del)) return 'header menu-title h2->p (B-5)';
    if (/Website Development &amp; Design|\(Tripura\)/.test(t)) return 'footer P-18 (B-6)';
    if (/assets\/index-HASH/.test(t)) return 'bundle name';
    return 'UNCLASSIFIED';
  }
  for (const r of afterHtml) {
    const a = read(path.join(BEFORE, r)); const b = read(path.join(DIST, r));
    const ma = mainOf(a), mb = mainOf(b);
    const rec = { mainBefore: ma ? sha(ma) : null, mainAfter: mb ? sha(mb) : null, fullBefore: sha(a), fullAfter: sha(b) };
    rec.mainEqual = rec.mainBefore === rec.mainAfter;
    const hunks = diffHunks(norm(a), norm(b)).map((h) => ({ ...h, cat: null }));
    // Separate in-<main> hunks for / and /privacy.
    for (const h of hunks) h.cat = classify(r, h);
    rec.hunks = hunks.map((h) => ({ cat: h.cat, del: h.del.slice(0, 300), add: h.add.slice(0, 300), delLen: h.del.length, addLen: h.add.length }));
    rec.categories = [...new Set(hunks.map((h) => h.cat))];
    per[r] = rec;
  }
  out.isolation = per;
  const others = Object.entries(per).filter(([r]) => r !== 'index.html' && r !== 'privacy/index.html');
  R('TC-13', `<main> SHA-256 equal to baseline on every other HTML file (${others.length})`, others.every(([, v]) => v.mainEqual), others.filter(([, v]) => !v.mainEqual).map(([r]) => r));
  R('TC-13', '/ and /privacy <main> changed (expected)', !per['index.html'].mainEqual && !per['privacy/index.html'].mainEqual);
  const uncls = others.flatMap(([r, v]) => v.hunks.filter((h) => /UNCLASSIFIED|NON-B/.test(h.cat)).map((h) => ({ r, ...h })));
  R('TC-13', 'every full-HTML hunk on other routes falls in an NFR-03 category', uncls.length === 0, uncls.slice(0, 20));
  // privacy main diff = only P-20
  const pa = mainOf(read(path.join(BEFORE, 'privacy/index.html'))), pb = mainOf(read(path.join(DIST, 'privacy/index.html')));
  const ph = diffHunks(pa, pb);
  R('TC-13', '/privacy <main> diff is only the P-20 paragraph', ph.length === 1 && ph[0].del === '' && /^<p[^>]*>On our homepage[\s\S]*<\/p>$/.test(ph[0].add), ph.map((h) => ({ del: h.del.slice(0, 200), add: h.add.slice(0, 400) })));
  const summary = Object.fromEntries(Object.entries(per).map(([r, v]) => [r, { mainEqual: v.mainEqual, categories: v.categories, hunks: v.hunks.length }]));
  out.isolationSummary = summary;
}

// ---------- TC-18 (AC-16) ----------
{
  const T = path.join(process.env.TEMP, 'saurik-feat007-before');
  const pairs = [['public/sitemap.xml', path.join(repo, 'public/sitemap.xml'), path.join(T, 'sitemap.xml')], ['public/robots.txt', path.join(repo, 'public/robots.txt'), path.join(T, 'robots.txt')], ['dist/sitemap.xml', path.join(DIST, 'sitemap.xml'), path.join(BEFORE, 'sitemap.xml')], ['dist/robots.txt (info)', path.join(DIST, 'robots.txt'), path.join(BEFORE, 'robots.txt')]];
  for (const [n, a, b] of pairs) { const x = sha(read(a)), y = sha(read(b)); R('TC-18', `${n} byte-identical to pre-change`, x === y, { now: x, pre: y }); }
  const locs = [...read(path.join(DIST, 'sitemap.xml')).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  R('TC-18', '18 <loc> entries incl. https://www.saurikit.in/ and no preview', locs.length === 18 && locs.includes('https://www.saurikit.in/') && !locs.some((l) => /preview/.test(l)), locs);
}

// ---------- TC-19 (AC-17) scope per QA-Q1 / PR-10 ----------
{
  const scopeText = (html) => {
    const parts = [textOf(html)];
    for (const m of html.matchAll(/\s(?:content|alt|title|aria-label)="([^"]*)"/g)) parts.push(dec(m[1]));
    for (const b of jsonld(html)) { try { (function w(o) { if (Array.isArray(o)) o.forEach(w); else if (o && typeof o === 'object') Object.values(o).forEach(w); else if (typeof o === 'string') parts.push(o); })(JSON.parse(b.raw)); } catch {} }
    return parts.join('\n');
  };
  const s = scopeText(idxHead.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, (m) => m) ) + '\n' + scopeText(idxMain);
  const terms = [['Northeast', /northeast/i], ['Assam', /assam/i], ['24/7', /24\/7/], ['guarantee', /guarantee/i], ['best', /\bbest\b/i], ['leading', /\bleading\b/i], ['#1', /(^|\W)#1\b/], ['trusted by', /trusted by/i], ['hosting', /hosting/i], ['rental', /rental/i], ['networking', /networking/i], ['networks', /networks/i], ['Spoofing', /spoofing/i], ['Tamper', /tamper/i]];
  const hits = terms.filter(([, re]) => re.test(s)).map(([n]) => n);
  R('TC-19', 'no AC-17 banned term in <head> + <main> (PR-10 scope)', hits.length === 0, hits);
  // raw (unscoped) info search
  const raw = idxHead + idxMain; out.tc19RawHits = terms.filter(([, re]) => re.test(raw)).map(([n]) => n);
  const mainText = textOf(idxMain);
  const sentences = mainText.split(/(?<=[.!?])\s+/);
  const onsite = sentences.filter((x) => /on-site/i.test(x));
  R('TC-19', 'every "on-site" sentence in <main> also says Tripura', onsite.every((x) => /Tripura/.test(x)), onsite);
  const headDescOnsite = metaVals(idxHead).description[0];
  R('TC-19', 'head description on-site sentence also says Tripura', !/on-site/i.test(headDescOnsite) || /on-site[^.]*Tripura|Tripura[^.]*on-site/.test(headDescOnsite));
  const n48 = (mainText.match(/48 working hours/g) || []).length;
  R('TC-19', '"48 working hours" exactly once in <main>', n48 === 1, n48);
  const emo = (idxHead + idxMain).match(/\p{Extended_Pictographic}/gu) || [];
  R('TC-19', 'no emoji (Extended_Pictographic) in head/main', emo.length === 0, emo);
  out.homeMainText = mainText;
}

// ---------- TC-22 step 1 / TC-23 ----------
{
  const exp = {
    'hardware/index.html': { description: P.P10 },
    'services/website-development/index.html': { title: P.P11 + SUF, description: P.P12 },
    'services/custom-software/index.html': { title: P.P13 + SUF, description: P.P14 },
    'ai-chatbot/index.html': { title: P.P15 + SUF, description: P.P15b },
    'arthos/index.html': { title: P.P19a + SUF, description: P.P19b },
  };
  const table = {};
  for (const [r, e] of Object.entries(exp)) {
    const m = metaVals(headOf(read(path.join(DIST, r))));
    table[r] = m;
    if (e.title) for (const k of ['title', 'ogTitle', 'twTitle']) R('TC-22', `${r} ${k} once = expected`, m[k].length === 1 && m[k][0] === e.title, m[k]);
    for (const k of ['description', 'ogDescription', 'twDescription']) R('TC-22', `${r} ${k} once = expected`, m[k].length === 1 && m[k][0] === e.description, m[k]);
  }
  const preHw = metaVals(headOf(read(path.join(BEFORE, 'hardware/index.html'))));
  R('TC-22', '/hardware title unchanged vs baseline (and og/twitter titles)', JSON.stringify([table['hardware/index.html'].title, table['hardware/index.html'].ogTitle, table['hardware/index.html'].twTitle]) === JSON.stringify([preHw.title, preHw.ogTitle, preHw.twTitle]), { now: table['hardware/index.html'].title, pre: preHw.title });
  out.tc22Built = table;
  const headHits = [];
  for (const f of htmlFiles) { const h = headOf(read(f)); for (const [n, re] of [['Northeast', /northeast/i], ['Assam', /assam/i], ['CCTV networks', /cctv networks/i], ['Cloud editions', /cloud editions/i], ['24/7', /24\/7/]]) if (re.test(h)) headHits.push(`${rel(DIST, f)}: ${n}`); }
  R('TC-23', 'no banned term in <head> of any dist HTML', headHits.length === 0, headHits);
  const pm = read(path.join(repo, 'src/components/PageMetadata.jsx'));
  const blk = pm.slice(pm.indexOf('PAGE_METADATA'), pm.indexOf('};', pm.indexOf('PAGE_METADATA')) + 2);
  const srcHits = [['Northeast', /northeast/i], ['Assam', /assam/i], ['CCTV networks', /cctv networks/i], ['Cloud editions', /cloud editions/i], ['24/7', /24\/7/]].filter(([, re]) => re.test(blk) || re.test(headOf(read(path.join(repo, 'index.html'))))).map(([n]) => n);
  R('TC-23', 'no banned term in PAGE_METADATA or source index.html head', srcHits.length === 0, { srcHits, blockLen: blk.length });
  const tt = ['software/index.html', 'services/website-development/index.html', 'services/custom-software/index.html', 'ai-chatbot/index.html'].map((r) => [r, metaVals(headOf(read(path.join(DIST, r)))).title[0]]);
  R('TC-23', 'no title of /software, website-dev, custom-software, ai-chatbot ends "in Tripura"', tt.every(([, t]) => !/in Tripura( \| SAURIK IT)?$/i.test(t)), tt);
}

// ---------- TC-24 step 3 (built JS) ----------
{
  const js = files.filter((f) => f.endsWith('.js') && f.includes('assets'));
  const s = js.map(read).join('\n');
  R('TC-24', 'built JS has no "Tripura & Northeast India" in header copy', !s.includes('portals & local SEO for Tripura & Northeast India') && !/"Tripura & Northeast India"/.test(s));
  const ne = (s.match(/[^"'`]{0,60}Northeast[^"'`]{0,60}/gi) || []);
  out.tc24NortheastInJs = ne;
  R('TC-24', 'built JS contains P-16 and P-17', s.includes(P.P16) && s.includes(P.P17));
  // same check on the pre-change bundle for comparison
  const pjs = walk(path.join(BEFORE, 'assets')).filter((f) => f.endsWith('.js')).map(read).join('\n');
  out.tc24NortheastInPreJs = (pjs.match(/[^"'`]{0,60}Northeast[^"'`]{0,60}/gi) || []);
}

// ---------- TC-25 step 1 / TC-26 built ----------
{
  const rows = {};
  for (const f of htmlFiles) {
    const h = read(f); if (!/<main[\s>]/.test(h)) continue;
    const r = rel(DIST, f);
    const heads = [...h.matchAll(/<h([1-6])\b[^>]*>/g)].map((m) => ({ l: +m[1], at: m.index }));
    const firstH1 = heads.find((x) => x.l === 1);
    const hdrA = h.indexOf('<header'), hdrB = h.indexOf('</header>');
    const inHeaderBefore = heads.filter((x) => x.at > hdrA && x.at < hdrB && (!firstH1 || x.at < firstH1.at));
    const beforeMain = heads.filter((x) => x.at < h.indexOf('<main'));
    rows[r] = { first: heads[0] && heads[0].l, h1count: heads.filter((x) => x.l === 1).length, headerHeadingsBeforeH1: inHeaderBefore.length, headingsBeforeMain: beforeMain.length, menuTitle: (h.match(/<(\w+) id="menu-title"/) || [])[1] || null };
  }
  out.tc25 = rows;
  R('TC-25', 'no heading inside <header> before the first h1, on every prerendered route', Object.values(rows).every((v) => v.headerHeadingsBeforeH1 === 0), rows);
  R('TC-25', 'on /, first heading in document order is the h1', rows['index.html'].first === 1);
  R('TC-25', 'menu-title is a <p> where present in SSR HTML (info)', Object.values(rows).every((v) => v.menuTitle === null || v.menuTitle === 'p'), [...new Set(Object.values(rows).map((v) => v.menuTitle))]);
  const ft = {};
  for (const r of ['index.html', 'software/index.html', 'privacy/index.html', '404.html']) {
    const h = read(path.join(DIST, r)); const foot = h.slice(h.indexOf('<footer'), h.indexOf('</footer>'));
    const a = [...foot.matchAll(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({ href: m[1], text: textOf(m[2]) })).filter((x) => /Website Development/.test(x.text));
    ft[r] = a;
  }
  out.tc26 = ft;
  R('TC-26', 'footer link "Website Development & Design" -> /services/website-development on /, /software, /privacy, 404 (built)', Object.values(ft).every((a) => a.length === 1 && a[0].text === P.P18 && a[0].href === '/services/website-development'), ft);
}

const all = Object.entries(out.results).map(([tc, rs]) => ({ tc, total: rs.length, failed: rs.filter((r) => !r.pass).map((r) => r.name) }));
out.summary = all;
fs.writeFileSync(path.join(here, 'static-checks-results.json'), JSON.stringify(out, null, 2));
for (const s of all) console.log(`${s.tc}: ${s.total - s.failed.length}/${s.total}${s.failed.length ? '  FAILED: ' + s.failed.join(' | ') : ''}`);
