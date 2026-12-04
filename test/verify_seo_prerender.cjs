const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');

console.log('=== RUNNING SEO & STATIC PRERENDER VERIFICATION SUITE ===\n');

// 1. Check all prerendered static HTML files exist
console.log('1. Checking static prerendered files existence in dist/...');
const expectedHtmlFiles = [
  'index.html',
  'software/index.html',
  'hardware/index.html',
  'about/index.html',
  'contact/index.html',
  'privacy/index.html',
  'use-cases/index.html',
  'use-cases/fmcg-demand-planning/index.html',
  'use-cases/manufacturing-demand-planning/index.html',
  'use-cases/apparel-demand-planning/index.html',
  'services/website-development/index.html',
  'services/cctv-installation/index.html',
  'services/custom-software/index.html',
  'ai-chatbot/index.html',
  'terms/index.html',
  'refund-policy/index.html',
  'track/index.html',
  'arthos/index.html',
  '404.html'
];

for (const relPath of expectedHtmlFiles) {
  const fullPath = path.join(dist, relPath);
  assert.equal(fs.existsSync(fullPath), true, `dist/${relPath} must exist`);
  const content = fs.readFileSync(fullPath, 'utf8');
  assert.equal(content.length > 5000, true, `dist/${relPath} must contain substantive content`);
  assert.equal(content.includes('<div id="root"></div>'), false, `dist/${relPath} root div must not be empty`);
  assert.equal(content.includes('wwwsaurikit.com'), false, `dist/${relPath} must not contain stale wwwsaurikit.com domain`);
}
console.log(`  ✔ All ${expectedHtmlFiles.length} static HTML artifacts exist and contain pre-rendered markup.`);

// 2. Check canonical domains and metadata on key pages
console.log('2. Checking canonical URLs and metadata...');
const canonicalChecks = [
  ['index.html', 'https://www.saurikit.in/'],
  ['software/index.html', 'https://www.saurikit.in/software'],
  ['hardware/index.html', 'https://www.saurikit.in/hardware'],
  ['about/index.html', 'https://www.saurikit.in/about'],
  ['contact/index.html', 'https://www.saurikit.in/contact'],
  ['privacy/index.html', 'https://www.saurikit.in/privacy'],
  ['terms/index.html', 'https://www.saurikit.in/terms'],
  ['refund-policy/index.html', 'https://www.saurikit.in/refund-policy'],
  ['use-cases/index.html', 'https://www.saurikit.in/use-cases'],
  ['services/website-development/index.html', 'https://www.saurikit.in/services/website-development'],
  ['services/cctv-installation/index.html', 'https://www.saurikit.in/services/cctv-installation'],
  ['services/custom-software/index.html', 'https://www.saurikit.in/services/custom-software'],
  ['ai-chatbot/index.html', 'https://www.saurikit.in/ai-chatbot'],
  ['track/index.html', 'https://www.saurikit.in/track/'],
  ['arthos/index.html', 'https://www.saurikit.in/arthos/'],
  ['404.html', 'https://www.saurikit.in/404']
];

for (const [file, canonical] of canonicalChecks) {
  const content = fs.readFileSync(path.join(dist, file), 'utf8');
  assert.equal(
    content.includes(`<link rel="canonical" href="${canonical}"`) ||
    content.includes(`<link rel="canonical" href="${canonical}">`),
    true,
    `${file} must have canonical ${canonical}`
  );
}
console.log('  ✔ Canonical URLs strictly aligned to https://www.saurikit.in across all pages.');

// 3. Check robots.txt and sitemap.xml
console.log('3. Checking robots.txt and sitemap.xml...');
const robots = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8');
assert.equal(robots.includes('Sitemap: https://www.saurikit.in/sitemap.xml'), true, 'robots.txt must point to https://www.saurikit.in/sitemap.xml');

const sitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
assert.equal(sitemap.includes('wwwsaurikit.com'), false, 'sitemap.xml must not contain stale wwwsaurikit.com');
assert.equal(sitemap.includes('https://www.saurikit.in/services/website-development'), true);
assert.equal(sitemap.includes('https://www.saurikit.in/services/cctv-installation'), true);
assert.equal(sitemap.includes('https://www.saurikit.in/services/custom-software'), true);
assert.equal(sitemap.includes('https://www.saurikit.in/track/'), true);
assert.equal(sitemap.includes('https://www.saurikit.in/arthos/'), true);
assert.equal(sitemap.includes('https://www.saurikit.in/ai-chatbot'), true);
assert.equal(sitemap.includes('https://www.saurikit.in/terms'), true);
assert.equal(sitemap.includes('https://www.saurikit.in/refund-policy'), true);
console.log('  ✔ robots.txt and sitemap.xml verified.');

