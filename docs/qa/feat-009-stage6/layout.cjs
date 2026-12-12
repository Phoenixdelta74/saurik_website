// TC-01, TC-02 (placement/overlap), TC-03 (no layout shift), TC-04 (line geometry), TC-05 (fade left->scene).
const { L, TEXT, decode, px } = require('./h.cjs');
const MEASURE = `(()=>{
  const hero=document.querySelector('main h1').closest('section'); const R=e=>{const r=e.getBoundingClientRect();return {x:r.left,y:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}};
  const faces=[...document.querySelectorAll('.hw3d-f')].map(e=>e.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0);
  const vis=faces.length?{x:Math.min(...faces.map(r=>r.left)),y:Math.min(...faces.map(r=>r.top)),r:Math.max(...faces.map(r=>r.right)),b:Math.max(...faces.map(r=>r.bottom))}:null;
  const stage=document.querySelector('.hw3d-stage'); const text=[...document.querySelectorAll('${TEXT}')].map(e=>({k:e.className||e.tagName,...R(e)}));
  const inter=(a,b)=>a.x<b.r-0.5&&b.x<a.r-0.5&&a.y<b.b-0.5&&b.y<a.b-0.5;
  const textCol=[...document.querySelectorAll('.hw-label, main h1, .hw-hero__intro, .hw-location, .hw-hero-actions')].map(R);
  const actions=[...document.querySelectorAll('.hw-hero-action')].map(R); const jump=R(document.querySelector('.hw-jump')); const wrap=R(document.querySelector('.hw-hero .hw-wrap'));
  const cs=getComputedStyle(document.querySelector('.hw-hero .hw-wrap'));
  // elementFromPoint at control centres and 5 H1 points
  const pts=[]; for(const e of document.querySelectorAll('.hw-hero-action, .hw-chip')){const r=e.getBoundingClientRect();pts.push([e,r.left+r.width/2,r.top+r.height/2]);}
  const h1=document.querySelector('main h1');const hr=h1.getClientRects(); // per line boxes? use text range rects
  const rg=document.createRange(); rg.selectNodeContents(h1); const lines=[...rg.getClientRects()];
  for(let i=0;i<5;i++){const l=lines[i%lines.length];pts.push([h1,l.left+l.width*(0.2+0.15*i),l.top+l.height/2]);}
  const efp=pts.map(([e,x,y])=>{if(y<0||y>innerHeight)return {skip:true};const hit=document.elementFromPoint(x,y);return {ok:!!hit&&(hit===e||e.contains(hit)),hit:hit&&(hit.className&&hit.className.baseVal!==undefined?hit.tagName+'.'+hit.className.baseVal:hit.tagName+'.'+hit.className),deco:!!(hit&&hit.closest('[aria-hidden=true]')&&!e.contains(hit))};});
  return {w:innerWidth,sw:document.documentElement.scrollWidth,hero:R(hero),stage:stage?R(stage):null,vis,text,textColRight:Math.max(...textCol.map(t=>t.r)),actionsBottom:Math.max(...actions.map(a=>a.b)),jump,wrap,padL:parseFloat(cs.paddingLeft),padR:parseFloat(cs.paddingRight),
    visHitsText:vis?text.filter(t=>inter(vis,t)).map(t=>t.k):null, stageHitsText:stage?text.filter(t=>inter(R(stage),t)).map(t=>t.k):null, efp};
})()`;
const LINES = `(()=>{
  const hero=document.querySelector('main h1').closest('section').getBoundingClientRect(); const sv=document.querySelector('.hw3d-backdrop svg'); if(!sv) return null;
  const paths=[...sv.querySelectorAll('path')].filter(p=>getComputedStyle(p).display!=='none'&&getComputedStyle(p.parentNode).display!=='none');
  const geo=[...new Set(paths.map(p=>p.getAttribute('d')))];
  const ctm=sv.getScreenCTM(); const toS=(x,y)=>{const p=new DOMPoint(x,y).matrixTransform(ctm);return [p.x,p.y]};
  const polys=geo.map(d=>{const t=d.trim().split(/\\s+/);let i=0,cx=0,cy=0;const pts=[];while(i<t.length){const c=t[i++];if(c==='M'||c==='L'){cx=+t[i++];cy=+t[i++];}else if(c==='H'){cx=+t[i++];}else if(c==='V'){cy=+t[i++];}pts.push(toS(cx,cy));}return pts;});
  const segs=polys.map(p=>p.slice(1).map((q,i)=>{const dx=q[0]-p[i][0],dy=q[1]-p[i][1];return Math.round(Math.abs(Math.atan2(dy,dx)*180/Math.PI)*10)/10}));
  // monitor = 2nd .hw3d-obj; base = its first box; screen = 3rd box
  const obj=document.querySelectorAll('.hw3d-obj')[1]; const U=els=>{const rs=[...els].map(e=>e.getBoundingClientRect()).filter(r=>r.width>0);return {x:Math.min(...rs.map(r=>r.left)),y:Math.min(...rs.map(r=>r.top)),r:Math.max(...rs.map(r=>r.right)),b:Math.max(...rs.map(r=>r.bottom))}};
  const boxes=obj.querySelectorAll(':scope > .hw3d-rise > .hw3d-box');
  const mon=U(obj.querySelectorAll('.hw3d-f')), base=U(boxes[0].querySelectorAll('.hw3d-f')), screen=U(boxes[2].querySelectorAll('.hw3d-f'));
  const ends=polys.map(p=>p[p.length-1]); const starts=polys.map(p=>p[0]);
  const spread=Math.max(...ends.flatMap(a=>ends.map(b=>Math.hypot(a[0]-b[0],a[1]-b[1]))));
  const opac=[...sv.querySelectorAll('.hw3d-trace')].map(p=>{const c=getComputedStyle(p);return {stroke:c.stroke,op:c.opacity,sop:c.strokeOpacity,w:c.strokeWidth}});
  const strokeRef=[...sv.querySelectorAll('.hw3d-trace')].map(p=>p.getAttribute('stroke')||getComputedStyle(p).stroke);
  return {count:geo.length,pathEls:paths.length,heroLeft:hero.left,starts,ends,spread,segs,mon,base,screen,opac,polys,vb:sv.getAttribute('viewBox'),svgBox:(()=>{const r=sv.getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()};
})()`;
(async () => {
  const s = await L.launch(); const out = { browser: s.browser, runs: [] };
  try {
    for (const [w, h] of [...L.WIDTHS, [1023, 768]]) {
      await L.reset(s); await s.addInit(L.INSTR);
      await s.addInit(`window.__ls=[];new PerformanceObserver(l=>{for(const e of l.getEntries())__ls.push({v:e.value,t:Math.round(e.startTime),src:(e.sources||[]).map(x=>x.node?(x.node.className||x.node.nodeName)+'':'?').join('|'),hero:(e.sources||[]).some(x=>x.node&&x.node.closest&&x.node.closest('.hw-hero'))})}).observe({type:'layout-shift',buffered:true});`);
      await s.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: h - 2 });
      await L.go(s, L.NEW + '/hardware/', { w, h, mobile: w < 1024 });
      const tLoad = await s.ev('JSON.stringify([...document.querySelectorAll(`' + TEXT + '`)].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top+scrollY),Math.round(r.width),Math.round(r.height)]}))');
      await L.delay(6000);
      const m = await s.ev(MEASURE); const lines = await s.ev(LINES);
      const t6 = await s.ev('JSON.stringify([...document.querySelectorAll(`' + TEXT + '`)].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top+scrollY),Math.round(r.width),Math.round(r.height)]}))');
      const ls = await s.ev('__ls');
      const full = await s.ev(`(()=>{const r=document.querySelector('main h1').closest('section').getBoundingClientRect();return {x:0,y:r.top+scrollY,width:innerWidth,height:r.height,scale:1}})()`);
      await s.send('Emulation.setDeviceMetricsOverride', { width: w, height: Math.max(h, Math.ceil(full.y + full.height) + 10), deviceScaleFactor: 1, mobile: w < 1024 }); await L.delay(400);
      if ([360, 1024, 1440].includes(w)) await L.shot(s, `hero-${w}.png`, { clip: full });
      // TC-05: hide text group, sample line pixels at 10% and 90%
      let fade = null;
      if ([390, 1440].includes(w) && lines) {
        await s.ev(`(()=>{const st=document.createElement('style');st.id='qa-hide';st.textContent=\`${TEXT}, .hw3d-stage{visibility:hidden!important}\`;document.head.appendChild(st)})()`); await L.delay(200);
        const l2 = await s.ev(LINES);
        const png = decode((await s.send('Page.captureScreenshot', { format: 'png' })).data);
        fade = l2.polys.map(p => {
          const segL = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])); const tot = segL.reduce((a, b) => a + b, 0);
          const at = f => { let d = f * tot; for (let i = 0; i < segL.length; i++) { if (d <= segL[i]) { const t = d / segL[i]; const a = p[i], b = p[i + 1]; const dx = (b[0] - a[0]) / segL[i], dy = (b[1] - a[1]) / segL[i]; return { x: a[0] + dx * d, y: a[1] + dy * d, nx: -dy, ny: dx }; } d -= segL[i]; } };
          const c = f => { const q = at(f); let best = 1; for (let k = -2; k <= 2; k += 0.5) { const fg = px(png, q.x + q.nx * k, q.y + q.ny * k); const bg = px(png, q.x + q.nx * 9, q.y + q.ny * 9); best = Math.max(best, L.ratio(fg, bg)); } return Math.round(best * 1000) / 1000; };
          return { c10: c(0.1), c90: c(0.9), ok: c(0.1) < c(0.9) };
        });
        await s.ev(`document.getElementById('qa-hide').remove()`);
      }
      out.runs.push({ w, h, m, lines: lines && { count: lines.count, pathEls: lines.pathEls, heroLeft: lines.heroLeft, starts: lines.starts, ends: lines.ends, spread: lines.spread, segs: lines.segs, mon: lines.mon, base: lines.base, screen: lines.screen, opac: lines.opac, vb: lines.vb, svgBox: lines.svgBox }, tLoad, t6, ls, fade });
      console.log(w, 'done');
    }
    // TC-03 JS-off reference at 390 and 1440
    out.nojs = {};
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      await L.reset(s); await s.send('Emulation.setScriptExecutionDisabled', { value: true });
      await L.go(s, L.NEW + '/hardware/', { w, h, mobile: w < 1024 }); await L.delay(800);
      out.nojs[w] = await s.ev('JSON.stringify([...document.querySelectorAll(`' + TEXT + '`)].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top+scrollY),Math.round(r.width),Math.round(r.height)]}))').catch(e => 'ERR ' + e.message);
      await s.send('Emulation.setScriptExecutionDisabled', { value: false });
    }
  } finally { out.left = await s.close(); L.save('layout.json', out); console.log('left', out.left); }
})();
