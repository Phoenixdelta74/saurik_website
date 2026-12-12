# FEAT-008: Technical design for the hardware page uplift, with CCTV that people notice

- **Status:** Proposed for owner review at **Gate B** (T-06). Nothing here is approved for build until T-06 is checked.
- **Role:** Solution Architect (stage 2). **Date:** 2026-12-11.
- **Input:** [spec.md](spec.md). Gate A was approved on 2026-12-11, with all recommendations D-1 to D-17. D-17 (image provenance) is still an open owner action. The visual and motion direction was approved separately, using [apple-glass-animation-preview.html](apple-glass-animation-preview.html), [glass-switch-preview.css](glass-switch-preview.css) and [glass-switch-preview.js](glass-switch-preview.js) as references.
- **Designer files (parallel work, not duplicated here):** `design.md` and `mockup.html` in this folder. They are the source for every visual value, breakpoint and state. This document sets the technical contract those values have to fit.
- **Skills:** `role-solution-architect`, `architect-context-assessment`, `solution-design`, `architecture-tradeoff-analysis`, `website-security-architecture`, `architecture-decision-records`, `implementation-planning`, and `maintainable-code` principles. Pre-flight reads were `agent-memory/architect-lessons.md` and `agent-memory/shared-lessons.md`. Lesson 003 is applied in HW-11 (the hash convention). Lesson 004 is applied in HW-1 and HW-10 (read the static assertions before designing).
- **ADRs:** [ADR-010](../decisions.md) covers C-5 and C-6, and [ADR-011](../decisions.md) covers the D-17 media gate and the switch mechanics. Both are proposed. No ADR is written for C-8, because treatment B is not carried into the build (D-2); see HW-6.
- **Plan:** [plan.md](plan.md). **Checklist:** [task.md](task.md).

---

## HW-1 Context assessment (verified 2026-12-11 in the working tree)

| Fact | Evidence |
| --- | --- |
| `/hardware` renders `src/pages/Hardware.jsx`. It is a single static component that imports `CCTVSelector` and `FAQAccordion`. Nothing else imports `CCTVSelector`. | `src/pages/Hardware.jsx:14-16`; grep of `src/` |
| Routes are **not** lazy-loaded. Every page component, and any CSS it imports, ends up in the one client bundle and the one global CSS file. | `src/App.jsx:12` (static import); no `React.lazy` in `src/App.jsx` |
| The prerender uses the **Vite dev SSR loader** (`createServer` + `ssrLoadModule`), so URLs in SSR markup must be stable and unhashed (ADR-008 PR-1). CSS modules would hash differently in dev SSR and in the client build, so they are not an option. | `scripts/prerender.js:39-49` |
| Every rule in `Homepage.css` is scoped under `.homepage-opening` (or `.pv-*`, `:root`). The suite parses every selector to enforce this. | `test/verify_homepage.cjs:77-115` |
| **Route-isolation regexes.** For every route other than `/`, including `hardware/index.html`, the built HTML must not match `/pv-fab\|living-bg\|pv-nudge\|data-homepage-lower\|homepage-opening/` or `/data-homepage-lower\|lower-section\|data-illustration/`. So `/hardware` cannot reuse the homepage class names or the `.homepage-opening` wrapper. | `test/verify_homepage.cjs:150-156` and `:864-866` |
| **O-3 identifier guard.** No file under `src/` or `api/`, apart from `companyData.js`, `hardwareData.js`, `homepageContent.js` and `homepageLowerContent.js`, may contain the identifiers `ON_SITE_SUPPORT`, `HARDWARE_CONFIRMED_OFFERINGS`, `SUPPORT_COMMITMENT`, `COMPANY_LOCATION` or `SOFTWARE_DELIVERY`. As a result, `Hardware.jsx` cannot read P-05, P-08 and P-09 directly from those facts. | `test/verify_homepage.cjs:401-407` |
| The `@font-face` for `"Inter Variable"` (`/fonts/InterVariable-latin.woff2`, `font-display: swap`) is declared once, in `Homepage.css`. It is in the global bundle, so the family is already defined on every route. The preload is rendered only inside `/`'s `<main>` (`Homepage.jsx:64`), and no route's `<head>` changes. | `src/components/Homepage.css:1-7`; `src/main.jsx:6-7`; `test/verify_homepage.cjs:50-51` |
| `main.jsx` must import `./index.css` and then `./components/Homepage.css`. The regex allows further imports after those two. | `test/verify_homepage.cjs:53` |
| `index.css` sets Outfit and a fixed colour on `h1`–`h6`. Its global focus style is `:where(a, button, input, select, textarea, summary):focus-visible { 2px solid #076E63 }`, which has zero specificity. `section[id]` gets `scroll-margin-top: 7rem`. Under `prefers-reduced-motion: reduce`, every animation and transition is set to `none !important`. | `src/index.css:16-17`, `:49-61` |
| The App's `ScrollToTop` scrolls to `location.hash` on route change, smoothly unless reduced motion is set. | `src/App.jsx:27-42` |
| `useSectionRise(rootRef)` is generic. It animates any `[data-rise]` under the given root, through Web Animations, transform only and once, and skips elements already in view (ADR-007 Decision 1). | `src/hooks/useSectionRise.js`; `src/hooks/sectionRisePolicy.js` |
| `FAQAccordion` renders only the open answer. `/software` and `/ai-chatbot` also use it. | `src/components/FAQAccordion.jsx:36`; grep |
| `CCTVSelector` renders only the active premises branch. Today's static `/hardware` HTML therefore has `cctv_commercial` but not `cctv_residential`. The visible planning cards are hard-coded in the selector. They are **not** the `HARDWARE_CATEGORIES[cctv].routes` text, which `chatContext.js` reads. | `src/components/CCTVSelector.jsx:53-179`; `src/data/chatContext.js:41-45` |
| The computer and server scope lists in `Hardware.jsx` are worded differently from `HARDWARE_CATEGORIES[*].scope` in `hardwareData.js`. The chat grounding reads the data version. | `src/pages/Hardware.jsx:96-111`, `:203-218`; `src/data/hardwareData.js:34`, `:43` |
| `verify_seo_prerender.cjs` pins the `/hardware` title, description and canonical, and needs more than 5,000 characters of pre-rendered HTML. | `test/verify_seo_prerender.cjs:15`, `:49`, `:152-153` |
| `prerender.js` already has one gated media copy step (`hasClosingVideo()`), and the suite forbids `scripts/` and `vite.config.js` from reading `docs/`. | `scripts/prerender.js:51-63`; `test/verify_homepage.cjs` (FR-06 block) |
| The concept stills in `docs/cctv-deterrence/assets/` are 1672 × 941 RGB PNGs of 2.5 to 3.0 MB each. No image converter (ImageMagick, ffmpeg, cwebp, Python) is installed on this machine. | `file` output; `which` on 2026-12-11 |
| `Homepage.css` is 47,805 bytes, or 10,137 bytes gzip. | Measured with Node `zlib`, 2026-12-11 |

