// FEAT-007 stage 6 TC-15 (AC-14, NFR-01): QA copy of the T-08 harness (FEAT-005 TC-08 method). Chrome, interleaved pre/post x 5.
// Fresh headless Edge profile per run, interleaved pre/post x 5. 390x844 DPR2 mobile, cache disabled,
// 150 ms latency, 180 KB/s (180,000 B/s) down and up, CPU throttle 1. Observed until load + 5 s.
// Usage: node docs/qa/feat-007-stage6/tc15-lcp.cjs
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const { spawn } = require('node:child_process');

const TEMP = process.env.TEMP || os.tmpdir();
const BUILDS = { pre: { origin: 'http://127.0.0.1:4291', dist: path.join(TEMP, 'saurik-feat007-before', 'dist') }, post: { origin: 'http://127.0.0.1:4290', dist: path.resolve(__dirname, '../../../dist') } };
const _UNUSED = {
  pre: { origin: 'http://127.0.0.1:4186', dist: path.join(TEMP, 'saurik-f005-before-on-20261125') },
  post: { origin: 'http://127.0.0.1:4188', dist: path.join(TEMP, 'saurik-f005-after-on-r2-20261125') },
};
const EDGE = 'C:/Program Files/Google/Chrome/Application/chrome.exe'; // Chrome (CP-5), name kept from the source harness
const OUT = process.env.TC15_OUT || __dirname;
const DIAGNOSTIC = process.env.TC15_DIAGNOSTIC === '1';
const RUNS = DIAGNOSTIC ? 1 : 5;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function launch(port) {
  for (const host of ['127.0.0.1', '[::1]']) { let busy = false; try { await fetch('http://' + host + ':' + port + '/json/version', { signal: AbortSignal.timeout(500) }); busy = true; } catch {} if (busy) throw new Error('port busy ' + port); }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'f005-tc08-'));
  const proc = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', 'about:blank'], { stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try { const v = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); return { proc, dir, version: v.Browser }; } catch { await sleep(200); }
  }
  throw new Error('Edge did not start');
}

