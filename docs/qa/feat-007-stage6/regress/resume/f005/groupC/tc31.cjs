// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-31 (FR-06, FR-14) negative constraints across the nudge flow, at 390x844; also the rendered-copy part of TC-25.
// Sequence: TC-10 (fresh; scroll 200 at 1.5 s; bubble), TC-15(a) close button; then fresh-state TC-14 run A (local harness).
// Logs: auto-open, media play, speak, SpeechRecognition.start, getUserMedia, dialogs/modals created before a visitor action,
// and the whole-page luminance flash rate (10 fps screenshots for 5 s from bubble appearance).
const L = require('./lib.cjs');
const { PNG } = require('pngjs');

const GATE_A = { message: 'Hi! Ask me about CCTV, computers, servers or software.', suggestions: ['Do you install CCTV at home?', 'Do you build custom software?', 'Can you service my server?'] };
const BANNED = /24\/7|\binstant|\bwithin\b|guarantee|%|\bAMC\b|\p{Extended_Pictographic}/iu;
const CLAIMS = /\b(sent|received)\b/i;
const WATCH = `(()=>{window.__acts=[];window.__dlg=[];for(const ev of ['pointerdown','mousedown','keydown','touchstart'])addEventListener(ev,e=>window.__acts.push({t:performance.now(),ev,key:e.key}),true);
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1)continue;const c=[n,...n.querySelectorAll('*')].filter(e=>e.tagName==='DIALOG'||e.getAttribute('role')==='dialog'||e.getAttribute('role')==='alertdialog'||e.hasAttribute('aria-modal'));for(const d of c)window.__dlg.push({t:performance.now(),tag:d.tagName,role:d.getAttribute('role'),label:d.getAttribute('aria-label')})}}).observe(document.documentElement,{subtree:true,childList:true});return true})()`;

function lum(buf) {
  const png = PNG.sync.read(buf); let s = 0; const n = png.width * png.height;
  const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  for (let i = 0; i < png.data.length; i += 4) s += 0.2126 * lin(png.data[i]) + 0.7152 * lin(png.data[i + 1]) + 0.0722 * lin(png.data[i + 2]);
  return s / n;
}
function flashes(series) {
  // WCAG general flash: a pair of opposing changes in relative luminance >= 0.10 where the darker state is < 0.80
  const changes = []; let ref = series[0].L;
  for (const f of series) { const d = f.L - ref; if (Math.abs(d) >= 0.1 && Math.min(f.L, ref) < 0.8) { changes.push({ t: f.t, dir: Math.sign(d) }); ref = f.L; } }
  let pairs = 0; for (let i = 1; i < changes.length; i++) if (changes[i].dir !== changes[i - 1].dir) { pairs++; i++; }
  return { changes: changes.length, flashes: pairs };
}

