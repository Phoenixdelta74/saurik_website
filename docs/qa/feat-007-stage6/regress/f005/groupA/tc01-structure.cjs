// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-01: background layer structure, animations, keyframes, hit testing and z-order at 5 widths.
// Usage: node docs/qa/feat-005-stage6/groupA/tc01-structure.cjs   (ORIGIN env optional)
const L = require('./lib.cjs');

(async () => {
  const results = []; let port = 9601;
  for (const [w, h] of L.WIDTHS) {
    const b = await L.launch(port++);
    try {
      const c = await L.connect(port - 1);
      const state = await L.reset(c, { w, h });
      await L.nav(c);
      const r = await c.ev(`(async()=>{
        for(let i=0;i<30&&!document.querySelector('.living-bg[data-state]');i++) await new Promise(r=>setTimeout(r,100));
        const layer=document.querySelector('.living-bg');
        const cs=getComputedStyle(layer);
        const anims=layer.getAnimations({subtree:true}).map(a=>{const t=a.effect.getTiming();const kf=a.effect.getKeyframes();
          const props=[...new Set(kf.flatMap(k=>Object.keys(k)))];
          return {name:a.animationName,target:a.effect.target.className,playState:a.playState,duration:t.duration,iterations:t.iterations===Infinity?'Infinity':t.iterations,direction:t.direction,props,keyframes:kf}});
        const targets=[...document.querySelectorAll('.hero a, .hero button, .hero .division-card')];
        const hits=targets.map(el=>{const rc=el.getBoundingClientRect();const x=rc.x+rc.width/2,y=rc.y+rc.height/2;
          const inView=y>=0&&y<innerHeight&&x>=0&&x<innerWidth;
          if(!inView){scrollTo({top:Math.max(0,scrollY+rc.y-innerHeight/2),behavior:'instant'});}
          const r2=el.getBoundingClientRect();const cx=r2.x+r2.width/2,cy=r2.y+r2.height/2;
          const top=document.elementFromPoint(cx,cy);const stack=document.elementsFromPoint(cx,cy);
          const res={el:(el.className||el.tagName)+' '+(el.getAttribute('href')||''),x:Math.round(cx),y:Math.round(cy),scrolledTo:scrollY,
            hit:top?(top.className&&top.className.baseVal!==undefined?top.tagName:top.className||top.tagName):null,
            ok:!!top&&(top===el||el.contains(top)),layerInStack:stack.findIndex(e=>layer===e||layer.contains(e)),targetInStack:stack.findIndex(e=>e===el||el.contains(e))};
          scrollTo({top:0,behavior:'instant'});return res});
        // text elements: layer must be below text in stacking at text centre
        const texts=[...document.querySelectorAll('.hero h1, .hero .intro p, .hero .division-card__label, .hero .division-card__line, .hero .hero-strip li')].map(el=>{const rc=el.getBoundingClientRect();const cx=rc.x+rc.width/2,cy=rc.y+rc.height/2;
          if(cy<0||cy>=innerHeight) return {el:el.tagName+'.'+el.className,offscreen:true};
          const st=document.elementsFromPoint(cx,cy);const li=st.findIndex(e=>layer===e||layer.contains(e));const ti=st.findIndex(e=>e===el||el.contains(e));
          return {el:el.tagName+'.'+el.className,textIndex:ti,layerIndex:li,layerBelow:li===-1||(ti!==-1&&ti<li)}});
        const stage=layer.parentElement;
        return {hydrated:!!layer.dataset.state,dataState:layer.dataset.state,ariaHidden:layer.getAttribute('aria-hidden'),pointerEvents:cs.pointerEvents,zIndex:cs.zIndex,position:cs.position,
          stageIsolation:getComputedStyle(stage).isolation,stageZ:getComputedStyle(stage).zIndex,heroZ:getComputedStyle(document.querySelector('.hero')).zIndex,
          fieldCount:layer.querySelectorAll('.living-bg__field').length,childCount:layer.children.length,anims,hits,texts,scrollY}
      })()`);
      await L.shot(c, `tc01-${w}x${h}.png`);
      const checks = {
        ariaHidden: r.ariaHidden === 'true', pointerNone: r.pointerEvents === 'none', fields2or3: r.fieldCount >= 2 && r.fieldCount <= 3,
        atLeastOneAnim: r.anims.length >= 1, allRunning: r.anims.every((a) => a.playState === 'running'),
        durations: r.anims.every((a) => a.duration >= 20000 && a.duration <= 40000), infinite: r.anims.every((a) => a.iterations === 'Infinity'),
        propsOnly: r.anims.every((a) => a.props.every((p) => ['transform', 'opacity', 'offset', 'easing', 'composite', 'computedOffset'].includes(p))),
        hitsOk: r.hits.every((x) => x.ok), layerBelowText: r.texts.every((t) => t.offscreen || t.layerBelow),
      };
      results.push({ width: w, height: h, browser: b.version, reset: state, pass: Object.values(checks).every(Boolean), checks, ...r });
      console.log(w, h, JSON.stringify(checks), r.anims.map((a) => `${a.name}:${a.duration}:${a.playState}`).join(' '), 'hits', r.hits.length);
    } finally { await b.close(); }
  }
  L.write('tc01-results.json', { origin: L.ORIGIN, date: new Date().toISOString(), results });
})().catch((e) => { console.error(e); process.exitCode = 1; });