// 4. Check Contact page topic flow
console.log('4. Checking contact page topic handling...');
const contactSrc = fs.readFileSync(path.join(root, 'src/pages/Contact.jsx'), 'utf8');
assert.equal(contactSrc.includes('saurik_track'), true, 'Contact.jsx must handle saurik_track topic');
assert.equal(contactSrc.includes('Saurik Track — Field & Fleet ERP'), true, 'Contact.jsx must display Track in dropdown');
assert.equal(contactSrc.includes('30-Day Trial'), true, 'Contact.jsx must describe 30-day trial for Track');
assert.equal(contactSrc.includes('ai_chatbot'), true, 'Contact.jsx must handle ai_chatbot topic');
assert.equal(contactSrc.includes('Saurik AI Chatbot'), true, 'Contact.jsx must display AI Chatbot in dropdown');
console.log('  ✔ Contact page topic flow, trial notice, and AI chatbot topic verified.');


// 5. FEAT-007 (AC-05, B-1): the promoted / head. The approved copy (spec section 8, P-01/P-02) is the oracle.
console.log('5. Checking the / head (FEAT-007 AC-05)...');
const decodeEntities = (value) => value.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const headOf = (html) => html.slice(0, html.indexOf('</head>'));
const tagsFor = (head, attribute, key) => [...head.matchAll(new RegExp(`<meta ${attribute}="${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}" content="([^"]*)"`, 'g'))].map((m) => decodeEntities(m[1]));
const titlesOf = (head) => [...head.matchAll(/<title>([^<]*)<\/title>/g)].map((m) => decodeEntities(m[1]));
function assertHead(html, label, expected) {
  const head = headOf(html);
  const one = (values, name) => { assert.equal(values.length, 1, `${label}: exactly one ${name}`); return values[0]; };
  assert.equal(one(titlesOf(head), '<title>'), expected.title, `${label} <title>`);
  assert.equal(one(tagsFor(head, 'name', 'description'), 'description'), expected.description, `${label} description`);
  assert.equal(one(tagsFor(head, 'property', 'og:title'), 'og:title'), expected.title, `${label} og:title`);
  assert.equal(one(tagsFor(head, 'property', 'og:description'), 'og:description'), expected.description, `${label} og:description`);
  assert.equal(one(tagsFor(head, 'name', 'twitter:title'), 'twitter:title'), expected.title, `${label} twitter:title`);
  assert.equal(one(tagsFor(head, 'name', 'twitter:description'), 'twitter:description'), expected.description, `${label} twitter:description`);
}
const P = {
  homeTitle: 'IT Infrastructure in Tripura, Software & AI Across India | SAURIK IT',
  homeDescription: 'CCTV, intercom and server installation on-site in Tripura, and custom software and AI for businesses across India. Talk to SAURIK IT in Agartala.',
};
const homeHtml = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
assertHead(homeHtml, '/', { title: P.homeTitle, description: P.homeDescription });
const homeHead = headOf(homeHtml);
assert.ok(homeHead.includes('<link rel="canonical" href="https://www.saurikit.in/"'), '/ canonical');
assert.deepEqual(tagsFor(homeHead, 'property', 'og:url'), ['https://www.saurikit.in/']);
assert.deepEqual(tagsFor(homeHead, 'name', 'twitter:url'), ['https://www.saurikit.in/']);
assert.deepEqual(tagsFor(homeHead, 'name', 'robots'), ['index,follow']);
assert.deepEqual(tagsFor(homeHead, 'property', 'og:image'), ['https://www.saurikit.in/og-image.png']);
assert.ok(!homeHtml.includes('Homepage Design Preview') && !/noindex/.test(homeHead), '/ is not the retired preview');
for (const href of ['/services/website-development', '/services/cctv-installation', '/services/custom-software']) {
  assert.ok(homeHtml.includes(`href="${href}"`), `/ still links to ${href} (header or footer)`);
}
assert.equal(homeSrcIsThin(), true, 'src/pages/Home.jsx renders the promoted homepage');
function homeSrcIsThin() {
  const homeSrc = fs.readFileSync(path.join(root, 'src/pages/Home.jsx'), 'utf8');
  return homeSrc.includes("import Homepage from '../components/Homepage'") && !homeSrc.includes('PRIMARY WEDGE');
}
console.log('  ✔ / title, description, og, twitter, canonical, robots and og:image verified.');

