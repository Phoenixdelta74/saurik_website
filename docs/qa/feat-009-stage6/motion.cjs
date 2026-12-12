// TC-06, TC-07, TC-08, TC-08b, TC-10, TC-13, TC-14, TC-17 against the built /hardware/ (port 4330).
// Usage: node motion.cjs [tc06 tc07 tc08 tc08b tc10 tc13 tc14 tc17]
const { L, nothingMoves, decode, mouse, hoverPoint, outsidePoint, mat, angles } = require('./h.cjs');
const want = process.argv.slice(2); const on = k => !want.length || want.includes(k);
const SAMPLE = `(()=>{const g=s=>{const e=document.querySelector(s);return e?getComputedStyle(e):null};const pulses=[...document.querySelectorAll('.hw3d-pulse')].map(p=>{const c=getComputedStyle(p);return c.strokeDashoffset+'|'+c.opacity+'|'+getComputedStyle(p.parentNode).opacity});
 const leds=[...document.querySelectorAll('.hw3d-led')].slice(0,6).map(e=>getComputedStyle(e).opacity).join(',');
 return {idle:g('.hw3d-idle').transform,cam:g('.hw3d-sweep').transform,cone:g('.hw3d-cone').transform,scan:g('.hw3d-scan').transform+'|'+g('.hw3d-scan').opacity,leds,pulses,tilt:g('.hw3d-tilt').transform,t:Math.round(performance.now())}})()`;
