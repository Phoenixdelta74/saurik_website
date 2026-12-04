// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-20 (AC-20, FR-06, FR-11): (a) WhatsApp popover open 5-12 s; (b) tab hidden 5.5-15 s (headed Chrome, second tab via
// Target.activateTarget, P-08); (c) client-side navigation to /software at 2 s, 30 s there with scrolling; (d) popover opened over a visible bubble.
// Page-side 100 ms sampler (50 ms for a and d). Scroll depth 400 px at 390 wide so the hero-clear condition can hold (TC-10 deferral).
const L = require('./lib.cjs');
const ONLY = process.env.TC20_ONLY; // e.g. "b"
(async () => {
  const out = { tc: 'TC-20', url: L.URL, runs: [] };
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const cs of ['a', 'b', 'c', 'd']) {
    if (ONLY && !ONLY.includes(cs)) continue;
    const mobile = w < 768; const headed = cs === 'b';
    const b = await L.launch({ headed }); const c = await L.attach(b.port); out.browser = b.version;
    const sy = mobile ? 400 : 200;
    try {
      const env = await L.setup(c, { w, h, dpr: mobile ? 2 : 1, mobile });
      await L.navigate(c);
      await c.ev(`__qaStartSampling(${cs === 'c' || cs === 'b' ? 100 : 50})`);
      const r = { width: `${w}x${h}`, case: cs, headed, env };
      if (cs === 'a') {
        r.scroll = await L.atPageTime(c, 2000, `scrollTo({top:${sy},behavior:'instant'})`);
        await L.atPageTime(c, 5000, '0'); await L.click(c, '.pv-fab--whatsapp .pv-fab-launcher');
        r.opened = await c.ev(L.STATE);
        await L.atPageTime(c, 12000, '0'); await L.click(c, '.pv-fab-popover-close');
        r.closed = await c.ev(L.STATE);
        await L.waitFor(c, L.VISIBLE, 4000);
      } else if (cs === 'b') {
        const ver = await (await fetch(`http://127.0.0.1:${b.port}/json/version`)).json();
        const bc = await L.attach(b.port, ver.webSocketDebuggerUrl);
        const pages = await (await fetch(`http://127.0.0.1:${b.port}/json/list`)).json();
        const previewId = pages.find((p) => p.type === 'page' && p.url.includes('/')).id;
        r.scroll = await L.atPageTime(c, 2000, `scrollTo({top:${sy},behavior:'instant'})`);
        await L.atPageTime(c, 5500, '0');
        const { targetId } = await bc.cmd('Target.createTarget', { url: 'about:blank' });
        await bc.cmd('Target.activateTarget', { targetId });
        await L.sleep(500);
        r.hiddenCheck = await c.ev(`({t:Math.round(performance.now()),vis:document.visibilityState,st:document.querySelector('.pv-nudge').dataset.state})`);
        await L.atPageTime(c, 15000, '0');
        await bc.cmd('Target.activateTarget', { targetId: previewId });
        await L.sleep(300);
        r.shownCheck = await c.ev(`({t:Math.round(performance.now()),vis:document.visibilityState})`);
        await L.waitFor(c, L.VISIBLE, 4000);
        bc.ws.close();
      } else if (cs === 'c') {
        await c.ev('window.__qaMarker = 1');
        r.nav = await L.atPageTime(c, 2000, `(()=>{const a=[...document.querySelectorAll('main a[href="/software"]')][0];a.click();return a.textContent.trim()})()`);
        await L.sleep(500);
        r.afterNav = await c.ev(`({path:location.pathname,marker:window.__qaMarker===1,title:document.title})`);
        for (const y of [200, 800, 400, 1500, 300, 600, 200, 1000]) { await c.ev(`scrollTo(0,${y})`); await L.sleep(3700); }
        r.end = await c.ev(`({t:Math.round(performance.now()),path:location.pathname,nudgeNodes:document.querySelectorAll('.pv-nudge').length})`);
      } else {
        r.scroll = await L.atPageTime(c, 1500, `scrollTo({top:${sy},behavior:'instant'})`);
        await L.waitFor(c, L.VISIBLE, 9000); await L.sleep(500);
        await L.click(c, '.pv-fab--whatsapp .pv-fab-launcher'); await L.sleep(600);
        r.after = await c.ev(L.STATE);
      }
      await c.ev('__qaStopSampling()');
      const S = await L.samples(c); const log = await c.ev('window.__qa.log');
      const appear = log.find((e) => e.state === 'visible');
      r.appearT = appear && appear.t; r.bothVisible = S.filter((s) => s.st === 'visible' && s.wa).length; r.nSamples = S.length;
      r.store = await c.ev(`localStorage.getItem('assistant-nudge')`);
      if (cs === 'a') r.checks = { noBubbleWhilePopover: S.filter((s) => s.wa && s.st === 'visible').length === 0 && S.some((s) => s.wa), popoverOpenAt6s: S.some((s) => s.t >= 6000 && s.t <= 6200 && s.wa), appearsWithin1sOfClose: !!appear && appear.t > r.closed.t - 50 && appear.t - r.closed.t <= 1000 };
      if (cs === 'b') {
        const hid = S.filter((s) => s.vis === 'hidden');
        r.hiddenSpan = hid.length ? [hid[0].t, hid[hid.length - 1].t] : null;
        const firstVisAgain = S.find((s) => r.hiddenSpan && s.t > r.hiddenSpan[1] && s.vis === 'visible');
        r.visibleAgainT = firstVisAgain && firstVisAgain.t;
        r.checks = { tabWasHidden: r.hiddenCheck.vis === 'hidden' && !!r.hiddenSpan && r.hiddenSpan[0] < 6000 && r.hiddenSpan[1] > 6000, noBubbleWhileHidden: hid.every((s) => s.st !== 'visible') && (!appear || appear.t > r.hiddenSpan[1]), appearsWithin1sOfVisible: !!appear && appear.t - r.visibleAgainT <= 1000 };
      }
      if (cs === 'c') r.checks = { clientSideNav: r.afterNav.path === '/software' && r.afterNav.marker, noBubbleOnSoftware: S.filter((s) => s.path === '/software' && s.st === 'visible').length === 0, stayed30s: r.end.t - r.nav.t >= 30000 && r.end.path === '/software' };
      if (cs === 'd') r.checks = { appeared: !!appear, hidOnPopover: r.after.wa && r.after.st !== 'visible', outcomeShown: !!r.store && JSON.parse(r.store).outcome === 'shown' };
      r.checks.neverBoth = r.bothVisible === 0;
      r.samples = S;
      r.pass = Object.values(r.checks).every(Boolean);
      console.log(r.width, cs, r.pass ? 'PASS' : 'FAIL', JSON.stringify(r.checks), JSON.stringify({ appearT: r.appearT, closed: r.closed && r.closed.t, hiddenSpan: r.hiddenSpan, visibleAgainT: r.visibleAgainT, afterNav: r.afterNav, nudgeNodes: r.end && r.end.nudgeNodes, store: r.store }));
      out.runs.push(r);
    } finally { await b.close(); }
  }
  out.pass = out.runs.every((r) => r.pass);
  L.writeJson(ONLY ? `tc20-${ONLY}-results.json` : 'tc20-results.json', out); console.log('PASS', out.pass);
})().catch((e) => { console.error(e); process.exitCode = 1; });
