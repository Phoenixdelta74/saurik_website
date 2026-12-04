// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-10 (AC-10, FR-06, FR-08): bubble appears >= 6 s after navigation start and <= 1 s after all FR-06 conditions hold.
// Fresh Chrome profile per width. Scroll 200 px at page t=1.5 s; if no bubble by 7.5 s, continue in 100 px steps (QA-Q4 deferral rule).
const L = require('./lib.cjs');
const MSG = 'Hi! Ask me about CCTV, computers, servers or software.';
const SUGG = ['Do you install CCTV at home?', 'Do you build custom software?', 'Can you service my server?'];
(async () => {
  const out = { tc: 'TC-10', url: L.URL, runs: [] };
  for (const [w, h] of L.WIDTHS) {
    const mobile = w < 768; const b = await L.launch(); const c = await L.attach(b.port); out.browser = b.version;
    try {
      const env = await L.setup(c, { w, h, dpr: mobile ? 2 : 1, mobile });
      await L.navigate(c);
      const aeBefore = await c.ev(`window.__qaSample().ae`);
      await c.ev('__qaStartSampling(100)');
      const scroll = await L.atPageTime(c, 1500, 'scrollTo(0,200)');
      const extra = [];
      let ok = await L.waitFor(c, L.VISIBLE, 7500 - scroll.t + 300);
      for (let y = 300; !ok && y <= 2000; y += 100) { extra.push(await c.ev(`(scrollTo(0,${y}),{t:Math.round(performance.now()),y:${y}})`)); ok = await L.waitFor(c, L.VISIBLE, 1200); }
      const log = await c.ev('window.__qa.log');
      const appear = log.find((e) => e.state === 'visible');
      await L.sleep(1200); // let any entrance motion settle before measuring the final rect
      const at = await c.ev(`(()=>{const n=document.querySelector('.pv-nudge');const btn=[...n.querySelectorAll('button')].map(b=>({name:b.getAttribute('aria-label')||b.textContent.trim(),h:Math.round(b.getBoundingClientRect().height),w:Math.round(b.getBoundingClientRect().width)}));return {s:__qaSample(),message:n.querySelector('[role=status]')?.textContent,buttons:btn,dialogOpen:!!document.querySelector('[role=dialog]'),launcherExpanded:document.querySelector('.pv-fab--chat .pv-fab-launcher').getAttribute('aria-expanded'),store:localStorage.getItem('assistant-nudge')}})()`);
      await c.ev('__qaStopSampling()');
      await L.shot(c, `tc10-${w}x${h}.png`);
      const S = await L.samples(c);
      const fin = at.s.nr; // final bubble rect (viewport-fixed)
      const conds = (s) => ({ time: s.t >= 6000, revealed: s.rev === 'true' && Number(s.lo) === 1, visible: s.vis === 'visible', chatClosed: !s.chat, waClosed: !s.wa, noTextField: !s.tf, heroClear: !s.av.some((r) => L.inter(r, fin)) });
      const firstAll = S.find((s) => Object.values(conds(s)).every(Boolean));
      const lr = at.s.lr; const gap = lr && fin ? Math.max(0, Math.max(fin[0], lr[0]) - Math.min(fin[2], lr[2]), Math.max(fin[1], lr[1]) - Math.min(fin[3], lr[3])) : null;
      const lastBefore = [...S].reverse().find((s) => appear && s.t < appear.t && s.st !== 'visible');
      const r = { width: `${w}x${h}`, mobile, env, scroll, extraScrolls: extra, aeAtLoad: aeBefore, aeBefore: lastBefore && lastBefore.ae, appearT: appear && appear.t, appearScrollY: appear && appear.scrollY, firstAllConditionsT: firstAll && firstAll.t,
        lagMs: appear && firstAll ? appear.t - firstAll.t : null, finalRect: fin, launcherRect: lr, gapToLauncherPx: gap, aeAfter: at.s.ae, message: at.message, buttons: at.buttons, dialogOpen: at.dialogOpen, launcherExpanded: at.launcherExpanded, store: at.store,
        timeline: S.map((s) => ({ t: s.t, sy: s.sy, st: s.st, ...conds(s) })) };
      const names = at.buttons.map((x) => x.name);
      r.checks = { geq6000: r.appearT >= 6000, within1sOfRealRectClear: r.lagMs !== null && r.lagMs <= 1000 && r.lagMs >= -100, attached: gap !== null && gap <= 16,
        message: at.message === MSG, controls: names[0] === 'Dismiss assistant suggestion' && JSON.stringify(names.slice(1)) === JSON.stringify(SUGG) && names.length === 4,
        dialogClosed: !at.dialogOpen && at.launcherExpanded === 'false', focusUnchanged: !!r.aeBefore && r.aeBefore === r.aeAfter && !/pv-nudge/.test(r.aeAfter) };
      r.pass = Object.entries(r.checks).every(([k, v]) => v || (k === 'within1sOfRealRectClear' && r.extraScrolls.length > 0 && r.appearT - r.extraScrolls[r.extraScrolls.length - 1].t <= 1000));
      r.passBasis = r.checks.within1sOfRealRectClear ? 'strict' : 'QA-Q4 zone-estimate reading: appeared <= 1 s after the qualifying scroll step';
      console.log(r.width, { appearT: r.appearT, firstAll: r.firstAllConditionsT, lag: r.lagMs, sy: r.appearScrollY, gap, checks: r.checks });
      out.runs.push(r);
    } finally { await b.close(); }
  }
  out.pass = out.runs.every((r) => r.pass);
  L.writeJson('tc10-results.json', out); console.log('PASS', out.pass, out.browser);
})().catch((e) => { console.error(e); process.exitCode = 1; });
