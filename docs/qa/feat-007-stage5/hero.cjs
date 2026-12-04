// FEAT-007 Stage 5 (T-12): re-measure design.md section 3 on the BUILT `/` and compare with the FEAT-006 reference preview.
// Modes: inter (motion allowed), blocked (*.woff2 blocked -> fallback), reduced (prefers-reduced-motion: reduce, Inter).
// Usage: node hero.cjs <cdpPort> <mode>
const fs = require('fs');
const L = require('./lib.cjs');
const PORT = +process.argv[2]; const MODE = process.argv[3] || 'inter';
const FEATURES = MODE === 'reduced' ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : [];
const HERO = (isNew) => `(()=>{
 const st=e=>getComputedStyle(e); const R=e=>{const r=e.getBoundingClientRect();return {x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),b:+r.bottom.toFixed(1)}};
 const lines=e=>{const rg=document.createRange();rg.selectNodeContents(e);return [...new Set([...rg.getClientRects()].filter(r=>r.width>1).map(r=>Math.round(r.top)))].length};
 const h1s=document.querySelectorAll('main h1'); const h1=h1s[0];
 const disp=${isNew} ? h1.querySelector('.hero-title__display') : h1;
 const out={h1Count:h1s.length,h1:R(h1),h1Text:h1.textContent,overflow:document.documentElement.scrollWidth-innerWidth,
  display:{fs:st(disp).fontSize,fw:st(disp).fontWeight,lh:st(disp).lineHeight,ls:st(disp).letterSpacing,color:st(disp).color,ff:st(disp).fontFamily.slice(0,40),lines:lines(disp),box:R(disp)}};
 if(${isNew}){const i=h1.querySelector('.hero-title__intent'),hw=h1.querySelector('.hero-title__hw'),sw=h1.querySelector('.hero-title__sw');
  out.intent={fs:st(i).fontSize,fw:st(i).fontWeight,lh:st(i).lineHeight,ls:st(i).letterSpacing,mb:st(i).marginBottom,display:st(i).display,box:R(i),lines:lines(i)};
  out.hw={color:st(hw).color,fw:st(hw).fontWeight,lines:lines(hw),box:R(hw)}; out.sw={color:st(sw).color,fw:st(sw).fontWeight,lines:lines(sw),box:R(sw)};
  out.gapIntentToDisplay=+(disp.getBoundingClientRect().top-i.getBoundingClientRect().bottom).toFixed(1);}
 out.actions=[...document.querySelectorAll('.actions .action')].map(a=>{const r=a.getBoundingClientRect();const top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
  const corners=[[r.x+r.width*.12,r.y+r.height/2],[r.right-r.width*.12,r.y+r.height/2],[r.x+r.width/2,r.y+3],[r.x+r.width/2,r.bottom-3]].map(([x,y])=>{const e=document.elementFromPoint(x,y);return !!e&&(e===a||a.contains(e))});
  const hits=corners.map((ok,k)=>ok?null:(document.elementFromPoint(...[[r.x+r.width*.12,r.y+r.height/2],[r.right-r.width*.12,r.y+r.height/2],[r.x+r.width/2,r.y+3],[r.x+r.width/2,r.bottom-3]][k])||{}).className).filter(Boolean).map(String);
  const fixed=[...document.querySelectorAll('body *')].filter(e=>{const p=getComputedStyle(e).position;return (p==='fixed'||p==='sticky')&&e.getClientRects().length}).map(e=>({c:String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).slice(0,50),r:e.getBoundingClientRect()})).filter(f=>f.r.width>0&&!(f.r.right<=r.left||f.r.left>=r.right||f.r.bottom<=r.top||f.r.top>=r.bottom)).map(f=>f.c);
  return {coveredBy:hits,overlapFixed:fixed,text:a.textContent.trim(),box:R(a),inViewport:r.top>=0&&r.bottom<=innerHeight,unobscured:corners.every(Boolean)&&(top===a||a.contains(top))}});
 const p=document.querySelector('.intro > p'); out.introP={box:R(p),fs:st(p).fontSize}; out.actionsTopMinusH1Bottom=+(document.querySelector('.actions').getBoundingClientRect().top-h1.getBoundingClientRect().bottom).toFixed(1);
 const dp=document.querySelector('.division-panel'); out.divisionPanel=R(dp);
 return out;})()`;
(async () => {
  const s = await L.launch(PORT); const res = { mode: MODE, new: `${L.NEW}/`, ref: `${L.REF}/homepage-preview`, widths: {} };
  try {
    if (MODE === 'blocked') await s.send('Network.setBlockedURLs', { urls: ['*InterVariable*', '*.woff2'] });
    for (const [w, h] of L.WIDTHS) {
      const row = {};
      await L.open(s, w, h, `${L.NEW}/`, { features: FEATURES });
      row.new = await s.ev(HERO(true));
      row.new.fontsLoaded = await s.ev(`[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.status)`);
      row.new.platformDisplay = await L.platformFonts(s, '.hero-title__display');
      row.new.platformHw = await L.platformFonts(s, '.hero-title__hw');
      row.new.platformSw = await L.platformFonts(s, '.hero-title__sw');
      await L.shot(s, `hero-${w}x${h}-${MODE}.png`);
      await L.open(s, w, h, `${L.REF}/homepage-preview`, { features: FEATURES });
      row.ref = await s.ev(HERO(false));
      row.ref.platformDisplay = await L.platformFonts(s, '#preview-hero-title');
      const n = row.new, r = row.ref;
      row.compare = {
        displayFs: [r.display.fs, n.display.fs], displayLines: [r.display.lines, n.display.lines], displayH: [r.display.box.h, n.display.box.h],
        displayW: [r.display.box.w, n.display.box.w], displayLs: [r.display.ls, n.display.ls], displayColor: [r.display.color, n.display.color],
        h1Growth: +(n.h1.h - r.h1.h).toFixed(1), action2Bottom: [r.actions[1].box.b, n.actions[1].box.b],
        actionsGapBelowH1: [r.actionsTopMinusH1Bottom, n.actionsTopMinusH1Bottom], actionSizes: [r.actions.map(a => [a.box.w, a.box.h]), n.actions.map(a => [a.box.w, a.box.h])],
      };
      res.widths[w] = row;
      console.log(w, JSON.stringify(row.compare), 'intent', JSON.stringify(n.intent), 'hw', n.hw.color, 'sw', n.sw.color, 'fonts', n.platformDisplay, n.platformHw, 'actions', JSON.stringify(n.actions.map(a => [a.box.b, a.inViewport, a.unobscured, a.coveredBy, a.overlapFixed])), 'overflow', n.overflow);
    }
  } finally { await s.close(); }
  fs.writeFileSync(`${L.OUT}/hero-${MODE}.json`, JSON.stringify(res, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
