// FEAT-008 Stage 5 (T-12): interaction states on the built /hardware (release build).
// Held-mouse hover and pressed values over CDP (design-lessons 010), keyboard focus rings, reduced and full motion,
// and the fallbacks: no :has() (CSSOM emulation), no backdrop-filter (CSSOM emulation), reduced transparency,
// forced colours, JavaScript off. Screenshots per state at 390 and 1440.
// Usage: node states.cjs <cdpPort>
const fs = require('fs');
const L = require('./lib.cjs');
const PORT = +process.argv[2];
const out = {};
const log = (...a) => console.log(...a.map(x => (typeof x === 'string' ? x : JSON.stringify(x))));

const RM = [{ name: 'prefers-reduced-motion', value: 'reduce' }];
const NP = [{ name: 'prefers-reduced-motion', value: 'no-preference' }];
const center = sel => `(()=>{document.documentElement.style.scrollBehavior='auto';const e=[...document.querySelectorAll('${sel}')].find(x=>x.getClientRects().length&&getComputedStyle(x).display!=='none');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];})()`;
const read = sel => `(()=>{const e=[...document.querySelectorAll('${sel}')].find(x=>x.getClientRects().length&&getComputedStyle(x).display!=='none');const c=getComputedStyle(e);const svg=e.querySelector('svg');const ch=e.querySelector('.hw-faq__chev');
 return {bg:c.backgroundColor,color:c.color,border:c.borderTopColor,transform:c.transform,deco:c.textDecorationLine+' '+c.textDecorationColor,svg:svg?getComputedStyle(svg).transform:null,chev:ch?getComputedStyle(ch).backgroundColor:null,span:(e.querySelector('span')?getComputedStyle(e.querySelector('span')).textDecorationLine:null)};})()`;
const mouse = (s, type, x, y, buttons = 0) => s.send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', buttons, clickCount: type === 'mouseMoved' ? 0 : 1 });

async function heldStates(s, w, h, features, tag) {
  await L.open(s, w, h, `${L.NEW}/hardware`, { features, wait: 2000 });
  const targets = {
    heroAction: '.hw-hero-action', heroQuiet: '.hw-hardware--quiet', chip: '.hw-chip',
    premisesHome: '.hw-switch--premises .hw-switch__option:nth-child(2)', cctvAction: '.hw-cctv__actions .hw-action',
    guide: '.hw-cctv__actions .hw-text-link', amc: '.hw-amc a', compAction: '#computers .hw-action', faq: '.hw-faq__item:nth-child(2) .hw-faq__q', cta: '.hw-cta',
  };
  const r = {};
  for (const [k, sel] of Object.entries(targets)) {
    await mouse(s, 'mouseMoved', 1, 1);
    const [x, y] = await s.ev(center(sel)); await L.delay(250);
    const rest = await s.ev(read(sel));
    await mouse(s, 'mouseMoved', x, y); await L.delay(350);
    const hover = await s.ev(read(sel));
    await mouse(s, 'mousePressed', x, y, 1); await L.delay(350);
    const pressed = await s.ev(read(sel));
    await mouse(s, 'mouseMoved', 2, 2, 1); await L.delay(50);
    await mouse(s, 'mouseReleased', 2, 2); await L.delay(150);
    r[k] = { rest, hover, pressed };
    log(`  [${tag} ${w}] ${k}: rest ${rest.bg} | hover ${hover.bg} ${hover.color} svg ${hover.svg} deco ${hover.deco}/${hover.span} chev ${hover.chev} | pressed ${pressed.bg} border ${pressed.border} transform ${pressed.transform}`);
  }
  return r;
}

async function focusWalk(s, w, h) {
  await L.open(s, w, h, `${L.NEW}/hardware`, { features: RM, wait: 2000 });
  await s.ev(`document.querySelector('.hw-hero .hw-label').setAttribute('tabindex','-1');document.querySelector('.hw-hero .hw-label').focus();document.querySelector('.hw-hero .hw-label').removeAttribute('tabindex')`);
  const rows = []; const seen = new Set();
  for (let i = 0; i < 40; i++) {
    await s.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await s.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await L.delay(60);
    const f = await s.ev(`(()=>{const a=document.activeElement;if(!a.closest('.hw-page'))return null;const t=a.matches('input')?a.closest('label'):a;const c=getComputedStyle(t);const r=t.getBoundingClientRect();
      return {txt:t.textContent.trim().slice(0,32),tag:a.tagName,outline:c.outlineStyle+' '+c.outlineWidth+' '+c.outlineColor,offset:c.outlineOffset,shadow:c.boxShadow,radius:c.borderRadius,top:+r.top.toFixed(0),y:+(r.top+scrollY).toFixed(0),headerB:+document.querySelector('body header').getBoundingClientRect().bottom.toFixed(0)};})()`);
    if (!f) { if (rows.length) break; continue; }
    const key = f.txt + f.y; if (seen.has(key)) break; seen.add(key); rows.push(f);
    if (/For my business|Request a quotation|CCTV and intercom$|Request itemized/.test(f.txt)) {
      const r = await s.ev(`(()=>{const a=document.activeElement;const t=a.matches('input')?a.closest('label'):a;const r=t.getBoundingClientRect();return [r.left,r.top,r.width,r.height,scrollY];})()`);
      const pad = 14;
      await L.shot(s, `focus-${f.txt.replace(/[^a-z]+/gi, '-').toLowerCase()}-${w}.png`, { clip: { x: Math.max(0, r[0] - pad), y: r[1] + r[4] - pad, width: Math.min(w, r[2] + pad * 2), height: r[3] + pad * 2, scale: 3 } });
    }
  }
  return rows;
}

