// FEAT-008 Stage 6: V5 sweep of /hardware on a build. TC-01, TC-03 (toggle + history), TC-08 (network, no scene),
// TC-14 (typography + platform fonts), TC-16 (colour walk), TC-19 (hydrated outline), TC-21 (links), TC-26 (overflow, clipping, covered actions).
// usage: node sweep.cjs [origin=B1] [tag=b1]
const L = require('./lib.cjs');
const ORIGIN = process.argv[2] || L.B1; const TAG = process.argv[3] || 'b1';

const VIS = `const vis=(e)=>{if(!e)return false;const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;for(let n=e;n&&n.nodeType===1;n=n.parentElement){const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0)return false;}return true;};`;

const STATE = `(()=>{${VIS}
 const sec=document.querySelector('#cctv');const q=(s)=>sec.querySelector(s);
 const byText=(t)=>[...sec.querySelectorAll('h2,p,span,a,label,legend')].find(e=>e.textContent.trim()===t);
 const actions=[...sec.querySelectorAll('a.hw-action')].filter(vis).map(a=>({text:a.textContent.trim(),href:a.getAttribute('href')}));
 const panels=[...sec.querySelectorAll('.hw-plan')].filter(vis).map(p=>p.querySelector('.hw-tag').textContent.trim()+' | '+p.querySelector('.hw-plan__lead').textContent.trim());
 const checked=(sec.querySelector('input[name=hw-premises]:checked')||{}).value;
 const items={h2:byText('CCTV installation for homes and businesses in Tripura'),story:byText('A visible camera can make someone think twice.'),invite:byText("Tell us which areas you'd like to cover."),biz:byText('For my business'),home:byText('For my home'),guide:byText('Read the CCTV installation guide'),note:byText('Your quotation sets out the equipment and installation work included.'),intercom:byText('Intercom installation can be included in the same enquiry.')};
 const visible={};for(const k in items)visible[k]=vis(items[k]);
 const imgs=[...document.querySelectorAll('main img, main picture, main video, main figure')].map(e=>e.tagName+':'+(e.currentSrc||e.src||'')+':vis='+vis(e));
 const radios=[...document.querySelectorAll('main input[type=radio]')].map(r=>r.name+'='+r.value);
 return {checked,actions,panels,visible,imgs,radios,historyLength:history.length,hydrated:!!document.querySelector('#root')&&!!(document.querySelector('#root')._reactRootContainer||Object.keys(document.querySelector('#root')).some(k=>k.startsWith('__react')))}})()`;

const OUTLINE = `[...document.querySelectorAll('main h1,main h2,main h3,main h4,main h5,main h6')].map(h=>h.tagName.toLowerCase()+': '+h.textContent.trim().replace(/\\s+/g,' '))`;
const SECTIONS = `[...document.querySelectorAll('main section')].map(s=>(s.id||'-')+' '+(s.querySelector('h1,h2')||{}).textContent)`;
const LINKS = `[...document.querySelectorAll('main a[href]')].map(a=>({href:a.getAttribute('href'),text:a.textContent.trim(),target:a.target||null,rel:a.rel||null}))`;

const LAYOUT = `(()=>{${VIS}
 const de=document.documentElement;const res={innerWidth,scrollWidth:de.scrollWidth,bodyScrollWidth:document.body.scrollWidth,overflowRight:[],clipped:[],overlaps:[]};
 const els=[...document.querySelectorAll('main *')].filter(vis);
 for(const e of els){const r=e.getBoundingClientRect();if(r.right>innerWidth+0.5||r.left<-0.5){res.overflowRight.push(e.tagName+'.'+e.className.toString().slice(0,40)+' '+Math.round(r.left)+'..'+Math.round(r.right));}
  const s=getComputedStyle(e);if(e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&(e.scrollWidth>e.clientWidth+1)&&s.overflowX!=='visible'&&!e.matches('.hw-sr-only, .sr-only'))res.clipped.push(e.tagName+'.'+e.className.toString().slice(0,40)+' '+e.textContent.trim().slice(0,40));}
 const texts=els.filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())).map(e=>{const rg=document.createRange();rg.selectNodeContents(e);return {e,rs:[...rg.getClientRects()].filter(r=>r.width>1&&r.height>1)}});
 for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++){const A=texts[i],B=texts[j];if(A.e.contains(B.e)||B.e.contains(A.e))continue;
  for(const a of A.rs)for(const b of B.rs){const ox=Math.min(a.right,b.right)-Math.max(a.left,b.left),oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(ox>2&&oy>2){res.overlaps.push(A.e.textContent.trim().slice(0,30)+' X '+B.e.textContent.trim().slice(0,30));}}}
 res.overlaps=[...new Set(res.overlaps)];return res;})()`;

