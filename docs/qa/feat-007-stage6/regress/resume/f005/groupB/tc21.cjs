// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-21 (AC-21, FR-07): prefers-reduced-motion: reduce. Part 1: chat-aside getAnimations() empty at every 100 ms sample from load
// to bubble + 6 s; bubble computed transition/animation; opacity at the visible mutation (first frame); TC-13 automated steps
// (status role, no alert/dialog/modal, live-region insertions, focus unchanged, Tab order from launcher vs visual order).
// Part 2: TC-14 run A (mouse on first suggestion) with the LOCAL HARNESS: /api/chat intercepted via CDP Fetch and answered by the
// repository's api/chat.js handler in this Node process with provider keys removed. TC-15 a/b/c: run `REDUCE=1 node tc15.cjs`.
const fs = require('node:fs'); const path = require('node:path'); const { pathToFileURL } = require('node:url');
const L = require('./lib.cjs');
const ROOT = path.resolve(__dirname, '../../../../../../..');
const FIRSTFRAME = `(() => { window.__qaFirst = null; window.__qaLive = []; const go = () => {
  new MutationObserver(() => { const n = document.querySelector('.pv-nudge'); if (n && n.dataset.state === 'visible' && !window.__qaFirst) { const cs = getComputedStyle(n); window.__qaFirst = { t: Math.round(performance.now()), opacity: cs.opacity, transitionDuration: cs.transitionDuration, animationName: cs.animationName, transform: cs.transform, anims: n.getAnimations({ subtree: true }).length,
    circle: (() => { const e = document.querySelector('.pv-fab--chat .pv-fab-circle'); return e ? ['', '::before', '::after'].map((p) => { const s = getComputedStyle(e, p || null); return p + ':' + s.animationName + '/' + s.transitionDuration; }) : null; })() }; } }).observe(document.documentElement, { subtree: true, attributes: true, childList: true });
  new MutationObserver((ms) => { for (const m of ms) { const s = m.target.nodeType === 1 ? m.target.closest && m.target.closest('[role=status]') : m.target.parentElement && m.target.parentElement.closest('[role=status]'); if (s) window.__qaLive.push({ t: Math.round(performance.now()), type: m.type, text: s.textContent }); } }).observe(document.documentElement, { subtree: true, childList: true, characterData: true }); };
  if (document.documentElement) go(); else document.addEventListener('DOMContentLoaded', go); })();`;
const SPY = `(() => { window.__qaSpy = { gum: 0, rec: 0, speak: 0 };
  try { const md = navigator.mediaDevices; if (md && md.getUserMedia) { const o = md.getUserMedia.bind(md); md.getUserMedia = (...a) => { window.__qaSpy.gum++; return o(...a); }; } } catch {}
  for (const k of ['SpeechRecognition', 'webkitSpeechRecognition']) { const C = window[k]; if (C && C.prototype && C.prototype.start) { const o = C.prototype.start; C.prototype.start = function (...a) { window.__qaSpy.rec++; return o.apply(this, a); }; } }
  try { const o = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = (u) => { window.__qaSpy.speak++; return o(u); }; } catch {} })();`;
const FAQ = Object.fromEntries([...fs.readFileSync(path.join(ROOT, 'api/_lib/publicFaq.js'), 'utf8').matchAll(/\['general', '([^']+)', '([^']+)'\]/g)].map((m) => [m[1], m[2]]));
const scrollFor = (w) => (w <= 360 ? 750 : w < 768 ? 550 : 200);

