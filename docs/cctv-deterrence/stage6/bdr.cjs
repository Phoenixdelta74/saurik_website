// FEAT-008 Stage 6 on B-DR (concept dry run, local only, NOT the release build): TC-05/07 (comparison A), TC-10 (comparison
// keyboard + G-11 ring), TC-11 (reduced motion), TC-12 (failed media), TC-13/TC-30 (glass contrast incl. no backdrop-filter
// emulation), TC-29 (scene transition), TC-33 (CLS + reserved box).
const L = require('./lib.cjs');
const O = L.BDR;
const VIS = `const vis=(e)=>{if(!e)return false;const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;for(let n=e;n&&n.nodeType===1;n=n.parentElement){const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0)return false;}return true;};`;
const STATE = `(()=>{${VIS}const sec=document.querySelector('#cctv');
 const imgs=[...sec.querySelectorAll('img')].filter(vis).map(i=>({cls:i.className.split('--')[1],alt:i.alt,complete:i.complete,nw:i.naturalWidth,src:(i.currentSrc||'').split('/').pop()}));
 return {premises:(sec.querySelector('input[name=hw-premises]:checked')||{}).value,view:(sec.querySelector('input[name=hw-view]:checked')||{}).value,imgs,
  actions:[...sec.querySelectorAll('a.hw-action')].filter(vis).map(a=>a.getAttribute('href')),guide:vis(sec.querySelector('a.hw-text-link')),note:vis([...sec.querySelectorAll('.hw-note')][0]),
  figure:(()=>{const f=sec.querySelector('figure');if(!f)return null;const r=f.getBoundingClientRect();return {display:getComputedStyle(f).display,media:f.getAttribute('data-media'),w:Math.round(r.width),h:Math.round(r.height)}})(),
  history:history.length,scrollW:document.documentElement.scrollWidth,iw:innerWidth}})()`;
const AXVIEW = async (c) => (await c.cmd('Accessibility.getFullAXTree')).nodes.filter((n) => n.role?.value === 'radio' || (n.role?.value === 'group' && /Compare|premises/.test(n.name?.value || ''))).map((n) => `${n.role.value}:${n.name?.value}:${(n.properties || []).filter((p) => p.name === 'checked').map((p) => p.value.value).join('')}`);
const lbl = (name, i) => `#cctv input[name=${name}]:nth-of-type(1)`; // unused helper placeholder
const LABEL = (name, value) => `(()=>{const i=document.querySelector('#cctv input[name=${name}][value=${value}]');return i.closest('label')})()`;
async function clickLabel(c, name, value) {
  const r = await c.ev(`(()=>{const l=${LABEL(name, value)};l.scrollIntoView({block:'center',behavior:'instant'});const b=l.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()`);
  await L.sleep(150); await L.click(c, r.x, r.y); await L.sleep(400);
}
// Background luminance behind the glass labels: hide label text, screenshot, then take the lightest pixel per label box.
async function glassContrast(c, file) {
  await c.ev(`(()=>{const s=document.createElement('style');s.id='qa-hide';s.textContent='.hw-switch--view .hw-switch__option span, .hw-scene__tag{color:transparent!important;text-shadow:none!important}';document.head.appendChild(s)})()`);
  await c.ev(`(()=>{const f=document.querySelector('#cctv figure');f.scrollIntoView({block:'center',behavior:'instant'})})()`); await L.sleep(500);
  const boxes = await c.ev(`[...document.querySelectorAll('#cctv .hw-switch--view label, #cctv .hw-scene__tag')].map(e=>{const r=(e.querySelector('span')||e).getBoundingClientRect();const st=getComputedStyle(e.querySelector('span')||e);return {t:e.textContent.trim(),x:r.x,y:r.y,w:r.width,h:r.height,checked:!!(e.querySelector('input')&&e.querySelector('input').checked)}})`);
  const buf = await L.shot(c, file);
  await c.ev(`document.getElementById('qa-hide').remove()`); await L.sleep(200);
  const colors = await c.ev(`[...document.querySelectorAll('#cctv .hw-switch--view label, #cctv .hw-scene__tag')].map(e=>getComputedStyle(e.querySelector('span')||e).color)`);
  const img = L.decodePNG(buf); const out = [];
  boxes.forEach((b, i) => {
    const fg = colors[i].match(/\d+/g).slice(0, 3).map(Number);
    let worst = Infinity, worstBg = null;
    for (let y = Math.floor(b.y); y < b.y + b.h; y++) for (let x = Math.floor(b.x); x < b.x + b.w; x++) { const bg = L.px(img, x, y); const cr = L.contrast(fg, bg); if (cr < worst) { worst = cr; worstBg = bg; } }
    out.push({ label: b.t, checked: b.checked, fg: colors[i], worstBg, worstContrast: +worst.toFixed(2) });
  });
  return out;
}

