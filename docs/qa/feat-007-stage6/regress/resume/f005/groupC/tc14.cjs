// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-14 (AC-14, FR-09, FR-14): selecting a suggestion opens chat on the Chat tab and sends it.
// Label: LOCAL HARNESS (P-06) - /api/chat forwarded to repo api/chat.js in a local Node process with no provider keys.
// Runs per width (390x844, 1440x900): A mouse s1, B Tab+Enter s1, C Tab+Space s1, D mouse s2, E mouse s3. Fresh profile per run.
const L = require('./lib.cjs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const SUGG = ['Do you install CCTV at home?', 'Do you build custom software?', 'Can you service my server?'];

async function run(v, runName, idx, how) {
  const b = await L.launch();
  const p = await L.attach(b.port);
  try {
    const log = await L.setup(p, { ...v, preload: [L.SPY] });
    await L.interceptChat(p, 'harness', log);
    await L.nav(p, L.ORIGIN + '/');
    const permBefore = await p.ev(`navigator.permissions.query({name:'microphone'}).then(r=>r.state).catch(e=>'err:'+e.name)`);
    await L.sleep(1500);
    await p.ev('scrollTo(0,800)');
    const shown = await L.waitNudge(p, 12000);
    if (!shown) return { run: runName, error: 'bubble never appeared' };
    const pre = await p.ev(`({dialog:!!document.querySelector('[role=dialog]'),spy:window.__spy})`);
    const tReq0 = log.requests.length;
    if (how === 'mouse') {
      await L.clickSel(p, `.pv-nudge__suggestions li:nth-child(${idx + 1}) button`);
    } else {
      await p.ev(`document.querySelector('.pv-fab--chat .pv-fab-launcher').focus({preventScroll:true})`);
      const order = [];
      for (let i = 0; i < 6; i++) {
        await L.key(p, 'Tab');
        const t = await p.ev(`document.activeElement.innerText||document.activeElement.getAttribute('aria-label')`);
        order.push(t);
        if (t === SUGG[idx]) break;
      }
      if (order.at(-1) !== SUGG[idx]) return { run: runName, error: 'could not Tab to suggestion', order };
      await L.key(p, how === 'enter' ? 'Enter' : ' ');
      log.tabOrder = order;
    }
    const speaking = [];
    for (let i = 0; i < 50; i++) { speaking.push(await p.ev('speechSynthesis.speaking')); await L.sleep(100); }
    const after = await p.ev(`(()=>{const d=document.querySelector('[role=dialog]');
      const msgs=d?[...d.querySelectorAll('[aria-live=polite] > div')].map(m=>({who:m.firstElementChild?.innerText,text:m.lastElementChild?.innerText})):[];
      const tabs=d?[...d.querySelectorAll('button[aria-pressed]')].filter(x=>/^(Chat|Voice)$/.test(x.innerText.trim())).map(x=>({t:x.innerText.trim(),pressed:x.getAttribute('aria-pressed'),visible:x.getBoundingClientRect().width>0})):[];
      const chatPane=d?.querySelector('#chat-studio-input');const cpR=chatPane?.getBoundingClientRect();
      const n=document.querySelector('.pv-nudge');
      return {dialogOpen:!!d,ariaModal:d?.getAttribute('aria-modal'),tabs,chatInputVisible:!!(cpR&&cpR.width>0&&cpR.height>0),
        bubble:{state:n?.dataset.state,buttons:n?n.querySelectorAll('button').length:null,statusText:n?.querySelector('[role=status]')?.innerText},
        msgs,input:chatPane?.value,active:document.activeElement?.id||document.activeElement?.tagName,record:localStorage.getItem('assistant-nudge'),spy:window.__spy}})()`);
    const permAfter = await p.ev(`navigator.permissions.query({name:'microphone'}).then(r=>r.state).catch(e=>'err:'+e.name)`);
    const shot = await p.cmd('Page.captureScreenshot', { format: 'png' });
    const file = `tc14-${v.w}x${v.h}-${runName}.png`;
    require('node:fs').writeFileSync(path.join(__dirname, file), Buffer.from(shot.data, 'base64'));
    const reqs = log.requests.slice(tReq0).map((r) => r.url).filter((u) => /\/api\//.test(u));
    return { run: runName, how, suggestion: SUGG[idx], browser: b.version, viewport: `${v.w}x${v.h}`, bubbleShownAfterScrollMs: shown.waitedMs, pre, after, speakingSamples: speaking.length, speakingTrue: speaking.filter(Boolean).length, permBefore, permAfter, apiRequests: reqs, ttsRequests: reqs.filter((u) => /api\/tts/.test(u)).length, chat: log.chat, tabOrder: log.tabOrder, exceptions: log.exceptions, screenshot: file };
  } finally { await b.close(); }
}

(async () => {
  const { publicAnswer } = await import(pathToFileURL(path.resolve(__dirname, '../../../../../../../api/_lib/publicFaq.js')).href);
  const expected = Object.fromEntries(SUGG.map((q) => [q, publicAnswer([{ role: 'user', content: q }])]));
  const results = [];
  for (const v of [{ w: 390, h: 844, dpr: 2, mobile: true }, { w: 1440, h: 900, dpr: 1, mobile: false }]) {
    for (const [name, idx, how] of [['A-mouse-s1', 0, 'mouse'], ['B-enter-s1', 0, 'enter'], ['C-space-s1', 0, 'space'], ['D-mouse-s2', 1, 'mouse'], ['E-mouse-s3', 2, 'mouse']]) {
      const r = await run(v, name, idx, how);
      if (!r.error) {
        const users = r.after.msgs.filter((m) => /you/i.test(m.who || ''));
        const bots = r.after.msgs.filter((m) => !/you/i.test(m.who || ''));
        const chatTab = r.after.tabs.find((t) => t.t === 'Chat');
        const rec = JSON.parse(r.after.record || 'null');
        r.checks = {
          dialogOpen: r.after.dialogOpen,
          chatTabActive: v.w < 768 ? chatTab?.pressed === 'true' && chatTab.visible : r.after.chatInputVisible,
          voiceNotActive: !r.after.tabs.some((t) => t.t === 'Voice' && t.pressed === 'true'),
          bubbleRemoved: r.after.bubble.state !== 'visible' && r.after.bubble.buttons === 0,
          firstVisitorMessage: users[0]?.text === r.suggestion,
          sent: r.chat.length === 1 && JSON.parse(r.chat[0].req).messages.at(-1).content === r.suggestion && r.after.input === '',
          replyEqualsFaq: bots.at(-1)?.text === expected[r.suggestion],
          noTts: r.ttsRequests === 0,
          notSpeaking: r.speakingTrue === 0,
          spiesZero: ['speak', 'recStart', 'gum', 'play'].every((k) => r.after.spy[k] === 0),
          permissionUnchanged: r.permBefore === r.permAfter,
          engaged: rec?.outcome === 'engaged' && Object.keys(rec).sort().join() === 'at,outcome,v',
          noExceptions: r.exceptions.length === 0,
        };
        r.pass = Object.values(r.checks).every(Boolean);
      }
      console.log(`${r.viewport} ${r.run}`, r.error || r.pass, r.error ? r : Object.entries(r.checks).filter(([, x]) => !x).map(([k]) => k).join(',') || 'all checks true');
      results.push(r);
    }
  }
  L.write('tc14-results.json', { label: 'local harness (P-06), not live', origin: L.ORIGIN, date: new Date().toISOString(), expected, results });
  L.stopHarness();
})().catch((e) => { console.error(e); L.stopHarness(); process.exitCode = 1; });
