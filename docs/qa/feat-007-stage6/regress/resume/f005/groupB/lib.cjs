// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// FEAT-005 Stage 6 group B shared CDP harness (Chrome stable, fresh profile per launch, ports 9701-9799).
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const ORIGIN = process.env.F005_ORIGIN || 'http://127.0.0.1:4290';
const URL = ORIGIN + '/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let nextPort = Number(process.env.F005_PORT_BASE || 9710);
const WIDTHS = [[360, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900]];

async function launch({ headed = false } = {}) {
  const port = nextPort++;
  if (port > 9739) throw new Error('port range exhausted'); for (const host of ['127.0.0.1', '[::1]']) { let busy = false; try { await fetch('http://' + host + ':' + port + '/json/version', { signal: AbortSignal.timeout(500) }); busy = true; } catch {} if (busy) { return launch(...arguments); } }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'f005-gb-'));
  const args = [`--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--window-size=1500,1000', 'about:blank'];
  if (!headed) args.unshift('--headless=new');
  const proc = spawn(CHROME, args, { stdio: 'ignore' });
  let version;
  for (let i = 0; i < 60; i++) { try { version = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).Browser; break; } catch { await sleep(200); } }
  if (!version) throw new Error('Chrome did not start');
  const close = async () => { proc.kill(); await sleep(400); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} };
  return { port, version, close };
}

async function attach(port, wsUrl) {
  if (!wsUrl) {
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    wsUrl = targets.find((t) => t.type === 'page').webSocketDebuggerUrl;
  }
  const ws = new WebSocket(wsUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pending = new Map(); const listeners = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); }
    else listeners.forEach((fn) => fn(m));
  };
  const cmd = (method, params = {}) => new Promise((resolve, reject) => { const n = ++id; pending.set(n, { resolve, reject }); ws.send(JSON.stringify({ id: n, method, params })); });
  const ev = async (expr) => { const r = await cmd('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
  return { ws, cmd, ev, on: (fn) => listeners.push(fn) };
}

// Page-side timeline: performance.now() stamps of nudge state and visibility changes.
const PROBE = `(() => {
  window.__qa = { log: [], timeOrigin: performance.timeOrigin };
  const snap = () => {
    const n = document.querySelector('.pv-nudge');
    const vis = n ? (n.dataset.state || '') : 'absent';
    const r = n && n.getBoundingClientRect();
    return { vis, rect: r ? [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] : null };
  };
  let last = '';
  const record = (why) => { const s = snap(); const k = s.vis; if (k !== last) { last = k; window.__qa.log.push({ t: Math.round(performance.now()), why, state: k, scrollY: Math.round(scrollY) }); } };
  const start = () => { new MutationObserver(() => record('mut')).observe(document.documentElement, { subtree: true, attributes: true, childList: true, characterData: true }); record('init'); };
  if (document.documentElement) start(); else document.addEventListener('DOMContentLoaded', start);
})();`;

async function setup(c, { w, h, dpr = 1, mobile = false, reduce = false, probe = true, extraScripts = [] }) {
  const { cmd } = c;
  await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable');
  const state = {};
  await cmd('Network.setBlockedURLs', { urls: [] }); state.blocked = [];
  await cmd('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); state.net = 'none';
  const media = [{ name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }, { name: 'forced-colors', value: 'none' }];
  await cmd('Emulation.setEmulatedMedia', { media: '', features: media }); state.media = media;
  await cmd('Emulation.setTouchEmulationEnabled', { enabled: mobile }); state.touch = mobile;
  await cmd('Emulation.setCPUThrottlingRate', { rate: 1 }); state.cpu = 1;
  await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile });
  await cmd('Storage.clearDataForOrigin', { origin: ORIGIN, storageTypes: 'all' }); state.storage = 'cleared';
  if (probe) { await cmd('Page.addScriptToEvaluateOnNewDocument', { source: PROBE }); await cmd('Page.addScriptToEvaluateOnNewDocument', { source: SAMPLER }); }
  for (const s of extraScripts) await cmd('Page.addScriptToEvaluateOnNewDocument', { source: s });
  return state;
}

async function navigate(c, url = URL) {
  const loaded = new Promise((r) => c.on((m) => m.method === 'Page.loadEventFired' && r()));
  await c.cmd('Page.navigate', { url });
  await loaded;
}

async function key(c, k) {
  const map = { Enter: ['Enter', 13, '\r'], Escape: ['Escape', 27], Tab: ['Tab', 9], Space: [' ', 32, ' '] };
  const [kk, code, text] = map[k];
  const codeName = k === 'Space' ? 'Space' : k;
  await c.cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: kk, code: codeName, windowsVirtualKeyCode: code, ...(text ? { text } : {}) });
  await c.cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: kk, code: codeName, windowsVirtualKeyCode: code });
}

const now = (c) => c.ev('Math.round(performance.now())');
async function waitFor(c, expr, timeout = 15000, step = 100) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) { if (await c.ev(expr)) return true; await sleep(step); }
  return false;
}
const VISIBLE = `(document.querySelector('.pv-nudge')?.dataset.state === 'visible')`;
const writeJson = (file, obj) => fs.writeFileSync(path.join(__dirname, file), JSON.stringify(obj, null, 2));
async function shot(c, file) { const r = await c.cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(__dirname, file), Buffer.from(r.data, 'base64')); }

module.exports = { CHROME, ORIGIN, URL, WIDTHS, sleep, launch, attach, setup, navigate, key, now, waitFor, VISIBLE, writeJson, shot };

// Page-side 100 ms sampler of every FR-06 / FR-11 input (injected on new document; start with __qa.startSampling()).
const SAMPLER = `(() => {
  const R = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
  const isText = (el) => !!el && (el.isContentEditable || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || (el.tagName === 'INPUT' && !['button','submit','reset','checkbox','radio','range','color','file','image'].includes(el.type)));
  const desc = (el) => !el ? null : (el === document.body ? 'body' : el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : '') + (el.getAttribute('aria-label') ? '[' + el.getAttribute('aria-label') + ']' : '') + (el.textContent ? '{' + el.textContent.trim().slice(0, 30) + '}' : ''));
  window.__qaSample = () => {
    const n = document.querySelector('.pv-nudge'); const chatAside = document.querySelector('.pv-fab--chat'); const waAside = document.querySelector('.pv-fab--whatsapp');
    const anims = chatAside ? chatAside.getAnimations({ subtree: true }) : [];
    return { t: Math.round(performance.now()), sy: Math.round(scrollY), path: location.pathname, st: n ? n.dataset.state : 'absent', nr: n && n.dataset.state === 'visible' ? R(n) : null,
      lo: chatAside ? getComputedStyle(chatAside).opacity : null, rev: chatAside ? chatAside.dataset.revealed : null, lr: R(chatAside && chatAside.querySelector('.pv-fab-launcher')),
      vis: document.visibilityState, chat: !!document.querySelector('[role=dialog][aria-label="Saurik AI Advisor"]'), wa: !!document.querySelector('#pv-whatsapp-popover, .pv-fab-popover'),
      tf: isText(document.activeElement), av: [...document.querySelectorAll('.hero .actions, .hero ul.division-cards, [data-nudge-avoid]')].map(R), war: R(waAside && waAside.querySelector('.pv-fab-launcher')),
      iw: innerWidth, ih: innerHeight, cw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth, ae: desc(document.activeElement),
      an: anims.map((a) => (a.animationName || a.transitionProperty || a.constructor.name) + ':' + a.playState) };
  };
  window.__qaSamples = [];
  window.__qaStartSampling = (ms = 100) => { if (window.__qaTimer) return; window.__qaSamples.push(window.__qaSample()); window.__qaTimer = setInterval(() => window.__qaSamples.push(window.__qaSample()), ms); };
  window.__qaStopSampling = () => { clearInterval(window.__qaTimer); window.__qaTimer = null; };
})();`;
const inter = (a, b) => !!a && !!b && Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;
// Run until the page clock reaches t ms (performance.now since navigation start), then evaluate expr page-side and return its value with the stamp.
const atPageTime = (c, t, expr) => c.ev(`new Promise(r=>setTimeout(()=>{const v=(${expr});r({t:Math.round(performance.now()),v})},Math.max(0,${t}-performance.now())))`);
const samples = (c) => c.ev('window.__qaSamples');
module.exports.SAMPLER = SAMPLER; module.exports.inter = inter; module.exports.atPageTime = atPageTime; module.exports.samples = samples;

// Load a fresh page and bring up the bubble: instant scroll at page t=1.5 s (600 px at 360, 400 px at 390, so the hero is clear, see tc10-deferral), wait for VISIBLE.
async function bubble(c, w, { scrollY } = {}) {
  await navigate(c);
  await atPageTime(c, 1500, `scrollTo({top:${scrollY ?? (w <= 360 ? 750 : w < 768 ? 550 : 200)},behavior:'instant'})`);
  if (!(await waitFor(c, VISIBLE, 9000))) throw new Error('bubble did not appear');
  const log = await c.ev('window.__qa.log');
  return log.find((e) => e.state === 'visible');
}
async function axName(c, selector) {
  const { root } = await c.cmd('DOM.getDocument', { depth: 0 });
  const { nodeId } = await c.cmd('DOM.querySelector', { nodeId: root.nodeId, selector });
  if (!nodeId) return null;
  const { nodes } = await c.cmd('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false });
  const n = nodes[0]; return { role: n.role && n.role.value, name: n.name && n.name.value };
}
async function click(c, selector) {
  const r = await c.ev(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);
  for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await c.cmd('Input.dispatchMouseEvent', { type, x: r[0], y: r[1], button: 'left', clickCount: 1 });
  return r;
}
const STATE = `(()=>{const s=__qaSample();return {t:s.t,st:s.st,chat:s.chat,wa:s.wa,an:s.an,ae:s.ae,store:(()=>{try{return localStorage.getItem('assistant-nudge')}catch(e){return 'ERR'}})()}})()`;
module.exports.bubble = bubble; module.exports.axName = axName; module.exports.click = click; module.exports.STATE = STATE;
