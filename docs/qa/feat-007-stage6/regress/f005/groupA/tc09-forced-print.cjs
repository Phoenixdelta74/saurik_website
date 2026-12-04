// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-09: forced-colors: active and print media at 390x844 and 1440x900.
// Reads the layer and pause-control computed display, hero text colours vs system CanvasText, focus outline under
// forced colours, screenshots, and (print) Page.printToPDF at 1440 as an automated stand-in. The manual Chrome print
// preview is NOT covered by this script.
// Usage: node docs/qa/feat-005-stage6/groupA/tc09-forced-print.cjs
const fs = require('node:fs');
const path = require('node:path');
const L = require('./lib.cjs');
const { ratio } = require('./contrast.cjs');

const READ = `(()=>{const l=document.querySelector('.living-bg');const t=document.querySelector('.living-bg-toggle');
  const probe=document.createElement('span');probe.style.cssText='color:CanvasText;background:Canvas;forced-color-adjust:none';document.body.append(probe);
  const sys={canvasText:getComputedStyle(probe).color,canvas:getComputedStyle(probe).backgroundColor};probe.style.color='LinkText';sys.linkText=getComputedStyle(probe).color;probe.remove();
  const fields=l?[...l.querySelectorAll('.living-bg__field')].map(f=>getComputedStyle(f).display):[];
  const txt=['.hero h1','.hero .intro > p','.hero .action.hardware','.division-card__label','.division-card__line','.hero-strip li'].map(s=>{const e=document.querySelector(s);const cs=getComputedStyle(e);return {sel:s,color:cs.color,bg:cs.backgroundColor}});
  return {forced:matchMedia('(forced-colors: active)').matches,print:matchMedia('print').matches,layer:l?{display:getComputedStyle(l).display,visible:l.getBoundingClientRect().height>0}:null,fields,
    toggle:t?{display:getComputedStyle(t).display,height:t.getBoundingClientRect().height}:null,layerAnims:l?l.getAnimations({subtree:true}).length:null,sys,txt}})()`;
const rgb = (s) => s.match(/[\d.]+/g).map(Number).slice(0, 3);

(async () => {
  const results = []; let port = 9661;
  for (const mode of ['forced', 'print']) for (const [w, h] of [[390, 844], [1440, 900]]) {
    const b = await L.launch(port++);
    try {
      const c = await L.connect(b.port);
      const opts = mode === 'forced' ? { w, h, features: [{ name: 'forced-colors', value: 'active' }] } : { w, h, media: 'print' };
      const reset = await L.reset(c, opts);
      await L.nav(c, L.URL, 1500);
      const r = await c.ev(READ);
      await L.shot(c, `tc09-${mode}-${w}.png`);
      let focus = null;
      if (mode === 'forced') {
        await c.cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Shift', code: 'ShiftLeft', windowsVirtualKeyCode: 16 });
        await c.cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Shift', code: 'ShiftLeft', windowsVirtualKeyCode: 16 });
        focus = await c.ev(`(()=>{const out=[];for(const s of ['.hero .action.hardware','.hero .action.software','.division-card--hardware','.division-card--software']){const e=document.querySelector(s);e.focus({preventScroll:true});const cs=getComputedStyle(e);out.push({sel:s,focusVisible:e.matches(':focus-visible'),outline:cs.outlineStyle+' '+cs.outlineWidth,outlineColor:cs.outlineColor});e.blur()}return out})()`);
        for (const f of focus) f.ratioVsCanvas = +ratio(rgb(f.outlineColor), rgb(r.sys.canvas)).toFixed(2);
        await c.ev(`document.querySelector('.hero .action.hardware').focus({preventScroll:true})`);
        await L.sleep(150);
        await L.shot(c, `tc09-forced-${w}-focus.png`);
      }
      let pdf = null;
      if (mode === 'print' && w === 1440) {
        const p = await c.cmd('Page.printToPDF', { printBackground: true, paperWidth: 8.27, paperHeight: 11.69 });
        const file = 'tc09-print-1440.pdf'; fs.writeFileSync(path.join(L.OUT, file), Buffer.from(p.data, 'base64')); pdf = file;
      }
      const textSys = r.txt.map((t) => ({ ...t, equalsCanvasText: t.color === r.sys.canvasText, equalsSystemColour: t.color === r.sys.canvasText || t.color === r.sys.linkText, ratioVsCanvas: +ratio(rgb(t.color), rgb(r.sys.canvas)).toFixed(2) }));
      const checks = {
        mediaActive: mode === 'forced' ? r.forced : r.print,
        layerHidden: !r.layer || r.layer.display === 'none' || !r.layer.visible,
        toggleHidden: !r.toggle || r.toggle.display === 'none' || r.toggle.height === 0,
      };
      if (mode === 'forced') { checks.textSystemColours = textSys.every((t) => t.equalsSystemColour); /* CanvasText for text, LinkText for links */ checks.focusReadable = focus.every((f) => f.focusVisible && !f.outline.startsWith('none') && f.ratioVsCanvas >= 3); }
      const res = { mode, width: w, height: h, browser: b.version, reset, ...r, txt: textSys, focus, pdf, checks, pass: Object.values(checks).every(Boolean) };
      results.push(res);
      console.log(mode, w, JSON.stringify(checks), 'layer', JSON.stringify(r.layer), 'toggle', JSON.stringify(r.toggle), 'sys', JSON.stringify(r.sys), focus ? focus.map((f) => f.ratioVsCanvas).join(',') : '');
    } finally { await b.close(); }
  }
  L.write('tc09-results.json', { origin: L.ORIGIN, date: new Date().toISOString(), results });
})().catch((e) => { console.error(e); process.exitCode = 1; });