async function part1(w, h) {
  const mobile = w < 768; const b = await L.launch(); const c = await L.attach(b.port);
  try {
    const env = await L.setup(c, { w, h, dpr: mobile ? 2 : 1, mobile, reduce: true, extraScripts: [FIRSTFRAME] });
    await c.cmd('DOM.enable'); await c.cmd('Accessibility.enable');
    await L.navigate(c);
    await c.ev('__qaStartSampling(100)');
    await L.atPageTime(c, 1500, `scrollTo({top:${scrollFor(w)},behavior:'instant'})`);
    const focusSet = await L.atPageTime(c, 3000, `(document.querySelector('.hero .actions a').focus({preventScroll:true}), document.activeElement.textContent.trim())`);
    if (!(await L.waitFor(c, L.VISIBLE, 9000))) throw new Error('bubble did not appear');
    const appear = (await c.ev('window.__qa.log')).find((e) => e.state === 'visible');
    await L.atPageTime(c, appear.t + 6000, '0');
    await c.ev('__qaStopSampling()');
    const S = await L.samples(c);
    const computed = await c.ev(`(()=>{const n=document.querySelector('.pv-nudge');return [n,...n.querySelectorAll('*')].map(e=>{const s=getComputedStyle(e);return s.transitionDuration.split(',').some(d=>parseFloat(d)>0)||s.animationName!=='none'?{el:typeof e.className==='string'?e.className:e.tagName,td:s.transitionDuration,tp:s.transitionProperty,an:s.animationName}:null}).filter(Boolean)})()`);
    const sem = await c.ev(`(()=>{const n=document.querySelector('.pv-nudge');return {statusText:n.querySelector('[role=status]')?.textContent, statusIsMessage: n.querySelector('[role=status]')===n.querySelector('.pv-nudge__message'), forbidden:[n,...n.querySelectorAll('*')].filter(e=>['alert','dialog','alertdialog'].includes(e.getAttribute('role'))||e.hasAttribute('aria-modal')||e.getAttribute('aria-live')==='assertive').length, ae:document.activeElement.textContent.trim().slice(0,40)}})()`);
    const ax = await L.axName(c, '.pv-nudge__message');
    const first = await c.ev('window.__qaFirst');
    // Tab order from the launcher (TC-13 step 5) vs visual order (y, then x).
    await c.ev(`document.querySelector('.pv-fab--chat .pv-fab-launcher').focus({preventScroll:true})`);
    const seq = [];
    for (let i = 0; i < 5; i++) { await L.key(c, 'Tab'); seq.push(await c.ev(`(()=>{const e=document.activeElement;const r=e.getBoundingClientRect();return {name:e.getAttribute('aria-label')||e.textContent.trim().slice(0,40),inside:!!e.closest('.pv-nudge'),y:Math.round(r.top),x:Math.round(r.left)}})()`)); }
    const inside = seq.filter((s) => s.inside);
    const visual = [...inside].sort((a, b) => a.y - b.y || a.x - b.x).map((s) => s.name);
    const live = await c.ev('window.__qaLive');
    const insertions = live.filter((m) => m.text && m.text.trim()).map((m) => m.text).filter((t, i, a) => i === 0 || a[i - 1] !== t).length;
    const r = { width: `${w}x${h}`, part: 'motion + TC-13 steps', env, appearT: appear.t, focusSet, samples: S.length, nonEmptyAsideSamples: S.filter((s) => s.an.length > 0).map((s) => ({ t: s.t, an: s.an })), firstFrame: first, computedMotion: computed, sem, ax, tabSeq: seq, visualOrder: visual, liveMutations: live, liveInsertions: insertions };
    r.checks = { asideAnimationsAlwaysEmpty: S.length > 50 && r.nonEmptyAsideSamples.length === 0, noTransitionOrAnimation: computed.length === 0 && first.opacity === '1' && first.anims === 0,
      statusRole: sem.statusIsMessage && ax.role === 'status', noAlertDialogModal: sem.forbidden === 0, focusUnchanged: sem.ae === focusSet.v, tabReachesBubbleNextInVisualOrder: seq.slice(0, 4).every((s) => s.inside) && JSON.stringify(inside.map((s) => s.name)) === JSON.stringify(visual), liveInsertedOnce: insertions === 1 };
    r.pass = Object.values(r.checks).every(Boolean);
    return r;
  } finally { await b.close(); }
}