async function motion(s, w, h) {
  const r = {};
  for (const [tag, feats] of [['reduce', RM], ['nopref', NP]]) {
    await L.open(s, w, h, `${L.NEW}/hardware`, { features: feats, wait: 2000 });
    const afterLoad = await s.ev('document.getAnimations().length');
    const trans = await s.ev(`(()=>{const g=(sel,pe)=>{const e=document.querySelector(sel);const c=getComputedStyle(e,pe);return c.transitionProperty+' '+c.transitionDuration+' '+c.transitionTimingFunction;};
      return {pill:g('.hw-switch--premises','::before'),seg:g('.hw-switch__option'),chip:g('.hw-chip'),heroAction:g('.hw-hero-action'),cta:g('.hw-cta'),chevSvg:g('.hw-faq__chev svg')};})()`);
    // scroll in steps and record every animation seen
    const seen = [];
    const H = await s.ev('document.documentElement.scrollHeight');
    for (let y = 0; y < H; y += Math.floor(h * 0.5)) {
      await s.ev(`scrollTo(0,${y})`); await L.delay(60);
      const a = await s.ev(`document.getAnimations().map(a=>{const t=a.effect.getTiming();const k=a.effect.getKeyframes();return {el:(a.effect.target.closest('section')||{}).className||'', id:(a.effect.target.closest('section')||{}).id||'',dur:t.duration,ease:t.easing,fill:t.fill,from:k[0]&&k[0].transform,o:k[0]&&k[0].opacity};})`);
      a.forEach(x => seen.push(JSON.stringify(x)));
    }
    // premises switch: transition during the pill move
    await s.ev('scrollTo(0,0)'); await L.delay(200);
    const [x, y2] = await s.ev(center('.hw-switch--premises .hw-switch__option:nth-child(2)'));
    await mouse(s, 'mouseMoved', x, y2); await mouse(s, 'mousePressed', x, y2, 1); await mouse(s, 'mouseReleased', x, y2);
    await L.delay(80);
    const mid = await s.ev(`getComputedStyle(document.querySelector('.hw-switch--premises'),'::before').transform`);
    await L.delay(500);
    const end = await s.ev(`getComputedStyle(document.querySelector('.hw-switch--premises'),'::before').transform`);
    r[tag] = { afterLoad, trans, animations: [...new Set(seen)], pillMid80ms: mid, pillEnd: end };
    log(`  [motion ${tag} ${w}] afterLoad ${afterLoad} anims ${JSON.stringify([...new Set(seen)])}`);
    log(`     transitions ${JSON.stringify(trans)} pill@80ms ${mid} end ${end}`);
  }
  return r;
}

// Emulate a browser without :has() / without backdrop-filter by rewriting the page stylesheet in CSSOM.
const EMULATE = mode => `(()=>{let n=0;for(const sh of document.styleSheets){let rules;try{rules=sh.cssRules;}catch{continue;}
  for(let i=rules.length-1;i>=0;i--){const r=rules[i];if(!(r instanceof CSSSupportsRule))continue;const c=r.conditionText;
   if('${mode}'==='nohas'){ if(/^selector\\(:has/.test(c)){sh.deleteRule(i);n++;} else if(/not selector\\(:has/.test(c)){const inner=[...r.cssRules].map(x=>x.cssText);sh.deleteRule(i);inner.forEach(t=>sh.insertRule(t,i));n++;} }
   if('${mode}'==='noglass'){ if(/not \\(\\(backdrop-filter/.test(c)){const inner=[...r.cssRules].map(x=>x.cssText);sh.deleteRule(i);inner.forEach(t=>sh.insertRule(t,i));n++;} }
  }}
  if('${mode}'==='noglass'){const st=document.createElement('style');st.textContent='.hw-page .hw-switch{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}';document.head.append(st);}
  return n;})()`;

