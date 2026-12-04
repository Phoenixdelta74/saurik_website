// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-24 (AC-24): chat API failure after a suggestion. MOCKED (P-06): run A = /api/chat fulfilled with HTTP 500 (CDP Fetch);
// run B = network set offline after page load. 390x844. Then close the dialog and use a hero link.
const L = require('./lib.cjs');
const fs = require('node:fs');
const path = require('node:path');
const CLAIMS = /\b(sent|received|answered|forwarded|delivered|submitted|team (?:will|has)|we(?:'|’)ll (?:call|contact|get back))\b/i;

async function run(name, idx) {
  const v = { w: 390, h: 844, dpr: 2, mobile: true };
  const b = await L.launch(); const p = await L.attach(b.port);
  try {
    const log = await L.setup(p, v);
    if (name === 'A-500') await L.interceptChat(p, { status: 500 }, log);
    await L.nav(p, L.ORIGIN + '/');
    await L.sleep(1500); await p.ev('scrollTo(0,800)');
    const shown = await L.waitNudge(p, 12000);
    if (name === 'B-offline') await p.cmd('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    const sugg = await p.ev(`document.querySelector('.pv-nudge__suggestions li:nth-child(${idx}) button').innerText`);
    await L.clickSel(p, `.pv-nudge__suggestions li:nth-child(${idx}) button`);
    await L.sleep(3000);
    const d = await p.ev(`(()=>{const d=document.querySelector('[role=dialog]');if(!d)return null;
      const msgs=[...d.querySelectorAll('[aria-live=polite] > div')].map(m=>({who:m.firstElementChild?.innerText,text:m.lastElementChild?.innerText}));
      const links=[...d.querySelectorAll('a[href]')].map(a=>({text:a.innerText.trim(),href:a.getAttribute('href'),target:a.target,rel:a.rel}));
      return {msgs,links,text:d.innerText,input:d.querySelector('#chat-studio-input')?.value}})()`);
    const shot = `tc24-${name}-390x844.png`;
    fs.writeFileSync(path.join(__dirname, shot), Buffer.from((await p.cmd('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    const chatReqs = log.requests.filter((r) => /api\/chat/.test(r.url)).length;
    // close dialog, use a hero link (client-side navigation)
    await L.clickSel(p, '[aria-label="Close assistant modal"]'); await L.sleep(400);
    const dialogClosed = await p.ev(`!document.querySelector('[role=dialog]')`);
    await p.ev('scrollTo(0,0)'); await L.sleep(400);
    const heroHref = await p.ev(`document.querySelector('section.hero .actions a, .actions a').getAttribute('href')`);
    await L.clickSel(p, 'section.hero .actions a, .actions a');
    await L.sleep(2500);
    const afterNav = await p.ev(`({path:location.pathname,title:document.title,h1:document.querySelector('h1')?.innerText})`);
    if (name === 'B-offline') await p.cmd('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    const bot = d ? d.msgs.filter((m) => !/you/i.test(m.who || '')) : [];
    const failMsg = bot.at(-1)?.text || '';
    const r = { run: name, label: 'mocked', browser: b.version, suggestion: sugg, shown: !!shown, chatRequests: chatReqs, mockLog: log.chat, dialog: d, failMsg, dialogClosed, heroHref, afterNav, exceptions: log.exceptions, consoleErrors: log.console.filter((c) => /^error/.test(c)), screenshot: shot };
    r.checks = {
      dialogOpen: !!d,
      failureMessageShown: failMsg !== '' && !/^Yes|We offer/.test(failMsg),
      failMsgLinksWhatsApp: d.links.some((l) => /^https:\/\/wa\.me\/919862087157/.test(l.href)),
      contactLink: d.links.some((l) => l.href === '/contact'),
      noClaims: !CLAIMS.test(failMsg),
      suggestionVisibleAsVisitorMsg: d.msgs.some((m) => /you/i.test(m.who || '') && m.text === sugg),
      noUncaught: log.exceptions.length === 0,
      pageUsable: dialogClosed && afterNav.path === heroHref,
    };
    r.pass = Object.values(r.checks).every(Boolean);
    return r;
  } finally { await b.close(); }
}

(async () => {
  const results = [];
  for (const [n, i] of [['A-500', 1], ['B-offline', 2]]) {
    const r = await run(n, i); results.push(r);
    console.log(n, r.pass, JSON.stringify(r.checks), JSON.stringify({ fail: r.failMsg, links: r.dialog?.links, nav: r.afterNav, exc: r.exceptions, cerr: r.consoleErrors, reqs: r.chatRequests }));
  }
  L.write('tc24-results.json', { origin: L.ORIGIN, date: new Date().toISOString(), label: 'mocked (P-06): HTTP 500 via CDP Fetch.fulfillRequest; offline via Network.emulateNetworkConditions', results });
})().catch((e) => { console.error(e); process.exitCode = 1; });
