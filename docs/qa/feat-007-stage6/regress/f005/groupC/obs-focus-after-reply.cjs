// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// Observation: where focus is after a chat reply arrives (local harness), typed question, pre-change A1 (:4186) vs R2 (:4188), and R2 nudge path.
const L = require('./lib.cjs');
async function run(origin, how) {
  const b = await L.launch(); const p = await L.attach(b.port);
  try {
    const log = await L.setup(p, { w: 1440, h: 900 }); await p.cmd('Storage.clearDataForOrigin', { origin, storageTypes: 'all' });
    await L.interceptChat(p, 'harness', log);
    await L.nav(p, origin + '/'); await L.sleep(1500); await p.ev('scrollTo(0,800)');
    if (how === 'nudge') { await L.waitNudge(p, 12000); await L.clickSel(p, '.pv-nudge__suggestions li:nth-child(1) button'); }
    else { await L.sleep(600); await L.clickSel(p, '.pv-fab--chat .pv-fab-launcher'); await L.sleep(800); await p.ev(`document.querySelector('#chat-studio-input').focus()`); await p.cmd('Input.insertText', { text: 'Do you install CCTV at home?' }); await L.key(p, 'Enter'); }
    const s = [];
    for (const ms of [100, 400, 1000, 2000, 4000]) { await L.sleep(ms - (s.at(-1)?.ms || 0)); s.push({ ms, a: await p.ev(`(()=>{const a=document.activeElement;return a.tagName+(a.id?'#'+a.id:'')+' disabled='+!!a.disabled})()`), inputDisabled: await p.ev(`document.querySelector('#chat-studio-input')?.disabled`) }); }
    return { origin, how, samples: s, chat: log.chat.length };
  } finally { await b.close(); }
}
(async () => { const out = []; for (const [o, h] of [['http://127.0.0.1:4186', 'typed'], ['http://127.0.0.1:4290', 'typed'], ['http://127.0.0.1:4290', 'nudge']]) { const r = await run(o, h); out.push(r); console.log(o, h, JSON.stringify(r.samples.map((x) => x.ms + ':' + x.a + ':in.dis=' + x.inputDisabled))); } L.write('obs-focus-after-reply.json', out); L.stopHarness(); })().catch((e) => { console.error(e); L.stopHarness(); process.exitCode = 1; });
