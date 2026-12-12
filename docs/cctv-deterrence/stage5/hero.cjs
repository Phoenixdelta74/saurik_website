// FEAT-008 Stage 5 (T-12): hero geometry (deviation a), shell alignment, the dark band to footer gap on /hardware and /
// (deviation h), and floating launcher overlap at first load (Lesson 005). Release build, reduced motion.
// Usage: node hero.cjs <cdpPort>
const fs = require('fs');
const L = require('./lib.cjs');
const PORT = +process.argv[2];
const HERO = `(()=>{const q=s=>document.querySelector(s);const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {l:+r.left.toFixed(1),r:+r.right.toFixed(1),t:+(r.top+scrollY).toFixed(1),b:+(r.bottom+scrollY).toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1)};};
 const textRight=e=>{const rg=document.createRange();rg.selectNodeContents(e);return Math.max(...[...rg.getClientRects()].map(x=>x.right));};
 const o={vw:innerWidth};const wrap=q('.hw-hero .hw-wrap');o.wrap=R(wrap);o.section=R(q('.hw-hero'));
 o.h1=R(q('.hw-hero h1'));o.h1TextRight=+textRight(q('.hw-hero h1')).toFixed(1);o.introTextRight=+textRight(q('.hw-hero__intro')).toFixed(1);
 o.actions=R(q('.hw-hero-actions'));o.chips=[...document.querySelectorAll('.hw-chip')].map(R);o.location=+textRight(q('.hw-location')).toFixed(1);
 o.maxContentRight=Math.max(o.h1TextRight,o.introTextRight,o.actions.r,...o.chips.map(c=>c.r));
 o.emptyRight=+(o.wrap.r-o.maxContentRight).toFixed(1);o.emptyRightPct=+(100*o.emptyRight/o.wrap.w).toFixed(1);
 const hd=q('body header');const logo=hd&&hd.querySelector('a');o.headerLogoLeft=logo?+logo.getBoundingClientRect().left.toFixed(1):null;o.headerBottom=hd?+hd.getBoundingClientRect().bottom.toFixed(1):null;
 const fc=q('body footer .max-w-7xl');o.footerContainerLeft=fc?+(fc.getBoundingClientRect().left+parseFloat(getComputedStyle(fc).paddingLeft)).toFixed(1):null;
 o.cctvTopInViewport=+q('#cctv').getBoundingClientRect().top.toFixed(1);
 const fixed=[...document.querySelectorAll('body *')].filter(e=>getComputedStyle(e).position==='fixed'&&e.getClientRects().length&&e.getBoundingClientRect().width<500);
 o.fixed=fixed.map(e=>({c:String(e.className.baseVal??e.className).slice(0,50),...R(e)}));
 o.covered=[...document.querySelectorAll('.hw-page a, .hw-page label.hw-switch__option')].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return null;
   const pts=[[r.left+2,r.top+2],[r.right-2,r.top+2],[r.left+2,r.bottom-2],[r.right-2,r.bottom-2],[(r.left+r.right)/2,(r.top+r.bottom)/2]];
   const hit=pts.filter(([x,y])=>x>=0&&y>=0&&x<innerWidth&&y<innerHeight).filter(([x,y])=>{const t=document.elementFromPoint(x,y);return t&&!e.contains(t)&&!t.contains(e);}).length;return hit?[e.textContent.trim().slice(0,34),hit]:null;}).filter(Boolean);
 return o;})()`;
const GAP = `(()=>{const dk=document.querySelector('.hw-section--dark, .homepage-opening .lower-section--dark, [class*="lower-section--dark"]');const ft=document.querySelector('body footer');
 if(!dk||!ft)return {dk:!!dk,ft:!!ft};const g=ft.getBoundingClientRect().top-dk.getBoundingClientRect().bottom;return {gap:+g.toFixed(1),footerMt:getComputedStyle(ft).marginTop,footerClass:ft.className.slice(0,90),bodyBg:getComputedStyle(document.body).backgroundColor,mainBg:getComputedStyle(document.querySelector('main')||document.body).backgroundColor};})()`;
(async () => {
  const s = await L.launch(PORT); const res = {};
  try {
    for (const [w, h] of L.WIDTHS) {
      await L.open(s, w, h, `${L.NEW}/hardware`, { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }], wait: 2200 });
      const hero = await s.ev(HERO);
      await s.ev('scrollTo(0,document.documentElement.scrollHeight)'); await L.delay(500);
      const gapHw = await s.ev(GAP);
      if (w === 1440 || w === 390) {
        const y = await s.ev(`(document.querySelector('.hw-section--dark').getBoundingClientRect().bottom+scrollY-${Math.round(h / 2)})`);
        await s.ev(`scrollTo(0,${y})`); await L.delay(300);
        await L.shot(s, `built-${w}-dark-to-footer.png`);
      }
      await L.open(s, w, h, `${L.NEW}/`, { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }], wait: 2200 });
      await s.ev('scrollTo(0,document.documentElement.scrollHeight)'); await L.delay(500);
      const gapHome = await s.ev(GAP);
      res[w] = { hero, gapHw, gapHome };
      console.log(`== ${w}: wrap ${hero.wrap.l}-${hero.wrap.r} headerLogo ${hero.headerLogoLeft} footerLeft ${hero.footerContainerLeft} | hero h ${hero.section.h}; h1 text right ${hero.h1TextRight}, intro ${hero.introTextRight}, actions r ${hero.actions.r}, chips r ${hero.chips.map(c => c.r).join('/')} (chip h ${hero.chips.map(c => c.h).join('/')}, rows at t ${[...new Set(hero.chips.map(c => c.t))].join('/')}) -> empty right ${hero.emptyRight}px (${hero.emptyRightPct}%) | #cctv top in first viewport ${hero.cctvTopInViewport} of ${h}`);
      console.log(`   fixed ${JSON.stringify(hero.fixed)} covered-at-load ${JSON.stringify(hero.covered)}`);
      console.log(`   dark->footer gap /hardware ${JSON.stringify(gapHw)}  / ${JSON.stringify(gapHome)}`);
    }
  } finally { await s.close(); }
  fs.writeFileSync(`${L.OUT}/hero.json`, JSON.stringify(res, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
