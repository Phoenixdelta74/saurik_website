// FEAT-007 Stage 5 (T-12): focus visibility, S-6 button states (real mouse), forced colours, reduced motion on the
// BUILT `/`, plus client-side navigation from /software to `/` (flash-of-unstyled-content check, per-frame log).
// Usage: node modes.cjs <cdpPort>
const fs = require('fs');
const L = require('./lib.cjs');
const PORT = +process.argv[2];
const READ = sel => `(()=>{const e=document.querySelector('${sel}');const c=getComputedStyle(e);return {bg:c.backgroundColor,color:c.color,transform:c.transform,outline:c.outlineStyle+' '+c.outlineWidth+' '+c.outlineColor+' off '+c.outlineOffset,boxShadow:c.boxShadow,fv:e.matches(':focus-visible'),hover:e.matches(':hover'),active:e.matches(':active')}})()`;
const tab = async s => { await s.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); await s.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); };
const focusVia = sel => `(()=>{const all=[...document.querySelectorAll('a[href],button,[tabindex]')].filter(e=>e.tabIndex>=0&&e.getClientRects().length);const e=document.querySelector('${sel}');all[all.indexOf(e)-1].focus()})()`;
const rect = sel => `(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height,sy:scrollY}})()`;
async function crop(s, file, r, w, pad = 14) {
  await L.shot(s, file, { captureBeyondViewport: true, clip: { x: Math.max(0, r.x - pad), y: Math.max(0, r.y - pad) + r.sy, width: Math.min(w - Math.max(0, r.x - pad), r.w + pad * 2), height: r.h + pad * 2, scale: 2 } });
}
(async () => {
  const s = await L.launch(PORT); const res = { focus: {}, states: {}, forced: {}, reduced: {}, spa: {} };
  try {
    // 1+2. Focus rings and S-6 button states, new vs FEAT-006 reference
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      for (const [tag, url] of [['new', `${L.NEW}/`], ['ref', `${L.REF}/homepage-preview`]]) {
        await L.open(s, w, h, url, { wait: 1500 });
        await s.ev(`document.documentElement.style.scrollBehavior='auto';(()=>{const st=document.createElement('style');st.textContent='.pv-nudge{display:none!important}';document.head.appendChild(st)})()`);
        const out = {};
        for (const [name, sel] of [['hero-hw', '.actions .action.hardware'], ['hero-sw', '.actions .action.software'], ['division-hw', '.division-card--hardware'], ['s6-cta', '#start-enquiry .lower-cta']]) {
          await s.ev(`document.querySelector('${sel}').scrollIntoView({block:'center',behavior:'instant'})`); await L.delay(400);
          await s.ev(focusVia(sel)); await tab(s); await L.delay(400);
          out[name] = await s.ev(READ(sel));
          if (tag === 'new') await crop(s, `focus-${name}-${w}.png`, await s.ev(rect(sel)), w);
          await s.ev('document.activeElement.blur()');
        }
        res.focus[`${tag}-${w}`] = out;
        // S-6 button states with a real mouse
        const sel = '#start-enquiry .lower-cta';
        await s.ev(`document.querySelector('${sel}').scrollIntoView({block:'center',behavior:'instant'})`); await L.delay(400);
        const r = await s.ev(rect(sel)); const cx = r.x + 40, cy = r.y + r.h / 2; const st = {};
        await s.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 }); await L.delay(300); st.default = await s.ev(READ(sel));
        await s.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: cx, y: cy }); await L.delay(400); st.hover = await s.ev(READ(sel));
        if (tag === 'new') await crop(s, `s6-cta-hover-${w}.png`, await s.ev(rect(sel)), w);
        await s.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: cx, y: cy, button: 'left', clickCount: 1 }); await L.delay(300); st.pressed = await s.ev(READ(sel));
        if (tag === 'new') await crop(s, `s6-cta-pressed-${w}.png`, await s.ev(rect(sel)), w);
        await s.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2, button: 'left' });
        await s.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 2, y: 2, button: 'left', clickCount: 1 }); await L.delay(200);
        res.states[`${tag}-${w}`] = st;
        console.log('focus/states', tag, w, JSON.stringify(out).slice(0, 600), JSON.stringify(st).slice(0, 600));
      }
    }
    // 3. Forced colours
    for (const [w, h] of L.WIDTHS) {
      await L.open(s, w, h, `${L.NEW}/`, { features: [{ name: 'forced-colors', value: 'active' }], wait: 1500 });
      res.forced[w] = await s.ev(`(()=>{const c=e=>getComputedStyle(document.querySelector(e)).color;return {match:matchMedia('(forced-colors: active)').matches,hw:c('.hero-title__hw'),sw:c('.hero-title__sw'),display:c('.hero-title__display'),overflow:document.documentElement.scrollWidth-innerWidth}})()`);
      await L.shot(s, `forced-hero-${w}.png`);
      await s.ev(`document.documentElement.style.scrollBehavior='auto';document.getElementById('start-enquiry').scrollIntoView({block:'center',behavior:'instant'})`); await L.delay(500);
      await L.shot(s, `forced-s6-${w}.png`);
      console.log('forced', w, JSON.stringify(res.forced[w]));
    }
    // 4. Reduced motion: running animations vs motion allowed
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      for (const mode of ['motion', 'reduce']) {
        await L.open(s, w, h, `${L.NEW}/`, { features: [{ name: 'prefers-reduced-motion', value: mode === 'reduce' ? 'reduce' : 'no-preference' }], wait: 2500 });
        res.reduced[`${mode}-${w}`] = await s.ev(`(()=>{const a=document.getAnimations().filter(x=>x.playState==='running');return {running:a.length,names:[...new Set(a.map(x=>x.animationName||x.constructor.name))],toggle:(document.querySelector('.living-bg-toggle')||{}).textContent||null,overflow:document.documentElement.scrollWidth-innerWidth}})()`);
        if (mode === 'reduce') await L.shot(s, `reduced-hero-${w}.png`);
        console.log('reduced', mode, w, JSON.stringify(res.reduced[`${mode}-${w}`]));
      }
    }
    // 5. Client-side navigation /software -> / (per-frame log from the click)
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      for (const pass of ['cold', 'warm']) {
        await L.open(s, w, h, `${L.NEW}/software`, { wait: 2000 });
        if (pass === 'warm') { // visit / once, then back to /software via client-side nav, so the font is cached in memory
          await s.ev(`document.querySelector('header a[href="/"]').click()`); await L.delay(1500);
          await s.ev(`[...document.querySelectorAll('header a')].find(a=>a.getAttribute('href')==='/software'&&a.getClientRects().length)?.click() || history.back()`); await L.delay(1500);
        }
        const frames = [];
        s.on(m => { if (m.method === 'Page.screencastFrame') { frames.push(m.params); s.send('Page.screencastFrameAck', { sessionId: m.params.sessionId }).catch(() => {}); } });
        await s.ev(`window.__log=[];window.__t0=0;(function loop(){const h=document.querySelector('.homepage-opening h1');const d=h&&h.querySelector('.hero-title__display');
          const f=[...document.fonts].find(x=>x.family.replace(/"/g,'')==='Inter Variable');
          if(window.__t0)window.__log.push({t:+(performance.now()-window.__t0).toFixed(1),path:location.pathname,hasHome:!!h,dispFs:d?getComputedStyle(d).fontSize:null,dispFf:d?getComputedStyle(d).fontFamily.slice(0,30):null,
            hwColor:h?getComputedStyle(h.querySelector('.hero-title__hw')).color:null,canvasBg:h?getComputedStyle(document.querySelector('.hero-stage')).position:null,font:f?f.status:'none'});
          if(window.__log.length<120)requestAnimationFrame(loop)})();1`);
        await s.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 });
        await L.delay(300);
        await s.ev(`window.__t0=performance.now();document.querySelector('header a[href="/"]').click()`);
        await L.delay(2000);
        await s.send('Page.stopScreencast');
        const log = await s.ev('window.__log');
        const firstHome = log.find(x => x.hasHome);
        const unstyled = log.filter(x => x.hasHome && x.dispFs !== log[log.length - 1].dispFs);
        const fontNotReady = log.filter(x => x.hasHome && x.font !== 'loaded');
        res.spa[`${pass}-${w}`] = { firstHome, last: log[log.length - 1], unstyledFrames: unstyled.length, fontNotLoadedFrames: fontNotReady.length, fontNotLoadedUntilMs: fontNotReady.length ? fontNotReady[fontNotReady.length - 1].t : 0, frames: log.length, screencastFrames: frames.length };
        frames.slice(0, 6).forEach((f, i) => fs.writeFileSync(`${L.OUT}/spa-${pass}-${w}-frame${i}.png`, Buffer.from(f.data, 'base64')));
        console.log('spa', pass, w, JSON.stringify(res.spa[`${pass}-${w}`]));
        s.on(() => {}); frames.length = 0;
      }
    }
  } finally { await s.close(); }
  fs.writeFileSync(`${L.OUT}/modes.json`, JSON.stringify(res, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
