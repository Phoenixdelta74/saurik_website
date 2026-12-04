// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// In-page extractor for the FEAT-006 lower sections (P-06, P-07). Returns a JSON model.
module.exports = String.raw`(() => {
  const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const main = document.querySelector('main');
  const why = [...main.querySelectorAll('h2')].find((h) => /^Why businesses choose/.test(norm(h.textContent)));
  if (!why) return { error: 'why h2 not found' };
  let whySec = why.closest('section') || why;
  const lowerRoots = [];
  for (let el = whySec; el && el !== main; el = el.parentElement) {
    for (let s = el.nextElementSibling; s; s = s.nextElementSibling) lowerRoots.push(s);
  }
  const inLower = (n) => lowerRoots.some((r) => r === n || r.contains(n));
  const allLower = lowerRoots.flatMap((r) => [r, ...r.querySelectorAll('*')]);
  const sections = allLower.filter((n) => n.tagName === 'SECTION' && !allLower.some((p) => p !== n && p.tagName === 'SECTION' && p.contains(n)));
  const rect = (el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.left * 10) / 10, y: Math.round((r.top + scrollY) * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 }; };
  const extraText = (root) => {
    const parts = [];
    for (const el of [root, ...root.querySelectorAll('*')]) {
      for (const a of ['alt', 'title', 'aria-label']) if (el.hasAttribute && el.hasAttribute(a) && el.tagName !== 'title') parts.push(el.getAttribute(a));
      const lb = el.getAttribute && el.getAttribute('aria-labelledby');
      if (lb) lb.split(/\s+/).forEach((id) => { const t = document.getElementById(id); if (t) parts.push(t.textContent); });
      if (el.namespaceURI === 'http://www.w3.org/2000/svg' && ['title', 'desc', 'text'].includes(el.tagName)) parts.push(el.textContent);
    }
    return parts.map(norm).filter(Boolean);
  };
  const links = (root) => [...root.querySelectorAll('a, [role=link], [onclick], button')].map((a) => ({ tag: a.tagName, raw: a.getAttribute('href'), text: norm(a.innerText || a.textContent), ariaLabel: a.getAttribute('aria-label'), nudgeAvoid: a.hasAttribute('data-nudge-avoid'), rect: rect(a) }));
  const out = {
    url: location.href,
    title: document.title,
    description: document.querySelector('meta[name=description]')?.content || null,
    robots: document.querySelector('meta[name=robots]')?.content || null,
    canonical: document.querySelector('link[rel=canonical]')?.getAttribute('href') || null,
    lowerRootCount: lowerRoots.length,
    lowerRoots: lowerRoots.map((r) => r.tagName + '.' + (r.className || '')),
    sectionCount: sections.length,
    mainHeadings: [...main.querySelectorAll('h1,h2,h3,h4,h5,h6,[role=heading]')].map((h) => ({ tag: h.tagName, level: h.getAttribute('aria-level'), text: norm(h.textContent), lower: inLower(h) })),
    pageH1: document.querySelectorAll('h1').length,
    afterMain: (() => { const n = main.nextElementSibling; return n ? n.tagName + (n.getAttribute('role') ? '[role=' + n.getAttribute('role') + ']' : '') + '.' + (typeof n.className === 'string' ? n.className.slice(0, 60) : '') : null; })(),
    lastMainChildIsLower: (() => { let last = main.lastElementChild; return lowerRoots.includes(last) || lowerRoots.some((r) => r.contains(last)); })(),
    sections: sections.map((s, i) => {
      const h2s = [...s.querySelectorAll('h2')];
      const h2 = h2s[0];
      const pre = h2 ? [...s.querySelectorAll('*')].filter((n) => n !== h2 && !n.contains(h2) && (n.compareDocumentPosition(h2) & Node.DOCUMENT_POSITION_FOLLOWING) && n.children.length === 0 && norm(n.textContent)) : [];
      const label = pre[pre.length - 1] || null;
      const lcs = label ? getComputedStyle(label) : null;
      return {
        idx: i, id: s.id, cls: s.className, ariaLabelledby: s.getAttribute('aria-labelledby'),
        h2Count: h2s.length, h2: h2s.map((h) => norm(h.textContent)), h2Id: h2?.id || null, h2Rect: h2 ? rect(h2) : null,
        label: label ? { text: norm(label.textContent), tag: label.tagName, role: label.getAttribute('role'), ariaLevel: label.getAttribute('aria-level'), color: lcs.color, opacity: lcs.opacity, visibility: lcs.visibility, rect: rect(label), precedesH2: true } : null,
        h3: [...s.querySelectorAll('h3')].map((h) => { const nx = h.nextElementSibling; return { text: norm(h.textContent), next: nx ? norm(nx.innerText || nx.textContent) : null, link: h.querySelector('a')?.getAttribute('href') || null }; }),
        innerText: norm(s.innerText),
        textContent: norm(s.textContent),
        extra: extraText(s),
        links: links(s),
        svgs: [...s.querySelectorAll('svg')].map((v) => ({ il: v.getAttribute('data-illustration'), cls: v.getAttribute('class'), role: v.getAttribute('role'), ariaLabel: v.getAttribute('aria-label'), ariaHidden: v.getAttribute('aria-hidden') || (v.closest('[aria-hidden=true]') ? 'ancestor' : null), viewBox: v.getAttribute('viewBox'), width: v.getAttribute('width'), height: v.getAttribute('height'), aspect: getComputedStyle(v).aspectRatio, outerBytes: new TextEncoder().encode(v.outerHTML).length, inLink: !!v.closest('a,button'), caption: norm(v.closest('figure')?.querySelector('figcaption')?.textContent || '') || null, rect: rect(v), hasText: !!v.querySelector('text,title,desc'), hasRefs: /\b(href|xlink:href|id)=/.test(v.outerHTML) })),
        imgs: [...s.querySelectorAll('img, picture source')].map((im) => ({ src: im.getAttribute('src') || im.getAttribute('srcset'), alt: im.getAttribute('alt'), loading: im.getAttribute('loading'), decoding: im.getAttribute('decoding') })),
        bgImages: [...s.querySelectorAll('*'), s].map((n) => getComputedStyle(n).backgroundImage).filter((b) => b && b.includes('url(')),
        figcaptions: [...s.querySelectorAll('figcaption')].map((f) => norm(f.textContent)),
        lists: [...s.querySelectorAll('ol')].map((ol) => ({ role: ol.getAttribute('role'), listStyle: getComputedStyle(ol).listStyleType, items: [...ol.children].map((li) => ({ tag: li.tagName, text: norm(li.innerText), parts: [...li.querySelectorAll('*')].filter((n) => n.children.length === 0 && norm(n.textContent)).map((n) => norm(n.textContent)) })) })),
        quotes: s.querySelectorAll('blockquote, q').length,
        rect: rect(s),
        dataRise: [...s.querySelectorAll('[data-rise]')].length,
      };
    }),
  };
  return out;
})()`;