**Assumptions (not verified):**

- **AS-1.** `:has()` is available in the browsers the site's visitors use. It has been Baseline since December 2023 (Chrome 105, Safari 15.4, Firefox 121). There is no analytics breakdown by browser to confirm this. HW-5 defines a fallback that keeps all content.
- **AS-2.** `Hardware.css` will be about 15 to 20 KB raw and about 4 KB gzip. This is measured at build (plan step 9).
- **AS-3.** "Swapped in or out without code changes" (task brief) means editing the **data-only** register module and the media files, with no change to components, CSS, scripts or tests. A JSON file was rejected because the test suites import data modules with native Node ESM, and a JSON import there needs import attributes (HW-7).

---

## HW-2 Options and decisions

### HW-2.1 How the homepage theme reaches `/hardware` (C-5, D-7, D-8, D-9). This is ADR-010 Decision 1.

| Option | What it means | Verdict |
| --- | --- | --- |
| **O-1 Wrap `/hardware` in `.homepage-opening`** | Reuse every homepage rule as it is. | **Rejected.** It fails the route-isolation regex (`homepage-opening`, `lower-section`). It also pulls in homepage-only rules that have generic names, such as `.homepage-opening .hardware` (button variables), `h1 { max-width: 11.5em }` and `.hero`. |
| **O-2 Add `.hw-page …` selectors to the homepage rules** (`.homepage-opening .lower h2, .hw-page h2 {…}`) | One rule serves both pages. | **Rejected.** It changes homepage rules and their pinned string assertions, and breaks the scoping guard (C-5: "no homepage rule may change"). |
| **O-3 Change Tailwind tokens** | Site-wide colour shift. | **Rejected** by D-7. It pulls FEAT-004 into this feature. |
| **O-4 Shared theme stylesheet** (move tokens and patterns out of `Homepage.css` into a `.site-theme` file used by both pages) | Single source in CSS. | **Deferred to FEAT-004.** It edits `Homepage.css` and homepage markup, which is the risk NFR-07 forbids. |
| **O-5 CSS Modules** | Hashed local class names. | **Rejected.** The dev SSR loader and the client build produce different class names, so the pre-rendered HTML would carry dev hashes (HW-1). |
| **O-6 Page-scoped stylesheet `src/pages/Hardware.css` that mirrors homepage values by role, plus a parity test** | New file. Every selector starts with `.hw-page`. Values are copied **literally** from `Homepage.css`, with the same custom-property names. A test fails if a mirrored declaration drifts from the homepage. | **Chosen.** `Homepage.css` is untouched byte for byte, no token changes, and the guard stays meaningful. The cost is some duplication, which the parity test controls. |

**Contract for `Hardware.css`:**

1. **Scope.** Every selector starts with `.hw-page` (no `:root`, no bare element selectors). All class names use the `hw-` prefix and must not contain `homepage-opening`, `lower-section`, `data-homepage-lower`, `data-illustration`, `pv-` or `living-bg`.
2. **No `@font-face`.** The page relies on the single declaration in `Homepage.css`. The new suite asserts that `Homepage.css` still declares it.
3. **Root block.** This block mirrors `.homepage-opening` and `.homepage-opening .lower`:
   ```css
   .hw-page { color-scheme: light; --canvas: #f7f9f8; --surface: #fff; --ink: #12283e; --muted: #4d6071; --line: #dce4e9;
     --blue: #224c88; --teal: #00655c; --accent-hw: #2456a6; --tint-hw: #edf3fd;
     font: 400 1rem/1.55 "Inter Variable", "Segoe UI", system-ui, sans-serif; background: var(--canvas); color: var(--ink); }
   .hw-page :is(h1, h2, h3, h4) { font-family: inherit; color: inherit; }
   .hw-page :focus-visible { outline: 3px solid var(--blue); outline-offset: 4px; }
   ```
   These two rules override the base layer's Outfit and `#102A43`, and the global 2 px teal focus ring, inside `<main>` only (C-1, C-4). Header, Footer and floating controls sit outside `.hw-page` and do not change (A-1).
4. **Role mirrors.** Each pattern that the designer uses from `Homepage.css` gets a `.hw-page .hw-*` rule. Its declarations are character-for-character equal to the homepage rule, including `var(--…)` references, so the same custom properties are declared on the hardware panel scope. The minimum set is `.wrap` (three widths), `.lower-section` and its `--rule`, `--band` and `--dark` variants (with the 1023 px and 760 px reductions), `.lower-label`, `.lower h2`, `.lower-intro`, `.lower-panel`, `.lower-item`, `.lower-chip`, `.lower-action`, `.lower-cta`, `.lower-steps` / `.lower-step*`, the S-5 display clamp or the hero `h1` values chosen for the H1, and the hover, active, reduced-motion and forced-colours companions of those rules. The designer's `design.md` names the final list. The developer records it in the parity map (HW-10).
5. **Allowed differences** are limited to these, and each is named in the parity map:
   - (a) the label bar colour (spec 5.1: a design choice within `--accent-hw`)
   - (b) the dark-band background, if the designer changes it
   - (c) the glass switches and the scene, which have no homepage counterpart (HW-5)
   - (d) layout grids specific to this page
6. **Placement in the bundle.** `src/main.jsx` imports `./pages/Hardware.css` on the line after `./components/Homepage.css`. This keeps ADR-008's reasoning (no unstyled flash on client navigation) and its import-order assertion. The selector specificity (`.hw-page .x` = 0,2,0) beats Tailwind utilities, so source order is not a concern.
7. **Teal.** No `--teal` or `--accent-sw` value is used on a hardware action (FR-16, AC-24). Both are declared only so that a software reference, if the designer has one, reads the same as on the homepage.

**Blue role mapping (PD-2):** `--blue #224c88` is used for text, links, action ink and focus. `--accent-hw #2456a6` is used for top rules, icons and the label bar. The Tailwind classes `text-accent-blue`, `bg-accent-blue`, `border-border-subtle`, `text-ink-primary`, `text-ink-secondary`, `font-heading`, `btn-*`, `badge-*` and `content-card` must not appear inside `.hw-page` (AC-09, D-8, D-9). The suite checks this on the built `<main>`.

