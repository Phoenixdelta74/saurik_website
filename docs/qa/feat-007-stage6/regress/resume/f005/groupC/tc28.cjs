// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-28 (AC-28): FEAT-003 DEF08-TC-01..09 re-run on /homepage-preview (R2 build) with the bubble NOT visible
// (stored state "dismissed, now" seeded before load). The original FEAT-003 DEF08 scripts were not preserved in the repo,
// so this re-implements the checks exactly as written in docs/homepage-redesign/task.md "Acceptance checks (TC-10 style)".
// Run with F005_HIDE_SCROLLBARS=1 (as the FEAT-003 round-2 runs: --hide-scrollbars, 1x density).
// Also records, in a separate fresh run, DEF08-TC-05/TC-08 while the bubble IS visible (superseded per AC-28).
const L = require('./lib.cjs');
const WIDTHS = [[360, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900]];
const SEED = `(()=>{try{if((location.pathname==='/'))localStorage.setItem('assistant-nudge',JSON.stringify({v:1,at:Date.now(),outcome:'dismissed'}))}catch(e){}})()`;
const NAMES = { wa: 'WhatsApp enquiry: open contact options', ai: 'AI Voice & Chat, Talk or Ask: open assistant' };
const ASIDES = `({wa:document.querySelector('.pv-fab--whatsapp'),ai:document.querySelector('.pv-fab--chat')})`;
const inter = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;

