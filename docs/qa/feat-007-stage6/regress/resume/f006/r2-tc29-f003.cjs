// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// FEAT-006 stage 6 r2, TC-29 step 1: FEAT-003 (A1) hero and "Why businesses choose" regression on the r2 flag-on build.
// Re-implements the browser parts of docs/homepage-redesign/spec.md AC-09, AC-10, AC-11, AC-16, AC-17 and AC-18
// (no preserved FEAT-003 scripts). Oracle strings are the A1 values in test/verify_homepage_preview.cjs.
// Static parts (AC-09 removed strings, AC-12 to AC-15, AC-19) are covered by verify_homepage_preview.cjs flag on;
// AC-20/AC-21 by the TC-27 <main> hash diff.
// Usage: ORIGIN=http://127.0.0.1:4197 node r2-tc29-f003.cjs
const L = require('./lib.cjs');
const TAB = { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 };
const ENTER = { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13, text: '\r' };
const A1 = { title: 'Infrastructure that runs. Software that thinks.', intro: 'From CCTV, intercom and server installation to custom software and practical AI, SAURIK IT is one partner for your infrastructure and software.',
  actions: [['IT Infrastructure & Support', '/hardware'], ['Software & AI', '/software']],
  cards: [['IT Infrastructure: CCTV and intercom, server installation, computers and AMC.', '/hardware', 'rgb(36, 86, 166)'], ['Software & AI: Custom apps, automation and AI that fits how you work.', '/software', 'rgb(8, 127, 114)']],
  strip: ['One team', 'One point of contact', 'End-to-end support'], heading: 'Why businesses choose SAURIK IT',
  reasons: ['One partner, full stack.', 'Built for your business.', 'Support that shows up.'] };