async function part2(w, h, handler) {
  const mobile = w < 768; const b = await L.launch(); const c = await L.attach(b.port);
  try {
    const env = await L.setup(c, { w, h, dpr: mobile ? 2 : 1, mobile, reduce: true, extraScripts: [SPY] });
    const reqs = []; c.on((m) => { if (m.method === 'Network.requestWillBeSent' && !m.params.request.url.startsWith('data:')) reqs.push(m.params.request.url.replace(L.ORIGIN, '')); });
    await c.cmd('Fetch.enable', { patterns: [{ urlPattern: '*/api/chat*' }] });
    const chatCalls = [];
    c.on(async (m) => {
      if (m.method !== 'Fetch.requestPaused') return;
      const body = JSON.parse(m.params.request.postData || '{}'); chatCalls.push(body);
      let status = 200; const headers = {}; let payload = '';
      const res = { setHeader: (k, v) => { headers[k] = v; }, status(s) { status = s; return this; }, json(o) { payload = JSON.stringify(o); headers['Content-Type'] = 'application/json'; return this; }, end(s) { payload = s || payload; return this; } };
      await handler({ method: m.params.request.method, body, headers: m.params.request.headers }, res);
      c.cmd('Fetch.fulfillRequest', { requestId: m.params.requestId, responseCode: status, responseHeaders: Object.entries(headers).map(([name, value]) => ({ name, value: String(value) })), body: Buffer.from(payload).toString('base64') });
    });
    await L.bubble(c, w);
    const micBefore = await c.ev(`navigator.permissions.query({name:'microphone'}).then(p=>p.state)`);
    const suggestion = await c.ev(`document.querySelector('.pv-nudge__suggestions li:first-child button').textContent.trim()`);
    await L.click(c, '.pv-nudge__suggestions li:first-child button');
    const speaking = [];
    for (let i = 0; i < 25; i++) { speaking.push(await c.ev('speechSynthesis.speaking')); await L.sleep(200); }
    const st = await c.ev(`(()=>{const d=document.querySelector('[role=dialog][aria-label="Saurik AI Advisor"]');const tabs=d?[...d.querySelectorAll('button')].filter(b=>['Chat','Voice'].includes(b.textContent.trim())).map(b=>b.textContent.trim()+':'+b.getAttribute('aria-pressed')):null;const t=d?d.innerText:'';const m=t.match(/\\nYOU\\n([^\\n]+)\\nSAURIK IT AI\\n([^\\n]+)/);return {dialog:!!d,tabs,firstVisitor:m&&m[1],reply:m&&m[2],nudge:document.querySelector('.pv-nudge')?.dataset.state,spy:window.__qaSpy,store:localStorage.getItem('assistant-nudge')}})()`);
    const micAfter = await c.ev(`navigator.permissions.query({name:'microphone'}).then(p=>p.state)`);
    const r = { width: `${w}x${h}`, part: 'TC-14 run A (local harness)', env, suggestion, expectedReply: FAQ[suggestion], ...st, chatCalls: chatCalls.length, ttsRequests: reqs.filter((u) => u.includes('/api/tts')), speakingEver: speaking.some(Boolean), micBefore, micAfter };
    r.checks = { dialogOnChatTab: st.dialog && st.tabs.includes('Chat:true') && st.tabs.includes('Voice:false'), bubbleRemoved: st.nudge !== 'visible', sentAsFirstMessage: st.firstVisitor === suggestion && chatCalls.length >= 1, groundedReply: st.reply === FAQ[suggestion],
      noTts: r.ttsRequests.length === 0, notSpeaking: !r.speakingEver, spiesZero: st.spy.gum === 0 && st.spy.rec === 0 && st.spy.speak === 0, micUnchanged: micBefore === 'prompt' && micAfter === 'prompt', engaged: !!st.store && JSON.parse(st.store).outcome === 'engaged' };
    r.pass = Object.values(r.checks).every(Boolean);
    return r;
  } finally { await b.close(); }
}

(async () => {
  for (const k of Object.keys(process.env)) if (/(_API_KEY|_KEY|TOKEN|SECRET|OPENROUTER|OPENAI|ANTHROPIC|GROQ|GEMINI)/i.test(k)) delete process.env[k];
  const handler = (await import(pathToFileURL(path.join(ROOT, 'api/chat.js')).href)).default;
  const out = { tc: 'TC-21', url: L.URL, harness: 'local harness for /api/chat (api/chat.js in-process, no provider keys)', runs: [] };
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    for (const r of [await part1(w, h), await part2(w, h, handler)]) { console.log(r.width, r.part, r.pass ? 'PASS' : 'FAIL', JSON.stringify(r.checks)); out.runs.push(r); }
  }
  const vb = await L.launch(); out.browser = vb.version; await vb.close();
  out.pass = out.runs.every((r) => r.pass);
  L.writeJson('tc21-results.json', out); console.log('PASS', out.pass);
})().catch((e) => { console.error(e); process.exitCode = 1; });