function contrast(fg, bg) {
  const p = (s) => s.match(/[\d.]+/g).map(Number);
  const lum = ([r, g, b]) => [r, g, b].map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
  const a = lum(p(fg)), b = lum(p(bg));
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

async function page(v, { reduced = false, touch = false, seed = true } = {}) {
  const b = await L.launch(); const p = await L.attach(b.port);
  const log = await L.setup(p, { w: v[0], h: v[1], dpr: 1, mobile: touch, reduced, preload: seed ? [SEED] : [] });
  if (touch) await p.cmd('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await L.nav(p, L.ORIGIN + '/');
  await L.sleep(3000);
  return { b, p, log };
}

async function widthRun(v) {
  const [w] = v; const gap = w < 768 ? 16 : 24; const pad = w < 768 ? 84 : 92;
  const res = { viewport: v.join('x') };
  const { b, p, log } = await page(v);
  try {
    res.record = await p.ev(`localStorage.getItem('assistant-nudge')`);
    // TC-01 at rest
    res.tc01 = await p.ev(`(()=>{const A=${ASIDES};const o={scrollY,scrollable:document.documentElement.scrollHeight>innerHeight};for(const k in A){const cs=getComputedStyle(A[k]);const lab=A[k].querySelector('.pv-fab-label');const lcs=lab&&getComputedStyle(lab);o[k]={opacity:cs.opacity,pe:cs.pointerEvents,label:lab?{display:lcs.display,width:lab.getBoundingClientRect().width,visibility:lcs.visibility}:null}}return o})()`);
    res.tc01.pass = ['wa', 'ai'].every((k) => res.tc01[k].opacity === '0' && res.tc01[k].pe === 'none' && (!res.tc01[k].label || res.tc01[k].label.display === 'none' || res.tc01[k].label.width === 0)) && res.tc01.scrollY === 0;
    // TC-04 primary CTAs at load
    res.tc04 = await p.ev(`(()=>{const A=${ASIDES};const acts=[...document.querySelectorAll('section.hero .actions a, .hero .actions a')];const lr=[A.wa,A.ai].map(a=>a.querySelector('.pv-fab-launcher').getBoundingClientRect());return acts.map(a=>{const r=a.getBoundingClientRect();const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {text:a.innerText.trim(),hit:a.contains(e),covered:lr.some(l=>Math.min(l.right,r.right)-Math.max(l.left,r.left)>1&&Math.min(l.bottom,r.bottom)-Math.max(l.top,r.top)>1)}})})()`);
    res.tc04.pass = res.tc04.length >= 2 && res.tc04.every((a) => a.hit && !a.covered);
    // TC-05 tab stops and names (closed, bubble not visible)
    res.tc05 = await p.ev(`(()=>{const A=${ASIDES};const f=e=>[...e.querySelectorAll('a[href],button,input,select,textarea,[tabindex]')].filter(x=>x.tabIndex>=0&&!x.disabled&&getComputedStyle(x).display!=='none'&&getComputedStyle(x).visibility!=='hidden');const o={};for(const k in A){const l=A[k].querySelector('.pv-fab-launcher');o[k]={focusables:f(A[k]).length,name:l.getAttribute('aria-label'),label:A[k].querySelector('.pv-fab-label')?.textContent.trim()}}return o})()`);
    res.tc05.pass = res.tc05.wa.focusables === 1 && res.tc05.ai.focusables === 1 && res.tc05.wa.name === NAMES.wa && res.tc05.ai.name === NAMES.ai && NAMES.wa.includes(res.tc05.wa.label) && NAMES.ai.includes(res.tc05.ai.label.replace(' · ', ', '));
    res.tc05.labelContainment = { wa: NAMES.wa.includes(res.tc05.wa.label), ai: res.tc05.ai.label };
    // TC-06 focus at scrollY 0
    await p.ev(`(()=>{const f=[...document.querySelectorAll('main a[href],main button')].filter(e=>e.offsetParent);f.at(-1).focus({preventScroll:true})})()`);
    res.tc06 = [];
    for (let i = 0; i < 2; i++) {
      await L.key(p, 'Tab'); await L.sleep(400);
      res.tc06.push(await p.ev(`(()=>{const a=document.activeElement;const as=a.closest('aside');const cs=getComputedStyle(a);const lab=as?.querySelector('.pv-fab-label');return {name:a.getAttribute('aria-label'),asideOpacity:as&&getComputedStyle(as).opacity,outline:cs.outlineStyle+' '+cs.outlineWidth+' '+cs.outlineColor,offset:cs.outlineOffset,focusVisible:a.matches(':focus-visible'),labelWidth:lab?Math.round(lab.getBoundingClientRect().width*10)/10:null,scrollY}})()`));
    }
    res.tc06.pass = res.tc06.length === 2 && res.tc06[0].name === NAMES.wa && res.tc06[1].name === NAMES.ai && res.tc06.every((f) => f.asideOpacity === '1' && f.outline === 'solid 3px rgb(8, 127, 114)' && f.offset === '3px' && f.focusVisible && f.scrollY === 0 && (w >= 1024 ? f.labelWidth > 0 : !f.labelWidth));
    await p.ev('document.activeElement.blur()');
    // TC-02 revealed geometry
    await p.ev('scrollTo(0,200)'); await L.sleep(800);
    res.tc02 = await p.ev(`(()=>{const A=${ASIDES};const o={scrollWidth:document.documentElement.scrollWidth,innerWidth};for(const k in A){const l=A[k].querySelector('.pv-fab-launcher');const r=l.getBoundingClientRect();o[k]={opacity:getComputedStyle(A[k]).opacity,pe:getComputedStyle(A[k]).pointerEvents,w:r.width,h:r.height,side:k==='wa'?innerWidth-r.right:r.left,bottom:innerHeight-r.bottom}}return o})()`);
    res.tc02.pass = ['wa', 'ai'].every((k) => res.tc02[k].opacity === '1' && res.tc02[k].w === 52 && res.tc02[k].h === 52 && Math.abs(res.tc02[k].side - gap) < 0.5 && Math.abs(res.tc02[k].bottom - gap) < 0.5) && res.tc02.scrollWidth === res.tc02.innerWidth;
    // TC-08 motion (allowed): scoped animations at +120 ms after a fresh reveal and +3 s
    await p.ev('scrollTo(0,0)'); await L.sleep(800);
    await p.ev('scrollTo(0,200)'); await L.sleep(120);
    const a120 = await p.ev(`[...document.querySelectorAll('aside.pv-fab')].flatMap(a=>a.getAnimations({subtree:true}).map(x=>x.animationName+':'+x.playState))`);
    await L.sleep(3000);
    const a3 = await p.ev(`[...document.querySelectorAll('aside.pv-fab')].flatMap(a=>a.getAnimations({subtree:true}).map(x=>x.animationName+':'+x.playState))`);
    res.tc08 = { motionAllowed: { at120ms: a120, at3s: a3 }, pass: a3.length === 0 };
    // TC-03 page end
    await p.ev('scrollTo(0,document.documentElement.scrollHeight)'); await L.sleep(800);
    res.tc03 = await p.ev(`(()=>{const A=${ASIDES};const lr=[A.wa,A.ai].map(a=>a.querySelector('.pv-fab-launcher').getBoundingClientRect());const ft=document.querySelector('footer');const els=[...ft.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,a,button,span,small')].filter(e=>e.getBoundingClientRect().height>0&&e.innerText.trim());
      const covered=els.filter(e=>{const r=e.getBoundingClientRect();return lr.some(l=>Math.min(l.right,r.right)-Math.max(l.left,r.left)>1&&Math.min(l.bottom,r.bottom)-Math.max(l.top,r.top)>1)}).map(e=>e.innerText.trim().slice(0,40));
      const lastBottom=Math.max(...els.map(e=>e.getBoundingClientRect().bottom));const top=Math.min(...lr.map(l=>l.top));
      const tw=document.createTreeWalker(ft,NodeFilter.SHOW_TEXT);const runs=[];while(tw.nextNode()){const n=tw.currentNode;if(!n.textContent.trim())continue;const rg=document.createRange();rg.selectNodeContents(n);for(const r of rg.getClientRects())runs.push({t:n.textContent.trim().slice(0,40),r})}const textCovered=runs.filter(x=>lr.some(l=>Math.min(l.right,x.r.right)-Math.max(l.left,x.r.left)>1&&Math.min(l.bottom,x.r.bottom)-Math.max(l.top,x.r.top)>1)).map(x=>x.t);const must=['Privacy and analytics choices','Terms','Refunds','©'].map(t=>{const hit=runs.filter(x=>x.t.includes(t));return {t,present:hit.length>0,visible:hit.some(x=>x.r.top>=0&&x.r.bottom<=innerHeight+1)}});
      return {covered,textCovered,gapToLauncher:Math.round((top-lastBottom)*100)/100,padBottom:getComputedStyle(ft.querySelector('.pv-fab-footer')||ft).paddingBottom,must}})()`);
    res.tc03.pass = res.tc03.covered.length === 0 && res.tc03.textCovered.length === 0 && res.tc03.must.every((m) => m.visible) && res.tc03.gapToLauncher > 15 && res.tc03.padBottom === pad + 'px' && res.tc03.must.every((m) => m.present);
    // TC-09 WhatsApp popover (360/390 required; recorded at every width)
    await p.ev('scrollTo(0,400)'); await L.sleep(600);
    await p.ev(`document.querySelector('.pv-fab--whatsapp .pv-fab-launcher').focus({preventScroll:true})`);
    await L.key(p, 'Enter'); await L.sleep(600);
    res.tc09 = await p.ev(`(()=>{const pop=document.querySelector('#pv-whatsapp-popover');if(!pop)return {open:false};const r=pop.getBoundingClientRect();const ai=document.querySelector('.pv-fab--chat .pv-fab-launcher').getBoundingClientRect();const c=pop.querySelector('.pv-fab-popover-close').getBoundingClientRect();const link=pop.querySelector('a[href*="wa.me"]');
      return {open:true,rect:{l:r.left,r:r.right,t:r.top,b:r.bottom},inViewport:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,hitsAI:Math.min(ai.right,r.right)-Math.max(ai.left,r.left)>1&&Math.min(ai.bottom,r.bottom)-Math.max(ai.top,r.top)>1,close:{w:c.width,h:c.height},focus:document.activeElement.innerText?.trim()||document.activeElement.getAttribute('aria-label'),link:link&&{href:link.getAttribute('href').slice(0,40),target:link.target,rel:link.rel}}})()`);
    await L.key(p, 'Escape'); await L.sleep(400);
    res.tc09.afterEsc = await p.ev(`({open:!!document.querySelector('#pv-whatsapp-popover'),focus:document.activeElement.getAttribute('aria-label'),expanded:document.querySelector('.pv-fab--whatsapp .pv-fab-launcher').getAttribute('aria-expanded')})`);
    res.tc09.pass = res.tc09.open && res.tc09.inViewport && !res.tc09.hitsAI && res.tc09.close.w >= 44 && res.tc09.close.h >= 44 && !res.tc09.afterEsc.open && res.tc09.afterEsc.focus === NAMES.wa && res.tc09.afterEsc.expanded === 'false';
    res.exceptions = log.exceptions;
    res.bubbleEverVisible = (await p.ev(L.NUDGE_STATE)).visible;
  } finally { await b.close(); }
  // TC-08 reduced motion
  {
    const { b: b2, p: p2 } = await page(v, { reduced: true });
    try {
      const rest = await p2.ev(`[...document.querySelectorAll('aside.pv-fab')].flatMap(a=>a.getAnimations({subtree:true}).map(x=>x.animationName))`);
      await p2.ev('scrollTo(0,200)'); await L.sleep(30);
      const reveal = await p2.ev(`({anims:[...document.querySelectorAll('aside.pv-fab')].flatMap(a=>a.getAnimations({subtree:true}).map(x=>x.animationName)),opacity:getComputedStyle(document.querySelector('.pv-fab--chat')).opacity,transition:getComputedStyle(document.querySelector('.pv-fab--chat')).transitionDuration})`);
      await L.sleep(1500);
      const later = await p2.ev(`[...document.querySelectorAll('aside.pv-fab')].flatMap(a=>a.getAnimations({subtree:true}).map(x=>x.animationName))`);
      res.tc08.reduced = { rest, reveal, later };
      res.tc08.pass = res.tc08.pass && rest.length === 0 && reveal.anims.length === 0 && later.length === 0 && /^0s(, 0s)*$/.test(reveal.transition);
    } finally { await b2.close(); }
  }
  // TC-07 hover (1024/1440 fine pointer) or touch tap (390/768); 360 not specified
  if (w >= 1024) {
    const { b: b3, p: p3 } = await page(v);
    try {
      await p3.ev('scrollTo(0,200)'); await L.sleep(800);
      res.tc07 = [];
      for (const sel of ['.pv-fab--whatsapp .pv-fab-launcher', '.pv-fab--chat .pv-fab-launcher']) {
        const c = await p3.ev(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return {x:r.x+26,y:r.y+26}})()`);
        await p3.cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c.x, y: c.y });
        await L.sleep(50);
        const at50 = await p3.ev(`(()=>{const l=document.querySelector('${sel}').querySelector('.pv-fab-label');return {w:l.getBoundingClientRect().width,op:getComputedStyle(l).opacity}})()`);
        await L.sleep(450);
        const at500 = await p3.ev(`(()=>{const btn=document.querySelector('${sel}');const l=btn.querySelector('.pv-fab-label');const cs=getComputedStyle(l);let bg=cs.backgroundColor,e=l;while((bg==='rgba(0, 0, 0, 0)'||bg==='transparent')&&e.parentElement){e=e.parentElement;bg=getComputedStyle(e).backgroundColor}const strong=l.querySelector('strong');return {w:Math.round(l.getBoundingClientRect().width*10)/10,op:cs.opacity,h:btn.getBoundingClientRect().height,fg:cs.color,bg,strongFg:strong&&getComputedStyle(strong).color}})()`);
        at500.contrast = Math.round(contrast(at500.fg, at500.bg) * 100) / 100;
        if (at500.strongFg) at500.strongContrast = Math.round(contrast(at500.strongFg, at500.bg) * 100) / 100;
        res.tc07.push({ sel, at50, at500 });
        await p3.cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5 }); await L.sleep(400);
      }
      res.tc07.pass = res.tc07.every((h) => h.at500.w > 0 && h.at500.h === 52 && h.at500.contrast >= 4.5 && (!h.at500.strongContrast || h.at500.strongContrast >= 4.5));
    } finally { await b3.close(); }
  } else if (w === 390 || w === 768) {
    res.tc07 = [];
    for (const sel of ['.pv-fab--whatsapp .pv-fab-launcher', '.pv-fab--chat .pv-fab-launcher']) {
      const { b: b4, p: p4 } = await page(v, { touch: true });
      try {
        await p4.ev('scrollTo(0,200)'); await L.sleep(800);
        const c = await p4.ev(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return {x:r.x+26,y:r.y+26}})()`);
        await p4.cmd('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c.x, y: c.y }] });
        const during = await p4.ev(`document.querySelector('${sel}').querySelector('.pv-fab-label')?.getBoundingClientRect().width ?? 0`);
        await p4.cmd('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await L.sleep(800);
        const after = await p4.ev(`({popover:!!document.querySelector('#pv-whatsapp-popover'),dialog:!!document.querySelector('[role=dialog]'),label:document.querySelector('${sel}').querySelector('.pv-fab-label')?.getBoundingClientRect().width ?? 0,hover:document.querySelector('${sel}').matches(':hover')})`);
        res.tc07.push({ sel, labelDuringTouch: during, after });
      } finally { await b4.close(); }
    }
    res.tc07.pass = res.tc07[0].after.popover && res.tc07[1].after.dialog && res.tc07.every((t) => t.labelDuringTouch === 0 && t.after.label === 0);
  } else res.tc07 = { pass: 'n/a at 360 (not specified by DEF08-TC-07)' };
  return res;
}

async function supersededRun(v) {
  // Fresh state (no seed): bubble visible -> record DEF08-TC-05 and TC-08 values as "superseded while visible".
  const { b, p } = await page(v, { seed: false });
  try {
    await p.ev('scrollTo(0,800)');
    const n = await L.waitNudge(p, 12000);
    const t5 = await p.ev(`[...document.querySelectorAll('aside.pv-fab')].map(a=>({aside:a.getAttribute('aria-label'),focusables:[...a.querySelectorAll('a[href],button')].filter(x=>x.tabIndex>=0&&x.getBoundingClientRect().width>0).length}))`);
    await L.sleep(3000);
    const t8 = await p.ev(`[...document.querySelectorAll('aside.pv-fab')].flatMap(a=>a.getAnimations({subtree:true}).map(x=>x.animationName+':'+x.playState))`);
    await L.sleep(3000);
    const t8b = await p.ev(`[...document.querySelectorAll('aside.pv-fab')].flatMap(a=>a.getAnimations({subtree:true}).map(x=>x.animationName+':'+x.playState))`);
    return { viewport: v.join('x'), bubbleVisible: !!n, tc05Focusables: t5, tc08AnimsAt3sAfterBubble: t8, tc08AnimsAt6sAfterBubble: t8b };
  } finally { await b.close(); }
}

(async () => {
  const results = [];
  for (const v of WIDTHS) {
    const r = await widthRun(v); results.push(r);
    const tcs = ['tc01', 'tc02', 'tc03', 'tc04', 'tc05', 'tc06', 'tc07', 'tc08', 'tc09'];
    console.log(r.viewport, tcs.map((t) => `${t}=${r[t]?.pass}`).join(' '), 'bubbleVisible=', r.bubbleEverVisible, 'exc=', r.exceptions.length);
  }
  const sup = [];
  for (const v of [[390, 844], [1440, 900]]) { const s = await supersededRun(v); sup.push(s); console.log('SUPERSEDED', JSON.stringify(s)); }
  L.write('tc28-results.json', { origin: L.ORIGIN, date: new Date().toISOString(), note: 'DEF08 checks re-implemented from docs/homepage-redesign/task.md; original scripts not preserved', results, supersededWhileVisible: sup });
})().catch((e) => { console.error(e); process.exitCode = 1; });
