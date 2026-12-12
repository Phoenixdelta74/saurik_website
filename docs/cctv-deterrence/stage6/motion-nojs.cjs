// FEAT-008 Stage 6: TC-11 / TC-27 (reduced motion), TC-29 (no-preference motion), TC-02 / TC-28 (JavaScript disabled).
// usage: node motion-nojs.cjs [origin] [tag]
const L = require('./lib.cjs');
const ORIGIN = process.argv[2] || L.B1; const TAG = process.argv[3] || 'b1';

const ANIMS = `document.getAnimations().map(a=>({name:a.animationName||a.transitionProperty||a.constructor.name,state:a.playState,dur:a.effect&&a.effect.getTiming().duration,target:a.effect&&a.effect.target?(a.effect.target.className||a.effect.target.tagName).toString().slice(0,40):null,pseudo:a.effect&&a.effect.pseudoElement||null}))`;
const SECTIONS = `[...document.querySelectorAll('main section, main [data-rise]')].map(s=>{const st=getComputedStyle(s);return {id:s.id||s.className.toString().slice(0,30),opacity:st.opacity,transform:st.transform,visibility:st.visibility}})`;
const PILL = `(()=>{const s=document.querySelector('#cctv .hw-switch');const b=getComputedStyle(s,'::before');const a=getComputedStyle(s,'::after');return {beforeTransition:b.transitionProperty+' '+b.transitionDuration,beforeTransform:b.transform,afterTransition:a.transitionProperty+' '+a.transitionDuration,labels:[...s.querySelectorAll('label')].map(l=>getComputedStyle(l).transitionDuration)}})()`;
const HOVERABLES = 'main a.hw-action, main a.hw-hero-action, main a.hw-chip, main a.hw-cta, main a.hw-text-link, main .hw-faq__q';