async function connect(port) {
  const page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('CDP WebSocket did not open')), 5000);
    ws.onopen = () => { clearTimeout(timer); resolve(); };
    ws.onerror = () => { clearTimeout(timer); reject(new Error('CDP WebSocket connection failed')); };
  });
  let id = 0; const pending = new Map(); const listeners = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); }
    else listeners.forEach((fn) => fn(m));
  };
  const cmd = (method, params = {}) => new Promise((resolve, reject) => {
    const n = ++id;
    const timer = setTimeout(() => {
      pending.delete(n);
      reject(new Error(`CDP timed out on ${method}`));
    }, 10000);
    pending.set(n, {
      resolve: (result) => { clearTimeout(timer); resolve(result); },
      reject: (error) => { clearTimeout(timer); reject(error); },
    });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  return { ws, cmd, on: (fn) => listeners.push(fn) };
}

const OBSERVER = `window.__lcp=[];window.__shifts=[];window.__firstInput=null;
new PerformanceObserver((l)=>{for(const e of l.getEntries()){const el=e.element;window.__lcp.push({startTime:e.startTime,tag:el?.tagName||null,id:el?.id||null,text:(el?.textContent||'').trim().slice(0,60),inHero:!!el?.closest?.('h1, section'),inH1:!!el?.closest?.('h1'),heroIntro:!!el?.matches?.('section[aria-labelledby=\"home-hero-title\"] > div > p'),size:e.size,url:e.url||null})}}).observe({type:'largest-contentful-paint',buffered:true});
new PerformanceObserver((l)=>{for(const e of l.getEntries())window.__shifts.push({startTime:e.startTime,value:e.value,hadRecentInput:e.hadRecentInput,sources:(e.sources||[]).map(s=>s.node?.nodeName+(s.node?.className&&typeof s.node.className==='string'?'.'+s.node.className.split(' ')[0]:''))})}).observe({type:'layout-shift',buffered:true});
addEventListener('pointerdown',()=>{window.__firstInput??=performance.now()},{capture:true,once:true});
addEventListener('keydown',()=>{window.__firstInput??=performance.now()},{capture:true,once:true});`;

// Max session-window sum: windows close after a 1 s gap or at 5 s duration.
function cls(shifts) {
  let max = 0, cur = 0, start = -Infinity, last = -Infinity;
  for (const s of shifts.filter((x) => !x.hadRecentInput).sort((a, b) => a.startTime - b.startTime)) {
    if (s.startTime - last > 1000 || s.startTime - start > 5000) { cur = 0; start = s.startTime; }
    cur += s.value; last = s.startTime; max = Math.max(max, cur);
  }
  return max;
}

const normalise = (url) => {
  const u = new URL(url);
  const p = u.pathname.replace(/-[A-Za-z0-9_-]{8}\.(js|css)$/, '-[hash].$1');
  return u.host.startsWith('127.0.0.1') ? p : `${u.host}${p}`;
};

async function runOne(label, n, port, blockedURLs = []) {
  const b = BUILDS[label];
  const { proc, dir, version } = await launch(port);
  let ws;
  try {
    const connection = await connect(port);
    const { cmd, on } = connection;
    ws = connection.ws;
    const requests = []; const responses = new Map(); const sizes = new Map();
    on((m) => {
      if (m.method === 'Network.requestWillBeSent' && !m.params.request.url.startsWith('data:')) requests.push({ id: m.params.requestId, url: m.params.request.url, type: m.params.type });
      if (m.method === 'Network.responseReceived') responses.set(m.params.requestId, { status: m.params.response.status, mime: m.params.response.mimeType, timing: m.params.response.timing, encoding: m.params.response.headers['content-encoding'] || m.params.response.headers['Content-Encoding'] || null });
      if (m.method === 'Network.loadingFinished') sizes.set(m.params.requestId, m.params.encodedDataLength);
    });
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable');
    const conditions = { offline: false, latency: 150, downloadThroughput: 180000, uploadThroughput: 180000 };
    const setup = { blockedURLs, cacheDisabled: true, conditions, media: [{ name: 'prefers-reduced-motion', value: 'no-preference' }, { name: 'forced-colors', value: 'none' }], touch: true, cpu: 1, viewport: { width: 390, height: 844, deviceScaleFactor: 2, mobile: true } };
    await cmd('Network.setBlockedURLs', { urls: blockedURLs });
    await cmd('Network.setCacheDisabled', { cacheDisabled: true });
    await cmd('Network.emulateNetworkConditions', conditions);
    await cmd('Emulation.setEmulatedMedia', { media: '', features: setup.media });
    await cmd('Emulation.setTouchEmulationEnabled', { enabled: true });
    await cmd('Emulation.setCPUThrottlingRate', { rate: 1 });
    await cmd('Emulation.setDeviceMetricsOverride', setup.viewport);
    await cmd('Storage.clearDataForOrigin', { origin: b.origin, storageTypes: 'all' });
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: OBSERVER });
    const loaded = new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Page load timed out')), 30000);
      on((m) => {
        if (m.method === 'Page.loadEventFired') { clearTimeout(timer); resolve(); }
      });
    });
    await cmd('Page.navigate', { url: `${b.origin}/` });
    await loaded; await sleep(5000);
    const v = JSON.parse((await cmd('Runtime.evaluate', { expression: `JSON.stringify({lcp:window.__lcp,shifts:window.__shifts,firstInput:window.__firstInput,load:performance.getEntriesByType('navigation')[0]?.loadEventEnd,storage:localStorage.length,title:document.title})`, returnByValue: true })).result.value);
    const beforeInput = v.lcp.filter((e) => v.firstInput == null || e.startTime < v.firstInput);
    const lcp = beforeInput[beforeInput.length - 1] || null;
    const req = requests.map((r) => ({ ...r, ...responses.get(r.id), encodedBytes: sizes.get(r.id) ?? null, norm: normalise(r.url) }));
    return { label, n, version, setup, title: v.title, loadEventEndMs: Math.round(v.load), lcp, lcpCandidates: v.lcp, cls: cls(v.shifts), shifts: v.shifts, requests: req };
  } finally { ws?.close(); proc.kill(); await sleep(500); }
}

