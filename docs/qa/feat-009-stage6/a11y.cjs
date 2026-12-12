// TC-09, TC-11, TC-12, TC-15, TC-16, TC-18, TC-19, TC-20, TC-21 (runtime), TC-23 against built /hardware/ (new 4330 vs baseline 4331).
// Usage: node a11y.cjs [tc09 tc11 tc12 tc15 tc16 tc18 tc19 tc20 tc21 tc23]
const { L, TEXT, nothingMoves, decode, mouse, hoverPoint, outsidePoint, mat, angles, HIDE_CHROME } = require('./h.cjs');
const fs = require('fs'); const path = require('path');
const { PNG } = require('pngjs');
const want = process.argv.slice(2); const on = k => !want.length || want.includes(k);
const RUNNING = `(${L.HERO_ANIMS}).filter(a=>a.state==='running').map(a=>a.name+'@'+a.tgt)`;
const FOCUSABLES = `(()=>{const h=document.querySelector('main h1').closest('section');return [...h.querySelectorAll('a,button,input,select,textarea,[tabindex],[contenteditable],iframe,video,audio,summary,[role=button]')].map(e=>e.tagName+'|'+(e.getAttribute('href')||'')+'|'+e.textContent.trim().replace(/\\s+/g,' ')+'|'+(e.getAttribute('tabindex')||''))})()`;
const FACES = `JSON.stringify([...document.querySelectorAll('.hw3d-f')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top+scrollY),Math.round(r.width),Math.round(r.height)]}))`;
const TEXTBOX = 'JSON.stringify([...document.querySelectorAll(`' + TEXT + '`)].filter(e=>e.closest(".hw-hero")).map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top+scrollY),Math.round(r.width),Math.round(r.height)]}))';
const RM = v => [{ name: 'prefers-reduced-motion', value: v }, { name: 'forced-colors', value: 'none' }];

async function fresh(s, origin, w, h, { media, js = true, park = true } = {}) {
  await L.reset(s, origin); await s.addInit(L.INSTR);
  if (media) await s.send('Emulation.setEmulatedMedia', { media: media.type || '', features: media.features || RM('no-preference') });
  if (!js) await s.send('Emulation.setScriptExecutionDisabled', { value: true });
  if (park) await mouse(s, 2, 2);
  await L.go(s, origin + '/hardware/', { w, h, mobile: w < 1024 });
}
function reloadAndWait(s) {
  const p = new Promise(r => { const f = m => { if (m.method === 'Page.loadEventFired') { s.off(f); r(); } }; s.on(f); });
  return s.send('Page.reload', {}).then(() => p);
}
async function axHero(s) {
  const { root } = await s.send('DOM.getDocument', { depth: 0 });
  const { nodeId } = await s.send('DOM.querySelector', { nodeId: root.nodeId, selector: 'section.hw-hero' });
  const { node } = await s.send('DOM.describeNode', { nodeId });
  const { nodes } = await s.send('Accessibility.getFullAXTree');
  const byId = new Map(nodes.map(n => [n.nodeId, n])); const start = nodes.find(n => n.backendDOMNodeId === node.backendNodeId);
  const outl = [];
  const walk = (n, d) => { if (!n) return; if (!n.ignored) { const role = n.role && n.role.value; const name = ((n.name && n.name.value) || '').slice(0, 60); if (!['none', 'generic', 'InlineTextBox'].includes(role) || name) outl.push(d + ':' + role + ':' + name); } (n.childIds || []).forEach(c => walk(byId.get(c), d + 1)); };
  walk(start, 0); return outl;
}
async function tabOrder(s, n = 14) {
  await s.ev(`(document.activeElement&&document.activeElement.blur(),window.scrollTo(0,0))`);
  const seq = [];
  for (let i = 0; i < n; i++) {
    await s.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await s.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await L.delay(60);
    seq.push(await s.ev(`(()=>{const e=document.activeElement;return (e.closest('.hw-hero')?'HERO ':'')+e.tagName+'|'+(e.getAttribute('href')||'')+'|'+(e.getAttribute('aria-label')||e.textContent.trim().replace(/\\s+/g,' ').slice(0,40))})()`));
  }
  return seq;
}
const heroShots3 = async s => {
  const clip = await s.ev(`(()=>{const r=document.querySelector('.hw-hero').getBoundingClientRect();return {x:0,y:r.top+scrollY,width:innerWidth,height:Math.min(r.height,innerHeight-r.top),scale:1}})()`);
  await s.ev(HIDE_CHROME); await L.delay(400);
  const a = []; for (let i = 0; i < 3; i++) { a.push((await s.send('Page.captureScreenshot', { format: 'png', clip })).data); await L.delay(1000); }
  return a[0] === a[1] && a[1] === a[2];
};

