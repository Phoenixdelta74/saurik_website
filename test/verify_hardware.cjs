const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

// FEAT-008 (technical-design HW-10): /hardware uplift. Checks the page-scoped stylesheet and its parity with the
// homepage (ADR-010), the pre-rendered /hardware HTML, the claims and data constraints, and the D-17 media gate
// (ADR-011). Run after `npm.cmd run build`. Browser-only checks (computed styles, focus, viewports) belong to QA.
const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');
const load = (relative) => import(pathToFileURL(path.join(root, relative)).href);
const listFiles = (directory) => fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  const full = path.join(directory, entry.name);
  return entry.isDirectory() ? listFiles(full) : [full];
});

// ---------------------------------------------------------------------------------------------------------------
// CSS parsing: rules with their at-rule context, selector list and declarations.
function parseCss(css) {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [];
  const stack = [];
  let buffer = '';
  const norm = (value) => value.replace(/\s+/g, ' ').trim();
  for (const ch of source) {
    if (ch === '{') {
      stack.push(norm(buffer)); buffer = '';
    } else if (ch === '}') {
      const prelude = stack.pop();
      const body = buffer; buffer = '';
      if (prelude === undefined) throw new Error('Unbalanced CSS braces');
      if (prelude.startsWith('@')) continue;
      const declarations = [];
      let depth = 0; let current = '';
      for (const c of body) {
        if (c === '(') depth += 1;
        if (c === ')') depth -= 1;
        if (c === ';' && depth === 0) { declarations.push(current); current = ''; } else current += c;
      }
      declarations.push(current);
      const decls = [];
      for (const raw of declarations.map(norm).filter(Boolean)) {
        const colon = raw.indexOf(':');
        decls.push([raw.slice(0, colon).trim(), raw.slice(colon + 1).trim()]);
      }
      rules.push({ context: stack.filter((entry) => entry.startsWith('@')).join(' / '), prelude, selectors: splitSelectors(prelude), decls });
    } else buffer += ch;
  }
  assert.equal(stack.length, 0, 'CSS braces are balanced');
  return rules;
}
function splitSelectors(prelude) {
  const parts = []; let depth = 0; let current = '';
  for (const ch of prelude) {
    if (ch === '(' || ch === '[') depth += 1;
    if (ch === ')' || ch === ']') depth -= 1;
    if (ch === ',' && depth === 0) { parts.push(current.trim()); current = ''; } else current += ch;
  }
  parts.push(current.trim());
  return parts.filter(Boolean);
}
// Declarations for one selector in one context, merged in source order (later wins).
function declarationsFor(rules, selector, context) {
  const merged = new Map();
  let found = false;
  for (const rule of rules) {
    if (rule.context !== context || !rule.selectors.includes(selector)) continue;
    found = true;
    for (const [property, value] of rule.decls) merged.set(property, value);
  }
  return found ? merged : null;
}

const homeCss = read('src/components/Homepage.css');
const hwCss = read('src/pages/Hardware.css');
const homeRules = parseCss(homeCss);
const hwRules = parseCss(hwCss);

