// FEAT-007 stage 6: browser checks for TC-03, TC-05, TC-07, TC-09, TC-12, TC-14, TC-21, TC-22 (steps 2-3), TC-24, TC-25 (steps 2-3),
// TC-26 (hydrated), TC-29 (step 3), TC-30. Built default build on :4290; pre-change default build on :4291 (TC-14 comparison).
// Safety (CP-6): window.open is hooked and wa.me is blocked; mailto navigations are only recorded (headless Chrome has no handler);
// /api/metrics is answered by CDP Fetch (never forwarded anywhere). Only test values are typed.
// Usage: node docs/qa/feat-007-stage6/f7-func.cjs [section ...]   (sections: tc03 tc05 tc22 tc24 tc26 tc09 tc12 tc07 tc14 tc21 tc30)
const L = require('./lib.cjs');
const R = {}; const add = (tc, ok, what, detail) => { (R[tc] ||= []).push({ ok: !!ok, what, detail }); console.log(ok ? 'PASS' : 'FAIL', tc, what, ok ? '' : JSON.stringify(detail).slice(0, 600)); };
const only = process.argv.slice(2); const want = (s) => !only.length || only.includes(s);
const SUF = ' | SAURIK IT';
const P = {
  P01: 'IT Infrastructure in Tripura, Software & AI Across India',
  P02: 'CCTV, intercom and server installation on-site in Tripura, and custom software and AI for businesses across India. Talk to SAURIK IT in Agartala.',
  P10: 'Commercial and residential CCTV surveillance, business computer sales and servicing, and server installation and service in Tripura.',
  P11: 'Website Development & Design for Businesses in India', P12: 'Mobile-first business websites, catalogues and portals, designed around your requirement and delivered remotely for businesses across India.',
  P13: 'Custom Software Development Company in India', P14: 'Custom web applications, operational portals, inventory tracking and workflow automation, built around your workflow and delivered remotely across India.',
  P15: 'AI Chatbot for Business Websites in India', P15b: 'AI assistant trained only on your approved business content. It answers customer questions with source citations, captures leads and hands off to WhatsApp.',
  P16: 'Custom websites, portals & local SEO for businesses across India.', P17: 'Delivered across India', P18: 'Website Development & Design',
  P19a: 'Arthos Invoice Studio — Local-First GST Invoicing', P19b: 'GST-aware invoicing, collections tracking and price history for small businesses, with your data stored locally on your computer. Arthos Cloud is planned.',
};
const HEAD = `(()=>{const q=(s)=>[...document.head.querySelectorAll(s)];const v=(s,a='content')=>q(s).map(e=>e.getAttribute(a));
  return {title:[document.title],titleTags:q('title').length,description:v('meta[name="description"]'),robots:v('meta[name="robots"]'),canonical:v('link[rel="canonical"]','href'),
  ogTitle:v('meta[property="og:title"]'),ogDescription:v('meta[property="og:description"]'),ogUrl:v('meta[property="og:url"]'),ogImage:v('meta[property="og:image"]'),
  twTitle:v('meta[name="twitter:title"]'),twDescription:v('meta[name="twitter:description"]'),twUrl:v('meta[name="twitter:url"]'),
  ldCount:document.querySelectorAll('script[type="application/ld+json"]').length,ldHead:q('script[type="application/ld+json"]').length,path:location.pathname+location.search+location.hash}})()`;
const HOME_EXPECT = { title: P.P01 + SUF, description: P.P02, robots: 'index,follow', canonical: 'https://www.saurikit.in/', ogTitle: P.P01 + SUF, ogDescription: P.P02, ogUrl: 'https://www.saurikit.in/', ogImage: 'https://www.saurikit.in/og-image.png', twTitle: P.P01 + SUF, twDescription: P.P02, twUrl: 'https://www.saurikit.in/' };
const cmpHead = (h, exp) => Object.entries(exp).filter(([k, v]) => !(h[k] && h[k].length === 1 && h[k][0] === v)).map(([k, v]) => ({ k, got: h[k], want: v }));
const HOOK = `window.__opened=[];window.open=function(u){window.__opened.push(String(u));return null};`;

async function clickAt(c, x, y) {
  for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await c.cmd('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: type === 'mouseMoved' ? 0 : 1 });
}
async function clickSel(c, expr) {
  // Round 2: the site sets html { scroll-behavior: smooth }, so scroll instantly, then re-read the rect and confirm the hit target.
  const ok = await c.ev(`(()=>{const e=${expr};if(!e)return false;e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});return true})()`);
  if (!ok) return false; await L.sleep(350);
  const p = await c.ev(`(()=>{const e=${expr};const b=e.getBoundingClientRect();const x=b.x+b.width/2,y=b.y+b.height/2;const hit=document.elementFromPoint(x,y);return {x,y,hitOk:!!hit&&(hit===e||e.contains(hit)||(e.tagName==='INPUT'&&e.closest('label')&&e.closest('label').contains(hit))),hit:hit&&(hit.tagName+'.'+String(hit.className).slice(0,40))}})()`);
  (c.hits = c.hits || []).push({ expr: expr.slice(0, 120), hitOk: p.hitOk, hit: p.hit });
  await clickAt(c, p.x, p.y); return true;
}
const waitFor = async (c, expr, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await c.ev(expr).catch(() => false)) return true; await L.sleep(150); } return false; };
async function navWait(c, url, settle = 1500) { await L.nav(c, url, settle); }