(async () => {
  const s = await L.launch(); const out = { browser: s.browser };
  const exc = []; const cons = [];
  s.on(m => {
    if (m.method === 'Runtime.exceptionThrown') exc.push(m.params.exceptionDetails.text + ' ' + ((m.params.exceptionDetails.exception || {}).description || '').slice(0, 160));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') cons.push(m.params.args.map(a => a.value || a.description || '').join(' ').slice(0, 160));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') cons.push('log:' + m.params.entry.text.slice(0, 160));
  });
  const reqs = []; s.on(m => { if (m.method === 'Network.requestWillBeSent') reqs.push({ type: m.params.type, url: m.params.request.url }); });
  try {
    await s.send('DOM.enable'); await s.send('Accessibility.enable'); await s.send('Log.enable');

    if (on('tc09') || on('tc19')) {
      out.tc0919 = {};
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        const r = {};
        for (const [lab, origin] of [['new', L.NEW], ['old', L.OLD]]) {
          await fresh(s, origin, w, h); await L.delay(6000);
          r[lab] = { focusables: await s.ev(FOCUSABLES), ax: await axHero(s), tab: await tabOrder(s, w < 1024 ? 12 : 14) };
          if (lab === 'new') {
            r.new.deco = await s.ev(`[...document.querySelectorAll('.hw-hero [aria-hidden="true"]')].filter(e=>/hw3d/.test(e.className)).map(e=>({cls:e.className,ah:e.getAttribute('aria-hidden'),focusables:e.querySelectorAll('a,button,input,select,textarea,[tabindex],[contenteditable],iframe,video,audio').length,svgFocusable:[...e.querySelectorAll('svg')].map(v=>v.getAttribute('focusable')),contains:{svg:!!e.querySelector('svg.hw3d-traces'),glow:!!e.querySelector('.hw3d-glow'),scene:!!e.querySelector('.hw3d-scene')}}))`);
            r.new.buttons = await s.ev(`document.querySelector('.hw-hero').querySelectorAll('button,[role=button]').length`);
            r.new.decoOutsideHidden = await s.ev(`[...document.querySelectorAll('.hw3d-stage *, .hw3d-backdrop *')].filter(e=>!e.closest('[aria-hidden="true"]')).length`);
          }
        }
        r.focusablesSame = JSON.stringify(r.new.focusables) === JSON.stringify(r.old.focusables);
        r.axSame = JSON.stringify(r.new.ax) === JSON.stringify(r.old.ax);
        r.tabSame = JSON.stringify(r.new.tab) === JSON.stringify(r.old.tab);
        if (!r.axSame) r.axDiff = { onlyNew: r.new.ax.filter(x => !r.old.ax.includes(x)), onlyOld: r.old.ax.filter(x => !r.new.ax.includes(x)) };
        out.tc0919[w] = r;
        console.log('tc09/19', w, JSON.stringify({ focusablesSame: r.focusablesSame, n: r.new.focusables.length, axSame: r.axSame, axN: r.new.ax.length, axDiff: r.axDiff, tabSame: r.tabSame, buttons: r.new.buttons, decoOutsideHidden: r.new.decoOutsideHidden, deco: r.new.deco, tab: r.new.tab }));
      }
    }

    if (on('tc11')) {
      out.tc11 = {};
      const PROBE = `(()=>{window.__st={get:0,set:0,rm:0,clear:0,key:0,cget:0,cset:0,keys:[]};const P=Storage.prototype;for(const [m,k] of [['getItem','get'],['setItem','set'],['removeItem','rm'],['clear','clear'],['key','key']]){const o=P[m];P[m]=function(...a){__st[k]++;__st.keys.push(m+':'+(a[0]||''));return o.apply(this,a)}}
        const cd=Object.getOwnPropertyDescriptor(Document.prototype,'cookie');Object.defineProperty(document,'cookie',{configurable:true,get(){__st.cget++;return cd.get.call(document)},set(v){__st.cset++;__st.keys.push('cookie:'+String(v).split('=')[0]);cd.set.call(document,v)}});})();`;
      const strip = st => ({ get: st.get, set: st.set, rm: st.rm, clear: st.clear, key: st.key, cget: st.cget, cset: st.cset, keys: [...new Set(st.keys)].sort() });
      for (const [lab, origin] of [['new', L.NEW], ['old', L.OLD]]) {
        await L.reset(s, origin); await s.addInit(PROBE); await mouse(s, 2, 2);
        await L.go(s, origin + '/hardware/', { w: 1440, h: 900 }); await L.delay(6000);
        const [x, y] = await hoverPoint(s).catch(() => [1000, 330]); await mouse(s, x, y); await L.delay(3000);
        const [ox, oy] = await outsidePoint(s); await mouse(s, ox, oy); await L.delay(500);
        for (let i = 0; i < 6; i++) { await mouse(s, x - 150 + i * 60, y - 60 + i * 20); await L.delay(80); }
        await s.ev(`scrollTo({top:1500,behavior:'instant'})`); await L.delay(500); await s.ev(`scrollTo({top:0,behavior:'instant'})`); await L.delay(500);
        const first = strip(await s.ev('__st'));
        await reloadAndWait(s); await L.delay(2000);
        const second = strip(await s.ev('__st'));
        const keys = await s.ev(`({local:Object.keys(localStorage),session:Object.keys(sessionStorage)})`);
        const cookies = (await s.send('Network.getCookies', { urls: [origin] })).cookies.map(c => c.name);
        out.tc11[lab] = { first, second, keys, cookies };
      }
      const n = out.tc11.new, o = out.tc11.old;
      out.tc11.same = JSON.stringify([n.first, n.second, n.keys, n.cookies]) === JSON.stringify([o.first, o.second, o.keys, o.cookies]);
      out.tc11.featureKeys = [...n.first.keys, ...n.second.keys, ...n.keys.local, ...n.keys.session, ...n.cookies].filter(k => /hardware|motion|hero/i.test(k));
      console.log('tc11', JSON.stringify({ same: out.tc11.same, featureKeys: out.tc11.featureKeys, new: n, old: o }));
    }

    if (on('tc12')) {
      out.tc12 = {};
      const VAR = {
        a: `(()=>{const P=Storage.prototype;for(const m of ['getItem','setItem','removeItem'])P[m]=function(){throw new DOMException('blocked','SecurityError')}})();`,
        b: `(()=>{Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new DOMException('blocked','SecurityError')}})})();`,
      };
      for (const v of ['a', 'b']) {
        const res = {};
        for (const [lab, origin] of [['new', L.NEW], ['old', L.OLD]]) {
          exc.length = 0; cons.length = 0;
          await L.reset(s, origin); await s.addInit(L.INSTR); await s.addInit(VAR[v]); await mouse(s, 2, 2);
          await L.go(s, origin + '/hardware/', { w: 1440, h: 900 }); await L.delay(2500);
          const fin = lab === 'new' ? (await s.ev(L.HERO_ANIMS)).filter(a => a.iters === 1 && a.start !== null) : [];
          const es = fin.length ? Math.min(...fin.map(a => a.start)) : 0;
          const r = { finite: fin.length, maxFrom: fin.length ? Math.round(Math.max(...fin.map(a => a.start + a.end - es))) : null, rendered: await s.ev(`document.querySelector('main h1').textContent.length>10`) };
          await L.delay(3500);
          if (lab === 'new') {
            r.restRunning = (await s.ev(RUNNING)).length;
            const [x, y] = await hoverPoint(s); await mouse(s, x, y); await L.delay(1500); r.hoverRunning = (await s.ev(RUNNING)).length;
            const [ox, oy] = await outsidePoint(s); await mouse(s, ox, oy); await L.delay(1300); r.leaveRunning = (await s.ev(RUNNING)).length;
          }
          await mouse(s, 2, 2); await reloadAndWait(s); await L.delay(2500);
          if (lab === 'new') {
            r.reloadFinite = (await s.ev(L.HERO_ANIMS)).filter(a => a.iters === 1).length; await L.delay(3500);
            const [x, y] = await hoverPoint(s); await mouse(s, x, y); await L.delay(1500); r.reloadHoverRunning = (await s.ev(RUNNING)).length;
          }
          r.exceptions = [...exc]; r.consoleErrors = [...cons];
          res[lab] = r;
        }
        out.tc12[v] = res;
        console.log('tc12', v, JSON.stringify(res).slice(0, 1800));
      }
    }

    if (on('tc15')) {
      out.tc15 = {};
      for (const [w, h] of L.WIDTHS) {
        await fresh(s, L.NEW, w, h, { media: { features: RM('reduce') } }); await L.delay(1000);
        const n1 = await nothingMoves(s, 'reduce-1s'); await L.delay(4000);
        const n6 = await nothingMoves(s, 'reduce-6s');
        const anyHeroAnims = await s.ev(`(${L.HERO_ANIMS}).length`); const evs = await s.ev('__qa.ev.filter(e=>e.hero).length');
        const box = await s.ev(`(()=>{const r=document.querySelector('.hw3d-stage').getBoundingClientRect();const f=document.querySelector('.hw3d-fade');return {w:r.width,h:r.height,op:getComputedStyle(f).opacity,vis:getComputedStyle(f).visibility,disp:getComputedStyle(f).display}})()`);
        const faces = await s.ev(FACES); const tilt = angles(await s.ev(mat('.hw3d-tilt')));
        const r = { n1, n6, anyHeroAnims, evs, box, tilt };
        if (w >= 1024) {
          const [x, y] = await hoverPoint(s); await mouse(s, x, y); await L.delay(500);
          r.hover = await nothingMoves(s, 'reduce-hover'); r.hoverTilt = angles(await s.ev(mat('.hw3d-tilt'))); r.hoverAnims = await s.ev(`(${L.HERO_ANIMS}).length`);
        }
        if (w === 1440 || w === 390) {
          const clip = await s.ev(`(()=>{const r=document.querySelector('.hw3d-stage').getBoundingClientRect();return {x:r.left,y:r.top+scrollY,width:r.width,height:r.height,scale:1}})()`);
          await L.shot(s, `reduce-scene-${w}.png`, { clip });
        }
        await fresh(s, L.NEW, w, h, { js: false }); await L.delay(1200);
        r.facesNoJs = await s.ev(FACES); r.facesSameAsNoJs = r.facesNoJs === faces; r.facesReduce = faces;
        if (!r.facesSameAsNoJs) { const A = JSON.parse(faces), B = JSON.parse(r.facesNoJs); r.maxFaceDelta = A.length === B.length ? Math.max(...A.flatMap((a, i) => a.map((v, k) => Math.abs(v - B[i][k])))) : 'len ' + A.length + '/' + B.length; }
        await s.send('Emulation.setScriptExecutionDisabled', { value: false });
        out.tc15[w] = r;
        console.log('tc15', w, JSON.stringify({ n1: n1.pass, n6: n6.pass, anyHeroAnims, evs, box, tilt, hover: r.hover && r.hover.pass, hoverTilt: r.hoverTilt, hoverAnims: r.hoverAnims, facesSame: r.facesSameAsNoJs, maxFaceDelta: r.maxFaceDelta }));
      }
      await fresh(s, L.NEW, 1440, 900); await L.delay(6000);
      const [x, y] = await hoverPoint(s); await mouse(s, x, y); await L.delay(2000);
      const before = (await s.ev(RUNNING)).length;
      await s.send('Emulation.setEmulatedMedia', { media: '', features: RM('reduce') });
      await L.delay(150); const after150 = (await s.ev(RUNNING)).length; await L.delay(850);
      const nm = await nothingMoves(s, 'reduce-switch');
      out.tc15.c = { before, after150, nm, tilt: angles(await s.ev(mat('.hw3d-tilt'))) };
      console.log('tc15c', JSON.stringify({ before, after150, nm: nm.pass, maxDiff: nm.maxDiff, tilt: out.tc15.c.tilt }));
    }

    if (on('tc16')) {
      out.tc16 = {};
      for (const [w, h] of [[360, 640], [1440, 900]]) {
        const r = {};
        for (const [lab, origin] of [['new', L.NEW], ['old', L.OLD]]) {
          await fresh(s, origin, w, h, { js: false }); await L.delay(1200);
          r[lab] = {
            scripting: await s.ev(`matchMedia('(scripting: none)').matches`),
            text: await s.ev(`[...document.querySelectorAll('${TEXT}')].filter(e=>e.closest('.hw-hero')).map(e=>e.textContent.trim().replace(/\\s+/g,' ')+'|'+(e.getAttribute('href')||''))`),
            boxes: await s.ev(TEXTBOX), focusables: await s.ev(FOCUSABLES), tab: await tabOrder(s, w < 1024 ? 10 : 12),
          };
          if (lab === 'new') {
            r.new.scene = await s.ev(`(()=>{const f=document.querySelector('.hw3d-fade');const r=f.getBoundingClientRect();const c=getComputedStyle(f);const fr=[...document.querySelectorAll('.hw3d-f')].filter(e=>e.getBoundingClientRect().width>0).length;return {w:r.width,h:r.height,op:c.opacity,vis:c.visibility,disp:c.display,visibleFaces:fr,motion:document.querySelector('.hw-hero').dataset.hwMotion,lines:!!document.querySelector('.hw3d-traces')}})()`);
            r.new.anims = await s.ev(`(${L.HERO_ANIMS}).map(a=>a.name+':'+a.state)`);
            await s.ev('scrollTo(0,0)');
            r.new.nm = await heroShots3(s);
            const clip = await s.ev(`(()=>{const r=document.querySelector('.hw-hero').getBoundingClientRect();return {x:0,y:r.top+scrollY,width:innerWidth,height:r.height,scale:1}})()`);
            await s.send('Emulation.setDeviceMetricsOverride', { width: w, height: Math.max(h, Math.ceil(clip.y + clip.height) + 5), deviceScaleFactor: 1, mobile: w < 1024 }); await L.delay(300);
            await L.shot(s, `nojs-hero-${w}.png`, { clip });
          }
          await s.send('Emulation.setScriptExecutionDisabled', { value: false });
        }
        r.textSame = JSON.stringify(r.new.text) === JSON.stringify(r.old.text); r.boxesSame = r.new.boxes === r.old.boxes;
        r.focusablesSame = JSON.stringify(r.new.focusables) === JSON.stringify(r.old.focusables); r.tabSame = JSON.stringify(r.new.tab) === JSON.stringify(r.old.tab);
        out.tc16[w] = r;
        console.log('tc16', w, JSON.stringify({ scripting: r.new.scripting, textSame: r.textSame, boxesSame: r.boxesSame, boxesNew: r.boxesSame ? undefined : r.new.boxes, boxesOld: r.boxesSame ? undefined : r.old.boxes, focusablesSame: r.focusablesSame, tabSame: r.tabSame, scene: r.new.scene, anims: r.new.anims, nm: r.new.nm }));
      }
    }

    if (on('tc18')) {
      out.tc18 = {};
      const sels = TEXT.split(', ');
      const HIDE_TEXT = `(()=>{const st=document.createElement('style');st.id='qa-t';st.textContent=${JSON.stringify(sels.concat(sels.map(x => x + ' *')).join(', ') + '{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important} main h1{background:none!important}')};document.head.appendChild(st)})()`;
      const ELS = `[...document.querySelectorAll('.hw-label, main h1, .hw-hero__intro, .hw-location span, .hw-hero-action > span, .hw-jump__label, .hw-chip span')].filter(e=>e.closest('.hw-hero')).map(e=>{const r=e.getBoundingClientRect();const c=getComputedStyle(e);return {k:(e.className||e.tagName)+'',x:r.left,y:r.top,w:r.width,h:r.height,color:c.color,size:c.fontSize,weight:c.fontWeight}}).filter(e=>e.w>0&&e.h>0&&e.y<innerHeight)`;
      const fgOf = el => L.rgb(/rgba\(0, 0, 0, 0\)/.test(el.color) ? 'rgb(18, 40, 62)' : el.color);
      const minContrast = (png, el, fg) => { let worst = 99; for (let y = Math.max(0, Math.floor(el.y)); y < Math.min(png.height, Math.ceil(el.y + el.h)); y++) for (let x = Math.max(0, Math.floor(el.x)); x < Math.min(png.width, Math.ceil(el.x + el.w)); x++) { const i = (y * png.width + x) * 4; const c = L.ratio(fg, [png.data[i], png.data[i + 1], png.data[i + 2]]); if (c < worst) worst = c; } return Math.round(worst * 100) / 100; };
      for (const [w, h] of [[1440, 900], [360, 640]]) {
        const r = { rest: [], idle: [] };
        await fresh(s, L.NEW, w, h); await L.delay(6000);
        await s.ev(HIDE_CHROME); await L.delay(300);
        const els = await s.ev(ELS);
        await s.ev(HIDE_TEXT); await L.delay(200);
        const bg = decode((await s.send('Page.captureScreenshot', { format: 'png' })).data);
        for (const el of els) r.rest.push({ k: el.k.slice(0, 24), fg: fgOf(el).join(','), size: el.size, c: minContrast(bg, el, fgOf(el)) });
        if (w === 1440) {
          const [x, y] = await hoverPoint(s); await mouse(s, x, y);
          for (let i = 0; i < 4; i++) { await L.delay(1000); const png = decode((await s.send('Page.captureScreenshot', { format: 'png' })).data); r.idle.push(els.map(el => minContrast(png, el, fgOf(el)))); }
          await mouse(s, 2, 2);
        }
        await fresh(s, L.NEW, w, h); await L.delay(300); await s.ev(HIDE_CHROME);
        const sh = await s.ev(`(()=>{const a=document.querySelector('main h1').getAnimations().find(x=>x.animationName==='hw3d-sheen');const t=a.effect.getComputedTiming();a.pause();a.currentTime=t.delay+t.activeDuration/2;const c=getComputedStyle(document.querySelector('main h1'));return {cur:a.currentTime,delay:t.delay,dur:t.activeDuration,bg:c.backgroundImage,pos:c.backgroundPosition,size:c.backgroundSize}})()`);
        await L.delay(300);
        const h1clip = await s.ev(`(()=>{const r=document.querySelector('main h1').getBoundingClientRect();return {x:r.left,y:r.top,width:r.width,height:r.height,scale:1}})()`);
        const glyph = decode((await s.send('Page.captureScreenshot', { format: 'png', clip: h1clip })).data);
        await s.ev(HIDE_TEXT); await L.delay(150);
        const bgH = decode((await s.send('Page.captureScreenshot', { format: 'png', clip: h1clip })).data);
        let lightest = null, lightL = -1;
        for (let i = 0; i < glyph.data.length; i += 4) { const g = [glyph.data[i], glyph.data[i + 1], glyph.data[i + 2]], b = [bgH.data[i], bgH.data[i + 1], bgH.data[i + 2]]; const d = Math.abs(g[0] - b[0]) + Math.abs(g[1] - b[1]) + Math.abs(g[2] - b[2]); if (d > 300) { const l = L.lum(g); if (l > lightL) { lightL = l; lightest = g; } } }
        const stops = (sh.bg.match(/rgb\([^)]+\)/g) || []).map(L.rgb); const lightStop = stops.sort((a, b) => L.lum(b) - L.lum(a))[0];
        let bgDark = [255, 255, 255], bgDarkL = 2; for (let i = 0; i < bgH.data.length; i += 4) { const b = [bgH.data[i], bgH.data[i + 1], bgH.data[i + 2]]; const l = L.lum(b); if (l < bgDarkL) { bgDarkL = l; bgDark = b; } }
        r.sheen = { ...sh, lightestGlyph: lightest, lightestStop: lightStop, worstBg: bgDark, cGlyph: Math.round(L.ratio(lightest, bgDark) * 100) / 100, cStop: Math.round(L.ratio(lightStop, bgDark) * 100) / 100 };
        fs.writeFileSync(path.join(__dirname, `sheen-mid-${w}.png`), PNG.sync.write(glyph));
        out.tc18[w] = r;
        console.log('tc18', w, JSON.stringify({ rest: r.rest.map(x => x.k.split(' ')[0] + ':' + x.c + '@' + x.size).join(' '), idleMin: r.idle.length ? r.idle[0].map((_, i) => Math.min(...r.idle.map(row => row[i]))) : null, sheen: { cGlyph: r.sheen.cGlyph, cStop: r.sheen.cStop, lg: r.sheen.lightestGlyph, ls: r.sheen.lightestStop, bg: r.sheen.worstBg, cur: r.sheen.cur } }));
      }
    }

    if (on('tc20')) {
      out.tc20 = {};
      const DECO = `(()=>{const q=s=>{const e=document.querySelector(s);if(!e)return 'absent';const r=e.getBoundingClientRect();const c=getComputedStyle(e);return c.display+'/'+c.visibility+'/'+Math.round(r.width)+'x'+Math.round(r.height)};const h=getComputedStyle(document.querySelector('main h1'));return {scene:q('.hw3d-stage'),fade:q('.hw3d-fade'),lines:q('.hw3d-traces'),backdrop:q('.hw3d-backdrop'),glow:q('.hw3d-glow'),h1bg:h.backgroundImage,h1clip:h.backgroundClip,h1color:h.color,h1fill:h.webkitTextFillColor,h1anims:document.querySelector('main h1').getAnimations().map(a=>a.animationName+':'+a.playState),heroRunning:(${L.HERO_ANIMS}).filter(a=>a.state==='running').length,textColors:[...document.querySelectorAll('.hw-hero__intro, .hw-hero-action, .hw-chip')].map(e=>getComputedStyle(e).color).slice(0,3)}})()`;
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        const r = {};
        await fresh(s, L.NEW, w, h, { media: { features: [{ name: 'forced-colors', value: 'active' }, { name: 'prefers-reduced-motion', value: 'no-preference' }] } }); await L.delay(1500);
        r.forced = await s.ev(DECO);
        if (w >= 1024) { const pt = await s.ev(`(()=>{const r=document.querySelector('.hw-hero').getBoundingClientRect();return [r.right-150,r.top+200]})()`); await mouse(s, pt[0], pt[1]); await L.delay(1200); r.forcedHoverRunning = await s.ev(RUNNING); }
        await L.delay(4000); r.forced6 = await s.ev(DECO);
        await L.shot(s, `forced-${w}.png`, { clip: { x: 0, y: 0, width: w, height: h, scale: 1 } });
        for (const [lab, origin] of [['new', L.NEW], ['old', L.OLD]]) {
          await fresh(s, origin, w, h, { media: { type: 'print', features: RM('no-preference') } }); await L.delay(6000);
          r['print_' + lab] = { boxes: await s.ev(TEXTBOX), deco: lab === 'new' ? await s.ev(DECO) : null };
          if (w === 1440) { const pdf = Buffer.from((await s.send('Page.printToPDF', { printBackground: false, pageRanges: '1' }, 60000)).data, 'base64'); fs.writeFileSync(path.join(__dirname, `print-p1-${lab}.pdf`), pdf); r['pdfBytes_' + lab] = pdf.length; }
        }
        r.printBoxesSame = r.print_new.boxes === r.print_old.boxes;
        out.tc20[w] = r;
        console.log('tc20', w, JSON.stringify({ forced: r.forced, forcedHoverRunning: r.forcedHoverRunning, forced6: { h1anims: r.forced6.h1anims, heroRunning: r.forced6.heroRunning }, printDeco: r.print_new.deco, printBoxesSame: r.printBoxesSame, pdf: [r.pdfBytes_new, r.pdfBytes_old] }));
      }
    }

    if (on('tc21')) {
      out.tc21 = {};
      for (const [lab, origin] of [['new', L.NEW], ['old', L.OLD]]) {
        reqs.length = 0; await fresh(s, origin, 1440, 900); await L.delay(6000);
        await mouse(s, 1080, 330); await L.delay(2000);
        out.tc21[lab] = { media: reqs.filter(q => ['Image', 'Media'].includes(q.type)).map(q => q.type + ' ' + q.url.replace(origin, '')).sort(), dom: await s.ev(`['canvas','img','picture','video','source'].map(t=>t+':'+document.querySelectorAll(t).length).join(' ')`), ctx: await s.ev('__qa.ctx') };
      }
      out.tc21.mediaSame = JSON.stringify(out.tc21.new.media) === JSON.stringify(out.tc21.old.media);
      console.log('tc21', JSON.stringify(out.tc21));
    }

    if (on('tc23')) {
      out.tc23 = {};
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        await L.reset(s); await s.addInit(L.INSTR); await mouse(s, 2, 2);
        await s.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: w < 1024 });
        const p = new Promise(r => { const f = m => { if (m.method === 'Page.loadEventFired') { s.off(f); r(); } }; s.on(f); }); await s.send('Page.navigate', { url: L.NEW + '/hardware/' }); await p; await L.delay(6000);
        const t = await s.ev(`(()=>{const d=[...document.querySelectorAll('.hw3d-backdrop, .hw3d-stage')];return {text:d.map(e=>e.textContent.trim()).join(''),svgText:d.reduce((a,e)=>a+e.querySelectorAll('text,title,desc').length,0),img:d.reduce((a,e)=>a+e.querySelectorAll('img,image').length,0),bgUrlImages:[...new Set(d.flatMap(e=>[...e.querySelectorAll('*')].map(x=>getComputedStyle(x).backgroundImage).filter(b=>/url\\(/.test(b))))]}})()`);
        const clip = await s.ev(`(()=>{const r=document.querySelector('.hw3d-stage').getBoundingClientRect();return {x:r.left,y:r.top+scrollY,width:r.width,height:r.height,scale:1}})()`);
        await L.shot(s, `scene-${w}@2x.png`, { clip });
        out.tc23[w] = t; console.log('tc23', w, JSON.stringify(t));
      }
    }
  } catch (e) { out.error = String(e.stack || e); console.error(e); }
  finally { out.left = await s.close(); L.save(`a11y-${want.join('-') || 'all'}.json`, out); console.log('left', out.left); }
})();
