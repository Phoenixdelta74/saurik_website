// FEAT-008 Stage 5 (T-12): computed type, colour and geometry of the built /hardware (release) vs mockup.html?img=missing
// (the approved launch layout). Reduced motion so the scroll-in rise never offsets a measurement. Also writes the
// first-viewport, CCTV and full-page screenshots of the build per width.
// Usage: node layout.cjs <cdpPort> [blocked]   ("blocked" blocks the Inter woff2 on both pages)
const fs = require('fs');
const L = require('./lib.cjs');
const PORT = +process.argv[2]; const BLOCKED = process.argv[3] === 'blocked';

const ITEMS = {
  heroLabel: ['.hw-hero .hw-label', '.hw-hero .hw-label'],
  h1: ['.hw-hero h1', '.hw-hero h1'],
  heroIntro: ['.hw-hero__intro', '.hw-hero__intro'],
  location: ['.hw-location', '.hw-location'],
  heroAction: ['.hw-hero-action', '.hw-action--hero'],
  heroActionQuiet: ['.hw-hero-action.hw-hardware--quiet', '.hw-action--quiet'],
  chipOrIndex: ['.hw-chip', '.hw-index a'],
  heroSection: ['.hw-hero', '.hw-hero'],
  cctvSection: ['#cctv', '#cctv'],
  cctvLabel: ['#cctv .hw-label', '#cctv .hw-label'],
  cctvH2: ['#cctv h2', '#cctv h2'],
  story: ['.hw-story', '.hw-story'],
  invitation: ['.hw-cctv__head .hw-intro', '.hw-cctv__head .hw-intro'],
  premisesTrack: ['.hw-switch--premises', '.hw-switch'],
  premisesSeg: ['.hw-switch--premises .hw-switch__option', '.hw-switch button'],
  cctvAction: ['.hw-cctv__actions .hw-action', '.hw-cctv__actions .hw-action'],
  guide: ['.hw-cctv__actions .hw-text-link', '.hw-cctv__actions .hw-text-link'],
  note: ['.hw-note', '.hw-note'],
  plan: ['.hw-plan', '.hw-plan'],
  planTag: ['.hw-plan .hw-tag', '.hw-plan .hw-tag'],
  planLead: ['.hw-plan__lead', '.hw-plan__lead'],
  featureH3: ['.hw-feature h3', '.hw-feature h3'],
  featureP: ['.hw-feature p', '.hw-feature p'],
  computers: ['#computers', '#computers'],
  compH2: ['#computers h2', '#computers h2'],
  compIntro: ['#computers .hw-intro', '#computers .hw-intro'],
  compBody: ['#computers .hw-body', '#computers .hw-body'],
  compSub: ['#computers .hw-sub', '#computers .hw-sub'],
  compCheck: ['#computers .hw-checks li', '#computers .hw-checks li'],
  compAction: ['#computers .hw-action', '#computers .hw-action'],
  compPanel: ['#computers .hw-panel', '#computers .hw-panel'],
  compPanelLabel: ['#computers .hw-panel__label', '#computers .hw-panel h3'],
  servers: ['#servers', '#servers'],
  callout: ['.hw-callout', '.hw-callout'],
  process: ['section:has(.hw-steps)', 'section:has(.hw-steps)'],
  processH2: ['section:has(.hw-steps) h2', 'section:has(.hw-steps) h2'],
  step: ['.hw-step', '.hw-step'],
  stepH3: ['.hw-step h3', '.hw-step h3'],
  stepNum: ['.hw-step__num', '.hw-step__num'],
  amc: ['.hw-amc', '.hw-amc'],
  amcTitle: ['.hw-amc a', '.hw-amc a'],
  faqSection: ['section:has(.hw-faq__grid)', 'section:has(.hw-faq__grid)'],
  faqQ: ['.hw-faq__q', '.hw-faq__q'],
  faqA: ['.hw-faq__a', '.hw-faq__a'],
  dark: ['.hw-section--dark', '.hw-dark'],
  darkLabel: ['.hw-section--dark .hw-label', '.hw-dark .hw-label'],
  darkH2: ['.hw-section--dark h2', '.hw-dark h2'],
  darkIntro: ['.hw-section--dark .hw-intro', '.hw-dark .hw-intro'],
  cta: ['.hw-cta', '.hw-cta'],
  footer: ['body footer', '.shell-footer'],
};
const PROPS = ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'color', 'backgroundColor', 'borderTopColor', 'borderTopWidth', 'borderRadius', 'paddingTop', 'paddingLeft', 'boxShadow', 'outlineColor', 'backdropFilter', 'textTransform'];