// 1. CSS scope and contract (HW-2.1 items 1, 2, 6, 7; HW-5).
const hwSource = hwCss.replace(/\/\*[\s\S]*?\*\//g, '');
for (const rule of hwRules) {
  for (const selector of rule.selectors) {
    assert.match(selector, /^\.hw-page(?![\w-])/, `Hardware.css selector must start with .hw-page: "${selector}"`);
    assert.doesNotMatch(selector, /homepage-opening|lower-section|data-homepage-lower|data-illustration|pv-|living-bg/, `Forbidden class word in "${selector}"`);
    for (const className of selector.match(/\.[a-zA-Z][\w-]*/g) || []) {
      assert.match(className, /^\.hw-/, `Hardware.css class names use the hw- prefix: "${className}" in "${selector}"`);
    }
  }
}
assert.ok(hwRules.length > 150, `Hardware.css parsed (${hwRules.length} rules)`);
assert.doesNotMatch(hwSource, /@font-face|@keyframes|\binfinite\b|:root/, 'Hardware.css declares no @font-face, @keyframes, infinite or :root');
for (const rule of hwRules) {
  for (const [property] of rule.decls) {
    if (/^transition/.test(property)) {
      assert.match(rule.context, /@media \(prefers-reduced-motion: no-preference\)/, `transition outside a no-preference block: "${rule.prelude}"`);
    }
    if (/backdrop-filter$/.test(property)) {
      assert.ok(rule.selectors.every((selector) => selector.includes('.hw-switch')), `backdrop-filter only on .hw-switch rules: "${rule.prelude}"`);
    }
  }
}
assert.match(hwSource, /@supports not \(\(backdrop-filter: blur\(1px\)\) or \(-webkit-backdrop-filter: blur\(1px\)\)\)/, 'Solid fallback when backdrop-filter is unsupported');
assert.match(hwSource, /@media \(prefers-reduced-transparency: reduce\)/, 'Solid fallback under reduced transparency');
assert.match(hwSource, /@media \(forced-colors: active\)/, 'Forced-colours block exists');
assert.match(hwSource, /@supports selector\(:has\(\*\)\)/, ':has() rules sit inside @supports selector(:has(*))');
assert.match(hwSource, /@supports not selector\(:has\(\*\)\) \{\s*\.hw-page \.hw-switch-group \{ display: none; \}/, 'Without :has() the switches hide and both premises blocks show');
for (const rule of hwRules) {
  if (rule.prelude.includes(':has(')) assert.ok(/@supports selector\(:has\(\*\)\)|forced-colors|prefers-reduced-motion: no-preference/.test(rule.context), `:has() rule outside its @supports block: "${rule.prelude}"`);
}
// Dark glass alpha floor (HW-5, T-5): 0.66 or more.
const viewTrack = declarationsFor(hwRules, '.hw-page .hw-switch--view', '');
const alpha = Number((viewTrack.get('background').match(/rgb\(18 40 62 \/ (\.\d+)\)/) || [])[1]);
assert.ok(alpha >= 0.66, `Dark glass alpha ${alpha} meets the 0.66 floor`);
// G-11: comparison focus ring #9fd9cf with a navy inner ring.
const viewFocus = declarationsFor(hwRules, '.hw-page .hw-switch--view .hw-switch__option:has(.hw-switch__input:focus-visible)', '@supports selector(:has(*))');
assert.equal(viewFocus.get('outline'), '3px solid #9fd9cf');
assert.equal(viewFocus.get('box-shadow'), '0 0 0 2px #12283e');
// Teal never styles a hardware control (FR-16, AC-24): --teal and --accent-sw are declared on the root only.
for (const rule of hwRules) {
  if (rule.prelude === '.hw-page') continue;
  for (const [, value] of rule.decls) assert.doesNotMatch(value, /--teal|--accent-sw|--tint-sw|#087f72|#00655c|#076e63/i, `No software colour in "${rule.prelude}"`);
}
// Bundle placement (ADR-010 item 6) and the single @font-face (item 2).
assert.match(read('src/main.jsx'), /import '\.\/components\/Homepage\.css';\s*(?:\/\/[^\n]*\n\s*)?import '\.\/pages\/Hardware\.css';/, 'main.jsx imports Hardware.css right after Homepage.css');
assert.ok(homeCss.includes('font-family: "Inter Variable";') && homeCss.includes('src: url("/fonts/InterVariable-latin.woff2")'), 'Homepage.css still declares the one Inter Variable @font-face');

// 2. Parity map (HW-10 item 2): [homepage selector, hardware selector, properties or 'all', context].
const H = (selector) => `.homepage-opening ${selector}`.trim();
const W = (selector) => `.hw-page ${selector}`.trim();
const M640 = '@media (min-width: 640px)';
const M1024 = '@media (min-width: 1024px)';
const M1180 = '@media (max-width: 1180px)';
const M1023 = '@media (max-width: 1023px)';
const M760 = '@media (max-width: 760px)';
const HOVER = '@media (hover: hover)';
const MOTION = '@media (prefers-reduced-motion: no-preference)';
const FORCED = '@media (forced-colors: active)';
const PARITY = [
  [H(':focus-visible'), W(':focus-visible'), 'all', ''],
  [H(':is(h1, h2, h3)'), W(':is(h1, h2, h3, h4)'), 'all', ''],
  [H(':is(ol, ul)'), W(':is(ol, ul)'), 'all', ''],
  [H('.wrap'), W('.hw-wrap'), 'all', ''],
  [H('.wrap'), W('.hw-wrap'), 'all', M640],
  [H('.wrap'), W('.hw-wrap'), 'all', M1024],
  [H('.lower-section'), W('.hw-section'), 'all', ''],
  [H('.lower-section--rule'), W('.hw-section--rule'), 'all', ''],
  [H('.lower-section--rule > .wrap'), W('.hw-section--rule > .hw-wrap'), 'all', ''],
  [H('.lower-section--band'), W('.hw-section--band'), 'all', ''],
  [H('.lower-label'), W('.hw-label'), 'all', ''],
  [H('.lower h2'), W('h2'), 'all', ''],
  [H('.lower-intro'), W('.hw-intro'), 'all', ''],
  [H('.lower-tag'), W('.hw-tag'), 'all', ''],
  [H('.lower-tag::before'), W('.hw-tag::before'), 'all', ''],
  [H('.lower-tag--hardware'), W('.hw-tag--hardware'), 'all', ''],
  [H('.lower-panel__label'), W('.hw-panel__label'), 'all', ''],
  // The homepage also resets h1 margin in a grouped rule; the page resets it with :where() instead.
  [H('h1'), W('h1'), ['max-width', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'text-wrap'], ''],
  [H('.lower-panel'), W('.hw-panel'), 'all', ''],
  [H('.lower-panel__icon'), W('.hw-icon-box'), 'all', ''],
  [H('.lower-chips'), W('.hw-chips'), 'all', ''],
  [H('.lower-chip'), W('.hw-chip'), 'all', ''],
  [H('.lower-chip:active'), W('.hw-chip:active'), 'all', ''],
  [H('.lower-action'), W('.hw-action'), 'all', ''],
  [H('.lower-action:active'), W('.hw-action:active'), 'all', ''],
  [H('.actions'), W('.hw-hero-actions'), 'all', ''],
  [H('.action'), W('.hw-hero-action'), 'all', ''],
  [H('.action:hover'), W('.hw-hero-action:hover'), 'all', ''],
  [H('.hardware'), W('.hw-hardware'), 'all', ''],
  [H('.lower-text-link'), W('.hw-text-link'), 'all', ''],
  [H('.lower-text-link:active'), W('.hw-text-link:active'), 'all', ''],
  [H('.lower-item h3'), W('.hw-item-title'), 'all', ''],
  [H('.lower-item h3 a'), W('.hw-item-title a'), 'all', ''],
  [H('.lower-arrow'), W('.hw-arrow'), 'all', ''],
  [H('.lower-item__line'), W('.hw-item-line'), 'all', ''],
  [H('.lower-cta'), W('.hw-cta'), 'all', ''],
  [H('.lower-head-split'), W('.hw-head-split'), 'all', ''],
  [H('.lower-head-split .lower-intro'), W('.hw-head-split .hw-intro'), 'all', ''],
  [H('.lower-steps'), W('.hw-steps'), 'all', ''],
  [H('.lower-step'), W('.hw-step'), 'all', ''],
  [H('.lower-step__num'), W('.hw-step__num'), 'all', ''],
  [H('.lower-step:not(:last-child)::before'), W('.hw-step:not(:last-child)::before'), 'all', ''],
  [H('.lower-step h3'), W('.hw-step h3'), 'all', ''],
  [H('.lower-step__desc'), W('.hw-step__desc'), 'all', ''],
  [H('.lower-about h2'), W('.hw-story'), ['font-size', 'font-weight', 'line-height', 'letter-spacing'], ''],
  [H('.intro p'), W('.hw-hero__intro'), ['margin-top', 'color', 'font-size', 'line-height', 'text-wrap'], ''],
  [H('.hero'), W('.hw-hero'), ['padding-block'], ''],
  [H('.lower-section--dark'), W('.hw-section--dark'), ['position', 'overflow', 'color', 'background-color'], ''],
  [H('.lower-section--dark h2'), W('.hw-section--dark h2'), 'all', ''],
  [H('.lower-section--dark .lower-intro'), W('.hw-section--dark .hw-intro'), 'all', ''],
  [H('.lower-section--dark :focus-visible'), W('.hw-section--dark :focus-visible'), 'all', ''],
  [H('.lower-closing__grid'), W('.hw-closing__grid'), 'all', ''],
  [H('.lower-item h3 a:hover'), W('.hw-item-title a:hover'), 'all', HOVER],
  [H('.lower-chip:hover'), W('.hw-chip:hover'), 'all', HOVER],
  [H('.lower-action:hover'), W('.hw-action:hover'), 'all', HOVER],
  [H('.lower-text-link:hover'), W('.hw-text-link:hover'), 'all', HOVER],
  [H('.lower-arrow'), W('.hw-arrow'), 'all', MOTION],
  [H('.lower-text-link svg'), W('.hw-text-link svg'), 'all', MOTION],
  [H('.lower-cta svg'), W('.hw-cta svg'), 'all', MOTION],
  [H('.lower-chip'), W('.hw-chip'), 'all', MOTION],
  [H('.lower-action'), W('.hw-action'), 'all', MOTION],
  [H('.lower-cta'), W('.hw-cta'), 'all', MOTION],
  [H('.lower-item h3 a:hover .lower-arrow'), W('.hw-item-title a:hover .hw-arrow'), 'all', MOTION],
  [H('.lower-text-link:hover svg'), W('.hw-text-link:hover svg'), 'all', MOTION],
  [H('.lower-cta:hover svg'), W('.hw-cta:hover svg'), 'all', MOTION],
  [H('.lower-cta:active'), W('.hw-cta:active'), 'all', MOTION],
  [H('.lower-action:active'), W('.hw-action:active'), 'all', MOTION],
  [H('.actions'), W('.hw-hero-actions'), 'all', M1180],
  [H('.lower-panel'), W('.hw-panel'), 'all', M1180],
  [H('.lower-section'), W('.hw-section'), 'all', M1023],
  [H('.lower-section--rule'), W('.hw-section--rule'), 'all', M1023],
  [H('.lower-section--rule > .wrap'), W('.hw-section--rule > .hw-wrap'), 'all', M1023],
  [H('.lower-head-split'), W('.hw-head-split'), 'all', M1023],
  [H('.lower-steps'), W('.hw-steps'), 'all', M1023],
  [H('.lower-step'), W('.hw-step'), 'all', M1023],
  [H('.lower-step:not(:last-child)::before'), W('.hw-step:not(:last-child)::before'), 'all', M1023],
  [H('.lower-step h3'), W('.hw-step h3'), 'all', M1023],
  [H('.lower-closing__grid'), W('.hw-closing__grid'), 'all', M1023],
  [H('.lower-cta'), W('.hw-cta'), 'all', M1023],
  [H('.lower-section'), W('.hw-section'), 'all', M760],
  [H('.lower-section--rule'), W('.hw-section--rule'), 'all', M760],
  [H('.lower-section--rule > .wrap'), W('.hw-section--rule > .hw-wrap'), 'all', M760],
  [H('.lower-label'), W('.hw-label'), 'all', M760],
  [H('.lower-panel'), W('.hw-panel'), 'all', M760],
  [H('.lower-steps'), W('.hw-steps'), 'all', M760],
  [H('.lower-cta'), W('.hw-cta'), 'all', M760],
  [H('h1'), W('h1'), 'all', M760],
  [H('.action'), W('.hw-hero-action'), 'all', M760],
  [H('.lower-section--dark :focus-visible'), W('.hw-section--dark :focus-visible'), 'all', FORCED],
];
// Allowed differences (HW-2.1 item 5), each with its reason. The test checks that each named rule exists.
const ALLOWED_DIFFERENCES = [
  [W('.hw-label::before'), '', '(a) solid --accent-hw label bar instead of the homepage blue/teal split (spec 5.1)'],
  [W('.hw-section--dark'), '', '(b) background-image: hardware-only glows, both #2456a6 (design.md decision 9)'],
  [W('.hw-section--dark .hw-label'), '', '(b) label text #c9d6e2 instead of the mint label (design.md section 4)'],
  [W('.hw-section--dark .hw-label::before'), '', '(b) label bar #7fb0ff (design.md section 4)'],
  [W('.hw-cta:hover'), HOVER, '(b) CTA hover #edf3fd instead of the teal-tinted #e8f3f0'],
  [W('.hw-cta:active'), '', '(b) CTA press #e0ebfc instead of the teal-tinted #dcefe9'],
  [W('.hw-switch--premises'), '', '(c) glass premises switch, no homepage counterpart (HW-5)'],
  [W('.hw-switch--view'), '', '(c) glass comparison switch, no homepage counterpart (HW-5)'],
  [W('.hw-scene'), '', '(c) CCTV scene frame, no homepage counterpart (HW-6)'],
  [W('.hw-hardware--quiet'), '', '(d) quiet WhatsApp variant of the hardware hero action'],
  [W('.hw-hero__intro'), '', '(d) hero intro measure 46ch (Gate B Q5 chips)'],
  [W('.hw-hero-actions'), M1023, '(d) two hero actions side by side again once the hero is one column (below 1024 px)'],
  [W('.hw-hero .hw-wrap'), M1024, '(d) DES-01: the mockup 7fr / 5fr hero grid, chips in the right column'],
  [W('.hw-jump'), M1024, '(d) DES-01: chips bottom-aligned in the right hero column'],
  [W('.hw-jump__label'), '', '(d) DES-01: visible "On this page" label over the chips (1024 px and wider)'],
  [W('.hw-split'), '', '(d) computers and servers 7fr / 5fr page grid'],
  [W('.hw-faq__grid'), '', '(d) questions 5fr / 7fr page grid'],
];
const sameValue = (a, b) => a.replace(/\s+/g, ' ').trim() === b.replace(/\s+/g, ' ').trim();
for (const [homeSelector, hwSelector, properties, context] of PARITY) {
  const home = declarationsFor(homeRules, homeSelector, context);
  const hw = declarationsFor(hwRules, hwSelector, context);
  const where = `${hwSelector} vs ${homeSelector}${context ? ` in ${context}` : ''}`;
  assert.ok(home, `Parity source missing in Homepage.css: ${homeSelector} ${context}`);
  assert.ok(hw, `Parity mirror missing in Hardware.css: ${hwSelector} ${context}`);
  const keys = properties === 'all' ? [...new Set([...home.keys(), ...hw.keys()])] : properties;
  for (const key of keys) {
    assert.ok(home.has(key) && hw.has(key), `Parity: "${key}" must be declared on both sides (${where})`);
    assert.ok(sameValue(home.get(key), hw.get(key)), `Parity drift on "${key}": "${hw.get(key)}" should be "${home.get(key)}" (${where})`);
  }
}
for (const [selector, context, reason] of ALLOWED_DIFFERENCES) {
  assert.ok(declarationsFor(hwRules, selector, context), `Allowed difference ${reason} names a rule that exists: ${selector}`);
}
// DES-01 (design-check.md): the approved hero grid at 1024 px and wider, chips in column 2, label shown only there.
const heroGrid = declarationsFor(hwRules, W('.hw-hero .hw-wrap'), M1024);
assert.equal(heroGrid.get('display'), 'grid', 'DES-01: the hero is a grid at 1024 px and wider');
assert.equal(heroGrid.get('grid-template-columns'), 'minmax(0, 7fr) minmax(0, 5fr)', 'DES-01: hero columns are 7fr / 5fr');
assert.equal(heroGrid.get('align-items'), 'end', 'DES-01: hero columns are bottom-aligned');
assert.equal(declarationsFor(hwRules, W('.hw-hero .hw-wrap > :not(.hw-jump)'), M1024).get('grid-column'), '1', 'DES-01: hero copy in column 1');
const jumpWide = declarationsFor(hwRules, W('.hw-jump'), M1024);
assert.equal(jumpWide.get('grid-column'), '2', 'DES-01: chips in column 2');
assert.equal(jumpWide.get('margin-top'), '0', 'DES-01: no chip offset in column 2');
assert.equal(declarationsFor(hwRules, W('.hw-jump__label'), '').get('display'), 'none', 'DES-01: label hidden below 1024 px');
assert.equal(declarationsFor(hwRules, W('.hw-jump__label'), M1024).get('display'), 'block', 'DES-01: label shown at 1024 px and wider');
const ruleIndex = (selector, context) => hwRules.findIndex((rule) => rule.context === context && rule.selectors.includes(selector));
assert.ok(ruleIndex(W('.hw-jump__label'), '') < ruleIndex(W('.hw-jump__label'), M1024), 'DES-01: the base label rule precedes the 1024 px rule (equal specificity)');
// DES-02: equal comparison segments, and the narrow-phone padding after the 760 px rule it overrides.
assert.equal(viewTrack.get('grid-template-columns'), 'minmax(0, 1fr) minmax(0, 1fr)', 'DES-02: comparison segments are truly equal');
const M380 = '@media (max-width: 380px)';
const viewOption = W('.hw-switch--view .hw-switch__option');
assert.equal(declarationsFor(hwRules, viewOption, M380).get('padding'), '0 6px', 'DES-02: 6 px segment padding at 380 px and narrower');
assert.ok(ruleIndex(viewOption, M760) < ruleIndex(viewOption, M380), 'DES-02: the 380 px rule follows the 760 px rule');
// Root custom properties equal the same-named homepage properties.
const hwRoot = declarationsFor(hwRules, '.hw-page', '');
const rootSources = [declarationsFor(homeRules, '.homepage-opening', ''), declarationsFor(homeRules, H('.lower'), ''), declarationsFor(homeRules, H('.lower-panel'), '')];
for (const [property, value] of hwRoot) {
  const source = rootSources.find((declarations) => declarations.has(property));
  assert.ok(source, `.hw-page declares "${property}", which the homepage scope does not`);
  assert.ok(sameValue(source.get(property), value), `.hw-page ${property} "${value}" must equal the homepage "${source.get(property)}"`);
}

// 3 to 6 need the data modules and the build.
(async () => {
  const hardware = await load('src/data/hardwareData.js');
  const company = await load('src/data/companyData.js');
  const lower = await load('src/data/homepageLowerContent.js');
  const media = await load('src/config/hardwareMedia.js');
  const { CCTV_SCENE_REGISTER } = await load('src/data/cctvSceneRegister.js');
  const { HARDWARE_PAGE: PAGE, BUYING_PROCESS, HARDWARE_FAQS } = hardware;

  const decode = (text) => text.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const textOf = (html) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  const htmlFile = fs.readFileSync(path.join(dist, 'hardware', 'index.html'), 'utf8');
  const main = htmlFile.slice(htmlFile.indexOf('<main'), htmlFile.indexOf('</main>') + '</main>'.length);
  const mainText = textOf(main);
  const contact = (topic) => `/contact?topic=${topic}`;

  // 3. Static HTML of /hardware.
  assert.match(main, /<div class="hw-page">/, '/hardware renders the .hw-page root');
  assert.equal((main.match(/<h1[\s>]/g) || []).length, 1, 'Exactly one h1');
  assert.doesNotMatch(main, /<h[4-6][\s>]/, 'No h4, h5 or h6');
  const levels = [...main.matchAll(/<h([1-6])[\s>]/g)].map((match) => Number(match[1]));
  assert.equal(levels[0], 1, 'The h1 comes first');
  levels.forEach((level, index) => { if (index) assert.ok(level <= levels[index - 1] + 1, `Heading level skipped at heading ${index + 1}`); });
  for (const id of ['cctv', 'computers', 'servers']) assert.match(main, new RegExp(`<section[^>]*\\bid="${id}"`), `#${id} is on a <section>`);
  assert.doesNotMatch(main, /id="amc"/, 'No AMC anchor is added (D-12, Q3)');
  const anchors = [...main.matchAll(/<a\s[^>]*>/g)].map((match) => match[0]);
  const hrefs = anchors.map((tag) => decode(tag.match(/href="([^"]*)"/)[1])).sort();
  const expected = [contact(PAGE.hero.quoteAction.topic), company.COMPANY_INFO.whatsappLink, '#cctv', '#computers', '#servers',
    ...PAGE.cctv.premises.map((premises) => contact(premises.action.topic)), PAGE.cctv.guide.to,
    contact(PAGE.computers.action.topic), contact(PAGE.servers.action.topic), contact(PAGE.closing.action.topic),
    ...(PAGE.amc ? [contact(PAGE.amc.topic)] : [])].sort();
  assert.deepEqual(hrefs, expected, 'The link set in <main> is exactly the spec section 4 set');
  for (const topic of ['hardware_quote', 'cctv_commercial', 'cctv_residential', 'hardware_computers', 'hardware_servers']) {
    assert.ok(hrefs.includes(contact(topic)), `${topic} is in the static HTML`);
  }
  const whatsapp = anchors.find((tag) => tag.includes('wa.me'));
  assert.match(whatsapp, /target="_blank"/);
  assert.match(whatsapp, /rel="noopener noreferrer"/);
  const requiredText = [PAGE.hero.title, PAGE.hero.location, PAGE.cctv.heading, PAGE.cctv.story, PAGE.cctv.invitation,
    PAGE.cctv.guide.label, PAGE.cctv.quotationNote, PAGE.cctv.intercomNote, PAGE.amc && PAGE.amc.title, PAGE.amc && PAGE.amc.line,
    PAGE.computers.heading, PAGE.servers.heading, PAGE.process.heading, PAGE.faq.heading, PAGE.closing.heading,
    PAGE.computers.panelHeading, PAGE.servers.panelHeading, PAGE.servers.clarification.text,
    ...PAGE.cctv.premises.flatMap((premises) => [premises.option, premises.action.label, premises.tag, premises.lead, premises.note,
      ...premises.cards.flatMap((card) => [card.title, card.text])]),
    ...PAGE.computers.scope, ...PAGE.servers.scope, ...[...PAGE.computers.panelItems, ...PAGE.servers.panelItems].flatMap((item) => [item.title, item.text]),
    ...BUYING_PROCESS.flatMap((step) => [step.title, step.description]), ...HARDWARE_FAQS.flatMap((faq) => [faq.q, faq.a])].filter(Boolean);
  for (const text of requiredText) assert.ok(mainText.includes(text), `Static /hardware HTML contains: "${text}"`);
  assert.equal(PAGE.hero.location, 'Installed and serviced on-site in Tripura.', 'P-05');
  // DES-01: the jump nav is named by a real, visible element carrying HARDWARE_PAGE.hero.jumpLabel (Gate B Q2).
  assert.equal(PAGE.hero.jumpLabel, 'On this page', 'Gate B Q2 jump label wording');
  const jumpNav = main.match(/<nav[^>]*class="hw-jump"[^>]*>/);
  assert.ok(jumpNav, 'The hero jump nav is in the static HTML');
  assert.match(jumpNav[0], /aria-labelledby="hw-jump-label"/, 'DES-01: the jump nav uses aria-labelledby');
  assert.doesNotMatch(jumpNav[0], /aria-label=/, 'DES-01: the jump nav has no aria-label as well');
  assert.ok(main.includes(`<p id="hw-jump-label" class="hw-jump__label">${PAGE.hero.jumpLabel}</p>`), 'DES-01: the label paragraph is the nav label');
  assert.equal(PAGE.cctv.intercomNote, 'Intercom installation can be included in the same enquiry.', 'P-08');
  // FAQ (D-16, G-9): every answer in the HTML; the first open, the rest hidden.
  HARDWARE_FAQS.forEach((faq, index) => {
    const button = main.match(new RegExp(`<button[^>]*id="hw-faq-q-${index}"[^>]*>`));
    assert.ok(button, `FAQ ${index + 1} is a button`);
    assert.match(button[0], new RegExp(`aria-controls="hw-faq-a-${index}"`));
    assert.match(button[0], new RegExp(`aria-expanded="${index === 0}"`));
    const answer = main.match(new RegExp(`<div[^>]*id="hw-faq-a-${index}"[^>]*>`))[0];
    assert.equal(/\shidden=""/.test(answer), index > 0, `FAQ answer ${index + 1} hidden state`);
  });
  assert.equal((main.match(/rel="preload"/g) || []).length, 1, 'One font preload inside <main>');
  assert.ok(main.includes('<link rel="preload" href="/fonts/InterVariable-latin.woff2" as="font" type="font/woff2" crossorigin=""/>'));
  for (const forbidden of ['font-heading', 'btn-hardware', 'btn-secondary', 'btn-primary', 'badge-hardware', 'content-card', 'accent-teal',
    'text-accent-blue', 'bg-accent-blue', 'border-border-subtle', 'text-ink-primary', 'text-ink-secondary', 'Hardware Division', 'animate-in']) {
    assert.ok(!main.includes(forbidden), `<main> must not contain "${forbidden}"`);
  }
  assert.ok(main.includes('hw-premises--business') && main.includes('hw-premises--home'), 'Both premises blocks are in the static HTML');
  const radios = [...main.matchAll(/<input[^>]*name="hw-premises"[^>]*>/g)].map((match) => match[0]);
  assert.equal(radios.length, 2, 'Two premises radios');
  assert.ok(/value="business"/.test(radios.find((tag) => /checked=""/.test(tag)) || ''), 'Business is checked by default (D-15)');
  // The <head> metadata stays pinned (D-14).
  assert.match(htmlFile, /<title>CCTV, Computers &(?:amp;)? Server Infrastructure \| SAURIK IT<\/title>/);
  assert.match(htmlFile, /<link rel="canonical" href="https:\/\/www\.saurikit\.in\/hardware"/);

  // 4. Claims (spec 3.1, 3.2, AC-15). Existing wording kept verbatim is allowed in its own phrase only.
  const collect = (value) => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(collect) : []);
  const ALLOWED_PHRASES = [
    ['SMART monitoring', 'disk-health term in the existing maintenance checks (G-7), not people monitoring'],
    ['security requirements', 'existing HARDWARE_FAQS answer about remote viewing, unchanged'],
  ];
  const BANNED = [/24\s*\/\s*7/i, /guarantee/i, /\bbest\b/i, /\bleading\b/i, /\btrusted\b/i, /\bcertified\b/i, /northeast/i, /\bassam\b/i,
    /\bnetworking\b/i, /\bsecurity\b/i, /crime/i, /\bmonitoring\b/i, /emergency/i, /free site visit/i, /complete coverage/i, /\bsent\b/i, /\breceived\b/i, /\bwarranty (?:of|for) \d/i];
  for (const [label, text] of [['HARDWARE_PAGE', collect(PAGE).join(' \n ')], ['/hardware <main> text', mainText]]) {
    const cleaned = ALLOWED_PHRASES.reduce((value, [phrase]) => value.split(phrase).join(' '), text);
    for (const pattern of BANNED) assert.doesNotMatch(cleaned, pattern, `${label} must not contain ${pattern}`);
  }
  const sourceText = [...collect(PAGE), ...collect(BUYING_PROCESS), ...collect(HARDWARE_FAQS)].join(' ');
  const sourceNumbers = new Set(sourceText.match(/\d+/g) || []);
  const stepNumbers = new Set(BUYING_PROCESS.map((step) => String(Number(step.step))));
  for (const number of mainText.match(/\d+/g) || []) {
    assert.ok(sourceNumbers.has(number) || stepNumbers.has(number), `Number "${number}" in <main> must come from src/data/ or be a step number`);
  }
  assert.ok(!collect(PAGE).some((value) => /[A-Z]{4,}/.test(value.replace(/\b(?:CCTV|RAID|SMART|NVMe|DDR\d|GPU|PDU|DNS|CAD|AMC)\b/g, ''))), 'No uppercase labels (G-5)');

  // 5. Media gate (ADR-011).
  const ready = media.cctvScenesReady(CCTV_SCENE_REGISTER);
  const mediaSource = path.join(root, media.CCTV_MEDIA.sourceDirectory);
  const mediaDist = path.join(dist, media.CCTV_MEDIA.urlBase.slice(1));
  const cctvSection = main.slice(main.indexOf('id="cctv"'), main.indexOf('id="computers"'));
  const registeredFiles = Object.values(CCTV_SCENE_REGISTER.slots).filter(Boolean).flatMap((slot) => slot.files || []);
  if (!ready) {
    assert.doesNotMatch(cctvSection, /<img|hw-view|hw-scene/, 'No scene, image or comparison switch while the register is not ready (G-3)');
    assert.equal(fs.existsSync(mediaDist), false, 'dist/media/cctv-scenes is absent while the register is not ready');
  } else {
    let total = 0;
    for (const file of registeredFiles) {
      const built = path.join(mediaDist, file.name);
      assert.ok(fs.existsSync(built), `${file.name} ships`);
      const bytes = fs.readFileSync(built);
      total += bytes.length;
      assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), file.sha256, `${file.name} matches its register hash`);
      assert.ok(bytes.length <= (file.width <= 960 ? 100 : 200) * 1024, `${file.name} is within its size budget`);
    }
    assert.ok(total <= 1.2 * 1024 * 1024, 'CCTV scene media stays within 1.2 MB');
    assert.deepEqual(fs.readdirSync(mediaDist).sort(), registeredFiles.map((file) => file.name).sort(), 'Exactly the registered files ship');
    for (const slot of Object.values(CCTV_SCENE_REGISTER.slots)) {
      const tag = (cctvSection.match(new RegExp(`<img[^>]*alt="${slot.alt.replace(/[()]/g, '\\$&')}"[^>]*>`)) || [])[0];
      assert.ok(tag, `Image with alt "${slot.alt}" is rendered`);
      assert.match(tag, new RegExp(`width="${slot.width}"`));
      assert.match(tag, new RegExp(`height="${slot.height}"`));
    }
  }
  assert.equal(CCTV_SCENE_REGISTER.reviewOverride, false, 'CCTV_SCENE_REGISTER.reviewOverride must be false: concept media never passes the suite (ADR-011 Decision 2)');
  if (fs.existsSync(mediaSource)) {
    const referenced = new Set(registeredFiles.map((file) => file.name));
    for (const file of fs.readdirSync(mediaSource)) assert.ok(referenced.has(file), `media/cctv-scenes/${file} is not referenced by a register slot`);
  }
  const prerenderSource = read('scripts/prerender.js');
  assert.ok(prerenderSource.includes('cctvScenesReady(CCTV_SCENE_REGISTER)') && /reviewOverride && process\.env\.VERCEL/.test(prerenderSource), 'Prerender copies scene media only through the predicate and refuses concept media on Vercel');
  // The concept stills (D-17) never reach the build: no such file in dist and no reference in built HTML, CSS or JS.
  const CONCEPT_STILLS = ['shop-after', 'shop-before', 'home-after', 'home-before'];
  for (const file of listFiles(dist)) {
    const base = path.basename(file);
    assert.ok(!CONCEPT_STILLS.some((name) => base.startsWith(name)), `dist must not contain the concept still ${base}`);
    if (/\.(html|css|js)$/.test(file)) {
      const text = fs.readFileSync(file, 'utf8');
      assert.ok(!/cctv-deterrence|(?:shop|home)-(?:after|before)\.png/.test(text), `${path.relative(dist, file)} must not reference the concept stills`);
    }
  }
  // The predicate itself (HW-7): empty slots fail; the override relaxes only provenance and status for concept slots.
  const slot = (alt, status) => ({ files: [{ name: 'scene-960.webp', width: 960, sha256: 'a'.repeat(64) }], width: 1672, height: 941, alt, type: 'B', status,
    provenance: status === 'approved' ? { generator: 'g', author: 'a', date: 'd', processing: 'p', watermarkDecision: 'w', termsConfirmed: true } : { termsConfirmed: false } });
  const fake = (status, reviewOverride) => ({ enabled: true, reviewOverride, slots: Object.fromEntries(media.CCTV_SCENE_SLOTS.map((id) => [id, slot(`${id} (illustration)`, status)])) });
  assert.equal(media.cctvScenesReady({ enabled: true, reviewOverride: false, slots: {} }), false);
  assert.equal(media.cctvScenesReady(fake('approved', false)), true);
  assert.equal(media.cctvScenesReady({ ...fake('approved', false), enabled: false }), false);
  assert.equal(media.cctvScenesReady(fake('concept', false)), false);
  assert.equal(media.cctvScenesReady(fake('concept', true)), true);
  const noAlt = fake('approved', false); noAlt.slots['home-with'].alt = 'Home gate';
  assert.equal(media.cctvScenesReady(noAlt), false, 'alt must end with "(illustration)" (P-12)');
  const badHash = fake('concept', true); badHash.slots['shop-with'].files[0].sha256 = 'x';
  assert.equal(media.cctvScenesReady(badHash), false, 'The override never relaxes the hash check');

  // 6. Data (HW-2.4): P-09 equals the homepage S-2 AMC item; treatment A; existing exports unchanged.
  const homeAmc = lower.HOMEPAGE_LOWER_SERVICES.hardware.items.find((item) => item.id === 'amc');
  assert.ok(PAGE.amc, 'P-09 renders while AMC is offered with no published terms');
  assert.equal(PAGE.amc.title, homeAmc.title, 'P-09 title equals the homepage S-2 AMC item');
  assert.equal(PAGE.amc.line, homeAmc.line, 'P-09 line equals the homepage S-2 AMC item');
  assert.equal(PAGE.amc.topic, 'hardware_quote');
  assert.equal(hardware.HARDWARE_CONFIRMED_OFFERINGS.amc.publishedTerms, null, 'No AMC terms are published');
  assert.equal(PAGE.cctv.treatment, 'A');
  const snapshot = JSON.stringify({ HARDWARE_CATEGORIES: hardware.HARDWARE_CATEGORIES, BUYING_PROCESS, HARDWARE_FAQS,
    HARDWARE_CONFIRMED_OFFERINGS: hardware.HARDWARE_CONFIRMED_OFFERINGS });
  // SHA-256 of the four exports as captured before FEAT-008 (plan step 0); they feed the chat grounding and the homepage.
  assert.equal(crypto.createHash('sha256').update(snapshot).digest('hex'), '044d93f65b1c272917ba584bc1d100b2192fc8323a3546406f75e27d427ffd54', 'The four existing hardwareData exports are unchanged');
  for (const file of listFiles(path.join(root, 'src', 'components', 'hardware')).concat(path.join(root, 'src', 'pages', 'Hardware.jsx'))) {
    const source = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /ON_SITE_SUPPORT|HARDWARE_CONFIRMED_OFFERINGS/, `${path.relative(root, file)} reads facts only through HARDWARE_PAGE (O-3)`);
    assert.doesNotMatch(source, /wa\.me|@saurikit|\+91|98620/, `${path.relative(root, file)} hardcodes no contact detail`);
  }

  // 7. FEAT-009 (ADR-012): hero 3D scene and signal backdrop; no pause control (owner D-5).
  const stageCss = read('src/components/hardware/HardwareHeroStage.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const stageJsx = read('src/components/hardware/HardwareHeroStage.jsx');
  assert.ok(read('src/main.jsx').indexOf("import './components/hardware/HardwareHeroStage.css'") > read('src/main.jsx').indexOf("import './pages/Hardware.css'"),
    'ADR-012 Decision 1: the stage stylesheet is imported after Hardware.css');
  // Every style rule outside @keyframes is scoped to .hw-page.
  const stageNoKeyframes = stageCss.replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
  const selectors = [...stageNoKeyframes.matchAll(/(^|[{}])\s*([^{}@\s][^{}]*?)\s*\{/g)].map((m) => m[2].trim()).filter(Boolean);
  assert.ok(selectors.length > 30, 'Stage stylesheet rules were parsed');
  for (const selectorList of selectors) {
    for (const selector of selectorList.split(/,(?![^(]*\))/)) {
      assert.match(selector.trim(), /^\.hw-page[\s.:[]/, `FEAT-009 rule "${selector.trim()}" is scoped to .hw-page`);
    }
  }
  // Every animation declaration sits inside the screen + no-preference + forced-colors: none block (ADR-012 Decision 4).
  const motionBlockStart = stageCss.indexOf('@media screen and (prefers-reduced-motion: no-preference) and (forced-colors: none) {');
  assert.ok(motionBlockStart > -1, 'The stage declares its motion inside the reduced-motion gate');
  let depth = 0; let motionBlockEnd = -1;
  for (let i = stageCss.indexOf('{', motionBlockStart); i < stageCss.length; i += 1) {
    if (stageCss[i] === '{') depth += 1;
    if (stageCss[i] === '}') { depth -= 1; if (depth === 0) { motionBlockEnd = i; break; } }
  }
  for (const match of stageCss.matchAll(/(?<![-\w])animation(?:-name)?\s*:/g)) {
    assert.ok(match.index > motionBlockStart && match.index < motionBlockEnd, `Animation declaration at offset ${match.index} is inside the motion gate`);
  }
  // WCAG 2.2.2 without a pause control (D-5): every infinite animation is held paused unless a mouse is over the hero.
  for (const decl of stageCss.matchAll(/animation:([^;}]*)[;}]/g)) {
    for (const part of decl[1].split(/,(?![^(]*\))/)) {
      if (!/\binfinite\b/.test(part)) continue;
      const rest = stageCss.slice(decl.index, decl.index + 400);
      assert.ok(/\bpaused\b/.test(part) || /animation-play-state: running, paused;/.test(rest), `Infinite animation "${part.trim()}" starts paused`);
    }
  }
  assert.match(stageCss, /\[data-hw-motion="ready"\]\[data-hw-active\] :is\([^)]*\.hw3d-idle[^)]*\) \{ animation-play-state: running; \}/, 'Idle motion runs only while the visitor hovers');
  assert.match(stageCss, /\[data-hw-motion\]\[data-hw-offscreen\] :is\([^)]*\) \{ animation-play-state: paused; \}/, 'Off-screen freezes every hero animation (FR-08)');
  // Automatic (entrance) animations are finite and end within 5 s: duration + delay (staggered delays use the largest index).
  const ENTRANCE = ['hw3d-fade-in', 'hw3d-world-in', 'hw3d-rise-in', 'hw3d-floor-in', 'hw3d-draw', 'hw3d-sheen', 'hw3d-pulse-once'];
  for (const name of ENTRANCE) {
    const at = stageCss.search(new RegExp(`animation:[^;]*\\b${name}\\s`));
    assert.ok(at > -1, `Entrance animation ${name} is declared`);
    const segment = stageCss.slice(stageCss.indexOf(name, at)).split(/[;,](?![^(]*\))/)[0];
    assert.doesNotMatch(segment, /\binfinite\b/, `${name} is finite`);
    const duration = Number(segment.match(/\s([\d.]+)s\b/)[1]);
    const stagger = segment.match(/calc\(var\(--hw3d-[ik]\) \* (\d+)ms \+ (\d+)ms\)/);
    const plain = segment.replace(/cubic-bezier\([^)]*\)/, '').match(/\s[\d.]+s\s+([\d.]+)s\b/);
    const delay = stagger ? (Number(stagger[1]) * 4 + Number(stagger[2])) / 1000 : plain ? Number(plain[1]) : 0;
    assert.ok(duration + delay <= 5, `Entrance animation ${name} ends within 5 s (${(duration + delay).toFixed(2)} s)`);
  }
  assert.match(stageCss, /@media \(forced-colors: active\) \{ \.hw-page :is\(\.hw3d-backdrop, \.hw3d-stage\) \{ display: none; \} \}/, 'NFR-03: decoration hidden in forced colours');
  assert.match(stageCss, /@media print \{ \.hw-page :is\(\.hw3d-backdrop, \.hw3d-stage\) \{ display: none; \} \}/, 'NFR-03: decoration hidden in print');
  assert.doesNotMatch(stageCss + stageJsx, /<canvas|getContext\(|webgl|three/i, 'NFR-04: no canvas or WebGL');
  assert.doesNotMatch(stageJsx, /localStorage|<button/, 'D-5: no pause control and no stored motion preference');
  // Static HTML: resting frame markup, decoration hidden from assistive technology.
  const heroHtml = main.slice(main.indexOf('<section class="hw-hero"'), main.indexOf('</section>', main.indexOf('<section class="hw-hero"')));
  assert.match(heroHtml, /^<section class="hw-hero" aria-labelledby="hw-title" data-hw-motion="pending">/, 'The server hero starts in the pending state');
  assert.match(heroHtml, /<div class="hw3d-backdrop" aria-hidden="true">/, 'The backdrop is aria-hidden');
  assert.match(heroHtml, /<div class="hw3d-fade" aria-hidden="true">/, 'The 3D scene is aria-hidden');
  assert.ok(heroHtml.includes('hw3d-rack') && heroHtml.includes('hw3d-screen') && heroHtml.includes('hw3d-lens'), 'The resting frame (rack, monitor, camera) is in the static HTML');
  assert.doesNotMatch(heroHtml, /<button|<canvas|<img|<video/, 'No button, canvas, image or video in the static hero');
  const hiddenParts = [...heroHtml.matchAll(/aria-hidden="true"/g)].length;
  assert.ok(hiddenParts >= 2, 'Decoration subtrees are marked aria-hidden');

  console.log('verify_hardware: all FEAT-008 /hardware checks passed (including FEAT-009 hero stage).');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