### HW-2.2 Font on `/hardware` (C-6, R-3). This is ADR-010 Decision 2.

| Option | Verdict |
| --- | --- |
| Accept `swap` with no preload | Simple. On a cold first visit the font is discovered only after the CSS is parsed, which causes a later swap and more shift on the H1. |
| Add fallback metric overrides (`size-adjust`, `ascent-override`) to a fallback `@font-face` | Reduces the shift. It needs a second `@font-face` in a new place and measured values. The homepage does not do it, so the two pages would differ. **Deferred to FEAT-004.** |
| **Preload inside `/hardware`'s `<main>`, the same way as `/`** | **Chosen.** Render `<link rel="preload" href={HOMEPAGE_FONT_URL} as="font" type="font/woff2" crossOrigin="" />` as the first child of the `.hw-page` root. This adds no bytes, because the page uses the font anyway. It changes no `<head>`, and the file is cached across routes. It amends ADR-008 Decision 3, which allows the preload only on `/`. |

`font-display: swap` stays, so text is never hidden (spec 6.2). The Google Fonts request for Outfit and Inter still loads on every route (R-2, accepted, FEAT-004).

### HW-2.3 FAQ crawlability on `/hardware` only (D-16, C-7, FR-15, AC-17)

| Option | Verdict |
| --- | --- |
| Add a `renderAll` prop and a style variant to the shared `FAQAccordion` | Touches a component used on `/software` and `/ai-chatbot`. Any slip changes their markup, which NFR-07 forbids. |
| Native `<details>`/`<summary>` | Content is crawlable and works without JS. However, AC-17 requires "a button whose `aria-expanded` reflects its state", and `summary` does not expose that attribute. |
| **New page-specific `src/components/hardware/HardwareFaq.jsx`** | **Chosen.** `FAQAccordion.jsx` is untouched. |

**Markup contract:** a list in which each item is `<h3><button type="button" id="hw-faq-q-{i}" aria-expanded aria-controls="hw-faq-a-{i}">Q</button></h3>`, followed by `<div id="hw-faq-a-{i}" role="region" aria-labelledby="hw-faq-q-{i}" hidden={!open}>A</div>`.

- All four answers are always rendered. Collapsed answers carry the `hidden` attribute, so they are in the static HTML but hidden from view and from assistive technology.
- State is a single `openIndex`, defaulting to `0` as today. The server and the client therefore render the same markup on first paint, and hydration matches.
- Enter and Space work natively on `<button>`.
- Questions are wrapped in `h3` under the section `h2`, so the heading levels do not skip (AC-12).

**Trade-off, for owner question G-9.** Without JavaScript, answers 2 to 4 stay hidden: they are in the HTML for crawlers but cannot be opened. Rendering all four open on the server and collapsing them after hydration would fix that. It would add a post-hydration re-render and a layout change below the fold. Recommendation: accept the simpler behaviour.

### HW-2.4 Business copy to `src/data/` (FR-11, FR-12, PD-3, D-12, D-13)

- **New export `HARDWARE_PAGE` in `src/data/hardwareData.js`.** It holds every visible string on `/hardware`, including hero, CCTV, computers, servers, AMC row, process heading and intro, FAQ heading, closing, section labels and accessible names. It is the only copy source for the page and its components. No string is hard-coded in JSX.
- **Existing exports stay byte-compatible.** `HARDWARE_CATEGORIES`, `BUYING_PROCESS`, `HARDWARE_FAQS` and `HARDWARE_CONFIRMED_OFFERINGS` keep their fields and values, because `chatContext.js`, `homepageLowerContent.js` and the homepage suite read them.
  - The page's current computer and server wording (the JSX lists, the "terms to confirm" items, the maintenance checks and the service clarification) moves **verbatim** into `HARDWARE_PAGE` (G-7).
  - The CCTV planning cards move verbatim from `CCTVSelector.jsx` (G-6).
- **Derived lines.** These are built inside `hardwareData.js`, which the O-3 guard allows, so `Hardware.jsx` never names the fact identifiers:
  - **P-05** is `` `Installed and serviced on-site in ${ON_SITE_SUPPORT.regions[0]}.` `` It is only included when `ON_SITE_SUPPORT.available`. `hardwareData.js` gains `import { ON_SITE_SUPPORT } from './companyData.js';`. `companyData.js` imports nothing, so there is no cycle.
  - **P-08** is included only when `HARDWARE_CONFIRMED_OFFERINGS.cctvIntercomInstallation.offered`.
  - **P-09** is included only when `HARDWARE_CONFIRMED_OFFERINGS.amc.offered && publishedTerms === null`. If terms are ever published, the row disappears until copy is approved, rather than rendering unapproved terms. Its title and line equal the homepage S-2 AMC item. The suite asserts the equality; the strings are not imported from `homepageLowerContent.js`, because that would be circular, since `homepageLowerContent.js` imports `hardwareData.js`.
  - Update the comment above `HARDWARE_CONFIRMED_OFFERINGS` ("Not rendered by /hardware …") to name FEAT-008 D-12.
- **Case (G-5).** D-8 retires uppercase styling. Strings are stored with today's words. The proposal is that headings and labels use sentence case, for example "Computer sales & upgrades". This changes letter case only and is listed for the owner as G-5, because AC-15 compares visible text with `src/data/`.

### HW-2.5 Component topology

```
src/pages/Hardware.jsx                   composition; <div className="hw-page" ref={rootRef}>; font preload; useSectionRise(rootRef)
├── section (hero, no id)                H1 P-03, intro P-04, P-05, actions, in-page links to #cctv #computers #servers (D-10)
├── section#cctv  → components/hardware/HardwareCctv.jsx
│     ├── GlassSwitch name="hw-premises" (light)        HW-5
│     ├── CctvSceneA (renders null unless cctvScenesReady())   HW-6, HW-7
│     │     └── GlassSwitch name="hw-view" (dark)
│     ├── premises panels ×2 (both in SSR; CSS shows the checked one): action, planning cards (h3), scope note
│     └── guide link, quotation note, P-08
├── section#computers → components/hardware/HardwareServicePanel.jsx
├── section#servers   → HardwareServicePanel (+ clarification, AMC row P-09)
├── section (process, optional id="process")   4 × h3 steps from BUYING_PROCESS
├── section (questions, optional id="faqs")    components/hardware/HardwareFaq.jsx
└── section (closing, dark band, D-10)
```

