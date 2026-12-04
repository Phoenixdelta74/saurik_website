// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-11 (AC-11): no bubble while at scrollY = 0 for 20 s; launcher opacity 0; then scroll 200 px -> bubble within 1 s
// (or, where 200 px does not clear the hero at that width, continue in 100 px steps per the TC-10 deferral rule).
const L = require('./lib.cjs');
(async () => {
  const out = { tc: 'TC-11', url: L.URL, runs: [] };
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const mobile = w < 768; const b = await L.launch(); const c = await L.attach(b.port); out.browser = b.version;
    try {
      const env = await L.setup(c, { w, h, dpr: mobile ? 2 : 1, mobile });
      await L.navigate(c);
      await c.ev('__qaStartSampling(100)');
      await L.atPageTime(c, 19000, '0'); await L.shot(c, `tc11-${w}x${h}-19s.png`);
      const scroll = await L.atPageTime(c, 20000, 'scrollTo(0,200)');
      const extra = [];
      let ok = await L.waitFor(c, L.VISIBLE, 1300);
      for (let y = 300; !ok && y <= 1500; y += 100) { extra.push(await c.ev(`(scrollTo(0,${y}),{t:Math.round(performance.now()),y:${y}})`)); ok = await L.waitFor(c, L.VISIBLE, 1200); }
      await L.sleep(800); await L.shot(c, `tc11-${w}x${h}-after-scroll.png`);
      await c.ev('__qaStopSampling()');
      const S = await L.samples(c); const log = await c.ev('window.__qa.log');
      const atTop = S.filter((s) => s.t < scroll.t);
      const appear = log.find((e) => e.state === 'visible');
      const lastScroll = extra.length ? extra[extra.length - 1].t : scroll.t;
      const r = { width: `${w}x${h}`, env, samplesAtTop: atTop.length, maxScrollYAtTop: Math.max(...atTop.map((s) => s.sy)), visibleAtTop: atTop.filter((s) => s.st === 'visible').length,
        launcherOpacityAtTop: [...new Set(atTop.filter((s) => s.lo !== null).map((s) => s.lo))], revealedAtTop: [...new Set(atTop.map((s) => s.rev))], scroll, extraScrolls: extra,
        appearT: appear && appear.t, appearScrollY: appear && appear.scrollY, lagFromQualifyingScrollMs: appear && appear.t - lastScroll, log };
      r.checks = { noBubbleAtTop: r.visibleAtTop === 0 && r.maxScrollYAtTop === 0, launcherOpacity0: JSON.stringify(r.launcherOpacityAtTop) === '["0"]', appearsWithin1s: !!appear && r.lagFromQualifyingScrollMs <= 1000 };
      r.pass = Object.values(r.checks).every(Boolean);
      console.log(r.width, r.checks, { lag: r.lagFromQualifyingScrollMs, extra: extra.length, appearSy: r.appearScrollY });
      out.runs.push(r);
    } finally { await b.close(); }
  }
  out.pass = out.runs.every((r) => r.pass);
  L.writeJson('tc11-results.json', out); console.log('PASS', out.pass);
})().catch((e) => { console.error(e); process.exitCode = 1; });
