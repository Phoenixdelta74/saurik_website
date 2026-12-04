// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-19 (AC-19): opening the chat first suppresses the nudge for this visit and after reload; stored outcome "engaged".
// 390x844 and 1440x900. Variant: open chat by keyboard-focusing the hidden launcher at scrollY = 0.
const L = require('./lib.cjs');
const COUNTER = `(()=>{window.__appear=0;let last=false;setInterval(()=>{const n=document.querySelector('.pv-nudge');const v=!!(n&&n.dataset.state==='visible'&&n.querySelector('button'));if(v&&!last)window.__appear++;last=v},50);return true})()`;

async function scrollLoop(p, ms) {
  // continuous up/down scrolling, polling the bubble every 100 ms
  const t = Date.now(); let seen = 0, polls = 0, y = 200, dir = 1;
  while (Date.now() - t < ms) {
    y += dir * 150; if (y > 1600) dir = -1; if (y < 60) { dir = 1; y = 60; }
    await p.ev(`scrollTo(0,${y})`);
    const s = await p.ev(L.NUDGE_STATE); polls++; if (s.visible) seen++;
    await L.sleep(100);
  }
  return { polls, bubbleVisiblePolls: seen, pageCounterAppearances: await p.ev('window.__appear') };
}

async function run(v, variant) {
  const b = await L.launch(); const p = await L.attach(b.port);
  try {
    const log = await L.setup(p, v);
    const t0 = await L.nav(p, L.ORIGIN + '/');
    await p.ev(COUNTER);
    const tl = [];
    const mark = async (what) => tl.push({ t: Date.now() - t0, what, scrollY: await p.ev('scrollY'), record: await p.ev(`localStorage.getItem('assistant-nudge')`), dialog: await p.ev(`!!document.querySelector('[role=dialog]')`), nudge: (await p.ev(L.NUDGE_STATE)).visible });
    await L.sleep(Math.max(0, 2000 - (Date.now() - t0)));
    if (variant === 'mouse') {
      await p.ev('scrollTo(0,200)'); await L.sleep(400);
      await L.clickSel(p, '.pv-fab--chat .pv-fab-launcher');
    } else {
      // keyboard (as DEF08-TC-06): focus the last control in main with preventScroll, then real Tab keys to the fixed launchers
      await p.ev(`(()=>{const f=[...document.querySelectorAll('main a[href],main button')].filter(e=>e.offsetParent);f.at(-1).focus({preventScroll:true})})()`);
      let found = false; const path = [];
      for (let i = 0; i < 6; i++) {
        await L.key(p, 'Tab');
        const a = await p.ev(`(document.activeElement.getAttribute('aria-label')||document.activeElement.innerText||'').slice(0,50)`);
        path.push(a);
        if (/open assistant/.test(a)) { found = true; break; }
      }
      tl.push({ what: 'shift-tab path', path });
      if (!found) throw new Error('launcher not reached by keyboard');
      await mark('launcher focused (hidden at rest)');
      await L.key(p, 'Enter');
    }
    await L.sleep(800);
    await mark('after open');
    await L.clickSel(p, '[aria-label="Close assistant modal"]');
    await L.sleep(500);
    await mark('after close');
    const loop1 = await scrollLoop(p, 30000);
    await mark('after 30 s scrolling');
    await L.nav(p, L.ORIGIN + '/');
    await p.ev(COUNTER);
    await L.sleep(1500); await p.ev('scrollTo(0,800)');
    const loop2 = await scrollLoop(p, 30000);
    await mark('after reload + 30 s scrolling');
    const rec = JSON.parse(await p.ev(`localStorage.getItem('assistant-nudge')`) || 'null');
    const opened = tl.find((x) => x.what === 'after open');
    const r = { viewport: `${v.w}x${v.h}`, variant, browser: b.version, timeline: tl, loop1, loop2, exceptions: log.exceptions };
    r.checks = { dialogOpened: opened.dialog, noBubbleVisit: loop1.bubbleVisiblePolls === 0 && loop1.pageCounterAppearances === 0, noBubbleReload: loop2.bubbleVisiblePolls === 0 && loop2.pageCounterAppearances === 0, engaged: rec?.outcome === 'engaged', noExceptions: log.exceptions.length === 0 };
    if (variant === 'keyboard') r.checks.openedAtTop = tl.find((x) => x.what === 'launcher focused (hidden at rest)').scrollY === 0;
    r.pass = Object.values(r.checks).every(Boolean);
    return r;
  } finally { await b.close(); }
}

(async () => {
  const results = [];
  for (const v of [{ w: 390, h: 844, dpr: 2, mobile: true }, { w: 1440, h: 900, dpr: 1, mobile: false }])
    for (const variant of ['mouse', 'keyboard']) {
      const r = await run(v, variant); results.push(r);
      console.log(r.viewport, variant, r.pass, JSON.stringify(r.checks), JSON.stringify({ l1: r.loop1, l2: r.loop2 }), JSON.stringify(r.timeline.filter((x) => x.record !== undefined).map((x) => `${x.what}@${x.t}ms y=${x.scrollY} dlg=${x.dialog} rec=${x.record}`)));
    }
  L.write('tc19-results.json', { origin: L.ORIGIN, date: new Date().toISOString(), results });
})().catch((e) => { console.error(e); process.exitCode = 1; });
