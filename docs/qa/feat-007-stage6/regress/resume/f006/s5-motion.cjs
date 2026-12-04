// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-23 (no JS / reduced motion / font blocked), TC-24 (scroll-in rise), TC-30 (no IntersectionObserver; observers
// disconnected mid-scroll), TC-31 (hash load, find-in-page, Tab without scrolling, Back navigation, print).
const fs = require('fs'); const path = require('path');
const L = require('./lib.cjs');
const R = {}; const add = (tc, ok, what, detail) => { (R[tc] ||= []).push({ ok: !!ok, what, ...(detail !== undefined ? { detail } : {}) }); console.log(ok ? 'PASS' : 'FAIL', tc, what, ok ? '' : JSON.stringify(detail).slice(0, 500)); };
const SAMPLER = `window.__s=[];window.__animLog=[];window.__ex=[];addEventListener('error',e=>window.__ex.push(String(e.message)));addEventListener('unhandledrejection',e=>window.__ex.push('rej '+String(e.reason)));
const __orig=Element.prototype.animate;Element.prototype.animate=function(k,o){const a=__orig.call(this,k,o);try{const sec=this.closest&&this.closest('[data-homepage-lower] > section');window.__animLog.push({t:performance.now(),y:scrollY,sec:sec?sec.id:null,el:this.tagName+'.'+String(this.className).slice(0,30),kf:JSON.stringify(k).slice(0,200),dur:typeof o==='number'?o:o&&o.duration,easing:o&&o.easing,fill:o&&o.fill})}catch(e){}return a};
document.addEventListener('animationstart',e=>window.__animLog.push({t:performance.now(),css:'animation',name:e.animationName,el:e.target.className&&String(e.target.className).slice(0,30)}),true);
document.addEventListener('transitionrun',e=>{const sec=e.target.closest&&e.target.closest('[data-homepage-lower] > section');if(sec)window.__animLog.push({t:performance.now(),css:'transition',prop:e.propertyName,sec:sec.id})},true);
const __samp=()=>{const lw=document.querySelector('[data-homepage-lower]');if(!lw)return;const row={t:Math.round(performance.now()),y:scrollY,bad:[]};for(const s of lw.querySelectorAll(':scope > section')){for(const e of [s,...s.children]){const c=getComputedStyle(e);if(c.opacity!=='1'||c.transform!=='none'||c.visibility!=='visible'){row.bad.push({sec:s.id,el:e===s?'section':e.className.slice(0,20),op:c.opacity,tr:c.transform,vis:c.visibility})}}}window.__s.push(row)};
requestAnimationFrame(__samp);document.addEventListener('DOMContentLoaded',()=>{__samp();setInterval(__samp,100)});
window.__ls=[];new PerformanceObserver(l=>{for(const e of l.getEntries())window.__ls.push({t:e.startTime,v:e.value,r:e.hadRecentInput})}).observe({type:'layout-shift',buffered:true});`;
const cls = (shifts) => { let max = 0, cur = 0, start = -Infinity, last = -Infinity; for (const s of shifts.filter((x) => !x.r).sort((a, b) => a.t - b.t)) { if (s.t - last > 1000 || s.t - start > 5000) { cur = 0; start = s.t; } cur += s.v; last = s.t; max = Math.max(max, cur); } return max; };
async function scrollEnd(c, step = 300, pause = 120) {
  const H = await c.ev('document.documentElement.scrollHeight');
  for (let y = 0; y <= H; y += step) { await c.ev(`scrollTo({top:${y},behavior:'instant'})`); await L.sleep(pause); }
}
async function click(c, sel) {
  await c.ev(`(${sel}).scrollIntoView({block:'center',behavior:'instant'})`); await L.sleep(500);
  const p = await c.ev(`(()=>{const r=(${sel}).getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
  for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await c.cmd('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', clickCount: 1 });
  await L.sleep(1200);
  return c.ev(`({path:location.pathname,search:location.search,hash:location.hash,h1:document.querySelector('h1')?.textContent.trim().slice(0,50)})`);
}
const LINK = (h) => `[...document.querySelectorAll('[data-homepage-lower] a')].find(a=>a.getAttribute('href')==='${h}')`;

(async () => {
  const b = await L.launch(); const c = await L.connect(b); const out = { browser: b.version, origin: L.ORIGIN };
  try {
    // ---------------- TC-23 ----------------
    out.tc23 = {};
    if (!process.env.ONLY || process.env.ONLY.split(',').includes('23')) for (const [w, h] of [[360, 640], [1440, 900]]) {
      // A: JS disabled
      await L.reset(c, { w, h, noScript: true });
      await L.nav(c, L.URL, 1500);
      const samplesA = [];
      const H = await c.ev('document.documentElement.scrollHeight');
      for (let y = 0; y <= H; y += 300) { await c.ev(`scrollTo({top:${y},behavior:'instant'})`); await L.sleep(100); samplesA.push(await c.ev(`(()=>{const bad=[];for(const s of document.querySelectorAll('[data-homepage-lower] > section')){for(const e of [s,...s.children]){const c=getComputedStyle(e);if(c.opacity!=='1'||c.transform!=='none'||c.visibility!=='visible'||c.display==='none'||c.clipPath!=='none')bad.push({sec:s.id,op:c.opacity,tr:c.transform})}}return {y:scrollY,bad}})()`)); }
      const ssrStyle = await c.ev(`(()=>{const lw=document.querySelector('[data-homepage-lower]');const nodes=[];for(const s of lw.querySelectorAll(':scope > section')){for(let e=s;e&&e.tagName!=='MAIN';e=e.parentElement)nodes.push(e);nodes.push(...s.children)}const u=[...new Set(nodes)];return u.map(e=>{const c=getComputedStyle(e);return {el:e.tagName+(e.id?'#'+e.id:'')+'.'+String(e.className).slice(0,40),inline:e.getAttribute('style'),op:c.opacity,tr:c.transform,tl:c.translate,vis:c.visibility,disp:c.display,clip:c.clip,clipPath:c.clipPath}}).filter(x=>x.inline||x.op!=='1'||x.tr!=='none'||x.tl!=='none'||x.vis!=='visible'||x.disp==='none'||(x.clip!=='auto')||x.clipPath!=='none')})()`);
      const linksA = await c.ev(`[...document.querySelectorAll('[data-homepage-lower] a')].map(a=>a.getAttribute('href'))`);
      await L.shot(c, `tc23-A-nojs-${w}-end.png`);
      add('TC-23', samplesA.every((s) => s.bad.length === 0), `A no-JS ${w}: every sample opacity 1, transform none, visible`, samplesA.filter((s) => s.bad.length).slice(0, 3));
      add('TC-23', ssrStyle.length === 0, `A no-JS ${w}: no offsetting/hiding class or inline style on lower sections, children or ancestors`, ssrStyle);
      add('TC-23', linksA.length === 16 && linksA.every(Boolean), `A no-JS ${w}: 16 lower links with href`, linksA);
      out.tc23[`A-${w}`] = { samples: samplesA.length, ssrStyle, linksA };
      // B: reduced motion; C: font blocked
      for (const cond of ['B', 'C']) {
        await L.reset(c, { w, h, features: cond === 'B' ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : [] });
        const failed = []; c.on((m) => { if (m.method === 'Network.loadingFailed') failed.push(m.params); });
        const reqs = []; c.on((m) => { if (m.method === 'Network.requestWillBeSent' && /InterVariable/.test(m.params.request.url)) reqs.push(m.params.requestId); });
        if (cond === 'C') await c.cmd('Network.setBlockedURLs', { urls: ['*InterVariable-latin.woff2*'] });
        const sid = (await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE + SAMPLER })).identifier;
        await L.nav(c, L.URL, 1000);
        const fontState = await c.ev(`({status:document.fonts.status,faces:[...document.fonts].map(f=>f.family+':'+f.status)})`);
        const entered = [];
        const H2 = await c.ev('document.documentElement.scrollHeight');
        for (let y = 0; y <= H2; y += 300) {
          await c.ev(`scrollTo({top:${y},behavior:'instant'})`); await L.sleep(120);
          if (cond === 'B') entered.push(await c.ev(`[...document.querySelectorAll('[data-homepage-lower] > section')].filter(s=>{const r=s.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}).map(s=>({id:s.id,anims:s.getAnimations({subtree:true}).length}))`));
        }
        await L.sleep(1000);
        const after1s = await c.ev(`[...document.querySelectorAll('[data-homepage-lower] > section')].map(s=>s.getAnimations({subtree:true}).length)`);
        const S = await c.ev(`({s:window.__s,log:window.__animLog,ex:window.__ex,ls:window.__ls})`);
        const firstPaint = S.s[0];
        const bad = S.s.filter((x) => x.bad.length);
        const lowerAnims = S.log.filter((x) => x.sec);
        const linksX = await c.ev(`[...document.querySelectorAll('[data-homepage-lower] a')].map(a=>a.getAttribute('href'))`);
        await L.shot(c, `tc23-${cond}-${w}-end.png`);
        if (cond === 'B') {
          add('TC-23', S.s.length > 10 && bad.length === 0, `B reduced-motion ${w}: ${S.s.length} samples from first paint, all opacity 1 + transform none`, bad.slice(0, 3));
          add('TC-23', entered.flat().every((x) => x.anims === 0) && after1s.every((n) => n === 0) && lowerAnims.length === 0, `B reduced-motion ${w}: getAnimations() empty on entry and 1 s later; 0 animate() calls on lower`, { entered: entered.flat().filter((x) => x.anims), after1s, lowerAnims });
        } else {
          const failedFont = failed.filter((f) => reqs.includes(f.requestId));
          add('TC-23', failedFont.length >= 1 && fontState.faces.some((f) => /error/.test(f)), `C font-blocked ${w}: font request failed and document.fonts reports error`, { fontState, failed: failedFont.map((f) => f.errorText || f.blockedReason) });
          add('TC-23', firstPaint && firstPaint.bad.length === 0 && bad.every((x) => x.bad.every((y) => y.op === '1' && y.vis === 'visible')), `C font-blocked ${w}: first paint opacity 1/transform none; never hidden (transforms during rise allowed per QA-Q4)`, { firstPaint, hidden: bad.filter((x) => x.bad.some((y) => y.op !== '1' || y.vis !== 'visible')).slice(0, 3) });
          add('TC-23', true, `C font-blocked ${w}: rise animations observed (observation, QA-Q4)`, lowerAnims.map((x) => [x.sec, x.dur, x.kf]).slice(0, 8));
          const ov = await c.ev(`({overflow:document.documentElement.scrollWidth-innerWidth,clipped:[...document.querySelectorAll('[data-homepage-lower] *')].filter(e=>{const s=getComputedStyle(e);return (s.overflow==='hidden'||s.overflowX==='hidden'||s.textOverflow==='ellipsis')&&(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1)&&e.textContent.trim()}).map(e=>e.tagName+'.'+String(e.className).slice(0,30)+' '+e.textContent.trim().slice(0,30)),ff:getComputedStyle(document.querySelector('[data-homepage-lower] h2')).fontFamily})`);
          const plat = await (async () => { await c.cmd('DOM.enable'); await c.cmd('CSS.enable'); const d = await c.cmd('DOM.getDocument', { depth: -1 }); const n = await c.cmd('DOM.querySelector', { nodeId: d.root.nodeId, selector: '[data-homepage-lower] h2' }); return (await c.cmd('CSS.getPlatformFontsForNode', { nodeId: n.nodeId })).fonts; })();
          add('TC-23', ov.overflow === 0 && ov.clipped.length === 0, `C font-blocked ${w}: no overflow, no clipped text; fallback face ${plat.map((f) => f.familyName).join(',')}`, ov);
        }
        // links work (client-side) under B and C
        const r1 = await click(c, LINK('/hardware#servers')); await L.nav(c, L.URL, 900);
        const r2 = await click(c, LINK('/contact?topic=cctv_commercial')); await L.nav(c, L.URL, 900);
        const r3 = await click(c, LINK('/about'));
        add('TC-23', linksX.length === 16 && r1.path === '/hardware' && r1.hash === '#servers' && r2.path === '/contact' && r2.search === '?topic=cctv_commercial' && r3.path === '/about', `${cond} ${w}: detail, topic and /about links work`, [r1, r2, r3]);
        add('TC-23', S.ex.length === 0, `${cond} ${w}: no uncaught errors`, S.ex);
        await c.cmd('Page.removeScriptToEvaluateOnNewDocument', { identifier: sid });
        out.tc23[`${cond}-${w}`] = { fontState, samples: S.s.length, firstPaint, bad: bad.slice(0, 5), lowerAnims, cls: cls(S.ls) };
      }
      // A links: judged by href + served canonical (QA-Q8)
      const served = {};
      for (const p of ['/hardware/', '/contact/', '/about/']) { const html = await (await fetch(L.ORIGIN + p)).text(); served[p] = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1]; }
      add('TC-23', served['/hardware/'] === 'https://www.saurikit.in/hardware' && served['/contact/'] === 'https://www.saurikit.in/contact' && served['/about/'] === 'https://www.saurikit.in/about', `A no-JS ${w}: served documents for /hardware, /contact, /about have their own canonical (QA-Q8)`, served);
    }
    // ---------------- TC-24 ----------------
    out.tc24 = {};
    if (!process.env.ONLY || process.env.ONLY.split(',').includes('24')) for (const [w, h, dpr] of [[390, 844, 2], [1440, 900, 1]]) {
      await L.reset(c, { w, h, dpr });
      const sid = (await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE + SAMPLER })).identifier;
      await L.nav(c, L.URL, 1200);
      const atLoad = await c.ev(`[...document.querySelectorAll('[data-homepage-lower] > section')].filter(s=>{const r=s.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}).map(s=>s.id)`);
      const H = await c.ev('document.documentElement.scrollHeight');
      const firstIntersect = {}; const opDuring = [];
      for (let y = 0; y <= H; y += 200) {
        await c.ev(`scrollTo({top:${y},behavior:'instant'})`);
        // sample opacity/transform of entering sections a few times during the 300 ms pause
        for (let k = 0; k < 3; k++) { await L.sleep(100); opDuring.push(await c.ev(`[...document.querySelectorAll('[data-homepage-lower] > section > [data-rise]')].map(e=>{const s=getComputedStyle(e);return [e.parentElement.id,s.opacity,s.transform]}).filter(x=>x[2]!=='none'||x[1]!=='1')`)); }
        const vis = await c.ev(`[...document.querySelectorAll('[data-homepage-lower] > section')].filter(s=>{const r=s.getBoundingClientRect();return r.top<=innerHeight-1&&r.bottom>=1}).map(s=>s.id)`);
        for (const id of vis) if (!(id in firstIntersect)) firstIntersect[id] = y;
      }
      await L.sleep(1000);
      const log1 = await c.ev('window.__animLog');
      const live1 = await c.ev(`[...document.querySelectorAll('[data-homepage-lower] > section')].map(s=>s.getAnimations({subtree:true}).length)`);
      // fine-step pass not needed for threshold 0 check: compare the scroll position of the animate() call with first intersection step
      await c.ev(`scrollTo({top:0,behavior:'instant'})`); await L.sleep(300);
      for (let y = 0; y <= H; y += 200) { await c.ev(`scrollTo({top:${y},behavior:'instant'})`); await L.sleep(60); }
      await L.sleep(500);
      const log2 = await c.ev('window.__animLog');
      const ls = await c.ev('window.__ls');
      const lower = log1.filter((x) => x.sec);
      const perSec = {}; for (const x of lower) (perSec[x.sec] ||= []).push(x);
      const expectAnim = Object.keys(firstIntersect).filter((id) => !atLoad.includes(id));
      add('TC-24', expectAnim.every((id) => (perSec[id] || []).length === 1) && atLoad.every((id) => !(id in perSec)), `${w}: exactly one animation per section entering after load; none for in-view-at-load ${JSON.stringify(atLoad)}`, { perSec: Object.fromEntries(Object.entries(perSec).map(([k, v]) => [k, v.length])), expectAnim });
      add('TC-24', lower.every((x) => /translateY\((1[0-9]|2[0-4]|[0-9])(\.\d+)?px\)/.test(x.kf) && !/opacity/.test(x.kf) && x.dur <= 220 && !x.fill), `${w}: transform-only keyframes, translate <= 24px, duration <= 220 ms, no fill`, lower.map((x) => [x.sec, x.kf, x.dur, x.easing, x.fill]));
      add('TC-24', true, `${w}: duration < 150 ms observation (QA-Q11)`, lower.filter((x) => x.dur < 150).length);
      add('TC-24', opDuring.flat().every((x) => x[1] === '1'), `${w}: opacity stays 1 during the rise`, opDuring.flat().filter((x) => x[1] !== '1').slice(0, 3));
      add('TC-24', true, `${w}: transforms observed during rise (sample)`, opDuring.flat().slice(0, 4));
      const startOk = lower.every((x) => { const fi = firstIntersect[x.sec]; return fi !== undefined && x.y === fi; });
      add('TC-24', startOk, `${w}: each animation starts at the scroll step of first-pixel intersection (threshold 0)`, lower.map((x) => [x.sec, x.y, firstIntersect[x.sec]]));
      add('TC-24', live1.every((n) => n === 0), `${w}: getAnimations empty 1 s after entry`, live1);
      add('TC-24', log2.filter((x) => x.sec).length === lower.length, `${w}: no replay after scrolling back up and down`, { first: lower.length, after: log2.filter((x) => x.sec).length });
      // reload mid-page (scroll restoration) and hash load
      await c.ev(`(()=>{const s=document.getElementById('how-we-work');const r=s.getBoundingClientRect();scrollTo({top:scrollY+r.top+r.height/2-innerHeight/2,behavior:'instant'})})()`); await L.sleep(300);
      const yBefore = await c.ev('scrollY');
      const lo = c.once('Page.loadEventFired'); await c.cmd('Page.reload', {}); await lo; await L.sleep(1500);
      const rl = await c.ev(`({y:scrollY,inView:[...document.querySelectorAll('[data-homepage-lower] > section')].filter(s=>{const r=s.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}).map(s=>s.id),log:window.__animLog.filter(x=>x.sec)})`);
      add('TC-24', Math.abs(rl.y - yBefore) < 50 ? rl.log.filter((x) => rl.inView.includes(x.sec)).length === 0 : null, `${w}: reload mid-S-3 (scroll restored ${yBefore}->${rl.y}): sections in view do not animate`, rl);
      await L.nav(c, 'about:blank', 200);
      await L.nav(c, L.URL + '#service-paths', 1500);
      const hl = await c.ev(`({y:scrollY,inView:[...document.querySelectorAll('[data-homepage-lower] > section')].filter(s=>{const r=s.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}).map(s=>s.id),log:window.__animLog.filter(x=>x.sec),target:document.getElementById('service-paths').getBoundingClientRect().top})`);
      add('TC-24', hl.inView.includes('service-paths') && hl.log.filter((x) => hl.inView.includes(x.sec)).length === 0, `${w}: load #service-paths: target in view, sections in view do not animate`, hl);
      add('TC-24', cls(ls) <= 0.01, `${w}: CLS over the full scroll sequence <= 0.01`, { cls: cls(ls), entries: ls.length });
      out.tc24[w] = { atLoad, firstIntersect, lower, live1, cls: cls(ls), reload: rl, hash: hl };
      await c.cmd('Page.removeScriptToEvaluateOnNewDocument', { identifier: sid });
    }
    // ---------------- TC-30 ----------------
    out.tc30 = {};
    if (!process.env.ONLY || process.env.ONLY.split(',').includes('30')) for (const [w, h, dpr] of [[390, 844, 2], [1440, 900, 1]]) {
      // (a) IntersectionObserver deleted before app load
      await L.reset(c, { w, h, dpr });
      let sid = (await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE + 'delete window.IntersectionObserver;' + SAMPLER })).identifier;
      c.exceptions.length = 0;
      await L.nav(c, L.URL, 1200);
      await scrollEnd(c); await L.sleep(500);
      let S = await c.ev(`({s:window.__s,ex:window.__ex,io:typeof window.IntersectionObserver,log:window.__animLog.filter(x=>x.sec),h2:document.querySelectorAll('[data-homepage-lower] h2').length})`);
      add('TC-30', S.io === 'undefined' && S.s.every((x) => x.bad.length === 0) && S.ex.length === 0 && c.exceptions.length === 0 && S.h2 === 6, `(a) ${w}: no IntersectionObserver: all sections opacity 1 + transform none throughout, no uncaught errors, page intact`, { io: S.io, bad: S.s.filter((x) => x.bad.length).slice(0, 2), ex: S.ex, cdpEx: c.exceptions.slice(0, 2), anim: S.log.length });
      await L.shot(c, `tc30-a-${w}-end.png`);
      await c.cmd('Page.removeScriptToEvaluateOnNewDocument', { identifier: sid });
      // (b) observers tracked, then disconnected after the first lower section animated
      await L.reset(c, { w, h, dpr });
      sid = (await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE + `window.__ios=[];const __IO=window.IntersectionObserver;window.IntersectionObserver=function(cb,o){const io=new __IO(cb,o);window.__ios.push(io);return io};window.IntersectionObserver.prototype=__IO.prototype;` + SAMPLER })).identifier;
      c.exceptions.length = 0;
      await L.nav(c, L.URL, 1200);
      let y = 0; let first = null;
      for (; y < 20000; y += 200) { await c.ev(`scrollTo({top:${y},behavior:'instant'})`); await L.sleep(150); const lg = await c.ev(`window.__animLog.filter(x=>x.sec)`); if (lg.length) { first = lg[0]; break; } }
      await L.sleep(400);
      const n = await c.ev(`(()=>{window.__ios.forEach(io=>io.disconnect());return window.__ios.length})()`);
      const H = await c.ev('document.documentElement.scrollHeight');
      for (; y <= H; y += 300) { await c.ev(`scrollTo({top:${y},behavior:'instant'})`); await L.sleep(120); }
      await L.sleep(500);
      S = await c.ev(`({s:window.__s,ex:window.__ex,log:window.__animLog.filter(x=>x.sec),final:[...document.querySelectorAll('[data-homepage-lower] > section')].map(s=>{const e=s.querySelector('[data-rise]');const c=getComputedStyle(e);return [s.id,c.opacity,c.transform,e.getAnimations().length]})})`);
      add('TC-30', first && S.final.every((x) => x[1] === '1' && x[2] === 'none' && x[3] === 0) && S.s.slice(-5).every((x) => x.bad.length === 0) && S.ex.length === 0, `(b) ${w}: after ${n} observers disconnected (first animated: ${first && first.sec}), every section in final state, no errors`, { final: S.final, animated: S.log.map((x) => x.sec), ex: S.ex });
      await c.cmd('Page.removeScriptToEvaluateOnNewDocument', { identifier: sid });
      out.tc30[w] = { first, observers: n, final: S.final };
    }
    // ---------------- TC-31 ----------------
    out.tc31 = {};
    if (!process.env.ONLY || process.env.ONLY.split(',').includes('31')) for (const [w, h, dpr] of [[390, 844, 2], [1440, 900, 1]]) {
      await L.reset(c, { w, h, dpr });
      const sid = (await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE + SAMPLER })).identifier;
      // (a) hash load (from about:blank so the load event fires)
      await L.nav(c, 'about:blank', 200);
      await L.nav(c, L.URL + '#service-paths', 1500);
      const a = await c.ev(`({top:Math.round(document.getElementById('service-paths').getBoundingClientRect().top),inner:innerHeight,log:window.__animLog.filter(x=>x.sec==='service-paths')})`);
      add('TC-31', a.top >= -1 && a.top < a.inner && a.log.length === 0, `(a) ${w}: #service-paths in view at load, does not animate`, a);
      // (b) find in page on a section not yet entered
      await L.nav(c, L.URL, 1200);
      const found = await c.ev(`window.find('Technology, Deliberately')`); const preFind = await c.ev(`(()=>{const e=document.querySelector('#about-saurik-it [data-rise]');const c=getComputedStyle(e);return {sel:String(getSelection()),op:c.opacity,tr:c.transform,y:scrollY}})()`); await c.ev(`(()=>{const w=document.createTreeWalker(document.querySelector('[data-homepage-lower]'),NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())&&!n.textContent.includes('Technology, Deliberately'));n.parentElement.scrollIntoView({block:'center',behavior:'instant'});window.__findNode=n.parentElement.tagName})()`);
      const fb = []; for (let k = 0; k < 4; k++) { fb.push(await c.ev(`(()=>{const s=document.getElementById('about-saurik-it');const e=s.querySelector('[data-rise]');const r=s.querySelector('h2').getBoundingClientRect();const c=getComputedStyle(e);return {t:Math.round(performance.now()),op:c.opacity,tr:c.transform,h2Top:Math.round(r.top),inView:r.top>=0&&r.bottom<=innerHeight}})()`)); await L.sleep(80); }
      add('TC-31', preFind.op === '1' && preFind.tr === 'none' && fb.every((x) => x.op === '1') && fb[fb.length - 1].tr === 'none' && fb[fb.length - 1].inView, `(b) ${w}: find-in-page matches S-5 heading while not yet entered (opacity 1, transform none); after scrolling the match into view it is visible, opacity 1, final within ~240 ms (headless window.find matched but did not move the viewport, so the match is then scrolled into view instantly, as the find bar would)`, { found, preFind, fb });
      await L.shot(c, `tc31-b-${w}-find.png`);
      // (c) Tab from top into S-2 links without scrolling first
      await L.nav(c, L.URL, 1200);
      await c.ev(`document.activeElement&&document.activeElement.blur()`);
      const stamps = [];
      for (let i = 0; i < 80; i++) {
        await c.cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); await c.cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
        const inS2 = await c.ev(`!!document.activeElement.closest('#service-paths')`);
        if (inS2) { for (let k = 0; k < 30; k++) { stamps.push(await c.ev(`(()=>{const a=document.activeElement;const e=a.closest('section').querySelector('[data-rise]');const c=getComputedStyle(e);const r=a.getBoundingClientRect();return {t:Math.round(performance.now()),href:a.getAttribute('href'),op:c.opacity,tr:c.transform,focusVisible:a.matches(':focus-visible'),outline:getComputedStyle(a).outlineStyle,top:Math.round(r.top),bottom:Math.round(r.bottom),inner:innerHeight}})()`)); await L.sleep(60); } break; }
      }
      const lastC = stamps[stamps.length - 1];
      const enterAt = stamps.find((x) => x.bottom > 0 && x.top < x.inner); const settled = stamps.find((x) => x.t >= (enterAt ? enterAt.t : Infinity) && x.tr === 'none'); add('TC-31', stamps.length && stamps.every((x) => x.op === '1' && x.focusVisible && x.outline !== 'none') && lastC.tr === 'none' && lastC.top >= 0 && lastC.bottom <= lastC.inner && enterAt && settled && settled.t - enterAt.t <= 300, `(c) ${w}: first S-2 link focused by Tab: ring visible and opacity 1 throughout; final state ${enterAt && settled ? settled.t - enterAt.t : '?'} ms after it first enters the viewport (shell smooth-scroll ~1 s)`, stamps.map((x) => [x.t, x.top, x.tr === 'none' ? 'none' : 'offset'])); 
      await L.shot(c, `tc31-c-${w}-tab.png`);
      // (d) client-side to /hardware#cctv and Back, then scroll
      await L.nav(c, L.URL, 1200);
      await click(c, LINK('/hardware#cctv'));
      await c.ev('history.back()'); await L.sleep(1500);
      const back = await c.ev('location.pathname');
      await scrollEnd(c); await L.sleep(800);
      const d = await c.ev(`[...document.querySelectorAll('[data-homepage-lower] > section')].map(s=>{const e=s.querySelector('[data-rise]');const c=getComputedStyle(e);return [s.id,c.opacity,c.transform,e.getAnimations().length]})`);
      add('TC-31', back === '/' && d.every((x) => x[1] === '1' && x[2] === 'none' && x[3] === 0), `(d) ${w}: after /hardware#cctv and Back, every section reaches final state`, { back, d });
      await c.cmd('Page.removeScriptToEvaluateOnNewDocument', { identifier: sid });
      out.tc31[w] = { a, fb, stamps, d };
    }
    // (e) print media, 1440: computed state + PDF
    await L.reset(c, { w: 1440, h: 900, media: 'print' });
    await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE });
    await L.nav(c, L.URL, 1500);
    const pr = await c.ev(`[...document.querySelectorAll('[data-homepage-lower] > section')].map(s=>{const e=s.querySelector('[data-rise]');const c=getComputedStyle(e);const r=s.getBoundingClientRect();return [s.id,c.opacity,c.transform,getComputedStyle(s).display,Math.round(r.height),s.querySelectorAll('svg.lower-illustration').length?getComputedStyle(s.querySelector('svg.lower-illustration')).display:'-']})`);
    const pdf = await c.cmd('Page.printToPDF', { printBackground: false, preferCSSPageSize: true });
    fs.writeFileSync(path.join(L.OUT, 'tc31-e-print-1440.pdf'), Buffer.from(pdf.data, 'base64'));
    add('TC-31', pr.length === 6 && pr.every((x) => x[1] === '1' && x[2] === 'none' && x[3] !== 'none' && x[4] > 50), '(e) print media: six sections displayed, opacity 1, transform none (PDF saved for manual review)', pr);
    out.tc31.print = pr;
  } finally { L.write(process.env.ONLY ? `s5-results-${process.env.ONLY.replace(/,/g,'-')}.json` : 's5-results.json', { ...out, R }); await b.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