- `src/components/hardware/GlassSwitch.jsx` is a reusable radio-group switch (HW-5). Its props are `name`, `legend`, `options [{ value, label }]`, `defaultValue` and `tone: 'light' | 'dark'`.
- **Retired components.** `src/components/CCTVSelector.jsx` and the current `src/pages/Hardware.jsx` move to `archive/hardware-v1/` with a README, following the `archive/homepage-v1/` precedent (G-10). No file in `src/` imports from `archive/`.
- **Anchors.** `id="cctv"`, `id="computers"` and `id="servers"` stay on `<section>` elements, so the global `scroll-margin-top: 7rem` clears the 80 px sticky header (FR-09, AC-13). The in-page hero links are plain `<a href="#cctv">` same-page fragments. React Router's `Link` does not scroll to hashes on the same route. Cross-route links (Footer, homepage) are unchanged and use `ScrollToTop`.
- **Heading outline (AC-12):**

  | Level | Headings |
  | --- | --- |
  | `h1` | Hero |
  | `h2` | Each section heading (CCTV is P-06) |
  | `h3` | Planning cards, scope sub-heads, process steps, FAQ questions and the AMC row |

  - **No `h4` anywhere.** The `strong` labels inside "terms to confirm" stay non-heading `strong` or `dt` elements.
  - **Story headline P-07** is either a styled `p` or an `h3`, whichever the designer chooses. Both keep the outline valid.
  - **Closing.** The closing heading becomes an `h2`.

---

## HW-3 Build and route contract (after FEAT-008)

| Item | Contract |
| --- | --- |
| Routes | There are still 17 pre-rendered routes. No route is added, removed or renamed. No change to `App.jsx` or `entry-server.jsx` routing, and no change to the `prerender.js` route list. |
| `/hardware` `<head>` | Byte-identical apart from the hashed asset file names. Title, description and canonical are unchanged (D-14, AC-21). |
| `/hardware` `<main>` | Root `div.hw-page`, which contains: one font preload; one `h1`; `id="cctv"`, `"computers"` and `"servers"`; P-05 to P-09; both CCTV premises panels; and every enquiry `href` from spec section 4 (`hardware_quote` ×2 or more, `cctv_commercial`, `cctv_residential`, `hardware_computers`, `hardware_servers`, `/services/cctv-installation`, the `COMPANY_INFO.whatsappLink` with `target="_blank" rel="noopener noreferrer"`). It also contains all four FAQ answers. It contains no `<img>` and no `hw-view` radios unless `cctvScenesReady()`. |
| Global CSS | `index-*.css` grows by about 4 KB gzip (AS-2). `Homepage.css` is unchanged. |
| Global JS | Gains the new components and data, a few KB. `CCTVSelector` leaves the bundle. |
| `dist/media/cctv-scenes/` | Absent by default. Present only when `cctvScenesReady()` is true, and then it holds exactly the files listed in the register. |
| Other routes | `<main>` is byte-identical to the baseline for all 16 other routes (HW-11). Outside `<main>`, only the hashed asset names change. |
| Client state | The CCTV switches keep no React state: they are native radios plus CSS (HW-5). The FAQ has one `openIndex`. The page adds no storage, cookies, analytics events or network requests (D-6). |

---

## HW-4 Failure behaviour

| Situation | Behaviour |
| --- | --- |
| JavaScript off or failed | Every section, heading and link is in the static HTML. **Both premises switches work**, because they are native radios with CSS `:has()` (HW-5). The business panel shows by default, and choosing home shows the home action and planning text. FAQ answer 1 is visible; answers 2 to 4 are in the HTML but hidden (G-9). No scroll rise runs. |
| No `:has()` support (AS-1) | `@supports not selector(:has(*))` hides the two switches and shows both premises panels, one after the other, with their own short headings. The comparison stays on the default "with visible CCTV" image. No content or link is lost. |
| No `backdrop-filter` | `@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))` swaps both glass tracks to solid fills that meet NFR-05. `prefers-reduced-transparency: reduce` uses the same solid fills. |
| Forced colours | Glass, gradients and shadows are removed. Tracks use `Canvas`/`CanvasText` borders. The selected segment uses a `Highlight` border plus its text and weight (AC-24). Focus uses `CanvasText`. |
| Reduced motion | The global rule removes all transitions and animations. `Hardware.css` also places every transition inside `@media (prefers-reduced-motion: no-preference)`. `useSectionRise` does not run. The pill and the scene change instantly (AC-19). |
| Font slow or failed | `swap` uses the `"Segoe UI", system-ui` fallback. No text is hidden. |
| Scene media not ready (D-17 open) | `CctvSceneA` renders nothing: no `<img>`, no comparison switch and no empty frame. The section still carries heading, headline, invitation, premises switch, action, planning detail, guide, note and P-08 (AC-01, AC-04, AC-05, AC-07). |
| Scene media ready but an image fails at runtime | The frame keeps its reserved aspect ratio and its dark fallback colour. On mount, the component checks `img.complete && img.naturalWidth === 0`, and listens for `error` after hydration, as the homepage DEF-V1-01 pattern does. A failure sets `data-media="failed"` on the frame, and CSS then hides the frame and the comparison switch. Text and actions are unaffected (AC-07). |
| Register enabled but a file is missing or its SHA-256 differs | `prerender.js` throws and the build fails, as ADR-008 does for a missing closing-band file. A half-configured media state never builds. |
| Register incomplete (any provenance field missing) | The predicate is false: the build ships without media and prints one warning line that lists the missing fields. |
| Stale anchor (`/hardware#amc`) | The page loads at the top with no error. No new anchor is added for AMC (D-12). |
| Contact handoff | Unchanged. `/contact` prepares a draft and never claims receipt (FR-13). |

---

## HW-5 Glass switches: mechanics, accessibility and fallbacks (ADR-011 Decision 3)

**Decision: native radio groups, with the visible state driven by CSS `:has()` and no React state.**

| Option | No-JS behaviour | Hydration | Keyboard and AT semantics | Verdict |
| --- | --- | --- | --- | --- |
| S-1 Buttons with `aria-pressed` and React state (the preview pattern, with JS measuring the pill) | Inert switch. The home action is only reachable with JS. If its panel is not rendered, AC-21 (`cctv_residential` in the static HTML) fails; if it is rendered `hidden`, AC-19 ("every link visible") fails. | Needs a matching first render. The pill needs `offsetLeft` measurements, a `resize` listener and `document.fonts`. | Toggle buttons, Tab to each. | Rejected |
| **S-2 `<fieldset>` + `<legend>` + two `<input type="radio">` inside `<label>`s, with CSS `:has()` controlling panels, scene and pill** | Fully works | Nothing to reconcile, since uncontrolled radios use `defaultChecked`. | Native radio group: Tab enters once, arrow keys switch, and the state is announced as "checked" (AC-06). | **Chosen** |

