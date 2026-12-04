// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-13 (AC-13) automated part: polite status, single live-region insertion, no focus theft, tab order.
// Widths 1440x900 and 390x844, fresh profile per run. Screen-reader (NVDA/TalkBack) part is manual and not run here.
// Also records an observation: where focus lands after a keyboard-selected suggestion opens the chat dialog.
const L = require('./lib.cjs');

const OBS = `(()=>{window.__live=[];const t0=performance.now();const mo=new MutationObserver(ms=>{for(const m of ms){const el=m.target.nodeType===1?m.target:m.target.parentElement;const msg=el&&el.closest&&el.closest('.pv-nudge__message');if(msg)window.__live.push({t:Math.round(performance.now()),type:m.type,text:msg.textContent})}});mo.observe(document.body,{subtree:true,childList:true,characterData:true});return true})()`;

async function liveRun(v) {
  const b = await L.launch(); const p = await L.attach(b.port);
  try {
    const log = await L.setup(p, v);
    await L.nav(p, L.ORIGIN + '/');
    await p.ev(OBS);
    await L.sleep(1500);
    await p.ev('scrollTo(0,800)');
    await L.sleep(300);
    const focusedBefore = await p.ev(`(()=>{const a=document.querySelector('section.hero .actions a, .actions a');a.focus({preventScroll:true});return {text:a.innerText.trim(),scrollY}})()`);
    const shown = await L.waitNudge(p, 12000);
    const tShown = Date.now();
    const sem = await p.ev(`(()=>{const n=document.querySelector('.pv-nudge');const all=[n,...n.querySelectorAll('*')];
      return {statusEl:(()=>{const s=n.querySelector('[role=status],[aria-live]');return s&&{tag:s.tagName,role:s.getAttribute('role'),ariaLive:s.getAttribute('aria-live'),text:s.textContent}})(),
      forbidden:all.filter(e=>['alert','dialog','alertdialog'].includes(e.getAttribute('role'))||e.hasAttribute('aria-modal')||e.tagName==='DIALOG').map(e=>e.outerHTML.slice(0,80)),
      controls:[...n.querySelectorAll('button')].map(x=>({name:x.getAttribute('aria-label')||x.innerText,r:x.getBoundingClientRect().toJSON()})),
      dialogOpen:!!document.querySelector('[role=dialog]'),active:document.activeElement.innerText?.trim(),scrollY}})()`);
    const { root } = await p.cmd('DOM.getDocument', { depth: 0 });
    const { nodeId } = await p.cmd('DOM.querySelector', { nodeId: root.nodeId, selector: '.pv-nudge' });
    const ax = (await p.cmd('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false })).nodes
      .map((n) => ({ role: n.role?.value, name: n.name?.value, live: (n.properties || []).filter((x) => /live|modal|busy|atomic/.test(x.name)).map((x) => `${x.name}=${x.value.value}`).join(' ') }));
    // full subtree via querying each child node
    const axSub = [];
    for (const sel of ['.pv-nudge__message', '.pv-nudge__close', '.pv-nudge__suggestions', '.pv-nudge__suggestions li:nth-child(1) button', '.pv-nudge__suggestions li:nth-child(2) button', '.pv-nudge__suggestions li:nth-child(3) button']) {
      const q = await p.cmd('DOM.querySelector', { nodeId: root.nodeId, selector: sel });
      if (!q.nodeId) { axSub.push({ sel, missing: true }); continue; }
      const n = (await p.cmd('Accessibility.getPartialAXTree', { nodeId: q.nodeId, fetchRelatives: false })).nodes[0];
      axSub.push({ sel, role: n.role?.value, name: n.name?.value, props: (n.properties || []).map((x) => `${x.name}=${JSON.stringify(x.value.value)}`).join(' ') });
    }
    // observe 20 s from appearance
    const focusSamples = [];
    while (Date.now() - tShown < 20000) { focusSamples.push(await p.ev(`document.activeElement.innerText?.trim()`)); await L.sleep(1000); }
    const live = await p.ev('window.__live');
    const insertions = live.filter((m, i) => m.text && (i === 0 || !live[i - 1].text));
    return { viewport: `${v.w}x${v.h}`, browser: b.version, focusedBefore, shownAfterScrollMs: shown?.waitedMs, sem, ax, axSub, liveMutations: live, contentInsertions: insertions.length, focusSamples, focusUnchanged: focusSamples.every((f) => f === focusedBefore.text) && sem.active === focusedBefore.text, exceptions: log.exceptions };
  } finally { await b.close(); }
}

async function tabRun(v) {
  const b = await L.launch(); const p = await L.attach(b.port);
  try {
    const log = await L.setup(p, v);
    await L.nav(p, L.ORIGIN + '/');
    await L.sleep(1500); await p.ev('scrollTo(0,800)');
    const shown = await L.waitNudge(p, 12000);
    const visual = await p.ev(`[...document.querySelectorAll('.pv-nudge button')].map(x=>({name:x.getAttribute('aria-label')||x.innerText,y:Math.round(x.getBoundingClientRect().top),x:Math.round(x.getBoundingClientRect().left)}))`);
    const visualOrder = [...visual].sort((a, c) => (Math.abs(a.y - c.y) > 4 ? a.y - c.y : a.x - c.x)).map((x) => x.name);
    await p.ev(`document.querySelector('.pv-fab--chat .pv-fab-launcher').focus({preventScroll:true})`);
    const order = [await p.ev(`document.activeElement.getAttribute('aria-label')`)];
    for (let i = 0; i < 6; i++) {
      await L.key(p, 'Tab');
      order.push(await p.ev(`(()=>{const a=document.activeElement;const inAside=a.closest('aside')?.getAttribute('aria-label');return (a.getAttribute('aria-label')||a.innerText||a.tagName).trim().slice(0,60)+(inAside?'':' [outside aside: '+(a.closest('header,main,footer')?.tagName||'?')+']')})()`));
    }
    const stillVisible = (await p.ev(L.NUDGE_STATE)).visible;
    // Observation: keyboard selection of suggestion 1, then where focus lands
    await p.ev(`document.querySelector('.pv-fab--chat .pv-fab-launcher').focus({preventScroll:true})`);
    await L.key(p, 'Tab'); await L.key(p, 'Tab');
    const onS1 = await p.ev('document.activeElement.innerText');
    await L.key(p, 'Enter');
    const after = [];
    for (const ms of [200, 800, 2000, 4000]) { await L.sleep(ms - (after.length ? [200, 800, 2000, 4000][after.length - 1] : 0)); after.push({ ms, active: await p.ev(`(()=>{const a=document.activeElement;return a.tagName+(a.id?'#'+a.id:'')+' '+(a.getAttribute('aria-label')||'')+' inDialog='+!!a.closest('[role=dialog]')})()`) }); }
    return { viewport: `${v.w}x${v.h}`, browser: b.version, shown: !!shown, visual, visualOrder, tabOrder: order, bubbleStillVisibleAfterTabs: stillVisible, keyboardSelectFrom: onS1, focusAfterKeyboardSelect: after, exceptions: log.exceptions };
  } finally { await b.close(); }
}

(async () => {
  const out = { origin: L.ORIGIN, date: new Date().toISOString(), live: [], tab: [] };
  for (const v of [{ w: 1440, h: 900, dpr: 1, mobile: false }, { w: 390, h: 844, dpr: 2, mobile: true }]) {
    const r = await liveRun(v); out.live.push(r);
    console.log('LIVE', r.viewport, JSON.stringify({ status: r.sem.statusEl, forbidden: r.sem.forbidden, insertions: r.contentInsertions, mutations: r.liveMutations.length, focusUnchanged: r.focusUnchanged, focused: r.focusedBefore.text, dialog: r.sem.dialogOpen, axSub: r.axSub, exc: r.exceptions }));
    const t = await tabRun(v); out.tab.push(t);
    console.log('TAB', t.viewport, JSON.stringify({ visualOrder: t.visualOrder, tabOrder: t.tabOrder, still: t.bubbleStillVisibleAfterTabs, focusAfter: t.focusAfterKeyboardSelect, exc: t.exceptions }));
  }
  L.write('tc13-results.json', out);
})().catch((e) => { console.error(e); process.exitCode = 1; });