async function fallbacks(s, w, h) {
  const r = {};
  const cctvShot = async name => {
    const y = await s.ev(`(document.querySelector('.hw-cctv__head').getBoundingClientRect().top+scrollY-20)`);
    await s.ev(`scrollTo(0,${y})`); await L.delay(300);
    await L.shot(s, `${name}-${w}.png`);
  };
  // no :has()
  await L.open(s, w, h, `${L.NEW}/hardware`, { features: RM, wait: 2000 });
  r.nohasRules = await s.ev(EMULATE('nohas'));
  r.nohas = await s.ev(`(()=>{const v=s=>[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return [e.textContent.trim().slice(0,40),+(r.top+scrollY).toFixed(0),+r.left.toFixed(0),+r.width.toFixed(0)];});
    return {switches:v('.hw-switch-group'),actions:v('.hw-cctv__actions .hw-action'),plans:v('.hw-plan .hw-tag'),guide:v('.hw-cctv__actions .hw-text-link'),notes:v('.hw-cctv__notes')};})()`);
  await cctvShot('state-nohas');
  log(`  [nohas ${w}] rules ${r.nohasRules} ${JSON.stringify(r.nohas)}`);
  // no backdrop-filter
  await L.open(s, w, h, `${L.NEW}/hardware`, { features: RM, wait: 2000 });
  r.noglassRules = await s.ev(EMULATE('noglass'));
  r.noglass = await s.ev(`(()=>{const c=getComputedStyle(document.querySelector('.hw-switch--premises'));return {bg:c.backgroundColor,bf:c.backdropFilter,label:getComputedStyle(document.querySelector('.hw-switch__option')).color};})()`);
  await cctvShot('state-noglass');
  log(`  [noglass ${w}] ${JSON.stringify(r.noglass)} rules ${r.noglassRules}`);
  // reduced transparency
  await L.open(s, w, h, `${L.NEW}/hardware`, { features: [...RM, { name: 'prefers-reduced-transparency', value: 'reduce' }], wait: 2000 });
  r.rtMatches = await s.ev(`matchMedia('(prefers-reduced-transparency: reduce)').matches`);
  r.rt = await s.ev(`(()=>{const c=getComputedStyle(document.querySelector('.hw-switch--premises'));return {bg:c.backgroundColor,bf:c.backdropFilter};})()`);
  log(`  [reduced-transparency ${w}] matches ${r.rtMatches} ${JSON.stringify(r.rt)}`);
  // forced colours
  await L.open(s, w, h, `${L.NEW}/hardware`, { features: [...RM, { name: 'forced-colors', value: 'active' }], wait: 2000 });
  r.fc = await s.ev(`(()=>{const o=[...document.querySelectorAll('.hw-switch--premises .hw-switch__option')].map(e=>{const c=getComputedStyle(e);return [e.textContent.trim(),c.borderTopWidth+' '+c.borderTopStyle+' '+c.borderTopColor];});return {matches:matchMedia('(forced-colors: active)').matches,opts:o,pill:getComputedStyle(document.querySelector('.hw-switch--premises'),'::before').display};})()`);
  await cctvShot('state-forced-colors');
  log(`  [forced ${w}] ${JSON.stringify(r.fc)}`);
  // JS off
  await s.send('Emulation.setScriptExecutionDisabled', { value: true });
  await L.open(s, w, h, `${L.NEW}/hardware`, { features: RM, wait: 1500 }).catch(() => {});
  r.jsoff = await s.send('Runtime.evaluate', { expression: '1' }).then(() => 'eval-ok').catch(e => String(e));
  await cctvShot('state-js-off');
  await s.send('Emulation.setScriptExecutionDisabled', { value: false });
  return r;
}

(async () => {
  const s = await L.launch(PORT);
  try {
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      out[w] = {};
      out[w].held = await heldStates(s, w, h, NP, 'nopref');
      out[w].heldReduced = await heldStates(s, w, h, RM, 'reduce');
      out[w].focus = await focusWalk(s, w, h);
      log(`  [focus ${w}] ${out[w].focus.length} stops`);
      out[w].focus.forEach(f => log(`     ${f.tag} "${f.txt}" ${f.outline} off ${f.offset} shadow ${f.shadow.slice(0, 40)} top ${f.top} (header ${f.headerB})`));
      out[w].motion = await motion(s, w, h);
      out[w].fallbacks = await fallbacks(s, w, h);
    }
  } finally { await s.close(); }
  fs.writeFileSync(`${L.OUT}/states.json`, JSON.stringify(out, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
