// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-16 (AC-16, FR-11): auto-hide after 20 s +/- 1 s; hover (mouse, 1440) or focus (keyboard, 390) inside the bubble from +5 s to +30 s
// keeps it visible, and the 20 s timer restarts in full when the pointer/focus leaves (QA-Q9). All times are page-side performance.now().
const L = require('./lib.cjs');
const FOCUSLOG = `(() => { window.__qaFocus = []; document.addEventListener('focusin', (e) => { window.__qaFocus.push({ t: Math.round(performance.now()), inside: !!e.target.closest('.pv-nudge'), el: e.target.className || e.target.tagName }); }, true); })();`;
const RUNS = [
  { name: 'a-no-interaction', w: 1440, h: 900 },
  { name: 'a-no-interaction', w: 390, h: 844 },
  { name: 'b-hover', w: 1440, h: 900 },
  { name: 'c-focus', w: 390, h: 844 },
];
(async () => {
  const out = { tc: 'TC-16', url: L.URL, runs: [] };
  for (const run of RUNS) {
    const { w, h } = run; const mobile = w < 768; const b = await L.launch(); const c = await L.attach(b.port); out.browser = b.version;
    try {
      const env = await L.setup(c, { w, h, dpr: mobile ? 2 : 1, mobile, extraScripts: [FOCUSLOG] });
      await c.cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: Math.round(h / 2) });
      const appear = await L.bubble(c, w);
      const r = { width: `${w}x${h}`, case: run.name, env, appearT: appear.t };
      if (run.name.startsWith('b')) {
        const pos = await c.ev(`(()=>{const e=document.querySelector('.pv-nudge__message');const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);
        r.enter = await L.atPageTime(c, appear.t + 5000, '0');
        await c.cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pos[0], y: pos[1] });
        r.hoverConfirmed = await c.ev(`document.querySelector('.pv-nudge').matches(':hover')`);
        r.at30 = await L.atPageTime(c, appear.t + 30000, `document.querySelector('.pv-nudge').dataset.state`);
        await c.cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: Math.round(h / 2) });
        r.leave = await c.ev(`({t:Math.round(performance.now()),hover:document.querySelector('.pv-nudge').matches(':hover')})`);
      } else if (run.name.startsWith('c')) {
        await L.atPageTime(c, appear.t + 5000, `document.querySelector('.pv-fab--chat .pv-fab-launcher').focus({preventScroll:true})`);
        await L.key(c, 'Tab');
        r.focusInside = await c.ev(`({t:Math.round(performance.now()),inside:!!document.activeElement.closest('.pv-nudge'),ae:document.activeElement.getAttribute('aria-label')})`);
        r.at30 = await L.atPageTime(c, appear.t + 30000, `document.querySelector('.pv-nudge').dataset.state`);
        await c.cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 });
        await c.cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 });
        const fl = await c.ev('window.__qaFocus');
        const out1 = fl.filter((f) => !f.inside).pop();
        r.leave = { t: out1 && out1.t, el: out1 && out1.el, insideAfter: await c.ev(`!!document.activeElement.closest('.pv-nudge')`) };
      }
      const ok = await L.waitFor(c, `document.querySelector('.pv-nudge').dataset.state!=='visible'`, 60000, 200);
      const log = await c.ev('window.__qa.log');
      const hide = log.find((e) => e.t > appear.t && e.state !== 'visible');
      r.hideT = hide && hide.t; r.hideState = hide && hide.state; r.hideScrollY = hide && hide.scrollY;
      r.visibleForMs = r.hideT - appear.t;
      r.store = await c.ev(`localStorage.getItem('assistant-nudge')`);
      r.log = log;
      const outcome = r.store && JSON.parse(r.store).outcome;
      if (run.name.startsWith('a')) r.checks = { hidden: ok, at20s: Math.abs(r.visibleForMs - 20000) <= 1000 };
      else { r.hideAfterLeaveMs = r.hideT - r.leave.t; r.checks = { hidden: ok, interactionApplied: run.name.startsWith('b') ? r.hoverConfirmed && !r.leave.hover : r.focusInside.inside && !r.leave.insideAfter, visibleAt30s: r.at30.v === 'visible', restart20s: Math.abs(r.hideAfterLeaveMs - 20000) <= 1000 }; }
      r.checks.outcomeShown = outcome === 'shown';
      r.pass = Object.values(r.checks).every(Boolean);
      console.log(r.width, run.name, r.pass ? 'PASS' : 'FAIL', JSON.stringify(r.checks), { visibleForMs: r.visibleForMs, hideAfterLeaveMs: r.hideAfterLeaveMs, at30: r.at30 && r.at30.t - appear.t });
      out.runs.push(r);
    } finally { await b.close(); }
  }
  out.pass = out.runs.every((r) => r.pass);
  L.writeJson('tc16-results.json', out); console.log('PASS', out.pass);
})().catch((e) => { console.error(e); process.exitCode = 1; });
