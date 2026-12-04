// FEAT-007 stage 6 TC-04 copy (FEAT-005 AC-02 re-run on /, default build :4290). Ports 9420+.
// FEAT-005 TC-02: 10 s CDP performance traces of /homepage-preview at scrollY = 0.
// Fresh headless Edge profile per run. Matrix: {1440x900 DPR1, 390x844 DPR2} x {CPU 1, CPU 4} x {active, paused}.
// Usage: node docs/qa/feat-005-stage6/tc02-trace.cjs [origin]   (default http://127.0.0.1:4188)
//        TC02_REPEAT=5 node ... repeats only 390x844 CPU 4x active, output in tc02-repeat/
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const ORIGIN = process.argv[2] || 'http://127.0.0.1:4290';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const REPEAT = process.env.TC02_REPEAT ? Number(process.env.TC02_REPEAT) : 0; // e.g. TC02_REPEAT=5: 390x844 CPU 4x active only, N runs
const OUT = path.join(__dirname, REPEAT ? 'tc02-repeat' : 'tc02');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CATEGORIES = ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.frame', 'v8.execute', 'toplevel'];

async function launch(port) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'f005-tc02-'));
  const proc = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', 'about:blank'], { stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try { const v = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); return { proc, dir, version: v.Browser }; } catch { await sleep(200); }
  }
  throw new Error('Edge did not start');
}

async function connect(port) {
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = targets.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pending = new Map(); const listeners = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); }
    else listeners.forEach((fn) => fn(m));
  };
  const cmd = (method, params = {}) => new Promise((resolve, reject) => { const n = ++id; pending.set(n, { resolve, reject }); ws.send(JSON.stringify({ id: n, method, params })); });
  return { ws, cmd, on: (fn) => listeners.push(fn) };
}

function analyse(events) {
  let t0 = Infinity; for (const e of events) if (e.ts > 0 && e.ts < t0) t0 = e.ts;
  const main = events.filter((e) => e.name === 'TracingStartedInBrowser' || e.name === 'TracingStartedInPage');
  const rendererPids = new Set(events.filter((e) => e.name === 'RunTask' || e.name === 'Layout').map((e) => e.pid));
  const count = (name) => events.filter((e) => e.name === name).length;
  const layouts = events.filter((e) => e.name === 'Layout');
  const long = events.filter((e) => e.name === 'RunTask' && e.dur > 50000);
  const timers = events.filter((e) => e.name === 'TimerInstall' || e.name === 'TimerFire').map((e) => ({ name: e.name, ts: e.ts, data: e.args?.data && { timerId: e.args.data.timerId, timeout: e.args.data.timeout, singleShot: e.args.data.singleShot, stack: (e.args.data.stackTrace || []).slice(0, 3).map((f) => `${f.functionName}@${(f.url || '').split('/').pop()}:${f.lineNumber}`) } }));
  const raf = events.filter((e) => e.name === 'RequestAnimationFrame' || e.name === 'FireAnimationFrame').map((e) => ({ name: e.name, ts: e.ts, stack: (e.args?.data?.stackTrace || []).slice(0, 3).map((f) => `${f.functionName}@${(f.url || '').split('/').pop()}:${f.lineNumber}`) }));
  const longDetail = long.map((t) => ({ startMs: Math.round((t.ts - t0) / 1000), durMs: Math.round(t.dur / 100) / 10, inside: [...new Set(events.filter((e) => e.ts >= t.ts && e.ts < t.ts + t.dur && e.dur > 5000 && e.name !== 'RunTask' && e.tid === t.tid).map((e) => `${e.name}${e.args?.data?.functionName ? ':' + e.args.data.functionName : ''}${e.args?.data?.url ? '@' + e.args.data.url.split('/').pop() : ''}`))].slice(0, 12) }));
  return {
    longDetail,
    rendererPids: [...rendererPids].length, tracingMarkers: main.length,
    RequestAnimationFrame: count('RequestAnimationFrame'), FireAnimationFrame: count('FireAnimationFrame'),
    TimerInstall: count('TimerInstall'), TimerFire: count('TimerFire'),
    Layout: layouts.length, UpdateLayoutTree: count('UpdateLayoutTree'), Paint: count('Paint'),
    LongTasks: long.length, maxRunTaskMs: Math.round(Math.max(0, ...events.filter((e) => e.name === 'RunTask').map((e) => e.dur || 0)) / 100) / 10,
    FunctionCall: count('FunctionCall'), EvaluateScript: count('EvaluateScript'),
    timers, raf, layoutTimesMs: layouts.map((e) => Math.round((e.ts - t0) / 1000)),
  };
}

