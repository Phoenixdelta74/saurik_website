// FEAT-008 Stage 6 (T-13) CDP harness. Based on docs/qa/feat-006-v1-stage6/lib.cjs with QA lessons 004, 006, 007, 008:
// headless Edge, fresh --user-data-dir per launch, ports 9740-9799 (designer seen on 9631/9632), busy-port refusal,
// browser identity check, deadlines on every CDP call, init scripts removed between scenarios.
// Origins: B1 = repo dist/ via `npm.cmd run preview` on 4300; B0 = %TEMP%\saurik-feat008-before\dist on 4301;
// B-DR = %TEMP%\saurik-feat008-dryrun\dist on 4302 (both B0 and B-DR via `vite preview --outDir`, same clean-URL plugin).
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const { spawn } = require('node:child_process');

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const B1 = process.env.B1 || 'http://127.0.0.1:4300';
const B0 = process.env.B0 || 'http://127.0.0.1:4301';
const BDR = process.env.BDR || 'http://127.0.0.1:4302';
const OUT = process.env.OUT || __dirname;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const V5 = [[360, 800], [390, 800], [768, 900], [1024, 900], [1440, 900]];
let nextPort = 9740 + Math.floor(Math.random() * 30);

const deadline = (p, ms, what) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error('deadline ' + ms + 'ms: ' + what)), ms))]);

async function launch({ extra = [] } = {}) {
  const port = nextPort++;
  if (port > 9799) throw new Error('port range exhausted');
  for (const host of ['127.0.0.1', '[::1]']) { try { await fetch(`http://${host}:${port}/json/version`, { signal: AbortSignal.timeout(500) }); return launch({ extra }); } catch {} }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'f008-qa-'));
  const args = ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', '--disable-features=msEdgeSidebarV2,EdgeCollections', ...extra, 'about:blank'];
  const proc = spawn(EDGE, args, { stdio: 'ignore' });
  let version;
  for (let i = 0; i < 80; i++) {
    try { version = (await (await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(1000) })).json()).Browser; break; } catch { await sleep(250); }
  }
  if (!version) { proc.kill(); throw new Error('browser did not start on ' + port); }
  if (!/Edg\//.test(version)) { proc.kill(); throw new Error('port ' + port + ' answered with ' + version + ', not the launched Edge'); }
  const close = async () => { try { proc.kill(); } catch {} await sleep(300); try { require('node:child_process').execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'kill-profile.ps1'), '-Marker', path.basename(dir)], { stdio: 'ignore', timeout: 30000 }); } catch {} await sleep(300); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} };
  return { proc, dir, version, port, close };
}

async function attach(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await deadline(new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }), 10000, 'ws open');
  let id = 0; const pending = new Map(); const listeners = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); }
    else listeners.forEach((fn) => fn(m));
  };
  const cmd = (method, params = {}, ms = 30000) => deadline(new Promise((resolve, reject) => { const n = ++id; pending.set(n, { resolve, reject }); ws.send(JSON.stringify({ id: n, method, params })); }), ms, method);
  const ev = async (expr) => {
    const r = await cmd('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 600));
    return r.result.value;
  };
  const once = (method, ms = 20000) => { const p = new Promise((r, j) => { const t = setTimeout(() => j(new Error('timeout ' + method)), ms); listeners.push((m) => { if (m.method === method) { clearTimeout(t); r(m.params); } }); }); p.catch(() => {}); return p; };
  return { ws, cmd, ev, on: (fn) => listeners.push(fn), once };
}

async function open(opts) {
  const b = await launch(opts);
  const targets = await (await fetch(`http://127.0.0.1:${b.port}/json/list`)).json();
  const page = targets.find((t) => t.type === 'page');
  const c = await attach(page.webSocketDebuggerUrl);
  c.browser = b; c.console = []; c.exceptions = []; c.inits = [];
  c.on((m) => {
    if (m.method === 'Runtime.consoleAPICalled') c.console.push({ type: m.params.type, text: m.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300) });
    if (m.method === 'Runtime.exceptionThrown') c.exceptions.push(JSON.stringify(m.params.exceptionDetails).slice(0, 400));
    if (m.method === 'Log.entryAdded') c.console.push({ type: 'log-' + m.params.entry.level, text: (m.params.entry.text || '').slice(0, 300), url: m.params.entry.url });
  });
  c.close = async () => { try { c.ws.close(); } catch {} await b.close(); };
  return c;
}

