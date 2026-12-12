// TC-35 compact menu by keyboard, B0 vs B1 at 360 and 1024: focus the toggle, Enter opens, Esc closes and returns focus,
// re-open, Tab to the Hardware link, Enter navigates.
const L = require('./lib.cjs');
(async () => {
  const c = await L.open(); const res = {};
  for (const [tag, o] of [['B0', L.B0], ['B1', L.B1]]) for (const [w, h] of [[360, 800], [1024, 900]]) {
    await L.fresh(c, { w, h, origin: o }); await L.nav(c, o + '/', 1500);
    const st = () => c.ev(`(()=>{const b=document.querySelector('[aria-label="Open navigation menu"]');const n=document.querySelector('#mobile-navigation');const a=document.activeElement;return {toggleVisible:!!(b&&b.getBoundingClientRect().width),expanded:b&&b.getAttribute('aria-expanded'),panelVisible:!!(n&&n.getBoundingClientRect().width&&getComputedStyle(n).visibility!=='hidden'),active:(a.getAttribute('aria-label')||a.getAttribute('href')||a.tagName)}})()`);
    await c.ev(`document.querySelector('[aria-label="Open navigation menu"]').focus()`);
    const s0 = await st(); await L.key(c, 'Enter'); await L.sleep(500); const s1 = await st();
    await L.key(c, 'Escape'); await L.sleep(500); const s2 = await st();
    await L.key(c, 'Enter'); await L.sleep(500);
    let tabs = null; for (let i = 0; i < 40; i++) { await L.key(c, 'Tab'); await L.sleep(40); if (await c.ev(`document.activeElement.getAttribute('href')==='/hardware'&&!!document.activeElement.closest('#mobile-navigation')`)) { tabs = i + 1; break; } }
    await L.key(c, 'Enter'); await L.sleep(1500);
    res[`${tag} ${w}`] = { beforeEnter: s0, afterEnter: s1, afterEsc: s2, tabsToHardware: tabs, landed: await c.ev('location.pathname'), afterNav: await st() };
  }
  L.write('r2/menu-probe.json', res); await c.close(); console.log(JSON.stringify(res, null, 0));
})();
