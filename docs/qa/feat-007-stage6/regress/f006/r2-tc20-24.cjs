// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// FEAT-006 stage 6 r2: TC-20 / TC-24 spot recheck after the DEF-01 S-2 CSS change, at all five widths.
// TC-20: rendered fonts of S-2 nodes (CSS.getPlatformFontsForNode), left edges of h1 + six lower h2s, section padding,
//        S-2 panel heights (vs designer-predicted values), overflow, main->footer gap.
// TC-24: scroll in 200 px steps (300 ms pauses) from the top; every animation on lower [data-rise] wraps is logged
//        (target section, keyframe properties, translate, duration); replay check on scroll up/down; buffered CLS.
// Usage: ORIGIN=http://127.0.0.1:4197 node r2-tc20-24.cjs
const L = require('./lib.cjs');
const R = {}; const add = (tc, ok, what, detail) => { (R[tc] ||= []).push({ ok: !!ok, what, ...(detail !== undefined ? { detail } : {}) }); console.log(ok ? 'PASS' : 'FAIL', tc, what, ok ? '' : JSON.stringify(detail).slice(0, 600)); };
const EDGES = { 360: 16, 390: 16, 768: 24, 1024: 32, 1440: 112 };
const HOOK = `window.__an=[];window.__ls=[];new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__ls.push({t:e.startTime,v:e.value,src:(e.sources||[]).map(s=>s.node&&s.node.nodeName+'.'+String(s.node.className||'').slice(0,30))})}).observe({type:'layout-shift',buffered:true});
document.addEventListener('animationstart',e=>{},true);
const oa=Element.prototype.animate;Element.prototype.animate=function(k,o){const a=oa.call(this,k,o);const s=this.closest&&this.closest('[data-homepage-lower] > section');window.__an.push({sec:s&&s.id,t:Math.round(performance.now()),y:Math.round(scrollY),k:JSON.stringify(k).slice(0,160),dur:typeof o==='number'?o:o&&o.duration});return a};`;
(async () => {
  const b = await L.launch(); const c = await L.connect(b); const out = { origin: L.ORIGIN, browser: b.version, at: new Date().toISOString(), widths: {} };
  try {
    for (const [w, h, dpr] of L.WIDTHS) {
      await c.cmd('Page.navigate', { url: 'about:blank' }); await L.sleep(300);
      await L.reset(c, { w, h, dpr }); await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE + ';' + HOOK });
      await L.nav(c, L.URL, 1500); await c.ev('document.fonts.ready.then(()=>1)');
      const g = await c.ev(`(()=>{const lw=document.querySelector('[data-homepage-lower]');const secs=[...lw.querySelectorAll(':scope > section')];const sp=document.querySelector('#service-paths');const cs=getComputedStyle(sp);
        return {edges:{h1:Math.round(document.querySelector('h1').getBoundingClientRect().left),h2:secs.map(s=>Math.round(s.querySelector('h2').getBoundingClientRect().left))},pad:[cs.paddingTop,cs.paddingBottom],panels:[...sp.querySelectorAll('.lower-panel')].map(p=>+p.getBoundingClientRect().height.toFixed(1)),s2H:+sp.getBoundingClientRect().height.toFixed(1),
          overflow:document.documentElement.scrollWidth-innerWidth,footerGap:Math.round(document.querySelector('footer').getBoundingClientRect().top-document.querySelector('main').getBoundingClientRect().bottom),bodyBg:getComputedStyle(document.body).backgroundColor,
          itemPad:getComputedStyle(sp.querySelector('.lower-item')).paddingBlock,lineMt:getComputedStyle(sp.querySelector('.lower-item__line')).marginTop,inView:secs.filter(s=>{const r=s.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}).map(s=>s.id)}})()`);
      // Fonts on S-2 text nodes.
      await c.cmd('DOM.enable'); await c.cmd('CSS.enable'); const doc = await c.cmd('DOM.getDocument', { depth: -1 });
      const nodes = await c.cmd('DOM.querySelectorAll', { nodeId: doc.root.nodeId, selector: '#service-paths h2, #service-paths h3 a, #service-paths .lower-item__line, #service-paths .lower-chip, #service-paths .lower-action, #service-paths .lower-label, #service-paths .lower-coverage, #service-paths .lower-panel__label' });
      const faces = {}; for (const id of nodes.nodeIds) { const f = await c.cmd('CSS.getPlatformFontsForNode', { nodeId: id }); for (const x of f.fonts) faces[x.familyName] = (faces[x.familyName] || 0) + x.glyphCount; }
      const e = EDGES[w];
      add('TC-20', [g.edges.h1, ...g.edges.h2].every((x) => x === e) && g.overflow === 0 && g.bodyBg === 'rgb(247, 249, 248)' && Object.keys(faces).every((k) => /Inter/i.test(k)) && g.itemPad === '0px 14px' && g.lineMt === '6px', `${w}: h1 + 6 lower h2 edges = ${e}; overflow 0; canvas; S-2 ${nodes.nodeIds.length} nodes render only Inter (${JSON.stringify(faces)}); DEF-01 CSS live (item padding ${g.itemPad}, line margin ${g.lineMt})`, { g, faces });
      add('TC-20', true, `${w} observation: S-2 padding ${g.pad.join('/')}, S-2 height ${g.s2H}, panels ${g.panels.join(' / ')}, main->footer gap ${g.footerGap}`);
      // TC-24 rise
      const H = await c.ev('document.documentElement.scrollHeight');
      for (let y = 200; y <= H; y += 200) { await c.ev(`scrollTo({top:${y},behavior:'instant'})`); await L.sleep(300); }
      await L.sleep(1000);
      const live = await c.ev(`document.querySelector('[data-homepage-lower]').getAnimations({subtree:true}).filter(a=>a.playState==='running').length`);
      const first = await c.ev('window.__an.slice()');
      for (let y = H; y >= 0; y -= 400) { await c.ev(`scrollTo({top:${y},behavior:'instant'})`); await L.sleep(120); }
      for (let y = 0; y <= H; y += 400) { await c.ev(`scrollTo({top:${y},behavior:'instant'})`); await L.sleep(120); }
      await L.sleep(600);
      const all = await c.ev('window.__an.slice()'); const ls = await c.ev('window.__ls.slice()');
      let max = 0, cur = 0, st = -1e9, last = -1e9; for (const s of ls) { if (s.t - last > 1000 || s.t - st > 5000) { cur = 0; st = s.t; } cur += s.v; last = s.t; max = Math.max(max, cur); }
      const per = {}; for (const a of first) per[a.sec] = (per[a.sec] || 0) + 1;
      const expected = ['who-we-work-with', 'service-paths', 'how-we-work', 'example', 'about-saurik-it', 'start-enquiry'].filter((s) => !g.inView.includes(s));
      const s2 = first.filter((a) => a.sec === 'service-paths');
      const okRise = expected.every((s) => per[s] === 1) && g.inView.every((s) => !per[s]) && first.every((a) => /translateY\(16px\)/.test(a.k) && !/opacity/.test(a.k) && a.dur <= 220);
      add('TC-24', okRise && live === 0 && all.length === first.length && max <= 0.01, `${w}: one rise per section entering after load (S-2: ${s2.length}, ${s2[0]?.dur} ms, ${s2[0]?.k}); in-view-at-load sections ${JSON.stringify(g.inView)} not animated; 0 live after 1 s; no replay; CLS ${max.toFixed(5)}`, { per, inView: g.inView, live, replays: all.length - first.length, cls: max, shifts: ls });
      out.widths[w] = { g, faces, anims: first, replays: all.length - first.length, cls: max, shifts: ls };
    }
  } finally { L.write('r2-tc20-24-results.json', { ...out, R }); await b.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