// 5b. AC-25 (B-2): the source index.html defaults equal the / values (entity-decoded).
console.log('5b. Checking the source index.html defaults (AC-25)...');
const indexSrc = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assertHead(indexSrc, 'index.html', { title: P.homeTitle, description: P.homeDescription });
console.log('  ✔ index.html defaults match the / head.');

// 5c. AC-20 (B-4, B-7, B-8): other routes' metadata, built head. The approved copy is the oracle.
console.log('5c. Checking Part B metadata on other routes (AC-20)...');
const PART_B = [
  ['hardware/index.html', 'CCTV, Computers & Server Infrastructure | SAURIK IT',
    'Commercial and residential CCTV surveillance, business computer sales and servicing, and server installation and service in Tripura.'],
  ['services/website-development/index.html', 'Website Development & Design for Businesses in India | SAURIK IT',
    'Mobile-first business websites, catalogues and portals, designed around your requirement and delivered remotely for businesses across India.'],
  ['services/custom-software/index.html', 'Custom Software Development Company in India | SAURIK IT',
    'Custom web applications, operational portals, inventory tracking and workflow automation, built around your workflow and delivered remotely across India.'],
  ['ai-chatbot/index.html', 'AI Chatbot for Business Websites in India | SAURIK IT',
    'AI assistant trained only on your approved business content. It answers customer questions with source citations, captures leads and hands off to WhatsApp.'],
  ['arthos/index.html', 'Arthos Invoice Studio — Local-First GST Invoicing | SAURIK IT',
    'GST-aware invoicing, collections tracking and price history for small businesses, with your data stored locally on your computer. Arthos Cloud is planned.'],
];
for (const [file, title, description] of PART_B) {
  assertHead(fs.readFileSync(path.join(dist, file), 'utf8'), file, { title, description });
}
// Client-side navigation uses PAGE_METADATA; it must produce the same values, including the twitter tags (AC-20).
const pageMetadataSrc = fs.readFileSync(path.join(root, 'src/components/PageMetadata.jsx'), 'utf8');
assert.match(pageMetadataSrc, /meta\('twitter:title', document\.title\)/, 'PageMetadata updates twitter:title');
assert.match(pageMetadataSrc, /meta\('twitter:description', description\)/, 'PageMetadata updates twitter:description');
console.log('  ✔ /hardware, website development, custom software, AI chatbot and /arthos/ heads verified.');

// 5d. AC-21: no banned wording in any built head or in the metadata sources.
console.log('5d. Checking site-wide head wording (AC-21)...');
const BANNED_HEAD = /northeast|assam|cctv networks|cloud editions|24\/7/i;
function listHtml(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? listHtml(full) : (entry.name.endsWith('.html') ? [full] : []);
  });
}
const builtHtml = listHtml(dist);
for (const file of builtHtml) {
  const head = headOf(fs.readFileSync(file, 'utf8'));
  const hit = decodeEntities(head).match(BANNED_HEAD);
  assert.ok(!hit, `${path.relative(dist, file)} <head> must not contain "${hit && hit[0]}"`);
}
const metadataBlock = pageMetadataSrc.slice(pageMetadataSrc.indexOf('export const PAGE_METADATA'), pageMetadataSrc.indexOf('export default function'));
assert.ok(!BANNED_HEAD.test(metadataBlock), 'PAGE_METADATA has no banned wording');
assert.ok(!BANNED_HEAD.test(headOf(indexSrc)), 'Source index.html head has no banned wording');
for (const file of ['software/index.html', 'services/website-development/index.html', 'services/custom-software/index.html', 'ai-chatbot/index.html']) {
  const [title] = titlesOf(headOf(fs.readFileSync(path.join(dist, file), 'utf8')));
  assert.doesNotMatch(title, /in Tripura( \| SAURIK IT)?$/i, `${file} title must not end with "in Tripura"`);
}
console.log(`  ✔ ${builtHtml.length} built heads and the metadata sources are clean.`);

