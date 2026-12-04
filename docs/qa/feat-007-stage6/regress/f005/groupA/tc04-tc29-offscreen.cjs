// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-04 (pause off-screen and in a hidden tab) and TC-29 (visitor pause wins over off-screen / visibility resume).
// HEADED Chrome (P-08): a second tab is opened and activated with Target.activateTarget; document.visibilityState
// on the preview tab is asserted 'hidden' before any hidden-tab result is recorded.
// Polling is done from Node over CDP every 100 ms (page timers are throttled in hidden tabs).
// Usage: node docs/qa/feat-005-stage6/groupA/tc04-tc29-offscreen.cjs
const L = require('./lib.cjs');

const STATE = `(()=>{const l=document.querySelector('.living-bg');const st=document.querySelector('.hero-stage')||l.parentElement;const hero=document.querySelector('section.hero');
  return {vis:document.visibilityState,visEvents:(window.__vis||[]).length,scrollY:Math.round(scrollY),stageBottom:Math.round(st.getBoundingClientRect().bottom),heroBottom:Math.round(hero.getBoundingClientRect().bottom),dataState:l.dataset.state,pressed:document.querySelector('.living-bg-toggle')?.getAttribute('aria-pressed'),play:l.getAnimations({subtree:true}).map(a=>a.playState)}})()`;

async function poll(c, ms, label, log) {
  const t0 = Date.now(); const rows = [];
  while (Date.now() - t0 < ms) { const s = await c.ev(STATE); rows.push({ t: Date.now() - t0, ...s }); await L.sleep(100); }
  log.push({ label, rows });
  return rows;
}
const all = (rows, v) => rows.length && rows.every((r) => r.play.length === 3 && r.play.every((p) => p === v));
const firstAll = (rows, v) => { const r = rows.find((x) => x.play.length === 3 && x.play.every((p) => p === v)); return r ? r.t : null; };
const fromFirst = (rows, v) => { const i = rows.findIndex((x) => x.play.every((p) => p === v)); return i >= 0 && rows.slice(i).every((x) => x.play.every((p) => p === v)); };

async function hideShow(b, c, log, label) {
  const tgt = await (await fetch(`http://127.0.0.1:${b.port}/json/new?about:blank`, { method: 'PUT' })).json();
  await c.cmd('Target.activateTarget', { targetId: tgt.id });
  await L.sleep(400);
  const hidden = await poll(c, 1500, label + ' hidden', log);
  await c.cmd('Target.activateTarget', { targetId: c.targetId });
  await c.cmd('Page.bringToFront');
  await L.sleep(300);
  const shown = await poll(c, 1500, label + ' shown', log);
  await fetch(`http://127.0.0.1:${b.port}/json/close/${tgt.id}`);
  return { hidden, shown, hiddenAsserted: hidden.every((r) => r.vis === 'hidden'), shownVisible: shown.every((r) => r.vis === 'visible') };
}

const VIS_SPY = `window.__vis=[];document.addEventListener('visibilitychange',()=>window.__vis.push([Math.round(performance.now()),document.visibilityState]))`;
async function assertVisible(c) { await c.cmd('Page.bringToFront'); await L.sleep(300); const v = await c.ev('document.visibilityState'); if (v !== 'visible') throw new Error('preview tab not visible at start: ' + v); }
async function scrollTo(c, y) { await c.ev(`scrollTo({top:${y},behavior:'instant'})`); }