(async () => {
  const b = await L.launch(); const c = await L.connect(b);
  const out = { browser: b.version, origin: L.ORIGIN, pre: L.PRE_ORIGIN, at: new Date().toISOString() };
  try {
    // ---------------- TC-03: JS disabled ----------------
    if (want('tc03')) {
      out.tc03 = {};
      for (const [w, h] of [[360, 640], [1440, 900]]) {
        const env = await L.fresh(c, { w, h, noScript: true });
        await navWait(c, L.URL, 800);
        const vis = await c.ev(`(()=>{const ok=(e)=>{if(!e)return false;const b=e.getBoundingClientRect();if(b.width<=0||b.height<=0)return false;let n=e,op=1;while(n&&n.nodeType===1){const s=getComputedStyle(n);if(s.visibility==='hidden'||s.display==='none')return false;op*=+s.opacity;n=n.parentElement}return op>0.99};
          const items={h1:document.querySelector('h1'),intro:document.querySelector('section[aria-labelledby="home-hero-title"] p'),act1:document.querySelectorAll('a[data-placement="hero"]')[0],act2:document.querySelectorAll('a[data-placement="hero"]')[1],
          card1:document.querySelector('a[aria-label^="IT Infrastructure:"]'),card2:document.querySelector('a[aria-label^="Software & AI:"]'),why:document.getElementById('home-reasons-title')};
          [...document.querySelectorAll('section[aria-labelledby="home-hero-title"] ul:not([data-nudge-avoid]) li')].forEach((li,i)=>items['strip'+i]=li);
          for(const id of ['who-we-work-with-heading','service-paths-heading','how-we-work-heading','example-heading','about-saurik-it-heading','start-enquiry-heading'])items[id]=document.getElementById(id);
          return Object.fromEntries(Object.entries(items).map(([k,e])=>[k,ok(e)]))})()`);
        const jsRan = await c.ev(`typeof window.siteMetrics`);
        add('TC-03', Object.values(vis).every(Boolean) && Object.keys(vis).length >= 16, `${w}: JS off, every AC-01 item rendered visible (opacity 1, non-zero box)`, vis);
        add('TC-03', jsRan === 'undefined', `${w}: scripts really disabled (window.siteMetrics undefined)`, jsRan);
        const links = await c.ev(`(()=>{const L=[];const push=(a,k)=>{if(a)L.push({k,href:a.getAttribute('href'),text:(a.getAttribute('aria-label')||a.textContent).trim().slice(0,60)})};
          document.querySelectorAll('a[data-placement="hero"]').forEach(a=>push(a,'hero'));push(document.querySelector('a[aria-label^="IT Infrastructure:"]'),'card');push(document.querySelector('a[aria-label^="Software & AI:"]'),'card');
          document.querySelectorAll('#service-paths a').forEach(a=>push(a,'S-2'));const s6=document.getElementById('start-enquiry-heading').closest('section');[...s6.querySelectorAll('a')].filter(a=>/Discuss your requirement/.test(a.textContent)).forEach(a=>push(a,'S-6'));return L})()`);
        const rows = [];
        for (let i = 0; i < links.length; i++) {
          // Robust JS-off navigation (round 2): poll for a committed, complete '/' document, then for a NEW document after the click.
          await c.cmd('Page.navigate', { url: L.URL });
          await waitFor(c, `location.pathname==='/'&&document.readyState==='complete'&&!!document.querySelector('main a')`, 15000); await L.sleep(300);
          const origin0 = await c.ev('performance.timeOrigin');
          const ok = await clickSel(c, `[...document.querySelectorAll('main a')].filter(a=>a.getAttribute('href')===${JSON.stringify(links[i].href)})[${links.slice(0, i).filter((x) => x.href === links[i].href).length}]`);
          await waitFor(c, `performance.timeOrigin!==${origin0}&&document.readyState==='complete'`, 15000); await L.sleep(300);
          const fin = await c.ev(`({u:location.pathname+location.search+location.hash,hashTarget:location.hash?!!document.getElementById(decodeURIComponent(location.hash.slice(1))):null,h1:(document.querySelector('h1')||{}).textContent})`);
          const norm = (u) => u.replace(/\/(?=[?#]|$)/, '') || '/';
          rows.push({ ...links[i], clicked: ok, final: fin.u, hashTarget: fin.hashTarget, pass: ok && norm(fin.u) === norm(links[i].href) && fin.hashTarget !== false });
        }
        out.tc03[w] = { env, vis, rows };
        add('TC-03', rows.length >= 18 && rows.every((r) => r.pass), `${w}: JS off, all ${rows.length} links (2 hero, 2 cards, S-2, S-6) reach href incl. ?topic= and #hash targets`, rows.filter((r) => !r.pass));
        add('TC-03', rows.some((r) => r.final.includes('?topic=cctv_residential')), `${w}: /contact?topic=cctv_residential kept`, rows.filter((r) => /topic/.test(r.href)).map((r) => r.final));
        await L.shot(c, `tc03-nojs-${w}-top.png`).catch(() => {});
      }
    }

    // ---------------- TC-05 + TC-29 step 3 ----------------
    if (want('tc05')) {
      out.tc05 = {};
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        await L.fresh(c, { w, h }); await L.addInit(c, L.SUPPRESS_NUDGE);
        await navWait(c, L.URL, 3500);
        const states = {};
        states.direct = await c.ev(HEAD);
        if (w === 1440) {
          await clickSel(c, `[...document.querySelectorAll('header a')].find(a=>a.getAttribute('href')==='/software'&&a.offsetParent)`); await L.sleep(1500);
          states.software = await c.ev(HEAD);
          await clickSel(c, `document.querySelector('header a[href="/"]')`); await L.sleep(1500);
          states.backViaLogo = await c.ev(HEAD);
          await c.ev('history.back()'); await L.sleep(1500); states.historyBack = await c.ev(HEAD);
          await c.ev('history.forward()'); await L.sleep(1500); states.historyForward = await c.ev(HEAD);
        }
        out.tc05[w] = { states, console: c.console.filter((m) => /error|warn/i.test(m.type)), exceptions: c.exceptions };
        for (const [k, s] of Object.entries(states)) {
          if (s.path.replace(/\/$/, '') === '' || s.path === '/') {
            const bad = cmpHead(s, HOME_EXPECT);
            add('TC-05', bad.length === 0 && s.titleTags === 1 && !/noindex|Homepage Design Preview/.test(JSON.stringify(s)), `${w} ${k}: / head values (one of each)`, bad);
          }
          add('TC-29', s.ldCount === 1 && s.ldHead === 1, `${w} ${k} (${s.path}): exactly one JSON-LD script, in <head>`, { ldCount: s.ldCount, ldHead: s.ldHead });
        }
        const hyd = c.console.filter((m) => /hydrat|did not match|Minified React error #4(18|19|21|23|25)/i.test(m.text) || m.type === 'error');
        add('TC-05', hyd.length === 0 && c.exceptions.length === 0, `${w}: no console errors or hydration warnings on / (and its navigation loop)`, { hyd, ex: c.exceptions });
      }
      const og = await fetch(L.ORIGIN + '/og-image.png');
      add('TC-05', og.status === 200 && /image\/png/.test(og.headers.get('content-type')), '/og-image.png 200 image/png (local)', { status: og.status, type: og.headers.get('content-type') });
    }

    // ---------------- TC-22 steps 2-3 ----------------
    if (want('tc22')) {
      const EXP = {
        '/hardware': { description: P.P10 }, '/services/website-development': { title: P.P11 + SUF, description: P.P12 },
        '/services/custom-software': { title: P.P13 + SUF, description: P.P14 }, '/ai-chatbot': { title: P.P15 + SUF, description: P.P15b }, '/arthos/': { title: P.P19a + SUF, description: P.P19b },
      };
      const full = (e) => ({ ...(e.title ? { title: e.title, ogTitle: e.title, twTitle: e.title } : {}), description: e.description, ogDescription: e.description, twDescription: e.description });
      out.tc22 = {};
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        await L.fresh(c, { w, h }); await L.addInit(c, L.SUPPRESS_NUDGE);
        for (const r of Object.keys(EXP)) {
          await navWait(c, L.ORIGIN + r, 2500); const s = await c.ev(HEAD);
          const bad = cmpHead(s, full(EXP[r])); (out.tc22[`${w}-direct-${r}`] = s);
          add('TC-22', bad.length === 0, `${w} direct load ${r}: hydrated head values`, bad);
        }
        // client-side navigation from /
        const via = {
          '/hardware': `document.querySelector('a[data-placement="hero"][href="/hardware"]')`,
          '/services/website-development': w === 1440 ? 'SERVICES_MENU' : `document.querySelector('footer a[href="/services/website-development"]')`,
          '/services/custom-software': `document.querySelector('footer a[href="/services/custom-software"]')`,
          '/ai-chatbot': w === 1440 ? 'PRODUCTS_MENU' : `document.querySelector('footer a[href="/ai-chatbot"]')`,
          '/arthos/': `document.querySelector('footer a[href="/arthos/"]')`,
        };
        for (const [r, sel] of Object.entries(via)) {
          await navWait(c, L.URL, 2500);
          await c.ev(`window.__spa=1`);
          // round 2: DOM click() activation (React Router still navigates client-side); pointer hit-testing is covered by TC-03/TC-24/TC-26.
          if (sel === 'SERVICES_MENU') { await c.ev(`[...document.querySelectorAll('header button')].find(b=>/^Services/.test(b.textContent.trim())).click()`); await L.sleep(400); await c.ev(`document.querySelector('header [role=menu] a[href="/services/website-development"]').click()`); }
          else if (sel === 'PRODUCTS_MENU') { await c.ev(`[...document.querySelectorAll('header button')].find(b=>/^Products/.test(b.textContent.trim())).click()`); await L.sleep(400); await c.ev(`document.querySelector('header [role=menu] a[href="/ai-chatbot"]').click()`); }
          else await c.ev(`(${sel}).click()`);
          await L.sleep(2500);
          const s = await c.ev(HEAD); const spa = await c.ev('window.__spa===1');
          const bad = cmpHead(s, full(EXP[r])); out.tc22[`${w}-client-${r}`] = { ...s, spa };
          add('TC-22', bad.length === 0 && s.path.replace(/\/$/, '') === r.replace(/\/$/, ''), `${w} navigation from / to ${r} (${spa ? 'client-side' : 'full load'}): head values`, { bad, path: s.path });
        }
      }
    }

    // ---------------- TC-24 + TC-25 steps 2-3 ----------------
    if (want('tc24')) {
      out.tc24 = {};
      const HEADS_IN_HEADER = `[...document.querySelectorAll('header h1,header h2,header h3,header h4,header h5,header h6,dialog h1,dialog h2,dialog h3,dialog h4,dialog h5,dialog h6')].filter(e=>e.offsetParent||e.closest('dialog[open]')).map(e=>e.tagName+':'+e.textContent.trim().slice(0,30))`;
      for (const route of ['/', '/software', '/contact']) {
        await L.fresh(c, { w: 1440, h: 900 }); await L.addInit(c, L.SUPPRESS_NUDGE);
        await navWait(c, L.ORIGIN + route, 2500);
        // pointer
        await clickSel(c, `[...document.querySelectorAll('header button')].find(b=>/^Services/.test(b.textContent.trim()))`); await L.sleep(400);
        const ptr = await c.ev(`(()=>{const a=document.querySelector('header [role=menu] a[href="/services/website-development"]');return a?a.querySelector('p').textContent.trim():null})()`);
        const hdsS = await c.ev(HEADS_IN_HEADER);
        await c.ev(`document.activeElement.blur()`); await L.key(c, 'Tab'); // close by focus move or click elsewhere
        await clickAt(c, 700, 600); await L.sleep(300);
        // keyboard: focus the button, Enter
        await c.ev(`[...document.querySelectorAll('header button')].find(b=>/^Services/.test(b.textContent.trim())).focus()`);
        const before = await c.ev(`[...document.querySelectorAll('header button')].find(b=>/^Services/.test(b.textContent.trim())).getAttribute('aria-expanded')`);
        await L.key(c, 'Enter'); await L.sleep(400);
        const kb = await c.ev(`(()=>{const b=[...document.querySelectorAll('header button')].find(b=>/^Services/.test(b.textContent.trim()));const a=document.querySelector('header [role=menu] a[href="/services/website-development"]');return {expanded:b.getAttribute('aria-expanded'),line:a?a.querySelector('p').textContent.trim():null}})()`);
        await clickAt(c, 700, 600); await L.sleep(300);
        await clickSel(c, `[...document.querySelectorAll('header button')].find(b=>/^Products/.test(b.textContent.trim()))`); await L.sleep(400);
        const hdsP = await c.ev(HEADS_IN_HEADER);
        out.tc24[`1440${route}`] = { ptr, kb, before, hdsS, hdsP };
        add('TC-24', ptr === P.P16, `1440 ${route}: desktop Services menu (pointer) line = P-16`, ptr);
        add('TC-24', before === 'false' && kb.expanded === 'true' && kb.line === P.P16, `1440 ${route}: desktop Services menu (keyboard Enter) opens, line = P-16`, { before, kb });
        add('TC-25', hdsS.length === 0 && hdsP.length === 0, `1440 ${route}: no heading elements inside the open desktop Services / Products menus`, { hdsS, hdsP });
      }
      for (const [w, h] of [[390, 844], [1024, 768]]) {
        for (const route of ['/', '/software', '/contact']) {
          await L.fresh(c, { w, h }); await L.addInit(c, L.SUPPRESS_NUDGE);
          await c.cmd('DOM.enable'); await c.cmd('Accessibility.enable');
          await navWait(c, L.ORIGIN + route, 2500);
          const hasDesktop = await c.ev(`!![...document.querySelectorAll('header button')].find(b=>/^Services/.test(b.textContent.trim())&&b.offsetParent)`);
          await c.ev(`document.querySelector('button[aria-label="Open navigation menu"]').focus()`);
          await L.key(c, 'Enter'); await L.sleep(600);
          const st = await c.ev(`(()=>{const d=document.getElementById('mobile-navigation');const t=document.getElementById('menu-title');return {open:d.open,menuTitleTag:t&&t.tagName,text:d.innerText,hasP17:d.innerText.includes(${JSON.stringify(P.P17)}),northeast:/northeast/i.test(d.innerText),active:document.activeElement&&document.activeElement.getAttribute('aria-label')}})()`);
          const hds = await c.ev(HEADS_IN_HEADER);
          const doc = await c.cmd('DOM.getDocument', { depth: 0 }); const q = await c.cmd('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#mobile-navigation' });
          const ax = await c.cmd('Accessibility.getPartialAXTree', { nodeId: q.nodeId, fetchRelatives: false }); const n = ax.nodes.find((x) => !x.ignored) || ax.nodes[0];
          await L.key(c, 'Escape').catch(() => {});
          await c.cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await c.cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await L.sleep(500);
          const after = await c.ev(`({open:document.getElementById('mobile-navigation').open,focus:document.activeElement&&document.activeElement.getAttribute('aria-label')})`);
          out.tc24[`${w}${route}`] = { hasDesktop, st: { ...st, text: st.text.slice(0, 200) }, hds, ax: { role: n.role && n.role.value, name: n.name && n.name.value }, after };
          add('TC-24', st.open && st.hasP17 && !st.northeast && !hasDesktop, `${w} ${route}: compact menu open (no desktop nav), mobile line P-17 present, no Northeast`, { hasDesktop, st: { ...st, text: undefined } });
          add('TC-25', hds.length === 0 && st.menuTitleTag === 'P', `${w} ${route}: no heading in header/menu dialog; #menu-title is a <p>`, { hds, tag: st.menuTitleTag });
          add('TC-25', n.role && n.role.value === 'dialog' && n.name && n.name.value === 'Navigation', `${w} ${route}: menu dialog role=dialog, name "Navigation"`, { role: n.role, name: n.name });
          add('TC-25', !after.open && after.focus === 'Open navigation menu', `${w} ${route}: Esc closes the menu and returns focus to the toggle`, after);
        }
      }
    }

    // ---------------- TC-26 hydrated footer ----------------
    if (want('tc26')) {
      out.tc26 = {};
      for (const [w, h] of [[390, 844], [1440, 900]]) for (const route of ['/', '/software', '/privacy', '/no-such-page']) {
        await L.fresh(c, { w, h }); await L.addInit(c, L.SUPPRESS_NUDGE);
        await navWait(c, L.ORIGIN + route, 2500);
        const f = await c.ev(`[...document.querySelectorAll('footer a')].filter(a=>/Website Development/.test(a.textContent)).map(a=>({t:a.textContent.trim(),href:a.getAttribute('href')}))`);
        await clickSel(c, `[...document.querySelectorAll('footer a')].find(a=>/Website Development/.test(a.textContent))`); await L.sleep(1500);
        const p = await c.ev('location.pathname');
        out.tc26[`${w}${route}`] = { f, p };
        add('TC-26', f.length === 1 && f[0].t === P.P18 && f[0].href === '/services/website-development' && p.replace(/\/$/, '') === '/services/website-development', `${w} ${route}: footer link text P-18, opens /services/website-development`, { f, p });
      }
    }

    // ---------------- TC-09 requests ----------------
    if (want('tc09')) {
      out.tc09 = {};
      for (const [w, h, dpr] of [[1440, 900, 1], [390, 844, 2]]) {
        await L.fresh(c, { w, h, dpr }); const net = L.netlog(c);
        await navWait(c, L.URL, 2500);
        for (let y = 0; y < 30; y++) { await c.ev('scrollBy(0,500)'); await L.sleep(150); }
        await L.sleep(5000);
        const all = net.all().map((r) => ({ url: r.url, status: r.status, failed: r.failed || null }));
        out.tc09[w] = all;
        const bad = all.filter((r) => r.status !== 200 && !(r.status === null && r.failed === null));
        add('TC-09', bad.length === 0 && all.every((r) => !r.failed), `${w}: every request from / returned 200 (${all.length} requests)`, bad);
        add('TC-09', !all.some((r) => /homepage-preview/.test(r.url)), `${w}: no request contains /homepage-preview/`, all.filter((r) => /homepage-preview/.test(r.url)));
        out.tc09[w + '-origins'] = [...new Set(all.map((r) => new URL(r.url).origin))];
      }
    }

    // ---------------- TC-12 storage ----------------
    if (want('tc12')) {
      out.tc12 = {};
      for (const [w, h] of [[390, 844], [1440, 900]]) {
        await L.fresh(c, { w, h }); const net = L.netlog(c); const bodies = [];
        c.on((m) => { if (m.method === 'Network.requestWillBeSent') bodies.push({ url: m.params.request.url, body: m.params.request.postData || '' }); });
        await navWait(c, L.URL, 1500);
        const empty = await c.ev('localStorage.length===0&&sessionStorage.length===0');
        await clickSel(c, `document.querySelector('button.living-bg-toggle')`); await L.sleep(500);
        await c.ev('scrollTo(0,300)'); await L.sleep(300); // round 2: stay scrolled; launchers hide at scrollY<=48 by design
        const shown = await waitFor(c, `document.querySelector('.pv-nudge')&&document.querySelector('.pv-nudge').getAttribute('data-state')==='visible'`, 15000);
        if (shown) { await clickSel(c, `document.querySelector('.pv-nudge__close')`); await L.sleep(600); }
        await navWait(c, L.URL, 1500);
        const dump = await c.ev(`({ls:Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])),ss:Object.fromEntries(Object.keys(sessionStorage).map(k=>[k,sessionStorage.getItem(k)])),cookie:document.cookie})`);
        const cookies = (await c.cmd('Network.getCookies', { urls: [L.ORIGIN] })).cookies;
        const vals = Object.values(dump.ls).concat(Object.values(dump.ss));
        const leaked = bodies.filter((b) => vals.some((v) => v && v.length > 3 && (b.url.includes(v) || b.body.includes(v))));
        out.tc12[w] = { empty, shown, dump, cookies, requests: bodies.length };
        const keys = Object.keys(dump.ls).sort();
        let nudgeOk = false; try { const n = JSON.parse(dump.ls['assistant-nudge']); nudgeOk = Object.keys(n).sort().join() === 'at,outcome,v' && n.v === 1 && Number.isFinite(n.at) && ['shown', 'dismissed', 'engaged'].includes(n.outcome); } catch {}
        add('TC-12', empty, `${w}: storage empty at fresh load`, empty);
        add('TC-12', shown, `${w}: nudge shown after scroll (so its key is exercised)`, shown);
        add('TC-12', JSON.stringify(keys) === JSON.stringify(['assistant-nudge', 'living-background']) && Object.keys(dump.ss).length === 0 && cookies.length === 0 && dump.cookie === '', `${w}: only living-background and assistant-nudge stored; no session keys or cookies`, { keys, ss: dump.ss, cookies });
        add('TC-12', dump.ls['living-background'] === 'paused' && nudgeOk, `${w}: values allowed by ADR-006 D2 (paused; {v,at,outcome})`, dump.ls);
        add('TC-12', leaked.length === 0, `${w}: no stored value appears in any request URL or body`, leaked);
      }
    }

    // ---------------- TC-07 metrics ----------------
    if (want('tc07')) {
      out.tc07 = {};
      const setupMetrics = async (mode = 'ok') => {
        const seen = [];
        await c.cmd('Fetch.enable', { patterns: [{ urlPattern: '*/api/metrics*' }] });
        c.__fetchHandler = c.__fetchHandler || ((m) => { if (m.method === 'Fetch.requestPaused' && c.__metrics) c.__metrics(m.params); });
        if (!c.__fetchHooked) { c.on((m) => c.__fetchHandler(m)); c.__fetchHooked = true; }
        c.__metrics = async (p) => {
          let body = null; try { body = JSON.parse(p.request.postData || 'null'); } catch { body = p.request.postData; }
          seen.push({ url: p.request.url, method: p.request.method, body });
          if (c.__mode === 'fail') await c.cmd('Fetch.failRequest', { requestId: p.requestId, errorReason: 'Failed' }).catch(() => {});
          else await c.cmd('Fetch.fulfillRequest', { requestId: p.requestId, responseCode: c.__mode === '500' ? 500 : 202, responseHeaders: [{ name: 'Content-Type', value: 'application/json' }], body: Buffer.from('{}').toString('base64') }).catch(() => {});
        };
        c.__mode = mode; return seen;
      };
      const exercise = async () => {
        for (let i = 0; i < 20; i++) { await c.ev('scrollBy(0,600)'); await L.sleep(120); }
        await c.ev('scrollTo(0,0)'); await L.sleep(600);
        await clickSel(c, `document.querySelector('aside[aria-label="SAURIK IT Voice and Chat Advisor"] button')`); await L.sleep(1200);
        await clickSel(c, `[...document.querySelectorAll('button')].find(b=>/Close assistant|Close chat/i.test(b.getAttribute('aria-label')||''))`); await L.sleep(500);
      };
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        const res = (out.tc07[w] = {});
        // (a) no opt-in
        await L.fresh(c, { w, h }); let seen = await setupMetrics();
        await navWait(c, L.URL, 1500); await exercise(); await L.sleep(10000);
        res.a = seen.slice(); add('TC-07', seen.length === 0, `${w} (a) no opt-in: no /api/metrics request`, seen);
        // (b) opt in through the /privacy UI, then reach / by link and by direct load
        await L.fresh(c, { w, h }); seen = await setupMetrics();
        await navWait(c, L.ORIGIN + '/privacy', 2000);
        const cb = await c.ev(`(()=>{const i=[...document.querySelectorAll('input[type=checkbox]')].find(i=>/analytics/i.test(i.closest('label')?.textContent||''));return i?{disabled:i.disabled,checked:i.checked}:null})()`);
        await clickSel(c, `[...document.querySelectorAll('input[type=checkbox]')].find(i=>/analytics/i.test(i.closest('label')?.textContent||''))`); await L.sleep(800);
        if ((await c.ev(`localStorage.getItem('site-metrics')`)) !== 'yes') { res.bClickFallback = true; await c.ev(`[...document.querySelectorAll('input[type=checkbox]')].find(i=>/analytics/i.test(i.closest('label')?.textContent||'')).click()`); await L.sleep(800); }
        const consent = await c.ev(`localStorage.getItem('site-metrics')`);
        seen.length = 0;
        await clickSel(c, `document.querySelector('header a[href="/"]')`); await L.sleep(2000);
        const viaLink = seen.slice(); seen.length = 0;
        await navWait(c, L.URL, 2500); await exercise(); await L.sleep(1500);
        const direct = seen.slice();
        res.b = { cb, consent, viaLink, direct };
        const pv = (arr) => arr.filter((s) => s.body && s.body.event === 'page_view' && s.body.page === '/');
        const allowed = ['page_view', 'cta_clicked', 'chat_opened', 'first_question_sent', 'answer_delivered', 'lead_form_started', 'lead_submitted'];
        add('TC-07', consent === 'yes' && pv(viaLink).length === 1, `${w} (b) opted in via /privacy UI; link to /: one page_view for "/"`, { consent, cb, viaLink: viaLink.map((s) => s.body) });
        add('TC-07', pv(direct).length === 1, `${w} (b) direct load of /: one page_view for "/"`, direct.map((s) => s.body));
        const keysOk = [...viaLink, ...direct].every((s) => s.body && Object.keys(s.body).every((k) => ['event', 'visitor', 'session', 'page', 'target', 'placement'].includes(k)) && allowed.includes(s.body.event));
        add('TC-07', keysOk, `${w} (b) every payload uses only event/visitor/session/page(/target/placement) and allow-listed events (visitor/session are the pre-existing random UUIDs)`, [...viaLink, ...direct].map((s) => s.body));
        // (c1) GPC, (c2) DNT with prior consent
        for (const [lbl, init] of [['c1 GPC', `Object.defineProperty(Navigator.prototype,'globalPrivacyControl',{get:()=>true,configurable:true});`], ['c2 DNT', `Object.defineProperty(Navigator.prototype,'doNotTrack',{get:()=>'1',configurable:true});`]]) {
          await L.fresh(c, { w, h }); seen = await setupMetrics();
          await L.addInit(c, init + `try{localStorage.setItem('site-metrics','yes')}catch(e){}`);
          await navWait(c, L.URL, 1500); await exercise(); await L.sleep(4000);
          const flag = await c.ev(`({gpc:navigator.globalPrivacyControl,dnt:navigator.doNotTrack,consent:localStorage.getItem('site-metrics'),enabled:window.siteMetrics.enabled()})`);
          res[lbl] = { flag, seen: seen.slice() };
          add('TC-07', seen.length === 0 && flag.consent === 'yes' && flag.enabled === false, `${w} (${lbl}) consent stored but ${lbl.slice(3)} set: no /api/metrics request`, { flag, seen });
        }
        // (d) recovery: 500, then network failure
        for (const mode of ['500', 'fail']) {
          await L.fresh(c, { w, h }); seen = await setupMetrics(mode);
          await L.addInit(c, `try{localStorage.setItem('site-metrics','yes')}catch(e){}`);
          await navWait(c, L.URL, 1500);
          await c.ev('scrollTo(0,300)'); await L.sleep(300); // round 2: stay scrolled; launchers hide at scrollY<=48 by design
          const nudge = await waitFor(c, `document.querySelector('.pv-nudge')&&document.querySelector('.pv-nudge').getAttribute('data-state')==='visible'`, 15000);
          await clickSel(c, `document.querySelector('aside[aria-label="SAURIK IT Voice and Chat Advisor"] button')`); await L.sleep(1200);
          const chat = await c.ev(`!!document.querySelector('[role=dialog], textarea, input[placeholder]')`);
          res['d-' + mode] = { requests: seen.length, nudge, chat, exceptions: c.exceptions.slice() };
          add('TC-07', seen.length > 0 && nudge && chat && c.exceptions.length === 0, `${w} (d) /api/metrics ${mode === '500' ? 'HTTP 500' : 'network failure'}: nudge and chat still work, no uncaught error`, res['d-' + mode]);
        }
        await c.cmd('Fetch.disable').catch(() => {});
      }
    }

    // ---------------- TC-14 homepage-only shell ----------------
    if (want('tc14')) {
      out.tc14 = {};
      const SHELL = `(()=>{const fixed=[...document.querySelectorAll('body *')].filter(e=>getComputedStyle(e).position==='fixed'&&e.getBoundingClientRect().width>0&&!e.closest('header')).filter(e=>!e.parentElement||getComputedStyle(e.parentElement).position!=='fixed');
        const f=document.querySelector('footer');
        return {livingBg:!!document.querySelector('.living-bg'),nudge:!!document.querySelector('.pv-nudge'),pvFab:document.querySelectorAll('.pv-fab').length,pvFooter:!!document.querySelector('.pv-fab-footer'),
          fixed:fixed.map(e=>({tag:e.tagName,label:e.getAttribute('aria-label')||(e.querySelector('[aria-label]')||{getAttribute:()=>null}).getAttribute('aria-label'),w:Math.round(e.getBoundingClientRect().width),h:Math.round(e.getBoundingClientRect().height),text:e.innerText.trim().replace(/\\s+/g,' ').slice(0,60)})),
          anims:document.getAnimations().filter(a=>a.playState==='running').map(a=>(a.effect&&a.effect.target&&a.effect.target.className&&String(a.effect.target.className).slice(0,30))+':'+(a.animationName||a.constructor.name)).filter((v,i,a)=>a.indexOf(v)===i).slice(0,10),
          footerPad:f?getComputedStyle(f).paddingBottom:null,footerClass:f?String(f.className).slice(0,120):null,footerChildPad:f&&f.firstElementChild?getComputedStyle(f.firstElementChild).paddingBottom:null}})()`;
      for (const [w, h] of [[390, 844], [1440, 900]]) for (const route of ['/software', '/hardware', '/contact', '/privacy', '/no-such-page']) {
        const row = {};
        for (const [lbl, origin] of [['pre', L.PRE_ORIGIN], ['post', L.ORIGIN]]) {
          await L.fresh(c, { w, h, origin });
          await navWait(c, origin + route, 1500);
          await c.ev('scrollTo(0,400)'); await L.sleep(30000);
          row[lbl] = await c.ev(SHELL);
        }
        out.tc14[`${w}${route}`] = row;
        const same = JSON.stringify(row.pre) === JSON.stringify(row.post);
        add('TC-14', same && !row.post.livingBg && !row.post.nudge && row.post.pvFab === 0, `${w} ${route}: post shell equals pre (no background, nudge or compact controls; same fixed controls, animations, footer padding)`, same ? row.post : row);
      }
      for (const [w, h] of [[390, 844], [1440, 900]]) {
        await L.fresh(c, { w, h }); await navWait(c, L.URL, 1500);
        await c.ev('scrollTo(0,300)'); await L.sleep(300); // round 2: stay scrolled; launchers hide at scrollY<=48 by design
        const nudge = await waitFor(c, `document.querySelector('.pv-nudge')&&document.querySelector('.pv-nudge').getAttribute('data-state')==='visible'`, 15000);
        const home = await c.ev(SHELL);
        add('TC-14', home.livingBg && home.pvFab === 2 && home.pvFooter && nudge, `${w} /: compact controls (2), nudge shown, footer end-space class, living background present`, { home, nudge });
        await clickSel(c, `[...document.querySelectorAll('a')].find(a=>a.getAttribute('href')==='/software'&&a.offsetParent)`); await L.sleep(2500);
        const sw = await c.ev(SHELL);
        add('TC-14', !sw.livingBg && !sw.nudge && sw.pvFab === 0 && !sw.pvFooter && (await c.ev('location.pathname')) === '/software', `${w} client nav / -> /software: no homepage-only element or bubble remains`, sw);
        await c.ev('history.back()'); await L.sleep(2000);
        const back = await c.ev(SHELL);
        add('TC-14', back.livingBg && back.pvFab === 2, `${w} back to /: homepage shell restored`, back);
        out.tc14[`${w}-home`] = { home, sw, back };
      }
    }

    // ---------------- TC-21 living background + nudge timing ----------------
    if (want('tc21')) {
      out.tc21 = {};
      const BG = `(()=>{const f=[...document.querySelectorAll('.living-bg__field')];const a=f.flatMap(e=>e.getAnimations());return {state:(document.querySelector('.living-bg')||{}).getAttribute?.('data-state'),n:a.length,play:[...new Set(a.map(x=>x.playState))],t:a.map(x=>Math.round(+x.currentTime||0)),pressed:(document.querySelector('.living-bg-toggle')||{getAttribute:()=>null}).getAttribute('aria-pressed')}})()`;
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        await L.fresh(c, { w, h });
        const t0 = Date.now(); await navWait(c, L.URL, 500);
        await L.sleep(1000); await c.ev('scrollTo(0,200)'); const tScroll = Date.now() - t0;
        let shownAt = null, hiddenAt = null; const samples = [];
        while (Date.now() - t0 < 32000) {
          const s = await c.ev(`(document.querySelector('.pv-nudge')||{getAttribute:()=>null}).getAttribute('data-state')`);
          const t = Date.now() - t0;
          if (s === 'visible' && shownAt === null) shownAt = t;
          if (shownAt !== null && hiddenAt === null && s !== 'visible') hiddenAt = t;
          if (samples.length < 40 && t % 2000 < 260) samples.push([t, s]);
          await L.sleep(200);
        }
        const bg = await c.ev(BG);
        const r = { tScroll, shownAt, hiddenAt, visibleFor: hiddenAt && shownAt ? hiddenAt - shownAt : null, bg };
        add('TC-21', bg.play.includes('running') && bg.state === 'running', `${w}: living background animations running with motion allowed`, bg);
        add('TC-21', shownAt !== null && shownAt >= 6000 && shownAt > tScroll, `${w}: nudge appears no earlier than 6 s and after the scroll (shown at ${shownAt} ms)`, r);
        add('TC-21', r.visibleFor !== null && Math.abs(r.visibleFor - 20000) <= 1000, `${w}: nudge auto-hides at 20 s +/- 1 s (visible ${r.visibleFor} ms)`, r);
        // pause, reload
        await clickSel(c, `document.querySelector('button.living-bg-toggle')`); await L.sleep(400);
        await navWait(c, L.URL, 1500);
        const p1 = await c.ev(BG); await L.sleep(10000); const p2 = await c.ev(BG);
        const stored = await c.ev(`localStorage.getItem('living-background')`);
        r.paused = { stored, p1, p2 };
        add('TC-21', stored === 'paused' && p2.pressed === 'true' && !p2.play.includes('running') && JSON.stringify(p1.t) === JSON.stringify(p2.t), `${w}: paused persists after reload, no animation advances over 10 s`, r.paused);
        await clickSel(c, `document.querySelector('button.living-bg-toggle')`); await L.sleep(400);
        await navWait(c, L.URL, 1500); await L.sleep(1500);
        const p3 = await c.ev(BG); r.resumed = { stored: await c.ev(`localStorage.getItem('living-background')`), p3 };
        add('TC-21', r.resumed.stored === null && p3.play.includes('running') && p3.pressed === 'false', `${w}: unpaused, reload, animations run`, r.resumed);
        out.tc21[w] = r;
      }
    }

    // ---------------- TC-30 enquiry paths ----------------
    if (want('tc30')) {
      out.tc30 = [];
      for (const [w, h] of [[390, 844], [1440, 900]]) {
        for (const [text, href, topic, cctv] of [['For my home', '/contact?topic=cctv_residential', 'hardware_cctv', 'residential'], ['Discuss a software project', '/contact?topic=custom_apps', 'custom_apps', null], ['Discuss your requirement', '/contact', null, null]]) {
          await L.fresh(c, { w, h }); await L.addInit(c, L.SUPPRESS_NUDGE); await L.addInit(c, HOOK);
          await c.cmd('Network.setBlockedURLs', { urls: ['*wa.me*', '*api.whatsapp.com*'] });
          const navs = []; c.on((m) => { if (m.method === 'Page.frameRequestedNavigation' || m.method === 'Page.frameScheduledNavigation') navs.push(m.params.url); });
          await navWait(c, L.URL, 2000);
          await clickSel(c, `[...document.querySelectorAll('main a')].find(a=>a.textContent.trim().endsWith(${JSON.stringify(text)})&&a.getAttribute('href')===${JSON.stringify(href)})`); await L.sleep(2000);
          const st = await c.ev(`({path:location.pathname,search:location.search,topic:document.getElementById('serviceTopic')?.value,cctv:[...document.querySelectorAll('input[name=cctvType]')].filter(i=>i.checked).map(i=>i.value)[0]||null,companyRequired:document.getElementById('company')?.required,companyLabel:(document.querySelector('label[for=company]')||{}).textContent})`);
          await c.ev(`(()=>{const set=(id,v)=>{const el=document.getElementById(id);if(!el)return;const proto=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));};set('name','QA Test');set('email','qa-test@example.invalid');set('description','QA stage 6 test text only. Do not send.');
            const sel=document.getElementById('serviceTopic');if(sel&&!sel.value){const o=[...sel.options].find(o=>o.value);Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(sel,o.value);sel.dispatchEvent(new Event('change',{bubbles:true}))}})()`);
          await L.sleep(300);
          await clickSel(c, `document.querySelector('form button[type=submit]')`); await L.sleep(1500);
          const after = await c.ev(`({status:(document.querySelector('[role=status]')||{}).innerText||null,errors:[...document.querySelectorAll('[id$=-error]')].map(e=>e.id),company:document.getElementById('company')?.value,name:document.getElementById('name')?.value})`);
          await clickSel(c, `[...document.querySelectorAll('button')].find(b=>/send this directly via WhatsApp/i.test(b.textContent))`); await L.sleep(500);
          const opened = await c.ev('window.__opened');
          const s = after.status || '';
          const truthful = /draft|email app/i.test(s) && !/\b(sent|received)\b/i.test(s.replace(/Nothing has been sent by this website\./, ''));
          const topicOk = topic ? st.topic === topic && (cctv ? st.cctv === cctv : true) : st.path.replace(/\/$/, '') === '/contact';
          const row = { w, text, href, st, after, mailto: navs.filter((u) => /^mailto:/.test(u)).map((u) => u.slice(0, 80) + '…'), opened: opened.map((u) => u.slice(0, 80) + '…') };
          out.tc30.push(row);
          add('TC-30', st.path.replace(/\/$/, '') + st.search === href && topicOk, `${w} "${text}" -> ${href}: topic preselected (${topic || 'none'}${cctv ? '/' + cctv : ''})`, st);
          add('TC-30', truthful && after.errors.length === 0 && after.name === 'QA Test', `${w} "${text}": email-draft status says draft/email app, no sent/received claim, values kept`, { status: s, errors: after.errors });
          if (cctv === 'residential') add('TC-30', after.company === '' && !st.companyRequired && after.errors.length === 0, `${w}: company empty accepted for residential CCTV`, st);
          add('TC-30', opened.length === 1 && /^https:\/\/wa\.me\/919862087157\?text=/.test(opened[0]), `${w} "${text}": WhatsApp message prepared (window.open hooked, wa.me blocked, nothing sent)`, opened);
        }
      }
    }
  } catch (e) { console.error('ERROR', e); out.error = String(e && e.stack || e); }
  finally { await L.clearInit(c).catch(() => {}); out.hits = c.hits; out.results = R; L.write(`f7-func-results${only.length ? '-' + only.join('-') : ''}.json`, out); await b.close(); }
  console.log(Object.entries(R).map(([k, v]) => `${k}: ${v.filter((x) => x.ok).length}/${v.length}`).join('  '));
})();
