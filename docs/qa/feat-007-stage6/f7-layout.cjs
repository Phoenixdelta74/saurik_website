// FEAT-007 stage 6: TC-02 (h1 values, platform fonts, accessible name), TC-16 (a11y/responsive, Inter loaded),
// TC-17 (InterVariable blocked), TC-11 steps 1-4 (S-6 without video). Built default build on :4290, '/'.
// Usage: node docs/qa/feat-007-stage6/f7-layout.cjs
const L = require('./lib.cjs');
const R = {}; const add = (tc, ok, what, detail) => { (R[tc] ||= []).push({ ok: !!ok, what, detail }); console.log(ok ? 'PASS' : 'FAIL', tc, what, ok ? '' : JSON.stringify(detail).slice(0, 500)); };
const GATE_B = { 360: 39, 390: 41.73, 768: 46, 1024: 48.33, 1440: 67.97 };
const LINES = { 360: 3, 390: 3, 768: 4, 1024: 3, 1440: 3 };
const P03 = 'IT infrastructure in Tripura. Software and AI across India.'; const P04 = 'Infrastructure that runs. Software that thinks.';

const PROBE = `(()=>{
  const r=(el)=>{if(!el)return null;const b=el.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,top:b.top,bottom:b.bottom,left:b.left,right:b.right}};
  const h1s=[...document.querySelectorAll('h1')];const h1=h1s[0];
  const disp=h1&&h1.querySelector('.hero-title__display');const intent=h1&&h1.querySelector('.hero-title__intent');
  const cs=(el)=>{if(!el)return null;const s=getComputedStyle(el);return {fontSize:s.fontSize,lineHeight:s.lineHeight,fontWeight:s.fontWeight,letterSpacing:s.letterSpacing,fontFamily:s.fontFamily,color:s.color,height:el.getBoundingClientRect().height}};
  const heads=[...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(h=>!h.closest('dialog:not([open])')).map(h=>({l:+h.tagName[1],t:h.textContent.trim().slice(0,50),inHeader:!!h.closest('header'),inMain:!!h.closest('main')}));
  const skips=[];for(let i=1;i<heads.length;i++){if(heads[i].l>heads[i-1].l+1)skips.push([heads[i-1],heads[i]])}
  const acts=[...document.querySelectorAll('a[data-placement="hero"]')].map(a=>({t:a.textContent.trim(),href:a.getAttribute('href'),...r(a)}));
  const fabs=[...document.querySelectorAll('aside.pv-fab, aside[aria-label="WhatsApp quick contact"], aside[aria-label="SAURIK IT Voice and Chat Advisor"]')].filter((v,i,a)=>a.indexOf(v)===i).map(a=>{const l=a.querySelector('button');return {label:a.getAttribute('aria-label'),revealed:a.getAttribute('data-revealed'),vis:getComputedStyle(a).visibility,op:getComputedStyle(a).opacity,btn:r(l),box:r(a)}});
  const s6=document.querySelector('#start-enquiry-heading')&&document.querySelector('#start-enquiry-heading').closest('section');
  const s6a=s6&&[...s6.querySelectorAll('a')].find(a=>/Discuss your requirement/.test(a.textContent));
  const nudge=document.querySelector('.pv-nudge');
  return {iw:innerWidth,ih:innerHeight,sw:document.documentElement.scrollWidth,bodySw:document.body.scrollWidth,scrollY,docH:document.documentElement.scrollHeight,
    h1count:h1s.length,h1text:h1?h1.textContent.replace(/\\s+/g,' ').trim():null,disp:cs(disp),intent:cs(intent),intentHw:cs(h1&&h1.querySelector('.hero-title__hw')),intentSw:cs(h1&&h1.querySelector('.hero-title__sw')),
    heads,skips,acts,fabs,s6:s6?{...r(s6),bgImage:getComputedStyle(s6).backgroundImage.slice(0,120),bgColor:getComputedStyle(s6).backgroundColor}:null,s6a:s6a?{t:s6a.textContent.trim(),href:s6a.getAttribute('href'),...r(s6a)}:null,
    nudge:nudge?{state:nudge.getAttribute('data-state'),...r(nudge)}:null,fonts:[...document.fonts].map(f=>f.family+':'+f.status).filter((v,i,a)=>a.indexOf(v)===i),
    videos:document.querySelectorAll('video').length,pauseVideo:[...document.querySelectorAll('button,[aria-label]')].filter(e=>/Pause background video/i.test(e.textContent+' '+(e.getAttribute('aria-label')||''))).length}
})()`;
const inter = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