**Mechanics:**

- **Equal-width segments.** Each switch uses `display: grid; grid-template-columns: 1fr 1fr`. The sliding pill is a `::before` with `width: calc(50% - inset)`. It is positioned by `transform: translateX(0 | 100%)` under `.hw-switch:has(input[value="home"]:checked)`. No measuring script is needed, and the pill is correct in the static HTML. The labels are similar in length ("For my business" / "For my home"; "With visible CCTV" / "Without visible CCTV"). If the designer's `design.md` needs unequal widths, that is a design change to raise with the architect.
- **Showing the active premises.** Panels and images switch with selectors such as `.hw-cctv:has(input[name="hw-premises"][value="home"]:checked) .hw-premises--business { display: none }`. These rules sit inside `@supports selector(:has(*))`, so a browser without `:has()` falls through to the "show everything" fallback in HW-4.
- **Back navigation.** Radios do not create history entries: Back leaves the page (spec 6.2). If the browser restores the radio state on back or forward navigation, CSS reflects it, and React does not override uncontrolled inputs.
- **Names and ids.** Radio names are `hw-premises` and `hw-view`, and they are unique on the page. Default checked values are `business` (D-15) and `with` (D-3).

**Accessibility requirements:**

- **Labels.** The `legend` is visually hidden and taken from `HARDWARE_PAGE`, for example "Choose your premises" and "Compare the entrance". Label text comes from spec 3.1.
- **Target size.** Each `label` is the target, at least 44 px tall (NFR-01).
- **Focus.** The input is visually hidden but focusable, not `display: none`. Focus is drawn on the label through `label:has(input:focus-visible)`:
  - The light switch uses `3px solid var(--blue)`, offset 4 px.
  - **The dark comparison switch over imagery** cannot rely on `#224c88`. It uses the S-6 `#9fd9cf` (the mockup value), and adds a 1 px `#12283e` inner ring if the dry run shows the outline below 3:1 over light image areas. This is an **AC-10 exception** in the same spirit as the dark-band exception. The owner sees it as G-11.
- **Selected state without colour (AC-20, AC-24).** The preview's selected pill (`#c5d5ed` border on a near-white track) is 1.41:1 against the canvas, which is below 3:1. The selected segment therefore needs a second cue, for example a heavier weight plus a 1 px `#224c88` border or an inner tick, so it is identifiable by text and fill. The designer chooses the cue in `design.md`.
- **Contrast of the dark glass (NFR-05).** White 13 px text on the preview's `rgba(18,40,62,.58)` glass measures **3.91:1** in the worst case (white backdrop). At `.64` it is **4.69:1**, and at `.66` it is **5.00:1** (computed 2026-12-11, WCAG formula, sRGB blending). Text shadow does not count. **The alpha floor is 0.66**, unless the designer places the switch only inside a measured dark overlay and records that measurement. Navy text on the selected light pill over the dark glass measures 8.9:1 or better.

**Coordination with `mockup.html` (it arrived 2026-12-11, after this section was drafted; `design.md` was not yet present).**

| Mockup choice | Build treatment |
| --- | --- |
| Switches built as `role="group"` buttons with `aria-pressed`. A script measures the pill and adds `.is-enhanced`; until then the selected button is styled directly. | This is option S-1. **The build keeps the mockup's look but uses S-2 mechanics.** The selected segment's static style (`border: 1px solid var(--accent-hw)`, white-to-`--tint-hw` gradient) becomes the `:checked` label style, and the pill becomes the CSS `::before` described above. A trade-off between design and technical constraint, recorded as T-10. |
| Glass alpha: `.hw-compare` uses `rgb(18 40 62 / .76)` | Meets the 0.66 floor (about 6.6:1 or better for white text in the worst case) |
| Selected cue: a `#2456a6` border on the selected segment | Meets the non-colour-only cue requirement (border against the white track is about 7:1) |
| Pill transition 300 ms | Within the 400 ms cap |
| Scene cross-fade 240 ms, opacity only | Adopted. The cap below is set to 240 ms. |
| Story headline: a `<p>` using the S-5 display clamp | Fits HW-2.5 |
| Comparison focus colour `#9fd9cf` (the S-6 precedent) | Adopted for G-11, with one risk: at a 2 px offset the outline can sit over a light image area, where `#9fd9cf` falls below 3:1. QA checks it on the dry run (G-4). If it fails, a 1 px `#12283e` inner ring is added. |

**Motion (owner-approved exception, spec 5.1):**

- **Pill.** The pill slide is a `transform` transition of 400 ms or less, as in the preview.
- **Scene change.** The **change of view within a premises** is a cross-fade of 240 ms or less (the mockup value), with **opacity only**. The preview's `filter: blur(3px)` is dropped to keep the change compositor-only (ADR-006 already excludes `filter`). The designer can ask for blur back at Gate B.
  - The two images of the active premises are stacked.
  - The inactive one is `opacity: 0; visibility: hidden`, so it is also hidden from assistive technology. Its transition is `opacity 240ms, visibility 0s 240ms`.
- **Premises change.** A change of premises swaps the image pair without a transition.
- **Reduced motion.** Every transition sits under `prefers-reduced-motion: no-preference`. The global reduce rule also removes them.
- **Scope.** None of this motion reveals content. The end state is set by CSS state, not by the animation.

---

## HW-6 Treatment A as the build candidate, with B kept feasible (D-2, D-3, D-4)

- **The A scene is the only treatment that will be built.** `HARDWARE_PAGE.cctv.treatment = 'A'`. The suite asserts `'A'`.
- **Slot contract.** The scene is one slot inside `HardwareCctv`, a figure with a fixed aspect ratio. **No essential text is drawn on the image.** P-06, P-07, the actions and the notes are HTML outside the image frame. If the designer overlays the headline on the scene, the overlay text must reach 4.5:1 against the overlay gradient alone, measured over a white image. The frame's fallback background must also keep that text legible when the image fails.
- **The premises switch is independent of the scene.** It drives panels and actions whether or not a scene is present.
- **B later.** B would replace `CctvSceneA` with a `CctvStoryB` in the same slot. That component would use its own register entries (a sequence plus an equivalent still) under the same gate. **B needs a new ADR (C-8) before build.** It is a meaningful motion sequence, which is a class that ADR-006, ADR-007 and the ADR-007 addendum V1 do not cover. A carried-over rule set would start from the addendum V1 rules:
  - no media in the server HTML
  - nothing fetched under reduced motion, Save-Data or narrow viewports
  - a pause control
  - a still for everyone else (FR-03, AC-03, AC-07)