async function part1() {
  const b = await L.launch(); const p = await L.attach(b.port);
  try {
    const log = await L.setup(p, { w: 390, h: 844, dpr: 2, mobile: true, preload: [L.SPY] });
    await L.nav(p, L.ORIGIN + '/');
    await p.ev(WATCH);
    const active0 = await p.ev('document.activeElement.tagName');
    await L.sleep(1500); await p.ev('scrollTo(0,200)');
    // bubble may defer at 200 px (QA-Q4); continue in 100 px steps if not shown by 8 s after load
    let shown = await L.waitNudge(p, 7000); let y = 200;
    while (!shown && y < 1200) { y += 100; await p.ev(`scrollTo(0,${y})`); shown = await L.waitNudge(p, 1200); }
    const tShownPerf = await p.ev('performance.now()');
    // 10 fps screenshots for 5 s
    const frames = []; const t0 = Date.now(); let k = 0;
    while (Date.now() - t0 < 5000) {
      const target = t0 + k * 100; const wait = target - Date.now(); if (wait > 0) await L.sleep(wait);
      const s = await p.cmd('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 390, height: 844, scale: 0.25 } });
      frames.push({ t: Date.now() - t0, L: lum(Buffer.from(s.data, 'base64')) }); k++;
    }
    const rendered = await p.ev(`({message:document.querySelector('.pv-nudge__message').innerText,suggestions:[...document.querySelectorAll('.pv-nudge__suggestions button')].map(b=>b.innerText),close:document.querySelector('.pv-nudge__close').getAttribute('aria-label'),all:document.querySelector('.pv-nudge').innerText})`);
    const preAction = await p.ev(`({spy:window.__spy,dlg:window.__dlg,acts:window.__acts,dialogOpen:!!document.querySelector('[role=dialog]'),active:document.activeElement.tagName,audio:[...document.querySelectorAll('audio,video')].map(a=>({paused:a.paused,src:a.currentSrc})),speaking:speechSynthesis.speaking})`);
    // TC-15(a): close button
    await L.clickSel(p, '.pv-nudge__close'); await L.sleep(800);
    const afterClose = await p.ev(`({spy:window.__spy,dlg:window.__dlg,dialogOpen:!!document.querySelector('[role=dialog]'),nudge:document.querySelector('.pv-nudge').dataset.state,rec:localStorage.getItem('assistant-nudge')})`);
    return { browser: b.version, active0, shownAtScrollY: y, tShownPerf, frames, flash: flashes(frames), maxDeltaL: Math.max(...frames.slice(1).map((f, i) => Math.abs(f.L - frames[i].L))), rendered, preAction, afterClose, exceptions: log.exceptions, requests: log.requests.filter((r) => /api\/|\.(mp3|wav|ogg)/.test(r.url)).map((r) => r.url) };
  } finally { await b.close(); }
}

async function part2() {
  const b = await L.launch(); const p = await L.attach(b.port);
  try {
    const log = await L.setup(p, { w: 390, h: 844, dpr: 2, mobile: true, preload: [L.SPY] });
    await L.interceptChat(p, 'harness', log);
    await L.nav(p, L.ORIGIN + '/');
    await p.ev(WATCH);
    await L.sleep(1500); await p.ev('scrollTo(0,800)');
    const shown = await L.waitNudge(p, 12000);
    const beforeClick = await p.ev(`({spy:window.__spy,dlg:window.__dlg,dialogOpen:!!document.querySelector('[role=dialog]'),t:performance.now()})`);
    await L.clickSel(p, '.pv-nudge__suggestions li:nth-child(1) button');
    await L.sleep(5000);
    const after = await p.ev(`({spy:window.__spy,dlg:window.__dlg,acts:window.__acts.map(a=>a.ev+'@'+Math.round(a.t)),speaking:speechSynthesis.speaking,transcript:document.querySelector('[role=dialog]')?.innerText})`);
    const firstAct = Math.min(...after.acts.map((a) => Number(a.split('@')[1])));
    return { browser: b.version, shown: !!shown, beforeClick, after, dialogsBeforeFirstAction: after.dlg.filter((d) => d.t < firstAct), firstActionAt: firstAct, ttsRequests: log.requests.filter((r) => /api\/tts/.test(r.url)).length, exceptions: log.exceptions };
  } finally { await b.close(); }
}

(async () => {
  const a = await part1();
  const b = await part2();
  const transcriptClaims = (b.after.transcript || '').split('\n').filter((l) => CLAIMS.test(l));
  const checks = {
    noAutoOpenBeforeAction: !a.preAction.dialogOpen && a.preAction.dlg.length === 0 && !a.afterClose.dialogOpen && a.afterClose.dlg.length === 0 && !b.beforeClick.dialogOpen && b.dialogsBeforeFirstAction.length === 0,
    noMediaSpeechMic: ['speak', 'recStart', 'gum', 'play'].every((k) => a.afterClose.spy[k] === 0 && b.after.spy[k] === 0) && b.ttsRequests === 0 && !b.after.speaking,
    focusNotMoved: a.preAction.active === a.active0,
    flashBelow3PerSec: a.flash.flashes / 5 < 3,
    renderedEqualsGateA: a.rendered.message === GATE_A.message && JSON.stringify(a.rendered.suggestions) === JSON.stringify(GATE_A.suggestions),
    renderedNoBanned: !BANNED.test(a.rendered.all) && !BANNED.test(a.rendered.close),
    noSentReceivedInBubble: !CLAIMS.test(a.rendered.all),
    noExceptions: a.exceptions.length === 0 && b.exceptions.length === 0,
  };
  console.log(JSON.stringify(checks));
  console.log(JSON.stringify({ flash: a.flash, maxDeltaL: a.maxDeltaL.toFixed(4), frames: a.frames.length, shownAtY: a.shownAtScrollY, rendered: a.rendered, spyA: a.afterClose.spy, spyB: b.after.spy, dlgB: b.after.dlg, firstAct: b.firstActionAt, transcriptClaims, rec: a.afterClose.rec }));
  L.write('tc31-results.json', { origin: L.ORIGIN, date: new Date().toISOString(), label: 'part 2 chat via local harness', checks, transcriptClaims, part1: a, part2: b });
  L.stopHarness();
})().catch((e) => { console.error(e); L.stopHarness(); process.exitCode = 1; });
