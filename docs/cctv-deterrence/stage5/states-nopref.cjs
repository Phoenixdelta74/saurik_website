// FEAT-008 Stage 5 (T-12): re-run of the no-preference hover/pressed states and the pill/cross-fade motion with
// scroll-behavior forced to auto (the first states.cjs run measured stale coordinates during smooth scrolling).
// Usage: node states-nopref.cjs <cdpPort>
const fs = require('fs');
const L = require('./lib.cjs');
const PORT = +process.argv[2];
const NP = [{ name: 'prefers-reduced-motion', value: 'no-preference' }];
const center = sel => `(()=>{document.documentElement.style.scrollBehavior='auto';const e=[...document.querySelectorAll('${sel}')].find(x=>x.getClientRects().length&&getComputedStyle(x).display!=='none');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];})()`;
const read = sel => `(()=>{const e=[...document.querySelectorAll('${sel}')].find(x=>x.getClientRects().length&&getComputedStyle(x).display!=='none');const c=getComputedStyle(e);const svg=e.querySelector('svg:last-of-type');const ch=e.querySelector('.hw-faq__chev');
 return {bg:c.backgroundColor,color:c.color,border:c.borderTopColor,transform:c.transform,deco:c.textDecorationLine,svg:svg?getComputedStyle(svg).transform:null,chev:ch?getComputedStyle(ch).backgroundColor:null};})()`;
const mouse = (s, type, x, y, buttons = 0) => s.send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', buttons, clickCount: type === 'mouseMoved' ? 0 : 1 });
(async () => {
  const s = await L.launch(PORT); const out = {};
  try {
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      await L.open(s, w, h, `${L.NEW}/hardware`, { features: NP, wait: 2000 });
      const T = { heroAction: '.hw-hero-action', chip: '.hw-chip', premisesHome: '.hw-switch--premises .hw-switch__option:nth-child(2)', cctvAction: '.hw-cctv__actions .hw-action', guide: '.hw-cctv__actions .hw-text-link', amc: '.hw-amc a', faq: '.hw-faq__item:nth-child(2) .hw-faq__q', cta: '.hw-cta' };
      out[w] = {};
      for (const [k, sel] of Object.entries(T)) {
        await mouse(s, 'mouseMoved', 1, 1);
        const [x, y] = await s.ev(center(sel)); await L.delay(400);
        await mouse(s, 'mouseMoved', x, y); await L.delay(400);
        const hover = await s.ev(read(sel));
        await mouse(s, 'mousePressed', x, y, 1); await L.delay(300);
        const pressed = await s.ev(read(sel));
        await mouse(s, 'mouseMoved', 2, 2, 1); await mouse(s, 'mouseReleased', 2, 2); await L.delay(200);
        out[w][k] = { hover, pressed };
        console.log(`[nopref ${w}] ${k}: hover ${hover.bg} ${hover.color} svg ${hover.svg} deco ${hover.deco} chev ${hover.chev} | pressed ${pressed.bg} border ${pressed.border} transform ${pressed.transform}`);
      }
      // pill slide: click "For my home", sample the ::before transform at ~80 ms and at the end
      await L.open(s, w, h, `${L.NEW}/hardware`, { features: NP, wait: 2000 });
      const [x, y] = await s.ev(center('.hw-switch--premises .hw-switch__option:nth-child(2)')); await L.delay(300);
      await mouse(s, 'mouseMoved', x, y); await mouse(s, 'mousePressed', x, y, 1); await mouse(s, 'mouseReleased', x, y);
      const samples = [];
      for (let i = 0; i < 8; i++) { samples.push(await s.ev(`getComputedStyle(document.querySelector('.hw-switch--premises'),'::before').transform`)); await L.delay(45); }
      const after = await s.ev(`({checked:document.querySelector('input[name=hw-premises]:checked').value,action:[...document.querySelectorAll('.hw-cctv__actions .hw-action')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.textContent.trim()+' '+e.getAttribute('href')),plan:[...document.querySelectorAll('.hw-plan')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.querySelector('.hw-tag').textContent)})`);
      out[w].pill = { samples, after };
      console.log(`[nopref ${w}] pill samples ${samples.join(' | ')} -> ${JSON.stringify(after)}`);
    }
  } finally { await s.close(); }
  fs.writeFileSync(`${L.OUT}/states-nopref.json`, JSON.stringify(out, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
