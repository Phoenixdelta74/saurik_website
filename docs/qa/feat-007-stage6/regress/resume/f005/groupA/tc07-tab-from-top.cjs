// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-07 step 1 supplement: what is focused after load, and Tab count to the pause control when the sequential
// focus starting point is the very top of the document (first focusable element in DOM order focused, then Tab).
// Usage: node docs/qa/feat-005-stage6/groupA/tc07-tab-from-top.cjs
const L = require('./lib.cjs');
(async () => {
  const out = []; let port = 9658;
  for (const [w, h] of [[360, 640], [1440, 900]]) {
    const b = await L.launch(port++);
    try {
      const c = await L.connect(b.port); await L.reset(c, { w, h }); await L.nav(c, L.URL, 1500);
      const afterLoad = await c.ev(`(()=>{const e=document.activeElement;return e.tagName+'#'+e.id+'.'+(typeof e.className==='string'?e.className.slice(0,40):'')})()`);
      const first = await c.ev(`(()=>{const e=[...document.querySelectorAll('a[href],button,[tabindex]:not([tabindex="-1"])')].find(x=>x.tabIndex>=0);e.focus();return (e.getAttribute('aria-label')||e.textContent).trim().slice(0,40)})()`);
      const seq = [first]; let presses = null;
      for (let i = 1; i <= 80; i++) {
        await c.cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
        await c.cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
        const a = await c.ev(`(()=>{const e=document.activeElement;return {l:(e.getAttribute('aria-label')||e.textContent||e.tagName).trim().slice(0,40),t:e.classList.contains('living-bg-toggle')}})()`);
        seq.push(a.l); if (a.t) { presses = i; break; }
      }
      out.push({ width: w, browser: b.version, focusedAfterLoad: afterLoad, startFrom: first, tabPressesFromFirstFocusable: presses, seq });
      console.log(w, afterLoad, 'presses', presses, seq.join(' > '));
    } finally { await b.close(); }
  }
  L.write('tc07-tab-from-top.json', out);
})().catch((e) => { console.error(e); process.exitCode = 1; });
