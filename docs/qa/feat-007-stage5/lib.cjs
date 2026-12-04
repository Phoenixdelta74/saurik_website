// FEAT-007 Stage 5 (T-12, ui-ux-designer): headless Edge CDP helper (derived from docs/qa/feat-006-stage5/cdp-lib.cjs).
// Fresh Edge profile per launch; device scale factor 1; cache disabled.
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const NEW = process.env.F007_NEW || 'http://127.0.0.1:4211';      // built default dist (FEAT-007)
const REF = process.env.F007_REF || 'http://127.0.0.1:4213';      // FEAT-006 Gate B preview build (pre-V1, flag on)
const BEFORE = process.env.F007_BEFORE || 'http://127.0.0.1:4212'; // T-08 pre-change default dist
const WIDTHS = [[360, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900]];
const OUT = __dirname;
const delay = ms => new Promise(r => setTimeout(r, ms));

async function launch(port, extraArgs = []) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), `f007-s5-${port}-`));
  const proc = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--force-device-scale-factor=1', ...extraArgs, 'about:blank'],
  { stdio: 'ignore' });
  let target;
  for (let i = 0; i < 60 && !target; i++) {
    await delay(200);
    try { target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json(); } catch { /* not up yet */ }
  }
  if (!target) throw Error('Edge did not expose CDP');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => { ws.onopen = r; });
  let id = 0; const pending = new Map(); const listeners = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } else if (m.method) listeners.forEach(f => f(m));
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const n = ++id; pending.set(n, m => (m.error ? reject(Error(`${method}: ${JSON.stringify(m.error)}`)) : resolve(m.result)));
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  const ev = async expression => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw Error(`eval: ${JSON.stringify(r.exceptionDetails).slice(0, 500)}`);
    return r.result.value;
  };
  const close = async () => { try { ws.close(); } catch { /* ignore */ } proc.kill(); await delay(400); try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* locked */ } };
  await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Emulation.setScrollbarsHidden', { hidden: true });
  return { send, ev, close, on: f => listeners.push(f) };
}

async function open(s, w, h, url, { features = [], wait = 1500 } = {}) {
  await s.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await s.send('Emulation.setEmulatedMedia', { media: '', features });
  await s.send('Page.navigate', { url });
  await delay(900);
  await s.ev('localStorage.clear();sessionStorage.clear()');
  await s.send('Page.navigate', { url });
  await delay(wait);
  await s.ev('document.fonts.ready.then(()=>1)');
}

const shot = async (s, file, opts = {}) => fs.writeFileSync(path.join(OUT, file), Buffer.from((await s.send('Page.captureScreenshot', { format: 'png', ...opts })).data, 'base64'));

const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const rgb = s => s.match(/[\d.]+/g).slice(0, 3).map(Number);

async function platformFonts(s, selector) {
  await s.send('DOM.enable'); await s.send('CSS.enable');
  const { root } = await s.send('DOM.getDocument', { depth: -1 });
  const { nodeId } = await s.send('DOM.querySelector', { nodeId: root.nodeId, selector });
  if (!nodeId) return null;
  const pf = await s.send('CSS.getPlatformFontsForNode', { nodeId });
  return pf.fonts.map(f => `${f.familyName} x${f.glyphCount}`);
}

module.exports = { launch, open, shot, delay, ratio, rgb, platformFonts, WIDTHS, NEW, REF, BEFORE, OUT };
