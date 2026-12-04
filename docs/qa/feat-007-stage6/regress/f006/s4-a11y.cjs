// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-20 (fonts, background, left edges, tokens, spacing), TC-21 (Tab walk, focus rings, targets, overflow,
// outline, text contrast, names), TC-32 (platform fonts per node), TC-22 run A (floating controls vs actions).
const fs = require('fs'); const path = require('path');
const { PNG } = require('pngjs');
const L = require('./lib.cjs');
const R = {}; const add = (tc, ok, what, detail) => { (R[tc] ||= []).push({ ok: !!ok, what, ...(detail !== undefined ? { detail } : {}) }); console.log(ok ? 'PASS' : 'FAIL', tc, what, ok ? '' : JSON.stringify(detail).slice(0, 400)); };
const EDGE = { 360: 16, 390: 16, 768: 24, 1024: 32, 1440: 112 };
const parse = (s) => (s.match(/[\d.]+/g) || []).slice(0, 4).map(Number);
const px = (png, x, y) => { x = Math.max(0, Math.min(png.width - 1, Math.round(x))); y = Math.max(0, Math.min(png.height - 1, Math.round(y))); const i = (png.width * y + x) << 2; return [png.data[i], png.data[i + 1], png.data[i + 2]]; };

async function fullShot(c, w) {
  const H = await c.ev('document.documentElement.scrollHeight');
  const r = await c.cmd('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: H, scale: 1 } });
  return PNG.sync.read(Buffer.from(r.data, 'base64'));
}
async function key(c, k, shift = false) {
  const p = k === 'Tab' ? { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 } : {};
  await c.cmd('Input.dispatchKeyEvent', { type: 'keyDown', modifiers: shift ? 8 : 0, ...p });
  await c.cmd('Input.dispatchKeyEvent', { type: 'keyUp', modifiers: shift ? 8 : 0, ...p });
}

(async () => {
  const b = await L.launch(); const c = await L.connect(b);
  const out = { browser: b.version, origin: L.ORIGIN, widths: {} };
  try {
    for (const [w, h, dpr] of L.WIDTHS) {
      const o = (out.widths[w] = {});
      await L.reset(c, { w, h, dpr });
      await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: L.SUPPRESS_NUDGE });
      await L.nav(c, L.URL, 1500);
      await c.ev('document.fonts.ready.then(()=>1)');
      // settle rise: instant scroll through the page, back to top
      await c.ev(`(async()=>{const H=document.documentElement.scrollHeight;for(let y=0;y<H;y+=300){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,40))}await new Promise(r=>setTimeout(r,500));scrollTo({top:0,behavior:'instant'});})()`);
      await L.sleep(400);
      o.fontsStatus = await c.ev('document.fonts.status');
      // ---------- TC-20 ----------
      o.tc20 = await c.ev(`(()=>{const lw=document.querySelector('[data-homepage-lower]');const secs=[...lw.querySelectorAll(':scope > section')];
        const cs=(e)=>getComputedStyle(e);const L=(e)=>Math.round(e.getBoundingClientRect().left);
        const logo=document.querySelector('header a[href="/"]')||document.querySelector('header a');
        const samples=[];secs.forEach((s,i)=>{const pick=[...s.querySelectorAll('h2,h3'),s.querySelector('.lower-label'),s.querySelector('p:not(.lower-label)')].filter(Boolean);pick.forEach(e=>samples.push({sec:i+1,tag:e.tagName,text:e.textContent.trim().slice(0,30),ff:cs(e).fontFamily}))});
        const colors={};for(const e of lw.querySelectorAll('*')){if(!e.childNodes.length)continue;const hasText=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!hasText)continue;const s=e.closest('section');const k=cs(e).color+(s.classList.contains('lower-section--dark')?' [S-6 dark]':'');colors[k]=(colors[k]||0)+1}
        const borders={};for(const e of lw.querySelectorAll('*')){const st=cs(e);for(const side of ['Top','Bottom','Left','Right']){if(parseFloat(st['border'+side+'Width'])>0&&st['border'+side+'Style']!=='none'){borders[st['border'+side+'Color']]=(borders[st['border'+side+'Color']]||0)+1}}}
        return {bodyBg:cs(document.body).backgroundColor,mainBg:cs(document.querySelector('main')).backgroundColor,lowerBg:cs(lw).backgroundColor,
          sectionBg:secs.map(s=>({id:s.id,bg:cs(s).backgroundColor,bgImg:cs(s).backgroundImage.slice(0,60),pt:cs(s).paddingTop,pb:cs(s).paddingBottom,mt:cs(s).marginTop,mb:cs(s).marginBottom,top:Math.round(s.getBoundingClientRect().top+scrollY),bottom:Math.round(s.getBoundingClientRect().bottom+scrollY),insetTop:Math.round(s.querySelector('.lower-label').getBoundingClientRect().top-s.getBoundingClientRect().top),insetBottom:Math.round(s.getBoundingClientRect().bottom-Math.max(...[...s.querySelectorAll('p,h2,h3,a,li,svg,figure')].map(e=>e.getBoundingClientRect().bottom))),wrapBorderTop:cs(s.querySelector('.wrap')).borderTopWidth+' '+cs(s.querySelector('.wrap')).borderTopColor,wrapPt:cs(s.querySelector('.wrap')).paddingTop})),
          edges:{h1:L(document.querySelector('h1')),logo:logo&&L(logo),why:L([...document.querySelectorAll('main h2')].find(x=>/^Why/.test(x.textContent))),h2:secs.map(s=>L(s.querySelector('h2')))},
          footerTop:Math.round(document.querySelector('footer').getBoundingClientRect().top+scrollY),samples,colors,borders}})()`);
      const t = o.tc20;
      add('TC-20', t.samples.every((s) => /^"?Inter Variable"?/.test(s.ff)), `${w}: computed font-family starts with Inter Variable (${t.samples.length} samples)`, [...new Set(t.samples.map((s) => s.ff))]);
      add('TC-20', [t.bodyBg, t.mainBg === 'rgba(0, 0, 0, 0)' ? t.bodyBg : t.mainBg].every((x) => x === 'rgb(247, 249, 248)'), `${w}: canvas rgb(247, 249, 248) behind lower sections`, { body: t.bodyBg, main: t.mainBg, lower: t.lowerBg, sections: t.sectionBg.map((s) => [s.id, s.bg, s.bgImg]) });
      const e = EDGE[w];
      add('TC-20', t.edges.h1 === e && t.edges.logo === e && t.edges.h2.every((x) => x === e), `${w}: left edges = ${e}px (h1, logo, every lower h2)`, t.edges);
      add('TC-20', true, `${w}: text colours (count) and border colours`, { colors: t.colors, borders: t.borders });
      const pads = t.sectionBg.map((s) => [s.insetTop, s.insetBottom]);
      const desktop = w >= 1024; const [lo, hi] = desktop ? [80, 96] : [48, 56];
      add('TC-20', pads.every(([a, b2]) => a >= lo && a <= hi && b2 >= lo && b2 <= hi), `${w}: section top/bottom content insets within ${lo}-${hi}px (spec NFR-01)`, { pads, css: t.sectionBg.map((s) => [s.id, s.pt, s.pb, s.wrapPt, s.wrapBorderTop]), footerGap: t.footerTop - t.sectionBg[5].bottom });
      // TC-32 + TC-20 platform fonts
      await c.cmd('DOM.enable'); await c.cmd('CSS.enable');
      const doc = await c.cmd('DOM.getDocument', { depth: -1 });
      const q = await c.cmd('DOM.querySelectorAll', { nodeId: doc.root.nodeId, selector: '[data-homepage-lower] *' });
      const fonts = {}; let nodes = 0; const nonInter = [];
      for (const nodeId of q.nodeIds) {
        let r; try { r = await c.cmd('CSS.getPlatformFontsForNode', { nodeId }); } catch { continue; }
        if (!r.fonts.length) continue; nodes++;
        for (const f of r.fonts) { fonts[f.familyName + (f.postScriptName ? ' / ' + f.postScriptName : '')] = (fonts[f.familyName + (f.postScriptName ? ' / ' + f.postScriptName : '')] || 0) + f.glyphCount; if (!/Inter/i.test(f.familyName)) nonInter.push({ nodeId, f }); }
      }
      o.platformFonts = { nodes, fonts };
      if (nonInter.length) { for (const n of nonInter.slice(0, 10)) { const d = await c.cmd('DOM.describeNode', { nodeId: n.nodeId }); n.node = d.node.nodeName + ' ' + (d.node.attributes || []).join(' ').slice(0, 80); const tx = await c.cmd('DOM.resolveNode', { nodeId: n.nodeId }).then((x) => c.cmd('Runtime.callFunctionOn', { objectId: x.object.objectId, functionDeclaration: 'function(){return this.textContent.slice(0,60)}', returnByValue: true })); n.text = tx.result.value; } }
      add('TC-32', nonInter.length === 0 && nodes > 50, `${w}: every lower text node renders in Inter Variable (${nodes} nodes)`, { fonts, nonInter: nonInter.slice(0, 10) });
      add('TC-20', nonInter.length === 0, `${w}: platform font InterVariable for all sampled elements; 0 Outfit/fallback`, fonts);
      // ---------- TC-21 ----------
      o.overflow = await c.ev('document.documentElement.scrollWidth - innerWidth');
      add('TC-21', o.overflow === 0, `${w}: horizontal overflow 0`, o.overflow);
      // Tab walk: focus the last focusable before the lower wrapper, then Tab until focus leaves it.
      await c.ev(`(()=>{const lw=document.querySelector('[data-homepage-lower]');const f=[...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(e=>!lw.contains(e)&&(lw.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_PRECEDING)&&e.offsetParent!==null);const last=f[f.length-1];last.focus({preventScroll:false});window.__start=last.outerHTML.slice(0,80);})()`);
      const walk = [];
      for (let i = 0; i < 40; i++) {
        await key(c, 'Tab'); await L.sleep(150); await c.ev(`new Promise(r=>{let last=-1,same=0;const t=setInterval(()=>{if(scrollY===last){if(++same>=3){clearInterval(t);r(1)}}else{same=0;last=scrollY}},80)})`); await L.sleep(120);
        const st = await c.ev(`(()=>{const a=document.activeElement;const lw=document.querySelector('[data-homepage-lower]');if(!lw.contains(a))return {out:true,el:a.tagName+' '+(a.getAttribute('aria-label')||a.textContent.trim()).slice(0,40)};const r=a.getBoundingClientRect();const s=getComputedStyle(a);const sec=a.closest('section');return {href:a.getAttribute('href'),name:a.getAttribute('aria-label')||a.textContent.replace(/\\s+/g,' ').trim(),text:a.textContent.replace(/\\s+/g,' ').trim(),sec:sec.id,rect:{x:r.left,y:r.top+scrollY,w:r.width,h:r.height,vt:r.top},outline:s.outlineStyle+' '+s.outlineWidth+' '+s.outlineColor,offset:s.outlineOffset,shadow:s.boxShadow,secBg:getComputedStyle(sec).backgroundColor}})()`);
        if (st.out) { walk.push(st); break; }
        // ring contrast: viewport screenshot, sample ring pixel and the pixel just outside it
        const shotBuf = await L.shot(c, null);
        const png = PNG.sync.read(shotBuf);
        const ow = parseFloat(st.outline.split(' ')[1]) || 0, off = parseFloat(st.offset) || 0, sc = dpr;
        const yMid = (st.rect.vt + st.rect.h / 2) * sc;
        const ringX = (st.rect.x - off - ow / 2) * sc, outX = (st.rect.x - off - ow - 3) * sc;
        const ring = px(png, ringX, yMid), bg = px(png, outX, yMid);
        st.ringPixel = ring; st.bgPixel = bg; st.ringContrast = +L.contrast(ring, bg).toFixed(2);
        const oc = parse(st.outline.replace(/^[a-z]+ [\d.]+px /, ''));
        st.ringColorVsBg = oc.length >= 3 ? +L.contrast(oc, bg).toFixed(2) : null;
        walk.push(st);
        if ((w === 1440 || w === 390) && ['/contact?topic=cctv_residential', '/contact', '/software#agentic-ai', '/about'].includes(st.href)) fs.writeFileSync(path.join(L.OUT, `tc21-focus-${w}-${st.href.replace(/[^a-z]+/gi, '_')}.png`), shotBuf);
      }
      o.walk = walk;
      const inLower = walk.filter((x) => !x.out);
      const expectedOrder = await c.ev(`[...document.querySelectorAll('[data-homepage-lower] a[href],[data-homepage-lower] button')].map(a=>a.getAttribute('href'))`);
      add('TC-21', JSON.stringify(inLower.map((x) => x.href)) === JSON.stringify(expectedOrder) && walk[walk.length - 1]?.out, `${w}: Tab reaches all ${expectedOrder.length} lower actions in DOM order, then leaves`, inLower.map((x) => x.href));
      const mono = inLower.every((x, i) => i === 0 || x.rect.y > inLower[i - 1].rect.y - 2 || (Math.abs(x.rect.y - inLower[i - 1].rect.y) < 60 && x.rect.x >= inLower[i - 1].rect.x) || x.rect.x > inLower[i - 1].rect.x);
      add('TC-21', mono, `${w}: focus order follows reading order (top-to-bottom, left-to-right within a row / next column)`, inLower.map((x) => [x.href, Math.round(x.rect.x), Math.round(x.rect.y)]));
      add('TC-21', inLower.every((x) => /solid|auto|dashed|dotted/.test(x.outline) && parseFloat(x.outline.split(' ')[1]) >= 2 && x.ringContrast >= 3), `${w}: every focus ring visible, >= 2px, sampled ring vs adjacent >= 3:1`, inLower.map((x) => [x.href, x.outline, x.offset, x.ringContrast, x.ringPixel, x.bgPixel]));
      add('TC-21', inLower.every((x) => x.rect.h >= 44), `${w}: every lower target >= 44px tall (QA-Q10)`, inLower.map((x) => [x.href, x.text, Math.round(x.rect.w), Math.round(x.rect.h)]));
      add('TC-21', true, `${w}: WCAG 2.5.8 (24x24) result alongside`, inLower.every((x) => x.rect.h >= 24 && x.rect.w >= 24));
      const names = inLower.filter((x) => /cctv_(residential|commercial)/.test(x.href)).map((x) => x.name);
      add('TC-21', JSON.stringify(names) === JSON.stringify(['CCTV and intercom for my home: start an enquiry', 'CCTV and intercom for my business: start an enquiry']), `${w}: D-39 accessible names`, names);
      add('TC-21', inLower.every((x) => x.name.toLowerCase().includes(x.text.toLowerCase())), `${w}: visible label contained in accessible name (2.5.3)`, inLower.filter((x) => !x.name.toLowerCase().includes(x.text.toLowerCase())).map((x) => [x.text, x.name]));
      // headings outline (whole page, visible + hidden noted)
      o.outline = await c.ev(`[...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h=>({l:+h.tagName[1],t:h.textContent.trim().slice(0,40),vis:!!(h.offsetParent||h.getClientRects().length),inMain:!!h.closest('main')}))`);
      const vis = o.outline.filter((x) => x.vis);
      const skips = vis.filter((x, i) => i > 0 && x.l > vis[i - 1].l + 1);
      add('TC-21', o.outline.filter((x) => x.l === 1).length === 1, `${w}: one h1 on the page`, o.outline.filter((x) => x.l === 1));
      add('TC-21', skips.filter((x) => x.inMain).length === 0, `${w}: no skipped heading levels in <main> (visible headings)`, { skipsAll: skips, outline: vis.map((x) => 'h' + x.l + ' ' + x.t) });
      // text contrast: hide text, screenshot, sample worst-case background under each text box
      const boxes = await c.ev(`(()=>{const lw=document.querySelector('[data-homepage-lower]');const out=[];for(const e of lw.querySelectorAll('*')){const own=[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim());if(!own.length)continue;const range=document.createRange();range.selectNodeContents(e);const rs=[...range.getClientRects()].filter(r=>r.width>1&&r.height>1);if(!rs.length)continue;const s=getComputedStyle(e);out.push({t:e.textContent.trim().slice(0,40),tag:e.tagName,color:s.color,size:parseFloat(s.fontSize),weight:+s.fontWeight,sec:e.closest('section').id,rects:rs.map(r=>({x:r.left,y:r.top+scrollY,w:r.width,h:r.height}))})}return out})()`);
      await c.ev(`(()=>{const st=document.createElement('style');st.id='qa-hide';st.textContent='[data-homepage-lower] *{color:transparent !important;text-shadow:none !important;-webkit-text-fill-color:transparent !important} header,.pv-fab,.pv-nudge,.living-bg-toggle{visibility:hidden !important}';document.head.appendChild(st)})()`);
      await L.sleep(200);
      const png = await fullShot(c, w); const k = png.width / w;
      await c.ev(`document.getElementById('qa-hide').remove()`);
      const rows = boxes.map((bx) => {
        let worst = 99; let worstPx = null; const col = parse(bx.color);
        for (const r of bx.rects) for (let yy = r.y + 1; yy < r.y + r.h - 1; yy += Math.max(1, r.h / 6)) for (let xx = r.x + 1; xx < r.x + r.w - 1; xx += Math.max(2, r.w / 24)) { const p = px(png, xx * k, yy * k); const cr = L.contrast(col, p); if (cr < worst) { worst = cr; worstPx = p; } }
        const large = bx.size >= 24 || (bx.size >= 18.66 && bx.weight >= 700);
        return { ...bx, rects: undefined, worst: +worst.toFixed(2), worstPx, large, ok: worst >= (large ? 3 : 4.5) };
      });
      o.textContrast = rows;
      add('TC-21', rows.every((r) => r.ok), `${w}: text contrast >= 4.5:1 (3:1 large) for ${rows.length} lower text elements, pixel-sampled`, rows.filter((r) => !r.ok).slice(0, 12));
      add('TC-21', true, `${w}: minimum text contrast per section`, Object.fromEntries([...new Set(rows.map((r) => r.sec))].map((s) => { const m = rows.filter((r) => r.sec === s).sort((a, b2) => a.worst - b2.worst)[0]; return [s, [m.t, m.color, m.worst]]; })));
      // ---------- TC-22 run A ----------
      const acts = await c.ev(`[...document.querySelectorAll('[data-homepage-lower] a')].length`);
      const geo = [];
      for (let i = 0; i < acts; i++) {
        await c.ev(`(()=>{const a=[...document.querySelectorAll('[data-homepage-lower] a')][${i}];const r=a.getBoundingClientRect();scrollTo({top:scrollY+r.top+r.height/2-innerHeight/2,behavior:'instant'})})()`);
        await L.sleep(350);
        geo.push(await c.ev(`(()=>{const a=[...document.querySelectorAll('[data-homepage-lower] a')][${i}];const r=a.getBoundingClientRect();const rr=(e)=>{if(!e)return null;const q=e.getBoundingClientRect();return q.width&&q.height?{left:q.left,top:q.top,right:q.right,bottom:q.bottom}:null};
          const ctrls={whatsapp:rr(document.querySelector('.pv-fab--whatsapp .pv-fab-launcher')),launcher:rr(document.querySelector('.pv-fab--chat .pv-fab-launcher')),whatsappAside:rr(document.querySelector('.pv-fab--whatsapp')),chatAside:rr(document.querySelector('.pv-fab--chat'))};
          const X=(p,q)=>p&&q&&Math.min(p.right,q.right)-Math.max(p.left,q.left)>1&&Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top)>1;
          const box={left:r.left,top:r.top,right:r.right,bottom:r.bottom};const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
          return {href:a.getAttribute('href'),text:a.textContent.trim().slice(0,30),box,hitSelf:!!e&&a.contains(e),hit:e&&e.tagName+'.'+String(e.className?.baseVal??e.className).slice(0,40),xWhatsapp:X(box,ctrls.whatsapp),xLauncher:X(box,ctrls.launcher),ctrls}})()`));
      }
      o.tc22A = geo;
      add('TC-22', geo.every((g) => !g.xWhatsapp && !g.xLauncher && g.hitSelf), `${w} run A: ${geo.length} actions, no intersection with WhatsApp/launcher, elementFromPoint = action`, geo.filter((g) => g.xWhatsapp || g.xLauncher || !g.hitSelf));
    }
  } finally { L.write('s4-results.json', { ...out, R }); await b.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