async function runOne(cfg, port) {
  const { proc, dir, version } = await launch(port);
  try {
    const { cmd, on } = await connect(port);
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable');
    await cmd('Network.setBlockedURLs', { urls: [] });
    await cmd('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await cmd('Emulation.setEmulatedMedia', { media: '', features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }, { name: 'forced-colors', value: 'none' }] });
    await cmd('Emulation.setTouchEmulationEnabled', { enabled: cfg.mobile });
    await cmd('Emulation.setCPUThrottlingRate', { rate: cfg.cpu });
    await cmd('Emulation.setDeviceMetricsOverride', { width: cfg.w, height: cfg.h, deviceScaleFactor: cfg.dpr, mobile: cfg.mobile });
    await cmd('Storage.clearDataForOrigin', { origin: ORIGIN, storageTypes: 'all' });
    const loaded = new Promise((r) => on((m) => m.method === 'Page.loadEventFired' && r()));
    await cmd('Page.navigate', { url: ORIGIN + '/' });
    await loaded; await sleep(1000);
    const ev = async (expr) => (await cmd('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result.value;
    if (cfg.paused) {
      await ev(`(()=>{const b=document.querySelector('.living-bg-toggle,[aria-pressed]');b.focus({preventScroll:true});return true})()`);
      await cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' });
      await cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
      await ev(`document.activeElement.blur()`);
    }
    await sleep(2000); // settle
    const pre = await ev(`JSON.stringify({scrollY,hydrated:!!document.querySelector('.living-bg[data-state]'),state:document.querySelector('.living-bg')?.dataset.state,pressed:document.querySelector('[aria-pressed]')?.getAttribute('aria-pressed'),anims:document.getAnimations().map(a=>({name:a.animationName,play:a.playState,dur:a.effect?.getTiming().duration})),nudgeVisible:!!document.querySelector('.pv-nudge.is-visible,.pv-nudge[data-visible="true"]')})`);
    const b = JSON.parse(pre);
    const drift = b.anims.filter((a) => a.name.startsWith('living-drift'));
    if (!b.hydrated || drift.length !== 3 || b.pressed !== String(cfg.paused) || drift.some((a) => a.play !== (cfg.paused ? 'paused' : 'running')))
      throw new Error(`Precondition failed for ${JSON.stringify(cfg)}: ${pre}`);
    const events = [];
    on((m) => { if (m.method === 'Tracing.dataCollected') events.push(...m.params.value); });
    const done = new Promise((r) => on((m) => m.method === 'Tracing.tracingComplete' && r()));
    await cmd('Tracing.start', { traceConfig: { includedCategories: CATEGORIES, excludedCategories: ['*'] }, transferMode: 'ReportEvents' });
    await sleep(10000);
    await cmd('Tracing.end'); await done;
    const post = await ev(`JSON.stringify({scrollY,anims:document.getAnimations().map(a=>a.playState),nudgeStore:localStorage.getItem('assistant-nudge')})`);
    if (JSON.parse(post).scrollY !== 0) throw new Error(`scrollY moved during trace: ${post}`);
    const name = `${cfg.w}x${cfg.h}-cpu${cfg.cpu}-${cfg.paused ? 'paused' : 'active'}${cfg.rep ? '-r' + cfg.rep : ''}`;
    fs.writeFileSync(path.join(OUT, `${name}.trace.json`), JSON.stringify({ traceEvents: events }));
    return { run: name, version, ...cfg, before: JSON.parse(pre), after: JSON.parse(post), ...analyse(events) };
  } finally { proc.kill(); await sleep(500); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const results = []; let port = 9420;
  if (REPEAT) for (let rep = 1; rep <= REPEAT; rep++) {
    const r = await runOne({ w: 390, h: 844, dpr: 2, mobile: true, cpu: 4, paused: false, rep }, port++);
    console.log(r.run, { rAF: r.RequestAnimationFrame + r.FireAnimationFrame, timers: r.TimerInstall + '/' + r.TimerFire, layout: r.Layout, long: r.LongTasks, maxTask: r.maxRunTaskMs, longDetail: r.longDetail });
    results.push(r);
  }
  else for (const v of [{ w: 1440, h: 900, dpr: 1, mobile: false }, { w: 390, h: 844, dpr: 2, mobile: true }])
    for (const cpu of [1, 4]) for (const paused of [false, true]) {
      const r = await runOne({ ...v, cpu, paused }, port++);
      console.log(r.run, { rAF: r.RequestAnimationFrame + r.FireAnimationFrame, timers: r.TimerInstall + '/' + r.TimerFire, layout: r.Layout, long: r.LongTasks, maxTask: r.maxRunTaskMs, anims: r.before.anims.map((a) => a.play).join(','), pressed: r.before.pressed });
      results.push(r);
    }
  fs.writeFileSync(path.join(OUT, 'tc02-results.json'), JSON.stringify({ origin: ORIGIN, date: new Date().toISOString(), results }, null, 2));
})().catch((e) => { console.error(e); process.exitCode = 1; });
