// FEAT-009 Stage 6 browser helpers on top of lib.cjs.
const L = require('./lib.cjs');
const { PNG } = require('pngjs');
const TEXT = '.hw-label, main h1, .hw-hero__intro, .hw-location, .hw-hero-action, .hw-jump__label, .hw-chip';

// Hero box in document coordinates, clipped to the viewport (for screenshots).
const heroClip = s => s.ev(`(()=>{const r=document.querySelector('main h1').closest('section').getBoundingClientRect();const y=Math.max(r.top,0),b=Math.min(r.bottom,innerHeight);return {x:Math.max(r.left,0),y:y+scrollY,width:Math.min(r.width,innerWidth),height:Math.max(1,b-y),scale:1}})()`);

// "Nothing moves" (common harness): 0 running hero animations, 0 hero animationstart in window, 3 hero screenshots 1 s apart identical.
async function nothingMoves(s, label = '') {
  const ev0 = await s.ev('__qa.ev.filter(e=>e.hero&&e.type==="animationstart").length');
  // Hide fixed/sticky page chrome outside the hero (floating chat/WhatsApp launchers, header) so only hero pixels are compared.
  await s.ev(HIDE_CHROME); await L.delay(400);
  const clip = await heroClip(s); const scrollYGuess = await s.ev('scrollY');
  const shots = []; const running = [];
  for (let i = 0; i < 3; i++) {
    running.push(await s.ev(`(${L.HERO_ANIMS}).filter(a=>a.state==='running').map(a=>a.name+'@'+a.tgt)`));
    shots.push((await s.send('Page.captureScreenshot', { format: 'png', clip })).data);
    if (i < 2) await L.delay(1000);
  }
  await s.ev(UNHIDE_CHROME);
  const ev1 = await s.ev('__qa.ev.filter(e=>e.hero&&e.type==="animationstart").length');
  const strict = shots[0] === shots[1] && shots[1] === shots[2];
  const maxd = (p, q) => { if (p === q) return 0; const a = decode(p), b = decode(q); let m = 0; for (let i = 0; i < a.data.length; i++) { const d = Math.abs(a.data[i] - b.data[i]); if (d > m) m = d; } return m; };
  const maxDiff = Math.max(maxd(shots[0], shots[1]), maxd(shots[1], shots[2]));
  const identical = maxDiff <= 2; // raster-noise allowance (same as TC-07)
  let diffBox = null; if (!identical) { const a = decode(shots[0]), b = decode(shots[shots[0] !== shots[1] ? 1 : 2]); let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, n = 0, mx = 0; for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) { const i = (y * a.width + x) * 4; const d = Math.max(Math.abs(a.data[i] - b.data[i]), Math.abs(a.data[i + 1] - b.data[i + 1]), Math.abs(a.data[i + 2] - b.data[i + 2])); if (d) { n++; mx = Math.max(mx, d); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } } diffBox = { n, mx, box: [x0, y0, x1, y1], clip, at: await s.ev('(()=>{const e=document.elementsFromPoint(' + (clip.x + (x0 + x1) / 2) + ',' + (clip.y - scrollYGuess + (y0 + y1) / 2) + ');return e.slice(0,5).map(x=>x.tagName+"."+(x.getAttribute("class")||"").split(" ")[0])})()') }; }
  const runningMax = Math.max(...running.map(r => r.length));
  return { label, strict, maxDiff, diffBox, identical, runningMax, running: running.flat().slice(0, 12), newStarts: ev1 - ev0, pass: identical && runningMax === 0 && ev1 === ev0 };
}

const decode = b64 => PNG.sync.read(Buffer.from(b64, 'base64'));
const px = (png, x, y) => { x = Math.round(x); y = Math.round(y); const i = (png.width * y + x) << 2; return [png.data[i], png.data[i + 1], png.data[i + 2]]; };

const mouse = (s, x, y) => s.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
// A point inside the hero but not on text: the scene centre at >=1024; the hero's right padding below 1024.
const hoverPoint = s => s.ev(`(()=>{const h=document.querySelector('main h1').closest('section').getBoundingClientRect();const st=document.querySelector('.hw3d-stage').getBoundingClientRect();if(innerWidth>=1024)return [st.x+st.width/2,st.y+st.height/2];return [h.right-6,Math.min(h.bottom-20,Math.max(h.top+20,st.y+st.height/2))]})()`);
const outsidePoint = s => s.ev(`(()=>{const h=document.querySelector('main h1').closest('section').getBoundingClientRect();return [innerWidth/2, Math.min(innerHeight-2, h.bottom+40)]})()`);
const mat = sel => `(()=>{const e=document.querySelector('${sel}');return e?getComputedStyle(e).transform:null})()`;
// rotation angles (deg) from a computed matrix3d/matrix string (Y then X decomposition approx).
function angles(m) {
  if (!m || m === 'none') return { rx: 0, ry: 0, rz: 0 };
  const v = m.slice(m.indexOf('(')).match(/-?[\d.e-]+/g).map(Number);
  if (m.startsWith('matrix3d')) { const [a, b, c, , e, f, g, , i, j, k] = v; const ry = Math.asin(-Math.max(-1, Math.min(1, c))); const rx = Math.atan2(g, k); const rz = Math.atan2(b, a); return { rx: rx * 180 / Math.PI, ry: ry * 180 / Math.PI, rz: rz * 180 / Math.PI }; }
  const [a, b] = v; return { rx: 0, ry: 0, rz: Math.atan2(b, a) * 180 / Math.PI };
}
const HIDE_CHROME = "(()=>{for(const e of document.querySelectorAll('body *')){if(e.closest('.hw-hero'))continue;const p=getComputedStyle(e).position;if(p==='fixed'||p==='sticky')e.dataset.qaHid='1'}if(!document.getElementById('qa-hide-chrome')){const st=document.createElement('style');st.id='qa-hide-chrome';st.textContent='[data-qa-hid],[data-qa-hid] *{visibility:hidden!important;transition:none!important;animation:none!important}';document.head.appendChild(st)}})()";
const UNHIDE_CHROME = "(()=>{const st=document.getElementById('qa-hide-chrome');if(st)st.remove();document.querySelectorAll('[data-qa-hid]').forEach(e=>delete e.dataset.qaHid)})()";
module.exports = { HIDE_CHROME, UNHIDE_CHROME, L, TEXT, heroClip, nothingMoves, decode, px, mouse, hoverPoint, outsidePoint, mat, angles };
