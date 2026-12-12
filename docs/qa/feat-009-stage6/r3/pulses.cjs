// FEAT-009 retest R2, TC-04 (R2): segment angles, end bundle spread, end node to monitor distance, and pulse visibility over the text column.
const { L, TEXT, decode, mouse, hoverPoint, HIDE_CHROME } = require('../h.cjs');
const fs = require('fs'); const path = require('path');
const GEO = `(()=>{
  const hero=document.querySelector('main h1').closest('section').getBoundingClientRect(); const sv=document.querySelector('svg.hw3d-traces'); if(!sv) return null;
  const paths=[...sv.querySelectorAll('path.hw3d-trace')]; const ctm=sv.getScreenCTM(); const toS=(x,y)=>{const p=new DOMPoint(x,y).matrixTransform(ctm);return [p.x,p.y]};
  const polys=paths.map(p=>{const t=p.getAttribute('d').trim().split(/\\s+/);let i=0,cx=0,cy=0;const pts=[];while(i<t.length){const c=t[i++];if(c==='M'||c==='L'){cx=+t[i++];cy=+t[i++];}else if(c==='H'){cx=+t[i++];}else if(c==='V'){cy=+t[i++];}pts.push(toS(cx,cy));}return pts;});
  const segs=polys.map(p=>p.slice(1).map((q,i)=>Math.round(Math.abs(Math.atan2(q[1]-p[i][1],q[0]-p[i][0])*180/Math.PI)*10)/10));
  const cmds=paths.map(p=>p.getAttribute('d').replace(/[-\\d.]+/g,'').replace(/\\s+/g,''));
  const ends=polys.map(p=>p[p.length-1]); const spread=Math.max(...ends.flatMap(a=>ends.map(b=>Math.hypot(a[0]-b[0],a[1]-b[1]))));
  const nodes=[...sv.querySelectorAll('circle.hw3d-node')]; const big=nodes.find(c=>+c.getAttribute('r')>3)||nodes[nodes.length-1]; const nb=big.getBoundingClientRect(); const node=[nb.left+nb.width/2,nb.top+nb.height/2];
  const obj=document.querySelectorAll('.hw3d-obj')[1]; const rs=[...obj.querySelectorAll('.hw3d-f')].map(e=>e.getBoundingClientRect()).filter(r=>r.width>0);
  const mon={x:Math.min(...rs.map(r=>r.left)),y:Math.min(...rs.map(r=>r.top)),r:Math.max(...rs.map(r=>r.right)),b:Math.max(...rs.map(r=>r.bottom))};
  const dx=Math.max(mon.x-node[0],0,node[0]-mon.r), dy=Math.max(mon.y-node[1],0,node[1]-mon.b);
  const nodeToEnds=Math.max(...ends.map(e=>Math.hypot(e[0]-node[0],e[1]-node[1])));
  return {count:paths.length,startsX:polys.map(p=>Math.round((p[0][0]-hero.left)*10)/10),segs,cmds:[...new Set(cmds)],spread:Math.round(spread*10)/10,node:node.map(Math.round),nodeToMonitor:Math.round(Math.hypot(dx,dy)*10)/10,nodeToEnds:Math.round(nodeToEnds*10)/10,mon:[mon.x,mon.y,mon.r,mon.b].map(Math.round)};
})()`;
const sels = TEXT.split(', ');
const HIDE_TEXT = `(()=>{const st=document.createElement('style');st.id='qa-t';st.textContent=${JSON.stringify(sels.concat(sels.map(x => x + ' *')).join(', ') + '{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;border-color:transparent!important;background:transparent!important;box-shadow:none!important} .hw3d-stage{visibility:hidden!important}')};document.head.appendChild(st)})()`;
const REGION = `(()=>{const h=document.querySelector('main h1').closest('section').getBoundingClientRect();const col=[...document.querySelectorAll('.hw-label, main h1, .hw-hero__intro, .hw-location, .hw-hero-actions')].map(e=>e.getBoundingClientRect());
  const rg=document.createRange();const ink=[];for(const e of document.querySelectorAll('.hw-label, main h1, .hw-hero__intro, .hw-location, .hw-hero-action, .hw-jump__label, .hw-chip')){if(!e.closest('.hw-hero'))continue;rg.selectNodeContents(e);for(const q of rg.getClientRects())if(q.width>0)ink.push([q.left,q.top,q.right,q.bottom]);}
  return {col:[h.left,Math.max(0,h.top),Math.max(...col.map(r=>r.right)),Math.min(innerHeight,h.bottom)],ink}})()`;
