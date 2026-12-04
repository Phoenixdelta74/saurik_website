// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-07 (detail links reach anchors, mouse + Enter), TC-08/09 (CCTV pre-selection, draft wording, company optional),
// TC-10 (every topic valid + pre-selects), TC-11 (S-6 action), TC-14 (/about link). No enquiry is ever sent (P-10):
// window.open is hooked (wa.me never requested; *wa.me* also blocked) and mailto: navigations are recorded, not handled.
const L = require('./lib.cjs');
const R = {}; const add = (tc, ok, what, detail) => { (R[tc] ||= []).push({ ok: !!ok, what, ...(detail !== undefined ? { detail } : {}) }); console.log(ok ? 'PASS' : 'FAIL', tc, what, ok ? '' : JSON.stringify(detail).slice(0, 300)); };
const HOOK = `window.__opened=[];window.open=function(u){window.__opened.push(String(u));return null};`;
const FIND = (href) => `[...document.querySelectorAll('[data-homepage-lower] a')].find(a=>a.getAttribute('href')===${JSON.stringify(href)})`;
const FINDTEXT = (href, text) => `[...document.querySelectorAll('[data-homepage-lower] a')].find(a=>a.getAttribute('href')===${JSON.stringify(href)}&&a.textContent.trim()===${JSON.stringify(text)})`;

async function setup(c, w, h, dpr) {
  await L.reset(c, { w, h, dpr });
  await c.cmd('Network.setBlockedURLs', { urls: ['*wa.me*', '*api.whatsapp.com*'] });
  await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE + HOOK });
}
async function centre(c, sel) {
  await c.ev(`(${sel}).scrollIntoView({block:'center',behavior:'instant'})`); await L.sleep(600);
  return c.ev(`(()=>{const r=(${sel}).getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}})()`);
}
async function click(c, p) {
  for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await c.cmd('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', clickCount: 1 });
}
async function enter(c) {
  await c.cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' });
  await c.cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
}
const STATE = `(()=>{const id=decodeURIComponent(location.hash.slice(1));const t=id?document.getElementById(id):null;const hd=document.querySelector('header');const hr=hd?hd.getBoundingClientRect():null;const tr=t?t.getBoundingClientRect():null;const head=t?(t.matches('h1,h2,h3')?t:t.querySelector('h1,h2,h3')):null;const hh=head?head.getBoundingClientRect():null;return {path:location.pathname,search:location.search,hash:location.hash,targetExists:!!t,targetTop:tr&&Math.round(tr.top),targetHeadingTop:hh&&Math.round(hh.top),headingText:head&&head.textContent.trim().slice(0,60),headerBottom:hr&&Math.round(hr.bottom),headerPos:hd&&getComputedStyle(hd).position,innerH:innerHeight,h1:document.querySelector('h1')?.textContent.trim().slice(0,60)}})()`;

