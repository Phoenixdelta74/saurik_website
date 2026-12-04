// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// Control for TC-18 step 4: a new tab created the same way, with NO stored record, is visible and does show the bubble,
// so the "no bubble in a new tab" results in tc18 are not caused by a hidden/background tab.
const L = require('./lib.cjs');
(async () => {
  const b = await L.launch(); const p = await L.attach(b.port);
  try {
    await L.setup(p, { w: 1440, h: 900 });
    await L.nav(p, L.ORIGIN + '/');
    const { targetId } = await p.cmd('Target.createTarget', { url: 'about:blank' });
    const p2 = await L.attach(b.port, targetId);
    await p2.cmd('Page.enable'); await p2.cmd('Runtime.enable');
    await p2.cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await L.nav(p2, L.ORIGIN + '/');
    const vis = await p2.ev('document.visibilityState');
    await L.sleep(1500); await p2.ev('scrollTo(0,800)');
    const n = await L.waitNudge(p2, 8500);
    const r = { newTabVisibility: vis, bubbleInNewTabWithoutRecord: !!n, record: await p2.ev(`localStorage.getItem('assistant-nudge')`), browser: b.version };
    console.log(JSON.stringify(r)); L.write('tc18-newtab-control.json', r);
  } finally { await b.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