function where(a, b, box) { let x0 = 1e9, y0 = 1e9, y1 = -1; const [bx0, by0, bx1, by1] = box; for (let y = Math.max(0, Math.floor(by0)); y < Math.min(a.height, Math.ceil(by1)); y++) for (let x = Math.max(0, Math.floor(bx0)); x < Math.min(a.width, Math.ceil(bx1)); x++) { const i = (y * a.width + x) * 4; if (Math.max(Math.abs(a.data[i] - b.data[i]), Math.abs(a.data[i + 1] - b.data[i + 1]), Math.abs(a.data[i + 2] - b.data[i + 2])) > 8) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } } return x0 < 1e9 ? [x0, y0, y1] : null; }
function maxIn(a, b, boxes) { let m = 0; for (const [x0, y0, x1, y1] of boxes) for (let y = Math.max(0, Math.floor(y0)); y < Math.min(a.height, Math.ceil(y1)); y++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(a.width, Math.ceil(x1)); x++) { const i = (y * a.width + x) * 4; for (let k = 0; k < 3; k++) m = Math.max(m, Math.abs(a.data[i + k] - b.data[i + k])); } return m; }
(async () => {
  const s = await L.launch(); const out = { browser: s.browser, geo: {}, pulses: {} };
  try {
    for (const [w, h] of [...L.WIDTHS, [1023, 768], [820, 1180], [900, 700], [960, 700]]) {
      await L.reset(s); await mouse(s, 2, 2); await L.go(s, L.NEW + '/hardware/', { w, h, mobile: w < 1024 }); await L.delay(6000);
      out.geo[w] = await s.ev(GEO); console.log('geo', w, JSON.stringify(out.geo[w]));
    }
    // pulse visibility over the text column: hover idle at 1024/1440
    for (const [w, h] of [[1440, 900], [1024, 768]]) {
      await L.reset(s); await mouse(s, 2, 2); await L.go(s, L.NEW + '/hardware/', { w, h }); await L.delay(6000);
      await s.ev(HIDE_CHROME); await s.ev(HIDE_TEXT); await L.delay(400);
      const reg = await s.ev(REGION);
      const [x, y] = await hoverPoint(s); await mouse(s, x, y); await L.delay(300);
      const frames = []; let maxCol = 0, maxInk = 0, maxOutside = 0;
      for (let k = 0; k < 10; k++) {
        await L.delay(500);
        const a = decode((await s.send('Page.captureScreenshot', { format: 'png' })).data);
        await s.ev(`document.querySelector('svg.hw3d-pulses').style.setProperty('visibility','hidden','important')`);
        const b = decode((await s.send('Page.captureScreenshot', { format: 'png' })).data);
        await s.ev(`document.querySelector('svg.hw3d-pulses').style.removeProperty('visibility')`);
        const mc = maxIn(a, b, [reg.col]); const mi = maxIn(a, b, reg.ink); const mo = maxIn(a, b, [[reg.col[2], reg.col[1], w, reg.col[3]]]);
        frames.push({ t: (k + 1) * 0.5, col: mc, ink: mi, outside: mo, visInCol: where(a, b, reg.col) }); maxCol = Math.max(maxCol, mc); maxInk = Math.max(maxInk, mi); maxOutside = Math.max(maxOutside, mo);
        if (k === 4 && w === 1440) fs.writeFileSync(path.join(__dirname, 'pulses-1440-hover-r3.png'), Buffer.from((await s.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 81, width: 1440, height: 641, scale: 1 } })).data, 'base64'));
      }
      out.pulses[w] = { region: reg.col.map(Math.round), inkBoxes: reg.ink.length, maxCol, maxInk, maxOutside, frames };
      console.log('pulses', w, JSON.stringify({ region: out.pulses[w].region, maxCol, maxInk, maxOutside, vis: frames.map(f => f.visInCol && f.visInCol.join(':')).filter(Boolean).slice(0, 10), ink: reg.ink.map(q => q.map(Math.round).join(',')).slice(0, 12) }));
    }
    // 390: entrance pulses vs text-group ink boxes
    {
      await L.reset(s); await mouse(s, 2, 2); await L.go(s, L.NEW + '/hardware/', { w: 390, h: 844, mobile: true });
      await s.ev(HIDE_CHROME); await s.ev(HIDE_TEXT);
      const reg = await s.ev(REGION); let maxInk = 0, maxCol = 0; const frames = [];
      const t0 = Date.now();
      while (Date.now() - t0 < 4200) {
        const a = decode((await s.send('Page.captureScreenshot', { format: 'png' })).data);
        await s.ev(`document.querySelector('svg.hw3d-pulses').style.setProperty('visibility','hidden','important')`);
        const b = decode((await s.send('Page.captureScreenshot', { format: 'png' })).data);
        await s.ev(`document.querySelector('svg.hw3d-pulses').style.removeProperty('visibility')`);
        const mi = maxIn(a, b, reg.ink); const mc = maxIn(a, b, [reg.col]); frames.push({ ms: Date.now() - t0, ink: mi, col: mc, visInCol: where(a, b, reg.col) }); maxInk = Math.max(maxInk, mi); maxCol = Math.max(maxCol, mc);
        await L.delay(150);
      }
      out.pulses[390] = { maxInk, maxCol, frames: frames.length, list: frames };
      console.log('pulses 390 entrance', JSON.stringify({ maxInk, maxCol, frames: frames.length, region: reg.col.map(Math.round), vis: frames.map(f => f.ms + '@' + (f.visInCol && f.visInCol.join(':'))) }));
    }
  } catch (e) { out.error = String(e.stack || e); console.error(e); }
  finally { out.left = await s.close(); fs.writeFileSync(path.join(__dirname, 'pulses.json'), JSON.stringify(out, null, 2)); console.log('left', out.left); }
})();