const probe = idx => `(()=>{const I=${JSON.stringify(ITEMS)};const P=${JSON.stringify(PROPS)};const o={};
 const vis=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
 for(const [k,s] of Object.entries(I)){const all=[...document.querySelectorAll(s[${idx}])].filter(vis);const e=all[0];if(!e){o[k]=null;continue;}
  const r=e.getBoundingClientRect();const c=getComputedStyle(e);const x={n:all.length,x:+r.left.toFixed(1),y:+(r.top+scrollY).toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),
   lines:(()=>{const rg=document.createRange();rg.selectNodeContents(e);const ys=new Set([...rg.getClientRects()].map(q=>Math.round(q.top)));return ys.size;})(),
   all:all.slice(0,4).map(a=>{const q=a.getBoundingClientRect();return [+q.left.toFixed(1),+(q.top+scrollY).toFixed(1),+q.width.toFixed(1),+q.height.toFixed(1)];})};
  P.forEach(p=>x[p]=c[p]);o[k]=x;}
 const wrap=document.querySelector('.hw-hero .hw-wrap, .hw-hero .wrap');o.wrapLeft=wrap?+wrap.getBoundingClientRect().left.toFixed(1):null;o.wrapWidth=wrap?+wrap.getBoundingClientRect().width.toFixed(1):null;
 const hb=document.querySelector('body header .max-w-7xl, body header > div, .shell-header .shell-container');o.headerLeft=hb?+hb.getBoundingClientRect().left.toFixed(1):null;
 o.overflow=document.documentElement.scrollWidth-innerWidth;
 const main=document.querySelector('.hw-page');o.small=[...main.querySelectorAll('a,button,label.hw-switch__option')].filter(vis).map(e=>{const r=e.getBoundingClientRect();return [e.textContent.trim().slice(0,30),+r.width.toFixed(1),+r.height.toFixed(1)];}).filter(a=>a[1]<44||a[2]<44);
 o.outfit=[...main.querySelectorAll('*')].filter(e=>/Outfit/i.test(getComputedStyle(e).fontFamily)).length;
 o.notInter=[...main.querySelectorAll('*')].filter(e=>!/^"?Inter Variable/.test(getComputedStyle(e).fontFamily)).map(e=>e.tagName+'.'+String(e.className.baseVal??e.className)).slice(0,5);
 o.segOverflow=[...main.querySelectorAll('.hw-switch__option, .hw-switch button, .hw-compare button')].filter(vis).map(e=>[e.textContent.trim(),e.scrollWidth-e.clientWidth]).filter(a=>a[1]>0);
 const heroWrap=document.querySelector('.hw-hero .hw-wrap, .hw-hero .wrap');
 if(heroWrap){let maxR=0;heroWrap.querySelectorAll('*').forEach(e=>{if(!vis(e))return;const r=e.getBoundingClientRect();if(e.children.length===0||e.tagName==='A')maxR=Math.max(maxR,r.right);});o.heroContentRight=+maxR.toFixed(1);o.heroWrapRight=+heroWrap.getBoundingClientRect().right.toFixed(1);}
 const dk=document.querySelector('.hw-section--dark, .hw-dark');const ft=document.querySelector('body footer, .shell-footer');
 if(dk&&ft){o.darkToFooter=+(ft.getBoundingClientRect().top-dk.getBoundingClientRect().bottom).toFixed(1);o.betweenBg=getComputedStyle(document.body).backgroundColor;o.footerBg=getComputedStyle(ft).backgroundColor;o.footerMarginTop=getComputedStyle(ft).marginTop;}
 o.docH=document.documentElement.scrollHeight;return o;})()`;

