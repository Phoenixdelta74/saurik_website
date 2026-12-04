// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-18 (AC-18) + TC-30 (NFR-06): once per 30 days, never after engagement; stored state holds no personal data.
// 1440x900. For each outcome produced through the UI {dismissed (close button), auto-hidden (wait 20 s), engaged (suggestion 1, local harness)}:
// read stored value + all storage/cookies; reload+trigger; new tab+trigger; edit timestamp to now-1d, now-29d23h, now-30d-1min and trigger.
const L = require('./lib.cjs');
const DAY = 86400000;
const DUMP = `(()=>{const o=s=>Object.fromEntries(Object.keys(s).map(k=>[k,s.getItem(k)]));return {local:o(localStorage),session:o(sessionStorage),cookie:document.cookie}})()`;

async function trigger(p, label, reload = true) {
  if (reload) await L.nav(p, L.ORIGIN + '/');
  await L.sleep(1500);
  await p.ev('scrollTo(0,800)');
  const n = await L.waitNudge(p, 8500); // covers load + 10 s, i.e. > 6 s eligibility + 1 s
  const rec = await p.ev(`localStorage.getItem('assistant-nudge')`);
  return { step: label, bubble: !!n, record: rec };
}

async function outcomeRun(outcome) {
  const b = await L.launch();
  let p = await L.attach(b.port);
  const steps = [];
  try {
    const log = await L.setup(p, { w: 1440, h: 900 });
    if (outcome === 'engaged') await L.interceptChat(p, 'harness', log);
    await L.nav(p, L.ORIGIN + '/');
    const beforeDump = await p.ev(DUMP);
    await L.sleep(1500);
    await p.ev('scrollTo(0,800)');
    const n = await L.waitNudge(p, 12000);
    if (!n) throw new Error('bubble did not appear for ' + outcome);
    const recShown = await p.ev(`localStorage.getItem('assistant-nudge')`);
    let produced;
    if (outcome === 'dismissed') { await L.clickSel(p, '.pv-nudge__close'); await L.sleep(500); produced = 'close button click'; }
    if (outcome === 'engaged') { await L.clickSel(p, '.pv-nudge__suggestions li:nth-child(1) button'); await L.sleep(2500); produced = 'suggestion 1 click'; }
    if (outcome === 'auto-hidden') {
      const t = Date.now();
      while (Date.now() - t < 26000) { const s = await p.ev(L.NUDGE_STATE); if (!s.visible) break; await L.sleep(200); }
      produced = `auto-hide after ${Date.now() - t + n.waitedMs} ms from first visible poll (approx)`;
    }
    const st = await p.ev(L.NUDGE_STATE);
    const afterDump = await p.ev(DUMP);
    const cookies = (await p.cmd('Network.getAllCookies')).cookies;
    steps.push({ step: '1-2 produced', produced, bubbleNowVisible: st.visible, recordWhenShown: recShown, record: afterDump.local['assistant-nudge'], storageBefore: beforeDump, storageAfter: afterDump, cookies });
    console.error('[tc18]', outcome, 'produced'); steps.push(await trigger(p, '3 reload')); console.error('[tc18] reload done');
    // 4 new tab in same profile
    const { targetId } = await p.cmd('Target.createTarget', { url: 'about:blank' });
    const p2 = await L.attach(b.port, targetId);
    await p2.cmd('Page.enable'); await p2.cmd('Runtime.enable');
    await p2.cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await p2.cmd('Emulation.setEmulatedMedia', { media: '', features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    steps.push(await trigger(p2, '4 new tab'));
    p2.ws.close(); await p.cmd('Target.closeTarget', { targetId }); await p.cmd('Page.bringToFront'); await L.sleep(500); console.error('[tc18] new tab done, original tab front');
    const stored = JSON.parse(steps[0].record);
    for (const [label, age] of [['5 now-1d', DAY], ['6 now-29d23h', 29 * DAY + 23 * 3600000], ['7 now-30d-1min', 30 * DAY + 60000]]) {
      await p.ev(`localStorage.setItem('assistant-nudge', JSON.stringify({v:${stored.v},at:Date.now()-${age},outcome:${JSON.stringify(stored.outcome)}}))`);
      const seeded = await p.ev(`localStorage.getItem('assistant-nudge')`);
      const r = await trigger(p, label);
      steps.push({ ...r, seeded });
    }
    return { outcome, browser: b.version, steps, exceptions: log.exceptions, chat: log.chat };
  } finally { await b.close(); }
}

(async () => {
  const runs = [];
  for (const o of ['dismissed', 'auto-hidden', 'engaged']) {
    const r = await outcomeRun(o);
    const by = Object.fromEntries(r.steps.map((s) => [s.step, s]));
    const expect7 = o !== 'engaged';
    r.checks = {
      producedHidden: by['1-2 produced'].bubbleNowVisible === false,
      noReshow3to6: ['3 reload', '4 new tab', '5 now-1d', '6 now-29d23h'].every((k) => by[k].bubble === false),
      step7: by['7 now-30d-1min'].bubble === expect7,
    };
    // TC-30
    const sb = by['1-2 produced'].storageBefore, sa = by['1-2 produced'].storageAfter;
    const added = Object.keys(sa.local).filter((k) => !(k in sb.local)).concat(Object.keys(sa.session).filter((k) => !(k in sb.session)).map((k) => 'session:' + k));
    const val = JSON.parse(sa.local['assistant-nudge'] || '{}');
    r.tc30 = {
      addedKeys: added,
      oneKey: added.length === 1 && added[0] === 'assistant-nudge',
      valueKeys: Object.keys(val),
      onlyTimestampOutcome: Object.keys(val).sort().join() === 'at,outcome,v' && Number.isFinite(val.at) && ['shown', 'dismissed', 'engaged'].includes(val.outcome),
      noIdentifierPattern: !/[0-9a-f]{8}-[0-9a-f]{4}|mozilla|chrome|\b\d{1,3}(\.\d{1,3}){3}\b/i.test(JSON.stringify(sa)),
      cookies: by['1-2 produced'].cookies.length, docCookie: sa.cookie,
      metricsKeysUntouched: ['metrics-browser', 'site-metrics'].every((k) => sb.local[k] === sa.local[k]) && sb.session['metrics-tab'] === sa.session['metrics-tab'],
    };
    r.pass = Object.values(r.checks).every(Boolean);
    console.log(o, r.pass, JSON.stringify(r.checks), 'TC30', JSON.stringify(r.tc30), r.steps.map((s) => `${s.step}:${s.bubble ?? s.bubbleNowVisible}:${s.record}`).join(' | '));
    runs.push(r);
  }
  L.write('tc18-tc30-results.json', { origin: L.ORIGIN, date: new Date().toISOString(), note: 'engaged run uses local harness for /api/chat', runs });
  L.stopHarness();
})().catch((e) => { console.error(e); L.stopHarness(); process.exitCode = 1; });
