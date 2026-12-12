// FEAT-008 Stage 5 fix round 1 (T-12 re-check): DES-01 hero at 1024/1100/1180/1181/1280/1440 and below, the
// "On this page" label, and DES-02 pill alignment at 360/390 (Inter and Segoe UI) on the dry run. No injection.
// Usage: node r1/recheck.cjs <cdpPort>
const fs = require('fs'); const path = require('path');
const L = require('../lib.cjs');
const OUT = __dirname;
const RM = [{ name: 'prefers-reduced-motion', value: 'reduce' }];
const shot = async (s, f, o = {}) => fs.writeFileSync(path.join(OUT, f), Buffer.from((await s.send('Page.captureScreenshot', { format: 'png', ...o })).data, 'base64'));
const HERO = `(()=>{const q=s=>document.querySelector(s);const R=e=>e.getBoundingClientRect();const tr=e=>{const g=document.createRange();g.selectNodeContents(e);return Math.max(...[...g.getClientRects()].map(x=>x.right));};
 const lab=q('.hw-jump__label');const lc=getComputedStyle(lab);const nav=q('.hw-jump');const chips=[...document.querySelectorAll('.hw-chip')].map(R);const acts=[...document.querySelectorAll('.hw-hero-action')].map(R);const wrap=R(q('.hw-hero .hw-wrap'));const h1=q('.hw-hero h1');
 return {wrapDisplay:getComputedStyle(q('.hw-hero .hw-wrap')).display,cols:getComputedStyle(q('.hw-hero .hw-wrap')).gridTemplateColumns,hero:+R(q('.hw-hero')).height.toFixed(1),
  h1:{fs:getComputedStyle(h1).fontSize,w:+R(h1).width.toFixed(1),lines:(()=>{const g=document.createRange();g.selectNodeContents(h1);return new Set([...g.getClientRects()].map(x=>Math.round(x.top))).size;})()},
  label:{display:lc.display,fs:lc.fontSize,fw:lc.fontWeight,color:lc.color,mb:lc.marginBottom,left:lab.getClientRects().length?+R(lab).left.toFixed(1):null,labelledby:nav.getAttribute('aria-labelledby'),ariaLabel:nav.getAttribute('aria-label')},
  actions:acts.map(a=>[+a.left.toFixed(1),+a.top.toFixed(1),+a.width.toFixed(1),+a.height.toFixed(1)]),actionsBottom:+Math.max(...acts.map(a=>a.bottom)).toFixed(1),
  chips:chips.map(c=>[+c.left.toFixed(1),+c.top.toFixed(1),+c.width.toFixed(1)]),chipsBottom:+Math.max(...chips.map(c=>c.bottom)).toFixed(1),chipRows:new Set(chips.map(c=>Math.round(c.top))).size,
  col1Right:+Math.max(tr(h1),tr(q('.hw-hero__intro')),...acts.map(a=>a.right)).toFixed(1),wrapL:wrap.left,wrapR:wrap.right,
  emptyRight:+(wrap.right-Math.max(tr(h1),tr(q('.hw-hero__intro')),...acts.map(a=>a.right),...chips.map(c=>c.right))).toFixed(1),
  h2Top:+R(q('#cctv h2')).top.toFixed(1),overflow:document.documentElement.scrollWidth-innerWidth,small:[...document.querySelectorAll('.hw-hero a')].filter(a=>R(a).height<44).length};})()`;
const PILL = `(()=>{const t=document.querySelector('.hw-switch--view');const tr=t.getBoundingClientRect();const pb=getComputedStyle(t,'::before');const pl=parseFloat(pb.left),pw=parseFloat(pb.width);
 const o=[...t.querySelectorAll('.hw-switch__option')].map(x=>{const r=x.getBoundingClientRect();const sp=x.querySelector('span').getBoundingClientRect();return {l:+(r.left-tr.left-1).toFixed(1),w:+r.width.toFixed(1),text:+sp.width.toFixed(1),pad:getComputedStyle(x).paddingLeft,ovf:x.scrollWidth-x.clientWidth,textL:+(sp.left-r.left).toFixed(1),textR:+(r.right-sp.right).toFixed(1)};});
 return {cols:getComputedStyle(t).gridTemplateColumns,pill:[pl,+pw.toFixed(1)],pill2:+(pl+pw+4).toFixed(1),o};})()`;
(async () => {
  const s = await L.launch(+process.argv[2]); const res = { hero: {}, pill: {} };
  try {
    for (const [w, h] of [[360, 640], [390, 844], [768, 1024], [1023, 768], [1024, 768], [1100, 800], [1180, 800], [1181, 800], [1280, 800], [1440, 900]]) {
      for (const blocked of [false, true]) {
        await s.send('Network.setBlockedURLs', { urls: blocked ? ['*.woff2'] : [] });
        await L.open(s, w, h, `${L.NEW}/hardware`, { features: RM, wait: 2000 });
        const m = await s.ev(HERO); res.hero[`${w}${blocked ? '-segoe' : ''}`] = m;
        console.log(`[hero ${w}${blocked ? ' segoe' : ''}] ${m.wrapDisplay} cols ${m.cols} | hero ${m.hero} | h1 ${m.h1.fs} w${m.h1.w} ${m.h1.lines}l | label ${JSON.stringify(m.label)} | actions ${JSON.stringify(m.actions)} bottom ${m.actionsBottom} | chips ${JSON.stringify(m.chips)} rows ${m.chipRows} bottom ${m.chipsBottom} | emptyRight ${m.emptyRight} | h2Top ${m.h2Top} of ${h} | overflow ${m.overflow} small ${m.small}`);
        if (!blocked && [1024, 1100, 1180, 1280, 1440, 390].includes(w)) await shot(s, `r1-hero-${w}x${h}.png`);
      }
    }
    await s.send('Network.setBlockedURLs', { urls: [] });
    for (const blocked of [false, true]) {
      await s.send('Network.setBlockedURLs', { urls: blocked ? ['*.woff2'] : [] });
      for (const [w, h] of [[360, 640], [390, 844], [381, 800], [380, 800]]) {
        await L.open(s, w, h, `${L.DRY}/hardware`, { features: RM, wait: 2500 });
        const states = {};
        for (const v of ['with', 'without']) {
          await s.ev(`document.querySelector('input[name=hw-view][value=${v}]').click()`); await L.delay(200);
          states[v] = await s.ev(PILL);
          if (!blocked && (w === 360 || w === 390)) {
            const r = await s.ev(`(()=>{document.documentElement.style.scrollBehavior='auto';const t=document.querySelector('.hw-switch--view');t.scrollIntoView({block:'center'});const r=t.getBoundingClientRect();return [r.left,r.top+scrollY,r.width,r.height];})()`);
            await L.delay(200);
            await shot(s, `r1-pill-${v}-${w}.png`, { clip: { x: r[0] - 6, y: r[1] - 6, width: r[2] + 12, height: r[3] + 12, scale: 3 } });
          }
        }
        res.pill[`${w}${blocked ? '-segoe' : ''}`] = states;
        const p = states.with;
        console.log(`[pill ${w}${blocked ? ' segoe' : ''}] cols ${p.cols} pill ${p.pill} / ${p.pill2} | ${p.o.map(o => `seg ${o.l}+${o.w} pad ${o.pad} text ${o.text} (L${o.textL}/R${o.textR}) ovf ${o.ovf}`).join(' | ')}`);
      }
    }
  } finally { await s.send('Network.setBlockedURLs', { urls: [] }).catch(() => {}); await s.close(); }
  fs.writeFileSync(path.join(OUT, 'recheck.json'), JSON.stringify(res, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