// 5e. AC-22, AC-23, AC-24 (B-5, B-6): header lines, menu title and footer label, on every templated route.
console.log('5e. Checking header and footer strings and header heading order (AC-22 to AC-24)...');
const NAV = {
  desktopLine: 'Custom websites, portals & local SEO for businesses across India.',
  mobileLine: 'Delivered across India',
  footerLabel: 'Website Development & Design',
};
const headerSrcNow = fs.readFileSync(path.join(root, 'src/components/Header.jsx'), 'utf8');
const footerSrcNow = fs.readFileSync(path.join(root, 'src/components/Footer.jsx'), 'utf8');
assert.ok(headerSrcNow.includes('SERVICE_NAV_COPY.websiteDevelopment.desktopLine') && headerSrcNow.includes('SERVICE_NAV_COPY.websiteDevelopment.mobileLine'), 'Header lines come from src/data');
assert.ok(footerSrcNow.includes('SERVICE_NAV_COPY.websiteDevelopment.footerLabel'), 'Footer label comes from src/data');
assert.ok(!/northeast/i.test(headerSrcNow) && !/\(Tripura\)/.test(footerSrcNow), 'No "Northeast" in Header.jsx and no "(Tripura)" in Footer.jsx');
const templatedRoutes = expectedHtmlFiles.filter((file) => !['track/index.html', 'arthos/index.html'].includes(file));
for (const file of templatedRoutes) {
  const html = fs.readFileSync(path.join(dist, file), 'utf8');
  const beforeMain = html.slice(0, html.indexOf('<main'));
  assert.ok(html.indexOf('<main') > 0, `${file} has a <main>`);
  assert.doesNotMatch(beforeMain, /<h[1-6][\s>]/, `${file}: no heading before <main> (AC-23)`);
  assert.ok(beforeMain.includes('<p id="menu-title"') && beforeMain.includes('aria-labelledby="menu-title"'), `${file}: the menu title is a <p> naming the dialog`);
  assert.doesNotMatch(decodeEntities(beforeMain), /northeast/i, `${file}: no "Northeast" before <main>`);
  const decoded = decodeEntities(html);
  assert.ok(decoded.includes(NAV.mobileLine), `${file}: mobile Website Development line (P-17)`);
  assert.ok(decoded.includes(`>${NAV.footerLabel}<`), `${file}: footer label (P-18)`);
  assert.ok(!decoded.includes('Website Development & Design (Tripura)'), `${file}: the old footer label is gone`);
}
const jsBundles = fs.readdirSync(path.join(dist, 'assets')).filter((file) => file.endsWith('.js')).map((file) => fs.readFileSync(path.join(dist, 'assets', file), 'utf8')).join('\n');
assert.ok(jsBundles.includes(NAV.desktopLine), 'The desktop Website Development line (P-16) ships in the client bundle');
assert.ok(!jsBundles.includes('local SEO for Tripura'), 'The old desktop line is gone');
console.log(`  ✔ Header/footer strings and heading order verified on ${templatedRoutes.length} templated routes.`);

// 5f. AC-16 (static part): sitemap and robots are copied unchanged.
console.log('5f. Checking sitemap and robots are unchanged copies (AC-16)...');
for (const file of ['sitemap.xml', 'robots.txt']) {
  assert.ok(fs.readFileSync(path.join(dist, file)).equals(fs.readFileSync(path.join(root, 'public', file))), `dist/${file} equals public/${file}`);
}
assert.equal((sitemap.match(/<loc>/g) || []).length, 18, 'sitemap.xml has 18 <loc> entries');
assert.ok(sitemap.includes('<loc>https://www.saurikit.in/</loc>') && !sitemap.includes('homepage-preview'), 'sitemap lists / and no preview');
console.log('  ✔ sitemap.xml (18 entries) and robots.txt verified.');

// 5g. AC-18 (count): the prerender route list has 17 entries and each output exists.
console.log('5g. Checking the prerender route count (AC-18)...');
const prerenderSrc = fs.readFileSync(path.join(root, 'scripts/prerender.js'), 'utf8');
const routeList = prerenderSrc.slice(prerenderSrc.indexOf('const routes = ['), prerenderSrc.indexOf('];', prerenderSrc.indexOf('const routes = [')));
const routes = [...routeList.matchAll(/'([^']+)'/g)].map((m) => m[1]);
assert.equal(routes.length, 17, 'scripts/prerender.js lists 17 routes');
for (const route of routes) {
  const file = route === '/' ? 'index.html' : route === '/404' ? '404.html' : `${route.slice(1)}/index.html`;
  assert.ok(fs.existsSync(path.join(dist, file)), `dist/${file} exists for ${route}`);
}
console.log('  ✔ 17 prerendered routes verified.');