const RUNNING = `(${L.HERO_ANIMS}).filter(a=>a.state==='running').map(a=>a.name+'@'+a.tgt)`;
async function fresh(s, w, h, extra = {}) {
  await L.reset(s); await s.addInit(L.INSTR);
  if (extra.media) await s.send('Emulation.setEmulatedMedia', { media: '', features: extra.media });
  if (extra.touch) await s.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  if (!extra.touch) await mouse(s, 2, 2); // park the pointer outside the hero (header area)
  const t0 = await L.go(s, L.NEW + '/hardware/', { w, h, mobile: !!extra.mobile || w < 1024 });
  return t0;
}
(async () => {
  const s = await L.launch(); const out = { browser: s.browser };
  const animEvents = []; s.on(m => { if (m.method === 'Animation.animationStarted') animEvents.push({ name: m.params.animation.name, type: m.params.animation.type, src: m.params.animation.source && { delay: m.params.animation.source.delay, dur: m.params.animation.source.duration, it: m.params.animation.source.iterations }, start: m.params.animation.startTime, wall: Date.now() }); });
  try {
    await s.send('Animation.enable');
    if (on('tc06')) {
      out.tc06 = {};
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        animEvents.length = 0; await fresh(s, w, h);
        await L.delay(2500);
        const anims = await s.ev(L.HERO_ANIMS);
        const fin = anims.filter(a => a.iters === 1 && a.start !== null);
        const entranceStart = Math.min(...fin.map(a => a.start));
        const ends = fin.map(a => ({ name: a.name, tgt: a.tgt, absEnd: Math.round(a.start + a.end), fromEntrance: Math.round(a.start + a.end - entranceStart) }));
        const nav = await s.ev(`(()=>{const n=performance.getEntriesByType('navigation')[0];return {dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd)}})()`);
        const waitTo = Math.max(0, entranceStart + 5000 - await s.ev('performance.now()')); await L.delay(waitTo);
        const at5 = await s.ev(RUNNING); const at5tr = await s.ev("document.getAnimations().filter(a=>a instanceof CSSTransition&&a.playState==='running'&&a.effect.target.closest('.hw-hero')).map(a=>a.transitionProperty+'@'+a.effect.target.getAttribute('class')+' endRel='+Math.round(a.startTime+a.effect.getComputedTiming().endTime-"+entranceStart+"))");
        const t6 = Math.max(0, nav.load + 6000 - await s.ev('performance.now()')); await L.delay(t6);
        const at6 = await s.ev(RUNNING); const nm = await nothingMoves(s, 'tc06-rest');
        const evBefore = await s.ev('__qa.ev.filter(e=>e.hero&&e.type==="animationstart").length');
        // step 4: scroll out/back, simulated hidden/visible
        await s.ev(`scrollTo({top:document.querySelector('.hw-hero').getBoundingClientRect().bottom+scrollY+20,behavior:'instant'})`); await L.delay(700);
        await s.ev(`scrollTo({top:0,behavior:'instant'})`); await L.delay(700);
        await s.ev(`(()=>{Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'});Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))})()`); await L.delay(700);
        await s.ev(`(()=>{delete document.visibilityState;delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))})()`); await L.delay(1500);
        const evAfter = await s.ev('__qa.ev.filter(e=>e.hero&&e.type==="animationstart")');
        const finiteNames = new Set(fin.map(a => a.name));
        const replay = evAfter.slice(evBefore).filter(e => finiteNames.has(e.name));
        const kinds = { fade: fin.some(a => /fade|world/.test(a.name)), rise: fin.filter(a => /rise/.test(a.name)).length, draw: fin.filter(a => /draw/.test(a.name)).length, pulseOnce: fin.filter(a => /pulse-once/.test(a.name)).length, sheen: fin.filter(a => /sheen/.test(a.name)).length };
        out.tc06[w] = { at5tr, nav, entranceStart: Math.round(entranceStart), ends, maxFromEntrance: Math.max(...ends.map(e => e.fromEntrance)), maxAbs: Math.max(...ends.map(e => e.absEnd)), at5, at6, nm, replay, kinds, cdpAnimStarted: animEvents.length };
        console.log('tc06', w, JSON.stringify({ es: out.tc06[w].entranceStart, maxFrom: out.tc06[w].maxFromEntrance, maxAbs: out.tc06[w].maxAbs, at5: at5.length, at6: at6.length, nm: nm.pass, replay: replay.length, kinds }));
      }
    }
    if (on('tc07')) {
      out.tc07 = {};
      for (const [w, h] of [[1440, 900], [360, 640]]) {
        const H1 = `(()=>{const c=getComputedStyle(document.querySelector('main h1'));return {color:c.color,fill:c.webkitTextFillColor,bg:c.backgroundImage,clip:c.backgroundClip||c.webkitBackgroundClip,bgPos:c.backgroundPosition}})()`;
        const clipOf = `(()=>{const r=document.querySelector('main h1').getBoundingClientRect();return {x:r.left,y:r.top+scrollY,width:r.width,height:r.height,scale:1}})()`;
        await fresh(s, w, h); await L.delay(300);
        const sheen = (await s.ev(`document.querySelector('main h1').getAnimations({subtree:true}).map(a=>{const t=a.effect.getComputedTiming();return {name:a.animationName,it:t.iterations,end:t.endTime,state:a.playState}})`));
        await L.delay(6000);
        const sheen6 = await s.ev(`document.querySelector('main h1').getAnimations({subtree:true}).map(a=>({name:a.animationName,state:a.playState}))`);
        const st = await s.ev(H1); const imgOn = (await s.send('Page.captureScreenshot', { format: 'png', clip: await s.ev(clipOf) })).data;
        await L.reset(s); await s.send('Emulation.setScriptExecutionDisabled', { value: true });
        await L.go(s, L.NEW + '/hardware/', { w, h, mobile: w < 1024 }); await L.delay(1000);
        const stOff = await s.ev(H1); const imgOff = (await s.send('Page.captureScreenshot', { format: 'png', clip: await s.ev(clipOf) })).data;
        await s.send('Emulation.setScriptExecutionDisabled', { value: false });
        await L.reset(s, L.OLD); await L.go(s, L.OLD + '/hardware/', { w, h, mobile: w < 1024 }); await L.delay(1500);
        const stOld = await s.ev(H1); const imgOld = (await s.send('Page.captureScreenshot', { format: 'png', clip: await s.ev(clipOf) })).data;
        const diff = (a, b) => { const A = decode(a), B = decode(b); if (A.width !== B.width || A.height !== B.height) return { size: [A.width, A.height, B.width, B.height] }; let max = 0, n = 0; for (let i = 0; i < A.data.length; i++) { const d = Math.abs(A.data[i] - B.data[i]); if (d > max) max = d; if (d > 2) n++; } return { max, over2: n }; };
        out.tc07[w] = { sheen, sheen6, st, stOff, stOld, onVsOff: diff(imgOn, imgOff), onVsOld: diff(imgOn, imgOld) };
        console.log('tc07', w, JSON.stringify(out.tc07[w]).slice(0, 900));
      }
    }
    if (on('tc08')) {
      out.tc08 = {};
      for (const [w, h] of [[1440, 900], [1024, 768]]) {
        await fresh(s, w, h); await L.delay(6000);
        const hov = await s.ev(`matchMedia('(hover: hover) and (pointer: fine)').matches`);
        const before = await nothingMoves(s, 'tc08-no-pointer');
        const [x, y] = await hoverPoint(s); await mouse(s, x, y);
        await L.delay(500); const a = await s.ev(SAMPLE); await L.delay(3000); const b = await s.ev(SAMPLE);
        const anims = await s.ev(L.HERO_ANIMS); const inf = anims.filter(q => q.iters === null || q.iters === Infinity || q.iters === 'Infinity' || q.iters > 1e9);
        const changed = { idle: a.idle !== b.idle, cam: a.cam !== b.cam, cone: a.cone !== b.cone, scan: a.scan !== b.scan, leds: a.leds !== b.leds, pulses: a.pulses.map((p, i) => p !== b.pulses[i]) };
        const pulseTimings = [...new Set(inf.filter(q => q.name === 'hw3d-pulse').map(q => q.dur + '/' + q.delay))];
        const props = [...new Set(inf.flatMap(q => q.props))];
        out.tc08[w] = { hov, before, a, b, changed, infRunning: inf.filter(q => q.state === 'running').length, infTotal: inf.length, pulseTimings, props, iters: [...new Set(anims.map(q => String(q.iters)))] };
        console.log('tc08', w, JSON.stringify({ hov, before: before.pass, changed, infRunning: out.tc08[w].infRunning, infTotal: inf.length, pulseTimings, props }));
        await mouse(s, 2, 2);
      }
    }
    if (on('tc08b')) {
      out.tc08b = {};
      for (const [w, h] of [[390, 844], [1440, 900]]) {
        await fresh(s, w, h, { touch: true, mobile: true, media: [{ name: 'prefers-reduced-motion', value: 'no-preference' }, { name: 'forced-colors', value: 'none' }, { name: 'hover', value: 'none' }, { name: 'pointer', value: 'coarse' }] });
        await L.delay(300); const startedEntrance = (await s.ev(L.HERO_ANIMS)).filter(a => a.state === 'running').length;
        await L.delay(5700);
        const mm = await s.ev(`({hover:matchMedia('(hover: hover)').matches,fine:matchMedia('(pointer: fine)').matches,coarse:matchMedia('(pointer: coarse)').matches})`);
        const n1 = await nothingMoves(s, 'tc08b-after-entrance');
        const [x, y] = await s.ev(`(()=>{const r=document.querySelector('.hw3d-stage').getBoundingClientRect();return [r.x+r.width/2,Math.min(innerHeight-5,r.y+r.height/2)]})()`);
        await s.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await L.delay(80);
        await s.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await L.delay(300);
        const attrs = await s.ev(`[...document.querySelector('.hw-hero').attributes].map(a=>a.name).join(',')`);
        const n2 = await nothingMoves(s, 'tc08b-after-tap');
        out.tc08b[w] = { mm, startedEntrance, n1, n2, attrs };
        console.log('tc08b', w, JSON.stringify({ mm, startedEntrance, n1: n1.pass, n2: n2.pass, n2r: n2.running, attrs }));
      }
    }
    if (on('tc10')) {
      out.tc10 = {};
      for (const [w, h] of [[1440, 900], [1024, 768]]) {
        const r = {};
        await fresh(s, w, h); await L.delay(6000);
        const rest = await s.ev(SAMPLE);
        const [x, y] = await hoverPoint(s); const [ox, oy] = await outsidePoint(s);
        await mouse(s, x, y); await L.delay(100); const enter100 = await s.ev(SAMPLE);
        r.startJump = { rest: angles(rest.idle), at100: angles(enter100.idle) };
        await L.delay(3900);
        const leaveRun = async () => {
          const pre = await s.ev(SAMPLE); await mouse(s, ox, oy); const tLeave = Date.now();
          const samples = [];
          for (let i = 0; i < 20; i++) { const q = await s.ev(`(()=>{const x=${SAMPLE};x.run=${RUNNING};return x})()`); q.dt = Date.now() - tLeave; samples.push(q); await L.delay(100); }
          const firstZero = samples.find(q => q.run.length === 0);
          const post = samples[0];
          const wait = Math.max(0, 1200 - (Date.now() - tLeave)); await L.delay(wait);
          const nm = await nothingMoves(s, 'tc10-after-leave');
          const frozen = await s.ev(SAMPLE);
          return { pre: angles(pre.idle), post: angles(post.idle), frozen: angles(frozen.idle), preIdle: pre.idle, frozenIdle: frozen.idle, restIdle: rest.idle, freezeMs: firstZero ? firstZero.dt : null, runAt: samples.map(q => q.dt + ':' + q.run.length).join(' '), pulseOpacity: samples.map(q => q.pulses.map(p => p.split('|')[2]).join('/')).filter((v, i) => i % 3 === 0), nm };
        };
        r.leave1 = await leaveRun();
        await mouse(s, x, y); await L.delay(3000); const reRun = (await s.ev(RUNNING)).length; r.reenterRunning = reRun;
        r.leave2 = await leaveRun();
        // variant (b): enter during the entrance, leave at ~3 s
        await fresh(s, w, h);
        await L.delay(1200); await mouse(s, x, y); await L.delay(1500); await mouse(s, ox, oy);
        await L.delay(300); const anims = await s.ev(L.HERO_ANIMS); const fin = anims.filter(a => a.iters === 1);
        const es = Math.min(...fin.map(a => a.start)); const maxFrom = Math.max(...fin.map(a => a.start + a.end - es));
        await L.delay(4500);
        r.variantB = { maxFromEntrance: Math.round(maxFrom), nm: await nothingMoves(s, 'tc10b'), errs: await s.ev('__qa.errs') };
        out.tc10[w] = r;
        console.log('tc10', w, JSON.stringify({ startJump: r.startJump, l1: { pre: r.leave1.pre, post: r.leave1.post, frozen: r.leave1.frozen, freezeMs: r.leave1.freezeMs, nm: r.leave1.nm.pass, runAt: r.leave1.runAt }, reRun, l2: { freezeMs: r.leave2.freezeMs, nm: r.leave2.nm.pass, pre: r.leave2.pre, post: r.leave2.post }, vB: { m: r.variantB.maxFromEntrance, nm: r.variantB.nm.pass, e: r.variantB.errs } }));
        await mouse(s, 2, 2);
      }
    }
    if (on('tc13')) {
      out.tc13 = {};
      for (const [w, h] of [[1440, 900], [1024, 768]]) {
        await fresh(s, w, h); await L.delay(6000);
        const hov = await s.ev(`matchMedia('(hover: hover) and (pointer: fine)').matches`);
        const tilt = async () => angles(await s.ev(mat('.hw3d-tilt')));
        const res = { hov, rest: await tilt(), rawRest: await s.ev(mat('.hw3d-tilt')) };
        const st = await s.ev(`(()=>{const r=document.querySelector('.hw3d-stage').getBoundingClientRect();const h=document.querySelector('.hw-hero').getBoundingClientRect();return {l:r.left+2,t:r.top+2,r:r.right-2,b:r.bottom-2,hl:h.left+2,hr:h.right-2,hm:(h.top+h.bottom)/2}})()`);
        const pos = { sceneLT: [st.l, st.t], sceneRB: [st.r, st.b], heroL: [st.hl, st.hm], heroR: [st.hr, st.hm] };
        res.pos = {};
        for (const [k, [x, y]] of Object.entries(pos)) {
          await mouse(s, x, y); const tr = [];
          for (let i = 0; i < 15; i++) { await L.delay(100); tr.push(await tilt()); }
          const steps = tr.slice(1).map((q, i) => Math.hypot(q.rx - tr[i].rx, q.ry - tr[i].ry));
          res.pos[k] = { final: tr[tr.length - 1], first: tr[0], maxStep: Math.max(...steps), total: Math.hypot(tr[tr.length - 1].rx - res.rest.rx, tr[tr.length - 1].ry - res.rest.ry) };
        }
        // outside hero (inside page)
        const [ox, oy] = await outsidePoint(s); await mouse(s, ox, oy); await L.delay(2000); res.outsideHero = await tilt();
        // leave the page: move to the top-left corner then outside the viewport
        await mouse(s, 300, 300); await L.delay(1500); res.beforeLeave = await tilt();
        await mouse(s, -20, -20); await L.delay(2000); res.afterLeavePage = await tilt();
        const leaveEvt = await s.ev(`window.__qa_leave||null`);
        const r0 = await s.ev('__qa.raf'); await L.delay(1000); const r1 = await s.ev('__qa.raf'); res.rafSettled = r1 - r0;
        res.leaveEvt = leaveEvt;
        out.tc13[w] = res;
        console.log('tc13', w, JSON.stringify(res));
      }
    }
    if (on('tc14')) {
      out.tc14 = {};
      const tilt = async () => angles(await s.ev(mat('.hw3d-tilt')));
      // (a) touch
      await fresh(s, 1440, 900, { touch: true, mobile: true, media: [{ name: 'prefers-reduced-motion', value: 'no-preference' }, { name: 'forced-colors', value: 'none' }, { name: 'hover', value: 'none' }, { name: 'pointer', value: 'coarse' }] });
      await L.delay(6000);
      { const a0 = await tilt(); const r0 = await s.ev('__qa.raf'); const st = await s.ev(`(()=>{const r=document.querySelector('.hw3d-stage').getBoundingClientRect();return [r.left+10,r.top+10,r.right-10,r.bottom-10]})()`);
        await s.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: st[0], y: st[1] }] });
        for (let i = 1; i <= 8; i++) { await s.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: st[0] + (st[2] - st[0]) * i / 8, y: st[1] + (st[3] - st[1]) * i / 8 }] }); await L.delay(40); }
        await s.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await L.delay(1500);
        const a1 = await tilt(); const r1 = await s.ev('__qa.raf');
        const r2 = await s.ev('__qa.raf'); await L.delay(1500); const r3 = await s.ev('__qa.raf');
        out.tc14.touch = { a0, a1, rafDuring: r1 - r0, rafIdle: r3 - r2, mm: await s.ev(`matchMedia('(hover: hover) and (pointer: fine)').matches`) }; }
      // (c) reduced motion
      await fresh(s, 1440, 900, { media: [{ name: 'prefers-reduced-motion', value: 'reduce' }, { name: 'forced-colors', value: 'none' }] });
      await L.delay(3000);
      { const a0 = await tilt(); const r0 = await s.ev('__qa.raf'); const st = await s.ev(`(()=>{const r=document.querySelector('.hw3d-stage').getBoundingClientRect();return [r.left+10,r.top+10,r.right-10,r.bottom-10]})()`);
        for (let i = 0; i <= 8; i++) { await mouse(s, st[0] + (st[2] - st[0]) * i / 8, st[1] + (st[3] - st[1]) * i / 8); await L.delay(40); }
        await L.delay(1500); const a1 = await tilt(); const r1 = await s.ev('__qa.raf');
        const r2 = await s.ev('__qa.raf'); await L.delay(1500); const r3 = await s.ev('__qa.raf');
        out.tc14.reduce = { a0, a1, rafDuring: r1 - r0, rafIdle: r3 - r2 }; }
      console.log('tc14', JSON.stringify(out.tc14));
    }
    if (on('tc17')) {
      out.tc17 = {};
      for (const [w, h] of [[1440, 900], [1024, 768]]) {
        const r = {};
        await fresh(s, w, h); await L.delay(6000);
        const [x, y] = await hoverPoint(s); await mouse(s, x, y); await L.delay(1500);
        r.hoverRunning = (await s.ev(RUNNING)).length;
        const evB = await s.ev('__qa.ev.filter(e=>e.hero&&e.type==="animationstart").map(e=>e.name)');
        await s.ev(`scrollTo({top:document.querySelector('.hw-hero').getBoundingClientRect().bottom+scrollY+20,behavior:'instant'})`); await mouse(s, x + 1, y);
        await L.delay(500); const o1 = await s.ev(SAMPLE); const run1 = await s.ev(RUNNING); await L.delay(1000); const o2 = await s.ev(SAMPLE);
        r.offscreen = { running: run1.length, runningNames: run1, transitions: await s.ev("document.getAnimations().filter(a=>a instanceof CSSTransition&&a.playState===\"running\"&&a.effect.target.closest(\".hw-hero\")).map(a=>a.transitionProperty+\"@\"+a.effect.target.getAttribute(\"class\")+\":\"+a.effect.getComputedTiming().duration)"), idleSame: o1.idle === o2.idle, camSame: o1.cam === o2.cam, attrs: await s.ev(`[...document.querySelector('.hw-hero').attributes].map(a=>a.name).join(',')`) };
        await s.ev(`scrollTo({top:0,behavior:'instant'})`); await mouse(s, x, y); await L.delay(600);
        const b1 = await s.ev(SAMPLE); await L.delay(1000); const b2 = await s.ev(SAMPLE);
        r.back = { running: (await s.ev(RUNNING)).length, idleChanged: b1.idle !== b2.idle };
        // simulated hidden tab with the mouse still over the hero
        await s.ev(`(()=>{Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'});Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))})()`);
        await L.delay(500); const h1 = await s.ev(SAMPLE); const hr = await s.ev(RUNNING); await L.delay(1000); const h2 = await s.ev(SAMPLE);
        r.hiddenSim = { running: hr.length, idleSame: h1.idle === h2.idle };
        await s.ev(`(()=>{delete document.visibilityState;delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))})()`); await L.delay(600);
        const v1 = await s.ev(SAMPLE); await L.delay(1000); const v2 = await s.ev(SAMPLE);
        r.visibleAgain = { running: (await s.ev(RUNNING)).length, idleChanged: v1.idle !== v2.idle };
        // real background-tab check (supporting): open and activate a second tab
        try {
          const tgt = await (await fetch(`http://127.0.0.1:${s.port}/json/new?about:blank`, { method: 'PUT' })).json();
          await fetch(`http://127.0.0.1:${s.port}/json/activate/${tgt.id}`); await L.delay(800);
          const vs = await s.ev('document.visibilityState'); const rr = await s.ev(RUNNING); const q1 = await s.ev(SAMPLE); await L.delay(1000); const q2 = await s.ev(SAMPLE);
          r.realBackground = { visibilityState: vs, running: rr.length, idleSame: q1.idle === q2.idle };
          await fetch(`http://127.0.0.1:${s.port}/json/close/${tgt.id}`); await L.delay(800);
          r.realForeground = { visibilityState: await s.ev('document.visibilityState') };
        } catch (e) { r.realBackground = 'ERR ' + e.message; }
        const evA = await s.ev('__qa.ev.filter(e=>e.hero&&e.type==="animationstart").map(e=>e.name)');
        r.newStarts = evA.slice(evB.length).filter(n => !/^hw3d-(pulse|led|idle-turn|cam-sweep|cone-sweep|scan)$/.test(n));
        out.tc17[w] = r;
        console.log('tc17', w, JSON.stringify(r));
        await mouse(s, 2, 2);
      }
    }
  } catch (e) { out.error = String(e.stack || e); console.error(e); }
  finally { out.left = await s.close(); L.save(`motion-${want.join('-') || 'all'}.json`, out); console.log('left', out.left); }
})();