(async () => {
  const c = await L.open(); const res = { browser: c.browser.version, origin: ORIGIN };
  try {
    // Reduced motion and no-preference.
    for (const pref of ['reduce', 'no-preference']) {
      const r = {}; res[pref] = r;
      for (const [w, h] of [[390, 800], [1440, 900]]) {
        const x = {}; r[w] = x;
        x.state0 = await L.fresh(c, { w, h, origin: ORIGIN, features: [{ name: 'prefers-reduced-motion', value: pref }] });
        await L.nav(c, ORIGIN + '/hardware', 200);
        x.animsAt200ms = await c.ev(ANIMS);
        await L.sleep(800);
        x.animsAt1s = await c.ev(ANIMS);
        x.sectionsBeforeScroll = await c.ev(SECTIONS);
        x.scrollSamples = [];
        const H = await c.ev('document.documentElement.scrollHeight');
        for (let y = 0; y <= H; y += 400) { await c.ev(`scrollTo(0,${y})`); await L.sleep(60); const a = await c.ev(ANIMS); if (a.length) x.scrollSamples.push({ y, a }); }
        await L.sleep(1200);
        x.animsAfterScroll = await c.ev(ANIMS);
        x.sectionsAfterScroll = await c.ev(SECTIONS);
        // Hover transitions.
        x.hover = await c.ev(`[...document.querySelectorAll(${JSON.stringify(HOVERABLES)})].map(e=>{const s=getComputedStyle(e);const svg=e.querySelector('svg');return {t:e.textContent.trim().slice(0,22),transition:s.transitionProperty+' '+s.transitionDuration,svg:svg?getComputedStyle(svg).transitionDuration:null}})`);
        // Premises switch during the change.
        x.pillBefore = await c.ev(PILL);
        await L.clickSel(c, '#cctv label.hw-switch__option:nth-of-type(2)');
        x.animsDuringSwitch = await c.ev(ANIMS);
        await L.sleep(30); x.animsDuringSwitch30 = await c.ev(ANIMS);
        x.pillAfter = await c.ev(PILL);
        await L.sleep(500);
        x.mainActionVisibleImmediately = await c.ev(`[...document.querySelectorAll('#cctv a.hw-action')].filter(a=>getComputedStyle(a).display!=='none').map(a=>a.textContent.trim()+' op'+getComputedStyle(a).opacity)`);
        x.homepageOnly = await c.ev(`({opening:document.querySelectorAll('.homepage-opening').length,nudge:document.querySelectorAll('[class*=nudge]').length,floating:document.querySelectorAll('[class*=home-floating],[class*=HomeFloating],[class*=hfc-]').length,settle:document.querySelectorAll('[class*=settle]').length,video:document.querySelectorAll('main video, main canvas').length})`);
        x.exceptions = c.exceptions.slice();
      }
    }
    // JavaScript disabled.
    res.nojs = {};
    for (const [w, h] of [[390, 800], [1440, 900]]) {
      const x = {}; res.nojs[w] = x;
      x.state0 = await L.fresh(c, { w, h, origin: ORIGIN, noScript: true });
      await L.nav(c, ORIGIN + '/hardware', 1200);
      x.jsRan = await c.ev('typeof window.__vite_plugin_react_preamble_installed__ !== "undefined" || !!document.querySelector("#root")?._reactRootContainer');
      const H = await c.ev('document.documentElement.scrollHeight');
      for (let y = 0; y <= H; y += 500) { await c.ev(`scrollTo(0,${y})`); await L.sleep(40); }
      await L.sleep(400);
      x.sections = await c.ev(SECTIONS);
      x.hiddenText = await c.ev(`(()=>{const out=[];for(const e of document.querySelectorAll('main h1,main h2,main h3,main p,main a,main li,main label')){const s=getComputedStyle(e);let op=1;for(let n=e;n&&n.nodeType===1;n=n.parentElement){const t=getComputedStyle(n);op*=+t.opacity;if(t.display==='none'||t.visibility==='hidden'){op=-1;break}}if(op!==1)out.push((op<0?'hidden ':'op'+op.toFixed(2)+' ')+e.tagName+' '+e.textContent.trim().slice(0,40))}return out})()`);
      x.cctv = await c.ev(`({checked:document.querySelector('#cctv input:checked').value,actions:[...document.querySelectorAll('#cctv a.hw-action')].filter(a=>getComputedStyle(a).display!=='none').map(a=>a.getAttribute('href')),panels:[...document.querySelectorAll('#cctv .hw-plan')].filter(p=>getComputedStyle(p).display!=='none').map(p=>p.querySelector('.hw-tag').textContent.trim())})`);
      await c.ev(`scrollTo(0,0)`); await L.shot(c, `nojs-${TAG}-${w}-full.png`, { captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: Math.min(H, 16000), scale: 1 } });
      await L.clickSel(c, '#cctv label.hw-switch__option:nth-of-type(2)'); await L.sleep(300);
      x.cctvAfterHomeClick = await c.ev(`({checked:document.querySelector('#cctv input:checked').value,actions:[...document.querySelectorAll('#cctv a.hw-action')].filter(a=>getComputedStyle(a).display!=='none').map(a=>a.getAttribute('href')),panels:[...document.querySelectorAll('#cctv .hw-plan')].filter(p=>getComputedStyle(p).display!=='none').map(p=>p.querySelector('.hw-tag').textContent.trim())})`);
      x.faq = await c.ev(`[0,1,2,3].map(i=>{const a=document.getElementById('hw-faq-a-'+i);return getComputedStyle(a).display+' '+a.textContent.trim().slice(0,20)})`);
      // Follow links as plain navigation.
      const hrefs = await c.ev(`[...new Set([...document.querySelectorAll('main a[href]')].map(a=>a.getAttribute('href')).filter(h=>!h.startsWith('http')))]`);
      x.follow = [];
      for (const href of hrefs) {
        await L.nav(c, ORIGIN + '/hardware', 600);
        if (href.startsWith('#')) { await c.ev(`document.querySelector('main a[href="${href}"]').click()`); await L.sleep(500); x.follow.push({ href, landed: await c.ev('location.pathname+location.hash'), scrollY: await c.ev('Math.round(scrollY)') }); continue; }
        const l = c.once('Page.loadEventFired', 10000).catch(() => null);
        await c.ev(`(()=>{const a=document.querySelector('main a[href="${href}"]');a.scrollIntoView({block:'center'});a.click()})()`); await l; await L.sleep(400);
        x.follow.push({ href, landed: await c.ev('location.pathname+location.search'), title: await c.ev('document.title'), h1: await c.ev(`(document.querySelector('h1')||{}).textContent`) });
      }
    }
  } catch (e) { res.error = String(e.stack || e); }
  L.write(`motion-nojs-${TAG}.json`, res); await c.close(); console.log(res.error ? 'ERROR ' + res.error : 'ok');
})();
