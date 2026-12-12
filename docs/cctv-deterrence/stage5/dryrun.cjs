// FEAT-008 Stage 5 (T-12): image states on the G-4 concept dry-run build (B-DR, local only, concept stills).
// Scene geometry and crops per width (R-5), the four comparison states, sampled glass contrast, comparison focus ring
// (G-11), the cross-fade rule (deviation f), reduced motion, and failed media.
// Usage: node dryrun.cjs <cdpPort>
const fs = require('fs');
const L = require('./lib.cjs');
const PORT = +process.argv[2];
const RM = [{ name: 'prefers-reduced-motion', value: 'reduce' }];
const NP = [{ name: 'prefers-reduced-motion', value: 'no-preference' }];
const URL = `${L.DRY}/hardware`;
const log = (...a) => console.log(...a.map(x => (typeof x === 'string' ? x : JSON.stringify(x))));
const mouse = (s, type, x, y, buttons = 0) => s.send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', buttons, clickCount: type === 'mouseMoved' ? 0 : 1 });

const setState = (premises, view) => `(()=>{document.querySelector('input[name=hw-premises][value=${premises}]').click();document.querySelector('input[name=hw-view][value=${view}]').click();return 1;})()`;
const sceneInfo = `(()=>{const f=document.querySelector('.hw-scene');if(!f)return null;const r=f.getBoundingClientRect();const c=getComputedStyle(f);
  const vis=[...f.querySelectorAll('img')].filter(i=>getComputedStyle(i).visibility==='visible'&&+getComputedStyle(i).opacity>0).map(i=>({cls:i.className.replace('hw-scene__img ',''),alt:i.alt,objPos:getComputedStyle(i).objectPosition,cur:i.currentSrc.split('/').pop(),nat:i.naturalWidth}));
  const sw=document.querySelector('.hw-switch--view');const sr=sw.getBoundingClientRect();const opts=[...sw.querySelectorAll('.hw-switch__option')].map(o=>{const q=o.getBoundingClientRect();const cs=getComputedStyle(o);return {t:o.textContent.trim(),w:+q.width.toFixed(1),h:+q.height.toFixed(1),fs:cs.fontSize,color:cs.color,ovf:o.scrollWidth-o.clientWidth};});
  const tag=document.querySelector('.hw-scene__tag').getBoundingClientRect();
  return {w:+r.width.toFixed(1),h:+r.height.toFixed(1),ratio:c.aspectRatio,radius:c.borderRadius,visible:vis,switch:{insetL:+(sr.left-r.left).toFixed(1),insetB:+(r.bottom-sr.bottom).toFixed(1),w:+sr.width.toFixed(1),h:+sr.height.toFixed(1),bg:getComputedStyle(sw).backgroundColor,bf:getComputedStyle(sw).backdropFilter,opts},tag:{l:+(tag.left-r.left).toFixed(1),t:+(tag.top-r.top).toFixed(1)},overflow:document.documentElement.scrollWidth-innerWidth};})()`;

async function scrollScene(s) {
  await s.ev(`document.documentElement.style.scrollBehavior='auto';(()=>{const f=document.querySelector('.hw-scene');scrollTo(0,f.getBoundingClientRect().top+scrollY-Math.max(20,(innerHeight-f.getBoundingClientRect().height)/2));})()`);
  await L.delay(500);
}
async function sceneShot(s, name) {
  const r = await s.ev(`(()=>{const r=document.querySelector('.hw-scene').getBoundingClientRect();return [r.left,r.top+scrollY,r.width,r.height];})()`);
  await L.shot(s, name, { clip: { x: Math.max(0, r[0] - 8), y: r[1] - 8, width: r[2] + 16, height: r[3] + 16, scale: 1 } });
}
// Decode a PNG screenshot inside the page and return pixel extremes inside boxes (page-relative to the clip).
async function sample(s, png, boxes) {
  return s.ev(`(async()=>{const im=new Image();im.src='data:image/png;base64,${png}';await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);
   const L=(r,g2,b)=>{const f=v=>{v/=255;return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4;};return 0.2126*f(r)+0.7152*f(g2)+0.0722*f(b);};
   return ${JSON.stringify(boxes)}.map(([x,y,w,h])=>{const d=g.getImageData(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h))).data;let mx=-1,mn=2,pmx,pmn;
    for(let i=0;i<d.length;i+=4){const l=L(d[i],d[i+1],d[i+2]);if(l>mx){mx=l;pmx=[d[i],d[i+1],d[i+2]];}if(l<mn){mn=l;pmn=[d[i],d[i+1],d[i+2]];}}return {max:pmx,min:pmn};});})()`);
}