// 6. Check vercel.json configuration
console.log('6. Checking vercel.json routing...');
const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
assert.equal(vercel.cleanUrls, true, 'vercel.json must have cleanUrls enabled');
assert.equal(vercel.outputDirectory, 'dist', 'vercel.json outputDirectory must be dist');
console.log('  ✔ vercel.json routing verified.');

// 7. Check the 4 SEO audit fixes
console.log('7. Checking SEO audit bug fixes (phone link, og:locale, twitter:url, trailing slashes)...');
const contactPrerender = fs.readFileSync(path.join(dist, 'contact/index.html'), 'utf8');
const indexPrerender = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

// Bug 1: Phone link space
assert.equal(contactPrerender.includes('tel:+9198620 87157'), false, 'Contact HTML must not have spaces in tel: URI');
assert.equal(contactPrerender.includes('tel:+919862087157'), true, 'Contact HTML must have valid tel:+919862087157 link');

// Bug 2: og:locale en_IN
assert.equal(contactPrerender.includes('property="og:locale" content="en_IN"'), true, 'Contact HTML must have og:locale en_IN');
assert.equal(indexPrerender.includes('property="og:locale" content="en_IN"'), true, 'Index HTML must have og:locale en_IN');

// Bug 3: twitter:url on /contact
assert.equal(contactPrerender.includes('name="twitter:url" content="https://www.saurikit.in/contact"'), true, 'Contact HTML must have twitter:url matching /contact');

// Bug 4: /track/ and /arthos/ trailing slash alignment
const headerSrc = fs.readFileSync(path.join(root, 'src/components/Header.jsx'), 'utf8');
const footerSrc = fs.readFileSync(path.join(root, 'src/components/Footer.jsx'), 'utf8');
assert.equal(headerSrc.includes('to="/track/"'), true, 'Header must link to canonical /track/');
assert.equal(headerSrc.includes('to="/arthos/"'), true, 'Header must link to canonical /arthos/');
assert.equal(footerSrc.includes('to="/track/"'), true, 'Footer must link to canonical /track/');
assert.equal(footerSrc.includes('to="/arthos/"'), true, 'Footer must link to canonical /arthos/');
console.log('  ✔ All 4 SEO audit fixes verified with zero regressions.');

