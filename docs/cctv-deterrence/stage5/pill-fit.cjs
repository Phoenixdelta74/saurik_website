// FEAT-008 Stage 5 (T-12): comparison pill vs segment alignment on the dry run at 360/390, Inter loaded and blocked,
// before and after the proposed DES-02 fix (equal minmax(0,1fr) columns, 6 px segment padding at <=380 px).
// Usage: node pill-fit.cjs <cdpPort>
const L = require('./lib.cjs');
const FIX = `.hw-page .hw-switch--view{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}@media (max-width:380px){.hw-page .hw-switch--view .hw-switch__option{padding:0 6px}}`;
const M = `(()=>{const t=document.querySelector('.hw-switch--view');const tr=t.getBoundingClientRect();const pb=getComputedStyle(t,'::before');
 const opts=[...t.querySelectorAll('.hw-switch__option')].map(o=>{const r=o.getBoundingClientRect();const sp=o.querySelector('span').getBoundingClientRect();return {l:+(r.left-tr.left).toFixed(1),w:+r.width.toFixed(1),textW:+sp.width.toFixed(1),ovf:o.scrollWidth-o.clientWidth};});
 const pl=parseFloat(pb.left),pw=parseFloat(pb.width);return {track:+tr.width.toFixed(1),pillLeft:pl,pillW:+pw.toFixed(1),pill2Left:+(pl+pw+4).toFixed(1),opts};})()`;
(async () => {
  const s = await L.launch(+process.argv[2]);
  try {
    for (const blocked of [false, true]) {
      await s.send('Network.setBlockedURLs', { urls: blocked ? ['*.woff2'] : [] });
      for (const [w, h] of [[360, 640], [390, 844]]) {
        for (const fix of [false, true]) {
          await L.open(s, w, h, `${L.DRY}/hardware`, { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }], wait: 2500 });
          if (fix) await s.ev(`(()=>{const st=document.createElement('style');st.textContent=${JSON.stringify(FIX)};document.head.append(st);})()`);
          await L.delay(200);
          const m = await s.ev(M);
          console.log(`${blocked ? 'segoe' : 'inter'} ${w} ${fix ? 'FIX ' : 'built'}: track ${m.track} pill w ${m.pillW} at ${m.pillLeft} / ${m.pill2Left}; segments ${m.opts.map(o => `${o.l}+${o.w} (text ${o.textW}, overflow ${o.ovf})`).join(' | ')}`);
        }
      }
    }
  } finally { await s.send('Network.setBlockedURLs', { urls: [] }); await s.close(); }
})().catch(e => { console.error(e); process.exit(1); });