async function platformFonts(c, sel) {
  const doc = await c.cmd('DOM.getDocument', { depth: 0 });
  const q = await c.cmd('DOM.querySelector', { nodeId: doc.root.nodeId, selector: sel });
  if (!q.nodeId) return null;
  const f = await c.cmd('CSS.getPlatformFontsForNode', { nodeId: q.nodeId });
  return f.fonts.map((x) => `${x.familyName}${x.postScriptName ? ' (' + x.postScriptName + ')' : ''}:${x.glyphCount}`);
}
async function axName(c, sel) {
  const doc = await c.cmd('DOM.getDocument', { depth: 0 });
  const q = await c.cmd('DOM.querySelector', { nodeId: doc.root.nodeId, selector: sel });
  const ax = await c.cmd('Accessibility.getPartialAXTree', { nodeId: q.nodeId, fetchRelatives: false });
  const n = ax.nodes.find((x) => !x.ignored) || ax.nodes[0];
  return { role: n.role && n.role.value, name: n.name && n.name.value };
}

async function tabWalk(c, max = 140) {
  await c.ev(`(()=>{scrollTo(0,0);document.activeElement&&document.activeElement.blur();const m=document.createElement('a');m.href='#';m.id='qa-start';m.style.cssText='position:absolute;top:0;left:0;width:1px;height:1px';document.body.prepend(m);m.focus();})()`);
  const stops = [];
  for (let i = 0; i < max; i++) {
    await L.key(c, 'Tab'); await L.sleep(60);
    const s = await c.ev(`(()=>{const e=document.activeElement;if(!e||e===document.body)return null;const b=e.getBoundingClientRect();const cs=getComputedStyle(e);
      const where=e.closest('main')?'main':e.closest('.pv-fab, aside')?'fab':e.closest('header')?'header':e.closest('footer')?'footer':'other';
      return {tag:e.tagName,text:(e.getAttribute('aria-label')||e.textContent||'').trim().replace(/\\s+/g,' ').slice(0,60),href:e.getAttribute('href'),where,h:+b.height.toFixed(1),w:+b.width.toFixed(1),top:+(b.top+scrollY).toFixed(0),
        fv:e.matches(':focus-visible'),outline:cs.outlineStyle+' '+cs.outlineWidth+' '+cs.outlineColor,offset:cs.outlineOffset,shadow:cs.boxShadow.slice(0,80),inline:cs.display==='inline'&&!!e.closest('p')}})()`);
    if (!s) continue;
    if (stops.length && s.where === 'footer' && stops.filter((x) => x.where === 'footer').length > 30) break;
    stops.push(s);
    if (s.where === 'footer' && /Refunds/.test(s.text)) break;
  }
  await c.ev(`document.getElementById('qa-start')&&document.getElementById('qa-start').remove()`);
  return stops;
}
const parseRGB = (s) => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);

