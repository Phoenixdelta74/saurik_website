// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// FEAT-006 stage 6 r2 (2026-11-29): DEF-01 retest for TC-21 / TC-33 on %TEMP%\saurik-f006-build-r2.
// For each width and font mode (Inter loaded; *.woff2 blocked -> fallback), with keyboard Tab focus:
//  - full Tab order through the lower sections (16 stops expected), accessible name, :focus-visible, outline
//  - effective hit height of every lower link (elementFromPoint every 1 px at 25/50/75% of width)
//  - for every S-2 item-title link: ring box (rect + offset + width) vs its own description <p> text rect and the
//    previous item's description text rect (ring must not overlap any description glyph box)
//  - document overflow; clipped focus screenshots of item-title links
// Usage: ORIGIN=http://127.0.0.1:4197 node r2-tc21.cjs
const L = require('./lib.cjs');
const TAB = { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 };
(async () => {
  const b = await L.launch(); const c = await L.connect(b);
  const out = { origin: L.ORIGIN, browser: b.version, at: new Date().toISOString(), runs: [] };
  for (const font of ['inter', 'fallback']) for (const [w, h, dpr] of L.WIDTHS) {
    const state = await L.reset(c, { w, h, dpr });
    if (font === 'fallback') await c.cmd('Network.setBlockedURLs', { urls: ['*.woff2'] });
    await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE });
    await L.nav(c, L.URL, 1500);
    const fontStatus = await c.ev(`document.fonts.ready.then(()=>[...document.fonts].filter(f=>f.family.includes('Inter')).map(f=>f.status).join(','))`);
    // Start from the last focusable before the lower wrapper.
    const n = await c.ev(`(()=>{const sel='a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';const all=[...document.querySelectorAll(sel)].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed');const low=document.querySelector('[data-homepage-lower]');const i=all.findIndex(e=>low.contains(e));window.__prev=all[i-1];window.__prev.focus({preventScroll:false});return [...low.querySelectorAll(sel)].length})()`);
    const stops = [];
    for (let i = 0; i < n; i++) {
      const before = await c.ev(`document.activeElement&&document.activeElement.outerHTML.slice(0,60)`);
      await c.cmd('Input.dispatchKeyEvent', { type: 'keyDown', ...TAB }); await c.cmd('Input.dispatchKeyEvent', { type: 'keyUp', ...TAB });
      await L.sleep(350);
      const s = await c.ev(`(()=>{const a=document.activeElement;const low=document.querySelector('[data-homepage-lower]');const r=a.getBoundingClientRect();const st=getComputedStyle(a);const ow=parseFloat(st.outlineWidth)||0,oo=parseFloat(st.outlineOffset)||0;const ring={top:r.top-oo-ow,bottom:r.bottom+oo+ow,left:r.left-oo-ow,right:r.right+oo+ow};
        const res={inLower:low.contains(a),href:a.getAttribute('href'),name:(a.getAttribute('aria-label')||a.textContent).trim().replace(/\\s+/g,' ').slice(0,80),focusVisible:a.matches(':focus-visible'),outline:st.outlineStyle+' '+st.outlineWidth+' '+st.outlineColor,offset:st.outlineOffset,boxH:+r.height.toFixed(2),top:+(r.top+scrollY).toFixed(1),left:+r.left.toFixed(1)};
        const item=a.closest('.lower-item');
        if(item){const textRect=(p)=>{const rg=document.createRange();rg.selectNodeContents(p);const rs=[...rg.getClientRects()];return {top:Math.min(...rs.map(x=>x.top)),bottom:Math.max(...rs.map(x=>x.bottom))}};
          const own=item.querySelector('.lower-item__line');const prevItem=item.previousElementSibling;const prev=prevItem&&prevItem.querySelector('.lower-item__line');
          const ownT=textRect(own);res.ringToOwnDesc=+(ownT.top-ring.bottom).toFixed(2);
          if(prev){const pT=textRect(prev);res.ringToPrevDesc=+(ring.top-pT.bottom).toFixed(2)}
          const ir=item.getBoundingClientRect();res.ringTopVsItemTop=+(ring.top-ir.top).toFixed(2);res.itemH=+ir.height.toFixed(2);
          const h3=item.querySelector('h3');const rg=document.createRange();rg.selectNodeContents(h3);res.titleLines=new Set([...rg.getClientRects()].map(x=>Math.round(x.top))).size;
          const ic=item.querySelector('.lower-item__icon').getBoundingClientRect();const tr=[...rg.getClientRects()][0];res.iconCenterMinusFirstLineCenter=+((ic.top+ic.height/2)-(tr.top+tr.height/2)).toFixed(2);
          res.ringRect={x:ring.left,y:ring.top,w:ring.right-ring.left,h:ring.bottom-ring.top};}
        return res})()`);
      const after = await c.ev(`document.activeElement&&document.activeElement.outerHTML.slice(0,60)`);
      s.changed = before !== after;
      if (s.ringRect && (w === 360 || w === 1440 || i < 2)) {
        const pad = 16; const rr = s.ringRect;
        await L.shot(c, `r2-tc21-focus-${font}-${w}-${i}.png`, { clip: { x: Math.max(0, rr.x - pad), y: Math.max(0, rr.y - pad), width: Math.min(w - Math.max(0, rr.x - pad), rr.w + 2 * pad + 40), height: rr.h + 2 * pad + 30, scale: 2 } });
      }
      delete s.ringRect; stops.push(s);
    }
    // Hit areas (mouse), no focus.
    await c.ev(`document.activeElement&&document.activeElement.blur()`);
    const hits = [];
    const nl = await c.ev(`document.querySelectorAll('[data-homepage-lower] a').length`);
    for (let i = 0; i < nl; i++) {
      await c.ev(`(()=>{const a=document.querySelectorAll('[data-homepage-lower] a')[${i}];const r=a.getBoundingClientRect();scrollTo({top:scrollY+r.top+r.height/2-innerHeight/2,behavior:'instant'})})()`); await L.sleep(150);
      hits.push(await c.ev(`(()=>{const a=document.querySelectorAll('[data-homepage-lower] a')[${i}];const r=a.getBoundingClientRect();const cols=[0.25,0.5,0.75].map(f=>r.left+r.width*f);let minRun=999;const losers=new Set();for(const x of cols){let run=0;for(let y=Math.floor(r.top);y<=Math.ceil(r.bottom);y++){const e=document.elementFromPoint(x,y);if(e&&a.contains(e))run++;else if(y>r.top+0.5&&y<r.bottom-0.5&&e)losers.add(e.tagName+'.'+String(e.className?.baseVal??e.className).slice(0,30))}minRun=Math.min(minRun,run)}return {href:a.getAttribute('href'),boxH:+r.height.toFixed(2),effectiveH:minRun,coveredBy:[...losers]}})()`));
    }
    const overflow = await c.ev(`document.documentElement.scrollWidth-innerWidth`);
    const run = { font, w, fontStatus, state: { ...state, blockedURLs: font === 'fallback' ? ['*.woff2'] : [] }, overflow, tabStops: stops, hits };
    const items = stops.filter((s) => s.ringToOwnDesc !== undefined);
    console.log(font, w, 'fonts', fontStatus, 'stops', stops.length, 'allLower', stops.every((s) => s.inLower), 'fv', stops.every((s) => s.focusVisible), 'changed', stops.every((s) => s.changed),
      '| minHit', Math.min(...hits.map((x) => x.effectiveH)), 'covered', hits.filter((x) => x.coveredBy.length).length,
      '| ringToOwnDesc min', Math.min(...items.map((s) => s.ringToOwnDesc)), 'ringToPrevDesc min', Math.min(...items.filter((s) => s.ringToPrevDesc !== undefined).map((s) => s.ringToPrevDesc)), '| overflow', overflow);
    out.runs.push(run);
  }
  L.write('r2-tc21-results.json', out); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
