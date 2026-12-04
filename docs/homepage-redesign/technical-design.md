# FEAT-003 — Homepage technical design

- **Status** · Implemented and verified in the local opt-in build
- **Related documents** · [Product spec](spec.md) · [Implementation plan](plan.md) · [Task checklist](task.md) · [Asset handoff](asset-handoff.md) · [ADR](../decisions.md#adr-005--pre-rendered-homepage-design-preview)

## Current architecture and decision

Vite compiles the React client. The pre-render script then calls the React server entry with a pathname and writes one HTML document per route. The client hydrates that document using React Router. A query-string switch on `/` would still receive the original static HTML, so it would either replace the hero after hydration or risk a mismatch during hydration.

Use a **separate, pre-rendered `/homepage-preview` route** in explicitly enabled builds. The original homepage remains available at `/` in the same build for comparison. The preview route is omitted from both routers and from the static output in ordinary builds. [Application architecture](../../architecture.md)

| Option | Trade-off |
| --- | --- |
| Separate static route | Supports direct links, reloads, and zero-JS review. Requires coordinated changes to routing, pre-rendering, and metadata. |
| Query parameter on `/` | Easy to share. Both URLs receive the same static HTML on the current host, so the variant would depend on JavaScript. |
| Replace `/` on a preview-only branch | Supports pre-rendering. Comparing A and B would require two builds or hosts, and the preview branch would no longer show the original at `/`. |

## Build and route contract

- Define `HOMEPAGE_PREVIEW=true` as an opt-in process setting. Read it through one build helper from `vite.config.js` and `scripts/prerender.js`. Expose only the resolved boolean to browser and Vite SSR code through a compile-time define. Treat missing or other values as disabled. Reject an enabled build when the Vercel deployment environment is production.
- Register the route in `src/App.jsx` and `src/entry-server.jsx` using a shared route constant and flag. When enabled, add the same pathname to the SSG route list and use production mode for the SSG Vite instance. Emit matching `dist/homepage-preview.html` and `dist/homepage-preview/index.html` files. Vite Preview resolves the clean URL through the sibling HTML file and the trailing-slash URL through the directory index. The enabled build also writes clean-URL aliases for the existing hardware and software HTML so both hero links work in local review with JavaScript disabled.
- Resolve preview metadata consistently in the pre-renderer and in `src/components/PageMetadata.jsx`. Use `noindex,follow`, the production homepage canonical, and a clear review title. Exclude the route from `public/sitemap.xml`, global navigation, and public homepage links. Check metadata before and after hydration. Use localhost by default for private review. A remote preview that needs privacy requires access control.

## Component and asset boundaries

| File | Responsibility |
| --- | --- |
| `scripts/homepage-preview-config.js`, `vite.config.js` | Resolve and expose the same flag for client compilation and pre-rendering. |
| `src/config/homepagePreview.js` | Provide the preview path, compile-time boolean, title, robots directive, and canonical path to routing and metadata consumers. |
| `src/pages/Home.jsx` | Render the original by default. Accept an explicit preview prop to replace the opening and the existing featured Saurik Track section with the approved opening and story. Reuse the rest of the homepage. |
| `src/components/HomepagePreview.jsx`, `src/components/HomepagePreview.css` | Render the two service links, accessible illustrative content, three-beat motion, and Saurik Track story. Scope styles to the variant so it cannot change the existing homepage or destinations. |
| `docs/homepage-redesign/InterVariable.woff2`, `docs/homepage-redesign/Inter-OFL.txt` | Source font and license. The pre-render step copies them and the scoped stylesheet to `dist/homepage-preview/` only for enabled builds. The stylesheet uses `font-display: swap` and a system fallback. |

Use normal rendered anchor links for `/hardware`, `/software`, and `/track/`. The hero and story share an original 2D composition and illustrative data. Keep the animation presentation-only. The server outputs the complete resting composition and descriptions. After hydration, a mount marker enables a one-time sequence on decorative layers for users without a reduced-motion preference. Use local CSS keyframes on opacity and transform. Keep the links and meaningful content independent of the animation and reserve the full visual space from the start.

## Failure and integration behavior

| Condition | Expected result |
| --- | --- |
| JavaScript disabled, motion unavailable, or reduced motion | Render the complete resting composition with readable story text and working links. |
| Local font blocked or slow | Fall back to system typography. The heading wraps clearly and the two actions stay usable. |
| Preview flag omitted, off, or misspelled | Serve the existing homepage at `/`. The preview falls through to the normal missing-page behavior, and a clean build emits no preview HTML. |
| Visitor opens the production homepage | The preview layout and font are absent from the rendered page. Verify that the browser makes no view-related request for the preview font or motion assets. |

The preview introduces no server endpoint, data store, or experiment assignment. The existing analytics script records both views and clicks globally. Use a narrowly scoped guard in `public/site-metrics.js` before identifiers or network calls so exact preview-path visits and clicks never become production metrics. Preserve consent and event handling on ordinary paths. Leave Track, the service pages, the assistant, and existing enquiry flow under their current routes and contracts.

## Verification and rollback

- In clean flag-off and flag-on builds, inspect the original HTML, preview availability, route links, metadata, and sitemap. Compare the original response and hydrated behavior. Fail the check on React recoverable hydration warnings for the preview.
- In Chrome or Edge, exercise both service routes and Saurik Track, five spec widths, keyboard navigation, motion and reduced motion, disabled JavaScript, blocked font, and slow mobile network. Capture matched desktop and mobile comparisons and measure layout stability and loading under the same conditions.
- Close the review by removing the build setting and rebuilding. Test that the preview returns to missing-page behavior while the original remains available. Any public rollout or live A/B test needs a separate release decision and a verified way to restore the previous production artifact.

---

## Amendment A1 — Company-first content swap (2026-11-25)

- **Status** · Proposed for Gate B. Input: [spec Amendment A1](spec.md#amendment-a1--company-first-content-swap-2026-11-25), Gate A approved 2026-11-25.
- **Visual source** · Mockups, states, breakpoints, and motion specifics come from the designer's [A1 design](a1-design.md). This section fixes the data, markup, test, and build contract only. Where they conflict, the trade-off is recorded below and the owner decides at Gate B.
- **Scope** · `/homepage-preview` in flag-on builds. `/`, every other route, the header, the footer, `#service-paths` and the sections below it do not change.

### A1-1 Context verified in the repository (2026-11-25)

- `HomepagePreview.jsx` hardcodes the H1, intro, action labels and `trackSteps`. It renders `TrackScene` (`[data-preview-scene]`, `useState`/`useEffect` mount marker, `Check` icon) and the story section with the `/track/` link. `Home.jsx` swaps in `<HomepagePreview />` only when `HOMEPAGE_PREVIEW_ENABLED && preview`. `#service-paths` and the sections below it come from `Home.jsx` and are shared with `/`.
- `companyData.js` and `hardwareData.js` are plain ES modules with no imports. Existing consumers use **named** imports only. That includes `chatContext.js`, which grounds `api/chat.js`. No file uses `import * as`, so new exports reach no existing page, the chat context, or the API.
- The header Products dropdown renders `/track/` only while it is open, so the link is not in static HTML. AC-14's header check runs in the browser.
- **Baseline convention.** The T-12 `/` value `64ebc693…895321` reproduces as the SHA-256 of the UTF-8 bytes of the outer slice from `<main` to `</main>` inclusive. The figure "33,704 bytes" is the JS string length; the UTF-8 byte length is 33,724. Checked against `%TEMP%\saurik-feat003-fix3\index.html`.
- **Concurrency.** At 18:57 on 2026-11-25, the repo `dist/` was being rebuilt by another session: `dist/index.html` was 3,961 bytes, not pre-rendered, and the preview output was absent. T-13 hit the same problem. Baselines must therefore be hashed from a **copy** of `dist/` (A1-8).

### A1-2 Data module design (FR-13, FR-16, AC-19, AC-21)

| Option | Trade-off | Decision |
| --- | --- | --- |
| A. One new homepage module for both the facts and the copy | Lowest risk to existing modules. But the owner-confirmed business facts would live in a homepage-specific file, so a later `/hardware`, contact or chat update (O-3) would need to import homepage code or duplicate the facts. | Rejected |
| B. Facts as new exports in the existing domain modules, plus a new preview copy module that imports them | One source of truth per domain. O-3 can later reuse the facts unchanged. New named exports are invisible to existing consumers and are tree-shaken when unused. | **Chosen** |
| C. Add AMC, intercom, the commitment and Tripura to existing fields (for example `HARDWARE_CATEGORIES`, `COMPANY_INFO.availability`) | Changes `/hardware`, About, the footer and the chat grounding. This violates FR-16 and AC-21. | Rejected |

**Facts (FR-16). New exports only. Do not edit existing exports.** Use plain object and array literals with no `Object.freeze` or function calls at module level, so Rollup can drop them when unused.

- `src/data/companyData.js`
  - `SUPPORT_COMMITMENT` — `{ active: true, measure: 'resolution', scope: 'all-customers', hours: 48, unit: 'working-hours', startsFrom: 'query', label: '48 working hours', source: 'FEAT-003 A1 Gate A, 2026-11-25' }`. `label` must equal `` `${hours} working hours` ``, and the test asserts this.
  - `ON_SITE_SUPPORT` — `{ available: true, regions: ['Tripura'], source: 'FEAT-003 A1 Q5' }`. Tripura is the only region.
- `src/data/hardwareData.js`
  - `HARDWARE_CONFIRMED_OFFERINGS` — `{ amc: { offered: true, name: 'AMC', publishedTerms: null }, cctvIntercomInstallation: { offered: true, name: 'CCTV and intercom', systems: ['CCTV', 'intercom'], service: 'installation' } }`. `publishedTerms: null` records that no AMC terms are stated. Networking is intentionally absent (A1.10 item 3).

**Copy.** Create the new module `src/data/homepagePreviewContent.js`. It imports only `./companyData.js` and `./hardwareData.js`, with explicit `.js` extensions so `node` can import it in tests. It must not import `src/config/*`, because that uses the `__HOMEPAGE_PREVIEW_ENABLED__` define, or React or Lucide. Interpolate only the fact tokens. Keep the rest of each approved sentence literal so it stays readable.

| Export | Shape and value (A1.4 approved text) |
| --- | --- |
| `HOMEPAGE_PREVIEW_HERO` | `title`: C-01, "Infrastructure that runs. Software that thinks."<br>`intro`: C-02, with `${COMPANY_INFO.shortName}` for "SAURIK IT"<br>`actions`: `[{ id: 'hardware', label: 'IT Infrastructure & Support', to: '/hardware' }, { id: 'software', label: 'Software & AI', to: '/software' }]` (C-03, C-04) |
| `HOMEPAGE_PREVIEW_DIVISION_CARDS` | Two items, in this order:<br>• `{ id: 'hardware', label: 'IT Infrastructure', line, to: '/hardware', accessibleName }`, where `line` is C-05 built as `` `${cctvIntercomInstallation.name}, server installation, computers and ${amc.name}.` ``<br>• `{ id: 'software', label: 'Software & AI', line: 'Custom apps, automation and AI that fits how you work.', to: '/software', accessibleName }` (C-06)<br>`accessibleName` is computed as `` `${label}: ${line}` `` so it cannot drift from the visible text. |
| `HOMEPAGE_PREVIEW_STRIP` | `['One team', 'One point of contact', 'End-to-end support']` (C-07) |
| `HOMEPAGE_PREVIEW_REASONS` | `heading`: C-08, `` `Why businesses choose ${COMPANY_INFO.shortName}` ``<br>`items`: C-09 and C-10 as `{ title, text }` literals, then the support reason, chosen with `SUPPORT_COMMITMENT.active ? main : fallback`<br>The main support reason is C-11: `{ title: 'Support that shows up.', text: `` `Issues resolved within ${SUPPORT_COMMITMENT.label} of your query, and on-site in ${ON_SITE_SUPPORT.regions[0]} when needed.` `` }` |
| `HOMEPAGE_PREVIEW_SUPPORT_FALLBACK` | The C-11 fallback item. It is not rendered while `active` is true. It is exported so A1.9 withdrawal is a one-field data change: `active: false`. |

The visible line keeps the approved full stop. The accessible name is therefore, for example, "IT Infrastructure: CCTV and intercom, server installation, computers and AMC." It contains the label and the line, and differs from both action names (AC-11). The label comes first, so the name satisfies WCAG 2.5.3 Label in Name.

### A1-3 Component changes (`src/components/HomepagePreview.jsx`)

- **Remove** `trackSteps`, `TrackScene`, the `Check` import, the story section, and the `/track/` link (FR-12, AC-14). Keep the font preload and stylesheet `<link>`s and `PreviewServiceImage` unchanged.
- **Hero left column.** `<h1 id="preview-hero-title">{HERO.title}</h1>`, `<p>{HERO.intro}</p>`, and `HERO.actions.map(...)` into the existing `Link.action.hardware` and `Link.action.software` markup with `data-placement="hero"`, so the existing metrics placement and styling still apply. Exactly one `h1` on the page (AC-09).
- **Hero right column.** One `DivisionCards` subcomponent: `<div className="division-panel" data-motion={ready ? 'ready' : undefined}>` containing `<ul className="division-cards">`, with one `<li><Link to={card.to} className={`division-card division-card--${card.id}`} aria-label={card.accessibleName}>` per card, then `<ul className="hero-strip">` with three `<li>` (FR-10, AC-12).
  - Card content: `<span className="division-card__icon"><Icon aria-hidden="true" /></span>`, then `<span className="division-card__label">{label}</span>`, then `<span className="division-card__line">{line}</span>`. Map the icon in the component: `{ hardware: Monitor, software: Code2 }`. Both exports exist in the installed `lucide-react`. Keep icons out of the data module so `node` can import it.
  - **No headings inside cards.** That keeps the order `h1` → `h2` → `h3` (AC-17). No nested interactive elements, and no `tabindex` (AC-11).
  - Use `division-card--hardware` and `division-card--software` modifiers, not the bare `.hardware` and `.software` classes. Those classes carry the button `--button-*` variables and would couple the cards to button styling.
  - **Strip separators** are CSS-drawn shapes (`li + li::before { content: "" }` with a dot or rule), not text. The approved middle dot is therefore not announced by screen readers and adds no glyph requirement. The list semantics give exactly three items (AC-12).
- **Reasons section** replaces the story section in the same position, directly after the hero and before `#service-paths` (FR-11, AC-13): `<section className="story wrap" aria-labelledby="preview-reasons-title"><h2 id="preview-reasons-title">…</h2><ul className="story-grid">` with `<li><h3>{title}</h3><p>{text}</p></li>` per item. Keeping the `story` and `story-grid` classes preserves the T-12 layout and top rule. Renaming them is optional and must not change computed layout.
- **JSX string rule (AC-19).** The only literals left in JSX are class names, ids, and attribute keywords. Brand naming comes through the data module (`COMPANY_INFO.shortName`).
- `src/pages/Home.jsx`, `App.jsx`, `entry-server.jsx`, `scripts/prerender.js`, `PageMetadata.jsx`, `site-metrics.js`, and `src/config/*` need **no changes**. The route, metadata, sitemap, and metrics contracts (FR-15) are untouched.

### A1-4 Styles (`src/components/HomepagePreview.css`)

- **Delete** the Track scene rules: `.hero-scene` and its `::before`, `.scene-label`, `.route`, `.route-glow`, `.station*`, `.office`, `.site`, `.dashboard*`, `.window-*`, `.visit*`, `.status*`, `.check-in*`, the opening's `figcaption` rule, the `hp-connect`, `hp-check-in` and `hp-record` keyframes with their motion block, `.product-link` (including its selector in the shared `svg` rule), and the `.hero-scene` line in the 760 px query. The `#service-paths` figcaption is outside `.homepage-preview-opening` and is unaffected.
- **Extend** the list reset from `ol` to `:is(ol, ul)`.
- **Add** rules for `.division-panel`, `.division-card*`, `.hero-strip`, and the card motion, per [A1 design](a1-design.md).
  - Each card sets `--card-accent: #2456a6` (hardware) or `#087f72` (software) and uses it for the meaningful accent: the icon and border or bar (AC-11).
  - Both accents exceed 3:1 against white. Card text uses `--ink` and `--muted`.
  - Cards are at least 44 px tall, show a hover state, and get the existing `:focus-visible` outline. Card lines stay on one line at 1024 px and wider (A1.9).
- **Keep** the `.wrap` widths, the 1180 px and 760 px breakpoints, the canvas token, the type scale, and the DEF-08 block untouched. The existing test asserts them.
- **Design and technical conflict recorded.** The action inks are `#224c88` and `#00655c`, but AC-11 names `#2456a6` and `#087f72` for the card accents. The plan uses the AC-11 values on cards only and leaves the actions as built. If the designer wants the cards to match the action inks exactly, the spec must change at Gate B.

### A1-5 Motion, reduced motion, and no-JS (FR-14, AC-16)

- The server and the first client render emit the complete resting layout, with no `data-motion`, so hydration matches. A `useEffect` sets `data-motion="ready"` once after mount. This is the same pattern as the removed scene.
- Animate **decorative layers only**: the accent bar or icon tile, using `transform` and/or the opacity of decorative pseudo-elements. Card text, labels, links, and the strip are never at opacity 0 or offset by animation. Because hydrated content is already visible, a content fade-in would hide it again after first paint and break FR-14.
- Play once: no `infinite` and no iteration count above 1. Use a total sequence of 600 ms or less, with timings from the [A1 design](a1-design.md). All keyframes and `[data-motion="ready"]` rules sit inside `@media (prefers-reduced-motion: no-preference)`. No JS check of the preference is needed. `pointer-events` is never changed.
- With JavaScript disabled, the pre-rendered anchors navigate natively, so all four hero links work without hydration (A1.9).

### A1-6 FR-09a tab order: options for Gate B

| Option | Effect | Assessment |
| --- | --- | --- |
| **1. Default: four tab stops** (action 1, action 2, card 1, card 2) | Two extra tab stops for the same destinations. The cards are reachable and operable like any link, and their names differ from the actions. | Meets AC-11 and WCAG 2.2 AA with no special handling. **Recommended.** |
| 2. `tabindex="-1"` on cards | Two tab stops. Cards stay pointer-clickable and are still listed as links by screen-reader browse mode, but cannot be reached with Tab. | The actions provide the same destinations, so WCAG 2.1.1 is arguably met. However, a link that is focusable by pointer but not by keyboard confuses keyboard and screen-reader users, and AC-11's tab-order clause would need a Gate B change. Not recommended. |
| 3. Make cards non-links, with only the actions as links | Removes duplicate stops. | Contradicts FR-09 ("each whole card is one link"). Rejected. |
| 4. `aria-hidden` cards | Hides the C-05 and C-06 claims from assistive technology. | Fails 1.3.1 and 4.1.2 intent. Rejected. |

The designer may recommend otherwise in [A1 design](a1-design.md). The owner picks at Gate B. Option 1 needs no code beyond A1-3.

### A1-7 Test strategy (`test/verify_homepage_preview.cjs`)

Wrap the new checks in an async block that uses `await import(pathToFileURL(...).href)`, the same pattern as `verify_use_case_analytics.cjs`. Before matching text, strip `<!-- -->` comments and tags, and decode `&amp;`, `&#x27;`, `&quot;`, `&lt;`, and `&gt;`. React inserts text-separator comments between adjacent expressions.

**Both flag states**

- **AC-19.** Import `homepagePreviewContent.js` and `deepEqual` its values against the approved A1.4 strings, which the test holds as the oracle: C-01 to C-11, both card labels, both lines, and both accessible names.
  - For every one of those strings and its HTML-escaped form, assert it is **not** in the `HomepagePreview.jsx` source.
  - Assert the JSX contains no `'SAURIK IT'` literal.
- **AC-21 data.** Import `companyData.js` and `hardwareData.js`, and assert the FR-16 fact values listed in A1-2:
  - `SUPPORT_COMMITMENT.label === `${hours} working hours``, with `measure: 'resolution'` and `scope: 'all-customers'`
  - Tripura as the only `ON_SITE_SUPPORT` region
  - AMC offered with `publishedTerms: null`
  - CCTV and intercom installation offered
  - Assert that C-05 includes `amc.name` and `cctvIntercomInstallation.name`, and that C-11 includes `SUPPORT_COMMITMENT.label` and `ON_SITE_SUPPORT.regions[0]`.
- **O-3 guard.** Scan `src/` and `api/`. The new fact export names may appear only in their defining module and `homepagePreviewContent.js`. This keeps `/hardware`, contact, and chat grounding untouched until the owner asks.
- **AC-15 source scan.** Scan every string exported by `homepagePreviewContent.js` for the AC-15 banned list and emoji (`/\p{Extended_Pictographic}/u`).
- **CSS.** Assert the preview CSS no longer contains `hero-scene`, `hp-connect`, `hp-check-in`, `hp-record`, or `product-link`. Assert that it contains `#2456a6` and `#087f72` in card rules. Assert that any new keyframes sit inside a `prefers-reduced-motion: no-preference` block. The existing `infinite` check is extended to the whole file.

**Flag on: static preview HTML**

- **Remove these stale assertions:** `Explore IT Infrastructure`, `Explore Software &amp; AI`, `Follow a field visit…`, and `/track/` in the preview href list.
- **AC-09.** Exactly one `<h1` in the document, with text C-01 and intro C-02. The old H1 and intro are absent.
- **AC-10.** In the hero region, exactly two `a.action` links, in the order `/hardware` then `/software`, with labels C-03 and C-04 and classes `hardware` and `software`.
- **AC-11.** Exactly two `.division-card` anchors after the actions, in the order `/hardware` then `/software`. Each has `aria-label` equal to its `accessibleName` and an `svg` with `aria-hidden="true"`. Neither contains a nested `<a` or `<button`, nor a `tabindex`. Neither `aria-label` equals an action label.
- **AC-12.** `ul.hero-strip` has exactly three `li` with the C-07 texts.
- **AC-13.** The `h2` text is C-08, followed by three `h3` and `p` pairs matching C-09 to C-11, all positioned before `id="service-paths"`.
- **AC-14.** Within `<main>`: none of the AC-14 phrases, no `data-preview-scene`, and no `href="/track/"`.
- **AC-15 rendered scan.** The scan region runs from `class="homepage-preview-opening"` up to `id="service-paths"`. Scan its text plus its `aria-label` and `alt` values, case-insensitively, for the banned list.
  - Every sentence containing "on-site" also contains "Tripura".
  - "48 working hours" appears exactly once in visible text and nowhere as "48 hours".
  - No emoji.
- **Bundle containment (conditional).** If T-17 finds that the current preview copy (for example "Follow a field visit") is absent from the flag-off JS bundle, add the matching assertion for C-01: present only in flag-on bundles, as the `pv-fab` check does. If the current copy already ships in the flag-off bundle, record that and do not add the assertion.

**Not automated, with reasons:**

- **AC-20 and AC-21 hash comparisons.** Hardcoded hashes in `npm.cmd test` would fail on every legitimate future change to any page and couple the suite to this preview. They are a recorded, repeatable procedure (A1-8) run by the developer and re-run by QA.
- **Hydrated text, header `/track/` link, focus, geometry, contrast, motion, and blocked font** (AC-01, AC-04, AC-08, AC-14 header, AC-16 to AC-18). These need the browser on the built preview (QA stage 6, designer stage 5).

### A1-8 Baseline-hash procedure (AC-20, AC-21). Record before any source change

1. Confirm no other session is building in this checkout. Recheck that `dist/` timestamps stay still for the whole run.
2. In the unchanged working tree (the baseline is the current working tree, not Git `HEAD`), run a **flag-off** build: `npm.cmd run build`. Immediately copy `dist/` to `%TEMP%\saurik-a1-baseline-off`.
3. Set `HOMEPAGE_PREVIEW=true` and run `npm.cmd run build`. Copy `dist/` to `%TEMP%\saurik-a1-baseline-on`. Remove the variable.
4. Hash both copies with the script below. Save it outside the repo, for example in the session scratchpad. QA uses the identical script.
5. Record in T-17: the date and time, the file count per mode, `/` and `/hardware` hashes with character lengths, a statement that `/` equals `64ebc693…895321` (33,704 characters), and the JS and CSS bundle filenames per mode. If `/` differs from T-12, record the new value and the reason. Do not proceed silently.
6. After the change, rebuild both modes and copy them to `…-after-off` and `…-after-on`. Hash them and diff the JSON.
   - **Required:** every entry other than `homepage-preview.html` and `homepage-preview/index.html` is identical in both modes, and the flag-off copy has no preview output.
   - **Stretch:** the flag-off `dist/` is byte-identical (`diff -r`). If only the bundle filename changes, because a new import shifts Rollup's module order as seen in T-13, record it as an observation. `<main>` is unaffected.

```js
// hash-main.cjs — usage: node hash-main.cjs <dist-copy> > hashes.json
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.resolve(process.argv[2]); const out = {};
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!e.name.endsWith('.html')) continue;
    const html = fs.readFileSync(p, 'utf8'); const s = html.indexOf('<main'); const t = html.indexOf('</main>');
    const rel = path.relative(root, p).split(path.sep).join('/');
    if (s < 0 || t < 0) { out[rel] = null; continue; }               // e.g. the Google verification file
    const main = html.slice(s, t + '</main>'.length);
    out[rel] = { sha256: crypto.createHash('sha256').update(main, 'utf8').digest('hex'), chars: main.length };
  }
})(root);
console.log(JSON.stringify(Object.fromEntries(Object.entries(out).sort()), null, 2));
```

### A1-9 Failure behavior

| Condition | Result |
| --- | --- |
| JavaScript disabled or hydration fails | Pre-rendered hero, cards, strip, and reasons render. All four anchors navigate natively. No `data-motion`, so no animation. |
| Reduced motion | No keyframes apply. Resting layout only. |
| Font blocked | System stack (`Segoe UI`, `system-ui`). Both actions stay inside 360 × 640 (AC-17). Card lines may wrap below 1024 px (A1.9). |
| Commitment withdrawn | Set `SUPPORT_COMMITMENT.active = false`. C-11 switches to the fallback and "48 working hours" disappears from rendered output. Layout is unchanged. |
| Any claim withdrawn | Edit the fact or copy in `src/data/` only. The AC-19 oracle in the test is updated in the same change. |
| Flag off or misspelled | No preview output. `/` and all routes unchanged (AC-06, AC-20). |

### A1-10 Security, privacy, and claims

There is no new endpoint, secret, network call, or personal data. The facts carry an owner-decision reference, not a person's name. Claims are bounded by AC-15 and enforced by the source and rendered scans. Networking, managed IT, hosting, rental, AMC terms, and coverage outside Tripura cannot be introduced without failing `npm.cmd test`.

### A1-11 Rollback

- **Content rollback:** revert the A1 changes to `HomepagePreview.jsx`, `HomepagePreview.css`, `homepagePreviewContent.js` (delete), the two fact exports, and the test. Rebuild both modes and re-run A1-8 against the baseline copies.
- **Review withdrawal:** as before, unset `HOMEPAGE_PREVIEW` and rebuild.
- `/` is unaffected either way.

### A1-12 ADR

No new ADR. ADR-005 (build-gated preview route) is unchanged. This amendment adds no route, build flag, dependency, endpoint, or runtime behavior. Placing owner-confirmed facts as unrendered named exports in the existing domain modules follows the established `src/data/` single-source rule in `CLAUDE.md`. Revisit if a later change (O-3) starts rendering these facts site-wide. That change would need its own regression baseline.