// 8. Client bundle integrity & App.jsx route import verification
console.log('8. Checking client bundle integrity and route component imports...');
const appSrc = fs.readFileSync(path.join(root, 'src/App.jsx'), 'utf8');
const routeElements = [...appSrc.matchAll(/element=\{<([A-Z][a-zA-Z0-9]+)/g)].map(m => m[1]);
for (const comp of routeElements) {
  assert.equal(
    appSrc.includes(`import ${comp} `) || appSrc.includes(`import ${comp},`) || appSrc.includes(`import { ${comp}`) || appSrc.includes(`const ${comp} =`),
    true,
    `Component <${comp} /> used in App.jsx routes must be imported or declared in App.jsx`
  );
}
assert.equal(fs.existsSync(path.join(root, 'src/components/ErrorBoundary.jsx')), true, 'ErrorBoundary must exist');
const mainSrc = fs.readFileSync(path.join(root, 'src/main.jsx'), 'utf8');
assert.equal(mainSrc.includes('ErrorBoundary'), true, 'src/main.jsx must mount ErrorBoundary');

const assetFiles = fs.readdirSync(path.join(dist, 'assets'));
const jsBundleName = assetFiles.find(f => f.startsWith('index-') && f.endsWith('.js'));
assert.equal(Boolean(jsBundleName), true, 'Client JS bundle index-*.js must exist in dist/assets');
const bundleContent = fs.readFileSync(path.join(dist, 'assets', jsBundleName), 'utf8');
assert.equal(bundleContent.includes('CustomSoftware,{}'), false, 'JS bundle must not contain undeclared CustomSoftware identifier');
console.log('  ✔ Client hydration bundle verified with zero missing component imports and active ErrorBoundary.');


// 9. FEAT-007 (AC-06, AC-27, B-3): JSON-LD values come from src/data/companyData.js and are identical on every route.
(async () => {
  console.log('9. Checking JSON-LD (AC-06, AC-27)...');
  const { pathToFileURL } = require('node:url');
  const { COMPANY_INFO, COMPANY_LOCATION, ON_SITE_SUPPORT } = await import(pathToFileURL(path.join(root, 'src/data/companyData.js')).href);
  const jsonLdOf = (html, label) => {
    // The site JSON-LD lives in <head>; page-specific blocks inside <main> (e.g. /ai-chatbot FAQ) are out of scope.
    const blocks = [...headOf(html).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    assert.equal(blocks.length, 1, `${label}: exactly one JSON-LD block in <head>`);
    return blocks[0];
  };
  const reference = jsonLdOf(fs.readFileSync(path.join(dist, 'index.html'), 'utf8'), '/');
  const telephone = `+91${COMPANY_INFO.phone}`;
  const base = 'https://www.saurikit.in/';
  const nodes = Object.fromEntries(reference['@graph'].map((node) => [node['@type'], node]));
  assert.deepEqual(Object.keys(nodes), ['Organization', 'LocalBusiness', 'WebSite']);
  const organization = nodes.Organization;
  assert.equal(organization['@id'], `${base}#organization`);
  assert.equal(organization.name, COMPANY_INFO.legalName);
  assert.equal(organization.url, base);
  assert.deepEqual(organization.logo, { '@type': 'ImageObject', url: `${base}logo.png` });
  assert.equal(organization.email, COMPANY_INFO.email);
  assert.equal(organization.telephone, telephone);
  assert.equal(telephone, '+919862087157');
  assert.deepEqual(organization.contactPoint, { '@type': 'ContactPoint', contactType: 'customer service', telephone, email: COMPANY_INFO.email, areaServed: 'IN' });
  const localBusiness = nodes.LocalBusiness;
  assert.equal(localBusiness['@id'], `${base}#localbusiness`);
  assert.deepEqual(localBusiness.parentOrganization, { '@id': organization['@id'] });
  assert.equal(localBusiness.name, COMPANY_INFO.legalName);
  assert.equal(localBusiness.url, base);
  assert.equal(localBusiness.telephone, telephone);
  assert.equal(localBusiness.email, COMPANY_INFO.email);
  assert.deepEqual(localBusiness.address, { '@type': 'PostalAddress', addressLocality: COMPANY_LOCATION.city, addressRegion: COMPANY_LOCATION.region, addressCountry: 'IN' });
  assert.deepEqual(ON_SITE_SUPPORT.regions, ['Tripura']);
  assert.deepEqual(localBusiness.areaServed, { '@type': 'AdministrativeArea', name: ON_SITE_SUPPORT.regions[0] });
  assert.deepEqual(nodes.WebSite, { '@type': 'WebSite', '@id': `${base}#website`, url: base, name: 'SAURIK IT', publisher: { '@id': `${base}#organization` } });
  const BANNED_KEYS = ['availableLanguage', 'aggregateRating', 'review', 'award', 'openingHours', 'openingHoursSpecification', 'priceRange', 'geo', 'streetAddress', 'postalCode', 'sameAs'];
  (function walk(value, trail) {
    if (Array.isArray(value)) { value.forEach((item, index) => walk(item, `${trail}[${index}]`)); return; }
    if (value && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) {
        assert.ok(!BANNED_KEYS.includes(key) && !/^openingHours/.test(key), `JSON-LD must not contain ${trail}.${key}`);
        walk(child, `${trail}.${key}`);
      }
      return;
    }
    if (typeof value === 'string') assert.doesNotMatch(value, /northeast|assam/i, `JSON-LD ${trail} must not name Northeast or Assam`);
  })(reference, 'root');
  // AC-27: every templated route carries the identical JSON-LD.
  const templated = expectedHtmlFiles.filter((file) => !['track/index.html', 'arthos/index.html'].includes(file));
  for (const file of templated) {
    assert.deepEqual(jsonLdOf(fs.readFileSync(path.join(dist, file), 'utf8'), file), reference, `${file} JSON-LD equals /`);
  }
  assert.deepEqual(jsonLdOf(fs.readFileSync(path.join(root, 'index.html'), 'utf8'), 'index.html'), reference, 'Source index.html carries the same JSON-LD');
  console.log(`  ✔ Organization, LocalBusiness and WebSite nodes verified against companyData.js on ${templated.length} routes.`);

  console.log('\n=== ALL SEO & STATIC PRERENDER VERIFICATIONS PASSED SUCCESSFULLY! ===\n');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