// Primary actions: centre in viewport, then elementFromPoint at the centre and the four corners (2 px inset).
const COVER = (sel, idx) => `(async()=>{${VIS}
 const list=[...document.querySelectorAll(${JSON.stringify(sel)})].filter(vis);const a=list[${idx}];if(!a)return null;
 a.scrollIntoView({block:'center',behavior:'instant'});await new Promise(r=>setTimeout(r,250));
 const r=a.getBoundingClientRect();const pts=[[r.left+2,r.top+2],[r.right-2,r.top+2],[r.left+2,r.bottom-2],[r.right-2,r.bottom-2],[r.left+r.width/2,r.top+r.height/2]];
 const hits=pts.map(([x,y])=>{const h=document.elementFromPoint(x,y);return h&&(a===h||a.contains(h))?'ok':(h?h.tagName+'.'+h.className.toString().slice(0,50):'none')});
 return {text:a.textContent.trim().slice(0,50),w:Math.round(r.width),h:Math.round(r.height),fullyVisible:r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth,hits}})()`;

const TYPO = `(()=>{const out=[];const pick=(sel,label)=>[...document.querySelectorAll(sel)].forEach(e=>{const s=getComputedStyle(e);const fs=parseFloat(s.fontSize);out.push({label,text:e.textContent.trim().slice(0,40),family:s.fontFamily,weight:s.fontWeight,size:fs,lineHeight:s.lineHeight==='normal'?'normal':+(parseFloat(s.lineHeight)/fs).toFixed(3),letterSpacingEm:s.letterSpacing==='normal'?0:+(parseFloat(s.letterSpacing)/fs).toFixed(4),transform:s.textTransform,color:s.color})});
 pick('main h1','h1');pick('main h2','h2');pick('main h3','h3');pick('main .hw-story','story');pick('main p','p');pick('main label','label');pick('main a','a');pick('main button','button');pick('main .hw-label','section-label');pick('main li','li');return out})()`;

const COLOURS = `(()=>{${VIS}const tally={};const add=(prop,val,e)=>{if(!val||val==='rgba(0, 0, 0, 0)')return;const k=prop+' '+val;(tally[k]=tally[k]||{n:0,ex:[]}).n++;if(tally[k].ex.length<3)tally[k].ex.push(e.tagName.toLowerCase()+'.'+e.className.toString().split(' ')[0]+' "'+e.textContent.trim().slice(0,24)+'"')};
 for(const e of [...document.querySelectorAll('main, main *')].filter(vis)){const s=getComputedStyle(e);const hasText=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(hasText)add('color',s.color,e);add('background-color',s.backgroundColor,e);
  for(const side of ['Top','Right','Bottom','Left'])if(parseFloat(s['border'+side+'Width'])>0&&s['border'+side+'Style']!=='none')add('border-'+side.toLowerCase()+'-color',s['border'+side+'Color'],e);
  if(e.tagName==='svg'||e.closest('svg')){add('svg-color',s.color,e)}
  if(s.outlineStyle!=='none'&&parseFloat(s.outlineWidth)>0)add('outline-color',s.outlineColor,e);}
 return tally})()`;

async function platformFonts(c) {
  const { root } = await c.cmd('DOM.getDocument', { depth: -1 });
  const { nodeIds } = await c.cmd('DOM.querySelectorAll', { nodeId: root.nodeId, selector: 'main h1, main h2, main h3, main p, main a, main button, main label, main span, main li, main legend' });
  const fam = {}; let n = 0; const nonInter = [];
  for (const id of nodeIds) {
    try { const r = await c.cmd('CSS.getPlatformFontsForNode', { nodeId: id }); for (const f of r.fonts) { fam[f.familyName] = (fam[f.familyName] || 0) + f.glyphCount; if (!/Inter/i.test(f.familyName)) nonInter.push({ id, f }); } n++; } catch {}
  }
  return { nodesChecked: n, families: fam, nonInterSamples: nonInter.slice(0, 10) };
}