(async () => {
  const b = await L.launch(); const c = await L.connect(b);
  const out = { browser: b.version, origin: L.ORIGIN, at: new Date().toISOString(), runs: {} };
  try {
    for (const fontState of ['inter', 'blocked']) {
      for (const [w, h, dpr] of L.WIDTHS) {
        const key = `${fontState}-${w}`; const o = (out.runs[key] = {});
        o.env = await L.fresh(c, { w, h, dpr });
        await L.addInit(c, L.SUPPRESS_NUDGE);
        if (fontState === 'blocked') { await c.cmd('Network.setBlockedURLs', { urls: ['*InterVariable*'] }); o.env.blockedURLs = ['*InterVariable*']; }
        await c.cmd('DOM.enable'); await c.cmd('CSS.enable'); await c.cmd('Accessibility.enable');
        const net = L.netlog(c);
        await L.nav(c, L.URL, 2000);
        const p0 = await c.ev(PROBE); o.top = p0;
        o.platform = { display: await platformFonts(c, 'h1 .hero-title__display'), intentHw: await platformFonts(c, 'h1 .hero-title__hw'), intro: await platformFonts(c, 'section[aria-labelledby="home-hero-title"] p') };
        o.ax = await axName(c, 'h1');
        o.fontReq = net.all().filter((r) => /InterVariable/.test(r.url)).map((r) => ({ url: r.url.replace(L.ORIGIN, ''), status: r.status, failed: r.failed || null }));
        const pf = (o.platform.display || []).join(',');
        const tag = `${key}`;
        // TC-02 / TC-16 step 1
        add('TC-02', p0.h1count === 1, `${tag}: one h1 in hydrated DOM`, p0.h1count);
        add('TC-02', p0.h1text.startsWith(P03) && p0.h1text.endsWith(P04), `${tag}: h1 text P-03 ... P-04`, p0.h1text);
        add('TC-02', /India\. Infrastructure/.test(o.ax.name) && o.ax.role === 'heading', `${tag}: accessible name keeps a separator`, o.ax);
        const fs = parseFloat(p0.disp.fontSize), lh = parseFloat(p0.disp.lineHeight); const lines = Math.round(p0.disp.height / lh);
        if (fontState === 'inter') {
          add('TC-02', Math.abs(fs - GATE_B[w]) <= 0.5 && p0.disp.fontWeight === '480' && Math.abs(lh - 1.04 * fs) <= 0.6, `${tag}: display ${fs}px w${p0.disp.fontWeight} lh ${lh} vs Gate B ${GATE_B[w]}`, p0.disp);
          add('TC-02', lines === LINES[w], `${tag}: display line count ${lines} vs Gate B ${LINES[w]} (info vs design)`, { lines, h: p0.disp.height, lh });
          add('TC-02', /Inter/i.test(pf) && !/Segoe|Arial|Times/i.test(pf), `${tag}: display renders in Inter Variable`, o.platform);
          add('TC-16', p0.fonts.some((f) => /Inter.*loaded/i.test(f)), `${tag}: document.fonts has a loaded Inter face`, p0.fonts);
        } else {
          add('TC-17', o.fontReq.length > 0 && o.fontReq.every((r) => r.failed), `${tag}: InterVariable requests blocked`, o.fontReq);
          add('TC-17', !/InterVariable|Inter Variable/i.test(pf), `${tag}: display renders in fallback (not Inter Variable)`, o.platform);
        }
        const T = fontState === 'inter' ? 'TC-16' : 'TC-17';
        add(T, p0.h1count === 1 && p0.skips.length === 0, `${tag}: one h1, no skipped heading levels`, { skips: p0.skips, heads: p0.heads.map((x) => x.l).join('') });
        add(T, p0.sw - p0.iw === 0, `${tag}: scrollWidth - innerWidth = 0 at top`, { sw: p0.sw, iw: p0.iw });
        const inView = p0.acts.length === 2 && p0.acts.every((a) => a.top >= 0 && a.bottom <= h && a.left >= 0 && a.right <= w);
        if (w === 360) add(T, inView, `${tag}: both hero actions fully inside 360x640 at load`, p0.acts.map((a) => ({ t: a.t, top: a.top, bottom: a.bottom })));
        if (fontState === 'blocked' && w === 360) {
          // Slow 3G with font blocked: actions in view at DCL and 20 s later
          await L.fresh(c, { w, h, dpr }); await L.addInit(c, L.SUPPRESS_NUDGE);
          await c.cmd('Network.setBlockedURLs', { urls: ['*InterVariable*'] });
          await c.cmd('Network.emulateNetworkConditions', { offline: false, latency: 400, downloadThroughput: 50000, uploadThroughput: 50000 });
          const dcl = c.once('Page.domContentEventFired', 120000);
          await c.cmd('Page.navigate', { url: L.URL }); await dcl;
          const a0 = await c.ev(`[...document.querySelectorAll('a[data-placement="hero"]')].map(a=>{const b=a.getBoundingClientRect();return [b.top,b.bottom]})`);
          await L.sleep(20000);
          const a1 = await c.ev(`[...document.querySelectorAll('a[data-placement="hero"]')].map(a=>{const b=a.getBoundingClientRect();return [b.top,b.bottom]})`);
          o.slow3g = { atDCL: a0, at20s: a1 };
          add('TC-17', a0.length === 2 && a1.length === 2 && [...a0, ...a1].every(([t, bt]) => t >= 0 && bt <= 640), `${tag}: Slow 3G (400 ms, 50 KB/s) hero actions in view at DCL and +20 s`, o.slow3g);
          await c.cmd('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
          await c.cmd('Network.setBlockedURLs', { urls: ['*InterVariable*'] });
          await L.nav(c, L.URL, 1500);
        }
        if (w === 360 || w === 1440) await L.shot(c, `layout-${key}-top.png`);
        // Floating controls vs hero actions at rest (after reveal scroll and back).
        await c.ev('scrollTo(0,260)'); await L.sleep(800); await c.ev('scrollTo(0,0)'); await L.sleep(800);
        const p1 = await c.ev(PROBE); o.afterReveal = { fabs: p1.fabs, acts: p1.acts };
        const hits1 = []; for (const f of p1.fabs) for (const a of p1.acts) if (f.vis !== 'hidden' && +f.op > 0 && inter(f.btn, a)) hits1.push([f.label, a.t]);
        add(T, hits1.length === 0, `${tag}: floating controls do not cover hero actions (top, after reveal)`, { hits1, fabs: p1.fabs.map((f) => ({ l: f.label, rev: f.revealed, btn: f.btn })) });
        // Each hero action scrolled to mid-viewport
        const midHits = [];
        for (let i = 0; i < 2; i++) {
          await c.ev(`(()=>{const a=document.querySelectorAll('a[data-placement="hero"]')[${i}];const b=a.getBoundingClientRect();scrollTo(0,Math.max(0,scrollY+b.top-innerHeight/2))})()`); await L.sleep(500);
          const p = await c.ev(PROBE); for (const f of p.fabs) if (f.vis !== 'hidden' && +f.op > 0 && inter(f.btn, p.acts[i])) midHits.push([f.label, p.acts[i].t, p.scrollY]);
        }
        add(T, midHits.length === 0, `${tag}: floating controls do not cover a hero action at mid-viewport`, midHits);
        // Middle overflow, then S-6
        await c.ev('scrollTo(0,document.documentElement.scrollHeight/2)'); await L.sleep(500);
        const pm = await c.ev(PROBE);
        add(T, pm.sw - pm.iw === 0, `${tag}: no horizontal overflow at middle`, { sw: pm.sw, iw: pm.iw });
        await c.ev(`(()=>{const a=[...document.querySelectorAll('#start-enquiry-heading ~ * a, section a')].find(a=>/Discuss your requirement/.test(a.textContent));const b=a.getBoundingClientRect();scrollTo(0,scrollY+b.top-innerHeight/2)})()`); await L.sleep(900);
        const p6 = await c.ev(PROBE); o.s6 = { s6: p6.s6, s6a: p6.s6a, fabs: p6.fabs };
        const hits6 = p6.fabs.filter((f) => f.vis !== 'hidden' && +f.op > 0 && inter(f.btn, p6.s6a)).map((f) => f.label);
        add(T, hits6.length === 0, `${tag}: floating controls do not cover the S-6 action at mid-viewport`, { hits6, s6a: p6.s6a });
        await c.ev('scrollTo(0,document.documentElement.scrollHeight)'); await L.sleep(900);
        const pe = await c.ev(PROBE);
        add(T, pe.sw - pe.iw === 0, `${tag}: no horizontal overflow at end`, { sw: pe.sw, iw: pe.iw });
        const s6end = pe.fabs.filter((f) => f.vis !== 'hidden' && +f.op > 0 && inter(f.btn, pe.s6a)).map((f) => f.label);
        add(T, s6end.length === 0, `${tag}: floating controls do not cover the S-6 action at page end`, { s6end, s6a: pe.s6a, fabs: pe.fabs.map((f) => f.btn) });
        // TC-11 (Inter only): no video / pause control, gradient band
        if (fontState === 'inter') {
          add('TC-11', pe.videos === 0 && pe.pauseVideo === 0, `${tag}: no <video>, no "Pause background video"`, { videos: pe.videos, pause: pe.pauseVideo });
          add('TC-11', pe.s6 && /gradient/.test(pe.s6.bgImage) && pe.s6a && pe.s6a.h > 0, `${tag}: S-6 gradient band with visible action`, pe.s6);
          if ([390, 768, 1440].includes(w)) { await centre(c); await L.shot(c, `tc11-s6-${w}.png`); }
          const cbReq = net.all().filter((r) => /closing-band/i.test(r.url));
          add('TC-11', cbReq.length === 0, `${tag}: no closing-band request after scrolling to S-6`, cbReq);
        }
        // Tab walk (Inter: all sizes; blocked: skip)
        if (fontState === 'inter') {
          const stops = await tabWalk(c); o.stops = stops;
          const relevant = stops.filter((s) => s.where === 'main' || s.where === 'fab');
          const small = relevant.filter((s) => s.h < 44);
          const noRing = relevant.filter((s) => !s.fv || (/none/.test(s.outline) && /none/.test(s.shadow)));
          add('TC-16', relevant.length > 20, `${tag}: tab walk reached main and floating controls (${relevant.length} stops)`, relevant.length);
          add('TC-16', noRing.length === 0, `${tag}: every main/fab focus stop is :focus-visible with an outline or shadow`, noRing.slice(0, 10));
          add('TC-16', small.length === 0, `${tag}: every main/fab focus stop >= 44 px tall`, small.map((s) => ({ t: s.text, h: s.h, inline: s.inline })));
          const order = relevant.filter((s) => s.where === 'main').map((s) => s.top);
          const backs = order.filter((t, i) => i && t < order[i - 1] - 40).length;
          add('TC-16', backs === 0, `${tag}: main focus order follows reading order (no upward jumps > 40 px)`, backs);
          const rings = [...new Set(relevant.map((s) => s.outline))];
          o.rings = rings;
          const ringContrast = rings.map((r) => { const col = parseRGB(r.split(' ').slice(2).join(' ')); return { r, vsCanvas: +L.contrast(col, [247, 249, 248]).toFixed(2), vsWhite: +L.contrast(col, [255, 255, 255]).toFixed(2) }; });
          o.ringContrast = ringContrast;
        }
      }
    }
  } catch (e) { console.error('ERROR', e); out.error = String(e && e.stack || e); }
  finally { await L.clearInit(c).catch(() => {}); out.results = R; L.write('f7-layout-results.json', out); await b.close(); }
  const s = Object.entries(R).map(([k, v]) => `${k}: ${v.filter((x) => x.ok).length}/${v.length}`); console.log(s.join('  '));
})();
async function centre(c) { await c.ev(`(()=>{const s=document.querySelector('#start-enquiry-heading').closest('section');const r=s.getBoundingClientRect();scrollTo(0,scrollY+r.top+r.height/2-innerHeight/2)})()`); await L.sleep(500); }
