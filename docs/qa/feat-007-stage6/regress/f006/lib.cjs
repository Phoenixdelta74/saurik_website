// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// FEAT-006 V1 stage 6 TC-V1-22 regression copy of docs/qa/feat-006-stage6/lib.cjs: origins from env, OUT = this folder, ports 9660-9699 with a busy-port check.
// Chrome stable, fresh --user-data-dir per launch, debug ports 9740-9799. Built preview only.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const BROWSER = fs.existsSync(CHROME) ? CHROME : EDGE;
// Flag-on post-change build: byte-identical scratch copy of %TEMP%\saurik-f006-build served on 4196
// (the coordinator's 4190 server serves the same bytes, but 4190 is on the Fetch blocked-port list for Node).
const ORIGIN = process.env.ORIGIN || 'http://127.0.0.1:4290';
const OFF_ORIGIN = process.env.OFF_ORIGIN || 'http://127.0.0.1:4290';
const PRE_ORIGIN = process.env.PRE_ORIGIN || 'http://127.0.0.1:4291';
const URL = ORIGIN + '/';
const OUT = __dirname;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WIDTHS = [[360, 640, 1], [390, 844, 2], [768, 1024, 1], [1024, 768, 1], [1440, 900, 1]];
let nextPort = 9660 + Math.floor(Math.random() * 20);

async function launch({ headed = false, extra = [] } = {}) {
  const port = nextPort++;
  if (port > 9699) throw new Error('port range exhausted');
  for (const host of ['127.0.0.1', '[::1]']) { let busy = false; try { await fetch(`http://${host}:${port}/json/version`, { signal: AbortSignal.timeout(500) }); busy = true; } catch {} if (busy) return launch({ headed, extra }); }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'f006-qa-'));
  const args = [`--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', ...extra, 'about:blank'];
  if (!headed) args.unshift('--headless=new');
  const proc = spawn(BROWSER, args, { stdio: 'ignore' });
  let version;
  for (let i = 0; i < 60; i++) {
    try { version = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).Browser; break; } catch { await sleep(250); }
  }
  if (!version) { proc.kill(); throw new Error('browser did not start on ' + port); }
  const close = async () => { proc.kill(); await sleep(500); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} };
  return { proc, dir, version, port, close };
}

async function attach(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pending = new Map(); const listeners = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); }
    else listeners.forEach((fn) => fn(m));
  };
  const cmd = (method, params = {}) => new Promise((resolve, reject) => { const n = ++id; pending.set(n, { resolve, reject }); ws.send(JSON.stringify({ id: n, method, params })); });
  const ev = async (expr) => {
    const r = await cmd('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 600));
    return r.result.value;
  };
  const once = (method, ms = 20000) => new Promise((r, j) => { const t = setTimeout(() => j(new Error('timeout ' + method)), ms); listeners.push((m) => { if (m.method === method) { clearTimeout(t); r(m.params); } }); });
  return { ws, cmd, ev, on: (fn) => listeners.push(fn), once };
}

async function connect(b) {
  const targets = await (await fetch(`http://127.0.0.1:${b.port}/json/list`)).json();
  const page = targets.find((t) => t.type === 'page');
  const c = await attach(page.webSocketDebuggerUrl);
  c.targetId = page.id;
  c.console = []; c.exceptions = [];
  c.on((m) => {
    if (m.method === 'Runtime.consoleAPICalled') c.console.push({ type: m.params.type, text: m.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300) });
    if (m.method === 'Runtime.exceptionThrown') c.exceptions.push(JSON.stringify(m.params.exceptionDetails).slice(0, 400));
    if (m.method === 'Log.entryAdded') c.console.push({ type: 'log-' + m.params.entry.level, text: (m.params.entry.text || '').slice(0, 300), url: m.params.entry.url });
  });
  return c;
}

// P-03 reset + log; P-04 fresh state.
async function reset(c, { w, h, dpr = 1, mobile = false, media = '', features = [], cpu = 1, touch = false, noScript = false, origin = ORIGIN } = {}) {
  await c.cmd('Page.enable'); await c.cmd('Runtime.enable'); await c.cmd('Network.enable'); await c.cmd('Log.enable');
  await c.cmd('Network.setBlockedURLs', { urls: [] });
  await c.cmd('Network.setCacheDisabled', { cacheDisabled: true });
  await c.cmd('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  const feats = [{ name: 'prefers-reduced-motion', value: 'no-preference' }, { name: 'forced-colors', value: 'none' }];
  for (const f of features) { const i = feats.findIndex((x) => x.name === f.name); if (i >= 0) feats[i] = f; else feats.push(f); }
  await c.cmd('Emulation.setEmulatedMedia', { media, features: feats });
  await c.cmd('Emulation.setTouchEmulationEnabled', { enabled: touch });
  await c.cmd('Emulation.setCPUThrottlingRate', { rate: cpu });
  await c.cmd('Emulation.setScriptExecutionDisabled', { value: noScript });
  if (w) await c.cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile });
  try { await c.cmd('Storage.clearDataForOrigin', { origin, storageTypes: 'all' }); } catch {}
  return { blockedURLs: [], network: 'no throttling', cache: 'disabled', media: media || 'screen', features: feats, touch, cpu, noScript, viewport: w ? `${w}x${h}@${dpr}` : 'default' };
}

// Suppress the FEAT-005 nudge (P-04) before any page script runs.
const SUPPRESS_NUDGE = `try{localStorage.setItem('assistant-nudge',JSON.stringify({v:1,at:Date.now(),outcome:'engaged'}))}catch(e){}`;

async function nav(c, url = URL, settle = 1200) {
  const loaded = c.once('Page.loadEventFired');
  await c.cmd('Page.navigate', { url });
  await loaded; await sleep(settle);
}

async function shot(c, file, opts = {}) {
  const r = await c.cmd('Page.captureScreenshot', { format: 'png', ...opts });
  const buf = Buffer.from(r.data, 'base64');
  if (file) fs.writeFileSync(path.join(OUT, file), buf);
  return buf;
}

function write(file, obj) { fs.writeFileSync(path.join(OUT, file), JSON.stringify(obj, null, 2)); }

// Relative luminance / contrast helpers.
const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

module.exports = { BROWSER, ORIGIN, OFF_ORIGIN, PRE_ORIGIN, URL, OUT, sleep, WIDTHS, launch, connect, attach, reset, nav, shot, write, SUPPRESS_NUDGE, lum, contrast };
