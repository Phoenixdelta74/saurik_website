// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// FEAT-005 Stage 6 group C: shared CDP harness (fresh browser profile per launch, debugging ports 9801-9899).
// P-03 reset is applied by setup(). Local chat harness (P-06) forwards /api/chat to the repo's api/chat.js
// in a child Node process (api-harness.cjs) started with every provider key removed from the environment.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const BROWSER = fs.existsSync(CHROME) ? CHROME : EDGE;
const ORIGIN = process.env.F005_ORIGIN || 'http://127.0.0.1:4290';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let nextPort = Number(process.env.F005_PORT_BASE || 9760);

async function launch({ headed = false } = {}) {
  const port = nextPort++;
  if (port > 9799) throw new Error('debug port range exhausted'); for (const host of ['127.0.0.1', '[::1]']) { let busy = false; try { await fetch('http://' + host + ':' + port + '/json/version', { signal: AbortSignal.timeout(500) }); busy = true; } catch {} if (busy) { return launch(...arguments); } }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'f005-qaC-'));
  const args = [`--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--window-size=1500,1000', 'about:blank'];
  if (!headed) args.unshift('--headless=new');
  if (process.env.F005_HIDE_SCROLLBARS) args.unshift('--hide-scrollbars');
  const proc = spawn(BROWSER, args, { stdio: 'ignore' });
  let version;
  for (let i = 0; i < 60; i++) {
    try { version = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).Browser; break; } catch { await sleep(200); }
  }
  if (!version) throw new Error('browser did not start');
  const close = async () => { try { proc.kill(); } catch {} await sleep(600); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} };
  return { port, version, close };
}

async function attach(port, targetId) {
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = targetId ? list.find((t) => t.id === targetId) : list.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pending = new Map(); const listeners = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); }
    else listeners.forEach((fn) => fn(m));
  };
  const cmd = (method, params = {}) => new Promise((resolve, reject) => { const n = ++id; const to = setTimeout(() => { pending.delete(n); reject(new Error('CDP timeout: ' + method)); }, 45000); pending.set(n, { resolve: (v) => { clearTimeout(to); resolve(v); }, reject: (e) => { clearTimeout(to); reject(e); } }); ws.send(JSON.stringify({ id: n, method, params })); });
  const ev = async (expr) => {
    const r = await cmd('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 400));
    return r.result.value;
  };
  return { ws, cmd, ev, on: (fn) => listeners.push(fn), id: page.id };
}

// P-03 reset + logging. Returns a log object.
async function setup(p, { w = 1440, h = 900, dpr = 1, mobile = false, reduced = false, preload = [] } = {}) {
  const log = { exceptions: [], console: [], requests: [], beacons: [] };
  p.on((m) => {
    if (m.method === 'Runtime.exceptionThrown') log.exceptions.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled') log.console.push(`${m.params.type}: ${m.params.args.map((a) => a.value ?? a.description ?? '').join(' ')}`.slice(0, 300));
    if (m.method === 'Network.requestWillBeSent') log.requests.push({ t: Date.now(), url: m.params.request.url, method: m.params.request.method, type: m.params.type });
  });
  await p.cmd('Page.enable'); await p.cmd('Runtime.enable'); await p.cmd('Network.enable');
  await p.cmd('Network.setBlockedURLs', { urls: [] });
  await p.cmd('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await p.cmd('Emulation.setEmulatedMedia', { media: '', features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }, { name: 'forced-colors', value: 'none' }] });
  await p.cmd('Emulation.setTouchEmulationEnabled', { enabled: mobile });
  await p.cmd('Emulation.setCPUThrottlingRate', { rate: 1 });
  await p.cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile });
  await p.cmd('Storage.clearDataForOrigin', { origin: ORIGIN, storageTypes: 'all' });
  for (const src of preload) await p.cmd('Page.addScriptToEvaluateOnNewDocument', { source: src });
  log.reset = { blockedURLs: [], network: 'online/no throttle', media: { reducedMotion: reduced ? 'reduce' : 'no-preference', forcedColors: 'none', print: 'screen' }, touch: mobile, cpu: 1, viewport: `${w}x${h}@${dpr}` };
  return log;
}

async function nav(p, url) {
  const loaded = new Promise((r) => { const f = (m) => { if (m.method === 'Page.loadEventFired') r(); }; p.on(f); });
  await p.cmd('Page.navigate', { url });
  await Promise.race([loaded, sleep(30000).then(() => { throw new Error('load timeout ' + url); })]);
  const t0 = Date.now();
  // hydration marker
  for (let i = 0; i < 50; i++) { if (await p.ev(`!!document.querySelector('.living-bg[data-state]') || !(location.pathname==='/')`)) break; await sleep(100); }
  return t0;
}

const NUDGE_STATE = `(()=>{const n=document.querySelector('.pv-nudge');if(!n)return {present:false};const cs=getComputedStyle(n);const r=n.getBoundingClientRect();return {present:true,state:n.dataset.state,visible:cs.visibility!=='hidden'&&cs.display!=='none'&&r.width>0&&r.height>0&&!!n.querySelector('button'),text:n.innerText}})()`;

async function waitNudge(p, timeoutMs = 12000) {
  const t = Date.now();
  while (Date.now() - t < timeoutMs) { const s = await p.ev(NUDGE_STATE); if (s.visible) return { ...s, waitedMs: Date.now() - t }; await sleep(100); }
  return null;
}

async function key(p, k, opts = {}) {
  const map = { Enter: { code: 'Enter', vk: 13, text: '\r' }, Tab: { code: 'Tab', vk: 9 }, Escape: { code: 'Escape', vk: 27 }, ' ': { code: 'Space', vk: 32, text: ' ' } };
  const d = map[k];
  await p.cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: d.code, windowsVirtualKeyCode: d.vk, ...(d.text ? { text: d.text } : {}), modifiers: opts.shift ? 8 : 0 });
  await p.cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: d.code, windowsVirtualKeyCode: d.vk, modifiers: opts.shift ? 8 : 0 });
}

async function clickSel(p, sel) {
  const r = await p.ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()`);
  if (!r) throw new Error('no element ' + sel);
  for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await p.cmd('Input.dispatchMouseEvent', { type, x: r.x, y: r.y, button: 'left', clickCount: 1 });
}

