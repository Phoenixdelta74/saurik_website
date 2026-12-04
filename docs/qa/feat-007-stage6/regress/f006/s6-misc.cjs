// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-12 (AX list semantics), TC-25 (illustration crops, HA-02/03 requests), TC-26 (image requests, throttled and not),
// TC-27 step 5 (metrics opt-in: 0 requests), TC-22 run B + TC-29 step 3 (nudge eligible), TC-33 (zoom, reflow,
// text spacing, forced colours), TC-02 (section screenshots for the layout pattern).
const fs = require('fs'); const path = require('path');
const L = require('./lib.cjs');
const R = {}; const add = (tc, ok, what, detail) => { (R[tc] ||= []).push({ ok: !!ok, what, ...(detail !== undefined ? { detail } : {}) }); console.log(ok ? 'PASS' : 'FAIL', tc, what, ok ? '' : JSON.stringify(detail).slice(0, 500)); };
const ONLY = (n) => !process.env.ONLY || process.env.ONLY.split(',').includes(n);
const OVERLAPS = `(()=>{const lw=document.querySelector('[data-homepage-lower]');const els=[...lw.querySelectorAll('h2,h3,p,li > span,a,figcaption,.lower-label')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');const rs=els.map(e=>{const r=e.getBoundingClientRect();return {e,r}});const X=[];for(let i=0;i<rs.length;i++)for(let j=i+1;j<rs.length;j++){const a=rs[i],b=rs[j];if(a.e.contains(b.e)||b.e.contains(a.e))continue;const ox=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left),oy=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top);if(ox>1&&oy>1)X.push([a.e.tagName+':'+a.e.textContent.trim().slice(0,25),b.e.tagName+':'+b.e.textContent.trim().slice(0,25),Math.round(ox),Math.round(oy)])}
const clipped=[...lw.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);return (s.overflow==='hidden'||s.overflowX==='hidden'||s.overflowY==='hidden'||s.textOverflow==='ellipsis'||s.webkitLineClamp!=='none')&&(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1)&&e.textContent.trim()}).map(e=>e.tagName+'.'+String(e.className).slice(0,30));
return {overflow:document.documentElement.scrollWidth-innerWidth,overlaps:X.slice(0,20),overlapCount:X.length,clipped}})()`;

