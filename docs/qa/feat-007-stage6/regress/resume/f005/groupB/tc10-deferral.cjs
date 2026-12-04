// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-10 / QA-Q4 diagnostic: at 360x640 and 390x844, after the 6 s delay, scroll in 5 px instant steps and record
// (1) the first scrollY at which the real bubble rect would clear the hero actions/cards and (2) the scrollY at which the bubble appears.
const L = require('./lib.cjs');
(async () => {
  const out = { tc: 'TC-10 deferral band', runs: [] };
  for (const [w, h] of [[360, 640], [390, 844]]) {
    const b = await L.launch(); const c = await L.attach(b.port); out.browser = b.version;
    try {
      await L.setup(c, { w, h, dpr: 2, mobile: true });
      await L.navigate(c);
      await L.atPageTime(c, 1500, `scrollTo({top:200,behavior:'instant'})`);
      await L.atPageTime(c, 6500, '0');
      const steps = [];
      for (let y = 200; y <= 700; y += 5) {
        const s = await c.ev(`(scrollTo({top:${y},behavior:'instant'}), new Promise(r=>setTimeout(()=>{const s=__qaSample();r({y:${y},t:s.t,sy:s.sy,st:s.st,av:s.av,lr:s.lr})},250)))`);
        steps.push(s); if (s.st === 'visible') break;
      }
      const rect = await c.ev(`__qaSample().nr`);
      const firstRealClear = steps.find((s) => !s.av.some((r) => L.inter(r, rect)));
      const shown = steps.find((s) => s.st === 'visible');
      const r = { width: `${w}x${h}`, bubbleRect: rect, firstRealClearScrollY: firstRealClear && firstRealClear.sy, shownAtScrollY: shown && shown.sy, deadBandPx: firstRealClear && shown ? shown.sy - firstRealClear.sy : null, steps };
      console.log(r.width, { rect, firstRealClear: r.firstRealClearScrollY, shown: r.shownAtScrollY, deadBandPx: r.deadBandPx });
      out.runs.push(r);
    } finally { await b.close(); }
  }
  L.writeJson('tc10-deferral-results.json', out);
})().catch((e) => { console.error(e); process.exitCode = 1; });
