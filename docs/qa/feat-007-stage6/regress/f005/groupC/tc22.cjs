// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-22 (AC-22): storage blocked (P-09 automated part). 390x844.
// Variant L: window.localStorage getter throws SecurityError (as P-09). Variant LS: localStorage AND sessionStorage
// getters throw (closer proxy for a browser cookie/site-data block). Manual Chrome cookie-block run is NOT done here.
// Steps: load, trigger, let auto-hide; scroll 200<->0 for 60 s counting appearances; open chat and send a quick
// question (local harness); reload once and observe again.
const L = require('./lib.cjs');

const block = (keys) => `(()=>{for(const k of ${JSON.stringify(keys)}){Object.defineProperty(window,k,{configurable:true,get(){throw new DOMException("The operation is insecure.","SecurityError")}})}})()`;
const COUNTER = `(()=>{window.__appear=0;let last=false;setInterval(()=>{const n=document.querySelector('.pv-nudge');const v=!!(n&&n.dataset.state==='visible'&&n.querySelector('button'));if(v&&!last)window.__appear++;last=v},50);return true})()`;

async function run(v, variant, keys) {
  const b = await L.launch(); const p = await L.attach(b.port);
  try {
    const log = await L.setup(p, { ...v, preload: [block(keys)] });
    await L.interceptChat(p, 'harness', log);
    await L.nav(p, L.ORIGIN + '/');
    const throws = await p.ev(`(()=>{const o={};for(const k of ${JSON.stringify(keys)}){try{window[k];o[k]='no throw'}catch(e){o[k]=e.name}}return o})()`);
    await p.ev(COUNTER);
    await L.sleep(1500); await p.ev('scrollTo(0,800)');
    const shown = await L.waitNudge(p, 12000);
    const t = Date.now();
    while (Date.now() - t < 26000) { if (!(await p.ev(L.NUDGE_STATE)).visible) break; await L.sleep(200); }
    const autoHiddenAfter = Date.now() - t;
    // 60 s: alternate 200 / 0 / 200 every 500 ms
    const t2 = Date.now(); let i = 0;
    while (Date.now() - t2 < 60000) { await p.ev(`scrollTo(0,${i++ % 2 ? 0 : 200})`); await L.sleep(500); }
    const appearLoad1 = await p.ev('window.__appear');
    // chat: open from launcher and send a quick question via the input
    await p.ev('scrollTo(0,400)'); await L.sleep(400);
    await L.clickSel(p, '.pv-fab--chat .pv-fab-launcher'); await L.sleep(800);
    await p.ev(`document.querySelector('#chat-studio-input').focus()`);
    await p.cmd('Input.insertText', { text: 'Do you build websites?' });
    await L.key(p, 'Enter'); await L.sleep(2500);
    const chat = await p.ev(`[...document.querySelectorAll('[role=dialog] [aria-live=polite] > div')].map(m=>m.innerText.replace(/\\s+/g,' '))`);
    await L.clickSel(p, '[aria-label="Close assistant modal"]'); await L.sleep(400);
    // reload once
    await L.nav(p, L.ORIGIN + '/');
    await p.ev(COUNTER);
    await L.sleep(1500); await p.ev('scrollTo(0,800)');
    const shown2 = await L.waitNudge(p, 12000);
    await L.sleep(3000);
    const appearLoad2 = await p.ev('window.__appear');
    const errors = log.console.filter((c) => /^(error|warning|assert)/.test(c));
    const r = { viewport: `${v.w}x${v.h}`, variant, browser: b.version, storageThrows: throws, shownLoad1: !!shown, autoHiddenAfterMs: autoHiddenAfter, appearLoad1, chat, chatRequests: log.chat.map((c) => ({ status: c.status, body: c.body })), shownAfterReload: !!shown2, appearLoad2, exceptions: log.exceptions, consoleErrors: errors };
    r.checks = { storageThrows: Object.values(throws).every((x) => x === 'SecurityError'), atMostOnceLoad1: appearLoad1 <= 1, atMostOnceLoad2: appearLoad2 <= 1, noUncaught: log.exceptions.length === 0, chatWorks: chat.some((m) => m.includes('Do you build websites?')) && chat.at(-1).includes('website design, development and support') };
    r.pass = Object.values(r.checks).every(Boolean);
    return r;
  } finally { await b.close(); }
}

(async () => {
  const results = [];
  const v = { w: 390, h: 844, dpr: 2, mobile: true };
  for (const [variant, keys] of [['L localStorage blocked', ['localStorage']], ['LS local+session blocked', ['localStorage', 'sessionStorage']]]) {
    const r = await run(v, variant, keys); results.push(r);
    console.log(variant, r.pass, JSON.stringify(r.checks), JSON.stringify({ shown1: r.shownLoad1, a1: r.appearLoad1, shown2: r.shownAfterReload, a2: r.appearLoad2, hide: r.autoHiddenAfterMs, exc: r.exceptions, cerr: r.consoleErrors, chat: r.chat.slice(-2) }));
  }
  L.write('tc22-results.json', { origin: L.ORIGIN, date: new Date().toISOString(), label: 'automated P-09 proxy; chat via local harness', results });
  L.stopHarness();
})().catch((e) => { console.error(e); L.stopHarness(); process.exitCode = 1; });