const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

function routeBytes(label, runs) {
  // JS and CSS the route loaded from the local origin, compressed from the served dist files.
  const paths = [...new Set(runs.flatMap((r) => r.requests).filter((q) => q.url.startsWith(BUILDS[label].origin) && /\.(js|css)$/.test(new URL(q.url).pathname)).map((q) => new URL(q.url).pathname))].sort();
  return paths.map((p) => {
    const buf = fs.readFileSync(path.join(BUILDS[label].dist, p));
    return { path: p, raw: buf.length, gzip9: zlib.gzipSync(buf, { level: 9 }).length, brotli11: zlib.brotliCompressSync(buf, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } }).length };
  });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const [k, b] of Object.entries(BUILDS)) {
    const html = await (await fetch(`${b.origin}/`)).text();
    const onDisk = fs.readFileSync(path.join(b.dist, 'index.html'), 'utf8');
    if (html !== onDisk) throw new Error(`${k}: served HTML does not match ${b.dist}`);
  }
  const runs = []; let port = 9530;
  for (let i = 1; i <= RUNS; i++) for (const label of ['pre', 'post']) {
    const r = await runOne(label, i, port++);
    console.log(label, i, { lcp: Math.round(r.lcp?.startTime), el: `${r.lcp?.tag}#${r.lcp?.id}`, inHero: r.lcp?.inHero, cls: +r.cls.toFixed(6), requests: r.requests.length });
    runs.push(r);
  }
  if (DIAGNOSTIC) {
    const variants = [
      ['font-blocked', ['*/fonts/InterVariable-latin.woff2']],
      ['entry-blocked', ['*/assets/index-*.js']],
      ['logo-blocked', ['*/logo-mark.png']],
    ];
    for (const [variant, patterns] of variants) {
      const r = await runOne('post', 1, port++, patterns);
      console.log(variant, { lcp: Math.round(r.lcp?.startTime), cls: +r.cls.toFixed(6) });
      runs.push({ ...r, label: variant });
    }
  }
  const med=(x)=>{const t=[...x].sort((p,q)=>p-q);return t[Math.floor(t.length/2)]};
  const summary={};for(const lab of ['pre','post']){const rr=runs.filter(r=>r.label===lab);summary[lab]={lcp:rr.map(r=>Math.round(r.lcp.startTime)),lcpEl:rr.map(r=>r.lcp.tag+'#'+r.lcp.id+' h1:'+r.lcp.inH1+' intro:'+r.lcp.heroIntro+' '+r.lcp.text.slice(0,30)),medianLcp:Math.round(med(rr.map(r=>r.lcp.startTime))),cls:rr.map(r=>+r.cls.toFixed(4)),requests:rr.map(r=>r.requests.length),bytesBeforeScroll:rr.map(r=>r.requests.reduce((a,q)=>a+(q.encodedBytes||0),0)),origins:[...new Set(rr.flatMap(r=>r.requests.map(q=>new URL(q.url).origin)))],routeBytes:routeBytes(lab,rr)};}
  fs.writeFileSync(path.join(OUT, DIAGNOSTIC ? 'tc15-diagnostic.json' : 'tc15-results.json'),JSON.stringify({date:new Date().toISOString(),builds:BUILDS,summary,runs},null,2));
  console.log(JSON.stringify(summary,null,2));
})().catch((e) => { console.error(e); process.exitCode = 1; });
