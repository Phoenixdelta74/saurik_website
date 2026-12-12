// FEAT-008 Stage 6: TC-10 (keyboard CCTV controls, AX tree, targets), TC-17 (focus style + tab order), TC-25 (FAQ keys).
// usage: node keyboard.cjs [origin] [tag]
const L = require('./lib.cjs');
const ORIGIN = process.argv[2] || L.B1; const TAG = process.argv[3] || 'b1';

const ACTIVE = `(()=>{const a=document.activeElement;if(!a||a===document.body)return {tag:'BODY'};const t=a.tagName==='INPUT'?a.closest('label'):a;const s=getComputedStyle(a);const ts=getComputedStyle(t);
 const r=t.getBoundingClientRect();const hd=document.querySelector('header');const hb=hd?hd.getBoundingClientRect().bottom:0;
 const cx=r.left+r.width/2,cy=r.top+r.height/2;const hit=document.elementFromPoint(Math.min(Math.max(cx,0),innerWidth-1),Math.min(Math.max(cy,0),innerHeight-1));
 const covered=hit&&!(t===hit||t.contains(hit)||hit.contains(t))?(hit.tagName+'.'+hit.className.toString().slice(0,40)):null;
 return {tag:a.tagName,type:a.type||null,value:a.value||null,checked:a.checked??null,text:(t.textContent||a.getAttribute('aria-label')||'').trim().slice(0,45),href:a.getAttribute('href'),
  inMain:!!a.closest('main'),dark:!!a.closest('.hw-section--dark'),
  outline:{el:s.outlineStyle+' '+s.outlineWidth+' '+s.outlineColor+' off '+s.outlineOffset,label:t!==a?(ts.outlineStyle+' '+ts.outlineWidth+' '+ts.outlineColor+' off '+ts.outlineOffset):null,boxShadow:(t!==a?ts:s).boxShadow},
  rect:{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)},docY:Math.round(r.top+scrollY),headerBottom:Math.round(hb),underHeader:r.top<hb-1,offscreen:r.bottom<0||r.top>innerHeight,covered}})()`;

