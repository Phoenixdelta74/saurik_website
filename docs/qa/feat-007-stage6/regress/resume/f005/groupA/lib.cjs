// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// FEAT-005 Stage 6 group A: shared CDP harness (Chrome stable preferred, Edge fallback).
// Fresh --user-data-dir per launch. Debug ports must be in 9601-9699.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const BROWSER = fs.existsSync(CHROME) ? CHROME : EDGE;
const ORIGIN = process.env.ORIGIN || 'http://127.0.0.1:4290';
const URL = ORIGIN + '/';
const OUT = __dirname;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WIDTHS = [[360, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900]];

async function launch(port, { headed = false, extra = [] } = {}) {
  if (port < 9601 || port > 9699) throw new Error('port outside 9601-9699'); for (const host of ['127.0.0.1', '[::1]']) { let busy = false; try { await fetch('http://' + host + ':' + port + '/json/version', { signal: AbortSignal.timeout(500) }); busy = true; } catch {} if (busy) return launch(port + 1, { headed, extra }); }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'f005-ga-'));
  const args = [`--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', ...extra, 'about:blank'];
  if (!headed) args.unshift('--headless=new');
  else args.unshift('--disable-features=CalculateNativeWinOcclusion', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--window-size=1500,1000');
  const proc = spawn(BROWSER, args, { stdio: 'ignore' });
  let version;
  for (let i = 0; i < 60; i++) {
    try { version = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).Browser; break; } catch { await sleep(250); }
  }
  if (!version) { proc.kill(); throw new Error('browser did not start on ' + port); }
  const close = async () => { proc.kill(); await sleep(600); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} };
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
    if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 400));
    return r.result.value;
  };
  const once = (method) => new Promise((r) => listeners.push((m) => m.method === method && r(m.params)));
  return { ws, cmd, ev, on: (fn) => listeners.push(fn), once };
}

async function connect(port) {
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = targets.find((t) => t.type === 'page');
  const c = await attach(page.webSocketDebuggerUrl);
  c.targetId = page.id;
  return c;
}

// P-03 reset + log. features: extra media features. Returns the logged state.
async function reset(c, { w, h, dpr = 1, mobile = false, media = '', features = [], cpu = 1, touch = false } = {}) {
  await c.cmd('Page.enable'); await c.cmd('Runtime.enable'); await c.cmd('Network.enable');
  await c.cmd('Network.setBlockedURLs', { urls: [] });
  await c.cmd('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  const feats = [{ name: 'prefers-reduced-motion', value: 'no-preference' }, { name: 'forced-colors', value: 'none' }];
  for (const f of features) { const i = feats.findIndex((x) => x.name === f.name); if (i >= 0) feats[i] = f; else feats.push(f); }
  await c.cmd('Emulation.setEmulatedMedia', { media, features: feats });
  await c.cmd('Emulation.setTouchEmulationEnabled', { enabled: touch });
  await c.cmd('Emulation.setCPUThrottlingRate', { rate: cpu });
  await c.cmd('Emulation.setScriptExecutionDisabled', { value: false });
  if (w) await c.cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile });
  await c.cmd('Storage.clearDataForOrigin', { origin: ORIGIN, storageTypes: 'all' });
  return { blockedURLs: [], network: 'no throttling', media: media || 'screen', features: feats, touch, cpu, viewport: w ? `${w}x${h}@${dpr}` : 'default' };
}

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

// Expression returning drift animation states (layer subtree only).
const ANIMS = `(()=>{const l=document.querySelector('.living-bg');return l?l.getAnimations({subtree:true}).map(a=>({name:a.animationName,play:a.playState})):null})()`;

module.exports = { BROWSER, ORIGIN, URL, OUT, sleep, WIDTHS, launch, connect, attach, reset, nav, shot, write, ANIMS };
