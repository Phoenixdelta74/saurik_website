// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// FEAT-006 stage 6 r2: TC-32 step 3. Code points used in the lower-section text vs the cmap of the built
// InterVariable-latin.woff2. No dependencies: WOFF2 header + table directory parsed by hand, the compressed stream
// decompressed with node:zlib brotli, and the cmap table (never transformed in WOFF2) read as format 4 / 12.
// Text source: the pre-rendered homepage-preview.html, lower wrapper ([data-homepage-lower]) only, all text nodes
// plus alt / aria-label / title attribute values, HTML entities decoded. (Hydrated text equals SSR text, TC-34.)
// Usage: node r2-tc32-cmap.cjs <build dir>
const fs = require('node:fs'); const path = require('node:path'); const zlib = require('node:zlib');
const dir = process.argv[2];
const font = fs.readFileSync(path.join(dir, 'fonts', 'InterVariable-latin.woff2'));
if (font.toString('ascii', 0, 4) !== 'wOF2') throw new Error('not woff2');
const numTables = font.readUInt16BE(12); const totalCompressed = font.readUInt32BE(20);
const KNOWN = ['cmap','head','hhea','hmtx','maxp','name','OS/2','post','cvt ','fpgm','glyf','loca','prep','CFF ','VORG','EBDT','EBLC','gasp','hdmx','kern','LTSH','PCLT','VDMX','vhea','vmtx','BASE','GDEF','GPOS','GSUB','EBSC','JSTF','MATH','CBDT','CBLC','COLR','CPAL','SVG ','sbix','acnt','avar','bdat','bloc','bsln','cvar','fdsc','feat','fmtx','fvar','gvar','hsty','just','lcar','mort','morx','opbd','prop','trak','Zapf','Silf','Glat','Gloc','Feat','Sill'];
let off = 48; const readBase128 = () => { let v = 0; for (let i = 0; i < 5; i++) { const b = font[off++]; v = (v << 7) | (b & 0x7f); if (!(b & 0x80)) return v >>> 0; } throw new Error('base128'); };
const tables = []; let streamOff = 0;
for (let i = 0; i < numTables; i++) {
  const flags = font[off++]; const tagIdx = flags & 0x3f; let tag;
  if (tagIdx === 63) { tag = font.toString('ascii', off, off + 4); off += 4; } else tag = KNOWN[tagIdx];
  const ver = (flags >> 6) & 3; const origLength = readBase128();
  const transformed = (tag === 'glyf' || tag === 'loca') ? ver === 0 : ver !== 0;
  const transformLength = transformed ? readBase128() : origLength;
  tables.push({ tag, origLength, transformLength, transformed, streamOff }); streamOff += transformLength;
}
const data = zlib.brotliDecompressSync(font.subarray(off, off + totalCompressed));
const cm = tables.find((t) => t.tag === 'cmap'); const cmap = data.subarray(cm.streamOff, cm.streamOff + cm.origLength);
const cps = new Set(); const nSub = cmap.readUInt16BE(2); const subs = [];
for (let i = 0; i < nSub; i++) { const p = cmap.readUInt16BE(4 + i * 8), e = cmap.readUInt16BE(6 + i * 8), o = cmap.readUInt32BE(8 + i * 8); const fmt = cmap.readUInt16BE(o); subs.push({ p, e, fmt });
  if (fmt === 4) { const segX2 = cmap.readUInt16BE(o + 6); const ends = o + 14, starts = ends + segX2 + 2, deltas = starts + segX2, ro = deltas + segX2;
    for (let s = 0; s < segX2 / 2; s++) { const end = cmap.readUInt16BE(ends + 2 * s), start = cmap.readUInt16BE(starts + 2 * s), delta = cmap.readInt16BE(deltas + 2 * s), rOff = cmap.readUInt16BE(ro + 2 * s);
      for (let c = start; c <= end && c !== 0xffff; c++) { let g; if (rOff === 0) g = (c + delta) & 0xffff; else { g = cmap.readUInt16BE(ro + 2 * s + rOff + 2 * (c - start)); if (g) g = (g + delta) & 0xffff; } if (g) cps.add(c); } } }
  if (fmt === 12) { const n = cmap.readUInt32BE(o + 12); for (let k = 0; k < n; k++) { const s = cmap.readUInt32BE(o + 16 + 12 * k), e2 = cmap.readUInt32BE(o + 20 + 12 * k), g = cmap.readUInt32BE(o + 24 + 12 * k); for (let c = s; c <= e2; c++) if (g + (c - s)) cps.add(c); } } }
// Lower-section text from SSR HTML.
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const start = html.indexOf('data-homepage-lower'); const tagStart = html.lastIndexOf('<', start);
// Walk to the matching close of the wrapper element.
const tagName = /^<(\w+)/.exec(html.slice(tagStart))[1]; let depth = 0; let i = tagStart; const re = new RegExp(`<(/?)${tagName}\\b[^>]*>`, 'g'); re.lastIndex = tagStart; let m; let end = -1;
while ((m = re.exec(html))) { if (m[1]) { depth--; if (depth === 0) { end = re.lastIndex; break; } } else if (!m[0].endsWith('/>')) depth++; }
const frag = html.slice(tagStart, end);
const dec = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ');
const noTags = frag.replace(/<svg[\s\S]*?<\/svg>/g, (s) => ' ' + [...s.matchAll(/<(title|desc|text)[^>]*>([\s\S]*?)<\/\1>/g)].map((x) => x[2]).join(' ') + ' ').replace(/<style[\s\S]*?<\/style>/g, ' ');
const attrs = [...frag.matchAll(/\s(?:alt|aria-label|title)="([^"]*)"/g)].map((x) => x[1]);
const text = dec(noTags.replace(/<[^>]+>/g, ' ') + ' ' + attrs.join(' '));
const used = new Map(); for (const ch of text) { if (/\s/.test(ch) && ch !== ' ') continue; const c = ch.codePointAt(0); used.set(c, (used.get(c) || 0) + 1); }
const rows = [...used.entries()].sort((a, b) => a[0] - b[0]).map(([c, n]) => ({ cp: 'U+' + c.toString(16).toUpperCase().padStart(4, '0'), ch: String.fromCodePoint(c), count: n, inFont: cps.has(c) }));
const missing = rows.filter((r) => !r.inFont);
const res = { font: 'homepage-preview/InterVariable-latin.woff2', fontBytes: font.length, numTables, cmapSubtables: subs, fontCodePoints: cps.size, lowerFragmentBytes: Buffer.byteLength(frag), lowerTextChars: [...text].length, distinctCodePoints: rows.length, missing, table: rows };
fs.writeFileSync(path.join(__dirname, 'r2-tc32-cmap.json'), JSON.stringify(res, null, 2));
console.log('font cps', cps.size, 'subtables', JSON.stringify(subs), '| lower distinct cps', rows.length, '| missing', JSON.stringify(missing));
console.log('non-ASCII used:', rows.filter((r) => parseInt(r.cp.slice(2), 16) > 0x7e).map((r) => `${r.cp} ${r.ch} x${r.count} ${r.inFont}`).join(', '));
