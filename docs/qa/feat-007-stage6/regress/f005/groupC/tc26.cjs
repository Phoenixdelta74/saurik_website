// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-26 (AC-26, NFR-06): no metrics from the preview. 1440x900. localStorage['site-metrics']='yes' before load, GPC/DNT unset.
// Full flow: bubble shown, suggestion 1 selected, answer delivered (LOCAL HARNESS). Repeat with GPC injected.
// Control: same consent on "/" (not the preview) to show the metrics path is live in this build (requests to /api/metrics
// are attempted; vite preview does not serve api/, so the response status there is irrelevant).
const L = require('./lib.cjs');

const CONSENT = `(()=>{try{if(location.origin===${JSON.stringify(L.ORIGIN)}&&localStorage.getItem('site-metrics')===null)localStorage.setItem('site-metrics','yes')}catch(e){}})()`;
const GPC = `Object.defineProperty(Navigator.prototype,'globalPrivacyControl',{configurable:true,get(){return true}})`;
const SM_SPY = `(()=>{window.__sm=[];let v;Object.defineProperty(window,'siteMetrics',{configurable:true,get(){return v},set(x){v=(typeof x==='function')?function(){window.__sm.push([...arguments].map(String).join('|').slice(0,80));return x.apply(this,arguments)}:x;if(x&&typeof x==='object'){for(const k of Object.keys(x))if(typeof x[k]==='function'){const f=x[k];x[k]=function(){window.__sm.push(k+':'+[...arguments].map(a=>JSON.stringify(a)).join('|').slice(0,80));return f.apply(this,arguments)}}}}})})()`;

async function run(name, { gpc = false, route = '/', flow = true } = {}) {
  const b = await L.launch(); const p = await L.attach(b.port);
  try {
    const log = await L.setup(p, { w: 1440, h: 900, preload: [L.SPY, SM_SPY, CONSENT, ...(gpc ? [GPC] : [])] });
    await L.interceptChat(p, 'harness', log);
    await L.nav(p, L.ORIGIN + route);
    const env = await p.ev(`({consent:localStorage.getItem('site-metrics'),gpc:navigator.globalPrivacyControl,dnt:navigator.doNotTrack,metricsScript:[...document.scripts].some(s=>/site-metrics/.test(s.src))})`);
    let flowRes = null;
    if (flow) {
      await L.sleep(1500); await p.ev('scrollTo(0,800)');
      const shown = await L.waitNudge(p, 12000);
      await L.clickSel(p, '.pv-nudge__suggestions li:nth-child(1) button');
      await L.sleep(3000);
      const reply = await p.ev(`[...document.querySelectorAll('[role=dialog] [aria-live=polite] > div')].map(m=>m.lastElementChild?.innerText).at(-1)`);
      flowRes = { shown: !!shown, reply, siteMetricsCalls: await p.ev('window.__sm'), beacons: await p.ev('window.__spy.beacon') };
      await L.clickSel(p, '[aria-label="Close assistant modal"]'); await L.sleep(500);
      // also exercise a pagehide (beacons are often sent there) by navigating away
      await L.nav(p, 'about:blank');
    } else {
      await L.sleep(1500); await p.ev('scrollTo(0,800)'); await L.sleep(3000);
      await p.ev(`(()=>{const l=document.querySelector('.pv-fab--chat .pv-fab-launcher, [aria-label*="assistant" i]');l&&l.click()})()`); await L.sleep(1500);
      const sm = await p.ev('window.__sm'); const beacons = await p.ev('window.__spy.beacon');
      flowRes = { siteMetricsCalls: sm, beacons };
      await L.nav(p, 'about:blank');
    }
    await L.sleep(500);
    const metricsReqs = log.requests.filter((r) => /\/api\/metrics/.test(r.url));
    const sameOriginApi = [...new Set(log.requests.filter((r) => r.url.startsWith(L.ORIGIN + '/api/')).map((r) => r.url.replace(L.ORIGIN, '')))];
    const external = [...new Set(log.requests.filter((r) => !r.url.startsWith(L.ORIGIN) && !r.url.startsWith('data:') && r.url !== 'about:blank').map((r) => new URL(r.url).host))];
    return { run: name, route, browser: b.version, env, flow: flowRes, metricsRequests: metricsReqs.length, metricsDetail: metricsReqs.map((r) => r.method + ' ' + r.url.replace(L.ORIGIN, '')), sameOriginApi, externalHosts: external, exceptions: log.exceptions };
  } finally { await b.close(); }
}

(async () => {
  const results = [];
  results.push(await run('preview consent=yes', {}));
  results.push(await run('preview consent=yes + GPC', { gpc: true }));
  results.push(await run('CONTROL "/" consent=yes (not preview)', { route: '/', flow: false }));
  for (const r of results) console.log(r.run, JSON.stringify({ env: r.env, metrics: r.metricsRequests, detail: r.metricsDetail, api: r.sameOriginApi, ext: r.externalHosts, flow: r.flow, exc: r.exceptions }));
  L.write('tc26-results.json', { origin: L.ORIGIN, date: new Date().toISOString(), label: 'local harness for /api/chat; no live API', results });
  L.stopHarness();
})().catch((e) => { console.error(e); L.stopHarness(); process.exitCode = 1; });
