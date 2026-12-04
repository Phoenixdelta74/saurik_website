// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// TC-17 (AC-17, FR-11, FR-16): geometry at 50 px scroll steps (inside viewport, no horizontal overflow, no intersection with
// hero actions/cards/WhatsApp launcher), text contrast >= 4.5:1, targets >= 44 px, hide at scrollY <= 48 (run "up")
// and after > innerHeight downward travel from the appearance position (run "down"). Fresh Chrome profile per run.
const L = require('./lib.cjs');
const CONTRAST = `(() => {
  const parse = (s) => { const m = s.match(/rgba?[(]([^)]+)[)]/); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const over = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const bgOf = (el) => { const layers = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { layers.push({ c, el: e.className || e.tagName }); if (c.a >= 1) break; } } let base = { r: 255, g: 255, b: 255, a: 1 }; for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i].c, base); return { base, layers: layers.map((l) => ({ el: String(l.el).slice(0, 40), a: l.c.a })) }; };
  const ratio = (el) => { const fg = parse(getComputedStyle(el).color); const { base, layers } = bgOf(el); const f = fg.a < 1 ? over(fg, base) : fg; const L1 = lum(f), L2 = lum(base); return { el: (el.getAttribute('aria-label') || el.textContent.trim()).slice(0, 40), color: getComputedStyle(el).color, bg: 'rgb(' + [base.r, base.g, base.b].map(Math.round).join(',') + ')', layers, ratio: Math.round(((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)) * 100) / 100, h: Math.round(el.getBoundingClientRect().height * 10) / 10, w: Math.round(el.getBoundingClientRect().width * 10) / 10 }; };
  const n = document.querySelector('.pv-nudge');
  return [n.querySelector('.pv-nudge__message'), ...n.querySelectorAll('button')].map(ratio);
})()`;
const GEO = `(()=>{const s=__qaSample();return {sy:s.sy,st:s.st,nr:s.nr,iw:s.iw,ih:s.ih,cw:s.cw,sw:s.sw,av:s.av,war:s.war}})()`;
const stepTo = (c, y) => c.ev(`(scrollTo({top:${y},behavior:'instant'}),new Promise(r=>setTimeout(()=>r(${GEO}),200)))`);
(async () => {
  const out = { tc: 'TC-17', url: L.URL, runs: [] };
  for (const [w, h] of L.WIDTHS) for (const dir of ['down', 'up']) {
    const mobile = w < 768; const b = await L.launch(); const c = await L.attach(b.port); out.browser = b.version;
    try {
      const env = await L.setup(c, { w, h, dpr: mobile ? 2 : 1, mobile });
      const appear = await L.bubble(c, w);
      await L.sleep(400);
      const r = { width: `${w}x${h}`, dir, env, appearT: appear.t, appearScrollY: appear.scrollY, steps: [] };
      if (dir === 'down') { r.contrast = await c.ev(CONTRAST); if (w === 360 || w === 1440) await L.shot(c, `tc17-${w}x${h}.png`); }
      r.steps.push(await c.ev(GEO));
      const Y0 = r.steps[0].sy; const ih = r.steps[0].ih;
      const ys = [];
      if (dir === 'down') { for (let y = Y0 + 50; y < Y0 + ih; y += 50) ys.push(y); ys.push(Y0 + ih, Y0 + ih + 1); }
      else { for (let y = Y0 - 50; y > 49; y -= 50) ys.push(y); ys.push(49, 48); }
      for (const y of ys) { const g = await stepTo(c, y); g.target = y; r.steps.push(g); if (g.st !== 'visible' && dir === 'down' && y < Y0 + ih) { /* early hide recorded */ } }
      const vis = r.steps.filter((s) => s.st === 'visible');
      const viol = vis.filter((s) => s.nr[0] < 0 || s.nr[1] < 0 || s.nr[2] > s.cw || s.nr[3] > s.ih || s.sw > s.cw || s.av.some((a) => L.inter(a, s.nr)) || L.inter(s.war, s.nr));
      const firstHidden = r.steps.find((s) => s.st !== 'visible');
      r.firstHiddenAt = firstHidden && { target: firstHidden.target, sy: firstHidden.sy, travel: firstHidden.sy - Y0 };
      r.geometryViolations = viol;
      r.checks = { geometry: viol.length === 0 && vis.length > 0 };
      if (dir === 'down') {
        const atIh = r.steps.find((s) => s.target === Y0 + ih); const past = r.steps.find((s) => s.target === Y0 + ih + 1);
        r.checks.visibleThroughTravelIh = !!atIh && atIh.st === 'visible' && atIh.sy === Y0 + ih;
        r.checks.hiddenPastIh = !!past && past.st !== 'visible' && past.sy === Y0 + ih + 1;
        r.checks.contrast45 = r.contrast.every((x) => x.ratio >= 4.5);
        r.checks.targets44 = r.contrast.slice(1).every((x) => x.h >= 44) && r.contrast[1].w >= 44;
      } else {
        const at49 = r.steps.find((s) => s.target === 49); const at48 = r.steps.find((s) => s.target === 48);
        r.checks.hiddenAt48 = !!at48 && at48.st !== 'visible' && at48.sy === 48;
        r.at49 = at49 && at49.st;
      }
      r.pass = Object.values(r.checks).every(Boolean);
      console.log(r.width, dir, r.pass ? 'PASS' : 'FAIL', JSON.stringify(r.checks), 'Y0', Y0, 'firstHidden', JSON.stringify(r.firstHiddenAt), dir === 'down' ? r.contrast.map((x) => `${x.el.slice(0, 12)}:${x.ratio}/${x.h}h`).join(' ') : 'at49=' + r.at49, 'cw/iw/sw', r.steps[0].cw, r.steps[0].iw, r.steps[0].sw);
      out.runs.push(r);
    } finally { await b.close(); }
  }
  out.pass = out.runs.every((r) => r.pass);
  L.writeJson('tc17-results.json', out); console.log('PASS', out.pass);
})().catch((e) => { console.error(e); process.exitCode = 1; });