// Local harness: start api-harness.cjs child (no provider keys) and intercept /api/chat via CDP Fetch.
let harness;
async function startApiHarness() {
  if (harness) return harness;
  const env = { ...process.env };
  for (const k of Object.keys(env)) if (/API_KEY|OPENAI|OPENROUTER|ANTHROPIC|GROQ|GEMINI|GOOGLE|MISTRAL|DEEPSEEK|TOGETHER|LLM|SUPABASE|MODAL|POSTHOG/i.test(k)) delete env[k];
  const proc = spawn(process.execPath, [path.join(__dirname, 'api-harness.cjs')], { env, stdio: ['ignore', 'pipe', 'inherit'] });
  const port = await new Promise((r, reject) => { proc.once('exit', code => reject(new Error('Local API harness exited with code ' + code))); proc.once('error', reject); proc.stdout.on('data', (d) => { const m = /PORT (\d+)/.exec(String(d)); if (m) r(Number(m[1])); }); });
  harness = { proc, port, stop: () => proc.kill() };
  return harness;
}

async function interceptChat(p, mode, log) {
  // mode: 'harness' | {status:500} ; records each forwarded request/response
  log.chat = [];
  await p.cmd('Fetch.enable', { patterns: [{ urlPattern: '*/api/chat*', requestStage: 'Request' }] });
  p.on(async (m) => {
    if (m.method !== 'Fetch.requestPaused') return;
    const { requestId, request } = m.params;
    if (mode === 'harness') {
      const h = await startApiHarness();
      const res = await fetch(`http://127.0.0.1:${h.port}/api/chat`, { method: request.method, headers: { 'content-type': 'application/json' }, body: request.postData });
      const body = await res.text();
      log.chat.push({ req: request.postData, status: res.status, body: body.slice(0, 2000) });
      await p.cmd('Fetch.fulfillRequest', { requestId, responseCode: res.status, responseHeaders: [{ name: 'content-type', value: res.headers.get('content-type') || 'application/json' }], body: Buffer.from(body).toString('base64') });
    } else {
      log.chat.push({ req: request.postData, status: mode.status, mocked: true });
      await p.cmd('Fetch.fulfillRequest', { requestId, responseCode: mode.status, responseHeaders: [{ name: 'content-type', value: 'application/json' }], body: Buffer.from(JSON.stringify({ error: 'mocked failure' })).toString('base64') });
    }
  });
}

// Speech / mic / media / beacon spies (injected before any page script).
const SPY = `(()=>{const s=window.__spy={speak:0,recStart:0,gum:0,play:0,beacon:[],events:[]};
try{const o=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=function(u){s.speak++;s.events.push('speak@'+performance.now());return o(u)}}catch(e){}
for(const n of ['SpeechRecognition','webkitSpeechRecognition']){const C=window[n];if(C){const o=C.prototype.start;C.prototype.start=function(){s.recStart++;s.events.push('rec@'+performance.now());return o.apply(this,arguments)}}}
try{const o=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=function(){s.gum++;s.events.push('gum@'+performance.now());return o.apply(null,arguments)}}catch(e){}
const op=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){s.play++;s.events.push('play@'+performance.now());return op.apply(this,arguments)};
const ob=navigator.sendBeacon&&navigator.sendBeacon.bind(navigator);if(ob)navigator.sendBeacon=function(u,d){s.beacon.push(String(u));return ob(u,d)};
})()`;

function write(name, data) { fs.writeFileSync(path.join(__dirname, name), typeof data === 'string' ? data : JSON.stringify(data, null, 2)); }

module.exports = { BROWSER, ORIGIN, sleep, launch, attach, setup, nav, NUDGE_STATE, waitNudge, key, clickSel, startApiHarness, interceptChat, SPY, write, stopHarness: () => harness && harness.stop() };