// Fresh scenario (lessons 004, 006): about:blank, remove init scripts, reset every emulation, clear storage, log state.
async function fresh(c, { w = 1440, h = 900, dpr = 1, mobile = false, features = [], touch = false, noScript = false, blocked = [], cacheDisabled = true, origin = B1 } = {}) {
  for (const id of c.inits) { try { await c.cmd('Page.removeScriptToEvaluateOnNewDocument', { identifier: id }); } catch {} }
  c.inits = [];
  await c.cmd('Page.enable'); await c.cmd('Runtime.enable'); await c.cmd('Network.enable'); await c.cmd('Log.enable'); await c.cmd('DOM.enable'); await c.cmd('CSS.enable').catch(() => {});
  const l = c.once('Page.loadEventFired', 8000); await c.cmd('Page.navigate', { url: 'about:blank' }); await l.catch(() => {});
  await c.cmd('Network.setBlockedURLs', { urls: blocked });
  await c.cmd('Network.setCacheDisabled', { cacheDisabled });
  await c.cmd('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  const feats = [{ name: 'prefers-reduced-motion', value: 'no-preference' }, { name: 'forced-colors', value: 'none' }];
  for (const f of features) { const i = feats.findIndex((x) => x.name === f.name); if (i >= 0) feats[i] = f; else feats.push(f); }
  await c.cmd('Emulation.setEmulatedMedia', { media: '', features: feats });
  await c.cmd('Emulation.setTouchEmulationEnabled', { enabled: touch });
  await c.cmd('Emulation.setScriptExecutionDisabled', { value: noScript });
  await c.cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile });
  for (const o of [B1, B0, BDR]) { try { await c.cmd('Storage.clearDataForOrigin', { origin: o, storageTypes: 'all' }); } catch {} }
  c.console.length = 0; c.exceptions.length = 0;
  return { blocked, cacheDisabled, features: feats, touch, noScript, viewport: `${w}x${h}@${dpr}`, origin };
}

async function addInit(c, source) { const r = await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source }); c.inits.push(r.identifier); return r.identifier; }

async function nav(c, url, settle = 1000) {
  // Load event, with a readyState poll as fallback (a same-document or racing navigation may not fire it).
  let fired = false; const loaded = c.once('Page.loadEventFired', 20000).then(() => { fired = true; }).catch(() => {});
  await c.cmd('Page.navigate', { url });
  for (let i = 0; i < 200 && !fired; i++) {
    await sleep(100);
    try { const s = await c.ev(`document.readyState+'|'+location.href`); if (i > 5 && s.startsWith('complete|') && s.slice(9).split('#')[0] === url.split('#')[0]) break; } catch {}
  }
  if (!fired) await Promise.race([loaded, sleep(500)]);
  await sleep(settle);
}

async function shot(c, file, opts = {}) {
  const r = await c.cmd('Page.captureScreenshot', { format: 'png', ...opts }, 60000);
  const buf = Buffer.from(r.data, 'base64');
  if (file) fs.writeFileSync(path.join(OUT, file), buf);
  return buf;
}
function write(file, obj) { fs.writeFileSync(path.join(OUT, file), JSON.stringify(obj, null, 2)); }

const KEYS = {
  Tab: { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 },
  Enter: { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' },
  Space: { key: ' ', code: 'Space', windowsVirtualKeyCode: 32, text: ' ' },
  ArrowRight: { key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 },
  ArrowLeft: { key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 },
  ArrowDown: { key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 },
  Escape: { key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 },
};
async function key(c, k, shift = false) {
  const d = { ...KEYS[k], nativeVirtualKeyCode: KEYS[k].windowsVirtualKeyCode, modifiers: shift ? 8 : 0 };
  const { text, ...up } = d;
  await c.cmd('Input.dispatchKeyEvent', { type: 'keyDown', ...d }); await c.cmd('Input.dispatchKeyEvent', { type: 'keyUp', ...up });
  await sleep(60);
}
async function click(c, x, y) {
  await c.cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await c.cmd('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await c.cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  await sleep(150);
}
// Scroll an element to the viewport centre and real-click its centre.
async function clickSel(c, sel) {
  const r = await c.ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;e.scrollIntoView({block:'center',behavior:'instant'});const b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()`);
  if (!r) throw new Error('no element ' + sel);
  await sleep(150); await click(c, r.x, r.y); return r;
}

function netlog(c) {
  const reqs = new Map();
  c.on((m) => {
    const p = m.params || {};
    if (m.method === 'Network.requestWillBeSent') reqs.set(p.requestId, { url: p.request.url, type: p.type, status: null });
    else if (m.method === 'Network.responseReceived' && reqs.has(p.requestId)) { reqs.get(p.requestId).status = p.response.status; reqs.get(p.requestId).mime = p.response.mimeType; }
    else if (m.method === 'Network.loadingFinished' && reqs.has(p.requestId)) reqs.get(p.requestId).bytes = p.encodedDataLength;
    else if (m.method === 'Network.loadingFailed' && reqs.has(p.requestId)) { const r = reqs.get(p.requestId); r.failed = p.errorText; r.blocked = p.blockedReason || null; }
  });
  return { all: () => [...reqs.values()], clear: () => reqs.clear() };
}

const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

function decodePNG(buf) {
  let p = 8; let w, h, ct; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p); const type = buf.toString('ascii', p + 4, p + 8); const d = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; } else if (type === 'IDAT') idat.push(d); else if (type === 'IEND') break;
    p += 12 + len;
  }
  const ch = ct === 6 ? 4 : 3; const raw = zlib.inflateSync(Buffer.concat(idat)); const stride = w * ch; const out = Buffer.alloc(h * stride);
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
function px(img, x, y) { const i = (Math.round(y) * img.w + Math.round(x)) * img.ch; return [img.data[i], img.data[i + 1], img.data[i + 2]]; }

module.exports = { EDGE, B1, B0, BDR, OUT, sleep, V5, launch, open, fresh, addInit, nav, shot, write, key, click, clickSel, netlog, lum, contrast, decodePNG, px, deadline };
