// FEAT-008 Stage 6 round 2 on B1 (and B0 where compared): DEF-02 retest (animate() wrapper), DES-01 hero regression
// (360-1440 incl. 1024-1180), TC-13, TC-15, TC-18, TC-30, TC-33, TC-34, TC-35. Output: r2/r2-b1.json + screenshots.
const L = require('./lib.cjs');
const VIS = `const vis=(e)=>{if(!e)return false;const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;for(let n=e;n&&n.nodeType===1;n=n.parentElement){const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0)return false;}return true;};`;
const ANIMATE_LOG = `window.__an=[];(()=>{const o=Element.prototype.animate;Element.prototype.animate=function(k,t){window.__an.push({cls:(this.className||this.tagName).toString().slice(0,40),dur:typeof t==='number'?t:(t&&t.duration),at:Math.round(performance.now()),y:Math.round(scrollY)});return o.apply(this,arguments)}})();`;
const PARSE = (c) => (c.match(/[\d.]+/g) || []).map(Number);
const blend = (fg, bg) => { const a = fg[3] ?? 1; return [0, 1, 2].map((i) => fg[i] * a + bg[i] * (1 - a)); };

(async () => {
  const c = await L.open(); const res = { browser: c.browser.version };
  const step = async (name, fn) => { try { res[name] = await fn(); } catch (e) { res[name] = { error: String(e.stack || e).slice(0, 500) }; } };

  // A. DEF-02: log every animate() call; instant 400 px steps with 150 ms pauses.
  await step('def02', async () => {
    const out = {};
    for (const pref of ['no-preference', 'reduce']) for (const [w, h] of [[390, 800], [1024, 900], [1440, 900]]) {
      await L.fresh(c, { w, h, features: [{ name: 'prefers-reduced-motion', value: pref }] }); await L.addInit(c, ANIMATE_LOG);
      await L.nav(c, L.B1 + '/hardware', 1200);
      const atLoad = await c.ev('window.__an.length'); const blocks = await c.ev(`document.querySelectorAll('[data-rise]').length`);
      const H = await c.ev('document.documentElement.scrollHeight'); let sampled = 0;
      for (let y = 400; y <= H; y += 400) { await c.ev(`window.scrollTo({top:${y},behavior:'instant'})`); sampled += await c.ev(`document.getAnimations().filter(a=>a.effect&&a.effect.target&&a.effect.target.matches&&a.effect.target.matches('[data-rise]')).length`); await L.sleep(150); }
      await L.sleep(500);
      out[`${pref} ${w}`] = { riseBlocks: blocks, callsAtLoad: atLoad, calls: await c.ev('window.__an'), riseAnimationsSampledRunning: sampled, finalOpacity: await c.ev(`[...document.querySelectorAll('[data-rise]')].map(e=>getComputedStyle(e).opacity+'/'+getComputedStyle(e).transform).join(',')`) };
    }
    return out;
  });

  // B. DES-01 hero regression across widths.
  await step('hero', async () => {
    const out = {};
    for (const [w, h] of [[360, 800], [390, 800], [768, 900], [1023, 900], [1024, 900], [1100, 900], [1180, 900], [1280, 900], [1440, 900]]) {
      await L.fresh(c, { w, h }); await L.nav(c, L.B1 + '/hardware', 1200); await c.ev('document.fonts.ready.then(()=>1)');
      const r = await c.ev(`(()=>{${VIS}const wrap=document.querySelector('.hw-hero .hw-wrap');const s=getComputedStyle(wrap);const jump=document.querySelector('.hw-jump');const lab=document.querySelector('.hw-jump__label');const h1=document.querySelector('#hw-title');const acts=document.querySelector('.hw-hero-actions');const chips=[...document.querySelectorAll('.hw-chip')];
        const R=e=>{const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top+scrollY),Math.round(b.width),Math.round(b.height)]};
        const hero=document.querySelector('.hw-hero');const texts=[...hero.querySelectorAll('h1,p,a,span')].filter(vis);let overlaps=0;for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++){const A=texts[i],B=texts[j];if(A.contains(B)||B.contains(A))continue;const a=A.getBoundingClientRect(),b=B.getBoundingClientRect();if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)overlaps++}
        return {cols:s.gridTemplateColumns,display:s.display,labelVisible:vis(lab),labelText:lab&&lab.textContent,navLabelledby:jump.getAttribute('aria-labelledby'),navAriaLabel:jump.getAttribute('aria-label'),
          h1:R(h1),actions:R(acts),jump:R(jump),chips:chips.map(R),heroH:Math.round(hero.getBoundingClientRect().height),cctvH2Top:Math.round(document.querySelector('#hw-cctv-heading').getBoundingClientRect().top),
          scrollW:document.documentElement.scrollWidth,iw:innerWidth,overlaps,chipsRightOfH1:chips.every(ch=>ch.getBoundingClientRect().left>h1.getBoundingClientRect().left+10)}})()`);
      if ([360, 1024, 1180, 1440].includes(w)) await L.shot(c, `r2/hero-${w}.png`);
      out[w] = r;
    }
    await L.fresh(c, { w: 1440, h: 900 }); await L.nav(c, L.B1 + '/hardware', 1200);
    out.axNav = (await c.cmd('Accessibility.getFullAXTree')).nodes.filter((n) => n.role?.value === 'navigation').map((n) => n.name?.value);
    // Tab order through the hero at 1440 (left column actions, then right-column chips).
    const seq = []; for (let i = 0; i < 12; i++) { await L.key(c, 'Tab'); await L.sleep(80); const a = await c.ev(`(()=>{const a=document.activeElement;return a.closest('main')?a.textContent.trim().slice(0,30):null})()`); if (a) seq.push(a); if (seq.length >= 5) break; }
    out.heroTabOrder1440 = seq;
    return out;
  });

  // C. TC-13 / TC-34 on B1: no backdrop-filter emulation, forced colours, grayscale.
  await step('tc13_34', async () => {
    const out = {};
    for (const [w, h] of [[390, 800], [1440, 900]]) {
      for (const mode of ['normal', 'nobackdrop', 'forced']) {
        await L.fresh(c, { w, h, features: mode === 'forced' ? [{ name: 'forced-colors', value: 'active' }] : [] }); await L.nav(c, L.B1 + '/hardware#cctv', 1500);
        if (mode === 'nobackdrop') await c.ev(`(()=>{const s=document.createElement('style');s.textContent='.hw-switch{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}';document.head.appendChild(s)})()`);
        const read = async () => c.ev(`(()=>{const ls=[...document.querySelectorAll('#cctv .hw-switch--premises label')];const sw=document.querySelector('#cctv .hw-switch--premises');const pill=getComputedStyle(sw,'::before');return {track:getComputedStyle(sw).backgroundColor+' bf:'+getComputedStyle(sw).backdropFilter,pill:pill.display+' '+pill.borderTopColor+' '+pill.borderTopWidth+' '+pill.backgroundImage.slice(0,60),labels:ls.map(l=>{const s=getComputedStyle(l);return {t:l.textContent.trim(),checked:l.querySelector('input').checked,color:s.color,bg:s.backgroundColor,border:s.borderTopWidth+' '+s.borderTopStyle+' '+s.borderTopColor,weight:s.fontWeight}}),actions:[...document.querySelectorAll('#cctv a.hw-action')].filter(a=>getComputedStyle(a).display!=='none').map(a=>a.textContent.trim())}})()`);
        const a = await read(); await L.shot(c, `r2/tc13-${mode}-${w}-business.png`);
        await L.clickSel(c, '#cctv label.hw-switch__option:nth-of-type(2)'); await L.sleep(300);
        const b = await read(); await L.shot(c, `r2/tc13-${mode}-${w}-home.png`);
        // Keyboard operability in this mode.
        await c.ev(`document.querySelector('#cctv input[value=home]').focus()`); await L.key(c, 'ArrowLeft'); await L.sleep(200);
        const kb = await c.ev(`document.querySelector('#cctv input:checked').value`);
        out[`${mode} ${w}`] = { business: a, home: b, arrowLeftChecked: kb };
      }
      // Grayscale screenshot (TC-34).
      await L.fresh(c, { w, h }); await L.nav(c, L.B1 + '/hardware#cctv', 1500);
      await c.ev(`document.documentElement.style.filter='grayscale(1)'`); await L.shot(c, `r2/tc34-grayscale-${w}-business.png`);
      await L.clickSel(c, '#cctv label.hw-switch__option:nth-of-type(2)'); await L.sleep(300); await L.shot(c, `r2/tc34-grayscale-${w}-home.png`);
    }
    return out;
  });

  // D. TC-15 fonts.
  await step('tc15', async () => {
    const out = {};
    for (const blocked of [[], ['*InterVariable-latin.woff2*']]) {
      await L.fresh(c, { w: 1440, h: 900, blocked }); const net = L.netlog(c); await L.nav(c, L.B1 + '/hardware', 3500);
      const { root } = await c.cmd('DOM.getDocument', { depth: -1 });
      const fam = {};
      for (const sel of ['#hw-title', '#hw-cctv-heading', '.hw-story', '.hw-intro', '.hw-action span', '.hw-faq__q span']) {
        const { nodeId } = await c.cmd('DOM.querySelector', { nodeId: root.nodeId, selector: sel }); if (!nodeId) continue;
        const r = await c.cmd('CSS.getPlatformFontsForNode', { nodeId }); fam[sel] = r.fonts.map((f) => f.familyName + ':' + f.glyphCount).join(',');
      }
      out[blocked.length ? 'blocked' : 'normal'] = { fontRequests: net.all().filter((r) => /InterVariable/.test(r.url)).map((r) => r.url.replace(L.B1, '') + ' ' + (r.status || r.failed)), platformFonts: fam,
        fontsStatus: await c.ev(`[...document.fonts].filter(f=>/Inter Variable/.test(f.family)).map(f=>f.status).join(',')`), h1Visible: await c.ev(`getComputedStyle(document.querySelector('#hw-title')).visibility+' '+document.querySelector('#hw-title').getBoundingClientRect().height`),
        preloadWarnings: c.console.filter((m) => /preload/i.test(m.text)).map((m) => m.text) };
    }
    return out;
  });

  // E. TC-18 side-by-side computed styles, / vs /hardware.
  await step('tc18', async () => {
    const props = ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'lineHeight', 'color', 'backgroundColor', 'backgroundImage', 'borderTopColor', 'borderTopWidth', 'borderLeftColor', 'borderRadius', 'minHeight', 'boxShadow', 'paddingLeft'];
    const pick = (sel) => `(()=>{const e=[...document.querySelectorAll(${JSON.stringify(sel)})].find(e=>e.getBoundingClientRect().width>0);if(!e)return null;const s=getComputedStyle(e);const o={sel:${JSON.stringify(sel)},text:e.textContent.trim().slice(0,30)};for(const p of ${JSON.stringify(props)})o[p]=s[p];return o})()`;
    const out = {};
    for (const [w, h] of [[1440, 900], [390, 800]]) {
      await L.fresh(c, { w, h }); await L.nav(c, L.B1 + '/', 1500);
      const home = { h2: await c.ev(pick('.lower h2')), action: await c.ev(`(()=>{const e=[...document.querySelectorAll('.lower a')].find(a=>/Request a hardware quote/.test(a.textContent));if(!e)return null;const s=getComputedStyle(e);const o={text:e.textContent.trim(),cls:e.className};for(const p of ${JSON.stringify(props)})o[p]=s[p];return o})()`), panel: await c.ev(pick('.lower-panel')), chip: await c.ev(pick('.lower-chip')) };
      await L.nav(c, L.B1 + '/hardware', 1500);
      const hw = { h2: await c.ev(pick('#hw-computers-heading')), action: await c.ev(pick('a.hw-action')), panel: await c.ev(pick('.hw-panel')), chip: await c.ev(pick('a.hw-chip')), premisesTrack: await c.ev(pick('.hw-switch--premises')) };
      const diff = {};
      for (const k of ['h2', 'action', 'panel', 'chip']) { diff[k] = []; if (!home[k] || !hw[k]) { diff[k].push('missing ' + (!home[k] ? 'home' : 'hw')); continue; } for (const p of props) if (home[k][p] !== hw[k][p]) diff[k].push(`${p}: home ${home[k][p]} | hw ${hw[k][p]}`); }
      out[w] = { home, hw, diff };
    }
    return out;
  });

  // F. TC-30 contrast scan (WCAG formula) in both premises states, plus non-text values.
  await step('tc30', async () => {
    const out = {};
    for (const [w, h] of [[390, 800], [1440, 900]]) for (const prem of ['business', 'home']) {
      await L.fresh(c, { w, h }); await L.nav(c, L.B1 + '/hardware', 1500);
      if (prem === 'home') { await L.clickSel(c, '#cctv label.hw-switch__option:nth-of-type(2)'); await L.sleep(300); }
      const items = await c.ev(`(()=>{${VIS}const out=[];for(const e of document.querySelectorAll('main *')){if(!vis(e))continue;if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;if(e.closest('.hw-sr-only'))continue;const s=getComputedStyle(e);
        const bgs=[];let gradient=null;for(let n=e;n;n=n.parentElement){const t=getComputedStyle(n);bgs.push(t.backgroundColor);if(t.backgroundImage!=='none'&&!gradient)gradient=t.backgroundImage.slice(0,40);const m=t.backgroundColor.match(/[\\d.]+/g);if(m&&(m.length<4||+m[3]===1))break}
        out.push({t:e.textContent.trim().slice(0,40),color:s.color,size:parseFloat(s.fontSize),weight:+s.fontWeight,bgs,gradient,opacity:s.opacity})}return out})()`);
      const res2 = items.map((it) => {
        let bg = [255, 255, 255]; const chain = it.bgs.map(PARSE).reverse();
        for (const b of chain) if (b.length >= 3) bg = blend(b.length === 4 ? b : [...b, 1], bg);
        const fg = blend(PARSE(it.color).length === 4 ? PARSE(it.color) : [...PARSE(it.color), 1], bg);
        const ratio = L.contrast(fg.map(Math.round), bg.map(Math.round)); const large = it.size >= 24 || (it.size >= 18.66 && it.weight >= 700);
        return { t: it.t, ratio: +ratio.toFixed(2), need: large ? 3 : 4.5, size: it.size, gradient: it.gradient };
      });
      out[`${prem} ${w}`] = { count: res2.length, failures: res2.filter((x) => x.ratio < x.need), min: res2.reduce((m, x) => (x.ratio < m.ratio ? x : m), { ratio: 99 }) };
    }
    const nt = (a, b) => +L.contrast(a, b).toFixed(2);
    out.nonText = { focus224c88_vs_canvas: nt([34, 76, 136], [247, 249, 248]), focus_vs_white: nt([34, 76, 136], [255, 255, 255]), focus_vs_tint: nt([34, 76, 136], [237, 243, 253]), darkFocus9fd9cf_vs_12283e: nt([159, 217, 207], [18, 40, 62]),
      pillBorder2456a6_vs_trackOnCanvas: nt([36, 86, 166], blend([255, 255, 255, 0.6], [247, 249, 248])), actionBorderC5d5ed_vs_white: nt([197, 213, 237], [255, 255, 255]), actionFillEdf3fd_vs_canvas: nt([237, 243, 253], [247, 249, 248]),
      chipIllustrationWorstCase_muted_on_white90_over_black: nt([77, 96, 113], blend([255, 255, 255, 0.9], [0, 0, 0])) };
    return out;
  });

  // G. TC-33 network B0 vs B1.
  await step('tc33', async () => {
    const out = {};
    for (const [tag, o] of [['B0', L.B0], ['B1', L.B1]]) for (const [w, h, thr] of [[1440, 900, false], [390, 800, true]]) {
      await L.fresh(c, { w, h, origin: o }); const net = L.netlog(c);
      if (thr) await c.cmd('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
      await L.nav(c, o + '/hardware', thr ? 4000 : 1500);
      const H = await c.ev('document.documentElement.scrollHeight'); for (let y = 0; y <= H; y += 600) { await c.ev(`window.scrollTo({top:${y},behavior:'instant'})`); await L.sleep(100); } await L.sleep(1500);
      const all = net.all(); const origins = [...new Set(all.map((r) => { try { return new URL(r.url).origin; } catch { return r.url.slice(0, 20); } }))];
      out[`${tag} ${w}`] = { origins, urls: all.map((r) => r.url.replace(o, '').replace(/index-[\w-]+\./, 'index-X.') + ' ' + (r.status || r.failed)).sort() };
    }
    for (const w of [1440, 390]) { const a = new Set(out[`B0 ${w}`].urls), b = new Set(out[`B1 ${w}`].urls); out[`diff ${w}`] = { onlyB1: [...b].filter((x) => !a.has(x)), onlyB0: [...a].filter((x) => !b.has(x)), newOrigins: out[`B1 ${w}`].origins.filter((x) => !out[`B0 ${w}`].origins.includes(x)) }; }
    return out;
  });

  // H. TC-35 shell on /hardware, B1 vs B0.
  await step('tc35', async () => {
    const out = {};
    for (const [tag, o] of [['B0', L.B0], ['B1', L.B1]]) {
      const r = {}; out[tag] = r;
      // Desktop nav at 1440 from /.
      await L.fresh(c, { w: 1440, h: 900, origin: o }); await L.nav(c, o + '/', 1500);
      r.desktopNavLink = await c.ev(`(()=>{const a=[...document.querySelectorAll('header nav[aria-label="Main navigation"] a')].find(a=>a.getAttribute('href')==='/hardware');if(!a)return null;a.click();return a.textContent.trim()})()`); await L.sleep(1500);
      r.afterDesktopNav = await c.ev('location.pathname+" | "+document.title');
      // Compact menu at 360 and 1024, keyboard.
      for (const [w, h] of [[360, 800], [1024, 900]]) {
        await L.fresh(c, { w, h, origin: o }); await L.nav(c, o + '/', 1500);
        let found = false; for (let i = 0; i < 15; i++) { await L.key(c, 'Tab'); await L.sleep(60); if (await c.ev(`document.activeElement.getAttribute('aria-label')==='Open navigation menu'`)) { found = true; break; } }
        await L.key(c, 'Enter'); await L.sleep(500);
        const opened = await c.ev(`({expanded:document.querySelector('[aria-label="Open navigation menu"]').getAttribute('aria-expanded'),focus:document.activeElement.getAttribute('aria-label')||document.activeElement.textContent.trim().slice(0,20),hasHardware:!!document.querySelector('nav[aria-label="Mobile navigation"] a[href="/hardware"]')})`);
        await L.key(c, 'Escape'); await L.sleep(400);
        const closed = await c.ev(`({expanded:document.querySelector('[aria-label="Open navigation menu"]').getAttribute('aria-expanded'),focus:document.activeElement.getAttribute('aria-label'),menuVisible:(()=>{const n=document.querySelector('nav[aria-label="Mobile navigation"]');return !!(n&&n.getBoundingClientRect().width&&getComputedStyle(n).visibility!=='hidden')})()})`);
        await L.key(c, 'Enter'); await L.sleep(500);
        let reached = null; for (let i = 0; i < 30; i++) { await L.key(c, 'Tab'); await L.sleep(50); if (await c.ev(`document.activeElement.getAttribute('href')==='/hardware'`)) { reached = i + 1; break; } }
        await L.key(c, 'Enter'); await L.sleep(1500);
        r['menu' + w] = { menuButtonReached: found, opened, closedByEsc: closed, tabsToHardwareLink: reached, landed: await c.ev('location.pathname') };
      }
      // Widgets on /hardware.
      await L.fresh(c, { w: 1440, h: 900, origin: o }); await L.addInit(c, `window.__open=[];window.open=function(u){window.__open.push(u);return null};document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href*="wa.me"]');if(a){window.__open.push('a:'+a.href);e.preventDefault()}},true);`);
      await L.nav(c, o + '/hardware', 1500); await c.ev('scrollTo(0,1500)'); await L.sleep(800);
      const btns = await c.ev(`[...document.querySelectorAll('button[aria-label]')].filter(b=>!b.closest('main')&&!b.closest('header')).map(b=>b.getAttribute('aria-label'))`);
      await c.ev(`document.querySelector('[aria-label="Chat on WhatsApp with SAURIK IT"]')?.click()`); await L.sleep(500);
      const waState = { open: await c.ev('window.__open.slice()'), labels: await c.ev(`[...document.querySelectorAll('aside[aria-label="WhatsApp quick contact"] [aria-label]')].map(b=>b.getAttribute('aria-label'))`) };
      await c.ev(`document.querySelector('[aria-label="Close WhatsApp chat"],[aria-label="Close WhatsApp chat popup"]')?.click()`); await L.sleep(300);
      await c.ev(`document.querySelector('[aria-label="Open AI Voice and Chat Assistant"]')?.click()`); await L.sleep(800);
      const chatOpen = await c.ev(`(()=>{const d=document.querySelector('[aria-label="Saurik AI Advisor"]');return !!(d&&d.getBoundingClientRect().width)})()`);
      await L.key(c, 'Escape'); await L.sleep(500);
      const chatAfterEsc = await c.ev(`(()=>{const d=document.querySelector('[aria-label="Saurik AI Advisor"]');return !!(d&&d.getBoundingClientRect().width)})()`);
      r.widgets = { btns, waState, chatOpen, chatAfterEsc, waOpens: await c.ev('window.__open.slice()') };
      r.console = c.console.filter((m) => /error|warn/i.test(m.type)).map((m) => m.text.slice(0, 120) + (m.url ? ' @' + m.url.replace(o, '') : ''));
      r.exceptions = c.exceptions.slice();
    }
    return out;
  });

  L.write('r2/r2-b1.json', res); await c.close(); console.log('done', Object.keys(res).map((k) => k + (res[k] && res[k].error ? ':ERR' : ':ok')).join(' '));
})();