(async () => {
  const out = { origin: L.ORIGIN, date: new Date().toISOString(), tc04: [], tc29: [] }; let port = 9621;
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    // ---------- TC-04 ----------
    let b = await L.launch(port++, { headed: true });
    try {
      const c = await L.connect(b.port); const reset = await L.reset(c, { w, h }); await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: VIS_SPY }); await c.cmd('Page.bringToFront'); await L.nav(c, L.URL, 1500); await assertVisible(c);
      const log = []; const pre = await c.ev(STATE);
      const stageBottomAbs = await c.ev(`Math.round(document.querySelector('.hero-stage').getBoundingClientRect().bottom+scrollY)`);
      const heroBottomAbs = await c.ev(`Math.round(document.querySelector('section.hero').getBoundingClientRect().bottom+scrollY)`);
      // (a) stage (background area) fully above the viewport
      await scrollTo(c, stageBottomAbs + 1);
      const a = await poll(c, 1500, 'a offscreen', log);
      // (b) back to top
      await scrollTo(c, 0);
      const bb = await poll(c, 1500, 'b top', log);
      // (c) hidden tab
      const hs = await hideShow(b, c, log, 'c');
      // (d) edge: partly visible, bottom at 10 px — section.hero, then the whole stage
      await scrollTo(c, heroBottomAbs - 10);
      const d1 = await poll(c, 1500, 'd hero bottom at 10px', log);
      await scrollTo(c, 0); await L.sleep(300);
      await scrollTo(c, stageBottomAbs - 10);
      const d2 = await poll(c, 1500, 'd stage bottom at 10px', log);
      const r = {
        width: w, height: h, browser: b.version, headed: true, reset, pre, stageBottomAbs, heroBottomAbs,
        a: { allPausedWithinMs: firstAll(a, 'paused'), staysPaused: fromFirst(a, 'paused'), pass: firstAll(a, 'paused') !== null && firstAll(a, 'paused') <= 1000 && fromFirst(a, 'paused') },
        b: { allRunningAtMs: firstAll(bb, 'running'), pass: fromFirst(bb, 'running') && firstAll(bb, 'running') <= 1000 },
        c: { hiddenAsserted: hs.hiddenAsserted, visibilityValues: [...new Set(hs.hidden.map((x) => x.vis))], pausedWhileHidden: all(hs.hidden.slice(2), 'paused'), firstPausedMs: firstAll(hs.hidden, 'paused'), runningAfterShownMs: firstAll(hs.shown, 'running'), pass: hs.hiddenAsserted && all(hs.hidden.slice(2), 'paused') && fromFirst(hs.shown, 'running') },
        d: { heroBottom10: { rows: d1.length, stageBottom: d1[0].stageBottom, heroBottom: d1[0].heroBottom, allRunning: all(d1, 'running') }, stageBottom10: { stageBottom: d2[0].stageBottom, allRunning: all(d2, 'running') }, pass: all(d1, 'running') && all(d2, 'running') },
        log,
      };
      r.pass = r.a.pass && r.b.pass && r.c.pass && r.d.pass;
      out.tc04.push(r);
      console.log('TC-04', w, JSON.stringify({ a: r.a, b: r.b, c: { ...r.c }, d: { h: r.d.heroBottom10.allRunning, s: r.d.stageBottom10.allRunning } }));
    } finally { await b.close(); }

    // ---------- TC-29 ----------
    b = await L.launch(port++, { headed: true });
    try {
      const c = await L.connect(b.port); const reset = await L.reset(c, { w, h }); await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: VIS_SPY }); await c.cmd('Page.bringToFront'); await L.nav(c, L.URL, 1500); await assertVisible(c);
      const log = [];
      // pause via mouse click on the toggle (scrolled into view instantly)
      const ty = await c.ev(`(()=>{const t=document.querySelector('.living-bg-toggle');const r=t.getBoundingClientRect();return Math.round(r.y+scrollY)})()`);
      await scrollTo(c, Math.max(0, ty - h / 2));
      const pt = await c.ev(`(()=>{const r=document.querySelector('.living-bg-toggle').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
      for (const type of ['mousePressed', 'mouseReleased']) await c.cmd('Input.dispatchMouseEvent', { type, x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
      await L.sleep(300);
      await scrollTo(c, 0);
      const afterPause = await poll(c, 800, '1 paused at top', log);
      const stageBottomAbs = await c.ev(`Math.round(document.querySelector('.hero-stage').getBoundingClientRect().bottom+scrollY)`);
      await scrollTo(c, stageBottomAbs + 1); const off = await poll(c, 1500, '2 offscreen', log);
      await scrollTo(c, 0); const back = await poll(c, 1500, '2 back at top', log);
      const hs = await hideShow(b, c, log, '3');
      const rows = [afterPause, off, back, hs.hidden, hs.shown].flat();
      const r = { width: w, height: h, browser: b.version, headed: true, reset, pressed: afterPause[0].pressed, hiddenAsserted: hs.hiddenAsserted, samples: rows.length, nonPaused: rows.filter((x) => !x.play.every((p) => p === 'paused')).length, storage: await c.ev(`localStorage.getItem('living-background')`), log };
      r.pass = r.pressed === 'true' && r.hiddenAsserted && r.nonPaused === 0 && rows.every((x) => x.play.length === 3);
      out.tc29.push(r);
      console.log('TC-29', w, JSON.stringify({ pressed: r.pressed, hiddenAsserted: r.hiddenAsserted, samples: r.samples, nonPaused: r.nonPaused, storage: r.storage, pass: r.pass }));
    } finally { await b.close(); }
  }
  L.write('tc04-tc29-results.json', out);
})().catch((e) => { console.error(e); process.exitCode = 1; });