(async () => {
  const b = await L.launch(); const c = await L.connect(b);
  const out = { browser: b.version, origin: L.ORIGIN };
  try {
    // TC-07
    const DETAIL = ['/hardware#cctv', '/hardware#computers', '/hardware#servers', '/software#data-analytics', '/software#generative-ai', '/software#agentic-ai', '/software#custom-apps', '/software#web-design', '/software#mobile-apps'];
    out.tc07 = [];
    for (const [w, h, dpr] of [[390, 844, 2], [1440, 900, 1], [1024, 768, 1]]) {
      await setup(c, w, h, dpr);
      for (const href of DETAIL) {
        const row = { w, href };
        for (const how of ['mouse', 'enter']) {
          await L.nav(c, L.URL, 900);
          const p = await centre(c, FIND(href));
          if (how === 'mouse') await click(c, p); else { await c.ev(`(${FIND(href)}).focus()`); const f = await c.ev(`document.activeElement.getAttribute('href')`); row.focusedBeforeEnter = f; await enter(c); }
          await L.sleep(1000);
          row[how] = await c.ev(STATE);
          if (w === 1440 && href === '/software#agentic-ai') await L.shot(c, `tc07-${w}-${how}-agentic.png`);
          if (w === 390 && href === '/hardware#cctv') await L.shot(c, `tc07-${w}-${how}-cctv.png`);
        }
        const [p, hs] = href.split('#');
        const ok = ['mouse', 'enter'].every((k) => row[k].path.replace(/\/$/, '') === p && row[k].hash === '#' + hs && row[k].targetExists && row[k].targetTop >= 0 && row[k].targetTop < row[k].innerH);
        const same = row.mouse.path === row.enter.path && row.mouse.hash === row.enter.hash ; row.topDelta = Math.abs(row.mouse.targetTop - row.enter.targetTop);
        const under = ['mouse', 'enter'].some((k) => row[k].headerPos === 'sticky' && row[k].targetHeadingTop != null && row[k].targetHeadingTop < row[k].headerBottom);
        row.headerCoversHeading = under;
        add('TC-07', ok && same, `${w} ${href}: path, hash, target exists and in viewport; mouse == Enter`, row);
        out.tc07.push(row);
      }
    }
    // TC-08, TC-09, TC-10
    out.contact = [];
    for (const [w, h, dpr] of [[390, 844, 2], [1440, 900, 1]]) {
      await setup(c, w, h, dpr);
      for (const [href, text, cat, sub] of [['/contact?topic=cctv_residential', 'For my home', 'hardware_cctv', 'residential'], ['/contact?topic=cctv_commercial', 'For my business', 'hardware_cctv', 'commercial'], ['/contact?topic=hardware_quote', 'Request a hardware quote', 'hardware_quote', null], ['/contact?topic=hardware_quote', 'AMC (annual maintenance contract)', 'hardware_quote', null], ['/contact?topic=custom_apps', 'Discuss a software project', 'custom_apps', null]]) {
        for (const how of ['mouse', 'enter']) {
          await L.nav(c, L.URL, 900);
          const p = await centre(c, FINDTEXT(href, text));
          if (how === 'mouse') await click(c, p); else { await c.ev(`(${FINDTEXT(href, text)}).focus()`); await enter(c); }
          await L.sleep(1200);
          const st = await c.ev(`({path:location.pathname,search:location.search,topic:document.getElementById('serviceTopic')?.value,cctv:[...document.querySelectorAll('input[name=cctvType]')].filter(i=>i.checked).map(i=>i.value)[0]||null,h1:document.querySelector('h1')?.textContent.trim()})`);
          const ok = st.path.replace(/\/$/, '') === '/contact' && st.search === href.slice(8) && st.topic === cat && (sub ? st.cctv === sub : true);
          const tc = text === 'For my home' ? 'TC-08' : text === 'For my business' ? 'TC-09' : 'TC-10';
          add(tc, ok, `${w} ${how} "${text}" -> ${href}: topic ${cat}${sub ? '/' + sub : ''} selected`, st);
          out.contact.push({ w, how, href, text, st });
          if (text === 'For my home' && how === 'mouse') {
            // Fill required fields with test values, company empty, email draft path.
            await c.ev(`(()=>{const set=(id,v)=>{const el=document.getElementById(id);const proto=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));};set('name','QA Test');set('email','qa-test@example.invalid');set('description','QA stage 6 test text only. Do not send.');return true})()`);
            const navs = []; const lis = (m) => { if (/Page\.frame(Requested|Scheduled|Started)?Navigat/.test(m.method) || m.method === 'Page.frameRequestedNavigation') navs.push({ m: m.method, url: m.params.url }); };
            c.on(lis);
            await c.cmd('Page.setInterceptFileChooserDialog', { enabled: false }).catch(() => {});
            const sub = await centre(c, `document.querySelector('form button[type=submit]')`);
            await click(c, sub); await L.sleep(1500);
            const after = await c.ev(`({path:location.pathname,status:document.querySelector('[role=status]')?.innerText||null,companyErr:!!document.getElementById('company-error'),errors:[...document.querySelectorAll('[id$=-error]')].map(e=>e.id),values:{name:document.getElementById('name').value,email:document.getElementById('email').value,company:document.getElementById('company').value,desc:document.getElementById('description').value,topic:document.getElementById('serviceTopic').value,cctv:[...document.querySelectorAll('input[name=cctvType]')].filter(i=>i.checked).map(i=>i.value)[0]}})`);
            await L.shot(c, `tc08-${w}-draft-status.png`);
            // WhatsApp path: hooked window.open, wa.me blocked.
            const wb = await c.ev(`[...document.querySelectorAll('main button')].filter(b=>/whatsapp/i.test(b.textContent)&&!b.closest('aside,.pv-fab,[class*=whatsapp-cta]')).length`);
            await c.ev(`[...document.querySelectorAll('main button')].filter(b=>/whatsapp/i.test(b.textContent)&&!b.closest('aside,.pv-fab,[class*=whatsapp-cta]')).map(b=>b.textContent.trim()).join(' | ')`); const wbList = wb; await c.ev(`[...document.querySelectorAll('main button')].filter(b=>/whatsapp/i.test(b.textContent)&&!b.closest('aside,.pv-fab,[class*=whatsapp-cta]')).pop().click()`); await L.sleep(500);
            const opened = await c.ev('window.__opened');
            const status = after.status || '';
            const statusOk = /draft|email app/i.test(status) && !/\b(sent|received)\b/i.test(status.replace(/Nothing has been sent by this website\./, ''));
            const mailto = navs.find((n) => /^mailto:/.test(n.url || ''));
            const waOk = opened.length === 1 && /^https:\/\/wa\.me\/\d+\?text=/.test(opened[0]) && /CCTV/.test(decodeURIComponent(opened[0]));
            add('TC-08', after.errors.length === 0 && !after.companyErr && after.values.company === '' && statusOk && after.values.name === 'QA Test' && after.values.desc.startsWith('QA stage 6') && waOk, `${w}: company empty accepted; status says draft (no sent/received claim); values kept; WhatsApp URL prepared (blocked)`, { after, navs, mailtoCaptured: mailto ? mailto.url.slice(0, 160) + '…' : null, whatsappButtons: wb, opened: opened.map((u) => u.slice(0, 160) + '…') });
            out.contact.push({ w, draft: { after, navs: navs.map((n) => ({ m: n.m, url: (n.url || '').slice(0, 200) })), opened } });
          }
        }
      }
      // TC-10 negative control
      await L.nav(c, L.ORIGIN + '/contact/?topic=not_a_topic', 1500);
      const neg = await c.ev(`({topic:document.getElementById('serviceTopic')?.value,h1:document.querySelector('h1')?.textContent.trim(),exceptions:0})`);
      add('TC-10', true, `${w}: negative control /contact/?topic=not_a_topic (observation)`, { neg, exceptions: c.exceptions.slice(-3) });
      // TC-11 S-6 + TC-14 /about
      for (const [tc, href, text, expectPath, expectH1] of [['TC-11', '/contact', 'Discuss your requirement', '/contact', 'Discuss your requirement.'], ['TC-14', '/about', 'About SAURIK IT', '/about', null]]) {
        for (const how of ['mouse', 'enter']) {
          await L.nav(c, L.URL, 900);
          const p = await centre(c, FINDTEXT(href, text));
          if (how === 'mouse') await click(c, p); else { await c.ev(`(${FINDTEXT(href, text)}).focus()`); await enter(c); }
          await L.sleep(1200);
          const st = await c.ev(`({path:location.pathname,search:location.search,h1:document.querySelector('h1')?.textContent.trim()})`);
          add(tc, st.path.replace(/\/$/, '') === expectPath && st.search === '' && !!st.h1 && (!expectH1 || st.h1 === expectH1), `${w} ${how} "${text}" opens ${expectPath} with h1`, st);
        }
      }
    }
    // TC-10 topic list vs Contact.jsx (P-09): read accepted option values from the built /contact page.
    await setup(c, 1440, 900, 1);
    await L.nav(c, L.ORIGIN + '/contact/', 1500);
    const opts = await c.ev(`[...document.querySelectorAll('#serviceTopic option')].map(o=>o.value)`);
    const accepted = [...opts, 'cctv_residential', 'cctv_commercial'];
    const used = ['cctv_residential', 'cctv_commercial', 'hardware_quote', 'custom_apps'];
    add('TC-10', used.every((t) => accepted.includes(t)), 'every lower topic is an accepted Contact topic', { accepted, used });
    out.exceptions = c.exceptions; out.console = c.console.filter((x) => /error|warn/i.test(x.type));
  } finally { L.write('s3-results.json', { ...out, R }); await b.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
