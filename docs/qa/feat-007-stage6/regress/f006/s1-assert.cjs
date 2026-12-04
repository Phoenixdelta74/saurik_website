// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// Assertions for TC-01..06, 11..16, 18, 19, 25, 26 (inline SVG), 34, 35 (lower part) on s1-model.json.
const fs = require('fs'); const path = require('path');
const M = require('./s1-model.json'); const D = require('./data-export.json');
const R = {}; const add = (tc, ok, what, detail) => { (R[tc] ||= []).push({ ok: !!ok, what, ...(detail !== undefined ? { detail } : {}) }); };
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
const H2 = ['Who we work with.', 'Find the service you need.', 'From requirement to agreed handover.', 'One requirement can involve both infrastructure and software.', 'Technology, Deliberately.', 'Tell us what you need to install, build or service.'];
const LABELS = ["Who it's for", 'What we do', 'How it goes', 'What you end up with', 'Who we are', 'Talk to us'];
const views = { ...Object.fromEntries(Object.entries(M.hydrated).map(([k, v]) => ['js' + k, v])), ...Object.fromEntries(Object.entries(M.ssr).map(([k, v]) => ['ssr' + k, v])) };
const textOf = (s) => [s.innerText, ...s.extra].join(' \n ');
for (const [vk, m] of Object.entries(views)) {
  const S = m.sections;
  // TC-01
  add('TC-01', S.length === 6, `${vk}: six lower sections`, S.length);
  add('TC-01', S.every((s) => s.h2Count === 1), `${vk}: one h2 each`, S.map((s) => s.h2Count));
  add('TC-01', JSON.stringify(S.map((s) => s.h2[0])) === JSON.stringify(H2), `${vk}: h2 texts in order`);
  const lowerH = m.mainHeadings.filter((h) => h.lower);
  add('TC-01', lowerH.every((h) => ['H2', 'H3'].includes(h.tag)) && !m.mainHeadings.some((h) => h.level), `${vk}: lower headings are h2/h3 only`, [...new Set(lowerH.map((h) => h.tag))]);
  add('TC-01', m.lowerRootCount === 1 && /DIV\.lower/.test(m.lowerRoots[0]), `${vk}: lower wrapper is the last block of <main> after Why`, m.lowerRoots);
  add('TC-01', true, `${vk}: element after <main> (recorded)`, m.afterMain);
  // TC-02
  S.forEach((s, i) => {
    add('TC-02', s.label && s.label.text === LABELS[i], `${vk}: S-${i + 1} label "${LABELS[i]}" precedes h2`, s.label?.text);
    add('TC-02', s.label && !/^H[1-6]$/.test(s.label.tag) && s.label.role !== 'heading' && s.label.visibility === 'visible' && +s.label.opacity === 1 && s.label.rect.w > 0 && s.label.rect.h > 0, `${vk}: S-${i + 1} label not a heading, visible`, s.label && { tag: s.label.tag, role: s.label.role, vis: s.label.visibility, op: s.label.opacity, rect: s.label.rect, color: s.label.color });
  });
  // TC-03
  const s1 = S[0]; const t1 = textOf(s1);
  add('TC-03', s1.innerText.includes('Whether you are protecting a home, running a shop or office, or building software for a growing business, here is where SAURIK IT fits.'), `${vk}: D-33 intro`);
  const g = s1.h3.map((h) => [h.text, h.next]);
  const G = [['Homes in Tripura.', 'CCTV and intercom for your home, installed on-site. You do not need a company name to enquire.'], ['Shops, offices and businesses in Tripura.', 'CCTV and intercom installation, computer sales and service, server installation and service, and AMC, on-site.'], ['Businesses across India and worldwide.', 'Software and AI, from data analytics and workflow automation to web and mobile apps, delivered remotely.']];
  add('TC-03', JSON.stringify(g) === JSON.stringify(G), `${vk}: three h3 groups + lines exact`, g);
  add('TC-03', s1.links.length === 0, `${vk}: 0 links/buttons in S-1`, s1.links.length);
  add('TC-03', !/[0-9]/.test(t1), `${vk}: 0 digits in S-1 text incl. alt`, (t1.match(/.{0,20}[0-9].{0,20}/g) || []));
  const ban3 = ['clients', 'customers include', 'worked with', 'trusted', 'rubber', 'bamboo', 'tea', 'pharma', 'healthcare', 'fmcg'];
  const hits3 = ban3.filter((b) => new RegExp(`\\b${b}\\b`, 'i').test(t1));
  add('TC-03', hits3.length === 0, `${vk}: S-1 banned whole-word hits`, hits3);
  add('TC-03', true, `${vk}: S-1 substring pass (triage)`, ban3.filter((b) => t1.toLowerCase().includes(b)));
  const g3 = (g[2] || []).join(' ');
  add('TC-03', !/tripura|on[- ]?site/i.test(g3) && /India/.test(g3) && /worldwide/.test(g3) && /remotely/.test(g3) && /Tripura/.test((g[0] || []).join(' ')) && /Tripura/.test((g[1] || []).join(' ')), `${vk}: group geography`);
  // TC-04
  const s2 = S[1];
  add('TC-04', s2.id === 'service-paths' && s2.h2Id === 'service-paths-heading', `${vk}: #service-paths/#service-paths-heading`, [s2.id, s2.h2Id]);
  const iI = s2.innerText.indexOf('IT Infrastructure'), iS = s2.innerText.indexOf('Software & AI');
  add('TC-04', iI >= 0 && iS > iI, `${vk}: panel order Infrastructure then Software & AI`, [iI, iS]);
  add('TC-04', s2.innerText.includes('Installed and serviced on-site in Tripura.') && s2.innerText.includes('Delivered remotely for businesses across India and worldwide.'), `${vk}: D-37/D-38 coverage lines`);
  // TC-05
  const L2 = s2.links.map((l) => [l.text, l.raw]);
  const EXP5 = [['CCTV and intercom installation', '/hardware#cctv'], ['For my home', '/contact?topic=cctv_residential'], ['For my business', '/contact?topic=cctv_commercial'], ['Computer sales and service', '/hardware#computers'], ['Server installation and service', '/hardware#servers'], ['AMC (annual maintenance contract)', '/contact?topic=hardware_quote'], ['Request a hardware quote', '/contact?topic=hardware_quote']];
  add('TC-05', JSON.stringify(L2.slice(0, 7)) === JSON.stringify(EXP5), `${vk}: infrastructure links and order`, L2.slice(0, 7));
  const inf = s2.h3.slice(0, 4).map((h) => [h.text.replace(/\.$/, ''), h.next]);
  const EXPI = [['CCTV and intercom installation', 'For homes and businesses.'], ['Computer sales and service', 'Requirements, upgrades, diagnostics and setup.'], ['Server installation and service', 'On-premise installation, configuration and servicing.'], ['AMC (annual maintenance contract)', 'Maintenance for your equipment, with terms agreed in your quotation.']];
  add('TC-05', inf.length === 4 && inf.every(([t, n], i) => t === EXPI[i][0] && (n || '').startsWith(EXPI[i][1])), `${vk}: 4 infrastructure item titles + lines (title full stop optional)`, inf);
  add('TC-05', s2.links.every((l) => !/\/[#?]/.test(l.raw || '')), `${vk}: no raw href with / before # or ?`);
  // TC-06
  const sw = s2.h3.slice(4).map((h) => ({ t: h.text, n: h.next }));
  const swLinks = s2.links.slice(7, 13);
  const okSw = D.SOFTWARE_CAPABILITIES.every((c, i) => sw[i] && norm(sw[i].t) === norm(c.title) && norm(sw[i].n) === norm(c.subtitle) && swLinks[i]?.raw === `/software#${c.id}` && swLinks[i]?.text === c.title);
  add('TC-06', sw.length === 6 && okSw, `${vk}: 6 software items equal SOFTWARE_CAPABILITIES (title, subtitle, /software#id)`, sw.map((x, i) => [x.t, x.n, swLinks[i]?.raw]));
  add('TC-06', /scoped permissions/.test(sw[2]?.n) && /human review/.test(sw[2]?.n), `${vk}: agentic item has scoped permissions + human review`);
  add('TC-06', s2.links[13]?.text === 'Discuss a software project' && s2.links[13]?.raw === '/contact?topic=custom_apps' && s2.links.length === 14, `${vk}: software action + no other links`, s2.links.length);
  const swText = s2.innerText.slice(iS);
  add('TC-06', !/tripura|on[- ]?site/i.test(swText), `${vk}: software panel has no Tripura/on-site`);
  // TC-11
  const s6 = S[5];
  add('TC-11', s6.links.length === 1 && s6.links[0].raw === '/contact' && s6.links[0].text === 'Discuss your requirement', `${vk}: S-6 single action`, s6.links.map((l) => [l.raw, l.text]));
  const allLinks = S.flatMap((s) => s.links);
  add('TC-11', allLinks.filter((l) => l.raw === '/contact').length === 1, `${vk}: only one bare /contact in lower`);
  add('TC-11', !allLinks.some((l) => /wa\.me|whatsapp/i.test(l.raw || '')), `${vk}: 0 WhatsApp links in lower`);
  add('TC-11', s6.innerText.includes('Describe your requirement on the contact page. It prepares an email draft or a WhatsApp message with your topic included, and you send it yourself.'), `${vk}: D-23 body`);
  const allText = S.map(textOf).join(' \n ');
  const bad11 = ['enquiry sent', 'enquiry received', 'message sent', 'we will respond within', "we'll get back", 'we will get back', 'respond within'].filter((p) => allText.toLowerCase().includes(p));
  add('TC-11', bad11.length === 0, `${vk}: 0 banned status phrases`, bad11);
  // TC-12
  const s3 = S[2]; const ol = s3.lists;
  add('TC-12', ol.length === 1 && ol[0].items.length === 4 && ol[0].items.every((x) => x.tag === 'LI') && ol[0].role === null, `${vk}: one ol, 4 li, no role override`, ol.map((o) => ({ n: o.items.length, role: o.role, ls: o.listStyle })));
  const okP = D.DELIVERY_PROCESS.every((p, i) => { const t = ol[0]?.items[i]?.text || ''; return t.startsWith(`${p.step} ${p.name}`) && t.includes(p.description) && t.includes(p.output); });
  add('TC-12', okP, `${vk}: each li = DELIVERY_PROCESS step, name, description, output`);
  add('TC-12', s3.h2[0] === 'From requirement to agreed handover.' && s3.innerText.includes('The detail varies by engagement, but every conversation follows four stages, so responsibilities and outputs are clear.'), `${vk}: D-12 + D-13`);
  // TC-13
  const s4 = S[3]; const lab = 'Illustrative example — not a client case study';
  add('TC-13', s4.innerText.indexOf(lab) >= 0 && s4.innerText.indexOf(lab) < s4.innerText.indexOf(H2[3]), `${vk}: D-15 label above h2`);
  add('TC-13', s4.innerText.includes('This hypothetical example shows the kind of scope we could discuss. It does not describe completed work or measured outcomes.'), `${vk}: D-17 body`);
  const D42 = ['A business with several premises in Tripura wants to review security incidents and equipment status in one place.', 'Review the existing cameras and recording equipment, then define a permission-aware dashboard for event records and follow-up tasks.', 'The quotation would identify selected equipment, software functions, access roles, delivery stages, and support terms.'];
  add('TC-13', D42.every((x) => s4.innerText.includes(x)), `${vk}: D-42 steps`);
  add('TC-13', !/multi-site operator|network setup/i.test(textOf(s4)), `${vk}: D-18 strings absent`);
  add('TC-13', !/[0-9]/.test(textOf(s4)) && s4.quotes === 0 && !/[“”"]/.test(s4.innerText), `${vk}: no digits, quotes`, (textOf(s4).match(/.{0,15}[0-9“”"].{0,15}/g) || []));
  add('TC-13', s4.imgs.length === 0 && s4.bgImages.length === 0 && s4.svgs.filter((v) => v.il).every((v) => v.il === 'IL-06' && v.ariaHidden === 'true' && !v.caption) && s4.figcaptions.length === 0, `${vk}: only IL-06 decorative, no raster, no caption`, s4.svgs.filter((v) => v.il).map((v) => [v.il, v.ariaHidden]));
  // TC-14
  const s5 = S[4];
  add('TC-14', s5.h2[0] === 'Technology, Deliberately.', `${vk}: h2`);
  const d20 = 'SAURIK IT Private Limited works across IT infrastructure and software. We start with your requirement, then agree the scope and terms with you before work begins. On-site support is available in Tripura.';
  const d40 = 'Software and AI projects are delivered remotely for businesses across India and worldwide.';
  add('TC-14', s5.innerText.includes(D.companyName) && s5.innerText.includes(d20) && s5.innerText.includes(d40), `${vk}: D-20 + D-40 + legal name`);
  add('TC-14', s5.links.length === 1 && s5.links[0].raw === '/about' && s5.links[0].text === 'About SAURIK IT', `${vk}: /about link D-21`, s5.links.map((l) => [l.raw, l.text]));
  add('TC-14', s5.innerText.includes(`Based in ${D.COMPANY_LOCATION.label}.`), `${vk}: D-41 location line from data`);
  // TC-15
  const banned = ['northeast', 'north-east', 'north east', 'assam', 'networking', 'networks', 'structured cabling', 'hosting', 'rental', 'cloud', '24/7', '24x7', 'testimonial', 'trusted by', 'happy clients', 'our clients', 'years of experience', 'best', 'leading', 'branch', 'our office', 'saurik track', 'arthos', 'ai chatbot', '48 working hours', 'accuracy', 'accurate', 'authorised', 'authorized', 'certified'];
  const prefixes = ['guarantee', 'accura', 'certif', 'authori', 'testimonial', 'network'];
  const lc = allText.toLowerCase();
  const esc = (x) => x.replace(/[/]/g, '\\/');
  const wh = banned.filter((b) => new RegExp(`(^|[^a-z0-9])${esc(b)}($|[^a-z0-9])`, 'i').test(lc));
  const ph = prefixes.filter((p) => new RegExp(`(^|[^a-z0-9])${p}`, 'i').test(lc));
  add('TC-15', wh.length === 0 && ph.length === 0, `${vk}: banned whole-word / prefix hits`, { wh, ph });
  add('TC-15', true, `${vk}: substring pass (triage only)`, [...banned, ...prefixes].filter((b) => lc.includes(b)).map((b) => [b, (lc.match(new RegExp(`.{0,12}${esc(b)}.{0,12}`, 'g')) || []).slice(0, 3)]));
  add('TC-15', !/48/.test(allText), `${vk}: no "48"`);
  add('TC-15', !/%/.test(allText) && !/\d\+/.test(allText), `${vk}: 0 % and 0 digit-plus`);
  add('TC-15', !allLinks.some((l) => /\/(track|arthos|ai-chatbot)/.test(l.raw || '')), `${vk}: 0 product links`);
  add('TC-15', !/\p{Extended_Pictographic}/u.test(allText), `${vk}: 0 emoji`);
  // TC-16
  const s1g = s1.h3.map((h) => h.text + ' ' + h.next);
  const onsite = /on[- ]?site/i;
  const containers = [];
  s1g.forEach((t, i) => containers.push({ c: `S-1 group ${i + 1}`, t }));
  containers.push({ c: 'S-1 head', t: s1.innerText.slice(0, s1.innerText.indexOf(s1.h3[0]?.text || '@@')) });
  containers.push({ c: 'S-2 infra panel', t: s2.innerText.slice(iI, iS) }, { c: 'S-2 software panel', t: s2.innerText.slice(iS) }, { c: 'S-2 head', t: s2.innerText.slice(0, iI) });
  s5.innerText.split(/(?<=\.)\s+/).forEach((t, i) => containers.push({ c: `S-5 sentence ${i + 1}`, t }));
  containers.push({ c: 'S-3', t: s3.innerText }, { c: 'S-4', t: s4.innerText }, { c: 'S-6', t: s6.innerText });
  const attrib = containers.map(({ c, t }) => ({ c, onsite: onsite.test(t), tripura: /Tripura/.test(t), india: /India/.test(t), world: /worldwide/.test(t), t: t.slice(0, 90) })).filter((x) => x.onsite || x.tripura || x.india || x.world);
  const onsiteOk = attrib.filter((x) => x.onsite).every((x) => x.tripura && /S-1 group [12]|S-2 infra|S-5 sentence/.test(x.c));
  const indiaOk = attrib.filter((x) => x.india || x.world).every((x) => /S-1 group 3|S-2 software|S-5 sentence/.test(x.c) && !x.tripura && !x.onsite);
  add('TC-16', onsiteOk && indiaOk, `${vk}: geography attribution`, attrib.map((x) => `${x.c}: onsite=${x.onsite} tripura=${x.tripura} india=${x.india} world=${x.world} | ${x.t}`));
  add('TC-16', true, `${vk}: office/branch/located in/presence mentions (manual triage)`, (allText.match(/.{0,30}\b(office|offices|branch|located in|presence)\b.{0,30}/gi) || []));
  // TC-18
  const srv = s2.h3[2].text + ' ' + s2.h3[2].next; const amc = s2.h3[3].text + ' ' + s2.h3[3].next;
  add('TC-18', /installation/i.test(srv) && /service|servicing/i.test(srv) && !/\b(sale|sales|hosting|rental|cloud)\b/i.test(srv), `${vk}: server wording`, srv);
  add('TC-18', /^AMC \(annual maintenance contract\)\.?$/.test(s2.h3[3].text), `${vk}: AMC title`, s2.h3[3].text);
  const amcScan = amc.replace(/annual maintenance contract/i, '');
  const amcHits = ['₹', 'rs', 'inr', 'month', 'year', 'yearly', 'visit', 'hour', 'day', 'response', 'within', 'covers', 'coverage', 'free', 'unlimited'].filter((t) => new RegExp(`(^|[^a-z])${t}`, 'i').test(amcScan));
  add('TC-18', amcHits.length === 0 && !/[0-9]/.test(amcScan), `${vk}: AMC text 0 term hits`, { amcHits, amc });
  // TC-25 structure
  const ILS = S.flatMap((s, i) => s.svgs.filter((v) => v.il).map((v) => ({ ...v, sec: `S-${i + 1}` })));
  const EXP25 = { 'IL-01': ['S-1', 'Illustration of a home entrance with a CCTV camera on the wall and an intercom panel beside the door', null], 'IL-02': ['S-1', 'Illustration of an office desk with a desktop computer and a CCTV camera in the ceiling corner', null], 'IL-03': ['S-1', 'Illustration of a browser window and a phone showing a generic app layout', 'Example interface'], 'IL-04': ['S-2', 'Line illustration of a CCTV camera, an intercom unit and a tower server', null], 'IL-05': ['S-2', 'Generic dashboard with a trend chart and a workflow that pauses at a human review step', 'Example interface'] };
  for (const [id, [sec, name, cap]] of Object.entries(EXP25)) { const v = ILS.find((x) => x.il === id); add('TC-25', v && v.sec === sec && v.role === 'img' && !v.ariaHidden && v.ariaLabel === name && (v.caption || null) === cap && v.viewBox && v.width && v.height, `${vk}: ${id} name/caption/section/dims`, v && { sec: v.sec, role: v.role, hidden: v.ariaHidden, cap: v.caption, vb: v.viewBox, w: v.width, h: v.height }); }
  const il6 = ILS.filter((x) => x.il === 'IL-06');
  add('TC-25', il6.length === 3 && il6.every((v) => v.sec === 'S-4' && v.ariaHidden === 'true' && !v.ariaLabel && !v.caption && v.viewBox && v.width), `${vk}: IL-06 x3 decorative in S-4`, il6.length);
  const caps = S.flatMap((s) => s.figcaptions);
  add('TC-25', caps.length === 2 && caps.every((f) => f === 'Example interface'), `${vk}: exactly two captions "Example interface" (IL-03, IL-05)`, caps);
  add('TC-25', S.every((s) => s.imgs.length === 0 && s.bgImages.length === 0), `${vk}: no img/picture/CSS background-image url in lower`, S.map((s) => s.bgImages));
  add('TC-25', S[4].svgs.every((v) => !v.il) && S[5].svgs.every((v) => !v.il), `${vk}: no visuals in S-5/S-6 (icons only)`);
  add('TC-25', ILS.every((v) => !v.hasText && !v.hasRefs), `${vk}: no text/ids/hrefs inside illustrations`);
  const uninv = S.flatMap((s, i) => s.svgs.filter((v) => !v.il && v.ariaHidden !== 'true' && v.ariaHidden !== 'ancestor').map(() => `S-${i + 1}`));
  add('TC-25', uninv.length === 0, `${vk}: every non-registered svg is aria-hidden (Lucide icon)`, uninv);
  // TC-26 inline SVG bytes
  const per = Object.fromEntries(['IL-01', 'IL-02', 'IL-03', 'IL-04', 'IL-05'].map((id) => [id, ILS.find((v) => v.il === id)?.outerBytes]));
  il6.forEach((v, i) => (per[`IL-06.${i + 1}`] = v.outerBytes));
  const tot = Object.values(per).reduce((a, b) => a + b, 0);
  add('TC-26', Object.values(per).every((b) => b <= 30720) && tot <= 61440, `${vk}: per-svg <= 30 KB and total <= 60 KB (outerHTML UTF-8 bytes)`, { per, total: tot });
  // TC-35 lower part
  add('TC-35', (allText.match(/Agartala/g) || []).length === 1 && textOf(s5).includes('Agartala'), `${vk}: Agartala exactly once, in S-5`, (allText.match(/Agartala/g) || []).length);
  add('TC-35', !lowerH.some((h) => h.tag === 'H1') && m.pageH1 === 1, `${vk}: no h1 in lower sections, one h1 on page`);
  add('TC-35', s2.links.filter((l) => /^\/(hardware|software)#/.test(l.raw)).every((l) => !/^(click here|learn more|read more|more)$/i.test(l.text) && l.text.length > 8), `${vk}: S-2 detail link text is service names`);
  // TC-19
  const tc = S.map((s) => s.textContent).join(' ');
  add('TC-19', !/Regional Operational Focus|Rubber & Bamboo|Tea & Agro-Horticulture|FMCG & Wholesale|Healthcare & Pharma/.test(tc), `${vk}: old sector strings absent in lower`);
}
// TC-34: SSR vs hydrated text equality per section (390 and 1440).
for (const w of ['390', '1440']) {
  const a = M.ssr[w].sections, b = M.hydrated[w].sections;
  a.forEach((s, i) => add('TC-34', norm(s.textContent) === norm(b[i].textContent) && JSON.stringify(s.links.map((l) => l.raw)) === JSON.stringify(b[i].links.map((l) => l.raw)) && JSON.stringify(s.extra) === JSON.stringify(b[i].extra), `${w}: S-${i + 1} SSR text/links/alt == hydrated`));
  add('TC-34', M.ssr[w].robots === 'noindex,follow' && M.ssr[w].canonical === 'https://www.saurikit.in/', `${w}: SSR robots noindex + canonical /`, [M.ssr[w].robots, M.ssr[w].canonical]);
}
const cons = Object.entries(M.console).map(([k, v]) => [k, v.console.filter((x) => /error|warn/i.test(x.type)), v.exceptions]);
add('TC-34', cons.every(([, c, e]) => c.filter((x) => /hydrat|did not match|Minified React error/i.test(x.text)).length === 0 && e.length === 0), 'no hydration warnings or exceptions on preview loads', cons.filter(([, c, e]) => c.length || e.length));
const summary = Object.fromEntries(Object.entries(R).map(([k, v]) => [k, { pass: v.filter((x) => x.ok).length, fail: v.filter((x) => !x.ok).length }]));
fs.writeFileSync(path.join(__dirname, 's1-results.json'), JSON.stringify({ summary, results: R }, null, 2));
console.log(summary);
for (const [k, v] of Object.entries(R)) for (const x of v) if (!x.ok) console.log('FAIL', k, x.what, JSON.stringify(x.detail)?.slice(0, 500));
