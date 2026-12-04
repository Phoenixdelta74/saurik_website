// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-15 (AC-15, FR-10): dismiss via close (keyboard and mouse), Esc with focus outside (b) and inside (c) the bubble,
// and (d) WhatsApp popover opened over a visible bubble then Esc. Fresh Chrome profile per sub-case. Set REDUCE=1 for the TC-21 re-run.
const L = require('./lib.cjs');
const REDUCE = !!process.env.REDUCE;
const LAUNCHER = '.pv-fab--chat .pv-fab-launcher';
const toLauncherThenTab = async (c, n) => { await c.ev(`document.querySelector('${LAUNCHER}').focus({preventScroll:true})`); for (let i = 0; i < n; i++) await L.key(c, 'Tab'); };
const CASES = {
  'a-keyboard': async (c) => { await toLauncherThenTab(c, 1); const pre = await c.ev(L.STATE); await L.key(c, 'Enter'); return { pre, expectFocus: 'launcher' }; },
  'a-mouse': async (c) => { const pre = await c.ev(L.STATE); await L.click(c, '.pv-nudge__close'); return { pre, expectFocus: 'launcher' }; },
  'b-esc-outside': async (c) => { await c.ev(`document.querySelector('.hero .actions a').focus({preventScroll:true})`); const pre = await c.ev(L.STATE); await L.key(c, 'Escape'); return { pre, expectFocus: 'unchanged' }; },
  'c-esc-inside': async (c) => { await toLauncherThenTab(c, 2); const pre = await c.ev(L.STATE); await L.key(c, 'Escape'); return { pre, expectFocus: 'launcher' }; },
  'd-whatsapp-then-esc': async (c) => {
    await c.ev('__qaStartSampling(50)');
    await L.click(c, '.pv-fab--whatsapp .pv-fab-launcher'); await L.sleep(400);
    const pre = await c.ev(L.STATE); await L.key(c, 'Escape'); await L.sleep(400);
    await c.ev('__qaStopSampling()');
    const S = await L.samples(c);
    return { pre, expectFocus: 'n/a', bothVisibleSamples: S.filter((s) => s.st === 'visible' && s.wa).length, samples: S.length };
  },
};
(async () => {
  const out = { tc: REDUCE ? 'TC-15 under reduced motion (TC-21)' : 'TC-15', url: L.URL, runs: [] };
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const [name, fn] of Object.entries(CASES)) {
    const mobile = w < 768; const b = await L.launch(); const c = await L.attach(b.port); out.browser = b.version;
    try {
      const env = await L.setup(c, { w, h, dpr: mobile ? 2 : 1, mobile, reduce: REDUCE });
      await c.cmd('DOM.enable'); await c.cmd('Accessibility.enable');
      const appear = await L.bubble(c, w);
      const closeGeom = await c.ev(`(()=>{const r=document.querySelector('.pv-nudge__close').getBoundingClientRect();return {w:Math.round(r.width*10)/10,h:Math.round(r.height*10)/10}})()`);
      const closeAx = await L.axName(c, '.pv-nudge__close');
      const res = await fn(c);
      await L.sleep(300);
      const post = await c.ev(L.STATE);
      const launcherFocused = await c.ev(`document.activeElement===document.querySelector('${LAUNCHER}')`);
      const r = { width: `${w}x${h}`, case: name, env, appearT: appear.t, closeGeom, closeAx, ...res, post, launcherFocused };
      const outcome = post.store && JSON.parse(post.store).outcome;
      r.checks = { bubbleRemoved: post.st !== 'visible', chatClosed: !post.chat, noPulse: !post.an.some((a) => /pulse/.test(a)), closeTarget44: closeGeom.w >= 44 && closeGeom.h >= 44, closeName: closeAx && closeAx.name === 'Dismiss assistant suggestion' && closeAx.role === 'button',
        focus: res.expectFocus === 'launcher' ? launcherFocused : res.expectFocus === 'unchanged' ? post.ae === res.pre.ae : true,
        outcome: name.startsWith('d') ? outcome === 'shown' : outcome === 'dismissed' };
      if (name.startsWith('d')) Object.assign(r.checks, { popoverHidBubble: res.pre.st !== 'visible' && res.pre.wa, escClosedPopover: !post.wa, neverBoth: res.bothVisibleSamples === 0 });
      r.pass = Object.values(r.checks).every(Boolean);
      console.log(r.width, name, r.pass ? 'PASS' : 'FAIL', JSON.stringify(r.checks), 'pre.ae=', res.pre.ae, 'post.ae=', post.ae, 'pulseAtPre=', res.pre.an.join(','));
      out.runs.push(r);
    } finally { await b.close(); }
  }
  out.pass = out.runs.every((r) => r.pass);
  L.writeJson(REDUCE ? 'tc21-tc15-results.json' : 'tc15-results.json', out); console.log('PASS', out.pass);
})().catch((e) => { console.error(e); process.exitCode = 1; });
