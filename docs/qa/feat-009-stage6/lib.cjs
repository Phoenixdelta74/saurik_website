// FEAT-009 Stage 6 (QA): headless Edge CDP harness. Derived from docs/cctv-deterrence/stage5/lib.cjs with the
// QA lessons applied: busy-port refusal + browser identity check (L007), command/load deadlines (L008),
// kill-by-profile on close with leftover count (L009), init-script removal + about:blank before storage reset (L006).
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const net = require('net');

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const NEW = process.env.F009_NEW || 'http://localhost:4330';
const OLD = process.env.F009_OLD || 'http://localhost:4331';
const OUT = __dirname;
const KILL = path.resolve(__dirname, '../../cctv-deterrence/stage6/kill-profile.ps1');
const delay = ms => new Promise(r => setTimeout(r, ms));
const WIDTHS = [[360, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900]];

const portBusy = (port, host) => new Promise(res => {
  const s = net.connect({ port, host }); s.setTimeout(400);
  s.on('connect', () => { s.destroy(); res(true); }); s.on('error', () => res(false)); s.on('timeout', () => { s.destroy(); res(false); });
});

async function freePort(from = 9870, to = 9899) {
  for (let p = from + Math.floor(Math.random() * 10); p <= to; p++) {
    if (!(await portBusy(p, '127.0.0.1')) && !(await portBusy(p, '::1'))) return p;
  }
  throw Error('no free CDP port in range');
}

function killProfile(marker) {
  try { return Number(String(execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', KILL, '-Marker', marker])).trim()); } catch (e) { return -1; }
}
function countProfile(marker) {
  try {
    return Number(String(execFileSync('powershell', ['-NoProfile', '-Command',
      `(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -like '*${marker}*' } | Measure-Object).Count`])).trim());
  } catch { return -1; }
}

async function launch(extraArgs = []) {
  const port = await freePort();
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), `f009-qa-${port}-`));
  const marker = path.basename(profile);
  spawn(EDGE, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--force-device-scale-factor=1', ...extraArgs, 'about:blank'],
  { stdio: 'ignore' });
  let target; let version;
  for (let i = 0; i < 75 && !target; i++) {
    await delay(200);
    try {
      version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
      target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
    } catch { /* not up */ }
  }
  if (!target) { killProfile(marker); throw Error('Edge did not expose CDP'); }
  if (!/Edg\//.test(version.Browser)) { killProfile(marker); throw Error(`unexpected browser on port ${port}: ${version.Browser}`); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; setTimeout(() => j(Error('ws connect timeout')), 10000); });
  let id = 0; const pending = new Map(); const listeners = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } else if (m.method) listeners.forEach(f => f(m));
  };
  const send = (method, params = {}, ms = 20000) => new Promise((resolve, reject) => {
    const n = ++id; const t = setTimeout(() => { pending.delete(n); reject(Error(`${method}: timeout`)); }, ms);
    pending.set(n, m => { clearTimeout(t); m.error ? reject(Error(`${method}: ${JSON.stringify(m.error)}`)) : resolve(m.result); });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  const ev = async expression => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw Error(`eval: ${JSON.stringify(r.exceptionDetails).slice(0, 600)}`);
    return r.result.value;
  };
  const inits = [];
  const addInit = async source => { const { identifier } = await send('Page.addScriptToEvaluateOnNewDocument', { source }); inits.push(identifier); return identifier; };
  const clearInits = async () => { while (inits.length) await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: inits.pop() }); };
  const close = async () => {
    try { ws.close(); } catch { /* ignore */ }
    let left = -1;
    for (let i = 0; i < 6 && left !== 0; i++) { await delay(i ? 1000 : 300); killProfile(marker); await delay(500); left = countProfile(marker); }
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* locked */ }
    return left;
  };
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Emulation.setScrollbarsHidden', { hidden: true });
  return { send, ev, close, addInit, clearInits, on: f => listeners.push(f), off: f => { const i = listeners.indexOf(f); if (i >= 0) listeners.splice(i, 1); }, browser: version.Browser, port, marker };
}