async function glassContrast(s, w, tag) {
  // hide the labels, capture the track, and measure the backdrop under each label box
  await s.ev(`(()=>{const st=document.createElement('style');st.id='probe-hide';st.textContent='.hw-switch--view .hw-switch__option span{color:transparent!important}';document.head.append(st);})()`);
  await L.delay(150);
  const geo = await s.ev(`(()=>{const sw=document.querySelector('.hw-switch--view').getBoundingClientRect();return {sw:[sw.left,sw.top+scrollY,sw.width,sw.height],spans:[...document.querySelectorAll('.hw-switch--view .hw-switch__option')].map(o=>{const sp=o.querySelector('span').getBoundingClientRect();return {checked:o.querySelector('input').checked,box:[sp.left-sw.left,sp.top-sw.top,sp.width,sp.height]};})};})()`);
  const png = (await s.send('Page.captureScreenshot', { format: 'png', clip: { x: geo.sw[0], y: geo.sw[1], width: geo.sw[2], height: geo.sw[3], scale: 1 } })).data;
  const px = await sample(s, png, geo.spans.map(x => x.box));
  await s.ev(`document.getElementById('probe-hide').remove()`);
  return geo.spans.map((sp, i) => (sp.checked
    ? { label: 'selected (ink #12283e on pill)', worstBackdrop: px[i].min, ratio: +L.ratio([18, 40, 62], px[i].min).toFixed(2) }
    : { label: 'unselected (white on dark glass)', worstBackdrop: px[i].max, ratio: +L.ratio([255, 255, 255], px[i].max).toFixed(2) }));
}

