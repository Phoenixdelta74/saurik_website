// FEAT-009 Stage 6 static checks on the built dist vs the 86fdce5 baseline dist.
// TC-21 (deps, elements, CSS gzip), TC-22 (route count, <main> hashes, 404), TC-19 step 5 (heading outline),
// TC-16 (curl HTML), TC-23 (text/title/desc/img in decoration), TC-09 step 3 (no button in hero HTML).
// <main> rule (Lesson 005): UTF-8, from the first '<main' to the last '</main>' inclusive, SHA-256.
const fs = require('fs'); const path = require('path'); const zlib = require('zlib'); const crypto = require('crypto');
const { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../../..');
const NEWD = path.join(ROOT, 'dist'); const OLDD = process.env.F009_OLD_DIST || 'C:/Users/soura/AppData/Local/Temp/saurik-feat009-before/dist';
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const htmls = d => walk(d).filter(f => f.endsWith('.html')).map(f => path.relative(d, f).replace(/\\/g, '/')).filter(f => !f.startsWith('media/')).sort();
const main = s => { const a = s.indexOf('<main'); const b = s.lastIndexOf('</main>'); return s.slice(a, b + 7); };
const sha = s => crypto.createHash('sha256').update(Buffer.from(s, 'utf8')).digest('hex');
const out = {};
const nh = htmls(NEWD), oh = htmls(OLDD);
out.routesNew = nh; out.routesOld = oh;
out.mainHashes = nh.map(f => { const n = main(fs.readFileSync(path.join(NEWD, f), 'utf8')); const o = fs.existsSync(path.join(OLDD, f)) ? main(fs.readFileSync(path.join(OLDD, f), 'utf8')) : null; return { f, bytes: Buffer.byteLength(n), new: sha(n), old: o && sha(o), same: o !== null && sha(n) === sha(o) }; });
// hardware: diff outside hero?
const hn = main(fs.readFileSync(path.join(NEWD, 'hardware/index.html'), 'utf8')); const ho = main(fs.readFileSync(path.join(OLDD, 'hardware/index.html'), 'utf8'));
const heroEnd = s => s.indexOf('</section>') + 10;
out.hardwareAfterHeroSame = hn.slice(heroEnd(hn)) === ho.slice(heroEnd(ho));
out.hardwareBeforeHeroOld = ho.slice(0, ho.indexOf('<section')); out.hardwareBeforeHeroNew = hn.slice(0, hn.indexOf('<section'));
// Hero section: strip feature markup and compare the remaining text/links
const heroN = hn.slice(hn.indexOf('<section'), heroEnd(hn)); const heroO = ho.slice(ho.indexOf('<section'), heroEnd(ho));
const strip = s => s.replace(/<div class="hw3d-backdrop"[\s\S]*?<\/div><\/div>/, '').replace(/<div class="hw3d-stage">[\s\S]*?(?=<nav class="hw-jump")/, '').replace(/ data-hw-motion="[^"]*"/, '');
out.heroNewStrippedEqualsOld = strip(heroN) === heroO;
if (!out.heroNewStrippedEqualsOld) { let i = 0; const a = strip(heroN); while (a[i] === heroO[i]) i++; out.heroDiffAt = { i, new: a.slice(i - 80, i + 200), old: heroO.slice(i - 80, i + 200) }; }
const tags = (s, re) => (s.match(re) || []).length;
out.heroButtonsNew = tags(heroN, /<button\b/g); out.heroButtonsOld = tags(heroO, /<button\b/g);
out.heroPausePlayNames = (heroN.match(/(pause|play|motion|animation)/gi) || []);
out.headingsNew = [...hn.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map(m => m[1] + ':' + m[2].replace(/<[^>]+>/g, '').trim());
out.headingsOld = [...ho.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map(m => m[1] + ':' + m[2].replace(/<[^>]+>/g, '').trim());
out.headingsSame = JSON.stringify(out.headingsNew) === JSON.stringify(out.headingsOld);
const fullN = fs.readFileSync(path.join(NEWD, 'hardware/index.html'), 'utf8'); const fullO = fs.readFileSync(path.join(OLDD, 'hardware/index.html'), 'utf8');
for (const t of ['canvas', 'img', 'picture', 'video', 'source']) out['count_' + t] = { new: tags(fullN, new RegExp('<' + t + '\\b', 'g')), old: tags(fullO, new RegExp('<' + t + '\\b', 'g')) };
// Decoration text (TC-23): the stage + backdrop markup
const deco = heroN.match(/<div class="hw3d-backdrop"[\s\S]*?<\/div><\/div>/)[0] + heroN.match(/<div class="hw3d-stage">[\s\S]*?(?=<nav class="hw-jump")/)[0];
out.decoTextContent = deco.replace(/<[^>]+>/g, '').trim();
out.decoTextTitleDescImg = { text: tags(deco, /<text\b/g), title: tags(deco, /<title\b/g), desc: tags(deco, /<desc\b/g), img: tags(deco, /<img\b/g) };
out.decoAriaHidden = (deco.match(/class="hw3d-(backdrop|fade)" aria-hidden="true"/g) || []).length;
out.decoFocusable = tags(deco, /<(a|button|input|select|textarea|iframe|video|audio)\b|tabindex=|contenteditable/g);
out.stageWrapperAttrs = (heroN.match(/<div class="hw3d-stage"[^>]*>/) || [])[0];
// CSS gzip (TC-21)
const cssGz = d => fs.readdirSync(path.join(d, 'assets')).filter(f => f.endsWith('.css')).map(f => { const b = fs.readFileSync(path.join(d, 'assets', f)); return { f, raw: b.length, gz: zlib.gzipSync(b, { level: 9 }).length }; });
out.cssNew = cssGz(NEWD); out.cssOld = cssGz(OLDD);
out.cssGzDelta = out.cssNew.reduce((a, x) => a + x.gz, 0) - out.cssOld.reduce((a, x) => a + x.gz, 0);
const jsGz = d => fs.readdirSync(path.join(d, 'assets')).filter(f => f.endsWith('.js')).reduce((a, f) => a + zlib.gzipSync(fs.readFileSync(path.join(d, 'assets', f)), { level: 9 }).length, 0);
out.jsGzDelta = jsGz(NEWD) - jsGz(OLDD);
// package diff vs 86fdce5 (TC-21)
const pkgOld = JSON.parse(execFileSync('git', ['-C', ROOT, 'show', '86fdce5:package.json']).toString()); const pkgNew = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
out.depsSame = JSON.stringify([pkgOld.dependencies, pkgOld.devDependencies]) === JSON.stringify([pkgNew.dependencies, pkgNew.devDependencies]);
out.lockDiffLines = execFileSync('git', ['-C', ROOT, 'diff', '--numstat', '86fdce5', '--', 'package-lock.json', 'package.json']).toString().trim();
// Non-CSS/JS asset files added to dist vs baseline (images/video)
const assetSet = d => new Set(walk(d).map(f => path.relative(d, f).replace(/\\/g, '/')).filter(f => /\.(png|jpe?g|webp|avif|gif|svg|mp4|webm)$/i.test(f)));
const an = assetSet(NEWD), ao = assetSet(OLDD); out.addedMediaFiles = [...an].filter(f => !ao.has(f));
fs.writeFileSync(path.join(__dirname, 'static.json'), JSON.stringify(out, null, 2));
const summary = { routesNew: nh.length, routesOld: oh.length, mainDiff: out.mainHashes.filter(x => !x.same).map(x => x.f), hardwareAfterHeroSame: out.hardwareAfterHeroSame, beforeHeroSame: out.hardwareBeforeHeroOld === out.hardwareBeforeHeroNew, heroNewStrippedEqualsOld: out.heroNewStrippedEqualsOld, heroDiffAt: out.heroDiffAt, buttons: [out.heroButtonsNew, out.heroButtonsOld], pausePlay: out.heroPausePlayNames, headingsSame: out.headingsSame, counts: ['canvas', 'img', 'picture', 'video', 'source'].map(t => t + ':' + out['count_' + t].new + '/' + out['count_' + t].old).join(' '), decoText: JSON.stringify(out.decoTextContent), ttd: out.decoTextTitleDescImg, ariaHidden: out.decoAriaHidden, decoFocusable: out.decoFocusable, stageWrapper: out.stageWrapperAttrs, cssGzDelta: out.cssGzDelta, jsGzDelta: out.jsGzDelta, depsSame: out.depsSame, lockDiff: out.lockDiffLines, addedMedia: out.addedMediaFiles };
console.log(JSON.stringify(summary, null, 1));