- **No-media A (G-3).** While D-17 is open, A ships without a scene, so the comparison (AC-02) does not exist on the built site. AC-02 is then recorded as "Not applicable: media withheld (D-17)" at Gate C, or Gate C waits for D-17. Recommendation: ship without it, since AC-07 already requires that state to be complete.

---

## HW-7 Image assets and the D-17 gate (ADR-011 Decisions 1 and 2)

**Files.** Web versions of the stills are tracked at `media/cctv-scenes/`, outside `public/`, following ADR-008 Decision 4. They are never imported from JS. `scripts/prerender.js` copies them to `dist/media/cctv-scenes/` only when `cctvScenesReady()` is true. Nothing is read from `docs/`, as the existing FR-06 assertion requires.

**Register, data only: `src/data/cctvSceneRegister.js`.** No logic, no imports:

```js
// FEAT-008 (ADR-011): CCTV scene stills. Editing this file and media/cctv-scenes/ is the only change needed to
// add, swap or withdraw a still. An entry ships only when every field is complete and `enabled` is true.
export const CCTV_SCENE_REGISTER = {
  enabled: false,          // owner switch; false withdraws all stills without deleting provenance
  reviewOverride: false,   // local concept review only (G-4); npm test fails while true; refused on Vercel
  slots: {
    'shop-with': null,     // each slot: { files: [{ name, width, sha256 }], width, height, alt, caption?,
    'shop-without': null,  //   type: 'B', status: 'approved' | 'concept',
    'home-with': null,     //   provenance: { generator, author, date, processing, watermarkDecision, termsConfirmed } }
    'home-without': null,
  },
};
```

**Predicate in `src/config/hardwareMedia.js`, alongside `CCTV_MEDIA = { sourceDirectory: 'media/cctv-scenes', urlBase: '/media/cctv-scenes' }`:**

- `cctvSceneProblems(register)` returns a list of missing or invalid fields. The checks are:
  - all four slots are present (A needs both pairs)
  - every entry has `width`, `height` and `alt`
  - `alt` ends with "(illustration)" (P-12)
  - there is at least one file, and each file has `name`, `width` and a 64-hex `sha256`
  - `type === 'B'`
  - `provenance.generator`, `author`, `date`, `processing` and `watermarkDecision` are non-empty
  - `provenance.termsConfirmed === true`
  - `status === 'approved'`
  - **Override rule.** When `reviewOverride` is true, a slot with `status: 'concept'` skips the three provenance and status checks above. It still has to pass the slot, file, dimension, alt and hash checks. No other relaxation exists.
- `cctvScenesReady(register)` returns `register.enabled && cctvSceneProblems(register).length === 0`.
- The component, `prerender.js` and the tests all use this one predicate, following the `hasClosingVideo()` pattern from ADR-008.

**Prerender step:**

1. If the predicate is true, check that each listed file exists in `media/cctv-scenes/` and that its SHA-256 equals the register value; otherwise throw.
2. Copy the files to `dist/media/cctv-scenes/`.
3. If `reviewOverride` is true and `process.env.VERCEL` is set, throw ("concept media cannot build on Vercel").
4. If `enabled` is true but the predicate is false, print the problems and continue without media.

**Markup when ready:**

