// FEAT-007 stage 6 (T-13) CDP harness, adapted from docs/qa/feat-006-v1-stage6/lib.cjs.
// Chrome stable, fresh --user-data-dir per launch, CDP ports 9500-9559 (TC-04 regression re-runs use 9601-9699), busy-port check.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const BROWSER = fs.existsSync(CHROME) ? CHROME : EDGE;


const ORIGIN = process.env.ORIGIN || 'http://127.0.0.1:4290'; // repo dist/ (default build, post-change)
const OFF_ORIGIN = ORIGIN;
const PRE_ORIGIN = process.env.PRE_ORIGIN || 'http://127.0.0.1:4291'; // %TEMP%saurik-feat007-beforedist (T-08 pre-change default build)
const URL = ORIGIN + '/';
const OUT = process.env.OUT || __dirname;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WIDTHS = [[360, 640, 1], [390, 844, 2], [768, 1024, 1], [1024, 768, 1], [1440, 900, 1]];
let nextPort = 9500 + Math.floor(Math.random() * 20);

async function launch({ headed = false, extra = [] } = {}) {
  const port = nextPort++;
  if (port > 9559) throw new Error('port range exhausted');
  // Refuse a port that already answers on IPv4 or IPv6 (another agent's browser): never drive someone else's tab.
  for (const host of ['127.0.0.1', '[::1]']) { try { await fetch(`http://${host}:${port}/json/version`, { signal: AbortSignal.timeout(500) }); return launch({ headed, extra }); } catch {} }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'f007-qa-'));
  const args = [`--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', ...extra, 'about:blank'];
  if (!headed) args.unshift('--headless=new');
  const proc = spawn(BROWSER, args, { stdio: 'ignore' });
  let version;
  for (let i = 0; i < 60; i++) {
    try { version = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).Browser; break; } catch { await sleep(250); }
  }
  if (!version) { proc.kill(); throw new Error('browser did not start on ' + port); }
  const want = BROWSER === CHROME ? /Chrome\// : /Edg\//;
  if (!want.test(version) || /Edg\//.test(version) !== (BROWSER === EDGE)) { proc.kill(); throw new Error('port ' + port + ' answered with ' + version + ', not the launched browser'); }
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


// ---- V1 additions ----
const zlib = require('node:zlib');
// Minimal PNG decoder for Chrome screenshots (8-bit RGB/RGBA, non-interlaced). Returns {w,h,ch,data}.
function decodePNG(buf) {
  let p = 8; let w, h, ct; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p); const type = buf.toString('ascii', p + 4, p + 8); const d = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); if (d[8] !== 8 || d[12] !== 0) throw new Error('unsupported png'); ct = d[9]; }
    else if (type === 'IDAT') idat.push(d); else if (type === 'IEND') break;
    p += 12 + len;
  }
  const ch = ct === 6 ? 4 : ct === 2 ? 3 : null; if (!ch) throw new Error('png colour type ' + ct);
  const raw = zlib.inflateSync(Buffer.concat(idat)); const stride = w * ch; const out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)]; const src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? out[y * stride + x - ch] : 0; const b = y ? out[(y - 1) * stride + x] : 0; const cc = y && x >= ch ? out[(y - 1) * stride + x - ch] : 0;
      let v = src[x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pp = a + b - cc; const pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - cc); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : cc; }
      out[y * stride + x] = v & 255;
    }
  }
  return { w, h, ch, data: out };
}
// Lightest pixel (max relative luminance) in a box (image pixel coordinates), optionally excluding an inner box (ring).
function lightest(img, box, inner) {
  let best = -1, rgb = null;
  const x0 = Math.max(0, Math.floor(box.x)), y0 = Math.max(0, Math.floor(box.y)), x1 = Math.min(img.w, Math.ceil(box.x + box.w)), y1 = Math.min(img.h, Math.ceil(box.y + box.h));
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (inner && x >= inner.x && x < inner.x + inner.w && y >= inner.y && y < inner.y + inner.h) continue;
    const i = (y * img.w + x) * img.ch; const c = [img.data[i], img.data[i + 1], img.data[i + 2]]; const l = lum(c);
    if (l > best) { best = l; rgb = c; }
  }
  return { lum: best, rgb };
}
const VSTATE = `(()=>{const v=document.querySelector('.lower-closing video, [data-closing-media] video');const m=document.querySelector('[data-closing-media]');const t=document.querySelector('.closing-video-toggle');
  return {video:!!v,paused:v?v.paused:null,t:v?+v.currentTime.toFixed(3):null,readyState:v?v.readyState:null,networkState:v?v.networkState:null,currentSrc:v?v.currentSrc.split('/').pop():null,error:v&&v.error?v.error.code:null,
  mediaState:m?m.getAttribute('data-state'):null,videoVis:v?getComputedStyle(v).visibility:null,toggle:!!t,pressed:t?t.getAttribute('aria-pressed'):null,toggleDisplay:t?getComputedStyle(t).display:null}})()`;
async function vstate(c) { return c.ev(VSTATE); }
// Scroll in 300 px steps until the S-6 band is fully in view (or the page end).
async function scrollToS6(c, step = 300, pause = 120) {
  for (let i = 0; i < 200; i++) {
    const r = await c.ev(`(()=>{const s=document.querySelector('.lower-closing');const r=s.getBoundingClientRect();return {top:r.top,bottom:r.bottom,ih:innerHeight,end:scrollY+innerHeight>=document.documentElement.scrollHeight-1}})()`);
    if ((r.top >= 0 && r.bottom <= r.ih) || r.end) return r;
    await c.ev(`scrollBy(0,${step})`); await sleep(pause);
  }
}
async function centreS6(c) { await c.ev(`(()=>{const s=document.querySelector('.lower-closing');const r=s.getBoundingClientRect();scrollTo({top:scrollY+r.top+r.height/2-innerHeight/2,behavior:'instant'})})()`); await sleep(300); }
// Collect network requests (PV-05).
function netlog(c) {
  const reqs = new Map();
  c.on((m) => {
    const p = m.params || {};
    if (m.method === 'Network.requestWillBeSent') reqs.set(p.requestId, { url: p.request.url, t: Date.now(), bytes: 0, status: null, range: p.request.headers.Range || p.request.headers.range || null, scrollY: null });
    else if (m.method === 'Network.responseReceived' && reqs.has(p.requestId)) reqs.get(p.requestId).status = p.response.status;
    else if (m.method === 'Network.dataReceived' && reqs.has(p.requestId)) reqs.get(p.requestId).dataBytes = (reqs.get(p.requestId).dataBytes || 0) + p.encodedDataLength + p.dataLength * 0;
    else if (m.method === 'Network.loadingFinished' && reqs.has(p.requestId)) reqs.get(p.requestId).bytes = p.encodedDataLength;
    else if (m.method === 'Network.loadingFailed' && reqs.has(p.requestId)) { const r = reqs.get(p.requestId); r.failed = p.errorText; r.blocked = p.blockedReason || null; }
  });
  return {
    all: () => [...reqs.values()],
    clear: () => reqs.clear(),
    video: () => [...reqs.values()].filter((r) => /closing-band-1280x400\.(webm|mp4)/.test(r.url)),
    poster: () => [...reqs.values()].filter((r) => /closing-band-poster-1280x400/.test(r.url)),
    bytesOf: (list) => list.reduce((s, r) => s + Math.max(r.bytes || 0, r.dataBytes || 0), 0),
  };
}
const TAB = { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 };
async function key(c, k, shift = false) {
  const map = { Tab: TAB, Enter: { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13, text: '\r' }, Space: { key: ' ', code: 'Space', windowsVirtualKeyCode: 32, nativeVirtualKeyCode: 32, text: ' ' } };
  const d = { ...map[k], modifiers: shift ? 8 : 0 };
  await c.cmd('Input.dispatchKeyEvent', { type: 'keyDown', ...d }); await c.cmd('Input.dispatchKeyEvent', { type: 'keyUp', ...d });
}
// Init scripts registered here are removed by clearInit (Lesson 006).
async function addInit(c, source) { const r = await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source }); (c.inits = c.inits || []).push(r.identifier); return r.identifier; }
async function clearInit(c) { for (const id of c.inits || []) { try { await c.cmd('Page.removeScriptToEvaluateOnNewDocument', { identifier: id }); } catch {} } c.inits = []; }
// Fresh scenario: about:blank, remove init scripts, then reset (Lesson 006).
async function fresh(c, opts) { await clearInit(c); const l = c.once('Page.loadEventFired'); await c.cmd('Page.navigate', { url: 'about:blank' }); await l.catch(() => {}); c.console.length = 0; c.exceptions.length = 0; return reset(c, opts); }

module.exports = { BROWSER, ORIGIN, OFF_ORIGIN, PRE_ORIGIN, URL, OUT, sleep, WIDTHS, launch, connect, attach, reset, nav, shot, write, SUPPRESS_NUDGE, lum, contrast,
  decodePNG, lightest, VSTATE, vstate, scrollToS6, centreS6, netlog, TAB, key, addInit, clearInit, fresh };