// Reset per-scenario state (L004/L006): media, touch, blocked URLs, script execution, init scripts, storage.
async function reset(s, origin = NEW) {
  await s.clearInits();
  await s.send('Emulation.setEmulatedMedia', { media: '', features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }, { name: 'forced-colors', value: 'none' }] });
  await s.send('Emulation.setTouchEmulationEnabled', { enabled: false });
  await s.send('Emulation.setScriptExecutionDisabled', { value: false });
  await s.send('Network.setBlockedURLs', { urls: [] });
  await s.send('Page.navigate', { url: 'about:blank' }); await delay(300);
  for (const o of [NEW, OLD]) await s.send('Storage.clearDataForOrigin', { origin: o, storageTypes: 'local_storage,session_storage' });
}

function waitLoad(s, ms = 20000) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => { s.off(f); reject(Error('load timeout')); }, ms);
    const f = m => { if (m.method === 'Page.loadEventFired') { clearTimeout(t); s.off(f); resolve(); } };
    s.on(f);
  });
}

async function go(s, url, { w = 1440, h = 900, mobile = false, dpr = 1 } = {}) {
  await s.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile });
  const p = waitLoad(s);
  const t0 = Date.now();
  await s.send('Page.navigate', { url });
  await p;
  return t0;
}

const shot = async (s, file, opts = {}) => { const b = Buffer.from((await s.send('Page.captureScreenshot', { format: 'png', ...opts })).data, 'base64'); if (file) fs.writeFileSync(path.join(OUT, file), b); return b; };

// Init-script instrumentation (TC common harness): CSS animation events in the hero, rAF count, getContext count.
const INSTR = `(() => {
  window.__qa = { ev: [], raf: 0, ctx: 0, errs: [] };
  addEventListener('error', e => __qa.errs.push(String(e.message)));
  addEventListener('unhandledrejection', e => __qa.errs.push('rej:' + String(e.reason)));
  const desc = t => (t && t.className && typeof t.className === 'string' ? t.tagName.toLowerCase() + '.' + t.className.split(' ')[0] : (t && t.tagName ? t.tagName.toLowerCase() + (t.className && t.className.baseVal ? '.' + t.className.baseVal.split(' ')[0] : '') : '?'));
  for (const type of ['animationstart', 'animationend', 'animationiteration']) addEventListener(type, e => __qa.ev.push({ type, name: e.animationName, t: Math.round(performance.now()), tgt: desc(e.target), hero: !!(e.target.closest && e.target.closest('.hw-hero')) }), true);
  const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = cb => { __qa.raf++; return r(cb); };
  const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (...a) { __qa.ctx++; return g.apply(this, a); };
})();`;

// Hero animation snapshot (document.getAnimations filtered to the hero).
const HERO_ANIMS = `(() => { const h = document.querySelector('main h1').closest('section'); return document.getAnimations().filter(a => a.effect && a.effect.target && h.contains(a.effect.target)).map(a => { const t = a.effect.getComputedTiming(); return { name: a.animationName, tgt: (a.effect.target.getAttribute('class') || a.effect.target.tagName).split(' ')[0], state: a.playState, iters: t.iterations, end: t.endTime, delay: t.delay, dur: t.duration, start: a.startTime, cur: a.currentTime, props: [...new Set(a.effect.getKeyframes().flatMap(k => Object.keys(k).filter(x => !['offset', 'easing', 'composite', 'computedOffset'].includes(x))))] }; }); })()`;

const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const rgb = s => s.match(/[\d.]+/g).slice(0, 3).map(Number);
const save = (file, obj) => fs.writeFileSync(path.join(OUT, file), JSON.stringify(obj, null, 2));

module.exports = { launch, reset, go, shot, delay, ratio, rgb, lum, save, INSTR, HERO_ANIMS, WIDTHS, NEW, OLD, OUT, killProfile, countProfile };