- The scene uses `<img src srcset sizes width height alt decoding="async">` with stable unhashed URLs `/media/cctv-scenes/<name>`.
- The default image (business, with camera) uses `loading="eager"`. The other three use `loading="lazy"`.
- The frame reserves its space with `aspect-ratio` and the `width`/`height` attributes (NFR-08, AC-23).
- If `design.md` needs a different mobile crop, slots may add files with a `media` query, and the component then renders `<picture><source media>`.
- A visible caption is optional. Use one if the designer wants it, with wording from `HARDWARE_PAGE` (for example the homepage's "Illustrations are fictional." pattern).

**Budgets:**

| Item | Limit |
| --- | --- |
| Format | WebP (supported by every target browser) |
| Each 960 w file | 100 KB or less |
| Each 1600 w file | 200 KB or less |
| Total under `media/cctv-scenes/` | 1.2 MB or less |

The suite enforces these budgets.

**Conversion.** No converter is installed (HW-1). A one-off scratchpad script may encode WebP through headless Chrome's canvas (`toBlob('image/webp', q)`). A converter the owner already uses is also fine. The method goes into `provenance.processing`. No new npm dependency is added for this.

**Swapping, adding or withdrawing (no code change):**

| Action | Steps |
| --- | --- |
| Add or swap | Put the files in `media/cctv-scenes/`, fill or edit the slot entry, then run `npm.cmd test` and `npm.cmd run build`. |
| Withdraw | Set `enabled: false`, or set a slot to `null`. The next build ships without media and with no comparison switch. Delete the files if they must leave the repository too. |
| Integrity | The suite fails if `media/cctv-scenes/` contains a file that no slot references while the register is not ready. Concept files left behind after a dry run are caught this way. |

**Concept stills today.** The four PNGs stay in `docs/` and are not referenced by the build. Their alt text must say "(illustration)". R-5, the background differences between pairs, is reviewed at the designer's design check before `status` can become `'approved'`.

---

## HW-8 Scroll motion (D-11)

- **Scroll rise.** `Hardware.jsx` calls `useSectionRise(rootRef)` and puts `data-rise=""` on the inner wrapper of each section below the hero.
  - There is no CSS rule for `[data-rise]`, as ADR-007 Decision 1 requires.
  - Elements in view at load never animate, and reduced motion disables the rise.
- **Not used on `/hardware`:**
  - No ADR-006 ambient background, no ADR-009 hero settle, and no nudge or compact floating controls. Those stay `/`-only, through the existing `isHomePath`.
  - No `@keyframes` in `Hardware.css`. Motion is limited to the transitions in HW-5 and the homepage-mirrored 150 ms colour and border transitions, all under `no-preference`.

---

## HW-9 Security and privacy review (`website-security-architecture`)

- **No new server surface.** There is no API, environment variable, secret, third-party request or script. Provider credentials are unaffected, and the Zero-Cost Native Voice Engine Rule does not apply, since there are no voice changes.
- **No new storage or analytics** (D-6). Radios do not persist state. The browser may restore form state on Back, which is local and is not sent anywhere.
- **External link.** The WhatsApp link keeps `target="_blank" rel="noopener noreferrer"` (AC-14).
- **Media.** Files are self-hosted and stored outside `public/`. They are integrity-pinned by SHA-256 in the register.
  - AI-generated people in a scene are not real persons. A future real photograph is ADR-007 type C and would need an opaque consent reference. **No personal data may appear in the register or the repository.**
- **Claims.** These checks are part of the new suite:
  - `HARDWARE_PAGE` strings pass the same claims scan as the homepage data. Banned words are listed in spec 3.2 and AC-15.
  - P-09 renders only while `publishedTerms === null`.
- **Concept-media leak.** `reviewOverride` cannot pass `npm.cmd test` and cannot build on Vercel (HW-7).

---

## HW-10 Test impact (Lesson 004 applied)

**Existing suites. None of their assertions needs to change.**

| Suite | Why it stays green |
| --- | --- |
| `verify_homepage.cjs` | `Homepage.css` and homepage markup are unchanged. `/hardware` avoids the isolation regex words (HW-2.1). The O-3 guard holds because the facts are derived in `hardwareData.js` (HW-2.4). The `main.jsx` import regex allows a third import. The FEAT-006 "no CSS rule for `[data-rise`" check reads `Homepage.css` only. **Optional comment-only edit:** the O-3 comment can note that FEAT-008 renders derived strings on `/hardware`. |
| `verify_seo_prerender.cjs` | Title, description and canonical are unchanged, and the file still exceeds 5,000 characters. |
| `verify_chatbot.cjs` and the chat grounding | `HARDWARE_CATEGORIES` and `HARDWARE_FAQS` are unchanged. |

**New suite `test/verify_hardware.cjs`.** It is added to `package.json` `test` after `verify_homepage.cjs`, which changes the scripted suite count from 13 to 14 (G-8; CLAUDE.md wording needs owner approval). The checks are:

1. **CSS scope.** The same parser as `assertScopedCss`, applied to `src/pages/Hardware.css`, with every selector matching `^\.hw-page(?![\w-])`. There is no `@font-face`, `@keyframes`, `infinite` or `:root`. Every `transition` sits inside a `prefers-reduced-motion: no-preference` block. `backdrop-filter` appears only in `.hw-switch` rules, and both `@supports not (…backdrop-filter…)` and `@media (forced-colors: active)` blocks exist. No forbidden class word (HW-2.1 item 1) appears. `main.jsx` imports `./pages/Hardware.css` after `Homepage.css`.
2. **Parity map.** A table of `[homepage selector, hardware selector, properties | 'all', media context]`. For each row, the declarations are read from both files and asserted equal after whitespace normalisation. The `.hw-page` root custom properties must equal the same-named properties in `.homepage-opening` and `.homepage-opening .lower`. The allowed differences (HW-2.1 item 5) are listed in the test with their reasons.
3. **Static HTML of `/hardware`** (`dist/hardware/index.html`, outer `<main>` slice):
   - exactly one `<h1`, and a heading sequence with no skipped level and no `<h4`
   - the `id`s `cctv`, `computers` and `servers` on `<section` elements
   - the exact multiset of enquiry `href`s from spec section 4, including the WhatsApp `target`/`rel`
   - P-03 and P-05 to P-09, and all `HARDWARE_PAGE` headings
   - all four FAQ questions and answers, with `aria-expanded` and `aria-controls`; answers 2 to 4 carry `hidden`
   - one font preload inside `<main>`
   - none of `font-heading`, `btn-hardware`, `btn-secondary`, `btn-primary`, `badge-hardware`, `content-card`, `accent-teal`, `text-accent-blue`, `Hardware Division`, `animate-in`
   - both premises panels and the `hw-premises` radios, with `business` checked
4. **Claims.** The spec 3.2 and AC-15 ban list applied to `HARDWARE_PAGE` and to the text of `<main>`, case-insensitive and in an enquiry context. No digit appears outside `src/data/` values or step numbers.
5. **Media gate.**
   - When `cctvScenesReady()` is false: no `<img` and no `hw-view` in `#cctv`, and no `dist/media/cctv-scenes`.
   - When it is true: each file exists in `dist`, with SHA-256 matching the register and within the budget; each `<img>` has `width`, `height` and the register `alt`.
   - In every case, `reviewOverride === false`, and every file in `media/cctv-scenes/` is referenced by a slot.
6. **Data.** P-09 equals the homepage S-2 AMC title and line. `HARDWARE_PAGE.cctv.treatment === 'A'`. The four existing exports are deep-equal to a snapshot taken at step 0, to protect the chat grounding.

**QA-only checks (browser, built site)** are owned by QA's TCs: computed styles (AC-08, AC-09, AC-11), focus (AC-10), anchors under the sticky header (AC-13), viewports (AC-18), `getAnimations()` (AC-19), the contrast scan (AC-20), network and CLS (AC-23), and forced colours and greyscale (AC-24).

---

## HW-11 Isolation baseline (NFR-07, AC-22), using the Lesson 003 convention

Before any edit, build the unchanged tree, then copy the **complete** `dist/` to `%TEMP%\saurik-feat008-before\dist`. Hash each route's `<main>` with the script below, then repeat on the final build. Hash copies, never the live `dist/`, because concurrent builds were observed rewriting it.

```js
// node hash-main.cjs <distDir>  -> JSON. SHA-256 over the UTF-8 of the OUTER slice '<main' ... '</main>' inclusive;
// sizes are UTF-8 bytes (Lesson 003). Save under the scratchpad, not the repo.
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const dist = process.argv[2];
const files = ['index.html', 'software', 'hardware', 'about', 'contact', 'privacy', 'use-cases', 'use-cases/fmcg-demand-planning',
  'use-cases/manufacturing-demand-planning', 'use-cases/apparel-demand-planning', 'services/website-development',
  'services/cctv-installation', 'services/custom-software', 'ai-chatbot', 'terms', 'refund-policy', '404.html']
  .map((r) => (r.endsWith('.html') ? r : `${r}/index.html`));
const out = {};
for (const f of files) {
  const html = fs.readFileSync(path.join(dist, f), 'utf8');
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>') + '</main>'.length);
  out[f] = { sha256: crypto.createHash('sha256').update(main, 'utf8').digest('hex'), bytes: Buffer.byteLength(main, 'utf8') };
}
console.log(JSON.stringify(out, null, 2));
```

**Expected result:** all 16 entries other than `hardware/index.html` are identical. Outside `<main>`, the only differences on any route are the hashed `index-*.css` and `index-*.js` names. QA also compares `/`, `/software`, `/services/cctv-installation` and `/contact` visually at 390 and 1440 px (AC-22). The global CSS changed, so this visual check is still needed even when the hashes match.

---

## HW-12 Trade-offs recorded for Gate B

| ID | Trade-off | Choice and reason |
| --- | --- | --- |
| T-1 | Duplicated values (`Hardware.css`) versus editing the released homepage | Duplicate, with the parity test. FEAT-004 consolidates later. |
| T-2 | About 4 KB gzip of CSS on every route versus a per-route stylesheet | Global, as ADR-008 Decision 2 already accepts for the homepage. Revisit with FEAT-004 or route splitting. |
| T-3 | Radio + `:has()` (works without JS, no state) versus React state (familiar pattern) | Radios. They meet AC-19 and AC-21 strictly, and a missing `:has()` still shows all content. |
| T-4 | Opacity-only cross-fade versus the preview's blur | Opacity only, which is compositor-only. The designer may ask for blur back at Gate B. |
| T-5 | Glass alpha 0.58 (preview look) versus 0.66 (4.5:1 worst case) | 0.66 or higher, unless a measured overlay guarantees the contrast (HW-5). This is a design-versus-accessibility conflict, recorded for the designer. |
| T-6 | Comparison focus ring: `#224c88` (AC-10 literal) versus the designer's `#9fd9cf` over photos | `#9fd9cf` (mockup, S-6 precedent). `#224c88` can fall below 3:1 over a dark image. A 1 px navy inner ring is the fallback if the dry run shows a light-area failure (G-11). |
| T-10 | Mockup switch mechanics (`aria-pressed` buttons and a script-measured pill) versus ADR-011 radios with `:has()` | Radios with the mockup's visual values. They work without JS and need no measuring script. The visual result is the same. |
| T-7 | AC-11 asks for the premises toggle to match a homepage chip, but the owner approved glass for that toggle | Glass wins, as the owner-approved direction. QA compares font family, size, weight and minimum height only for that pair (G-12). |
| T-8 | FAQ answers 2 to 4 hidden without JS versus a server-open, client-collapse pattern | Hidden (G-9). Crawlability, the purpose of D-16, is met either way. |
| T-9 | JSON register (clearly "not code") versus a JS data module | JS data module. Node ESM in the suites cannot import JSON without import attributes (AS-3). |

---

## HW-13 Rollback

| Scope | How |
| --- | --- |
| Whole feature | Revert the FEAT-008 commit or commits. The previous `Hardware.jsx` and `CCTVSelector.jsx` are also kept in `archive/hardware-v1/` for reference. |
| Images only | Set `CCTV_SCENE_REGISTER.enabled = false` (data edit), then rebuild. The page ships without a scene or comparison switch. |
| Styling only | Removing the `Hardware.css` import is **not** a safe partial rollback, because the new markup depends on it. Revert the whole feature instead. |

No production system, endpoint or storage is affected. Deployment remains a separate owner authorization after Gate C.

---

## HW-14 Risks

| ID | Risk | Mitigation |
| --- | --- | --- |
| R-A | `:has()` is missing in an old in-app browser | The `@supports` fallback shows all content (HW-4). QA checks it once by disabling the rules in DevTools. |
| R-B | Homepage values change later and `/hardware` silently drifts | The parity test fails until both files are updated together. |
| R-C | Glass text contrast over photographs | Alpha floor of 0.66, solid fallbacks, and an AC-20 scan in each premises and view state with images on (dry run, G-4). |
| R-D | D-17 stays open, so AC-02, AC-23 (image part) and the image cases of AC-06 and AC-20 cannot be verified on the shipped build | G-3 and G-4. |
| R-E | Sentence-casing existing headings counts as a wording change under AC-15 | G-5. |
| R-F | The O-3 guard is satisfied in letter while its spirit ("not on `/hardware` until the owner asks") has changed | The owner asked, through D-12 and D-13. `architecture.md` line 105 is updated in plan step 11. The optional test comment notes it. |
| R-G | No image tool is installed, so WebP conversion is a manual step | HW-7 conversion note. It only matters once D-17 closes. |
| R-H | The designer's `design.md` was not yet available when this was written (2026-12-11). Values may need patterns this design does not mirror. | Plan step 4 is blocked on `design.md`. A new pattern that does not fit HW-2.1 or HW-5 goes back to the architect, and the change is logged in `task.md`. |

---

## HW-15 Owner decisions needed at Gate B

| ID | Decision | Recommendation |
| --- | --- | --- |
| G-1 | ADR-010: page-scoped `Hardware.css` with a parity test, about 4 KB gzip CSS site-wide, and the font preload in `/hardware`'s `<main>` | Approve |
| G-2 | ADR-011: register-gated stills. "Swap without code changes" means editing the data register and the media files only (AS-3). | Approve |
| G-3 | If D-17 is still open at build or Gate C, ship A **without** the scene and comparison switch (AC-02 marked not applicable), rather than hold the release | Ship without |
| G-4 | Allow a **local-only** concept dry run (`reviewOverride`, with converted concept stills that are never committed), so that QA can verify the image states before D-17 closes | Allow |
| G-5 | Sentence case for existing headings and labels (no word changes) | Approve |
| G-6 | CCTV copy disposition. Keep verbatim: the three planning cards per premises, the per-premises context line and scope note, and the residential "Company name is optional…" line. Replace with spec 3.1 rows: "Choose Your CCTV Requirement" (by P-06), the "Select a premises type…" line (by the invitation), "Detailed CCTV Guide" (by "Read the CCTV installation guide") and "Request Commercial/Home CCTV Quote" (by "Discuss CCTV for my business/home"). Drop the "Surveillance Planning" badge. | Approve |
| G-7 | Keep the page's current computer and server wording (verbatim into `HARDWARE_PAGE`), leaving the differently worded `HARDWARE_CATEGORIES[*].scope` used by the chat unchanged. Consolidation is a later copy task. | Approve |
| G-8 | Add `test/verify_hardware.cjs` (14 scripted suites) and update the suite count in CLAUDE.md | Approve |
| G-9 | FAQ answers 2 to 4 hidden without JavaScript (still in the static HTML) | Accept |
| G-10 | Archive the old `Hardware.jsx` and `CCTVSelector.jsx` to `archive/hardware-v1/` | Approve |
| G-11 | AC-10 exception: comparison-switch focus ring `#9fd9cf` (designer, S-6 precedent), with a 1 px navy inner ring added if the dry run shows a light-image failure | Approve |
| G-12 | AC-11: compare the glass premises switch with a homepage chip on font, size, weight and minimum height only | Approve |