(async () => {
  const b = await L.launch(); const c = await L.connect(b); const out = { browser: b.version, origin: L.ORIGIN };
  const reqs = []; c.on((m) => { if (m.method === 'Network.requestWillBeSent') reqs.push({ id: m.params.requestId, url: m.params.request.url, type: m.params.type, initiator: m.params.initiator?.type, t: m.params.timestamp }); if (m.method === 'Network.loadingFinished') { const r = reqs.find((x) => x.id === m.params.requestId); if (r) r.bytes = m.params.encodedDataLength; } });
  try {
    if (ONLY('12')) {
      await L.reset(c, { w: 1440, h: 900 }); await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE });
      await L.nav(c, L.URL, 1500);
      await c.cmd('DOM.enable'); await c.cmd('Accessibility.enable');
      const d = await c.cmd('DOM.getDocument', { depth: -1 });
      const n = await c.cmd('DOM.querySelector', { nodeId: d.root.nodeId, selector: '#how-we-work ol' });
      const ax = await c.cmd('Accessibility.getPartialAXTree', { nodeId: n.nodeId, fetchRelatives: false });
      const own = ax.nodes[0];
      const full = await c.cmd('Accessibility.getFullAXTree', {});
      const kids = full.nodes.filter((x) => x.parentId === own.nodeId).map((x) => x.role?.value);
      add('TC-12', own.role?.value === 'list' && kids.filter((r) => r === 'listitem').length === 4, 'S-3 <ol> exposed as role list with 4 listitem children in the Chrome AX tree (list-style none does not drop semantics in Chrome; Safari untested)', { role: own.role?.value, kids });
      // S-4 steps list + IL roles
      const ilNodes = full.nodes.filter((x) => x.role?.value === 'image' && /Illustration|illustration|dashboard/.test(x.name?.value || '')).map((x) => x.name.value);
      add('TC-25', ilNodes.length === 5, 'AX tree: 5 illustration images (IL-01..IL-05) with names; IL-06 absent', ilNodes);
      out.ax = { list: own.role?.value, kids, ilNodes };
    }
    if (ONLY('25')) {
      await L.reset(c, { w: 1440, h: 900 }); await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE });
      reqs.length = 0;
      await L.nav(c, L.URL, 1500);
      const ids = await c.ev(`[...document.querySelectorAll('[data-homepage-lower] svg[data-illustration]')].map((s,i)=>s.getAttribute('data-illustration')+'-'+i)`);
      for (let i = 0; i < ids.length; i++) {
        await c.ev(`[...document.querySelectorAll('[data-homepage-lower] svg[data-illustration]')][${i}].closest('figure,li,div').scrollIntoView({block:'center',behavior:'instant'})`); await L.sleep(500);
        const r = await c.ev(`(()=>{const s=[...document.querySelectorAll('[data-homepage-lower] svg[data-illustration]')][${i}];const f=s.closest('figure')||s.parentElement;const q=f.getBoundingClientRect();return {x:q.left,y:q.top,w:q.width,h:q.height}})()`);
        await L.shot(c, `tc25-${ids[i]}.png`, { clip: { x: r.x - 4, y: r.y - 4, width: r.w + 8, height: r.h + 8, scale: 2 } });
      }
      add('TC-25', !reqs.some((r) => /ha-0[23]-|homepage-preview-media/.test(r.url)), 'network: 0 requests for HA-02 / HA-03 / homepage-preview-media', reqs.filter((r) => /ha-0|media/.test(r.url)).map((r) => r.url));
    }
    if (ONLY('26')) {
      out.tc26 = {};
      for (const throttled of [true, false]) {
        await L.reset(c, { w: 390, h: 844, dpr: 2, mobile: true, touch: true });
        if (throttled) await c.cmd('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 180000, uploadThroughput: 180000 });
        await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE });
        reqs.length = 0;
        await L.nav(c, L.URL, 3000);
        const before = reqs.filter((r) => r.type === 'Image').map((r) => ({ url: r.url, bytes: r.bytes, initiator: r.initiator }));
        const H = await c.ev('document.documentElement.scrollHeight');
        for (let y = 0; y <= H; y += 300) { await c.ev(`scrollTo({top:${y},behavior:'instant'})`); await L.sleep(throttled ? 250 : 100); }
        await L.sleep(2000);
        const after = reqs.filter((r) => r.type === 'Image').map((r) => ({ url: r.url, bytes: r.bytes, initiator: r.initiator }));
        const origins = [...new Set(reqs.map((r) => { try { return new URL(r.url).origin; } catch { return r.url.slice(0, 20); } }))];
        // Any image URL referenced from the lower sections?
        const lowerRefs = await c.ev(`[...document.querySelectorAll('[data-homepage-lower] img,[data-homepage-lower] source,[data-homepage-lower] image,[data-homepage-lower] use')].length`);
        add('TC-26', lowerRefs === 0 && after.length === before.length, `${throttled ? 'throttled' : 'unthrottled'} 390x844@2: 0 lower-section image requests (before ${before.length} / after scroll ${after.length} total image requests, all outside the lower sections)`, { before, after });
        add('TC-26', origins.every((o) => o === L.ORIGIN || o.startsWith('data:') || o === 'null'), `${throttled ? 'throttled' : 'unthrottled'}: all requests same origin`, origins);
        out.tc26[throttled ? 'throttled' : 'unthrottled'] = { before, after, origins };
      }
    }
    if (ONLY('27')) {
      await L.reset(c, { w: 1440, h: 900 });
      await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE + `try{localStorage.setItem('site-metrics','yes')}catch(e){};window.__beacons=[];const __sb=navigator.sendBeacon?navigator.sendBeacon.bind(navigator):null;navigator.sendBeacon=function(u,d){window.__beacons.push(String(u));return false};` });
      reqs.length = 0;
      await L.nav(c, L.URL, 1500);
      const gpc = await c.ev(`({gpc:navigator.globalPrivacyControl??null,dnt:navigator.doNotTrack??null,consent:localStorage.getItem('site-metrics'),siteMetrics:typeof window.siteMetrics})`);
      const H = await c.ev('document.documentElement.scrollHeight');
      const t0 = Date.now(); for (let y = 0; Date.now() - t0 < 10000; y = (y + 300) % H) { await c.ev(`scrollTo({top:${y},behavior:'instant'})`); await L.sleep(250); }
      const beacons = await c.ev('window.__beacons');
      const metrics = reqs.filter((r) => /\/api\/metrics|posthog/i.test(r.url));
      // control: the same consent on the flag-off / route (shows the counter works)
      add('TC-27', metrics.length === 0 && beacons.length === 0, `preview with site-metrics=yes, GPC/DNT unset: 0 /api/metrics requests and 0 sendBeacon calls over 10 s of scrolling`, { gpc, metrics: metrics.map((m) => m.url), beacons });
      await L.reset(c, { w: 1440, h: 900, origin: L.OFF_ORIGIN });
      reqs.length = 0;
      await L.nav(c, L.OFF_ORIGIN + '/', 3000);
      const ctrl = await c.ev(`({beacons:window.__beacons,siteMetrics:typeof window.siteMetrics,consent:localStorage.getItem('site-metrics')})`);
      add('TC-27', true, 'control on flag-off "/" with the same consent (observation: shows whether the counter can see metrics traffic locally)', { requests: reqs.filter((r) => /metrics/i.test(r.url)).map((r) => r.url), ctrl });
    }
    if (ONLY('22')) {
      out.tc22B = {};
      for (const [w, h, dpr] of L.WIDTHS) {
        // Scenario 1: S-6 action at the vertical middle from early on; wait for the bubble.
        const run = {};
        for (const scen of ['s6-first', 'bubble-first']) {
          await L.reset(c, { w, h, dpr });
          await L.nav(c, L.URL, 800);
          const P = `(()=>{const a=document.querySelector('[data-homepage-lower] a[href="/contact"]');const r=a.getBoundingClientRect();scrollTo({top:scrollY+r.top+r.height/2-innerHeight/2,behavior:'instant'})})()`;
          if (scen === 's6-first') await c.ev(P);
          const samples = []; let shownAt = null;
          for (let i = 0; i < 48; i++) {
            if (scen === 'bubble-first' && shownAt != null && i === shownAt + 2) await c.ev(P);
            const s = await c.ev(`(()=>{const bb=document.querySelector('.pv-nudge');const st=bb&&bb.getAttribute('data-state');const rr=(e)=>{if(!e)return null;const q=e.getBoundingClientRect();return q.width&&q.height?{left:q.left,top:q.top,right:q.right,bottom:q.bottom}:null};const a=document.querySelector('[data-homepage-lower] a[href="/contact"]');const ar=rr(a);const br=st==='visible'?rr(bb):null;const pc=rr(document.querySelector('.living-bg-toggle'));const X=(p,q)=>!!(p&&q&&Math.min(p.right,q.right)-Math.max(p.left,q.left)>1&&Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top)>1);const e=ar&&document.elementFromPoint((ar.left+ar.right)/2,(ar.top+ar.bottom)/2);const lower=[...document.querySelectorAll('[data-homepage-lower] a')].map(x=>[x.getAttribute('href'),x.textContent.trim().slice(0,20),rr(x)]).filter(x=>x[2]&&x[2].bottom>0&&x[2].top<innerHeight);return {t:Math.round(performance.now()),y:Math.round(scrollY),state:st,bubble:br,action:ar,actionInView:ar&&ar.bottom>0&&ar.top<innerHeight,xBubble:X(br,ar),xPause:X(pc,ar),hitSelf:!!e&&a.contains(e),otherX:br?lower.filter(x=>X(br,x[2])).map(x=>x[0]+' '+x[1]):[],pauseOther:pc?lower.filter(x=>X(pc,x[2])).map(x=>x[0]):[]}})()`);
            samples.push(s);
            if (s.state === 'visible' && shownAt == null) shownAt = i;
            await L.sleep(250);
          }
          run[scen] = { shownAt, samples };
          const vis = samples.filter((s) => s.state === 'visible');
          add('TC-22', samples.filter((s) => s.actionInView).every((s) => !s.xBubble && s.hitSelf), `${w} run B (${scen}): bubble never intersects the S-6 action; elementFromPoint = action (bubble shown in ${vis.length}/${samples.length} samples)`, { shownAt, bad: samples.filter((s) => s.actionInView && (s.xBubble || !s.hitSelf)).slice(0, 3) });
          add('TC-22', true, `${w} run B (${scen}) observations: bubble/pause-control vs other lower actions`, { otherX: [...new Set(samples.flatMap((s) => s.otherX))], pauseOther: [...new Set(samples.flatMap((s) => s.pauseOther))] });
          if (scen === 'bubble-first' && shownAt != null) await L.shot(c, `tc22-B-${w}-bubble-first-end.png`);
          if (scen === 's6-first') await L.shot(c, `tc22-B-${w}-s6-first-end.png`);
        }
        out.tc22B[w] = run;
        // TC-29 step 3: bubble at top vs hero actions / cards
        await L.reset(c, { w, h, dpr });
        await L.nav(c, L.URL, 800);
        const hs = [];
        for (let i = 0; i < 40; i++) {
          hs.push(await c.ev(`(()=>{const bb=document.querySelector('.pv-nudge');const st=bb&&bb.getAttribute('data-state');if(st!=='visible')return {state:st};const b=bb.getBoundingClientRect();const X=(q)=>Math.min(b.right,q.right)-Math.max(b.left,q.left)>1&&Math.min(b.bottom,q.bottom)-Math.max(b.top,q.top)>1;const hero=document.querySelector('section.hero');const targets=[...hero.querySelectorAll('a,button,[class*=card]')].concat([...document.querySelectorAll('main [class*=card]')]);return {state:st,hits:targets.filter(t=>{const q=t.getBoundingClientRect();return q.width&&q.height&&X(q)}).map(t=>t.tagName+'.'+String(t.className).slice(0,30)+' '+t.textContent.trim().slice(0,20)),bubble:{l:b.left,t:b.top,r:b.right,b:b.bottom}}})()`));
          if (i === 30) await c.ev(`scrollTo({top:300,behavior:'instant'})`);
          await L.sleep(250);
        }
        const shown = hs.filter((x) => x.state === 'visible');
        add('TC-29', shown.every((x) => x.hits.length === 0), `${w}: nudge (shown in ${shown.length}/${hs.length} samples) never intersects hero actions or cards`, shown.filter((x) => x.hits.length).slice(0, 3));
        if (shown.length) await L.shot(c, `tc29-nudge-${w}.png`);
      }
    }
    if (ONLY('33')) {
      out.tc33 = {};
      for (const [label, w, h, dpr] of [['zoom200-1280x800', 640, 400, 2], ['reflow-320', 320, 640, 1]]) {
        await L.reset(c, { w, h, dpr }); await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE });
        await L.nav(c, L.URL, 1500);
        await c.ev(`(async()=>{const H=document.documentElement.scrollHeight;for(let y=0;y<H;y+=300){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,40))}await new Promise(r=>setTimeout(r,500))})()`);
        const r = await c.ev(OVERLAPS);
        add('TC-33', r.overflow === 0 && r.overlapCount === 0 && r.clipped.length === 0, `${label}: no horizontal scroll, no overlapping or clipped lower text`, r);
        await L.shot(c, `tc33-${label}-lower.png`, { captureBeyondViewport: true, clip: { x: 0, y: await c.ev(`document.querySelector('[data-homepage-lower]').getBoundingClientRect().top+scrollY`), width: w, height: await c.ev(`document.querySelector('[data-homepage-lower]').getBoundingClientRect().height`), scale: 1 } });
        out.tc33[label] = r;
      }
      for (const [w, h, dpr] of [[390, 844, 2], [1440, 900, 1]]) {
        await L.reset(c, { w, h, dpr }); await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE });
        await L.nav(c, L.URL, 1500);
        await c.ev(`(()=>{const s=document.createElement('style');s.textContent='*{line-height:1.5 !important;letter-spacing:0.12em !important;word-spacing:0.16em !important} p{margin-bottom:2em !important}';document.head.appendChild(s)})()`);
        await c.ev(`(async()=>{const H=document.documentElement.scrollHeight;for(let y=0;y<H;y+=300){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,40))}await new Promise(r=>setTimeout(r,500))})()`);
        const r = await c.ev(OVERLAPS);
        add('TC-33', r.overflow === 0 && r.overlapCount === 0 && r.clipped.length === 0, `text spacing ${w}: no clipped or overlapping lower text`, r);
        await L.shot(c, `tc33-textspacing-${w}-lower.png`, { captureBeyondViewport: true, clip: { x: 0, y: await c.ev(`document.querySelector('[data-homepage-lower]').getBoundingClientRect().top+scrollY`), width: w, height: await c.ev(`document.querySelector('[data-homepage-lower]').getBoundingClientRect().height`), scale: 1 } });
        out.tc33[`ts-${w}`] = r;
        // forced colours
        await L.reset(c, { w, h, dpr, features: [{ name: 'forced-colors', value: 'active' }] }); await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE });
        await L.nav(c, L.URL, 1500);
        await c.ev(`(async()=>{const H=document.documentElement.scrollHeight;for(let y=0;y<H;y+=300){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,40))}await new Promise(r=>setTimeout(r,500))})()`);
        const fc = await c.ev(`(()=>{const lw=document.querySelector('[data-homepage-lower]');const vis=(e)=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';return {fc:matchMedia('(forced-colors: active)').matches,labels:[...lw.querySelectorAll('.lower-label')].map(e=>[e.textContent.trim(),vis(e),getComputedStyle(e).color]),panelTags:[...lw.querySelectorAll('#service-paths *')].filter(e=>/^(IT Infrastructure|Software & AI)$/.test(e.textContent.trim())&&e.children.length===0).map(e=>[e.textContent.trim(),vis(e)]),s6:[...document.querySelectorAll('#start-enquiry h2,#start-enquiry p,#start-enquiry a')].map(e=>[e.textContent.trim().slice(0,30),vis(e),getComputedStyle(e).color,getComputedStyle(e.closest('section')).backgroundColor]),illustrations:[...lw.querySelectorAll('svg[data-illustration]')].map(e=>[e.getAttribute('data-illustration'),vis(e)]),captions:[...lw.querySelectorAll('figcaption')].map(e=>vis(e))}})()`);
        await L.shot(c, `tc33-forced-${w}-lower.png`, { captureBeyondViewport: true, clip: { x: 0, y: await c.ev(`document.querySelector('[data-homepage-lower]').getBoundingClientRect().top+scrollY`), width: w, height: await c.ev(`document.querySelector('[data-homepage-lower]').getBoundingClientRect().height`), scale: 1 } });
        // focus ring in forced colours: Tab onto the S-6 action
        await c.ev(`(()=>{const f=[...document.querySelectorAll('[data-homepage-lower] a')];f[f.length-2].focus()})()`);
        await c.cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); await c.cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
        await c.ev(`new Promise(r=>{let last=-1,same=0;const t=setInterval(()=>{if(scrollY===last){if(++same>=3){clearInterval(t);r(1)}}else{same=0;last=scrollY}},80)})`);
        const ring = await c.ev(`(()=>{const a=document.activeElement;const s=getComputedStyle(a);return {href:a.getAttribute('href'),fv:a.matches(':focus-visible'),outline:s.outlineStyle+' '+s.outlineWidth+' '+s.outlineColor}})()`);
        await L.shot(c, `tc33-forced-${w}-focus-s6.png`);
        add('TC-33', fc.fc && fc.labels.every((x) => x[1]) && fc.panelTags.length >= 2 && fc.panelTags.every((x) => x[1]) && fc.s6.every((x) => x[1]) && ring.fv && !/none/.test(ring.outline), `forced colours ${w}: story labels, division text labels, S-6 text visible; focus ring present`, { fc, ring });
        add('TC-33', true, `forced colours ${w}: illustrations hidden per approved design.md 218 (observation)`, fc.illustrations);
        out.tc33[`fc-${w}`] = { fc, ring };
      }
    }
    if (ONLY('02')) {
      for (const [w, h, dpr] of [[390, 844, 2], [1440, 900, 1]]) {
        await L.reset(c, { w, h, dpr }); await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE });
        await L.nav(c, L.URL, 1500);
        await c.ev(`(async()=>{const H=document.documentElement.scrollHeight;for(let y=0;y<H;y+=300){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,40))}await new Promise(r=>setTimeout(r,500));scrollTo({top:0,behavior:'instant'})})()`);
        const secs = await c.ev(`[...document.querySelectorAll('[data-homepage-lower] > section')].map(s=>{const r=s.getBoundingClientRect();return {id:s.id,y:r.top+scrollY,h:r.height,display:[...s.querySelectorAll('ul,ol,.lower-panels,[class*=grid]')].slice(0,2).map(e=>getComputedStyle(e).display+'/'+getComputedStyle(e).gridTemplateColumns)}})`);
        for (const s of secs) await L.shot(c, `tc02-${w}-${s.id}.png`, { captureBeyondViewport: true, clip: { x: 0, y: s.y, width: w, height: s.h, scale: 1 } });
        out[`tc02-${w}`] = secs;
      }
    }
  } finally { L.write(process.env.ONLY ? `s6-results-${process.env.ONLY.replace(/,/g, '-')}.json` : 's6-results.json', { ...out, R }); await b.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
