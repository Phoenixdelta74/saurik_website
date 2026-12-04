// Use the existing Stage 6 local preview on 4290. Intercept every analytics call.
const fs = require('node:fs');
const path = require('node:path');
const L = require('../lib.cjs');

const privacyToggle = 'input[type=checkbox]';
const pauseToggle = '.living-bg-toggle';
const launcher = '.pv-fab--chat .pv-fab-launcher';
const visibleNudge = '.pv-nudge[data-state=visible]';
const chatOpen = `!!document.querySelector('[aria-label="Close assistant modal"]')`;
const value = (key) => `localStorage.getItem(${JSON.stringify(key)})`;
const click = (selector) => `document.querySelector(${JSON.stringify(selector)}).click()`;

async function wait(c, expression, timeout = 4000) {
  const until = Date.now() + timeout;
  do {
    const result = await c.ev(expression);
    if (result) return result;
    await L.sleep(120);
  } while (Date.now() < until);
  return null;
}

async function revealNudge(c) {
  // Keep the initial scroll, then find a clear bubble zone if hero content overlaps it.
  await c.ev("scrollTo({top:200,behavior:'instant'})");
  const first = await wait(c, `document.querySelector(${JSON.stringify(visibleNudge)}) && performance.now()`, 5100);
  if (first) return { shownAt: first, y: 200 };
  for (const y of [280, 360, 440, 520, 640, 800, 1000, 1200]) {
    await c.ev(`scrollTo({top:${y},behavior:'instant'})`);
    const shownAt = await wait(c, `document.querySelector(${JSON.stringify(visibleNudge)}) && performance.now()`, 330);
    if (shownAt) return { shownAt, y };
  }
  return { shownAt: null };
}

(async () => {
  const b = await L.launch();
  const c = await L.connect(b);
  const out = { browser: b.version, widths: {} };
  let metricsMode = 'ok';
  const requests = [];
  c.on((m) => {
    if (m.method !== 'Fetch.requestPaused') return;
    const { requestId, request } = m.params;
    const body = JSON.parse(request.postData || '{}');
    // Exclude pseudonymous identifier values from the report.
    requests.push({ event: body.event, page: body.page, keys: Object.keys(body).sort() });
    const command = metricsMode === 'fail' ? 'Fetch.failRequest' : 'Fetch.fulfillRequest';
    const params = metricsMode === 'fail' ? { errorReason: 'Failed' } : { responseCode: metricsMode === '500' ? 500 : 202 };
    c.cmd(command, { requestId, ...params }).catch(() => {});
  });
  const intercept = () => c.cmd('Fetch.enable', { patterns: [{ urlPattern: '*/api/metrics*' }] });
  try {
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      const row = out.widths[w] = {};
      console.log('Starting', w);
      await L.fresh(c, { w, h });
      await intercept();
      await L.nav(c, L.ORIGIN + '/privacy', 1000);
      await wait(c, `document.querySelector('${privacyToggle}') && !document.querySelector('${privacyToggle}').disabled`);
      await c.ev(click(privacyToggle));
      await L.sleep(400);
      row.consent = await c.ev(value('site-metrics'));
      const start = requests.length;
      await c.ev(click('header a[href="/"]'));
      await L.sleep(1200);
      row.viaLink = requests.slice(start);
      const directStart = requests.length;
      await L.nav(c, L.URL, 1000);
      row.direct = requests.slice(directStart);
      metricsMode = '500';
      const failureStart = requests.length;
      await L.nav(c, L.URL, 1100);
      row.metricFailureNudge = await revealNudge(c);
      await c.ev(click(launcher));
      await L.sleep(450);
      row.metricFailureChat = await c.ev(chatOpen);
      row.metricFailureRequests = requests.slice(failureStart);
      metricsMode = 'fail';
      const networkStart = requests.length;
      await c.ev("localStorage.removeItem('assistant-nudge')");
      await L.nav(c, L.URL, 1000);
      row.networkFailureNudge = await revealNudge(c);
      await c.ev(click(launcher));
      await L.sleep(450);
      row.networkFailureChat = await c.ev(chatOpen);
      row.networkFailureRequests = requests.slice(networkStart);
      metricsMode = 'ok';
      await c.cmd('Fetch.disable');
      await L.fresh(c, { w, h });
      await intercept();
      const functionalRequests = [];
      c.on((envelope) => {
        if (envelope.method === 'Network.requestWillBeSent') {
          const { url, postData } = envelope.params.request;
          functionalRequests.push([url, postData]);
        }
      });
      await L.nav(c, L.URL, 1050);
      await c.ev(click(pauseToggle));
      row.nudge = await revealNudge(c);
      if (row.nudge.shownAt) {
        row.nudgeClearance = await c.ev(`(()=>{const r=document.querySelector('${visibleNudge}').getBoundingClientRect();return [...document.querySelectorAll('main a[data-placement=hero], #start-enquiry a')].every(e=>{const b=e.getBoundingClientRect();return Math.min(r.right,b.right)-Math.max(r.left,b.left)<=1 || Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)<=1})})()`);
        await c.ev(click('.pv-nudge__close'));
      }
      await L.nav(c, L.URL, 1100);
      row.storage = await c.ev("({local:Object.fromEntries(Object.entries(localStorage)),session:Object.keys(sessionStorage),cookies:document.cookie,paused:document.querySelector('.living-bg-toggle').getAttribute('aria-pressed'),background:document.querySelector('.living-bg').dataset.state})");
      row.pausedAnimations = await c.ev("document.querySelector('.living-bg').getAnimations({subtree:true}).filter(a=>a.playState==='running').length");
      await L.sleep(10000);
      row.pausedAnimationsAfter10s = await c.ev("document.querySelector('.living-bg').getAnimations({subtree:true}).filter(a=>a.playState==='running').length");
      row.functionalValuesSent = Object.values(row.storage.local).some((v) =>
        functionalRequests.some(([url, body]) => url.includes(v) || body?.includes(v)));
      await c.ev(click(pauseToggle));
      await L.nav(c, L.URL, 1000);
      row.unpaused = await c.ev("document.querySelector('.living-bg').dataset.state");
      await c.ev(click('main a[href="/software"][data-placement=hero]'));
      await L.sleep(700);
      row.software = await c.ev("({path:location.pathname, homeControls:document.querySelectorAll('.living-bg,.pv-nudge,.pv-fab,.pv-fab-footer').length})");
      row.exceptions = c.exceptions.slice();
      await c.cmd('Fetch.disable');
      console.log('Completed', w);
    }
  } catch (error) {
    out.error = String(error.stack || error);
    process.exitCode = 1;
  } finally {
    c.ws.close();
    await b.close();
    fs.writeFileSync(path.join(__dirname, 'focused-browser-results.json'), JSON.stringify(out, null, 2));
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