(async () => {
  const c = await L.open(); const res = { browser: c.browser.version, origin: ORIGIN, widths: {} };
  try {
    for (const [w, h] of L.V5) {
      const r = {}; res.widths[w] = r;
      r.state0 = await L.fresh(c, { w, h, origin: ORIGIN });
      const net = L.netlog(c);
      await L.nav(c, ORIGIN + '/hardware#cctv', 1500);
      await c.ev('document.fonts.ready.then(()=>1)');
      r.url = await c.ev('location.href');
      r.cctvRect = await c.ev(`(()=>{const h=document.querySelector('#hw-cctv-heading').getBoundingClientRect();const hd=document.querySelector('header');const hb=hd?hd.getBoundingClientRect().bottom:null;return {headingTop:Math.round(h.top),headingBottom:Math.round(h.bottom),headerBottom:hb&&Math.round(hb),ih:innerHeight}})()`);
      r.entry = await c.ev(STATE);
      r.layoutBusiness = await c.ev(LAYOUT);
      await L.shot(c, `sweep-${TAG}-${w}-cctv-business.png`);
      // Premises toggle by real click on the "For my home" label.
      const h0 = await c.ev('history.length');
      await L.clickSel(c, '#cctv label.hw-switch__option:nth-of-type(2)'); await L.sleep(400);
      r.home = await c.ev(STATE);
      await L.shot(c, `sweep-${TAG}-${w}-cctv-home.png`);
      r.layoutHome = await c.ev(LAYOUT);
      r.linksHome = await c.ev(LINKS);
      await L.clickSel(c, '#cctv label.hw-switch__option:nth-of-type(1)'); await L.sleep(400);
      r.backToBusiness = await c.ev(STATE);
      for (let i = 0; i < 5; i++) { await L.clickSel(c, `#cctv label.hw-switch__option:nth-of-type(${i % 2 ? 1 : 2})`); await L.sleep(150); }
      r.afterFiveToggles = await c.ev(STATE);
      r.historyBefore = h0; r.historyAfter = await c.ev('history.length');
      r.outline = await c.ev(OUTLINE); r.sections = await c.ev(SECTIONS); r.links = await c.ev(LINKS);
      // Covered actions (premises back to business first).
      await L.clickSel(c, '#cctv label.hw-switch__option:nth-of-type(1)'); await L.sleep(300);
      r.cover = [];
      const n = await c.ev(`(()=>{${VIS}return [...document.querySelectorAll('main a.hw-action, main .hw-section--dark a, main .hw-hero a')].filter(vis).length})()`);
      for (let i = 0; i < n; i++) r.cover.push(await c.ev(COVER('main a.hw-action, main .hw-section--dark a, main .hw-hero a', i)));
      // Home action coverage too.
      await L.clickSel(c, '#cctv label.hw-switch__option:nth-of-type(2)'); await L.sleep(300);
      r.coverHome = await c.ev(COVER('#cctv a.hw-action', 0));
      await L.clickSel(c, '#cctv label.hw-switch__option:nth-of-type(1)'); await L.sleep(300);
      // Full page screenshot.
      await c.ev('scrollTo(0,0)'); await L.sleep(300);
      const ch = await c.ev('document.documentElement.scrollHeight');
      await L.shot(c, `sweep-${TAG}-${w}-full.png`, { captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: Math.min(ch, 16000), scale: 1 } });
      if (w === 1440 || w === 390) {
        r.typo = await c.ev(TYPO);
        r.fonts = await platformFonts(c);
        r.colours = await c.ev(COLOURS);
        await L.clickSel(c, '#cctv label.hw-switch__option:nth-of-type(2)'); await L.sleep(300);
        r.coloursHome = await c.ev(COLOURS);
      }
      // Plain /hardware, scroll to section.
      await L.nav(c, ORIGIN + '/hardware', 1200);
      await c.ev(`document.querySelector('#cctv').scrollIntoView({behavior:'instant'})`); await L.sleep(900);
      r.plainEntry = await c.ev(STATE);
      r.requests = net.all().map((x) => ({ url: x.url.replace(ORIGIN, ''), status: x.status, type: x.type, failed: x.failed || undefined }));
      r.console = c.console.slice(); r.exceptions = c.exceptions.slice();
    }
  } catch (e) { res.error = String(e.stack || e); }
  L.write(`sweep-${TAG}.json`, res);
  await c.close();
  console.log(res.error ? 'ERROR ' + res.error : 'ok ' + Object.keys(res.widths).join(','));
})();
