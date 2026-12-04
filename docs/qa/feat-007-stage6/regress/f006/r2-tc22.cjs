// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// FEAT-006 stage 6 r2: TC-22 run A (nudge suppressed) re-check after the S-2 height change, TC-22 run B with a
// corrected bubble-first scenario, and TC-29 step 3 (bubble vs hero actions/cards) at all five widths.
// Why the stage-6 r1 "bubble-first" never showed the bubble: the launchers (and therefore the nudge) only reveal
// after the visitor scrolls (PreviewFloatingControls `revealed = isOpen || scrolledOrStatic`); r1 waited at scrollY 0.
// Run B scenarios (fresh storage, nudge eligible):
//   near  : scroll so the S-6 action is just below the fold, wait for the bubble, then scroll 20 px steps until the
//           action is centred, hold 3 s. Samples every step.
//   far   : scroll to 300 px (as a visitor leaving the hero), wait for the bubble, then scroll 120 px steps to the
//           centred S-6 action, hold 3 s.
// r2 fix: run A's nudge-suppression init script is removed after run A (it persisted on the tab and suppressed run B
// and TC-29 in the first r2 attempt). SKIP_A=1 skips run A. Each run B / TC-29 load first navigates to about:blank so the previous page cannot re-write the nudge record after the storage clear. Each run B / TC-29 load asserts the nudge storage is empty.
// Usage: ORIGIN=http://127.0.0.1:4197 node r2-tc22.cjs
const L = require('./lib.cjs');
const R = {}; const add = (tc, ok, what, detail) => { (R[tc] ||= []).push({ ok: !!ok, what, ...(detail !== undefined ? { detail } : {}) }); console.log(ok ? 'PASS' : 'FAIL', tc, what, ok ? '' : JSON.stringify(detail).slice(0, 600)); };
const SAMPLE = `(()=>{const bb=document.querySelector('.pv-nudge');const st=bb&&bb.getAttribute('data-state');const rr=(e)=>{if(!e)return null;const q=e.getBoundingClientRect();return q.width&&q.height?{left:q.left,top:q.top,right:q.right,bottom:q.bottom}:null};const a=document.querySelector('[data-homepage-lower] a[href="/contact"]');const ar=rr(a);const br=st==='visible'?rr(bb):null;const pc=rr(document.querySelector('.living-bg-toggle'));const X=(p,q)=>!!(p&&q&&Math.min(p.right,q.right)-Math.max(p.left,q.left)>1&&Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top)>1);const inView=ar&&ar.top>=0&&ar.bottom<=innerHeight;const e=inView&&document.elementFromPoint((ar.left+ar.right)/2,(ar.top+ar.bottom)/2);const lower=[...document.querySelectorAll('[data-homepage-lower] a')].map(x=>[x.getAttribute('href')+' '+x.textContent.trim().slice(0,18),rr(x)]).filter(x=>x[1]&&x[1].bottom>0&&x[1].top<innerHeight);return {y:Math.round(scrollY),state:st,bubble:br&&{l:Math.round(br.left),t:Math.round(br.top),r:Math.round(br.right),b:Math.round(br.bottom)},action:ar&&{t:Math.round(ar.top),b:Math.round(ar.bottom),l:Math.round(ar.left),r:Math.round(ar.right)},actionInView:!!inView,xBubble:X(br,ar),hitSelf:inView?(!!e&&a.contains(e)):null,otherX:br?lower.filter(x=>X(br,x[1])).map(x=>x[0]):[],pauseOther:pc?lower.filter(x=>X(pc,x[1])).map(x=>x[0]):[]}})()`;
(async () => {
  const b = await L.launch(); const c = await L.connect(b); const out = { origin: L.ORIGIN, browser: b.version, at: new Date().toISOString(), runA: {}, runB: {}, tc29: {} };
  try {
    for (const [w, h, dpr] of L.WIDTHS) {
      // ---- Run A: nudge suppressed, every lower link centred, launchers revealed.
      if (process.env.SKIP_A) { out.runA[w] = 'skipped (see r2-tc22-runA-results.json)'; } else {
      await L.reset(c, { w, h, dpr }); const inj = await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE });
      await L.nav(c, L.URL, 1200);
      const n = await c.ev(`document.querySelectorAll('[data-homepage-lower] a').length`); const rows = [];
      for (let i = 0; i < n; i++) {
        await c.ev(`(()=>{const a=document.querySelectorAll('[data-homepage-lower] a')[${i}];const r=a.getBoundingClientRect();scrollTo({top:scrollY+r.top+r.height/2-innerHeight/2,behavior:'instant'})})()`); await L.sleep(250);
        rows.push(await c.ev(`(()=>{const a=document.querySelectorAll('[data-homepage-lower] a')[${i}];const r=a.getBoundingClientRect();const fl=[...document.querySelectorAll('.pv-fab-launcher, .pv-fab button, .living-bg-toggle')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');const X=(q)=>Math.min(r.right,q.right)-Math.max(r.left,q.left)>1&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>1;const e=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);return {href:a.getAttribute('href'),text:a.textContent.trim().slice(0,24),hitSelf:!!e&&a.contains(e),x:fl.filter(f=>X(f.getBoundingClientRect())).map(f=>String(f.className).slice(0,40)),floating:fl.length,revealed:[...document.querySelectorAll('[data-revealed]')].map(x=>x.getAttribute('data-revealed')).join(',')}})()`));
      }
      const launcherOverlap = rows.filter((r) => r.x.some((k) => /fab/.test(k)));
      add('TC-22', rows.length === 16 && launcherOverlap.length === 0 && rows.every((r) => r.hitSelf), `${w} run A: ${rows.length} lower actions centred; 0 intersect the WhatsApp control or AI launcher; elementFromPoint = action`, { launcherOverlap, notSelf: rows.filter((r) => !r.hitSelf), revealed: rows[0]?.revealed });
      add('TC-22', true, `${w} run A observation: pause control intersections`, rows.filter((r) => r.x.some((k) => /living/.test(k))).map((r) => r.href));
      out.runA[w] = rows;
      await c.cmd('Page.removeScriptToEvaluateOnNewDocument', { identifier: inj.identifier }); }
      // ---- Run B
      out.runB[w] = {};
      for (const scen of ['near', 'far']) {
        await c.cmd('Page.navigate', { url: 'about:blank' }); await L.sleep(400);
        await L.reset(c, { w, h, dpr });
        await L.nav(c, L.URL, 600);
        const ls0 = await c.ev("localStorage.getItem('assistant-nudge')"); if (ls0) throw new Error('nudge storage not empty: ' + ls0);
        const startY = scen === 'near'
          ? await c.ev(`(()=>{const a=document.querySelector('[data-homepage-lower] a[href="/contact"]');const r=a.getBoundingClientRect();const y=scrollY+r.top-innerHeight-40;scrollTo({top:y,behavior:'instant'});return Math.round(scrollY)})()`)
          : await c.ev(`(scrollTo({top:300,behavior:'instant'}),Math.round(scrollY))`);
        const samples = []; let shownAt = null;
        for (let i = 0; i < 60 && shownAt == null; i++) { const s = await c.ev(SAMPLE); samples.push({ phase: 'wait', ...s }); if (s.state === 'visible') shownAt = i; else await L.sleep(250); }
        if (shownAt != null) await L.shot(c, `r2-tc22-B-${w}-${scen}-shown.png`);
        const step = scen === 'near' ? 20 : 120;
        for (let k = 0; k < 400; k++) {
          const done = await c.ev(`(()=>{const a=document.querySelector('[data-homepage-lower] a[href="/contact"]');const r=a.getBoundingClientRect();const d=r.top+r.height/2-innerHeight/2;if(d<=0.5)return true;scrollBy({top:Math.min(${step},d),behavior:'instant'});return false})()`);
          await L.sleep(120); samples.push({ phase: 'scroll', ...(await c.ev(SAMPLE)) });
          if (done) break;
        }
        for (let i = 0; i < 12; i++) { await L.sleep(250); samples.push({ phase: 'hold', ...(await c.ev(SAMPLE)) }); }
        const vis = samples.filter((s) => s.state === 'visible');
        const visWithAction = vis.filter((s) => s.action && s.action.b > 0 && s.action.t < h);
        const lastVisible = [...samples].reverse().find((s) => s.state === 'visible');
        add('TC-22', samples.every((s) => !s.xBubble) && samples.filter((s) => s.actionInView).every((s) => s.hitSelf), `${w} run B (${scen}, start y ${startY}): bubble shown=${shownAt != null}; samples with bubble visible ${vis.length}, of which S-6 action on screen ${visWithAction.length}; bubble never intersects the S-6 action; elementFromPoint = action whenever fully in view`, { shownAt, bad: samples.filter((s) => s.xBubble || (s.actionInView && !s.hitSelf)).slice(0, 3), lastVisibleY: lastVisible?.y });
        add('TC-22', true, `${w} run B (${scen}) observations: bubble vs other lower actions / pause control vs lower actions`, { otherX: [...new Set(samples.flatMap((s) => s.otherX))], pauseOther: [...new Set(samples.flatMap((s) => s.pauseOther))] });
        await L.shot(c, `r2-tc22-B-${w}-${scen}-end.png`);
        out.runB[w][scen] = { startY, shownAt, samples };
      }
      // ---- TC-29 step 3: reveal by scrolling 300 px (hero still partly in view), sample 12 s.
      for (const y0 of [300, 120]) {
        await c.cmd('Page.navigate', { url: 'about:blank' }); await L.sleep(400); await L.reset(c, { w, h, dpr }); await L.nav(c, L.URL, 600);
        { const ls0 = await c.ev("localStorage.getItem('assistant-nudge')"); if (ls0) throw new Error('nudge storage not empty: ' + ls0); }
        await c.ev(`scrollTo({top:${y0},behavior:'instant'})`);
        const hs = [];
        for (let i = 0; i < 48; i++) {
          hs.push(await c.ev(`(()=>{const bb=document.querySelector('.pv-nudge');const st=bb&&bb.getAttribute('data-state');if(st!=='visible')return {state:st};const b=bb.getBoundingClientRect();const X=(q)=>Math.min(b.right,q.right)-Math.max(b.left,q.left)>1&&Math.min(b.bottom,q.bottom)-Math.max(b.top,q.top)>1;const hero=document.querySelector('section.hero');const targets=[...hero.querySelectorAll('a,button,[class*=card]')].concat([...document.querySelectorAll('main [class*=card]')]);return {state:st,heroInView:hero.getBoundingClientRect().bottom>0,hits:targets.filter(t=>{const q=t.getBoundingClientRect();return q.width&&q.height&&X(q)}).map(t=>t.tagName+'.'+String(t.className).slice(0,30)+' '+t.textContent.trim().slice(0,20)),bubble:{l:Math.round(b.left),t:Math.round(b.top),r:Math.round(b.right),b:Math.round(b.bottom)}}})()`));
          await L.sleep(250);
        }
        const shown = hs.filter((x) => x.state === 'visible');
        add('TC-29', shown.every((x) => x.hits.length === 0), `${w} (scrollY ${y0}): nudge shown in ${shown.length}/${hs.length} samples (hero in view in ${shown.filter((x) => x.heroInView).length}); never intersects hero actions or cards`, shown.filter((x) => x.hits.length).slice(0, 3));
        if (shown.length) await L.shot(c, `r2-tc29-nudge-${w}-y${y0}.png`);
        out.tc29[`${w}-y${y0}`] = hs;
      }
    }
  } finally { L.write(process.env.SKIP_A ? 'r2-tc22-results.json' : 'r2-tc22-runA-results.json', { ...out, R }); await b.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
