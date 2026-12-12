const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// FEAT-007 (ADR-008): successor of test/verify_homepage_preview.cjs. The promoted homepage is checked on the default
// build's dist/index.html; the preview flag, route and aliases are retired. Approved copy stays hardcoded as the oracle.
const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const homeFile = path.join(dist, 'index.html');
const canonical = 'https://www.saurikit.in/';
// FEAT-006 (Gate B G-5/G-6): the HA-02/HA-03 card images and their media pipeline stay removed.
const removedCardAssets = ['ha-02-network-rack', 'ha-03-software-workflow', 'data-homepage-asset', 'Illustrative image'];
const homeFont = 'InterVariable-latin.woff2';
const fontUrl = `/fonts/${homeFont}`;
const fontPreload = `<link rel="preload" href="${fontUrl}" as="font" type="font/woff2" crossorigin=""/>`;
const homeFontMaxBytes = 120 * 1024;
// P-03 (FEAT-007 Gate A, Q1 = A): the H1 intent line, then the unchanged display line (P-04).
const P03 = 'IT infrastructure in Tripura. Software and AI across India.';
// P-20 (FEAT-007 Gate A, Q7, updated 2026-12-07 after removing the living-background pause control).
const P20 = 'On our homepage, your browser may store a small setting on your device recording when the assistant invitation was last shown. It contains no personal data, is never sent to us, and you can clear it in your browser settings.';
const P20_WITH_VIDEO = 'On our homepage, your browser may store small settings on your device: whether you paused the background video and when the assistant invitation was last shown. They contain no personal data, are never sent to us, and you can clear them in your browser settings.';
// The 16 prerendered routes other than / (scripts/prerender.js).
const OTHER_ROUTES = ['software', 'hardware', 'about', 'contact', 'privacy', 'use-cases', 'use-cases/fmcg-demand-planning',
  'use-cases/manufacturing-demand-planning', 'use-cases/apparel-demand-planning', 'services/website-development',
  'services/cctv-installation', 'services/custom-software', 'ai-chatbot', 'terms', 'refund-policy', '404']
  .map((route) => (route === '404' ? '404.html' : `${route}/index.html`));
const readDist = (relative) => fs.readFileSync(path.join(dist, relative), 'utf8');

const home = fs.readFileSync(homeFile, 'utf8');
const homeMain = home.slice(home.indexOf('<main'), home.indexOf('</main>') + '</main>'.length);
assert.ok(home.includes(`<link rel="canonical" href="${canonical}"`));
assert.match(home, /<meta name="robots" content="index,follow"/);
assert.doesNotMatch(home, /homepage-preview|Illustrative image|noindex/, '/ carries no preview path, preview image or noindex');
assert.doesNotMatch(home, /id="home-heading"/, 'The retired homepage opening is gone from /');
assert.match(home, /class="homepage-opening" data-homepage="true"/, '/ renders the promoted homepage');
assert.match(homeMain, /installed on-site in Tripura\./, 'Residential audience copy names Tripura in the on-site sentence');
assert.match(homeMain, /AMC, on-site in Tripura\./, 'Business audience copy names Tripura in the on-site sentence');