async function load(s, url, w, h) {
  await L.open(s, w, h, url, { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }], wait: 2200 });
  await s.ev(`document.documentElement.style.scrollBehavior='auto'`);
  const H = await s.ev('document.documentElement.scrollHeight');
  for (let y = 0; y < H; y += Math.floor(h * 0.7)) { await s.ev(`scrollTo(0,${y})`); await L.delay(40); }
  await s.ev('scrollTo(0,0)'); await L.delay(400);
}

(async () => {
  const s = await L.launch(PORT); const res = {}; const tag = BLOCKED ? 'blocked' : 'inter';
  try {
    if (BLOCKED) await s.send('Network.setBlockedURLs', { urls: ['*.woff2', '*InterVariable*'] });
    for (const [w, h] of L.WIDTHS) {
      await load(s, `${L.NEW}/hardware`, w, h);
      const built = await s.ev(probe(0));
      built.fonts = {};
      for (const [k, sel] of [['h1', '.hw-hero h1'], ['story', '.hw-story'], ['h2', '#cctv h2'], ['intro', '.hw-hero__intro'], ['chip', '.hw-chip'], ['seg', '.hw-switch__option'], ['faq', '.hw-faq__q'], ['cta', '.hw-cta']]) built.fonts[k] = await L.platformFonts(s, sel);
      if (!BLOCKED) {
        await L.shot(s, `built-${w}x${h}-first-viewport.png`);
        const cy = await s.ev(`(document.querySelector('#cctv').getBoundingClientRect().top+scrollY)`);
        await s.ev(`scrollTo(0,${cy})`); await L.delay(300);
        await L.shot(s, `built-${w}x${h}-cctv.png`);
        await s.ev('scrollTo(0,0)'); await L.delay(200);
        const H = await s.ev('document.documentElement.scrollHeight');
        await L.shot(s, `built-${w}-full.png`, { captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: Math.min(H, 12000), scale: w >= 1024 ? 0.5 : 1 } });
        await s.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
      }
      await load(s, `${L.MOCK}?img=missing${BLOCKED ? '&font=blocked' : ''}`, w, h);
      const mock = await s.ev(probe(1));
      res[w] = { built, mock };
      const d = [];
      for (const k of Object.keys(ITEMS)) {
        const a = built[k], b = mock[k];
        if (!a || !b) { if (a || b) d.push(`${k}: built ${a ? 'present' : 'absent'} / mock ${b ? 'present' : 'absent'}`); continue; }
        const diff = [];
        for (const p of PROPS) if (a[p] !== b[p]) diff.push(`${p} ${b[p]} -> ${a[p]}`);
        for (const p of ['w', 'h', 'lines']) if (Math.abs(a[p] - b[p]) > 1) diff.push(`${p} ${b[p]} -> ${a[p]}`);
        if (diff.length) d.push(`${k}: ${diff.join('; ')}`);
      }
      res[w].diff = d;
      console.log(`== ${w} (${tag}) overflow ${built.overflow} wrapLeft ${built.wrapLeft}/${built.headerLeft} heroRight ${built.heroContentRight}/${built.heroWrapRight} small ${JSON.stringify(built.small)} segOverflow ${JSON.stringify(built.segOverflow)} notInter ${JSON.stringify(built.notInter)} darkToFooter ${built.darkToFooter} (mock ${mock.darkToFooter})`);
      console.log('   h1', built.h1.fontSize, built.h1.lines, 'lines; story', built.story.fontSize, built.story.lines, '; cctvH2', built.cctvH2.fontSize, built.cctvH2.lines, '; hero h', built.heroSection.h, 'mock', mock.heroSection.h, '; cctv top', built.cctvSection.y, 'mock', mock.cctvSection.y);
      console.log('   fonts', JSON.stringify(built.fonts));
      d.forEach(x => console.log('   ', x.slice(0, 400)));
    }
  } finally { await s.close(); }
  fs.writeFileSync(`${L.OUT}/layout-${tag}.json`, JSON.stringify(res, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
