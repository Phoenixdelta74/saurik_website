// FEAT-008 Stage 6: TC-20 (anchors below the sticky header), TC-03 step 4 (Back after toggling), TC-35 (shell on /hardware),
// TC-29/D-11 (no homepage-only controls on /hardware).
const L = require('./lib.cjs');
const MEASURE = (id) => `(()=>{const s=document.getElementById(${JSON.stringify(id)});if(!s)return {missing:true,y:scrollY};const h=s.querySelector('h2')||s;const r=h.getBoundingClientRect();const sr=s.getBoundingClientRect();const hb=document.querySelector('header').getBoundingClientRect().bottom;
 return {path:location.pathname+location.hash,scrollY:Math.round(scrollY),sectionTop:Math.round(sr.top),headingTop:Math.round(r.top),headingBottom:Math.round(r.bottom),headerBottom:Math.round(hb),ih:innerHeight,ok:r.top>=hb-0.5&&r.bottom<=innerHeight}})()`;

(async () => {
  const c = await L.open(); const res = { browser: c.browser.version, runs: {} };
  try {
    for (const [w, h] of [[390, 800], [1440, 900]]) {
      const run = { direct: {}, footerFromHome: {}, footerFromHardware: {}, s2: {}, chips: {} }; res.runs[w] = run;
      for (const id of ['cctv', 'computers', 'servers']) {
        await L.fresh(c, { w, h }); await L.nav(c, L.B1 + '/hardware#' + id, 2200);
        run.direct[id] = await c.ev(MEASURE(id));
      }
      // Footer links from / and from /hardware itself (A-7).
      for (const from of ['/', '/hardware']) {
        for (const id of ['cctv', 'computers', 'servers']) {
          await L.fresh(c, { w, h }); await L.nav(c, L.B1 + from, 1500);
          await L.clickSel(c, `footer a[href="/hardware#${id}"]`); await L.sleep(2200);
          (from === '/' ? run.footerFromHome : run.footerFromHardware)[id] = await c.ev(MEASURE(id));
        }
      }
      // Homepage S-2 links inside <main>.
      await L.fresh(c, { w, h }); await L.nav(c, L.B1 + '/', 1500);
      const s2 = await c.ev(`[...document.querySelectorAll('main a[href^="/hardware"]')].map(a=>a.getAttribute('href'))`);
      run.s2Links = s2;
      for (const [i, href] of s2.entries()) {
        await L.fresh(c, { w, h }); await L.nav(c, L.B1 + '/', 1500);
        await c.ev(`(()=>{const a=[...document.querySelectorAll('main a[href^="/hardware"]')][${i}];a.scrollIntoView({block:'center',behavior:'instant'})})()`); await L.sleep(400);
        await c.ev(`[...document.querySelectorAll('main a[href^="/hardware"]')][${i}].click()`); await L.sleep(2200);
        const id = href.split('#')[1];
        run.s2[i + ' ' + href] = id ? await c.ev(MEASURE(id)) : { path: await c.ev('location.pathname+location.hash'), scrollY: await c.ev('Math.round(scrollY)') };
      }
      // Hero chips.
      for (const id of ['cctv', 'computers', 'servers']) {
        await L.fresh(c, { w, h }); await L.nav(c, L.B1 + '/hardware', 1500);
        await L.clickSel(c, `main a.hw-chip[href="#${id}"]`); await L.sleep(2200);
        run.chips[id] = await c.ev(MEASURE(id));
      }
      // Unknown anchor.
      await L.fresh(c, { w, h }); await L.nav(c, L.B1 + '/hardware#amc', 2000);
      run.amc = { scrollY: await c.ev('scrollY'), hasAmcId: await c.ev(`!!document.getElementById('amc')`), exceptions: c.exceptions.slice(), errors: c.console.filter((x) => /error/.test(x.type) && !/_vercel/.test(x.url || x.text)) };
      // Back after toggling (TC-03 step 4): / -> /hardware via S-2 plain link, toggle 6 times, Back.
      await L.fresh(c, { w, h }); await L.nav(c, L.B1 + '/', 1500);
      const h0 = await c.ev('history.length');
      await c.ev(`[...document.querySelectorAll('main a[href="/hardware"]')][0].click()`); await L.sleep(1500);
      const h1 = await c.ev('history.length');
      for (let i = 0; i < 6; i++) { await L.clickSel(c, `#cctv label.hw-switch__option:nth-of-type(${i % 2 ? 1 : 2})`); await L.sleep(150); }
      const h2 = await c.ev('history.length');
      await c.ev('history.back()'); await L.sleep(1500);
      run.back = { h0, h1, h2, afterBack: await c.ev('location.pathname+location.hash') };
      // D-11: homepage-only controls absent on /hardware; shell controls present.
      await L.fresh(c, { w, h }); await L.nav(c, L.B1 + '/hardware', 1500);
      await c.ev('scrollTo(0,1200)'); await L.sleep(1200);
      run.shell = await c.ev(`(()=>({header:!!document.querySelector('header'),footer:!!document.querySelector('footer'),
        homeFloating:document.querySelectorAll('[class*=home-floating],[class*=HomeFloating],.pv-fab,[class*=nudge]').length,
        ambient:document.querySelectorAll('.homepage-opening,[class*=ambient],[class*=living-bg]').length,
        floatingButtons:[...document.querySelectorAll('body > div button, #root button')].filter(b=>!b.closest('main')&&!b.closest('header')&&!b.closest('footer')).map(b=>(b.getAttribute('aria-label')||b.textContent).trim().slice(0,40))}))()`);
    }
  } catch (e) { res.error = String(e.stack || e); }
  L.write('anchors-b1.json', res); await c.close(); console.log(res.error ? 'ERROR ' + res.error : 'ok');
})();