// FR-06 / AC-09: the font is tracked under public/fonts and preloaded once, inside <main>; the stylesheet is bundled.
const homeCss = fs.readFileSync(path.join(root, 'src', 'components', 'Homepage.css'), 'utf8');
const sourceFont = path.join(root, 'public', 'fonts', homeFont);
assert.ok(fs.statSync(sourceFont).size <= homeFontMaxBytes, 'Homepage font subset exceeds its size budget');
assert.equal(fs.readFileSync(sourceFont).toString('ascii', 0, 4), 'wOF2');
assert.ok(fs.existsSync(path.join(root, 'public', 'fonts', 'Inter-OFL.txt')), 'The OFL licence ships beside the font');
assert.ok(fs.statSync(path.join(dist, 'fonts', homeFont)).size <= homeFontMaxBytes, 'Built font exceeds its size budget');
assert.ok(fs.existsSync(path.join(dist, 'fonts', 'Inter-OFL.txt')), 'The built OFL licence ships beside the font');
assert.equal(fs.existsSync(path.join(dist, 'fonts', 'InterVariable.woff2')), false, 'The full master font must not ship');
assert.ok(homeCss.includes(`url("${fontUrl}")`), 'Homepage CSS loads the subset font from /fonts');
assert.equal(home.split(fontPreload).length - 1, 1, '/ preloads the subset font once');
assert.ok(homeMain.includes(fontPreload), 'The font preload sits inside <main>, so no route <head> changes');
assert.doesNotMatch(homeMain, /<link rel="stylesheet"/, 'No stylesheet link inside <main>; the homepage CSS is bundled');
assert.match(fs.readFileSync(path.join(root, 'src', 'main.jsx'), 'utf8'), /import '\.\/index\.css';\s*(?:\/\/[^\n]*\n\s*)?import '\.\/components\/Homepage\.css';/, 'main.jsx imports Homepage.css right after index.css');
const builtCss = fs.readdirSync(path.join(dist, 'assets')).filter((file) => /^index-.*\.css$/.test(file)).map((file) => fs.readFileSync(path.join(dist, 'assets', file), 'utf8')).join('\n');
assert.ok(builtCss.includes('homepage-opening') && builtCss.includes(fontUrl), 'The global CSS bundle carries the homepage rules and font URL');
// DEF-02: homepage headings use the opening's Inter Variable stack, not the global Outfit heading rule.
assert.ok(homeCss.includes('.homepage-opening :is(h1, h2, h3) { font-family: inherit;'), 'Homepage headings must inherit the Inter Variable stack');
assert.ok(homeCss.includes('font: 400 1rem/1.55 "Inter Variable"'), 'The homepage opening must declare Inter Variable');
// DEF-05: the opening meets the service band without the space-y gap or a canvas seam.
assert.ok(homeCss.includes('.homepage-opening + #service-paths { margin-top: 0; }'), 'The opening must not leave the space-y gap above the service band');
assert.match(homeCss, /--canvas: #f7f9f8;/i, 'The homepage canvas must match the site canvas token');
// DEF-06: the wrap shares the site grid (max-w-7xl with 16 / 24 / 32 px gutters).
assert.ok(homeCss.includes('.homepage-opening .wrap { width: min(100% - 32px, 1248px); margin-inline: auto; }'), 'Wrap must use the 16 px mobile gutter of the site container');
assert.ok(homeCss.includes('@media (min-width: 640px) { .homepage-opening .wrap { width: min(100% - 48px, 1232px); } }'), 'Wrap must use the 24 px sm gutter of the site container');
assert.ok(homeCss.includes('@media (min-width: 1024px) { .homepage-opening .wrap { width: min(100% - 64px, 1216px); } }'), 'Wrap must use the 32 px lg gutter of the site container');
assert.doesNotMatch(homeCss, /\.wrap \{ width: min\(100% - (96|56|40)px/, 'The off-grid wrap widths must not return');
// DEF-07: the actions stack in one column until both labels fit side by side on one line.
assert.match(homeCss, /@media \(max-width: 1180px\) \{\s*\.homepage-opening \.actions \{ grid-template-columns: 1fr; \}/, 'Actions must stack up to 1180 px');
// FEAT-007 design.md 2.2: the H1 intent line rules; the h1 rules stay on h1.
assert.ok(homeCss.includes('.homepage-opening h1 .hero-title__intent { display: block; margin-bottom: 16px; font-size: clamp(16px, 1.25vw, 18px); font-weight: 620; line-height: 1.4; letter-spacing: -.01em; }'));
assert.ok(homeCss.includes('.homepage-opening h1 .hero-title__hw { color: var(--blue); }') && homeCss.includes('.homepage-opening h1 .hero-title__sw { color: var(--teal); }'));
assert.ok(homeCss.includes('@media (max-width: 760px) { .homepage-opening h1 .hero-title__intent { margin-bottom: 12px; font-size: 15px; } }'));
assert.ok(homeCss.includes('@media (forced-colors: active) { .homepage-opening h1 .hero-title__hw, .homepage-opening h1 .hero-title__sw { color: CanvasText; } }'));
assert.match(homeCss, /\.homepage-opening h1 \{\s*max-width: 11\.5em;\s*font-size: clamp\(46px, 4\.72vw, 70px\);\s*font-weight: 480;\s*line-height: 1\.04;\s*letter-spacing: -\.046em;/, 'The h1 display rules stay on h1');
assert.doesNotMatch(homeCss, /\.hero-title__display \{[^}]*(?:font|line-height|letter-spacing|max-width)/, 'The display span inherits the h1 rules');

// FEAT-007 PR-9 item 4: CSS scoping guard. The file is global now, so every rule must be scoped.
(function assertScopedCss(css) {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const stack = [];
  let buffer = '';
  const splitSelectors = (prelude) => {
    const parts = []; let depth = 0; let current = '';
    for (const ch of prelude) {
      if (ch === '(' || ch === '[') depth += 1;
      if (ch === ')' || ch === ']') depth -= 1;
      if (ch === ',' && depth === 0) { parts.push(current.trim()); current = ''; } else current += ch;
    }
    parts.push(current.trim());
    return parts;
  };
  let selectorCount = 0;
  for (const ch of source) {
    if (ch === '{') {
      const prelude = buffer.trim(); buffer = '';
      const insideSkipped = stack.some((entry) => /^@(?:-webkit-)?keyframes|^@font-face/.test(entry));
      stack.push(prelude);
      if (prelude.startsWith('@') || insideSkipped) continue;
      for (const selector of splitSelectors(prelude)) {
        selectorCount += 1;
        assert.match(selector, /^(?:\.homepage-opening(?![\w-])|\.pv-[\w-]|:root(?![\w-]))/, `Homepage.css selector must be scoped: "${selector}"`);
        if (selector.startsWith(':root')) assert.equal(selector, ':root', ':root is used only on its own');
      }
    } else if (ch === '}') {
      const closing = stack.pop() || ''; buffer = '';
      void closing;
    } else buffer += ch;
  }
  assert.ok(selectorCount > 300, `The scoping guard parsed the stylesheet (${selectorCount} selectors)`);
  for (const block of source.matchAll(/:root\s*\{([^}]*)\}/g)) {
    for (const declaration of block[1].split(';').map((value) => value.trim()).filter(Boolean)) {
      assert.match(declaration, /^--fab-[\w-]+\s*:/, `:root may declare only --fab-* properties: "${declaration}"`);
    }
  }
})(homeCss);

// FR-05, FR-11, AC-08: the preview flag, route, aliases and media folder are retired.
assert.doesNotMatch(fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8'), /homepage-preview/);
for (const retired of ['homepage-preview', 'homepage-preview.html', 'hardware.html', 'software.html', 'homepage-preview-media']) {
  assert.equal(fs.existsSync(path.join(dist, retired)), false, `dist/${retired} must not exist`);
}
for (const service of OTHER_ROUTES) assert.ok(fs.existsSync(path.join(dist, service)), `dist/${service} exists`);

// DEF-04, rescoped by FEAT-006: the S-2 panels follow the hero order (IT Infrastructure, then Software & AI).
{
  const servicePaths = home.slice(home.indexOf('id="service-paths"'));
  assert.ok(servicePaths.indexOf('href="/hardware#') > -1 && servicePaths.indexOf('href="/hardware#') < servicePaths.indexOf('href="/software#'),
    'The first infrastructure detail link must precede the first software detail link');
  assert.ok(servicePaths.indexOf('lower-panel--hardware') > -1 && servicePaths.indexOf('lower-panel--hardware') < servicePaths.indexOf('lower-panel--software'),
    'The infrastructure panel must precede the software panel');
  for (const href of ['/hardware', '/software', '/contact?topic=hardware_quote', '/contact?topic=custom_apps']) {
    assert.ok(home.includes(`href="${href}"`), `/ must include ${href}`);
  }
}
for (const asset of fs.readdirSync(path.join(dist, 'assets')).filter((file) => file.endsWith('.js'))) {
  const bundle = fs.readFileSync(path.join(dist, 'assets', asset), 'utf8');
  for (const removed of removedCardAssets) assert.ok(!bundle.includes(removed), `${removed} must not ship in any bundle (FEAT-006)`);
}
for (const removed of removedCardAssets) assert.ok(!home.includes(removed), `${removed} must not appear on / (FEAT-006)`);

// DEF-08 / FR-09: compact floating controls on / only; every other prerendered route keeps today's launchers.
const asideMarkup = (html, label) => {
  const start = html.indexOf(`<aside aria-label="${label}"`);
  assert.ok(start > -1, `Missing ${label} aside`);
  return html.slice(start, html.indexOf('</aside>', start) + '</aside>'.length);
};
const LEGACY_WHATSAPP_ASIDE = 'class="fixed bottom-6 right-6 z-40 flex flex-col items-end print:hidden"';
const LEGACY_CHAT_ASIDE = 'class="fixed bottom-6 left-6 z-40 flex flex-col items-start print:hidden"';
const LEGACY_FOOTER = '<footer class="bg-surface border-t border-border-subtle pt-16 pb-12 mt-20 text-ink-secondary">';
for (const file of OTHER_ROUTES) {
  const html = readDist(file);
  assert.ok(html.includes(LEGACY_WHATSAPP_ASIDE) && html.includes(LEGACY_CHAT_ASIDE), `${file} keeps the existing launchers`);
  assert.ok(html.includes('aria-label="Open WhatsApp assistance helper"'), `${file} keeps the WhatsApp pill`);
  assert.ok(html.includes('aria-label="Open AI Voice and Chat Assistant"'), `${file} keeps the AI launcher name`);
  assert.ok(html.includes(LEGACY_FOOTER), `${file} keeps the footer padding`);
  assert.doesNotMatch(html, /pv-fab|living-bg|pv-nudge|data-homepage-lower|homepage-opening/, `${file} carries no homepage-only markup`);
}
const shell = fs.readFileSync(path.join(root, 'src', 'components', 'HomeFloatingControls.jsx'), 'utf8');
assert.match(shell, /export const isHomePath = /, 'HomeFloatingControls exports isHomePath');
for (const file of ['Footer.jsx', 'WhatsAppCTA.jsx', 'ChatWidget.jsx']) {
  const source = fs.readFileSync(path.join(root, 'src', 'components', file), 'utf8');
  assert.match(source, /from '\.\/HomeFloatingControls'/, `${file} imports the homepage controls`);
  assert.doesNotMatch(source, /__HOMEPAGE_PREVIEW_ENABLED__/, `${file} has no build flag`);
}
const fabCss = homeCss.slice(homeCss.indexOf('/* DEF-08'));
assert.ok(fabCss.length > 100, 'Homepage CSS must contain the DEF-08 launcher rules');
assert.doesNotMatch(fabCss, /infinite/, 'Homepage launchers must not use infinite animations');
assert.match(fabCss, /animation: pv-fab-pulse 600ms ease-out 2;/, 'The reveal pulse runs twice and stops');
assert.match(fabCss, /--fab-size: 52px;/);
assert.match(fabCss, /--fab-focus: #087f72;/i);
assert.match(fabCss, /outline: 3px solid var\(--fab-focus\); outline-offset: 3px;/);
assert.match(fabCss, /\.pv-fab-footer \{ padding-bottom: max\(3rem, var\(--fab-clearance\)\); \}/);
assert.match(fabCss, /\.pv-fab\[data-revealed="false"\]:not\(:focus-within\) \{\s*opacity: 0;/);
assert.match(fabCss, /\(min-width: 1024px\) and \(hover: hover\) and \(pointer: fine\)/, 'Hover labels need a fine pointer at 1024 px or wider');
assert.match(fabCss, /width: 44px;\s*height: 44px;/, 'The popover close target must be 44 px');
assert.match(fabCss, /@media \(prefers-reduced-motion: reduce\)/);
{
  const whatsapp = asideMarkup(home, 'WhatsApp quick contact');
  const chat = asideMarkup(home, 'SAURIK IT Voice and Chat Advisor');
  assert.ok(whatsapp.includes('class="pv-fab pv-fab--whatsapp" data-revealed="false"'), 'The homepage WhatsApp launcher starts hidden for SSR and hydration');
  assert.ok(chat.includes('class="pv-fab pv-fab--chat" data-revealed="false"'), 'The homepage AI launcher starts hidden for SSR and hydration');
  assert.ok(whatsapp.includes('aria-label="WhatsApp enquiry: open contact options"'));
  assert.ok(chat.includes('aria-label="AI Voice &amp; Chat, Talk or Ask: open assistant"'));
  for (const aside of [whatsapp, chat]) {
    assert.equal((aside.match(/<(button|a)[\s>]/g) || []).length, 1, 'Each closed homepage launcher has exactly one focusable control');
    assert.doesNotMatch(aside, /animate-(ping|pulse|spin|bounce)/, 'Homepage launchers must not use infinite animation classes');
  }
  assert.ok(!home.includes(LEGACY_WHATSAPP_ASIDE) && !home.includes(LEGACY_CHAT_ASIDE), '/ must not render the legacy launchers');
  assert.ok(home.includes('<footer class="bg-surface border-t border-border-subtle pt-16 mt-20 text-ink-secondary pv-fab-footer">'), 'The homepage footer reserves launcher clearance');
}

const metricsScript = fs.readFileSync(path.join(root, 'public', 'site-metrics.js'), 'utf8');
function metricEvents(pathname, consent, navigator = {}) {
  const storage = new Map([['site-metrics', consent ? 'yes' : 'no']]);
  const localStorage = {
    getItem: key => storage.get(key),
    setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key),
  };
  const window = {};
  const events = [];
  let click;
  vm.runInNewContext(metricsScript, {
    window, localStorage, sessionStorage: localStorage, navigator,
    location: new URL(pathname, canonical), URL,
    crypto: { randomUUID: () => 'test-id' },
    document: { addEventListener: (event, listener) => { if (event === 'click') click = listener; } },
    fetch: (url, request) => {
      assert.equal(url, '/api/metrics');
      events.push(JSON.parse(request.body));
      return Promise.resolve();
    },
  });
  click({ target: { closest: () => ({
    href: `${canonical}hardware`, dataset: { placement: 'hero' },
  }) } });
  return { events, storage };
}

// FR-08 / AC-07: / uses the normal consent rules (the preview exclusion is retired).
assert.doesNotMatch(metricsScript, /homepage-preview/, 'site-metrics.js has no preview exclusion');
assert.deepEqual(metricEvents('/', false).events, []);
assert.deepEqual(metricEvents('/', true).events.map(event => event.event), ['page_view', 'cta_clicked']);
assert.deepEqual(metricEvents('/', true, { globalPrivacyControl: true }).events, [], 'GPC disables metrics on /');
assert.deepEqual(metricEvents('/', true, { doNotTrack: '1' }).events, [], 'DNT disables metrics on /');
const optedIn = metricEvents('/', true).events[0];
assert.equal(optedIn.event, 'page_view');

// FEAT-003 Amendment A1: company-first content swap on the preview (AC-09 to AC-15, AC-19, AC-21 data).
// The approved A1.4 text below is the oracle; the data module must reproduce it exactly.
const A1 = {
  // FEAT-007 P-03 as two sentences (design.md 2.1).
  intentLine: { hardware: 'IT infrastructure in Tripura.', software: 'Software and AI across India.' },
  title: 'Infrastructure that runs. Software that thinks.',
  intro: 'From CCTV, intercom and server installation to custom software and practical AI, SAURIK IT is one partner for your infrastructure and software.',
  actions: [
    { id: 'hardware', label: 'IT Infrastructure & Support', to: '/hardware' },
    { id: 'software', label: 'Software & AI', to: '/software' },
  ],
  cards: [
    {
      id: 'hardware', label: 'IT Infrastructure',
      line: 'CCTV and intercom, server installation, computers and AMC.', to: '/hardware',
      accessibleName: 'IT Infrastructure: CCTV and intercom, server installation, computers and AMC.',
    },
    {
      id: 'software', label: 'Software & AI',
      line: 'Custom apps, automation and AI that fits how you work.', to: '/software',
      accessibleName: 'Software & AI: Custom apps, automation and AI that fits how you work.',
    },
  ],
  strip: ['One team', 'One point of contact', 'End-to-end support'],
  heading: 'Why businesses choose SAURIK IT',
  reasons: [
    { title: 'One partner, full stack.', text: 'Hardware to software, with fewer handoffs between suppliers.' },
    { title: 'Built for your business.', text: 'We start from your workflow, not a template.' },
    { title: 'Support that shows up.', text: 'Issues resolved within 48 working hours of your query, and on-site in Tripura when needed.' },
  ],
  fallback: { title: 'Support that shows up.', text: 'On-site in Tripura when needed, with support terms agreed in your quotation.' },
};
const A1_BANNED = ['fast response', '24/7', 'within 24', '24 hours', 'managed it', 'networking', 'networks', 'northeast', 'assam', 'hosting', 'rental', 'guarantee', 'nothing falls between'];
const EMOJI = /\p{Extended_Pictographic}/u;
const escapeHtml = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
const decode = (value) => value.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const textOf = (html) => decode(html.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const attr = (tag, name) => { const match = tag.match(new RegExp(`\\s${name}="([^"]*)"`)); return match ? decode(match[1]) : null; };
const between = (html, start, end, label) => {
  const s = html.indexOf(start);
  const e = html.indexOf(end, s + start.length);
  assert.ok(s > -1 && e > s, `Missing region: ${label}`);
  return html.slice(s, e);
};
const sentences = (text) => text.split(/(?<=[.!?])\s+/);
const collectStrings = (value) => (typeof value === 'string' ? [value]
  : Array.isArray(value) ? value.flatMap(collectStrings)
    : value && typeof value === 'object' ? Object.values(value).flatMap(collectStrings) : []);
function assertClaimsClean(text, label) {
  const lower = text.toLowerCase();
  for (const term of A1_BANNED) assert.ok(!lower.includes(term), `${label} must not contain "${term}"`);
  assert.doesNotMatch(text, EMOJI, `${label} must not contain emoji`);
  for (const sentence of sentences(text)) {
    if (/on[\s-]?site/i.test(sentence)) assert.match(sentence, /Tripura/, `${label}: "on-site" must be limited to Tripura in the same sentence`);
  }
}
function listFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? listFiles(full) : [full];
  });
}

(async () => {
  const { pathToFileURL } = require('node:url');
  const load = (relative) => import(pathToFileURL(path.join(root, relative)).href);
  const company = await load('src/data/companyData.js');
  const hardware = await load('src/data/hardwareData.js');
  const content = await load('src/data/homepageContent.js');
  const living = await load('src/data/livingSiteContent.js');
  const policy = await load('src/hooks/assistantNudgePolicy.js');
  assert.deepEqual(living.ASSISTANT_NUDGE_COPY.suggestions, ['Do you install CCTV at home?', 'Do you build custom software?', 'Can you service my server?']);
  assert.equal(living.ASSISTANT_NUDGE_COPY.message, 'Hi! Ask me about CCTV, computers, servers or software.');
  assert.equal('LIVING_BACKGROUND_COPY' in living, false, 'Pause label is removed with the infinite background loop');
  const { publicAnswer } = await load('api/_lib/publicFaq.js');
  const answers = [
    'Yes, we help with home CCTV installations. Which areas would you like to cover?',
    'Yes. We build custom web and mobile applications around business workflows. Which step is taking the most time today?',
    'We offer server installation and service. What issue are you seeing, and which system is affected?',
  ];
  living.ASSISTANT_NUDGE_COPY.suggestions.forEach((question, index) => assert.equal(publicAnswer([{ role: 'user', content: question }]), answers[index]));
  for (const value of [living.ASSISTANT_NUDGE_COPY.message, ...living.ASSISTANT_NUDGE_COPY.suggestions, living.ASSISTANT_NUDGE_COPY.suggestionsLabel, living.ASSISTANT_NUDGE_COPY.dismissLabel]) {
    assert.doesNotMatch(value, /\b(?:24\/7|instant|within|guarantee|AMC)\b|%|\p{Extended_Pictographic}/iu);
    // ChatWidget already contains a matching legacy FAQ question, independent of this feature.
    for (const file of ['AssistantNudge.jsx', 'LivingBackground.jsx', 'HomeFloatingControls.jsx', 'Homepage.jsx']) {
      assert.ok(!fs.readFileSync(path.join(root, 'src', 'components', file), 'utf8').includes(value), `Copy must come from data: ${file}`);
    }
  }
  assert.equal(policy.NUDGE_DELAY, 6000);
  assert.equal(policy.NUDGE_AUTO_HIDE, 20000);
  assert.equal(policy.NUDGE_WINDOW, 30 * 24 * 3600000);
  assert.equal(policy.NUDGE_PULSE_CYCLES, 3);
  assert.equal(policy.NUDGE_KEY, 'assistant-nudge');
  assert.equal(policy.BACKGROUND_KEY, 'living-background');
  const now = 20000000000;
  assert.equal(policy.isNudgeAllowed(null, now), true);
  assert.equal(policy.isNudgeAllowed({ v: 1, at: now - policy.NUDGE_WINDOW, outcome: 'shown' }, now), false);
  assert.equal(policy.isNudgeAllowed({ v: 1, at: now - policy.NUDGE_WINDOW - 1, outcome: 'dismissed' }, now), true);
  assert.equal(policy.isNudgeAllowed({ v: 1, at: now - policy.NUDGE_WINDOW - 1, outcome: 'engaged' }, now), false);
  assert.equal(policy.parseNudgeRecord('{bad'), null);
  const brokenStorage = { getItem() { throw Error(); }, setItem() { throw Error(); } };
  assert.equal(policy.readKey('x', brokenStorage), null);
  assert.equal(policy.writeKey('x', 'y', brokenStorage), false);
  const a = { left: 0, top: 0, right: 10, bottom: 10 };
  assert.equal(policy.rectsIntersect(a, { left: 9, top: 0, right: 12, bottom: 10 }), false);
  assert.equal(policy.rectsIntersect(a, { left: 8, top: 0, right: 12, bottom: 10 }), true);
  for (const file of OTHER_ROUTES) assert.doesNotMatch(readDist(file), /living-bg|hero-stage|pv-nudge/, `${file} has no living background or nudge`);
  {
    const html = home;
    assert.match(html, /class="living-bg" aria-hidden="true"/);
    assert.equal((html.match(/class="living-bg__field /g) || []).length, 3);
    assert.doesNotMatch(html, /living-bg-toggle|Pause background animation/, 'No visible background-animation pause pill on /');
    assert.match(html, /class="pv-nudge" data-state="hidden"><p class="pv-nudge__message" role="status"><\/p>/);
    assert.match(html, /class="actions" data-nudge-avoid/);
    assert.match(html, /class="division-cards" data-nudge-avoid/);
  }

  // AC-21 / FR-16: owner-confirmed facts are explicit data values.
  const { SUPPORT_COMMITMENT, ON_SITE_SUPPORT } = company;
  const { HARDWARE_CONFIRMED_OFFERINGS } = hardware;
  assert.equal(SUPPORT_COMMITMENT.active, true);
  assert.equal(SUPPORT_COMMITMENT.measure, 'resolution');
  assert.equal(SUPPORT_COMMITMENT.scope, 'all-customers');
  assert.equal(SUPPORT_COMMITMENT.hours, 48);
  assert.equal(SUPPORT_COMMITMENT.unit, 'working-hours');
  assert.equal(SUPPORT_COMMITMENT.label, `${SUPPORT_COMMITMENT.hours} working hours`);
  assert.deepEqual(ON_SITE_SUPPORT.regions, ['Tripura'], 'Tripura is the only on-site region');
  assert.equal(ON_SITE_SUPPORT.available, true);
  assert.equal(HARDWARE_CONFIRMED_OFFERINGS.amc.offered, true);
  assert.equal(HARDWARE_CONFIRMED_OFFERINGS.amc.publishedTerms, null, 'No AMC terms are stated');
  assert.equal(HARDWARE_CONFIRMED_OFFERINGS.cctvIntercomInstallation.offered, true);
  assert.deepEqual(HARDWARE_CONFIRMED_OFFERINGS.cctvIntercomInstallation.systems, ['CCTV', 'intercom']);
  assert.equal(HARDWARE_CONFIRMED_OFFERINGS.cctvIntercomInstallation.service, 'installation');
  assert.ok(!('networking' in HARDWARE_CONFIRMED_OFFERINGS), 'Networking stays off the confirmed offerings (A1.10 item 3)');

  // AC-19: the data module reproduces the approved text exactly.
  assert.deepEqual(Object.keys(content).sort(), ['HOMEPAGE_BRAND', 'HOMEPAGE_DIVISION_CARDS', 'HOMEPAGE_HERO', 'HOMEPAGE_REASONS', 'HOMEPAGE_STRIP', 'HOMEPAGE_SUPPORT_FALLBACK']);
  assert.equal(content.HOMEPAGE_BRAND, company.COMPANY_INFO.shortName);
  assert.deepEqual(content.HOMEPAGE_HERO, { intentLine: A1.intentLine, title: A1.title, intro: A1.intro, actions: A1.actions });
  assert.equal(`${content.HOMEPAGE_HERO.intentLine.hardware} ${content.HOMEPAGE_HERO.intentLine.software}`, P03, 'The two intent sentences joined with a space equal P-03');
  assert.deepEqual(content.HOMEPAGE_DIVISION_CARDS, A1.cards);
  assert.deepEqual(content.HOMEPAGE_STRIP, A1.strip);
  assert.deepEqual(content.HOMEPAGE_REASONS, { heading: A1.heading, items: A1.reasons });
  assert.deepEqual(content.HOMEPAGE_SUPPORT_FALLBACK, A1.fallback);
  const [hardwareCard] = content.HOMEPAGE_DIVISION_CARDS;
  assert.ok(hardwareCard.line.includes(HARDWARE_CONFIRMED_OFFERINGS.amc.name)
    && hardwareCard.line.includes(HARDWARE_CONFIRMED_OFFERINGS.cctvIntercomInstallation.name), 'C-05 uses the hardware facts');
  const supportText = content.HOMEPAGE_REASONS.items[2].text;
  assert.ok(supportText.includes(SUPPORT_COMMITMENT.label) && supportText.includes(ON_SITE_SUPPORT.regions[0]), 'C-11 uses the support facts');
  for (const card of content.HOMEPAGE_DIVISION_CARDS) {
    assert.equal(card.accessibleName, `${card.label}: ${card.line}`);
    assert.ok(!A1.actions.some((action) => action.label === card.accessibleName), 'Card names differ from the action names');
  }

  // AC-19: no approved string is a literal in the component.
  const jsx = fs.readFileSync(path.join(root, 'src', 'components', 'Homepage.jsx'), 'utf8');
  const approved = [
    A1.intentLine.hardware, A1.intentLine.software, P03, A1.title, A1.intro, ...A1.actions.map((a) => a.label), ...A1.cards.flatMap((c) => [c.label, c.line, c.accessibleName]),
    ...A1.strip, A1.heading, ...A1.reasons.flatMap((r) => [r.title, r.text]), A1.fallback.text,
  ];
  for (const value of approved) {
    assert.ok(!jsx.includes(value) && !jsx.includes(escapeHtml(value)), `Approved copy must come from src/data, not a JSX literal: "${value}"`);
  }
  assert.ok(!jsx.includes('SAURIK IT'), 'The brand name must come from COMPANY_INFO.shortName');
  assert.match(jsx, /from '\.\.\/data\/homepageContent'/, 'The homepage imports its copy from src/data');
  assert.doesNotMatch(jsx, /TrackScene|trackSteps|\/track\/|data-preview-scene|tabIndex/, 'Track scene, Track link and tabindex are gone from the homepage');

  // AC-15 (data side): every exported homepage string passes the claims rules.
  const exported = collectStrings(Object.fromEntries(Object.entries(content))).join(' ');
  assertClaimsClean(exported, 'homepageContent.js');
  assert.doesNotMatch(exported, /48[\s-]*(hours?|hrs?)\b/i, '"48 hours" without "working" must not appear');

  // O-3 guard: the new facts stay out of existing pages, contact topics and the chat grounding until the owner asks.
  const allowed = new Set(['companyData.js', 'hardwareData.js', 'homepageContent.js', 'homepageLowerContent.js'].map((file) => path.join(root, 'src', 'data', file)));
  const sources = [...listFiles(path.join(root, 'src')), ...listFiles(path.join(root, 'api'))].filter((file) => /\.(jsx?|cjs|mjs)$/.test(file));
  for (const file of sources) {
    if (allowed.has(file)) continue;
    assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /SUPPORT_COMMITMENT|ON_SITE_SUPPORT|HARDWARE_CONFIRMED_OFFERINGS|COMPANY_LOCATION|SOFTWARE_DELIVERY/,
      `${path.relative(root, file)} must not use the A1 facts yet (O-3)`);
  }

  // CSS: Track scene removed; division accents; one-time, transform-only motion under no-preference.
  for (const removed of ['hero-scene', 'hp-connect', 'hp-check-in', 'hp-record', 'product-link', 'figcaption']) {
    assert.ok(!homeCss.includes(removed), `Homepage CSS must not contain "${removed}"`);
  }
  assert.match(homeCss, /\.division-card--hardware \{ --card-accent: #2456a6;/i, 'IT Infrastructure card uses #2456A6');
  assert.match(homeCss, /\.division-card--software \{ --card-accent: #087f72;/i, 'Software & AI card uses #087F72');
  const livingStart = homeCss.indexOf('/* FEAT-005 living background');
  const livingEnd = homeCss.indexOf('/* end FEAT-005 living background */') + '/* end FEAT-005 living background */'.length;
  assert.ok(livingStart >= 0 && livingEnd > livingStart && livingEnd < homeCss.indexOf('/* DEF-08'));
  const livingCss = homeCss.slice(livingStart, livingEnd);
  assert.doesNotMatch(homeCss, /infinite/, 'No homepage animation may loop infinitely');
  assert.equal((livingCss.match(/animation: living-drift-[abc] 4\.[258]s cubic-bezier\([^)]+\) 1 both;/g) || []).length, 3, 'Hero background fields settle automatically within 5s');
  assert.doesNotMatch(livingCss, /living-bg-toggle/, 'Pause toggle styles are removed');
  assert.doesNotMatch(livingCss, /(?:backdrop-)?filter\s*:|mix-blend-mode|will-change/);
  assert.match(homeCss, /animation: pv-fab-pulse 600ms ease-out 3;/);
  const motionStart = homeCss.indexOf('@media (prefers-reduced-motion: no-preference) {');
  assert.ok(motionStart > -1, 'Homepage motion must sit under prefers-reduced-motion: no-preference');
  let depth = 0;
  let motionEnd = -1;
  for (let i = homeCss.indexOf('{', motionStart); i < homeCss.length; i += 1) {
    if (homeCss[i] === '{') depth += 1;
    if (homeCss[i] === '}') { depth -= 1; if (depth === 0) { motionEnd = i; break; } }
  }
  const motionBlock = homeCss.slice(motionStart, motionEnd);
  for (const keyframes of homeCss.match(/@keyframes [\w-]+/g) || []) {
    if (keyframes === '@keyframes pv-fab-pulse') continue;
    assert.ok(motionBlock.includes(keyframes) || livingCss.includes(keyframes) || keyframes === '@keyframes nudge-enter', `${keyframes} must be within approved motion rules`);
  }
  assert.ok(motionBlock.includes('[data-motion="ready"]'), 'The card settle starts only after hydration');
  assert.doesNotMatch(motionBlock, /opacity\s*:/, 'A1 motion never animates opacity (FR-14)');
  // DEF-09: a forwards fill would hold the settle's end transform and override the pressed translateY(1px).
  assert.match(motionBlock, /animation: hp-card-settle [^;]*\bbackwards;/, 'The card settle fills backwards only, so :active can move the card');

  // FR-04 / AC-10: the retired homepage's unique strings ship nowhere (QA-Q4 / PR-10 sentinels).
  const RETIRED = ['Software, Field-Team Tools and IT Services in Tripura', 'Direct founder engineering', 'Tripura & Northeast deployment',
    'Tripura &amp; Northeast deployment', 'Rubber & Bamboo Processing', 'Rubber &amp; Bamboo Processing', 'Hardware & Regional Support',
    'Hardware &amp; Regional Support', 'home-heading'];
  for (const file of listFiles(dist).filter((name) => /\.(html|js|css)$/.test(name))) {
    const text = fs.readFileSync(file, 'utf8');
    for (const sentinel of RETIRED) assert.ok(!text.includes(sentinel), `${path.relative(dist, file)} must not contain the retired "${sentinel}"`);
  }
  const archiveReadme = path.join(root, 'archive', 'homepage-v1', 'README.md');
  assert.ok(fs.existsSync(archiveReadme) && fs.existsSync(path.join(root, 'archive', 'homepage-v1', 'Home.jsx')), 'The retired homepage is archived with a README');
  assert.match(fs.readFileSync(archiveReadme, 'utf8'), /src\/pages\/Home\.jsx[\s\S]*2026-12-04/, 'The archive README records the origin and retirement date');
  for (const file of listFiles(path.join(root, 'src')).filter((name) => /\.(jsx?|css)$/.test(name))) {
    assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /(?:from|import)\s*\(?\s*['"][^'"]*archive\//, `${path.relative(root, file)} must not import from archive/`);
  }

  // FR-05 / AC-08: no preview identifiers remain in the build inputs (case-insensitive, PR-2.4).
  const buildInputs = [...listFiles(path.join(root, 'src')), ...listFiles(path.join(root, 'scripts')), ...listFiles(path.join(root, 'public')),
    path.join(root, 'index.html'), path.join(root, 'vite.config.js')].filter((file) => /\.(jsx?|cjs|mjs|css|html|json|txt|xml)$/.test(file));
  for (const file of buildInputs) {
    assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /homepage[-_]?preview/i, `${path.relative(root, file)} must not mention the retired preview`);
  }
  for (const file of listFiles(dist).filter((name) => /\.(html|js|css|txt|xml)$/.test(name))) {
    assert.ok(!fs.readFileSync(file, 'utf8').includes('/homepage-preview/'), `${path.relative(dist, file)} references /homepage-preview/`);
  }
  // FR-06: the build copies nothing from docs/.
  for (const file of [...listFiles(path.join(root, 'scripts')), path.join(root, 'vite.config.js')]) {
    assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /['"`/]docs['"`/]/, `${path.relative(root, file)} must not read from docs/`);
  }

  // Bundle: the A1 copy ships in the default bundle; / renders the promoted opening.
  const bundles = fs.readdirSync(path.join(dist, 'assets')).filter((file) => file.endsWith('.js'))
    .map((file) => fs.readFileSync(path.join(dist, 'assets', file), 'utf8')).join('\n');
  assert.ok(bundles.includes('Infrastructure that runs'), 'A1 copy ships in the default bundle');

  {
    const preview = home;
    const main = between(preview, '<main', '</main>', 'home main');
    // FEAT-006 (G-5): the opening ends where the lower sections start.
    const opening = between(preview, 'class="homepage-opening"', 'data-homepage-lower', 'home opening');
    const hero = between(opening, '<section class="hero wrap"', '<section class="story wrap"', 'home hero');
    const why = opening.slice(opening.indexOf('<section class="story wrap"'));

    // FEAT-007 AC-02 / AC-23 (supersedes FEAT-003 AC-09's exact H1 text): one h1, intent line then display line.
    assert.equal((preview.match(/<h1[\s>]/g) || []).length, 1, 'Exactly one h1 in the / document');
    const h1 = hero.match(/<h1[^>]*>[\s\S]*?<\/h1>/)[0];
    assert.equal(textOf(h1), `${P03} ${A1.title}`, 'h1 text is P-03 then P-04');
    assert.match(h1, /^<h1 id="home-hero-title"><span class="hero-title__intent"><span class="hero-title__hw">[^<]+<\/span> <span class="hero-title__sw">[^<]+<\/span><\/span> <span class="hero-title__display">[^<]+<\/span><\/h1>$/, 'h1 markup follows design.md 2.1, with literal spaces between the spans');
    assert.ok(h1.indexOf('hero-title__hw') < h1.indexOf('hero-title__sw'), 'The hardware sentence precedes the software sentence');
    const firstHeading = preview.match(/<h[1-6][\s>]/);
    assert.equal(firstHeading && firstHeading[0].slice(0, 3), '<h1', 'The first heading in the document is the h1');
    assert.equal(textOf(hero.match(/<div class="intro">[\s\S]*?<p>([\s\S]*?)<\/p>/)[1]), A1.intro);
    const mainText = textOf(main);
    assert.ok(!mainText.includes('Build what') && !mainText.includes('Custom software, practical AI, and the IT infrastructure to run it.'), 'The old H1 and intro are gone');

    // AC-10
    const actionTags = hero.match(/<a [^>]*class="action [^"]*"[^>]*>[\s\S]*?<\/a>/g) || [];
    assert.equal(actionTags.length, 2, 'Exactly two hero action buttons');
    actionTags.forEach((tag, index) => {
      const open = tag.match(/^<a [^>]*>/)[0];
      assert.equal(attr(open, 'href'), A1.actions[index].to);
      assert.equal(attr(open, 'class'), `action ${A1.actions[index].id}`);
      assert.equal(textOf(tag), A1.actions[index].label);
    });

    // AC-11
    const cardTags = hero.match(/<a [^>]*class="division-card [^"]*"[^>]*>[\s\S]*?<\/a>/g) || [];
    assert.equal(cardTags.length, 2, 'Exactly two division card links');
    assert.ok(hero.indexOf(cardTags[0]) > hero.indexOf(actionTags[1]), 'Cards follow the actions in DOM order');
    cardTags.forEach((tag, index) => {
      const card = A1.cards[index];
      const open = tag.match(/^<a [^>]*>/)[0];
      assert.equal(attr(open, 'href'), card.to);
      assert.equal(attr(open, 'aria-label'), card.accessibleName);
      assert.match(attr(open, 'class'), new RegExp(`division-card--${card.id}`));
      assert.doesNotMatch(open, /tabindex/i);
      assert.doesNotMatch(tag.slice(open.length), /<(a|button|input|select|textarea|summary)[\s>]|tabindex|contenteditable/i, 'No nested interactive elements in a card');
      const svgs = tag.match(/<svg[^>]*>/g) || [];
      assert.ok(svgs.length >= 1 && svgs.every((svg) => /aria-hidden="true"/.test(svg)), 'Card icons are aria-hidden');
      assert.match(tag, card.id === 'hardware' ? /lucide-monitor/ : /lucide-code/, 'Card uses its division icon');
      assert.doesNotMatch(tag, /lucide-(network|wifi|router|cable)/);
      assert.ok(textOf(tag).includes(card.label) && textOf(tag).includes(card.line), 'Card shows its label and line');
    });

    // AC-12
    const strip = hero.match(/<ul class="hero-strip">([\s\S]*?)<\/ul>/);
    assert.ok(strip, 'The strip is a list');
    assert.deepEqual((strip[1].match(/<li>[\s\S]*?<\/li>/g) || []).map(textOf), A1.strip);
    assert.ok(hero.indexOf(strip[0]) > hero.indexOf(cardTags[1]), 'The strip follows the cards');

    // AC-13
    assert.equal(textOf(why.match(/<h2[^>]*>[\s\S]*?<\/h2>/)[0]), A1.heading);
    const items = (why.match(/<ul class="story-grid">([\s\S]*?)<\/ul>/) || [])[1] || '';
    const pairs = [...items.matchAll(/<li><h3>([\s\S]*?)<\/h3><p>([\s\S]*?)<\/p><\/li>/g)].map((m) => ({ title: textOf(m[1]), text: textOf(m[2]) }));
    assert.deepEqual(pairs, A1.reasons, 'Three reasons with h3 titles and approved sentences');
    assert.ok(preview.indexOf('home-reasons-title') < preview.indexOf('id="service-paths"'), 'The reasons precede #service-paths');

    // AC-14
    for (const phrase of ['Follow a field visit', 'Illustrative Saurik Track workflow', 'Field check-in', 'Visit activity', 'Saurik Track']) {
      assert.ok(!main.toLowerCase().includes(phrase.toLowerCase()) && !mainText.toLowerCase().includes(phrase.toLowerCase()), `/ main must not contain "${phrase}"`);
    }
    assert.doesNotMatch(main, /href="\/track\/?"|data-preview-scene/, 'No Track link or scene in the preview main');

    // AC-15 (rendered): visible text plus aria-label, alt and title values of the hero and the Why section.
    const visible = textOf(opening.slice(opening.indexOf('>') + 1));
    const attributes = [...opening.matchAll(/\s(?:aria-label|alt|title)="([^"]*)"/g)].map((m) => decode(m[1])).join(' ');
    assertClaimsClean(visible, 'Homepage opening text');
    assertClaimsClean(attributes, 'Homepage opening attributes');
    assert.equal(visible.split('48 working hours').length - 1, 1, '"48 working hours" appears exactly once');
    assert.doesNotMatch(`${visible} ${attributes}`, /48[\s-]*(hours?|hrs?)\b/i);
  }

  const { hasClosingVideo } = await load('src/data/homepageLowerContent.js');
  const closingVideoShips = hasClosingVideo();
  await verifyHomepageLower(home, closingVideoShips);
  await verifyClosingVideo(closingVideoShips);

  console.log(`Homepage checks passed (closing video ${closingVideoShips ? 'on' : 'off'}).`);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});

// FEAT-006: homepage lower sections (S-1 to S-6) on the preview. The Gate B-confirmed copy below is the oracle
// (spec section 5.3, D-01 to D-24, D-26 to D-42, and the D-43 alt text and captions from design.md section 8.2).
async function verifyHomepageLower(home, closingVideoShips) {
  const { pathToFileURL } = require('node:url');
  const load = (relative) => import(pathToFileURL(path.join(root, relative)).href);
  const company = await load('src/data/companyData.js');
  const { HARDWARE_CATEGORIES, HARDWARE_CONFIRMED_OFFERINGS } = await load('src/data/hardwareData.js');
  const { SOFTWARE_CAPABILITIES } = await load('src/data/softwareData.js');
  const lower = await load('src/data/homepageLowerContent.js');
  const policy = await load('src/hooks/sectionRisePolicy.js');
  const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');

  const SECTIONS = [
    { id: 'S-1', anchor: 'who-we-work-with', headingId: 'who-we-work-with-heading', label: "Who it's for" },
    { id: 'S-2', anchor: 'service-paths', headingId: 'service-paths-heading', label: 'What we do' },
    { id: 'S-3', anchor: 'how-we-work', headingId: 'how-we-work-heading', label: 'How it goes' },
    { id: 'S-4', anchor: 'example', headingId: 'example-heading', label: 'What you end up with' },
    { id: 'S-5', anchor: 'about-saurik-it', headingId: 'about-saurik-it-heading', label: 'Who we are' },
    { id: 'S-6', anchor: 'start-enquiry', headingId: 'start-enquiry-heading', label: 'Talk to us' },
  ];
  const HEADINGS = ['Who we work with.', 'Find the service you need.', 'From requirement to agreed handover.',
    'One requirement can involve both infrastructure and software.', 'Technology, Deliberately.',
    'Tell us what you need to install, build or service.'];
  const D = {
    audience: {
      heading: HEADINGS[0],
      intro: 'Whether you are protecting a home, running a shop or office, or building software for a growing business, here is where SAURIK IT fits.',
      groups: [
        { id: 'homes', division: 'hardware', tag: 'IT Infrastructure', title: 'Homes in Tripura.', line: 'CCTV and intercom for your home, installed on-site in Tripura. You do not need a company name to enquire.', illustration: 'IL-01' },
        { id: 'businesses', division: 'hardware', tag: 'IT Infrastructure', title: 'Shops, offices and businesses in Tripura.', line: 'CCTV and intercom installation, computer sales and service, server installation and service, and AMC, on-site in Tripura.', illustration: 'IL-02' },
        { id: 'software', division: 'software', tag: 'Software & AI', title: 'Businesses across India and worldwide.', line: 'Software and AI, from data analytics and workflow automation to web and mobile apps, delivered remotely.', illustration: 'IL-03' },
      ],
    },
    services: {
      heading: HEADINGS[1],
      intro: 'Choose a service to see how it works, or start an enquiry with your topic already selected. Scope, pricing and support terms are confirmed in your quotation.',
      hardware: {
        label: 'IT Infrastructure',
        coverage: 'Installed and serviced on-site in Tripura.',
        items: [
          {
            id: 'cctv', categoryId: 'cctv', title: 'CCTV and intercom installation', line: 'For homes and businesses.', to: '/hardware#cctv',
            enquiries: [
              { id: 'home', label: 'For my home', accessibleName: 'CCTV and intercom for my home: start an enquiry', to: '/contact?topic=cctv_residential' },
              { id: 'business', label: 'For my business', accessibleName: 'CCTV and intercom for my business: start an enquiry', to: '/contact?topic=cctv_commercial' },
            ],
          },
          { id: 'computers', categoryId: 'computers', title: 'Computer sales and service', line: 'Requirements, upgrades, diagnostics and setup.', to: '/hardware#computers' },
          { id: 'servers', categoryId: 'servers', title: 'Server installation and service', line: 'On-premise installation, configuration and servicing.', to: '/hardware#servers' },
          { id: 'amc', categoryId: null, title: 'AMC (annual maintenance contract)', line: 'Maintenance for your equipment, with terms agreed in your quotation.', to: '/contact?topic=hardware_quote' },
        ],
        action: { label: 'Request a hardware quote', to: '/contact?topic=hardware_quote' },
        illustration: 'IL-04',
      },
      software: {
        label: 'Software & AI',
        coverage: 'Delivered remotely for businesses across India and worldwide.',
        action: { label: 'Discuss a software project', to: '/contact?topic=custom_apps' },
        illustration: 'IL-05',
      },
    },
    process: {
      heading: HEADINGS[2],
      intro: 'The detail varies by engagement, but every conversation follows four stages, so responsibilities and outputs are clear.',
    },
    example: {
      notice: 'Illustrative example — not a client case study',
      heading: HEADINGS[3],
      body: 'This hypothetical example shows the kind of scope we could discuss. It does not describe completed work or measured outcomes.',
      nodes: [{ id: 'cameras', label: 'Cameras' }, { id: 'recorder', label: 'Recorder or server' }, { id: 'dashboard', label: 'Permission-aware dashboard' }],
      steps: [
        { id: 'requirement', label: 'Requirement', text: 'A business with several premises in Tripura wants to review security incidents and equipment status in one place.' },
        { id: 'scope', label: 'Possible scope', text: 'Review the existing cameras and recording equipment, then define a permission-aware dashboard for event records and follow-up tasks.' },
        { id: 'output', label: 'Agreed output', text: 'The quotation would identify selected equipment, software functions, access roles, delivery stages, and support terms.' },
      ],
      illustration: 'IL-06',
    },
    about: {
      heading: HEADINGS[4],
      d20: 'SAURIK IT Private Limited works across IT infrastructure and software. We start with your requirement, then agree the scope and terms with you before work begins. On-site support is available in Tripura.',
      d40: 'Software and AI projects are delivered remotely for businesses across India and worldwide.',
      location: 'Based in Agartala, Tripura.',
      link: { label: 'About SAURIK IT', to: '/about' },
    },
    closing: {
      heading: HEADINGS[5],
      body: 'Describe your requirement on the contact page. It prepares an email draft or a WhatsApp message with your topic included, and you send it yourself.',
      action: { label: 'Discuss your requirement', to: '/contact' },
    },
    alts: {
      'IL-01': 'Illustration of a home entrance with CCTV and an intercom',
      'IL-02': 'Illustration of a person at a shop workstation with a CCTV camera',
      'IL-03': 'Illustration of a laptop and phone showing an example software interface',
      'IL-04': 'Line illustration of a CCTV camera, an intercom unit and a tower server',
      'IL-05': 'Generic dashboard with a trend chart and a workflow that pauses at a human review step',
      'IL-06': '',
      // FEAT-006 V1: the S-6 video and poster are decorative (FR-V1-02).
      'VID-01': '',
      'VID-02': '',
    },
    captions: { 'IL-03': 'Example interface', 'IL-05': 'Example interface' },
    // FEAT-006 V1: D-44, the pause control's name and visible label.
    closingVideo: { pauseLabel: 'Pause background video' },
  };
  const ILLUSTRATION_SECTIONS = { 'IL-01': 'S-1', 'IL-02': 'S-1', 'IL-03': 'S-1', 'IL-04': 'S-2', 'IL-05': 'S-2', 'IL-06': 'S-4', 'VID-01': 'S-6', 'VID-02': 'S-6' };

  // 1. Facts (AC-17 items 3 and 4; Gate B G-7).
  assert.deepEqual(company.COMPANY_LOCATION, { city: 'Agartala', region: 'Tripura', label: 'Agartala, Tripura', source: 'FEAT-006 Q9a' });
  assert.deepEqual(company.SOFTWARE_DELIVERY, { mode: 'remote', markets: ['India', 'worldwide'], source: 'FEAT-006 Q9' });
  assert.deepEqual(company.ON_SITE_SUPPORT.regions, ['Tripura']);

  // 2. Copy oracle (FR-13, AC-17 item 1).
  assert.equal(lower.HOMEPAGE_LOWER_BRAND, company.COMPANY_INFO.shortName);
  assert.deepEqual(lower.HOMEPAGE_LOWER_SECTIONS, SECTIONS);
  assert.deepEqual(lower.HOMEPAGE_LOWER_AUDIENCE, D.audience);
  const { software: swServices, ...servicesRest } = lower.HOMEPAGE_LOWER_SERVICES;
  const { items: swItems, ...swRest } = swServices;
  const { software: swOracle, ...servicesOracle } = D.services;
  assert.deepEqual(servicesRest, servicesOracle);
  assert.deepEqual(swRest, swOracle);
  const { steps: processSteps, ...processRest } = lower.HOMEPAGE_LOWER_PROCESS;
  assert.deepEqual(processRest, D.process);
  assert.deepEqual(lower.HOMEPAGE_LOWER_EXAMPLE, D.example);
  assert.deepEqual(lower.HOMEPAGE_LOWER_ABOUT, { heading: D.about.heading, body: `${D.about.d20} ${D.about.d40}`, location: D.about.location, link: D.about.link });
  assert.deepEqual(lower.HOMEPAGE_LOWER_CLOSING, D.closing);
  assert.deepEqual(lower.HOMEPAGE_LOWER_CLOSING_VIDEO, D.closingVideo, 'FEAT-006 V1: D-44 comes from src/data');
  // FEAT-007 (ADR-008): VID-01/VID-02 are in the exported register only while the closing video ships.
  const expectedAlts = Object.fromEntries(Object.entries(D.alts).filter(([id]) => closingVideoShips || !id.startsWith('VID-')));
  assert.deepEqual(Object.fromEntries(lower.HOMEPAGE_LOWER_IMAGE_REGISTER.map((entry) => [entry.id, entry.alt])), expectedAlts);
  assert.deepEqual(Object.fromEntries(lower.HOMEPAGE_LOWER_IMAGE_REGISTER.filter((entry) => entry.caption).map((entry) => [entry.id, entry.caption])), D.captions);

  const lowerJsx = read('src/components/HomepageLower.jsx');
  const illustrationsJsx = read('src/components/HomepageLowerIllustrations.jsx');
  const homepageJsx = read('src/components/Homepage.jsx');
  const closingVideoJsx = read('src/components/ClosingBandVideo.jsx');
  const oracleStrings = collectStrings(D).filter((value) => value.length > 3 && !/^(IL|S|VID)-\d+$|^\/|^[a-z-]+$/.test(value));
  for (const value of oracleStrings) {
    for (const [file, source] of [['HomepageLower.jsx', lowerJsx], ['HomepageLowerIllustrations.jsx', illustrationsJsx], ['Homepage.jsx', homepageJsx], ['ClosingBandVideo.jsx', closingVideoJsx]]) {
      assert.ok(!source.includes(value) && !source.includes(escapeHtml(value)), `FEAT-006 copy must come from src/data, not ${file}: "${value}"`);
    }
  }
  // Strip innermost {expressions} (no nested JSX) so text beside an expression, e.g. `{label} Read more`, is still caught (FEAT-006 DEF-03).
  // FEAT-006 V1: the same check covers ClosingBandVideo.jsx.
  for (const [file, source] of [['HomepageLower.jsx', lowerJsx], ['ClosingBandVideo.jsx', closingVideoJsx]]) {
    let jsxText = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    for (let previous = ''; previous !== jsxText;) { previous = jsxText; jsxText = jsxText.replace(/\{[^{}<>]*\}/g, ''); }
    assert.doesNotMatch(jsxText, />[^<>{}]*[A-Za-z][^<>{}]*</, `${file} must contain no JSX text literals`);
  }
  assert.ok(!lowerJsx.includes('SAURIK IT'), 'The brand name must come from COMPANY_INFO.shortName');
  assert.doesNotMatch(lowerJsx, /tabIndex/, 'No tabIndex in the lower sections');
  assert.match(lowerJsx, /from '\.\.\/data\/homepageLowerContent'/);

  // 3. Derivation (AC-17 item 2; Gate B G-1).
  assert.deepEqual(swItems, SOFTWARE_CAPABILITIES.map(({ id, title, subtitle }) => ({ id, title, line: subtitle, to: `/software#${id}` })));
  assert.equal(processSteps, company.DELIVERY_PROCESS, 'S-3 uses DELIVERY_PROCESS by reference');
  const hwItems = lower.HOMEPAGE_LOWER_SERVICES.hardware.items;
  assert.equal(hwItems.length, 4);
  for (const item of hwItems.filter((entry) => entry.categoryId)) {
    assert.ok(HARDWARE_CATEGORIES.some((category) => category.id === item.categoryId), `Category ${item.categoryId} exists`);
    assert.equal(item.to, `/hardware#${item.categoryId}`);
  }
  assert.deepEqual(hwItems.map((item) => item.categoryId), ['cctv', 'computers', 'servers', null]);
  assert.ok(hwItems[0].title.includes(HARDWARE_CONFIRMED_OFFERINGS.cctvIntercomInstallation.name));
  assert.ok(hwItems[3].title.startsWith(HARDWARE_CONFIRMED_OFFERINGS.amc.name));
  assert.equal(lower.HOMEPAGE_LOWER_ABOUT.location, `Based in ${company.COMPANY_LOCATION.label}.`);

  // 4. Topics (FR-07, AC-10; Gate B G-8).
  const contactSource = read('src/pages/Contact.jsx');
  const exportedLinks = [];
  (function walk(value) {
    if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === 'object') {
      if (typeof value.to === 'string') exportedLinks.push(value.to);
      Object.values(value).forEach(walk);
    }
  })(Object.fromEntries(Object.entries(lower)));
  const topics = exportedLinks.filter((to) => to.startsWith('/contact?topic=')).map((to) => to.slice('/contact?topic='.length));
  assert.deepEqual([...new Set(topics)].sort(), ['cctv_commercial', 'cctv_residential', 'custom_apps', 'hardware_quote']);
  for (const topic of topics) {
    assert.ok(contactSource.includes(`'${topic}'`) || new RegExp(`\\b${topic}:`).test(contactSource), `Contact.jsx accepts topic ${topic}`);
  }
  assert.equal(exportedLinks.filter((to) => to === '/contact').length, 1, 'Exactly one bare /contact action');
  assert.equal(lower.HOMEPAGE_LOWER_CLOSING.action.to, '/contact');

  // 5. Claims (AC-15, AC-16, AC-18, AC-03, AC-14). Whole-word matching (owner answer to QA-Q1).
  const BANNED = ['north-?east', 'north east', 'assam', 'network\\w*', 'structured cabling', 'hosting', 'rental', 'cloud', '24/7', '24x7',
    'guarantee\\w*', 'accura\\w*', 'testimonial\\w*', 'certif\\w*', 'authori[sz]\\w*', 'trusted by', 'happy clients', 'our clients',
    'years of experience', 'best', 'leading', 'branch\\w*', 'our office', 'saurik track', 'arthos', 'ai chatbot', '48 working hours'];
  const bannedPattern = new RegExp(`(?<![\\w-])(?:${BANNED.join('|')})(?![\\w-])`, 'i');
  function assertLowerClaims(text, label) {
    const hit = text.match(bannedPattern);
    assert.ok(!hit, `${label} must not contain "${hit && hit[0]}"`);
    assert.doesNotMatch(text, /%|\d\+/, `${label} must not contain % or digit-plus`);
    assert.doesNotMatch(text, EMOJI, `${label} must not contain emoji`);
  }
  const exportedText = collectStrings(Object.fromEntries(Object.entries(lower).filter(([name]) => name !== 'HOMEPAGE_LOWER_IMAGE_REGISTER'))).join(' \n ');
  assertLowerClaims(exportedText, 'homepageLowerContent.js');
  assertLowerClaims(lower.HOMEPAGE_LOWER_IMAGE_REGISTER.map((entry) => `${entry.alt} ${entry.caption || ''}`).join(' \n '), 'Image register alt text');
  // On-site statements name Tripura in the same container: an S-1 group, the coverage line, or a sentence elsewhere.
  const onSiteContainers = [
    ...lower.HOMEPAGE_LOWER_AUDIENCE.groups.map((group) => `${group.title} ${group.line}`),
    lower.HOMEPAGE_LOWER_SERVICES.hardware.coverage,
    ...sentences(lower.HOMEPAGE_LOWER_ABOUT.body),
    ...collectStrings(lower.HOMEPAGE_LOWER_EXAMPLE).flatMap(sentences),
    ...sentences(lower.HOMEPAGE_LOWER_CLOSING.body),
  ];
  for (const container of onSiteContainers) {
    if (/on[\s-]?site/i.test(container)) assert.match(container, /Tripura/, `"on-site" must name Tripura in its container: ${container}`);
  }
  assert.doesNotMatch(collectStrings(lower.HOMEPAGE_LOWER_SERVICES.hardware.items).join(' '), /on[\s-]?site/i, 'Hardware items leave on-site wording to the coverage line');
  const softwareText = [
    ...collectStrings(lower.HOMEPAGE_LOWER_SERVICES.software),
    `${lower.HOMEPAGE_LOWER_AUDIENCE.groups[2].title} ${lower.HOMEPAGE_LOWER_AUDIENCE.groups[2].line}`,
    D.about.d40,
  ].join(' ');
  assert.doesNotMatch(softwareText, /Tripura|on[\s-]?site/i, 'Software text never names Tripura or on-site work');
  assert.ok(lower.HOMEPAGE_LOWER_ABOUT.body.endsWith(D.about.d40));
  for (const word of ['India', 'worldwide', 'remotely']) assert.ok(D.about.d40.includes(word));
  const audienceText = collectStrings(lower.HOMEPAGE_LOWER_AUDIENCE).filter((value) => !/^IL-\d+$/.test(value)).join(' ');
  assert.doesNotMatch(audienceText, /\d/, 'S-1 contains no digits');
  assert.doesNotMatch(audienceText, /(?<![\w-])(?:clients|customers include|worked with|trusted|rubber|bamboo|tea|pharma|healthcare|fmcg)(?![\w-])/i, 'S-1 names no clients or sectors');
  const serverText = `${hwItems[2].title} ${hwItems[2].line}`;
  assert.doesNotMatch(serverText, /\b(?:sale|sales|hosting|rental|cloud)\b/i, 'The server item is installation and service only');
  const amcText = `${hwItems[3].title} ${hwItems[3].line}`.replace('annual maintenance contract', '');
  assert.doesNotMatch(amcText, /\d|₹|\bRs\b|\bINR\b|\b(?:years?|yearly|months?|visits?|responses?|hours?|days?|within|covers|coverage|free|unlimited)\b/i, 'The AMC item states no terms');

  // 6. Image register (FR-19, AC-25 item 1).
  const illustrationKeys = [...illustrationsJsx.matchAll(/^\s*'(IL-\d+)':\s*\w+,\s*$/gm)].map((match) => match[1]);
  const register = lower.HOMEPAGE_LOWER_IMAGE_REGISTER;
  // FEAT-006 V1 (VR-11): the register also holds the S-6 video (VID-01) and its poster (VID-02).
  assert.deepEqual(register.map((entry) => entry.id), ['IL-01', 'IL-02', 'IL-03', 'IL-04', 'IL-05', 'IL-06', ...(closingVideoShips ? ['VID-01', 'VID-02'] : [])]);
  for (const entry of register) {
    for (const field of ['id', 'section', 'source', 'author', 'licence', 'permittedUse']) {
      assert.ok(typeof entry[field] === 'string' && entry[field].trim(), `${entry.id}: ${field} is required`);
    }
    assert.ok(['B', 'C'].includes(entry.type), `${entry.id}: type is B or C`);
    assert.match(entry.date, /^\d{4}-\d{2}-\d{2}$/, `${entry.id}: ISO date`);
    assert.equal(typeof entry.alt, 'string');
    assert.ok(entry.width > 0 && entry.height > 0, `${entry.id}: positive dimensions`);
    assert.equal(entry.section, ILLUSTRATION_SECTIONS[entry.id]);
    // FEAT-006 V1: the original-artwork licence applies to type B entries without a generator.
    if (entry.type === 'B' && !entry.generator) assert.equal(entry.licence, 'Original, SAURIK IT');
    if (entry.type === 'C') {
      assert.ok(entry.consentRecord && entry.premisesPermission === true && entry.redactionChecked === true, `${entry.id}: type C consent fields`);
      assert.notEqual(entry.section, 'S-4', 'No type C photo in S-4');
    }
  }
  assert.deepEqual(illustrationKeys, register.filter((entry) => entry.id.startsWith('IL-')).map((entry) => entry.id), 'Every illustration has exactly one register entry');
  assert.doesNotMatch(illustrationsJsx, /<text|<title|<desc|<image|foreignObject|<script|<style|<a[\s>]|<defs|href=|\sid=|\son[A-Z]\w*=/, 'Illustrations contain no text, ids, links or scripts');

  // 7. Motion policy (FR-16, NFR-09; Gate B G-3).
  assert.ok(policy.RISE_DISTANCE_PX >= 1 && policy.RISE_DISTANCE_PX <= 24 && policy.RISE_MAX_DISTANCE_PX === 24);
  assert.ok(policy.RISE_DURATION_MS >= 1 && policy.RISE_DURATION_MS <= 220 && policy.RISE_MAX_DURATION_MS === 220);
  const keyframes = policy.riseKeyframes(policy.RISE_DISTANCE_PX);
  assert.ok(keyframes.every((frame) => Object.keys(frame).join() === 'transform'), 'The rise animates transform only');
  assert.equal(keyframes.at(-1).transform, 'none');
  const stubWindow = (reduce, extra = {}) => ({
    IntersectionObserver: function IntersectionObserver() {},
    Element: { prototype: { animate() {} } },
    matchMedia: (query) => ({ matches: reduce && query === '(prefers-reduced-motion: reduce)' }),
    ...extra,
  });
  assert.equal(policy.canRise(undefined), false);
  const noObserver = stubWindow(false);
  delete noObserver.IntersectionObserver;
  assert.equal(policy.canRise(noObserver), false);
  assert.equal(policy.canRise(stubWindow(false, { Element: { prototype: {} } })), false);
  assert.equal(policy.canRise(stubWindow(true)), false);
  assert.equal(policy.canRise(stubWindow(false)), true);
  const riseHook = read('src/hooks/useSectionRise.js');
  assert.ok(riseHook.includes('.animate('), 'The rise uses Web Animations');
  assert.match(riseHook, /threshold: 0\b/);
  assert.doesNotMatch(riseHook, /fill:|opacity|requestAnimationFrame|setInterval|setTimeout|addEventListener\('scroll'/);
  assert.doesNotMatch(read('src/hooks/sectionRisePolicy.js'), /window\.|document\./, 'The policy module has no DOM side effects');

  // 8. CSS contract.
  const css = read('src/components/Homepage.css');
  const blockStart = css.indexOf('/* FEAT-006 lower sections (homepage only).');
  const blockEnd = css.indexOf('/* end FEAT-006 lower sections */');
  assert.ok(blockStart > css.indexOf('/* end FEAT-005 living background */') && blockEnd > blockStart && blockEnd < css.indexOf('/* DEF-08'),
    'The FEAT-006 CSS block sits between FEAT-005 and DEF-08');
  const block = css.slice(blockStart, blockEnd);
  assert.doesNotMatch(block, /infinite|@keyframes|figcaption|filter\s*:|mix-blend-mode|will-change|content-visibility/, 'FEAT-006 CSS bans');
  assert.ok(!css.includes('[data-rise'), 'No CSS rule for the rise marker (no start state in CSS)');
  assert.ok(/#2456a6/i.test(block) && /#087f72/i.test(block), 'FEAT-006 CSS uses both division accents');
  assert.match(block, /@media \(forced-colors: active\)/);
  assert.match(block, /@media print/);
  for (const link of ['lower-item h3 a', 'lower-chip', 'lower-text-link']) {
    assert.match(block, new RegExp(`\\.${link.replace(/ /g, ' ')} \\{[^}]*min-height: 44px`), `${link} targets are at least 44 px tall (QA-Q10)`);
  }
  assert.match(block, /\.lower-action \{[^}]*min-height: 48px/);
  assert.match(block, /\.lower-cta \{[^}]*min-height: 52px/);

  // 9. Bundle and route containment (FR-18, FEAT-007 FR-09): the lower sections ship in the default bundle and render on / only.
  const bundles = fs.readdirSync(path.join(dist, 'assets')).filter((file) => file.endsWith('.js'))
    .map((file) => fs.readFileSync(path.join(dist, 'assets', file), 'utf8')).join('\n');
  for (const marker of ['data-homepage-lower', D.audience.heading, D.closing.body, 'Original, SAURIK IT', D.alts['IL-04'], 'lower-illustration']) {
    assert.ok(bundles.includes(marker), `"${marker}" ships in the default bundle`);
  }
  for (const file of OTHER_ROUTES) {
    assert.doesNotMatch(readDist(file), /data-homepage-lower|lower-section|data-illustration/, `${file} carries no FEAT-006 markup`);
  }

  // 10. Structure (AC-01, AC-02, AC-04).
  const preview = home;
  const region = between(preview, 'data-homepage-lower', '</main>', 'lower region');
  const sectionTags = [...region.matchAll(/<section [^>]*>/g)];
  assert.equal(sectionTags.length, 6, 'Exactly six lower sections');
  const sectionHtml = {};
  sectionTags.forEach((match, index) => {
    const tag = match[0];
    const expected = SECTIONS[index];
    assert.equal(attr(tag, 'id'), expected.anchor);
    assert.equal(attr(tag, 'aria-labelledby'), expected.headingId);
    assert.equal(attr(tag, 'data-lower-section'), expected.id);
    const end = index + 1 < sectionTags.length ? sectionTags[index + 1].index : region.length;
    const html = region.slice(match.index, end);
    sectionHtml[expected.id] = html;
    const h2s = html.match(/<h2[^>]*>[\s\S]*?<\/h2>/g) || [];
    assert.equal(h2s.length, 1, `${expected.id} has exactly one h2`);
    assert.equal(attr(h2s[0].match(/<h2[^>]*>/)[0], 'id'), expected.headingId);
    assert.equal(textOf(h2s[0]), HEADINGS[index]);
    const label = html.match(/<p class="lower-label">([\s\S]*?)<\/p>/);
    assert.ok(label && html.indexOf(label[0]) < html.indexOf('<h2'), `${expected.id} story label precedes the h2`);
    assert.equal(textOf(label[1]), expected.label);
    assert.doesNotMatch(html, /<h1[\s>]/, 'No h1 in the lower sections');
  });
  assert.equal((preview.match(/<h1[\s>]/g) || []).length, 1);
  assert.ok(preview.indexOf('<footer') > preview.lastIndexOf('</section>'), 'The footer follows the lower sections');

  // 11. S-1 (AC-03).
  const s1 = sectionHtml['S-1'];
  assert.doesNotMatch(s1, /<a[\s>]/, 'S-1 has no links');
  const s1Attributes = [...s1.matchAll(/\s(?:aria-label|alt|title)="([^"]*)"/g)].map((m) => m[1]).join(' ');
  assert.doesNotMatch(`${textOf(s1)} ${s1Attributes}`, /\d/, 'S-1 has no digits');
  assert.deepEqual((s1.match(/<h3[^>]*>[\s\S]*?<\/h3>/g) || []).map(textOf), D.audience.groups.map((group) => group.title));

  // 12. Links (AC-05, AC-06, AC-07, AC-11).
  const hrefs = (html) => [...html.matchAll(/<a [^>]*href="([^"]*)"/g)].map((m) => decode(m[1]));
  const s2 = sectionHtml['S-2'];
  const hardwarePanel = s2.slice(s2.indexOf('lower-panel--hardware'), s2.indexOf('lower-panel--software'));
  const softwarePanel = s2.slice(s2.indexOf('lower-panel--software'));
  assert.deepEqual(hrefs(hardwarePanel), ['/hardware#cctv', '/contact?topic=cctv_residential', '/contact?topic=cctv_commercial',
    '/hardware#computers', '/hardware#servers', '/contact?topic=hardware_quote', '/contact?topic=hardware_quote']);
  assert.deepEqual(hrefs(softwarePanel), [...SOFTWARE_CAPABILITIES.map(({ id }) => `/software#${id}`), '/contact?topic=custom_apps']);
  assert.ok(textOf(hardwarePanel).includes(D.services.hardware.label) && textOf(softwarePanel).includes(D.services.software.label), 'Panels carry visible division labels');
  assert.ok(textOf(hardwarePanel).includes(D.services.hardware.coverage) && textOf(softwarePanel).includes(D.services.software.coverage));
  for (const enquiry of D.services.hardware.items[0].enquiries) {
    const chip = hardwarePanel.match(new RegExp(`<a [^>]*aria-label="${enquiry.accessibleName}"[^>]*>[\\s\\S]*?</a>`));
    assert.ok(chip, `Missing D-39 name ${enquiry.accessibleName}`);
    assert.equal(attr(chip[0], 'href'), enquiry.to);
    assert.equal(textOf(chip[0]), enquiry.label);
    assert.ok(enquiry.accessibleName.toLowerCase().includes(enquiry.label.toLowerCase()), 'The visible label is part of the accessible name (WCAG 2.5.3)');
  }
  const regionHrefs = hrefs(region);
  for (const href of regionHrefs) {
    assert.ok(!href.includes('/#') && !href.includes('/?'), `No trailing slash before # or ?: ${href}`);
    assert.doesNotMatch(href, /wa\.me|whatsapp|\/track|\/arthos|\/ai-chatbot/i, `No WhatsApp or product links in the lower sections: ${href}`);
  }
  assert.equal(regionHrefs.filter((href) => href === '/contact').length, 1, 'Exactly one bare /contact link');
  assert.ok(hrefs(sectionHtml['S-6']).includes('/contact'), 'The bare /contact link is in S-6');
  const closingAction = (sectionHtml['S-6'].match(/<a [^>]*>/g) || []).find((tag) => attr(tag, 'href') === '/contact');
  assert.ok(closingAction && /\sdata-nudge-avoid[=\s>]/.test(closingAction), 'The S-6 action is on the nudge avoid list (Gate B G-4)');
  assert.equal((region.match(/data-nudge-avoid/g) || []).length, 1, 'Only the S-6 action avoids the nudge');
  assert.doesNotMatch(region, /tabindex/i);

  // 13. S-3, S-4, S-5, S-6 (AC-11 to AC-14).
  const s3 = sectionHtml['S-3'];
  assert.equal((s3.match(/<ol[\s>]/g) || []).length, 1);
  const stepItems = s3.match(/<li[^>]*>[\s\S]*?<\/li>/g) || [];
  assert.equal(stepItems.length, 4);
  stepItems.forEach((item, index) => {
    const { step, name, description, output } = company.DELIVERY_PROCESS[index];
    const text = textOf(item);
    for (const value of [step, name, description, output]) assert.ok(text.includes(value), `S-3 step ${step} shows ${value}`);
  });
  const s4Text = textOf(sectionHtml['S-4']);
  for (const value of [D.example.notice, D.example.body, ...D.example.steps.map((step) => step.text), ...D.example.nodes.map((node) => node.label)]) {
    assert.ok(s4Text.includes(value), `S-4 shows "${value}"`);
  }
  assert.ok(sectionHtml['S-4'].indexOf('lower-notice') < sectionHtml['S-4'].indexOf('<h2'), 'The D-15 label sits above the S-4 heading');
  assert.doesNotMatch(s4Text, /network|multi-site operator/i);
  const s5Text = textOf(sectionHtml['S-5']);
  for (const value of [company.COMPANY_INFO.name, D.about.d20, D.about.d40, D.about.location, D.about.link.label]) assert.ok(s5Text.includes(value), `S-5 shows "${value}"`);
  assert.ok(hrefs(sectionHtml['S-5']).includes('/about'));
  assert.ok(textOf(sectionHtml['S-6']).includes(D.closing.body) && textOf(sectionHtml['S-6']).includes(D.closing.action.label));

  // 14. Rendered claims (AC-15, AC-16).
  const regionText = textOf(region.slice(region.indexOf('>') + 1));
  const regionAttributes = [...region.matchAll(/\s(?:aria-label|alt|title)="([^"]*)"/g)].map((m) => decode(m[1])).join(' \n ');
  assertLowerClaims(regionText, 'Lower-section text');
  assertLowerClaims(regionAttributes, 'Lower-section attributes');
  assert.ok(!regionText.includes('48 working hours'));
  assert.equal(regionText.split('Agartala').length - 1, 1, '"Agartala" appears once, in S-5');
  for (const phrase of ['Regional Operational Focus', 'Rubber & Bamboo', 'Tea & Agro-Horticulture', 'FMCG & Wholesale', 'Healthcare & Pharma']) {
    assert.ok(!textOf(preview).includes(phrase), `The old sector section is gone: ${phrase}`);
  }

  // 15. Illustrations (AC-25 items 1-3 and 6, AC-26 item 3; Gate B G-2).
  const svgs = [...region.matchAll(/<svg [^>]*class="lower-illustration"[^>]*>[\s\S]*?<\/svg>/g)].map((m) => m[0]);
  const byId = Object.fromEntries(register.map((entry) => [entry.id, entry]));
  let totalBytes = 0;
  assert.equal(svgs.length, 5, 'IL-04 and IL-05 plus three IL-06 glyphs');
  for (const svg of svgs) {
    const open = svg.match(/^<svg [^>]*>/)[0];
    const id = attr(open, 'data-illustration');
    const entry = byId[id];
    assert.ok(entry, `${id} has a register entry`);
    const owner = Object.entries(sectionHtml).find(([, html]) => html.includes(svg));
    assert.ok(owner && owner[0] === entry.section, `${id} renders in ${entry.section}`);
    assert.ok(attr(open, 'viewBox') && attr(open, 'width') && attr(open, 'height'), `${id} reserves its dimensions`);
    if (entry.alt) {
      assert.equal(attr(open, 'role'), 'img');
      assert.equal(attr(open, 'aria-label'), entry.alt);
    } else {
      assert.equal(attr(open, 'aria-hidden'), 'true');
    }
    assert.doesNotMatch(svg, /<(?:text|title|desc|image|foreignObject|script|style|a|defs)[\s>]|href=|\sid=/, `${id} contains no banned SVG content`);
    const bytes = Buffer.byteLength(svg, 'utf8');
    assert.ok(bytes <= 30 * 1024, `${id} serialized SVG is ${bytes} bytes (max 30 KB)`);
    totalBytes += bytes;
  }
  assert.ok(totalBytes <= 60 * 1024, `Lower-section SVG total is ${totalBytes} bytes (max 60 KB)`);
  // FEAT-006 V1 (VR-11): no raster image in S-1 to S-5. S-6 holds one lazy, decorative poster only while the video ships.
  const audienceImages = sectionHtml['S-1'].match(/<img [^>]*>/g) || [];
  assert.equal(audienceImages.length, 3, 'Three audience images');
  for (const [index, id] of ['IL-01', 'IL-02', 'IL-03'].entries()) {
    const image = audienceImages[index];
    const entry = byId[id];
    for (const [name, value] of [['src', entry.src], ['alt', entry.alt], ['loading', 'lazy'], ['decoding', 'async'], ['width', '800'], ['height', '500']]) {
      assert.equal(attr(image, name), value, `${id}: ${name}`);
    }
    assert.ok(fs.statSync(path.join(dist, entry.src.slice(1))).size <= 100 * 1024, `${id}: image budget`);
  }
  for (const id of ['S-2', 'S-3', 'S-4', 'S-5']) assert.doesNotMatch(sectionHtml[id], /<img[\s>]/, `No raster images in ${id}`);
  assert.doesNotMatch(sectionHtml['S-5'], /<(?:img|picture|video)[\s>]/, 'S-5 has no img, picture or video');
  if (!closingVideoShips) {
    // FEAT-007 FR-07 / AC-11, design.md 5: no media DOM at all while the video is withdrawn.
    assert.doesNotMatch(sectionHtml['S-6'], /<(?:img|picture|video|source)[\s>]|data-closing-media|closing-media|closing-video-toggle|Pause background video/, 'S-6 has no media layer, poster, video or control');
  } else {
    const s6Images = sectionHtml['S-6'].match(/<img [^>]*>/g) || [];
    assert.equal(s6Images.length, 1, 'S-6 has exactly one img (the poster)');
    const closingMedia = between(sectionHtml['S-6'], 'data-closing-media', 'class="wrap"', 'S-6 media layer');
    const poster = s6Images[0];
    assert.ok(closingMedia.includes(poster), 'The poster sits inside [data-closing-media]');
    for (const [name, value] of [['alt', ''], ['loading', 'lazy'], ['decoding', 'async'], ['width', '1280'], ['height', '400']]) {
      assert.equal(attr(poster, name), value, `Poster ${name}="${value}"`);
    }
    assert.equal(attr(poster, 'src'), '/media/closing-band/closing-band-poster-1280x400.jpg', 'Poster src is the JPEG');
    const posterSource = closingMedia.match(/<source [^>]*>/);
    assert.ok(posterSource && closingMedia.indexOf(posterSource[0]) < closingMedia.indexOf(poster), 'A WebP source precedes the poster img');
    assert.equal(attr(posterSource[0], 'type'), 'image/webp');
    assert.equal((posterSource[0].match(/\ssrcset="([^"]*)"/i) || [])[1], '/media/closing-band/closing-band-poster-1280x400.webp', 'The WebP source is the poster');
  }
  assert.doesNotMatch(`${sectionHtml['S-5']}${sectionHtml['S-6']}`, /data-illustration/, 'No visuals in S-5 or S-6');
  const figures = region.match(/<figure[^>]*>[\s\S]*?<\/figure>/g) || [];
  const captioned = figures.filter((figure) => figure.includes('<figcaption')).map((figure) => ({
    id: attr(figure.match(/<(?:svg|img) [^>]*>/)[0], 'data-illustration'),
    caption: textOf(figure.match(/<figcaption class="lower-caption">([\s\S]*?)<\/figcaption>/)[1]),
  }));
  assert.deepEqual(captioned, [{ id: 'IL-03', caption: 'Example interface' }, { id: 'IL-05', caption: 'Example interface' }], 'Captions on IL-03 and IL-05 only');

  // 16. No start state (AC-23 item 4): sections and rise targets carry no inline style or offset value.
  assert.doesNotMatch(region, /<section [^>]*style=/);
  const riseTags = region.match(/<[^>]*data-rise[^>]*>/g) || [];
  assert.equal(riseTags.length, 6, 'One rise target per section');
  for (const tag of riseTags) {
    assert.doesNotMatch(tag, /style=/);
    assert.match(tag, /\sdata-rise=""/, 'The rise marker carries no value');
  }
}

// FEAT-006 V1: S-6 background video (technical-design LH-V1-9, new checks 1 to 8). Rescoped base assertions are
// marked "FEAT-006 V1" inside verifyHomepageLower above.
async function verifyClosingVideo(closingVideoShips) {
  const crypto = require('node:crypto');
  const { pathToFileURL } = require('node:url');
  const load = (relative) => import(pathToFileURL(path.join(root, relative)).href);
  const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');
  const lower = await load('src/data/homepageLowerContent.js');
  const policy = await load('src/hooks/closingVideoPolicy.js');
  // Oracle: the reviewed web set, pinned so any re-encode needs a fresh VQ-7 watermark check (GV-5).
  const MEDIA = {
    'closing-band-1280x400.webm': { max: 1600000, sha256: '788a93351b2f7b42fd1d81711b005a91a86827d0716bc9ac7d90ad7d8a32ec65' },
    'closing-band-1280x400.mp4': { max: 1600000, sha256: 'f05b384a227032f9c685c225abab5dca76bdb1b67f2b0f72ae35e5a1b60b8bb4' },
    'closing-band-poster-1280x400.webp': { max: 30720, sha256: 'efaac764e231093239825dede9c5728072382eec9d21044ea971d864c62993bd' },
    'closing-band-poster-1280x400.jpg': { max: 30720, sha256: '0c781d4103c4207255d2c9e1c631c7fb149f3f63f3b4a389b031ed6838f94fae' },
  };
  const names = Object.keys(MEDIA);

  // 1. The switch (FEAT-007 ADR-008, PR-9 item 9): a boolean literal, one predicate, terms confirmed (GV-4).
  const lowerSource = read('src/data/homepageLowerContent.js');
  assert.match(lowerSource, /^export const CLOSING_VIDEO_ENABLED = (?:true|false);$/m, 'CLOSING_VIDEO_ENABLED is a boolean literal');
  assert.equal(typeof lower.CLOSING_VIDEO_ENABLED, 'boolean');
  assert.equal(closingVideoShips, lower.CLOSING_VIDEO_ENABLED, 'hasClosingVideo() follows the switch');
  assert.deepEqual(lower.CLOSING_VIDEO_REGISTER_ENTRIES.map((entry) => entry.id), ['VID-01', 'VID-02']);
  for (const entry of lower.CLOSING_VIDEO_REGISTER_ENTRIES) assert.equal(entry.termsConfirmed, true, `${entry.id}: account terms confirmed by the owner (GV-4)`);
  const registerIds = lower.HOMEPAGE_LOWER_IMAGE_REGISTER.map((entry) => entry.id);
  assert.equal(registerIds.includes('VID-01') && registerIds.includes('VID-02'), closingVideoShips, 'The exported register holds VID-01/VID-02 only while the switch is on');
  assert.equal(registerIds.includes('VID-01') || registerIds.includes('VID-02'), closingVideoShips, 'Never one VID entry without the other');

  // 2. Media sources and config (FR-06): tracked at media/closing-band/, pinned to the reviewed set; the build reads them
  // from there, never from docs/.
  const mediaConfig = read('src/config/homepageMedia.js');
  for (const name of names) assert.ok(mediaConfig.includes(`'${name}'`), `CLOSING_MEDIA names ${name}`);
  assert.ok(mediaConfig.includes("sourceDirectory: 'media/closing-band'") && mediaConfig.includes("urlBase: '/media/closing-band'"), 'CLOSING_MEDIA points at media/closing-band');
  const prerenderSource = read('scripts/prerender.js');
  assert.ok(prerenderSource.includes('hasClosingVideo()') && prerenderSource.includes('CLOSING_MEDIA.sourceDirectory'), 'Prerender copies media only through the switch');
  assert.doesNotMatch(prerenderSource, /docs/, 'Prerender reads nothing from docs/');
  const sourceDirectory = path.join(root, 'media', 'closing-band');
  const distMediaDirectory = path.join(dist, 'media', 'closing-band');
  const mediaChecks = [];
  if (fs.existsSync(sourceDirectory)) mediaChecks.push(sourceDirectory);
  if (closingVideoShips) {
    assert.ok(fs.existsSync(distMediaDirectory), 'dist/media/closing-band exists while the video ships');
    assert.deepEqual(fs.readdirSync(distMediaDirectory).sort(), [...names].sort(), 'Exactly the four web files ship');
    mediaChecks.push(distMediaDirectory);
  } else {
    // FEAT-007 AC-11: no closing-band file anywhere in dist/, and none of its markup on /.
    for (const file of listFiles(dist)) {
      assert.ok(!path.basename(file).includes('closing-band'), `dist must not contain ${path.relative(dist, file)} while the video is withdrawn`);
    }
    // FEAT-008 DEF-01 (ADR-011): other media (dist/media/cctv-scenes/) may ship by data change, so only closing-band is barred.
    assert.equal(fs.existsSync(distMediaDirectory), false, 'No dist/media/closing-band folder while the video is withdrawn');
  }
  for (const directory of mediaChecks) {
    for (const name of names) {
      const bytes = fs.readFileSync(path.join(directory, name));
      assert.ok(bytes.length <= MEDIA[name].max, `${name} is ${bytes.length} bytes (max ${MEDIA[name].max})`);
      assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), MEDIA[name].sha256, `${name} matches the reviewed file (VQ-7, GV-5)`);
      if (name.endsWith('.webm')) {
        assert.equal(bytes.subarray(0, 4).toString('hex'), '1a45dfa3', 'WebM EBML signature');
        const firstCluster = bytes.indexOf(Buffer.from('1f43b675', 'hex'));
        const header = bytes.subarray(0, firstCluster > 0 ? firstCluster : bytes.length);
        for (const codec of ['A_OPUS', 'A_VORBIS', 'A_AAC']) assert.equal(header.indexOf(codec), -1, `WebM has no ${codec} track`);
        assert.ok(header.indexOf('V_VP9') > -1, 'WebM is VP9');
      }
      if (name.endsWith('.mp4')) {
        assert.equal(bytes.toString('ascii', 4, 8), 'ftyp', 'MP4 ftyp at byte 4');
        const boxes = [];
        for (let offset = 0; offset + 8 <= bytes.length;) {
          let size = bytes.readUInt32BE(offset);
          const type = bytes.toString('ascii', offset + 4, offset + 8);
          if (size === 1) size = Number(bytes.readBigUInt64BE(offset + 8));
          if (size === 0) size = bytes.length - offset;
          boxes.push({ type, offset, size });
          if (size < 8) break;
          offset += size;
        }
        const moov = boxes.find((box) => box.type === 'moov');
        const mdat = boxes.find((box) => box.type === 'mdat');
        assert.ok(moov && mdat && moov.offset < mdat.offset, 'MP4 faststart: moov precedes mdat');
        const moovBytes = bytes.subarray(moov.offset, moov.offset + moov.size);
        const handlers = [];
        for (let at = moovBytes.indexOf('hdlr'); at > -1; at = moovBytes.indexOf('hdlr', at + 4)) handlers.push(moovBytes.toString('ascii', at + 12, at + 16));
        assert.ok(handlers.includes('vide'), 'MP4 has a video handler');
        assert.ok(!handlers.includes('soun'), `MP4 has no audio handler (${handlers.join(', ')})`);
      }
      if (name.endsWith('.webp')) assert.ok(bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP', 'WebP signature');
      if (name.endsWith('.jpg')) assert.equal(bytes.subarray(0, 3).toString('hex'), 'ffd8ff', 'JPEG signature');
    }
  }

  // 3. Static / HTML (FR-V1-05, AC-V1-05; FEAT-007 AC-11) and the /privacy notice (FR-10, P-20 / OD-3).
  const homeHtml = fs.readFileSync(homeFile, 'utf8');
  const privacyHtml = readDist('privacy/index.html');
  const websitePrivacy = between(privacyHtml, '<section id="website-privacy"', '</section>', '/privacy #website-privacy');
  const notice = closingVideoShips ? P20_WITH_VIDEO : P20;
  assert.ok(websitePrivacy.endsWith(`<p>${notice}</p>`), '/privacy: the storage notice is the last child of #website-privacy');
  assert.ok(websitePrivacy.indexOf('</label>') > -1 && websitePrivacy.indexOf('</label>') < websitePrivacy.indexOf(notice), 'The notice follows the analytics checkbox label');
  assert.equal(privacyHtml.split(closingVideoShips ? P20 : P20_WITH_VIDEO).length - 1, 0, 'Only the matching notice variant is rendered');
  assert.doesNotMatch(homeHtml, /<video|autoplay|<source[^>]*type="video\/|poster=|closing-video-toggle/i, 'No video, autoplay, video source, poster attribute or control in the server HTML');
  if (!closingVideoShips) {
    const s6 = between(homeHtml, 'id="start-enquiry"', '</section>', 'S-6');
    assert.doesNotMatch(homeHtml, /data-closing-media|closing-media|closing-band|Pause background video/, '/ carries no closing-video markup while it is withdrawn');
    for (const value of ['Tell us what you need to install, build or service.', 'Describe your requirement on the contact page.', 'Discuss your requirement']) {
      assert.ok(s6.includes(value), `S-6 still shows "${value}"`);
    }
  } else {
    const s6 = between(homeHtml, 'id="start-enquiry"', '</section>', 'S-6');
    const mediaTag = s6.match(/<div [^>]*data-closing-media[^>]*>/);
    assert.ok(mediaTag, 'S-6 has a [data-closing-media] layer');
    assert.equal(attr(mediaTag[0], 'aria-hidden'), 'true', 'The media layer is aria-hidden');
    assert.ok(s6.indexOf(mediaTag[0]) < s6.indexOf('class="wrap"'), 'The media layer precedes .wrap');
    assert.ok(s6.includes('<span class="closing-media__overlay"></span>'), 'The overlay is server-rendered');
  }

  // 4. Component source (FR-V1-01, FR-V1-02, FR-V1-06, FR-V1-13).
  const component = read('src/components/ClosingBandVideo.jsx');
  for (const token of ['muted', 'loop', 'playsInline', 'aria-hidden="true"', 'aria-pressed', 'data-nudge-avoid', 'type="button"']) {
    assert.ok(component.includes(token), `ClosingBandVideo.jsx contains ${token}`);
  }
  const webmSource = component.indexOf('<source src={mediaUrl(webm)}');
  const mp4Source = component.indexOf('<source src={mediaUrl(mp4)}');
  assert.ok(webmSource > -1 && mp4Source > webmSource, 'The WebM source precedes the MP4 source');
  assert.doesNotMatch(component, /autoPlay|controls|<track|title=/, 'No autoPlay, controls, track or title');
  assert.match(component, /\{HOMEPAGE_LOWER_CLOSING_VIDEO\.pauseLabel\}/, 'The control label comes from HOMEPAGE_LOWER_CLOSING_VIDEO');
  assert.match(component, /from '\.\.\/data\/homepageLowerContent'/);
  // DEF-V1-01 and DEF-V1-02 wiring: the poster reports its failure; each <source> has its own handler.
  const posterTag = component.match(/<img[\s\S]*?\/>/);
  assert.ok(posterTag, 'The poster img is in ClosingBandVideo.jsx');
  for (const token of ['ref={video.posterRef}', 'onError={video.onPosterError}', 'onLoad={video.onPosterLoad}', "data-load={video.posterFailed ? 'failed' : undefined}"]) {
    assert.ok(posterTag[0].includes(token), `The poster img has ${token}`);
  }
  const sourceTags = component.match(/<source src=[^>]*\/>/g) || [];
  assert.equal(sourceTags.length, 2, 'Two video sources');
  for (const tag of sourceTags) assert.ok(tag.includes('onError={video.onSourceError}'), `Source uses onSourceError: ${tag}`);
  assert.match(component, /<video[^>]*onError=\{video\.onError\}/, 'The video element keeps its own onError');
  assert.doesNotMatch(component, /<source[^>]*onError=\{video\.onError\}/, 'No source calls the video-level onError');

  // 5. Policy (node import).
  assert.equal(policy.CLOSING_VIDEO_KEY, 'closing-band-video');
  assert.equal(policy.CLOSING_VIDEO_MIN_WIDTH_PX, 768);
  assert.equal(policy.CLOSING_VIDEO_ATTACH_MARGIN, '0px 0px 100% 0px');
  const stub = ({ width = 1440, reduce = false, forced = false, saveData, observer = true } = {}) => {
    const win = {
      navigator: saveData === undefined ? {} : { connection: { saveData } },
      matchMedia: (query) => ({
        matches: query === '(prefers-reduced-motion: reduce)' ? reduce
          : query === '(forced-colors: active)' ? forced
            : query === '(min-width: 768px)' ? width >= 768 : false,
      }),
    };
    if (observer) win.IntersectionObserver = function IntersectionObserver() {};
    return win;
  };
  assert.equal(policy.canPlayClosingVideo(undefined), false);
  assert.equal(policy.canPlayClosingVideo(stub({ observer: false })), false, 'No IntersectionObserver');
  assert.equal(policy.canPlayClosingVideo(stub({ saveData: true })), false, 'Save-Data');
  assert.equal(policy.canPlayClosingVideo(stub({ reduce: true })), false, 'Reduced motion');
  assert.equal(policy.canPlayClosingVideo(stub({ forced: true })), false, 'Forced colours');
  assert.equal(policy.canPlayClosingVideo(stub({ width: 767 })), false, 'Below 768 px');
  assert.equal(policy.canPlayClosingVideo(stub({ saveData: false })), true, 'Complete stub');
  assert.equal(policy.canPlayClosingVideo(stub()), true, 'No connection API');
  assert.equal(policy.hasPlayableSource(() => ''), false);
  assert.equal(policy.hasPlayableSource(undefined), false);
  assert.equal(policy.hasPlayableSource((type) => (type === policy.CLOSING_VIDEO_MP4_TYPE ? 'maybe' : '')), true);
  assert.equal(policy.hasPlayableSource((type) => (type === policy.CLOSING_VIDEO_WEBM_TYPE ? 'maybe' : '')), true);
  const reader = (values) => (key) => (key in values ? values[key] : null);
  assert.equal(policy.startsPaused(reader({ 'closing-band-video': 'paused' }), 'living-background'), true);
  assert.equal(policy.startsPaused(reader({ 'living-background': 'paused' }), 'living-background'), true);
  assert.equal(policy.startsPaused(() => null, 'living-background'), false, 'A reader that returns null (storage blocked)');
  assert.doesNotMatch(read('src/hooks/closingVideoPolicy.js'), /window\.|document\./, 'The policy module has no DOM side effects');
  // DEF-V1-02: a <source> error reaches the video's React onError too; only the element's own MEDIA_ERR counts.
  const videoNode = { error: { code: 4 } };
  assert.equal(policy.isOwnMediaError({ target: videoNode, currentTarget: videoNode }), true, 'The video element reports a MEDIA_ERR');
  assert.equal(policy.isOwnMediaError({ target: { tagName: 'SOURCE' }, currentTarget: { error: null } }), false, 'A source error handed to the video is ignored');
  assert.equal(policy.isOwnMediaError({ target: { error: null }, currentTarget: { error: null } }), false, 'No MEDIA_ERR, no failure');
  assert.equal(policy.isOwnMediaError(undefined), false);
  const sources = (playable) => {
    const video = { canPlayType: (type) => (playable.includes(type) ? 'maybe' : '') };
    const webmNode = { tagName: 'SOURCE', type: policy.CLOSING_VIDEO_WEBM_TYPE, parentElement: video };
    const mp4Node = { tagName: 'SOURCE', type: policy.CLOSING_VIDEO_MP4_TYPE, parentElement: video, nextElementSibling: null };
    webmNode.nextElementSibling = mp4Node;
    return { webmNode, mp4Node };
  };
  const both = sources([policy.CLOSING_VIDEO_WEBM_TYPE, policy.CLOSING_VIDEO_MP4_TYPE]);
  assert.equal(policy.laterSourceRemains(both.webmNode), true, 'A WebM-only failure falls through to the MP4');
  assert.equal(policy.laterSourceRemains(both.mp4Node), false, 'The MP4 failing exhausts every source');
  assert.equal(policy.laterSourceRemains(sources([policy.CLOSING_VIDEO_WEBM_TYPE]).webmNode), false, 'No playable MP4 left after the WebM fails');
  assert.equal(policy.laterSourceRemains(undefined), false);
  // DEF-V1-01: a finished request with no image is broken; a pending (lazy) or loaded poster is not.
  assert.equal(policy.posterBroken({ complete: true, naturalWidth: 0 }), true, 'Poster failed before hydration');
  assert.equal(policy.posterBroken({ complete: false, naturalWidth: 0 }), false, 'Poster not requested yet (lazy)');
  assert.equal(policy.posterBroken({ complete: true, naturalWidth: 1280 }), false, 'Poster loaded');
  assert.equal(policy.posterBroken(null), false);

  // 6. Hook source (LH-V1-6; DQ-V1-1 A: `started` is set by 'playing' and no pause listener changes it).
  const hook = read('src/hooks/useClosingVideo.js');
  for (const token of ['rootMargin', 'visibilitychange', 'writeKey(CLOSING_VIDEO_KEY', 'removeKey(CLOSING_VIDEO_KEY']) assert.ok(hook.includes(token), `useClosingVideo.js contains ${token}`);
  assert.match(hook, /\.play\(\)\.then\([\s\S]*?,\s*\(error\)\s*=>/, 'play() has a rejection handler');
  const together = `${hook}\n${component}`;
  assert.ok(/'playing'|onPlaying/.test(together) && together.includes('started'), 'The first playing event sets started');
  assert.doesNotMatch(together, /addEventListener\('pause'|onPause/, 'No pause listener (DQ-V1-1 A)');
  assert.doesNotMatch(hook, /requestAnimationFrame|setInterval|setTimeout|addEventListener\('scroll'|localStorage|fetch\(/, 'No timers, scroll listeners, direct storage or network calls');
  assert.match(hook, /const onError = useCallback\(\(event\) => \{\s*if \(isOwnMediaError\(event\)\) fail\(\);/, 'The video fails on its own MEDIA_ERR only (DEF-V1-02)');
  assert.match(hook, /const onSourceError = useCallback\(\(event\) => \{\s*if \(!laterSourceRemains\(event\.currentTarget\)\) fail\(\);/, 'A source error fails the video only when no source remains (DEF-V1-02)');
  assert.match(hook, /const posterRef = useCallback\(\(img\) => \{\s*if \(posterBroken\(img\)\) setPosterFailed\(true\);/, 'The poster is checked on mount (DEF-V1-01)');

  // 7. Register entries (AC-V1-20, FR-V1-11; GV-4 confirmed 2026-12-04). Checked on the source definitions, which stay
  // in CLOSING_VIDEO_REGISTER_ENTRIES whatever the switch (FEAT-007 OD-2).
  for (const id of ['VID-01', 'VID-02']) {
    const entry = lower.CLOSING_VIDEO_REGISTER_ENTRIES.find((item) => item.id === id);
    assert.ok(/confirmed by the owner on 2026-12-04/.test(entry.provenance), `${id}: provenance records the GV-4 confirmation`);
    assert.doesNotMatch(entry.permittedUse, /preview/i, `${id}: permitted use no longer says preview`);
    assert.ok(entry, `${id} is registered`);
    for (const field of ['id', 'type', 'source', 'author', 'licence', 'provenance', 'date', 'permittedUse', 'section']) {
      assert.ok(typeof entry[field] === 'string' && entry[field].trim(), `${id}: ${field} is required`);
    }
    assert.equal(entry.type, 'B');
    assert.equal(entry.section, 'S-6');
    assert.ok(entry.source.includes('AI-generated') && entry.source.includes('Google Gemini'), `${id}: source names the generator`);
    assert.equal(entry.generator, 'Google Gemini');
    assert.equal(entry.alt, '');
    assert.equal(entry.width, 1280);
    assert.equal(entry.height, 400);
    assert.equal(typeof entry.termsConfirmed, 'boolean');
    const text = collectStrings(entry).join(' \n ');
    assert.doesNotMatch(text, /(?<![\w-])network\w*/i, `${id}: no "network" in the register text`);
    assert.doesNotMatch(text, EMOJI);
  }

  // 8. CSS: the V1 block sits inside the FEAT-006 block and carries its own fallbacks.
  const css = read('src/components/Homepage.css');
  const v1Start = css.indexOf('/* FEAT-006 V1 closing video (homepage only;');
  const v1End = css.indexOf('/* end FEAT-006 V1 closing video */');
  const featStart = css.indexOf('/* FEAT-006 lower sections (homepage only).');
  const featEnd = css.indexOf('/* end FEAT-006 lower sections */');
  assert.ok(featStart > -1 && v1Start > featStart && v1End > v1Start && v1End < featEnd, 'The V1 block sits inside the FEAT-006 block, before its end marker');
  const v1 = css.slice(v1Start, v1End);
  assert.match(v1, /@media \(forced-colors: active\) \{[^}]*\.closing-media, [^}]*\.closing-video-toggle \{ display: none; \}/);
  assert.match(v1, /@media \(prefers-reduced-motion: reduce\) \{[^}]*\.closing-media__video, [^}]*\.closing-video-toggle \{ display: none; \}/);
  assert.match(v1, /@media print \{[^}]*\.closing-media, [^}]*\.closing-video-toggle \{ display: none; \}/);
  assert.match(v1, /\.closing-video-toggle \{[^}]*min-height: 44px/);
  assert.match(v1, /\.closing-media \{[^}]*pointer-events: none/);
  assert.match(v1, /\.closing-media__poster\[data-load="failed"\] \{ visibility: hidden; \}/, 'A failed poster is concealed (DEF-V1-01)');
  assert.match(v1, /\.closing-media\[data-state="started"\] \.closing-media__video \{ visibility: visible; \}/);
  assert.doesNotMatch(v1, /data-state="playing"/, 'No playing-state selector (DQ-V1-1 A)');
  assert.match(v1, /object-position: 100% 50%/);
  assert.doesNotMatch(v1, /infinite|@keyframes|figcaption|filter\s*:|mix-blend-mode|will-change|content-visibility/, 'FEAT-006 CSS bans hold in the V1 block');
}
