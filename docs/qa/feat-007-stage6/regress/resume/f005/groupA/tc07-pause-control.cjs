// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-07: "Pause background animation" control at all five widths, keyboard-driven.
// Tab from the top to the control; read rect, aria-pressed and the accessible name (AX tree); Enter pauses; reload
// keeps it paused; Space resumes; reload keeps it running; geometry vs hero actions, hero cards and both floating
// launchers at scrollY 0, 200 and page end. Focus screenshots at 360 and 1440.
// Usage: node docs/qa/feat-005-stage6/groupA/tc07-pause-control.cjs
const L = require('./lib.cjs');

const key = async (c, k) => {
  const map = { Tab: { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }, Enter: { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' }, Space: { key: ' ', code: 'Space', windowsVirtualKeyCode: 32, text: ' ' } }[k];
  await c.cmd('Input.dispatchKeyEvent', { type: 'keyDown', ...map });
  const { text, ...up } = map; await c.cmd('Input.dispatchKeyEvent', { type: 'keyUp', ...up });
};
const STATE = `(()=>{const t=document.querySelector('.living-bg-toggle');const l=document.querySelector('.living-bg');return {pressed:t.getAttribute('aria-pressed'),text:t.textContent.trim(),dataState:l.dataset.state,play:l.getAnimations({subtree:true}).map(a=>a.playState),stored:localStorage.getItem('living-background'),focused:document.activeElement===t}})()`;
const GEO = `(()=>{const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return {x:r.x,y:r.y,w:r.width,h:r.height,opacity:cs.opacity,visibility:cs.visibility,display:cs.display}};
  const t=R(document.querySelector('.living-bg-toggle'));
  const others={actionHw:R(document.querySelector('.hero .action.hardware')),actionSw:R(document.querySelector('.hero .action.software')),cardHw:R(document.querySelector('.division-card--hardware')),cardSw:R(document.querySelector('.division-card--software')),
    waLauncher:R(document.querySelector('.pv-fab--whatsapp .pv-fab-launcher')),chatLauncher:R(document.querySelector('.pv-fab--chat .pv-fab-launcher')),nudge:R(document.querySelector('.pv-nudge'))};
  const ov=(a,b)=>a&&b&&b.w>0&&b.h>0?Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*0+Math.min(Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)),Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y))):0;
  const inter={};for(const [k,v] of Object.entries(others)){if(k==='nudge')continue;inter[k]=ov(t,v)}
  return {scrollY:Math.round(scrollY),docH:document.documentElement.scrollHeight,toggle:t,others,intersectPx:inter,intersects:Object.values(inter).some(v=>v>1)}})()`;

async function tabTo(c, max = 60) {
  await c.ev(`(()=>{document.activeElement&&document.activeElement.blur();scrollTo({top:0,behavior:'instant'});})()`);
  const seq = [];
  for (let i = 1; i <= max; i++) {
    await key(c, 'Tab');
    const a = await c.ev(`(()=>{const e=document.activeElement;return {cls:(typeof e.className==='string'?e.className:e.tagName),label:(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,40),isToggle:e.classList.contains('living-bg-toggle')}})()`);
    seq.push(a.label || a.cls);
    if (a.isToggle) return { presses: i, seq };
  }
  return { presses: null, seq };
}

(async () => {
  const results = []; let port = 9651;
  for (const [w, h] of L.WIDTHS) {
    const b = await L.launch(port++);
    try {
      const c = await L.connect(b.port); const reset = await L.reset(c, { w, h }); await L.nav(c, L.URL, 1500);
      const log = [];
      const t1 = await tabTo(c);
      await L.sleep(200);
      const focus = await c.ev(`(()=>{const t=document.querySelector('.living-bg-toggle');const cs=getComputedStyle(t);const r=t.getBoundingClientRect();return {focusVisible:t.matches(':focus-visible'),outline:cs.outlineStyle+' '+cs.outlineWidth+' '+cs.outlineColor+' offset '+cs.outlineOffset,rect:{x:r.x,y:r.y,w:r.width,h:r.height},scrollY}})()`);
      if (w === 360 || w === 1440) await L.shot(c, `tc07-${w}-focus.png`);
      // accessible name from the AX tree
      const doc = await c.cmd('DOM.getDocument', { depth: 0 });
      const q = await c.cmd('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '.living-bg-toggle' });
      const ax = await c.cmd('Accessibility.getPartialAXTree', { nodeId: q.nodeId, fetchRelatives: false });
      const axn = ax.nodes[0]; const axName = axn.name?.value; const axRole = axn.role?.value; const axPressed = (axn.properties || []).find((p) => p.name === 'pressed')?.value?.value;
      log.push({ step: '1-2 focused', presses: t1.presses, ...(await c.ev(STATE)) });
      await key(c, 'Enter'); await L.sleep(300);
      const s3 = await c.ev(STATE); log.push({ step: '3 Enter', ...s3 });
      await L.nav(c, L.URL, 1500);
      const s4 = await c.ev(STATE); log.push({ step: '4 reload', ...s4 });
      const t2 = await tabTo(c);
      await key(c, 'Space'); await L.sleep(300);
      const s5 = await c.ev(STATE); log.push({ step: '5 Space', presses: t2.presses, ...s5 });
      await L.nav(c, L.URL, 1500);
      const s5r = await c.ev(STATE); log.push({ step: '5 reload', ...s5r });
      // geometry: launchers hidden (0), revealed (200), page end
      const geo = [];
      for (const y of [0, 200, 'end']) {
        await c.ev(`scrollTo({top:${y === 'end' ? 'document.documentElement.scrollHeight' : y},behavior:'instant'})`); await L.sleep(700);
        geo.push({ at: y, ...(await c.ev(GEO)) });
      }
      const allPaused = (s) => s.play.length === 3 && s.play.every((p) => p === 'paused');
      const allRunning = (s) => s.play.length === 3 && s.play.every((p) => p === 'running');
      const checks = {
        reachedByTab: !!t1.presses, focusVisible: focus.focusVisible && !focus.outline.startsWith('none'),
        size44: focus.rect.w >= 44 && focus.rect.h >= 44, name: /Pause background animation/.test(axName || ''), role: axRole === 'button',
        startFalse: log[0].pressed === 'false' && allRunning(log[0]),
        enterPauses: s3.pressed === 'true' && allPaused(s3) && s3.stored === 'paused', reloadPaused: s4.pressed === 'true' && allPaused(s4),
        spaceResumes: s5.pressed === 'false' && allRunning(s5), reloadRunning: s5r.pressed === 'false' && allRunning(s5r) && s5r.stored === null,
        noIntersections: geo.every((g) => !g.intersects),
      };
      const r = { width: w, height: h, browser: b.version, reset, tabSequence: t1.seq, tabPresses: t1.presses, focus, ax: { name: axName, role: axRole, pressed: axPressed }, log, geo, checks, pass: Object.values(checks).every(Boolean) };
      results.push(r);
      console.log(w, JSON.stringify(checks), 'tabs', t1.presses, 'rect', JSON.stringify(focus.rect), 'name', axName, 'stored after Enter', s3.stored, 'ax pressed', axPressed);
    } finally { await b.close(); }
  }
  L.write('tc07-results.json', { origin: L.ORIGIN, date: new Date().toISOString(), results });
})().catch((e) => { console.error(e); process.exitCode = 1; });