(async () => {
  const c = await L.open(); const res = { browser: c.browser.version, origin: ORIGIN, runs: {} };
  try {
    for (const [w, h] of [[1440, 900], [390, 800]]) {
      const run = {}; res.runs[w] = run;
      run.state0 = await L.fresh(c, { w, h, origin: ORIGIN });
      await L.nav(c, ORIGIN + '/hardware', 1500);
      // Forward tab walk through the whole page until focus reaches the footer after main.
      const seq = []; let leftMain = false;
      for (let i = 0; i < 140; i++) {
        await L.key(c, 'Tab'); await L.sleep(120);
        const a = await c.ev(ACTIVE); seq.push(a);
        if (seq.some((s) => s.inMain) && !a.inMain && a.tag !== 'BODY') { leftMain = true; break; }
      }
      run.forward = seq; run.leftMain = leftMain;
      // Backward walk from the first element after main.
      const back = [];
      for (let i = 0; i < 80; i++) { await L.key(c, 'Tab', true); await L.sleep(100); const a = await c.ev(ACTIVE); back.push(a); if (back.some((s) => s.inMain) && !a.inMain) break; }
      run.backward = back;
      // Premises radios by keyboard.
      await L.nav(c, ORIGIN + '/hardware', 1200);
      await c.ev(`document.querySelector('#cctv input[value=business]').focus({preventScroll:false})`);
      // Ensure keyboard-modality: Shift+Tab then Tab back onto the radio.
      await L.key(c, 'Tab', true); await L.key(c, 'Tab'); await L.sleep(150);
      run.radioFocus = await c.ev(ACTIVE);
      await L.key(c, 'ArrowRight'); await L.sleep(300);
      run.afterArrowRight = await c.ev(ACTIVE);
      run.actionAfterRight = await c.ev(`[...document.querySelectorAll('#cctv a.hw-action')].filter(a=>a.offsetParent).map(a=>a.getAttribute('href'))`);
      await L.key(c, 'ArrowLeft'); await L.sleep(300);
      run.afterArrowLeft = await c.ev(ACTIVE);
      run.actionAfterLeft = await c.ev(`[...document.querySelectorAll('#cctv a.hw-action')].filter(a=>a.offsetParent).map(a=>a.getAttribute('href'))`);
      await L.key(c, 'ArrowDown'); await L.sleep(300); run.afterArrowDown = await c.ev(ACTIVE);
      await L.key(c, 'Space'); await L.sleep(300); run.afterSpace = await c.ev(ACTIVE);
      // Tab from the radio group to the action, then guide; Enter activates.
      await L.key(c, 'Tab'); await L.sleep(150); run.tabToAction = await c.ev(ACTIVE);
      await L.key(c, 'Tab'); await L.sleep(150); run.tabToGuide = await c.ev(ACTIVE);
      await L.key(c, 'Tab', true); await L.sleep(150);
      const loaded = c.once('Page.loadEventFired', 10000).catch(() => null);
      await L.key(c, 'Enter'); await L.sleep(1500); await loaded;
      run.enterOnActionUrl = await c.ev('location.pathname+location.search');
      run.contactSelected = await c.ev(`(()=>{const m=document.querySelector('main');return {checked:[...m.querySelectorAll('input:checked')].map(i=>(i.closest('label')||{}).textContent?.trim()||i.value),selects:[...m.querySelectorAll('select')].map(s=>s.name+'='+s.value),pressed:[...m.querySelectorAll('[aria-pressed=true],[aria-checked=true]')].map(b=>b.textContent.trim().slice(0,40))}})()`);
      await L.nav(c, ORIGIN + '/hardware', 1200);
      await c.ev(`document.querySelector('#cctv a.hw-text-link').focus()`);
      const l2 = c.once('Page.loadEventFired', 10000).catch(() => null);
      await L.key(c, 'Enter'); await L.sleep(1500); await l2;
      run.enterOnGuideUrl = await c.ev('location.pathname');
      // AX tree of the premises group.
      await L.nav(c, ORIGIN + '/hardware', 1200);
      const { nodes } = await c.cmd('Accessibility.getFullAXTree');
      run.ax = nodes.filter((n) => ['radio', 'radiogroup', 'group'].includes(n.role?.value) || (n.role?.value === 'button' && /\?$/.test(n.name?.value || '')))
        .map((n) => ({ role: n.role.value, name: n.name?.value, ignored: n.ignored, props: (n.properties || []).filter((p) => ['checked', 'expanded', 'focusable'].includes(p.name)).map((p) => p.name + '=' + p.value.value).join(',') }));
      // FAQ keyboard: Enter then Space on each question.
      run.faq = [];
      for (let i = 0; i < 4; i++) {
        await c.ev(`document.querySelector('#hw-faq-q-${i}').focus()`);
        const s0 = await c.ev(`(()=>{const b=document.querySelector('#hw-faq-q-${i}'),a=document.querySelector('#hw-faq-a-${i}');return b.getAttribute('aria-expanded')+'/'+(a.hidden||getComputedStyle(a).display==='none'?'hidden':'shown')})()`);
        await L.key(c, 'Enter'); await L.sleep(250);
        const s1 = await c.ev(`(()=>{const b=document.querySelector('#hw-faq-q-${i}'),a=document.querySelector('#hw-faq-a-${i}');return b.getAttribute('aria-expanded')+'/'+(a.hidden||getComputedStyle(a).display==='none'?'hidden':'shown')})()`);
        await L.key(c, 'Space'); await L.sleep(250);
        const s2 = await c.ev(`(()=>{const b=document.querySelector('#hw-faq-q-${i}'),a=document.querySelector('#hw-faq-a-${i}');return b.getAttribute('aria-expanded')+'/'+(a.hidden||getComputedStyle(a).display==='none'?'hidden':'shown')})()`);
        run.faq.push({ q: i, initial: s0, afterEnter: s1, afterSpace: s2 });
      }
      const ax2 = (await c.cmd('Accessibility.getFullAXTree')).nodes;
      run.faqAnswersInAx = ax2.filter((n) => !n.ignored && /site discussion or assessment|Remote viewing can be considered|Brand, model, condition, included|The scope may include hardware/.test(n.name?.value || '')).map((n) => n.name.value.slice(0, 40));
      run.console = c.console.filter((x) => !/_vercel\/insights|Vercel Web Analytics/.test(x.text + (x.url || ''))); run.exceptions = c.exceptions.slice();
    }
    // Target sizes at every V5 width.
    res.targets = {};
    for (const [w, h] of L.V5) {
      await L.fresh(c, { w, h, origin: ORIGIN }); await L.nav(c, ORIGIN + '/hardware', 1200);
      res.targets[w] = await c.ev(`(()=>{const out=[];for(const e of document.querySelectorAll('main a, main button, main label')){const r=e.getBoundingClientRect();if(!r.width)continue;const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')continue;if(r.width<44||r.height<44)out.push({t:e.tagName,text:e.textContent.trim().slice(0,40),w:Math.round(r.width),h:Math.round(r.height)})}return out})()`);
      res.targets[w + '_labels'] = await c.ev(`[...document.querySelectorAll('#cctv label.hw-switch__option')].map(l=>{const r=l.getBoundingClientRect();return Math.round(r.width)+'x'+Math.round(r.height)})`);
    }
  } catch (e) { res.error = String(e.stack || e); }
  L.write(`keyboard-${TAG}.json`, res);
  await c.close();
  console.log(res.error ? 'ERROR ' + res.error : 'ok');
})();