(async () => {
  const c = await L.open(); const res = { browser: c.browser.version, origin: O, note: 'B-DR concept dry run (local only); concept stills, not shippable until D-17' };
  try {
    res.cmp = {};
    for (const [w, h] of [[360, 800], [390, 800], [1440, 900]]) {
      const r = {}; res.cmp[w] = r;
      await L.fresh(c, { w, h, origin: O }); await L.nav(c, O + '/hardware#cctv', 2500);
      await c.ev(`Promise.all([...document.querySelectorAll('#cctv img')].filter(i=>i.loading!=='lazy').map(i=>i.decode().catch(()=>0)))`);
      r.default = await c.ev(STATE); r.axDefault = await AXVIEW(c);
      await L.shot(c, `bdr-${w}-business-with.png`);
      await clickLabel(c, 'hw-view', 'without'); r.bizWithout = await c.ev(STATE); r.axBizWithout = await AXVIEW(c); await L.shot(c, `bdr-${w}-business-without.png`);
      await clickLabel(c, 'hw-view', 'with'); r.bizWithAgain = await c.ev(STATE);
      await clickLabel(c, 'hw-view', 'without'); await clickLabel(c, 'hw-premises', 'home'); await L.sleep(600);
      r.homeAfterPremisesSwitchFromWithout = await c.ev(STATE); await L.shot(c, `bdr-${w}-home-without.png`);
      await clickLabel(c, 'hw-view', 'with'); await L.sleep(600); r.homeWith = await c.ev(STATE); await L.shot(c, `bdr-${w}-home-with.png`);
      for (let i = 0; i < 6; i++) await clickLabel(c, 'hw-view', i % 2 ? 'with' : 'without');
      r.afterSixToggles = await c.ev(STATE);
      r.homeCameraCrop = await c.ev(`(()=>{const i=[...document.querySelectorAll('#cctv img')].find(i=>getComputedStyle(i).visibility==='visible');const s=getComputedStyle(i);return {objectPosition:s.objectPosition,box:Math.round(i.getBoundingClientRect().width)+'x'+Math.round(i.getBoundingClientRect().height),natural:i.naturalWidth+'x'+i.naturalHeight}})()`);
      // Keyboard on the comparison switch + G-11 ring.
      await c.ev(`document.querySelector('#cctv input[name=hw-premises][value=home]').focus()`); await L.key(c, 'Tab', true); await L.key(c, 'Tab'); await L.key(c, 'Tab'); await L.sleep(300);
      r.kbFocus = await c.ev(`(()=>{const a=document.activeElement;const l=a.closest('label');const s=l?getComputedStyle(l):null;return {name:a.name,value:a.value,checked:a.checked,outline:s&&s.outlineStyle+' '+s.outlineWidth+' '+s.outlineColor+' off '+s.outlineOffset,shadow:s&&s.boxShadow}})()`);
      await L.key(c, 'ArrowRight'); await L.sleep(300);
      r.kbAfterArrow = await c.ev(`(()=>{const a=document.activeElement;return {name:a.name,value:a.value,checked:a.checked}})()`);
      r.kbStateAfterArrow = await c.ev(STATE);
      await L.shot(c, `bdr-${w}-view-focus.png`);
      // Ring contrast: #9fd9cf vs the navy inner ring and vs pixels just outside the outline.
      const ring = await c.ev(`(()=>{const l=document.activeElement.closest('label');const r=l.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`);
      const img = L.decodePNG(await L.shot(c, null));
      const outside = []; for (let x = Math.floor(ring.x); x < ring.x + ring.w; x += 4) { outside.push(L.px(img, x, ring.y - 6)); outside.push(L.px(img, x, ring.y + ring.h + 6)); }
      const ringC = [159, 217, 207];
      r.ringContrast = { vsNavyInner: +L.contrast(ringC, [18, 40, 62]).toFixed(2), worstVsOutside: +Math.min(...outside.map((p) => L.contrast(ringC, p))).toFixed(2), outsideSamples: outside.length };
      // Glass label contrast (normal) and with backdrop-filter forced off (emulation).
      await clickLabel(c, 'hw-view', 'with'); await clickLabel(c, 'hw-premises', 'business');
      r.glass = { business: await glassContrast(c, `bdr-${w}-glass-business.png`) };
      await clickLabel(c, 'hw-premises', 'home'); r.glass.home = await glassContrast(c, `bdr-${w}-glass-home.png`);
      await clickLabel(c, 'hw-view', 'without'); r.glass.homeWithout = await glassContrast(c, `bdr-${w}-glass-home-without.png`);
      await c.ev(`(()=>{const s=document.createElement('style');s.textContent='.hw-switch{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}';document.head.appendChild(s)})()`);
      r.glass.homeWithoutNoBackdrop = await glassContrast(c, `bdr-${w}-glass-nobackdrop.png`);
      await clickLabel(c, 'hw-premises', 'business'); r.glass.businessWithoutNoBackdrop = await glassContrast(c, `bdr-${w}-glass-nobackdrop-biz.png`);
      r.exceptions = c.exceptions.slice();
    }
    // Motion on B-DR.
    for (const pref of ['reduce', 'no-preference']) {
      await L.fresh(c, { w: 1440, h: 900, origin: O, features: [{ name: 'prefers-reduced-motion', value: pref }] }); await L.nav(c, O + '/hardware#cctv', 2000);
      const pos = await c.ev(`(()=>{const l=${LABEL('hw-view', 'without')};l.scrollIntoView({block:'center',behavior:'instant'});const b=l.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()`);
      await L.sleep(200); await c.cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pos.x, y: pos.y }); await L.sleep(100);
      await c.cmd('Input.dispatchMouseEvent', { type: 'mousePressed', x: pos.x, y: pos.y, button: 'left', clickCount: 1 }); await c.cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pos.x, y: pos.y, button: 'left', clickCount: 1 });
      await L.sleep(40);
      res['motion-' + pref] = { anims: await c.ev(`document.getAnimations().filter(a=>!(a.effect&&a.effect.target&&a.effect.target.closest&&!a.effect.target.closest('main'))).map(a=>(a.transitionProperty||a.animationName)+'/'+a.effect.getTiming().duration+'/'+(a.effect.target.className||'').toString().slice(0,40)+(a.effect.pseudoElement||''))`),
        imgTransition: await c.ev(`[...document.querySelectorAll('#cctv img')].map(i=>getComputedStyle(i).transitionDuration).join(',')`), state: await c.ev(STATE) };
    }
    // Failed media (TC-12).
    res.failed = {};
    for (const [w, h] of [[390, 800], [1440, 900]]) {
      const st0 = await L.fresh(c, { w, h, origin: O, blocked: ['*cctv-scenes*'] }); await L.nav(c, O + '/hardware#cctv', 2500);
      const a = await c.ev(STATE); await L.shot(c, `bdr-${w}-failed-media.png`);
      await clickLabel(c, 'hw-premises', 'home'); const b = await c.ev(STATE);
      const brokenIcons = await c.ev(`[...document.querySelectorAll('#cctv img')].filter(i=>{const r=i.getBoundingClientRect();return r.width>0&&getComputedStyle(i).visibility==='visible'&&i.naturalWidth===0}).length`);
      res.failed[w] = { blocked: st0.blocked, entry: a, afterHome: b, brokenIcons, story: await c.ev(`!!document.querySelector('#cctv .hw-story').getBoundingClientRect().height`) };
    }
    const cleared = await L.fresh(c, { w: 1440, h: 900, origin: O }); await L.nav(c, O + '/hardware#cctv', 2500);
    res.failedCleared = { blocked: cleared.blocked, state: await c.ev(STATE) };
    // CLS and reserved box (TC-33): 390 with a slow throttle, 1440 unthrottled.
    res.cls = {};
    for (const [w, h, thr] of [[390, 800, true], [1440, 900, false]]) {
      await L.fresh(c, { w, h, origin: O });
      if (thr) await c.cmd('Network.emulateNetworkConditions', { offline: false, latency: 400, downloadThroughput: 400 * 1024 / 8, uploadThroughput: 400 * 1024 / 8 });
      await L.addInit(c, `window.__ls=[];new PerformanceObserver(l=>{for(const e of l.getEntries())window.__ls.push({v:e.value,t:Math.round(e.startTime),hadInput:e.hadRecentInput,src:(e.sources||[]).map(s=>s.node?(s.node.className||s.node.nodeName).toString().slice(0,40):'?')})}).observe({type:'layout-shift',buffered:true});
        document.addEventListener('DOMContentLoaded',()=>{const f=document.querySelector('#cctv figure');const i=f&&f.querySelector('img');window.__box={figH:f?Math.round(f.getBoundingClientRect().height):null,figW:f?Math.round(f.getBoundingClientRect().width):null,aspect:f?getComputedStyle(f).aspectRatio:null,imgAttr:i?i.getAttribute('width')+'x'+i.getAttribute('height'):null,complete:i?i.complete:null}});`);
      await L.nav(c, O + '/hardware#cctv', thr ? 15000 : 3000);
      await c.ev(`document.querySelector('#cctv figure').scrollIntoView({block:'center'})`); await L.sleep(thr ? 8000 : 1500);
      res.cls[w] = { throttled: thr, box: await c.ev('window.__box'), shifts: await c.ev('window.__ls'), imgsComplete: await c.ev(`[...document.querySelectorAll('#cctv img')].map(i=>i.complete+':'+i.naturalWidth)`) };
      await c.cmd('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    }
  } catch (e) { res.error = String(e.stack || e); }
  L.write('bdr.json', res); await c.close(); console.log(res.error ? 'ERROR ' + res.error : 'ok');
})();
