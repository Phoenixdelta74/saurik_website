// FEAT-007 Stage 5 (T-12): header (P-16 desktop Services menu, P-17 mobile menu, "Navigation" p), footer (P-18) and
// /privacy (P-20) on the built default dist, compared with the T-08 pre-change dist. Screenshots of the open menus,
// the footer service column and the privacy section.
// Usage: node shell.cjs <cdpPort>
const fs = require('fs');
const L = require('./lib.cjs');
const PORT = +process.argv[2];
const MENU = `(()=>{const t=document.getElementById('menu-title');const c=getComputedStyle(t);const rg=document.createRange();rg.selectNodeContents(t);const tw=rg.getBoundingClientRect().width;
 const dlg=document.getElementById('mobile-navigation');const a=[...dlg.querySelectorAll('a')].find(x=>x.getAttribute('href')==='/services/website-development');
 const sub=a?[...a.querySelectorAll('div')].find(d=>d.className.includes('text-[11px]')):null;const sr=sub?sub.getBoundingClientRect():null;
 return {tag:t.tagName,text:t.textContent,ff:c.fontFamily,fs:c.fontSize,lh:c.lineHeight,fw:c.fontWeight,ls:c.letterSpacing,color:c.color,textW:+tw.toFixed(1),boxH:+t.getBoundingClientRect().height.toFixed(1),
  labelledby:dlg.getAttribute('aria-labelledby'),open:dlg.open,
  wd:a?{text:sub.textContent,subLines:Math.round(sr.height/parseFloat(getComputedStyle(sub).lineHeight)),subFs:getComputedStyle(sub).fontSize,subColor:getComputedStyle(sub).color,linkH:+a.getBoundingClientRect().height.toFixed(1),linkW:+a.getBoundingClientRect().width.toFixed(1)}:null}})()`;
const DESK = `(()=>{const a=[...document.querySelectorAll('header a')].find(x=>x.getAttribute('href')==='/services/website-development'&&x.getClientRects().length&&!x.closest('dialog'));if(!a)return null;
 const p=a.querySelector('p, .text-xs');const c=getComputedStyle(p);const r=p.getBoundingClientRect();return {text:p.textContent,fs:c.fontSize,lh:c.lineHeight,color:c.color,lines:Math.round(r.height/parseFloat(c.lineHeight)),itemH:+a.getBoundingClientRect().height.toFixed(1),panel:a.parentElement.getBoundingClientRect().toJSON()}})()`;
const FOOT = `(()=>{const a=[...document.querySelectorAll('footer a')].find(x=>x.getAttribute('href')==='/services/website-development');const c=getComputedStyle(a);const rg=document.createRange();rg.selectNodeContents(a);
 const lines=[...new Set([...rg.getClientRects()].map(r=>Math.round(r.top)))].length;const r=a.getBoundingClientRect();return {text:a.textContent,lines,w:+rg.getBoundingClientRect().width.toFixed(1),h:+r.height.toFixed(1),fs:c.fontSize,color:c.color,ul:a.closest('ul').getBoundingClientRect().toJSON(),y:r.top+scrollY,x:r.left}})()`;
const PRIV = `(()=>{const s=document.getElementById('website-privacy');const kids=[...s.children].map(e=>e.tagName+':'+e.textContent.slice(0,40));const p=s.lastElementChild;const c=getComputedStyle(p);const prev=p.previousElementSibling;
 const sr=s.getBoundingClientRect();const r=p.getBoundingClientRect();return {kids,last:{tag:p.tagName,cls:p.className,fs:c.fontSize,lh:c.lineHeight,color:c.color,ff:c.fontFamily,marginTop:c.marginTop,gapFromLabel:+(r.top-prev.getBoundingClientRect().bottom).toFixed(1),h:+r.height.toFixed(1)},
 sib:{fs:getComputedStyle(s.children[1]).fontSize,color:getComputedStyle(s.children[1]).color,lh:getComputedStyle(s.children[1]).lineHeight},sec:{x:sr.left+scrollX,y:sr.top+scrollY,w:sr.width,h:sr.height}}})()`;
const clipShot = (s, file, r, w) => L.shot(s, file, { captureBeyondViewport: true, clip: { x: Math.max(0, r.x - 8), y: Math.max(0, r.y - 8), width: Math.min(w - Math.max(0, r.x - 8), r.w + 16), height: r.h + 16, scale: 1 } });
(async () => {
  const s = await L.launch(PORT); const res = {};
  try {
    for (const [tag, base] of [['new', L.NEW], ['before', L.BEFORE]]) {
      res[tag] = {};
      for (const [w, h] of L.WIDTHS) {
        const row = {};
        await L.open(s, w, h, `${base}/software`, { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }], wait: 1800 });
        if (w < 1280) {
          await s.ev(`document.querySelector('button[aria-controls="mobile-navigation"]').click()`); await L.delay(500);
          row.menu = await s.ev(MENU);
          if (tag === 'new') await L.shot(s, `menu-${w}.png`);
          const t = await s.ev(`(()=>{const r=document.getElementById('menu-title').getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}})()`);
          await clipShot(s, `menu-title-${tag}-${w}.png`, t, w);
          await s.ev(`document.getElementById('mobile-navigation').close()`); await L.delay(300);
        } else {
          await s.ev(`[...document.querySelectorAll('header button')].find(b=>/Services/.test(b.textContent)).click()`); await L.delay(400);
          row.desktop = await s.ev(DESK);
          if (tag === 'new' || w === 1440) await L.shot(s, `services-menu-${tag}-${w}.png`, { clip: { x: 300, y: 0, width: 900, height: 600, scale: 1 } });
          // menu title p exists but the dialog is closed at >=1280; open it via showModal to measure its type anyway
          await s.ev(`document.getElementById('mobile-navigation').showModal()`); await L.delay(300);
          row.menu = await s.ev(MENU);
          await s.ev(`document.getElementById('mobile-navigation').close()`);
        }
        await s.ev(`document.querySelector('footer').scrollIntoView({block:'start',behavior:'instant'})`); await L.delay(300);
        row.footer = await s.ev(FOOT);
        const ul = row.footer.ul; const sy = await s.ev('scrollY');
        await clipShot(s, `footer-services-${tag}-${w}.png`, { x: ul.x, y: ul.y + sy - 30, w: ul.width, h: ul.height + 30 }, w);
        if (tag === 'new') {
          await L.open(s, w, h, `${base}/privacy`, { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }], wait: 1500 });
          row.privacy = await s.ev(PRIV);
          const sec = row.privacy.sec;
          await clipShot(s, `privacy-section-${w}.png`, { x: sec.x, y: sec.y, w: sec.w, h: sec.h }, w);
        }
        res[tag][w] = row;
        console.log(tag, w, JSON.stringify({ menu: row.menu && { tag: row.menu.tag, ff: row.menu.ff, fs: row.menu.fs, fw: row.menu.fw, ls: row.menu.ls, color: row.menu.color, textW: row.menu.textW, boxH: row.menu.boxH, wd: row.menu.wd }, desktop: row.desktop, footer: { text: row.footer.text, lines: row.footer.lines, w: row.footer.w }, privacy: row.privacy && row.privacy.last }));
      }
    }
  } finally { await s.close(); }
  fs.writeFileSync(`${L.OUT}/shell.json`, JSON.stringify(res, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