(async () => {
  const s = await L.launch(PORT); const out = {};
  try {
    // 1. Geometry and the four states per width (reduced motion: instant swaps)
    for (const [w, h] of L.WIDTHS) {
      out[w] = {};
      await L.open(s, w, h, URL, { features: RM, wait: 2500 });
      await scrollScene(s);
      for (const [p, v] of [['business', 'with'], ['business', 'without'], ['home', 'with'], ['home', 'without']]) {
        await s.ev(setState(p, v)); await L.delay(500);
        const info = await s.ev(sceneInfo);
        const contrast = (w === 390 || w === 1440 || w === 360) ? await glassContrast(s, w, `${p}-${v}`) : null;
        out[w][`${p}-${v}`] = { info, contrast };
        log(`[${w}] ${p}-${v}: scene ${info.w}x${info.h} ${info.ratio} r${info.radius} visible ${JSON.stringify(info.visible.map(x => [x.cls, x.objPos, x.cur]))} alt "${info.visible[0] && info.visible[0].alt}"`);
        log(`     switch inset L${info.switch.insetL} B${info.switch.insetB} ${info.switch.w}x${info.switch.h} bg ${info.switch.bg} bf ${info.switch.bf} opts ${JSON.stringify(info.switch.opts)} tag ${JSON.stringify(info.tag)} overflow ${info.overflow}`);
        if (contrast) log(`     contrast ${JSON.stringify(contrast)}`);
        await scrollScene(s);
        await sceneShot(s, `dryrun-${p}-${v}-${w}.png`);
      }
      // Q4: comparison kept across a premises change
      await s.ev(setState('business', 'without')); await s.ev(`document.querySelector('input[name=hw-premises][value=home]').click()`); await L.delay(200);
      out[w].q4 = await s.ev(`document.querySelector('input[name=hw-view]:checked').value`);
      log(`     Q4 after business-without -> home: view = ${out[w].q4}`);
    }

    // 2. Comparison focus ring (G-11) at 390 and 1440, in two backdrops
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      for (const premises of ['business', 'home']) {
        await L.open(s, w, h, URL, { features: RM, wait: 2500 });
        await s.ev(`document.querySelector('input[name=hw-premises][value=${premises}]').click()`);
        await scrollScene(s);
        // focus the premises radio by keyboard, then Tab into the comparison group
        await s.ev(`document.querySelector('input[name=hw-premises]:checked').focus()`);
        await s.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
        await s.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
        await s.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
        await s.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
        await L.delay(300);
        const f = await s.ev(`(()=>{const a=document.activeElement;const l=a.closest('label');const c=getComputedStyle(l);const r=l.getBoundingClientRect();const t=document.querySelector('.hw-switch--view').getBoundingClientRect();
          return {name:a.name,value:a.value,checked:a.checked,outline:c.outlineStyle+' '+c.outlineWidth+' '+c.outlineColor,offset:c.outlineOffset,shadow:c.boxShadow,box:[r.left,r.top+scrollY,r.width,r.height],track:[t.left,t.top+scrollY,t.width,t.height]};})()`);
        const pad = 12;
        const clip = { x: f.track[0] - pad, y: f.track[1] - pad, width: f.track[2] + pad * 2, height: f.track[3] + pad * 2 };
        const png = (await s.send('Page.captureScreenshot', { format: 'png', clip: { ...clip, scale: 1 } })).data;
        await L.shot(s, `dryrun-focus-compare-${premises}-${w}.png`, { clip: { ...clip, scale: 3 } });
        // ring pixels (3..4 px outside the label), the navy inner ring (1 px outside), and what lies just outside the ring
        const bx = f.box[0] - clip.x, by = f.box[1] - clip.y, bw = f.box[2], bh = f.box[3];
        const mid = by + bh / 2;
        const boxes = [
          [bx - 1.5, mid, 1, 1], [bx - 3.5, mid, 1, 1], [bx - 6, mid - 2, 1, 4], [bx - 7, mid - 2, 1, 4], // left: navy, mint, beyond
          [bx + bw + 0.5, mid, 1, 1], [bx + bw + 3, mid, 1, 1], [bx + bw + 5.2, mid - 2, 1, 4], [bx + bw + 6.5, mid - 2, 1, 4],
          [bx + bw / 2, by - 4, 1, 1], [bx + bw / 2, by - 6.5, 1, 1], [bx + bw / 2, by + bh + 3.5, 1, 1], [bx + bw / 2, by + bh + 6.5, 1, 1],
        ];
        const px = await sample(s, png, boxes);
        out[`focus-${premises}-${w}`] = { f, px };
        log(`[focus ${premises} ${w}] ${f.name}=${f.value} checked ${f.checked} ${f.outline} off ${f.offset} shadow ${f.shadow}`);
        log(`     left navy ${px[0].min} mint ${px[1].min} beyond ${px[2].max}/${px[3].max} | right navy ${px[4].min} mint ${px[5].min} beyond ${px[6].max}/${px[7].max} | top mint ${px[8].min} above ${px[9].max} | bottom mint ${px[10].min} below ${px[11].max}`);
      }
    }

    // 3. Cross-fade rule (deviation f): no-preference
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      await L.open(s, w, h, URL, { features: NP, wait: 2500 });
      await scrollScene(s);
      const tr = () => s.ev(`[...document.querySelectorAll('.hw-scene__img')].map(i=>getComputedStyle(i).transitionDuration).join(',')`);
      const op = () => s.ev(`[...document.querySelectorAll('.hw-scene__img')].map(i=>(+getComputedStyle(i).opacity).toFixed(2)).join(',')`);
      const idle = await tr();
      // premises change by mouse (pointer on the premises switch, not on the scene switch)
      const [px1, py1] = await s.ev(`(()=>{const r=document.querySelector('.hw-switch--premises .hw-switch__option:nth-child(2)').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];})()`);
      let premisesOps = [];
      if (py1 > 0 && py1 < h) { await mouse(s, 'mouseMoved', px1, py1); await mouse(s, 'mousePressed', px1, py1, 1); await mouse(s, 'mouseReleased', px1, py1); for (let i = 0; i < 4; i++) { premisesOps.push(await op()); await L.delay(60); } } else premisesOps = ['premises switch off screen; clicked via script'];
      // comparison change by mouse
      const [vx, vy] = await s.ev(`(()=>{const r=document.querySelector('.hw-switch--view .hw-switch__option:nth-child(2)').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];})()`);
      await mouse(s, 'mouseMoved', vx, vy); await L.delay(100);
      const hoverTr = await tr();
      await mouse(s, 'mousePressed', vx, vy, 1); await mouse(s, 'mouseReleased', vx, vy);
      const viewOps = []; for (let i = 0; i < 6; i++) { viewOps.push(await op()); await L.delay(50); }
      out[`fade-${w}`] = { idle, premisesOps, hoverTr, viewOps };
      log(`[fade ${w}] idle transition ${idle} | premises click opacities ${JSON.stringify(premisesOps)} | hover on view switch transition ${hoverTr} | view click opacities ${JSON.stringify(viewOps)}`);
    }
    // reduced motion: transition on the images while hovering the comparison switch
    await L.open(s, 1440, 900, URL, { features: RM, wait: 2500 }); await scrollScene(s);
    const [vx, vy] = await s.ev(`(()=>{const r=document.querySelector('.hw-switch--view .hw-switch__option:nth-child(2)').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];})()`);
    await mouse(s, 'mouseMoved', vx, vy); await L.delay(100);
    out.fadeReduced = await s.ev(`[...document.querySelectorAll('.hw-scene__img')].map(i=>getComputedStyle(i).transitionDuration).join(',')+' anims '+document.getAnimations().length+' pill '+getComputedStyle(document.querySelector('.hw-switch--view'),'::before').transitionDuration`);
    log(`[fade reduced 1440] ${out.fadeReduced}`);

    // 4. Failed media
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      await s.send('Network.setBlockedURLs', { urls: ['*cctv-scenes*'] });
      await L.open(s, w, h, URL, { features: RM, wait: 2500 });
      const r = await s.ev(`(()=>{const f=document.querySelector('.hw-scene');const v=s=>{const e=document.querySelector(s);return e&&e.getClientRects().length>0;};return {figure:f?getComputedStyle(f).display+' '+f.getAttribute('data-media'):'absent',h2:v('#cctv h2'),story:v('.hw-story'),premises:v('.hw-switch--premises'),view:v('.hw-switch--view'),action:v('.hw-cctv__actions .hw-action'),guide:v('.hw-text-link'),note:v('.hw-note'),overflow:document.documentElement.scrollWidth-innerWidth};})()`);
      await s.ev(`document.documentElement.style.scrollBehavior='auto';scrollTo(0,document.querySelector('.hw-cctv__head').getBoundingClientRect().top+scrollY-20)`); await L.delay(300);
      await L.shot(s, `dryrun-img-blocked-${w}.png`);
      await s.send('Network.setBlockedURLs', { urls: [] });
      out[`blocked-${w}`] = r;
      log(`[blocked ${w}] ${JSON.stringify(r)}`);
    }
    log('blocked list cleared:', JSON.stringify(await s.send('Network.setBlockedURLs', { urls: [] })));
  } finally { await s.close(); }
  fs.writeFileSync(`${L.OUT}/dryrun.json`, JSON.stringify(out, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