const EDGES = { 360: 16, 390: 16, 768: 24, 1024: 32, 1440: 112 };
const R = {}; const add = (tc, ok, what, detail) => { (R[tc] ||= []).push({ ok: !!ok, what, ...(detail !== undefined ? { detail } : {}) }); console.log(ok ? 'PASS' : 'FAIL', tc, what, ok ? '' : JSON.stringify(detail).slice(0, 500)); };
const HERO = `(()=>{const hero=document.querySelector('section.hero');const acts=[...hero.querySelectorAll('.actions a')];const cards=[...hero.querySelectorAll('.division-cards a')];return {hero,acts,cards}})()`;
(async () => {
  const b = await L.launch(); const c = await L.connect(b); const out = { origin: L.ORIGIN, browser: b.version, at: new Date().toISOString(), widths: {} };
  try {
    for (const [w, h, dpr] of L.WIDTHS) {
      await L.reset(c, { w, h, dpr }); await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE });
      await L.nav(c, L.URL, 1500); await c.ev(`document.fonts.ready.then(()=>1)`);
      const s = await c.ev(`(()=>{const {hero,acts,cards}=${HERO};const r=(e)=>{const q=e.getBoundingClientRect();return {l:+q.left.toFixed(1),t:+q.top.toFixed(1),w:+q.width.toFixed(1),h:+q.height.toFixed(1),b:+q.bottom.toFixed(1)}};
        const why=[...document.querySelectorAll('main h2')].find(x=>x.textContent.trim()===${JSON.stringify(A1.heading)});const whySec=why.closest('section');
        const heads=[...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(x=>x.getClientRects().length).map(x=>+x.tagName[1]);let skip=false;for(let i=1;i<heads.length;i++)if(heads[i]>heads[i-1]+1)skip=true;
        const name=(e)=>(e.getAttribute('aria-label')||e.textContent).trim().replace(/\\s+/g,' ');
        const logo=document.querySelector('header a[href="/"]');const sp=document.querySelector('#service-paths-heading');
        return {h1s:[...document.querySelectorAll('h1')].map(x=>x.textContent.trim()),intro:hero.querySelector('h1').nextElementSibling?.textContent.trim(),
          acts:acts.map(a=>({name:name(a),href:a.getAttribute('href'),r:r(a),bg:getComputedStyle(a).backgroundColor})),
          cards:cards.map(a=>({name:name(a),href:a.getAttribute('href'),r:r(a),nested:a.querySelectorAll('a,button,input').length,svgHidden:[...a.querySelectorAll('svg')].every(s=>s.getAttribute('aria-hidden')==='true')&&a.querySelectorAll('svg').length>0,accent:getComputedStyle(a).getPropertyValue('--accent')||'',borderColors:[getComputedStyle(a).borderLeftColor,getComputedStyle(a).borderTopColor],iconColor:a.querySelector('svg')?getComputedStyle(a.querySelector('svg')).color:null})),
          strip:[...hero.querySelectorAll('ul:not(.division-cards) li')].map(x=>x.textContent.trim()),
          why:{h3:[...whySec.querySelectorAll('h3')].map(x=>x.textContent.trim()),beforeSP:!!(whySec.compareDocumentPosition(document.querySelector('#service-paths'))&Node.DOCUMENT_POSITION_FOLLOWING)},
          skip,overflow:document.documentElement.scrollWidth-innerWidth,
          edges:{h1:Math.round(hero.querySelector('h1').getBoundingClientRect().left),why:Math.round(why.getBoundingClientRect().left),logo:Math.round(logo.getBoundingClientRect().left),sp:sp?Math.round(sp.getBoundingClientRect().left):null},
          canvas:getComputedStyle(document.body).backgroundColor,
          domOrderActsFirst:acts.length&&cards.length?!!(acts[acts.length-1].compareDocumentPosition(cards[0])&Node.DOCUMENT_POSITION_FOLLOWING):null,
          visualActsFirst:acts.length&&cards.length?(w=>w<1024?acts[0].getBoundingClientRect().top<cards[0].getBoundingClientRect().top:true)(innerWidth):null,
          actsInViewport:acts.every(a=>{const q=a.getBoundingClientRect();return q.top>=0&&q.bottom<=innerHeight})}})()`);
      // Rendered fonts of h1 and why h2
      await c.cmd('DOM.enable'); await c.cmd('CSS.enable');
      const doc = await c.cmd('DOM.getDocument', { depth: -1 });
      const fonts = {};
      for (const sel of ['section.hero h1', 'section.hero .actions a', 'main section h2']) { const n = await c.cmd('DOM.querySelector', { nodeId: doc.root.nodeId, selector: sel }); const f = await c.cmd('CSS.getPlatformFontsForNode', { nodeId: n.nodeId }); fonts[sel] = f.fonts.map((x) => x.familyName + (x.postScriptName ? '/' + x.postScriptName : '') + ':' + x.glyphCount); }
      out.widths[w] = { ...s, fonts };
      add('AC-09', s.h1s.length === 1 && s.h1s[0] === A1.title && s.intro === A1.intro, `${w}: one h1 with C-01, C-02 paragraph`, { h1s: s.h1s, intro: s.intro });
      const eqSize = s.acts.length === 2 && Math.abs(s.acts[0].r.w - s.acts[1].r.w) <= 1 && Math.abs(s.acts[0].r.h - s.acts[1].r.h) <= 1;
      add('AC-10', s.acts.length === 2 && s.acts.every((a, i) => a.name === A1.actions[i][0] && a.href === A1.actions[i][1]) && eqSize && s.acts[0].bg !== s.acts[1].bg, `${w}: two actions in order, hrefs, equal size within 1 px, distinct blue/teal styles`, s.acts);
      add('AC-11', s.cards.length === 2 && s.cards.every((a, i) => a.name === A1.cards[i][0] && a.href === A1.cards[i][1] && a.nested === 0 && a.svgHidden && a.r.h >= 44) && s.cards.every((cd) => !s.acts.some((a) => a.name === cd.name)), `${w}: two cards in order, names, hrefs, no nested controls, aria-hidden svg, >=44 px, names differ from actions`, s.cards);
      add('AC-12', JSON.stringify(s.strip) === JSON.stringify(A1.strip), `${w}: strip of three items (hydrated)`, s.strip);
      add('AC-13', JSON.stringify(s.why.h3) === JSON.stringify(A1.reasons) && s.why.beforeSP, `${w}: Why h2 with three h3s, before #service-paths (hydrated)`, s.why);
      add('AC-17', s.overflow === 0 && !s.skip && s.domOrderActsFirst && s.visualActsFirst, `${w}: overflow 0, no skipped heading level, actions before cards (DOM and, below 1024, visually)`, { overflow: s.overflow, skip: s.skip, dom: s.domOrderActsFirst, vis: s.visualActsFirst });
      if (w === 360) add('AC-17', s.actsInViewport, '360: both actions fully inside the initial viewport (Inter)', s.acts.map((a) => a.r));
      const e = EDGES[w];
      add('AC-18', [s.edges.h1, s.edges.why, s.edges.logo, s.edges.sp].every((x) => x === e) && s.canvas === 'rgb(247, 249, 248)' && Object.values(fonts).every((f) => f.length && f.every((x) => /^Inter Variable|InterVariable/.test(x))), `${w}: edges h1/why/logo/#service-paths-heading = ${e}; canvas #f7f9f8; headings and action render in Inter Variable`, { edges: s.edges, canvas: s.canvas, fonts });
      // AC-11/AC-17 Tab order from the last header control: action 1, action 2, card 1, card 2; visible focus.
      await c.ev(`(()=>{const {acts}=${HERO};const sel='a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';const all=[...document.querySelectorAll(sel)].filter(e=>e.getClientRects().length);all[all.indexOf(acts[0])-1].focus({preventScroll:true})})()`);
      const order = [];
      for (let i = 0; i < 4; i++) { await c.cmd('Input.dispatchKeyEvent', { type: 'keyDown', ...TAB }); await c.cmd('Input.dispatchKeyEvent', { type: 'keyUp', ...TAB }); await L.sleep(200); order.push(await c.ev(`(()=>{const a=document.activeElement;const s=getComputedStyle(a);return {href:a.getAttribute('href'),name:(a.getAttribute('aria-label')||a.textContent).trim().replace(/\\s+/g,' ').slice(0,40),fv:a.matches(':focus-visible'),outline:s.outlineStyle+' '+s.outlineWidth,h:+a.getBoundingClientRect().height.toFixed(1)}})()`)); }
      add('AC-17', order.map((o) => o.href).join(',') === '/hardware,/software,/hardware,/software' && order.every((o) => o.fv && !/none/.test(o.outline) && o.h >= 44), `${w}: Tab order action1, action2, card1, card2; focus visible; >=44 px`, order);
      // Floating controls vs actions / card text after reveal scroll.
      await c.ev(`scrollTo({top:200,behavior:'instant'})`); await L.sleep(700);
      const cover = await c.ev(`(()=>{const {acts,cards}=${HERO};const fl=[...document.querySelectorAll('.pv-fab-launcher')].map(e=>e.getBoundingClientRect());const X=(q)=>fl.some(f=>Math.min(f.right,q.right)-Math.max(f.left,q.left)>1&&Math.min(f.bottom,q.bottom)-Math.max(f.top,q.top)>1);return [...acts,...cards].filter(a=>{const q=a.getBoundingClientRect();return q.bottom>0&&q.top<innerHeight&&X(q)}).map(a=>a.textContent.trim().slice(0,30))})()`);
      add('AC-17', cover.length === 0, `${w}: floating launchers (revealed at scrollY 200) do not cover hero actions or cards`, cover);
      // AC-10/AC-11 activation: mouse and Enter at 390 and 1440 (FEAT-006 TC-07 widths) for all four links.
      if (w === 390 || w === 1440) {
        for (let i = 0; i < 4; i++) for (const how of ['mouse', 'enter']) {
          await L.nav(c, L.URL, 1000);
          const pt = await c.ev(`(()=>{const {acts,cards}=${HERO};const a=[...acts,...cards][${i}];a.scrollIntoView({block:'center',behavior:'instant'});const q=a.getBoundingClientRect();${how === 'enter' ? 'a.focus();' : ''}return {x:q.left+q.width/2,y:q.top+q.height/2,href:a.getAttribute('href')}})()`);
          await L.sleep(200);
          if (how === 'mouse') { for (const type of ['mousePressed', 'mouseReleased']) await c.cmd('Input.dispatchMouseEvent', { type, x: pt.x, y: pt.y, button: 'left', clickCount: 1 }); }
          else { await c.cmd('Input.dispatchKeyEvent', { type: 'keyDown', ...ENTER }); await c.cmd('Input.dispatchKeyEvent', { type: 'keyUp', ...ENTER }); }
          await L.sleep(900);
          const at = await c.ev(`location.pathname.replace(/\\/$/,'')+'|'+(document.querySelector('h1')?.textContent.trim().slice(0,40))`);
          add(i < 2 ? 'AC-10' : 'AC-11', at.split('|')[0] === pt.href, `${w}: link ${i + 1} (${pt.href}) opens its destination by ${how}`, at);
        }
      }
    }
    // AC-16: no JS and reduced motion at 360 and 1440.
    for (const [mode, w, h] of [['nojs', 360, 640], ['nojs', 1440, 900], ['reduced', 360, 640], ['reduced', 1440, 900]]) {
      await c.cmd('Page.navigate', { url: 'about:blank' }); await L.sleep(300);
      await L.reset(c, { w, h, noScript: mode === 'nojs', features: mode === 'reduced' ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : [] });
      await L.nav(c, L.URL, 1500);
      const v = await c.ev(`(()=>{const hero=document.querySelector('section.hero');const vis=(e)=>{if(!e)return false;const s=getComputedStyle(e);const q=e.getBoundingClientRect();return q.width>0&&q.height>0&&s.visibility!=='hidden'&&+s.opacity>0.99};const why=[...document.querySelectorAll('main h2')].find(x=>x.textContent.trim()===${JSON.stringify(A1.heading)});
        const parts=[hero.querySelector('h1'),hero.querySelector('h1').nextElementSibling,...hero.querySelectorAll('.actions a'),...hero.querySelectorAll('.division-cards a'),hero.querySelector('ul:not(.division-cards)'),why];return {all:parts.length===8&&parts.every(vis),n:parts.length,anims:document.getAnimations().filter(a=>a.playState==='running').map(a=>a.animationName||a.constructor.name).filter(n=>!/living|bg/i.test(n))}})()`);
      add('AC-16', v.all, `${mode} ${w}: h1, intro, both actions, both cards, strip and Why section visible (opacity 1)`, v);
      if (mode === 'reduced') add('AC-16', v.anims.length === 0, `${mode} ${w}: no running hero/card animations`, v.anims);
      out[`ac16-${mode}-${w}`] = v;
    }
    await c.cmd('Emulation.setScriptExecutionDisabled', { value: false });
  } finally { L.write('r2-tc29-f003-results.json', { ...out, R }); await b.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
