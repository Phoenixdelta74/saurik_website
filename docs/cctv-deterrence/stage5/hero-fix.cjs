// FEAT-008 Stage 5 (T-12): trial of the proposed DES-01 hero fix, injected into the built page (no code changed).
// Usage: node hero-fix.cjs <cdpPort>
const L = require('./lib.cjs');
const FIX = `@media (min-width:1024px){.hw-page .hw-hero .hw-wrap{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);column-gap:64px;align-items:end}
.hw-page .hw-hero .hw-wrap>:not(.hw-jump){grid-column:1}.hw-page .hw-jump{grid-column:2;grid-row:1 / span 5;align-self:end;margin-top:0}
.hw-page .hw-jump::before{content:"On this page";display:block;margin-bottom:10px;color:var(--muted);font-size:13px;font-weight:600;line-height:1.3}}`;
(async () => {
  const s = await L.launch(+process.argv[2]);
  try {
    for (const [w, h] of [[1024, 768], [1440, 900]]) {
      await L.open(s, w, h, `${L.NEW}/hardware`, { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }], wait: 2000 });
      await s.ev(`(()=>{const st=document.createElement('style');st.textContent=${JSON.stringify(FIX)};document.head.append(st);})()`);
      await L.delay(300);
      const m = await s.ev(`(()=>{const q=s=>document.querySelector(s).getBoundingClientRect();const c=[...document.querySelectorAll('.hw-chip')].map(e=>e.getBoundingClientRect());return {hero:+q('.hw-hero').height.toFixed(1),cctvTop:+q('#cctv').top.toFixed(1),h2Top:+q('#cctv h2').top.toFixed(1),h1W:+q('.hw-hero h1').width.toFixed(1),actionsBottom:+q('.hw-hero-actions').bottom.toFixed(1),chipsBottom:+Math.max(...c.map(r=>r.bottom)).toFixed(1),chipsLeft:+Math.min(...c.map(r=>r.left)).toFixed(1),overflow:document.documentElement.scrollWidth-innerWidth};})()`);
      console.log(w, JSON.stringify(m));
      await L.shot(s, `trial-des01-hero-${w}x${h}.png`);
    }
  } finally { await s.close(); }
})().catch(e => { console.error(e); process.exit(1); });
