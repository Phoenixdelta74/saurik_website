# FEAT-003 — Homepage task checklist

- **Current milestone** · Built localhost preview ready for comparison
- **Related documents** · [Specification](spec.md) · [Technical design](technical-design.md) · [Implementation plan](plan.md)

## Design

- [x] **T-01 · Design** — Draft first opening concepts. See [desktop](desktop.png), [mobile](mobile.png), and the [animated mockup](mockup.html). The standalone draft was checked in Chrome at the five spec widths for button placement, keyboard focus, destination paths, and reduced motion.
- [x] **T-02 · Design** — Draft the three motion frames and the Saurik Track story. See the [first storyboard](storyboard.png).
- [x] **T-03 · Design and owner** — The owner reviewed the refined concept and directed the developer to proceed with the opt-in preview. The matched-width comparisons are below. Covers AC-07.

| Review item | First concept | Refined concept |
| --- | --- | --- |
| Desktop, 1440 px | [Desktop](desktop.png) | [Refined desktop](refined-desktop.png) |
| Mobile, 390 px | [Mobile](mobile.png) | [Refined mobile](refined-mobile.png) |
| Three motion beats | [Storyboard](storyboard.png) | [Refined storyboard](refined-storyboard.png) |
| Animated mockup | [First concept](mockup.html) | [Refined concept](refined.html) |

The Full Stack Developer prepared the refined standalone concept with local Inter Variable at weight 480, a warm canvas, a localized blue and teal palette, and equal treatment for the two service actions. Chrome confirmed the actual font, one-time motion, reduced motion, no horizontal overflow at all five spec widths, and visible keyboard focus on both service actions. At 360 px, the actions remained visible with the font blocked, and the resting scene and links remained visible with JavaScript disabled. The links were checked against the intended paths in the mockup. Full destination navigation, app integration, and preview QA remain in the build phase.

The current application baseline passed `npm.cmd run build` and `npm.cmd test`. The build pre-rendered the standard 17 routes and emitted a non-blocking bundle-size warning.

## Build after T-03 approval

- [x] **T-04 · Developer** — Added the shared build guard, both routers, preview pre-render files, and matching noindex and canonical metadata. Verified direct loading of both URL forms. Covers AC-06.
- [x] **T-05 · Developer** — Integrated the scoped opening and Saurik Track story in `src/pages/Home.jsx`. The build stages the local font and license only for the preview. Verified static links, the resting visual, and one-time motion after hydration. Covers AC-01 through AC-05 and AC-08.
- [x] **T-06 · Developer** — Excluded preview activity in `public/site-metrics.js` before identifier assignment or requests. The regression test also checks consented events on the original homepage.
- [x] **T-07 · Developer** — Added `test/verify_homepage_preview.cjs` to `npm.cmd test` with coverage for both flag states, static links, preview metadata, sitemap exclusion, assets, and metrics.

## Verify the built variant

| ID | Spec | Evidence to record |
| --- | --- | --- |
| TC-01 | AC-01 | Inspect HTML for both service anchors, then activate each by keyboard and confirm the actual destination. |
| TC-02 | AC-02 | Direct-load the preview and confirm the three visual beats play once, remain at rest, and leave the actions usable. |
| TC-03 | AC-03 | Repeat with JavaScript disabled, reduced motion enabled, and animation unavailable. The finished frame, descriptions, and links remain usable. |
| TC-04 | AC-04 | At 360, 390, 768, 1024, and 1440 px, confirm ordering, visible focus, contrast, touch targets, overflow, and widget clearance. Record original-versus-variant loading and layout stability under identical throttling. |
| TC-05 | AC-05 | Verify the story states and click the real `/track/` link from the built preview. |
| TC-06 | AC-06 | Verify root content and metadata in both builds, conditional preview output, sitemap exclusion, preview noindex and canonical before and after hydration, and direct load with no recoverable hydration warnings. Confirm flag-off rollback. |
| TC-07 | AC-07 | Attach matched-width comparison images and record the owner’s decision in T-03. |
| TC-08 | AC-08 | Block the preview WOFF2 request and retry under a slow connection. The system fallback stays legible and neither service action is hidden or displaced below the initial mobile viewport. |

- [x] **T-08 · QA** — TC-01 through TC-08 passed in design review, automated checks, and the local Chrome review as applicable. The initial clean URL exposed a static routing defect, recorded as DEF-01 and resolved by emitting matching clean-URL HTML files in enabled builds. TC-03 and TC-06 were retested.
- [ ] **T-09 · Owner** — Choose whether to retain the current homepage, promote the new design, or define a live experiment after reviewing both builds. Record authorization separately for any production rollout.
  - **2026-12-04 (owner, via FEAT-007 Gate A):** decision handed to FEAT-007 (`docs/homepage-promotion/`): the owner chose to **promote** the redesign to `/`. This item closes as "released via FEAT-007" only when FEAT-007 Gate C (T-14) approves; production deployment still needs separate authorization (FEAT-007 T-15).

## Amendment A1 — Company-first content swap (2026-11-25)

- [x] **T-14 · Owner (Gate A, approved 2026-11-25)** — Owner approved the A1.4 copy table and A1.10 items in chat: 48-hour commitment is resolution, all customers, working hours; C-02/C-05/C-09 approved; networking stays off the homepage. Original note: — Review [spec Amendment A1](spec.md#amendment-a1--company-first-content-swap-2026-11-25). The owner answered Q1 to Q13 on 2026-11-25. Before this item can be checked, the owner must confirm the A1.4 copy table and the three items in A1.10. Approval covers AC-09 to AC-21 for the preview route only. Do not start architecture, design, test cases, or build for A1 until this is checked. T-09 stays open, and `/` is unchanged.

## Amendment A1 — build

Sources:

- [Technical design A1](technical-design.md#amendment-a1--company-first-content-swap-2026-11-25), sections A1-1 to A1-12
- [Plan A1](plan.md#amendment-a1--implementation-plan-company-first-content-swap)
- [A1 design](a1-design.md), from the designer

AC-01, AC-04, AC-06 and AC-08 still apply to the preview. AC-02, AC-03 and AC-05 are superseded. QA's test cases for AC-09 to AC-21 go under QA's own heading in this file.

- [x] **T-15 · Owner (Gate B, approved 2026-11-25)** — Owner approved in chat with all five designer/architect recommendations: tab order option A (buttons then cards); card accent bar and icon use #2456A6/#087F72 while buttons keep current inks; keep the gradient panel; strip stacks below 981 px; accept the 1440 px headline break. Approve the A1 technical design, plan, and [A1 design](a1-design.md).
  - Choose the FR-09a tab-order option. The technical design recommends option 1 (four tab stops; see A1-6).
  - Confirm the card accent values. AC-11 names `#2456a6` and `#087f72`; the actions keep `#224c88` and `#00655c` (A1-4).
  - Do not start T-17 or later until this is checked.
- [ ] **T-16 · QA (stage 3)** — Write TC-XX for AC-09 to AC-21, and re-map AC-01, AC-04, AC-06 and AC-08 for the preview. Derive them from spec A1 only, before the build.
- [x] **T-17 · Developer** — Record the pre-change baselines before editing `src/` (A1-8).
  - Build both modes and hash **copies** of `dist/`.
  - Record the time, file counts, the `/` and `/hardware` hashes and character lengths, whether `/` equals `64ebc693…895321` (33,704 characters), and the bundle filenames.
  - Record whether "Follow a field visit" is present in the flag-off JS bundle. This decides the conditional bundle assertion in A1-7.
  - Covers AC-20 and AC-21 (baseline).
  - **Done (2026-11-25, developer).** Reused QA's TC-A1-00 baseline as directed. Before any `src/` edit, the repo `dist/` (flag off, `index-CMw0xQBh.js`) matched `baseline-flag-off.json` whole-file for all 20 HTML files and was copied as the pre-change reference. "Follow a field visit" was absent from the flag-off JS bundle, so the conditional bundle assertion was added (C-01 only in flag-on bundles).
- [x] **T-18 · Developer** — Add the FR-16 facts as **new exports only** (A1-2). Existing exports must stay byte-unchanged. Covers AC-21 and FR-16.
  - `SUPPORT_COMMITMENT` and `ON_SITE_SUPPORT` in `src/data/companyData.js`
  - `HARDWARE_CONFIRMED_OFFERINGS` in `src/data/hardwareData.js`
  - **Done.** Three new named exports appended; no existing export changed (`git diff` shows additions only). AMC has `publishedTerms: null`; networking absent.
- [x] **T-19 · Developer** — Create `src/data/homepagePreviewContent.js` with the hero, division cards (including `accessibleName`), strip, reasons, and support fallback (A1-2).
  - Interpolate only the fact tokens and `COMPANY_INFO.shortName`.
  - Import nothing but the two data modules.
  - Covers AC-19 and FR-13.
  - **Done.** `src/data/homepagePreviewContent.js` also exports `HOMEPAGE_PREVIEW_BRAND` (= `COMPANY_INFO.shortName`) so the component can wrap the brand in the design's `.brand-name` nowrap span without a literal. C-11 switches to `HOMEPAGE_PREVIEW_SUPPORT_FALLBACK` when `SUPPORT_COMMITMENT.active` is false.
- [x] **T-20 · Developer** — Rewrite `src/components/HomepagePreview.jsx` per A1-3.
  - Remove `TrackScene`, `trackSteps`, the story section, and the `/track/` link.
  - Render the hero copy and actions, the two whole-card links (icon map `Monitor` and `Code2`, `aria-label` from data, no nested controls, no `tabindex` unless Gate B chose option 2), the three-item strip, and the "Why businesses choose" section from data.
  - Set `data-motion` after mount.
  - Covers AC-09 to AC-14 and AC-16.
  - **Done.** Tab order option A (Gate B): no `tabindex`. Cards are `ul.division-cards > li > a.division-card.division-card--{id}` with `aria-label` from data, `Monitor` / `Code2` icon tile, label, `ArrowRight`, and line; strip is `ul.hero-strip`; reasons use `ul.story-grid` under `h2#preview-reasons-title`. `data-motion="ready"` is set on `.division-panel` after mount.
- [x] **T-21 · Developer** — Update `src/components/HomepagePreview.css` per A1-4, A1-5 and [A1 design](a1-design.md). Covers AC-11, AC-16, AC-17 and AC-18.
  - Delete the Track scene, scene keyframes, `figcaption` and `product-link` rules.
  - Extend the list reset to `ul`.
  - Add the card, strip and decorative-only one-time motion under `prefers-reduced-motion: no-preference`.
  - Do not change `.wrap`, the 1180 px and 760 px breakpoints, the canvas, the type scale, or DEF-08.
  - **Done.** Accent bar (3 px `::before`) and icon tile use `#2456a6` / `#087f72`; action inks unchanged. Gradient panel kept; strip stacks at ≤980 px. Motion: `hp-card-settle` (translateY 6 px, 240 ms) and `hp-accent-grow` (scaleY, 320 ms + 120 ms), once, transform only, inside `prefers-reduced-motion: no-preference`; hover transitions also only there. `.wrap`, breakpoints, canvas, type scale and DEF-08 untouched.
- [x] **T-22 · Developer** — Extend `test/verify_homepage_preview.cjs` per A1-7. Covers AC-09 to AC-15, AC-19 and AC-21 (data).
  - Replace the stale old-label, story and `/track/` assertions.
  - Add, for both flag states, the data-oracle, JSX-literal, fact, O-3 guard, source banned-word and CSS-removal checks.
  - Add, for flag on, the static HTML checks for AC-09 to AC-15.
  - Add the bundle containment assertion only if T-17 allows it.
  - **Done.** Stale "Explore …", field-visit and `/track/` assertions removed. Added the A1-7 checks (data oracle, JSX literals, facts, O-3 guard over `src/` and `api/`, claims scan, CSS removal and motion containment, bundle containment, and flag-on static HTML for AC-09 to AC-15). One test-side fix: the opacity check matched a CSS comment, so it now matches `opacity:` declarations only.
- [x] **T-23 · Developer** — Build and verify both modes. Record evidence and anything not checked. Leave `dist/` flag-off, and copy the flag-on build to `%TEMP%\saurik-a1-build` for stages 5 and 6. Covers AC-06, AC-15, AC-20 and AC-21.
  - `npm.cmd run build` and `npm.cmd test` each exit 0 in both modes, with 17 routes, plus `/homepage-preview` when the flag is on.
  - The A1-8 after-change hash diff shows only the preview entries changed.
  - Subset coverage holds for the new `<main>` text.
  - Record a flag-off bundle rename, if any, as an observation.
  - **Done (2026-11-25).** Flag off: `npm.cmd run build` exit 0, 17 routes, no preview output; `npm.cmd test` exit 0, "Homepage preview checks passed (flag off)", node:test 3/3. Flag on: build exit 0, 17 routes plus `/homepage-preview`; `npm.cmd test` exit 0, "Homepage preview checks passed (flag on)", 3/3.
  - **Hashes (A1-8, `docs/qa/feat-003-a1-baseline/hash-main.cjs`).** Flag off: 20/20 `<main>` hashes equal `baseline-flag-off.json`. Flag on: 22/24 equal `baseline-flag-on.json`; only `homepage-preview/index.html` and `homepage-preview.html` changed (new `<main>` `ae1fac78…d17f1581`, 29,052 bytes, identical for both URL forms). `/` stays `64ebc693…895321` (33,724 bytes) and `/hardware` stays `1380a7cd…666447` (27,970 bytes) in both modes. `sitemap.xml`, `robots.txt`, `site-metrics.js` unchanged.
  - **Observation: flag-off bundle rename.** `index-CMw0xQBh.js` became `index-DLOGRU3U.js` (same 533,315 bytes). The preview component now imports `hardwareData.js` / `companyData.js` through the copy module, so Rollup orders those modules earlier and minified names shift. No A1 copy or code is in the flag-off bundle. With the bundle name normalised, all 17 changed HTML files are otherwise byte-identical to the pre-change build. Avoiding the rename would need a `Home.jsx` change, which is out of A1 scope. CSS bundle `index-BCzF2KUx.css` unchanged.
  - **Subset coverage.** fontTools 4.51 cmap check: no character in the preview opening or the whole preview `<main>` is missing from `InterVariable-latin.woff2`.
  - **Developer smoke check, not QA evidence** (headless Chrome 158, scrollbars hidden, 1×, Inter loaded). Overflow 0 and left edges h1 / why h2 / logo / service h2 = 16, 16, 24, 32, 112 at the five widths. 360×640: actions 328×46, bottoms 417.5 and 473.5. Card lines: 2 lines at 360/390/768, 1 line at 1024/1440. Strip one row at ≥1024, stacked below. Tab from `main`: action 1, action 2, card 1, card 2, each `:focus-visible` with a 3 px `#224c88` outline. Four animations ran once each, none running after 1.2 s; no console errors. No Track text or `/track` link in `main`.
  - **Not checked:** font-blocked and reduced-motion runs, JS-disabled run, hover styles, contrast measurement, floating-control overlap after scroll, header `/track/` link, 2× density, and widths other than the five listed. These are stage 5 and 6 work.
  - **Builds.** The flag-on build is at `%TEMP%saurik-a1-build` (`diff -r` identical to the tested `dist/`). The repo `dist/` is the default flag-off build, `diff -r` identical to the tested flag-off build.
- [x] **T-24 · Developer** — Update `architecture.md` (data module list and fact exports), `change_log.md`, and `testing.md` with verified results only.
  - **Done.** `architecture.md` (data layer list and the preview paragraph), `change_log.md` (2026-11-25 entry) and `testing.md` (preview suite coverage) updated with the verified results above.
- [ ] **T-25 · Designer (stage 5)** — Check fidelity of the built flag-on preview against [A1 design](a1-design.md) at 360, 390, 768, 1024 and 1440 px: typography, spacing, colour, card states and motion.
  - **Result (2026-11-25): passes at all five widths, with one open Low defect, DEF-09 (pressed state).** T-25 stays open until DEF-09 is fixed and rechecked, or the owner waives it. Method: the `%TEMP%\saurik-a1-build` flag-on build served by `vite preview` on port 4180, headless Chrome 158 over CDP at 1× density with scrollbars hidden. Three modes: Inter loaded, `*InterVariable*` blocked, and `prefers-reduced-motion: reduce`. Screenshots are in [`docs/qa/feat-003-a1-stage5/`](../qa/feat-003-a1-stage5/).
  - **Geometry.** All values match the a1-design.md §6 table to 0.1 px at every width. Actions: 328×46 at 371.5–473.5 (360), 358×46 at 380–482 (390), 316.9×50 at 507.4–617.4 (768), 413.3×50 at 466.8–576.8 (1024), and 245×50 side by side at 546.8 (1440). Panel: 498.5–864, 507–872.5, 203.8–571.6, 213.6–521.2, 211.6–543.2. Cards: 298×123.5, 328×123.5, 338.1×120.6, 451.2×112, 552×112. "Why" h2 tops: 942, 950.5, 756.4, 715.8, 735.8. Horizontal overflow is 0 everywhere.
  - **Shared header alignment.** The header logo link, h1, "Why" h2 and `#service-paths` h2 share one left edge: 16 / 16 / 24 / 32 / 112 px. The header is 81 px tall.
  - **Typography (rendered faces from `CSS.getPlatformFontsForNode`).** The h1 renders in InterVariable-Display-Medium, card labels and actions in Text-Bold, card lines in Text, and strip items in Text-SemiBold. Computed values: h1 39 / 41.7 / 46 / 48.3 / 68 px at weight 480, line-height 1.04 and −0.046em. Card label 17 px at ≤980 and 18 px above, at weight 650 and −0.02em. Card line 15 / 15 / 14 / 14 / 15 px. Strip 13 px stacked at ≤980 and 14 px in one row at ≥1024. Story h2 27 / 27 / 27 / 30.72 / 37 px at weight 595. h3 16 px / 670, p 14 px.
  - **One-line rule (≥1024).** Card lines stay on one line in both fonts. Width needed over box width: at 1024, 402.4 / 414.2 (Inter) and 371.1 / 414.2 (Segoe UI). At 1440, 429.2 / 503 (Inter). Lines wrap to two at 360, 390 and 768, as designed. "SAURIK IT" never splits.
  - **Colour.** Accent bar is 3 px, and accent bar, icon and arrow are `rgb(36,86,166)` = #2456a6 (hardware) and `rgb(8,127,114)` = #087f72 (software). Icon tiles are #edf3fd / #ecf6f3. Action inks are unchanged: #224c88 on #edf3fd and #00655c on #ecf6f3. Panel gradient, 24 px texture at alpha 0d, border #d7e4e5 and shadow `0 19px 43px #263b5414` match the spec exactly. Radius is 20 px, and 14 px at ≤760. Card border is #d8e4e8, and the shadow matches. Separator dots are #5b7184, with no dot before the first item at ≥981 and a leading dot on each stacked item at ≤980.
  - **States.** Hover: border #87a4ca (hardware) / #7ab7b3 (software), shadow `0 10px 22px #1638591c, 0 2px 4px #16385912`, arrow `translateX(3px)`, pointer cursor. Action hover changes to #e0ebfc. Focus order from the h1: action 1, action 2, card 1, card 2, each with `:focus-visible` and a 3 px #224c88 outline. The offset is 4 px on actions and 3 px on cards. The ring leaves 4 px clear of the next card at 360 and 6 px at 1440, and stays 9 px / 23 px inside the panel edge. Pressed tint is applied (#edf3fd). The `translateY(1px)` is missing; see DEF-09. A press that is dragged off the card does not navigate.
  - **Motion.** Sampled at 0.1× playback rate. There are exactly four animations, each run once: `hp-card-settle`, 240 ms, delays 0 and 70 ms; `hp-accent-grow`, 320 ms, delays 120 and 190 ms. Both animate transform only. Mid-flight, both cards are at opacity 1 and `translateY(6px)`. No animation is running after 1.5 s, and scrolling does not replay them. Under reduced motion: no animations, card `transition: none`, and hover and active use no transform (colour, shadow and tint only). With JavaScript disabled, `data-motion` is unset, cards are at opacity 1 with no transform, and all links, 3 strip items and 3 reasons render.
  - **Font blocked** (`document.fonts` status `error`, rendered as Segoe UI). Every box listed under Geometry is identical to the Inter run at all five widths, and line counts are unchanged.
  - **Floating controls (DEF-08) after scrolling.** At rest (`scrollY` 0), both launchers have opacity 0 at every width. Launcher rects match the DEF-08 spec: 16 / 292 at 572–624 (360) and 24 / 1364 at 824–876 (1440). I scrolled in 8 px steps from the top to the bottom of the "Why" section. There is no overlap at 768 or 1440. At 360, 390 and 1024 the launchers pass over some content during scrolling, at most: strip item "One team" 42.8% (360), cards 5.2% (360), "Why" h2 13.2%, and reason text 14.5–15.9% (360/390/1024). Every action, card, strip item and reason reaches a scroll position where it is fully in view and uncovered. This is the accepted DEF-08 behaviour (task A-4), recorded as an observation and not a defect. See `a1-fab-worst-360x640.png` and `a1-fab-why-1024x768.png`.
  - **Observation, not a build defect.** The built card lines end in a full stop, following the approved spec text (C-05, C-06), while the mockup and the FR-09a example name had none. This adds 4 px at 1024 and is covered by the headroom above. QA confirms the copy under AC-09.
  - **Not checked:** real devices and touch, Android and iOS fallback fonts, Firefox and Safari, 2× density, 200% zoom, and screen-reader speech.
  - **DEF-09 · Low · routed to developer.** When motion is allowed, pressing a division card does not apply `translateY(1px)` (a1-design.md §4, Active). Cause: the settle animation uses `animation-fill-mode: both`. Its finished `transform: none` overrides the `:active` transform. Measured on card 1 at 1440: the pressed transform is `matrix(1,0,0,1,0,0)`, and after `getAnimations().forEach(a => a.cancel())` it is `matrix(1,0,0,1,0,1)`. The tint is correct. Under reduced motion no transform is expected, so that mode is correct. Suggested fix, in `HomepagePreview.css` only: change the `hp-card-settle` fill mode from `both` to `backwards` (for example, `animation: hp-card-settle 240ms ease-out backwards`). Card 2 still holds its 6 px start offset during its 70 ms delay, and the transform is released after the animation ends. The accent-bar animation can keep `both`. Retest: press each card at 1440 and expect `translateY(1px)`. Settle must still run once with opacity 1 throughout.
  - **DEF-09 fix (developer, 2026-11-25) · ready for designer recheck.** In `src/components/HomepagePreview.css`, the card rule is now `animation: hp-card-settle 240ms ease-out backwards;` (was `both`). The accent-bar `hp-accent-grow` keeps `both`, because nothing else sets a transform on the `::before` bar. The FAB pulse runs on `::after` and does not touch the launcher's `:active` transform. Card 2 still holds its 6 px start offset during its 70 ms delay. No opacity, delay, keyframe or reduced-motion rule changed. Added a static assertion for the fill mode in `test/verify_homepage_preview.cjs`. Evidence: `npm.cmd test` exit 0. `npm.cmd run build` (flag off) exit 0, 17 routes. Flag-off `<main>` SHA-256 values match the A1 baselines: `/` 64ebc693…895321 and `/hardware` 1380a7cd…666447. Not browser-verified by the developer. `%TEMP%\saurik-a1-build` was not rebuilt, so a flag-on rebuild is needed before the recheck.
- [ ] **T-26 · QA (stage 6)** — Run TC-XX for AC-09 to AC-21, plus AC-01, AC-04, AC-06 and AC-08, on the built preview. Include a re-run of the A1-8 hash procedure with the identical script, and the header Products `/track/` link check for AC-14. Route defects by source.
- [ ] **T-27 · Owner (Gate C for A1)** — Review the built preview. T-09 remains the release decision for `/`.
  - **2026-12-04 (owner, via FEAT-007 Gate A):** decision handed to FEAT-007 (`docs/homepage-promotion/`): the owner chose to **promote** the redesign to `/`. This item closes as "released via FEAT-007" only when FEAT-007 Gate C (T-14) approves; production deployment still needs separate authorization (FEAT-007 T-15).

**Plan-change log:** none yet. When QA reports a plan or design gap, the architect revises [plan.md](plan.md) or the technical design and records the change here.

## Service-card asset follow-up

- [x] **T-10 · Developer** — Integrated HA-02 and HA-03 together in the existing service cards only when the preview is enabled. The build stages all six WebPs under `/homepage-preview-media/`. [Asset handoff](asset-handoff.md)
- [x] **TC-09 · QA** — The local preview served both images and their illustrative captions. At 390 px, 2× device density and under throttling, Chrome chose both 800w files. The blocked-image test preserved card geometry. The original homepage requested no preview images, and the flag-off build emitted no preview image directory. [Desktop cards](qa-service-cards-1440.png) · [Mobile cards](qa-service-cards-390.png)

## Audit defects (2026-11-24)

DEF-01 is recorded under T-08. The owner directed fixes for the audit findings below. Each fix applies only to the preview. The `<main>` HTML of `/` has the same SHA-256 hash as before the fixes in both build modes.

| ID | Severity | Defect | Fix | Status |
| --- | --- | --- | --- | --- |
| DEF-02 | High | Preview headings rendered in Outfit, not Inter Variable. The global `h1`–`h6` base rule beat the inherited font. | `HomepagePreview.css` makes preview `h1`–`h3` inherit `font-family` and `color` from `.homepage-preview-opening`. Global styles are unchanged. The −0.046em and −0.038em tracking is kept. | Verified by QA on the built preview (Stage 6, 2026-11-24) |
| DEF-03 | Medium | The preview loaded a 352,240-byte non-subset `InterVariable.woff2` with no preload. | The new `InterVariable-latin.woff2` is a 64,356-byte subset made with `pyftsubset` (fontTools 4.51). It keeps the `opsz` and `wght` axes and covers Basic Latin, Latin-1, curly quotes, dashes, ellipsis, ₹, € and arrows. Only the subset and `Inter-OFL.txt` are staged. The master stays in this folder. `HomepagePreview.jsx` adds `<link rel="preload" as="font" type="font/woff2" crossorigin>` for the preview route only, in both the static HTML and the hydrated app. | Verified by QA on the built preview (Stage 6, 2026-11-24) |
| DEF-04 | Low | The hero lists IT Infrastructure first, but the `#service-paths` cards listed Software first. | In preview mode, `Home.jsx` renders the Hardware card first and then Software. The order on `/` is unchanged. | Verified by QA on the built preview (Stage 6, 2026-11-24) |
| DEF-05 | Low | The preview canvas `#fcfcf9` did not match the page canvas `#F7F9F8`. The `space-y-*` wrapper also left a 112 px empty band above the service section. | The preview canvas is now the site token `#f7f9f8`. `.homepage-preview-opening + #service-paths { margin-top: 0; }` removes the gap. This rule loads only with the preview stylesheet. | Verified by QA on the built preview (Stage 6, 2026-11-24) |

- [x] **T-11 · Developer** — Fixed DEF-02 through DEF-05 and extended `test/verify_homepage_preview.cjs`. The new checks cover heading font inheritance, the subset font reference and size budget (120 KB or less), a single font preload in the preview HTML and none on `/`, the absence of the master font in the build, Hardware-before-Software card order in the preview and the original order on `/`, the removed gap, and the canvas token. Evidence from 2026-11-24:
  - **Flag off.** `npm.cmd run build` exited 0, pre-rendered 17 routes and produced no preview output. `npm.cmd test` exited 0.
  - **Flag on.** `npm.cmd run build` exited 0 and pre-rendered 17 routes plus `/homepage-preview`. `npm.cmd test` exited 0, including "Homepage preview checks passed (flag on)".
  - **Subset coverage.** A script found no characters in the preview `<main>` text that the subset lacks.
  - **Not checked.** Computed fonts, the seam and visual parity with the refined mockup were not checked in a browser. That needs the QA retest of TC-02, TC-04 and TC-08.

- [x] **T-12 · Developer** — Fixed DEF-06 and DEF-07 in `src/components/HomepagePreview.css` only. Status: **Verified by QA (round 2)**. See "Stage 6 QA retest round 2 (built)".
  - **DEF-06 fix.** `.wrap` now matches the content box of the site container (`max-w-7xl px-4 sm:px-6 lg:px-8`): `width: min(100% - 32px, 1248px)`, then `min(100% - 48px, 1232px)` from 640 px and `min(100% - 64px, 1216px)` from 1024 px, centred. It is written as a width, not padding, so the story's top rule spans only the content box. The old 96 / 56 px widths and the 540 px mobile cap are gone, so between 640 and 760 px the single-column hero is now as wide as the site container. The type scale is unchanged.
  - **DEF-07 fix.** The one-column action rule now applies up to 1180 px, up from 980 px. Above that, the two columns are 235.6 px or wider, and both labels fit on one line.
  - **Left edges, measured** (px, headless Chrome 9361 over CDP, flag-on build on `127.0.0.1:4318`, 1× density). Columns are h1 / story h2 / header logo link / `#service-paths-heading` / footer content: **360**: 16 / 16 / 16 / 16 / 16. **390**: 16 / 16 / 16 / 16 / 16. **768**: 24 / 24 / 24 / 24 / 24. **1024**: 32 / 32 / 32 / 32 / 32. **1440**: 112 / 112 / 112 / 112 / 112. The story rule spans 112–1328 at 1440. `scrollWidth − innerWidth` is 0 at every width.
  - **Actions, measured** (hardware = software at every width, each on one line): **360×640**: 328×46, stacked, bottom 383. **390×844**: 358×46, stacked, bottom 388.7. **768×1024**: 316.94×50, stacked, bottom 516.5. **1024×768**: 413.33×50, stacked, bottom 501.3. **1180×800**: 480.78×50, stacked. **1181×800**: 235.61×50, side by side. **1280×800**: 245×50, side by side. **1440×900**: 245×50, side by side, bottom 540.7.
  - **`/` unchanged.** The SHA-256 of the `<main>` HTML of `/` is `64ebc693…895321` (33,704 bytes) before the change and after it, in both flag states. At 1440, `/` loads no `preview.css`.
  - **Tests.** `test/verify_homepage_preview.cjs` now asserts the three wrap width rules, the absence of the old off-grid widths, and the 1180 px action stacking rule. **Flag on**: `npm.cmd run build` exited 0 with 17 routes plus `/homepage-preview`, and `npm.cmd test` exited 0 with "Homepage preview checks passed (flag on)". **Flag off**: `npm.cmd run build` exited 0 with 17 routes and no preview output, and `npm.cmd test` exited 0 with "Homepage preview checks passed (flag off)".
  - **Build for retest.** The flag-on build is copied to `C:UserssouraAppDataLocalTempsaurik-feat003-fix2`. The repo's `dist/` is the default flag-off build.
  - **Not checked.** The fallback font (Segoe UI) was not tested for wrapping between 1181 and 1280 px. Widths between 640 and 760 px were not checked visually. DEF-08 was not touched.

- [x] **T-13 · Developer** — Implemented DEF-08 on the preview route only, per the owner decision of 2026-11-24 (see "DEF-08 design specification"). Status: **Verified by QA (round 2), preview only**. See "Stage 6 QA retest round 2 (built)".
  - **Scope.** Active only when the build flag is on and the normalised pathname is `/homepage-preview` (trailing slashes stripped, lower-cased, as in `PageMetadata.jsx`). `WhatsAppCTA`, `ChatWidget` (launcher only) and `Footer` each check `__HOMEPAGE_PREVIEW_ENABLED__ && <preview path>` and then render the compact variant from the new `src/components/PreviewFloatingControls.jsx`. Styles are in the preview-only stylesheet `HomepagePreview.css`, which is served as `/homepage-preview/preview.css`. Shell files, `index.html` (no `viewport-fit=cover`, so safe-area insets resolve to 0) and the voice assistant and modal are unchanged.
  - **Why not a shell prop.** A `compact` prop, or importing `HOMEPAGE_PREVIEW_ENABLED` from `src/config/homepagePreview.js` into these components, changed the default bundle. The first attempt moved the flag declaration earlier in Rollup's module order, so every flag-off page referenced a new bundle hash. The components therefore use the build-time define directly. `HOMEPAGE_PREVIEW_PATH` now lives in `src/config/homepagePreviewPath.js` and is re-exported from `homepagePreview.js`, so config keeps its original first importer.
  - **Built.** The launchers are icon-only, 52×52, at 16 px offset below 768 px and 24 px from 768 px. They are hidden (`opacity 0`, `translateY(8px)`, `pointer-events: none`, still in the tab order) while `scrollY ≤ 48`. They are revealed on scroll, when the page cannot scroll, while open, or with `:focus-within`. One shared passive scroll listener with rAF throttling (`useFloatingControlReveal`) runs on each launcher. The launchers start hidden on the server and on first client render, so hydration matches. There are no always-on pills. Hover labels at ≥1024 px need `(hover: hover) and (pointer: fine)` and a 100 ms delay; labels also show on keyboard focus at ≥1024 px. There is one 600 ms × 2 reveal pulse per launcher per page load, and no infinite animations. The focus ring is a 3 px `#087F72` outline with a 3 px offset, and the active state scales to 0.97. The accessible names are as specified, and the popover close button keeps the distinct name "Close WhatsApp chat popup". The popover width is `min(288px, 100vw − 2·offset − 52 − 12)`. It has a 44×44 close button, moves focus to "Start WhatsApp Chat" on open, and Escape restores focus to the launcher. Reduced motion is honoured, and the launchers are hidden in print. The footer's bottom padding is `max(3rem, var(--fab-clearance))`.
  - **Regression hashes (SHA-256 of every `dist/**/*.html`).** **Flag off:** all 20 HTML files (17 routes, plus the Google verification page and two use-case pages) are byte-identical before and after. The whole `dist/` matches with `diff -r`, including the bundles `index-CMw0xQBh.js` and `index-BCzF2KUx.css`. For example, `/` is `627249E0…C115` both times. **Flag on:** the CSS bundle (`index-BCzF2KUx.css`) is unchanged. The entry JS changed from `index-TN_smiiq.js` to `index-Cdm8Dw7p.js` because the compact code ships in it, and every page that loads the bundle embeds that filename. Raw hashes therefore change on those pages, but with that one filename normalised, every route except `/homepage-preview` and `/homepage-preview.html` is identical to the flag-on build before the change. `/track/`, `/arthos/` and the Google file do not reference the bundle and are byte-identical. Byte-identical flag-on output for other routes is not achievable while the entry filename is content-hashed.
  - **Tests.** `test/verify_homepage_preview.cjs` now asserts the following. `/` and `/software` keep the legacy launcher, pill, AI-name and footer markup, with no `pv-fab`. Compact code is in the JS bundle only in flag-on builds. In the preview HTML, both launchers start with `data-revealed="false"`, have the specified names, have exactly one focusable control per closed `aside` and no `animate-*` classes, the legacy markup is absent, and the footer has the clearance class. The preview CSS has no `infinite`, the pulse runs 600 ms × 2, and the 52 px size, focus ring, footer clearance, fine-pointer hover query, 44 px close target and reduced-motion block are present.
  - **Results.** **Flag off:** `npm.cmd run build` exited 0 with 17 routes, and `npm.cmd test` exited 0 with "Homepage preview checks passed (flag off)" and node:test 3/3. **Flag on:** `npm.cmd run build` exited 0 with 17 routes plus `/homepage-preview`, and `npm.cmd test` exited 0 with "Homepage preview checks passed (flag on)" and 3/3.
  - **Browser spot check** (headless Chrome over CDP 9381 with `--hide-scrollbars` and 1× density, flag-on build served by `vite preview` on 127.0.0.1:4319, since stopped): 26 of 27 checks passed at 360×640 and 1440×900. Passed: DEF08-TC-01 (both hidden at rest, no label box), TC-02 (52×52; gaps 16/16 at 360 and 24/24 at 1440; no overflow), TC-04, TC-06 (3 px `rgb(8,127,114)` at 3 px offset; label only at 1440), TC-07 at 1440 (label hidden and 0 px wide at 50 ms, shown by 500 ms, height 52), TC-08 (pulse running just after reveal; no animations 3 s later; reduced motion has no animations and a `0s` transition), TC-09 at 360 (popover 264 px wide at x 80–344, clear of the AI launcher at 16–68; close button 44×44; focus on the chat link; Escape closes and restores focus), TC-10 (AI modal opens and closes from the launcher, and focus returns), no console errors or warnings after load (no hydration warning), and `/` at both sizes (hydrated launcher markup identical to the pre-change static HTML, `pb-12` footer, no `preview.css`). TC-03 passed at 360 (84 px padding, gap 16.4 px, nothing covered).
  - **Open for QA: TC-03 at 1440×900.** The computed padding is 92 px and nothing is covered, but the measured gap is **15.6 px**, not ≥ 16. The cause is sub-pixel: the layout height is 5,325.39 px, while `scrollHeight`, and so the maximum scroll, is the integer 5,325. The footer bottom therefore stays 0.39 px below the viewport at maximum scroll, and the nominal 16 px gap (92 − 52 − 24) measures 15.6. At 360 the rounding goes the other way (16.4 px). Meeting both "padding = 92 px" and "gap ≥ 16" exactly would need a designer tolerance, such as ≥ 15 px, or a 1 px larger clearance.
  - **Retest build.** `C:\Users\soura\AppData\Local\Temp\saurik-feat003-fix3` (flag on; `diff -r` identical to the build that was tested). The repo's `dist/` is the default flag-off build, re-verified as byte-identical to the baseline.
  - **Not checked.** 390, 768 and 1024 px; touch emulation for TC-07; the routes `/software`, `/hardware`, `/contact`, `/privacy` and `/404` with the compact variant (they keep the legacy controls by design); print preview; and a real mobile safe area. Another session ran `npm run build` in this repo during this round. One `npm test` run failed because that build rewrote `dist/` mid-run. The final runs above were checked for no change to `dist/` during the tests.

### Stage 5 design check (built)

UI/UX Designer, 2026-11-24. Headless Chrome 158 via DevTools. The built preview at `127.0.0.1:4317/homepage-preview` was checked at 360, 390, 768, 1024 and 1440 px, with 1× density and the cache disabled. Values are computed in the browser. The rendered font comes from `CSS.getPlatformFontsForNode`. The 1440 and 390 screenshots were compared with [refined-desktop.png](refined-desktop.png) and [refined-mobile.png](refined-mobile.png). TCs are left for QA.

| Item | Result | Evidence |
| --- | --- | --- |
| Heading font (DEF-02) | Pass | At all five widths, h1, h2, h3 and the actions compute `"Inter Variable", "Segoe UI", …`. The rendered platform font is the custom `Inter Variable` face for all four: h1 Display-Medium, h2 Display-SemiBold, h3 and actions Text-Bold. |
| Font loading (DEF-03) | Pass | `document.fonts` shows `Inter Variable 100 900 loaded`, and `fonts.check('480 16px "Inter Variable"')` is true. There is one font request, `/homepage-preview/InterVariable-latin.woff2` (64,356 bytes decoded), with one matching preload. `/` loads no preview font and has no font preload. |
| Heading weight, size and tracking | Pass | The h1 has weight 480 and −0.046em tracking. Size and line count: 67.97 px on 2 lines at 1440, 48.33 px on 2 at 1024, 46 px on 3 at 768, 41.73 px on 2 at 390 and 39 px on 2 at 360. The h2 has weight 595 and −0.038em tracking: 37 px at 1440 and 27 px at 390. The h3 is 16 px at weight 670. All values match `refined.html`. The 3-line h1 at 768 also appears in the mockup. |
| Spacing and position at 1440 / 390 | Pass | At 1440, the h1 top is 247 px (mockup about 245), the scene top is 158 px (about 155) and the actions top is 503 px (about 500). The built header is 81 px tall, compared with about 76 px in the mockup. At 390, the h1, actions and scene are about 18 px lower than in the mockup because the site header is taller. |
| Colour and contrast | Pass | The text colours match the mockup: ink #12283e and muted #4d6071. Contrast is 14.20:1 for ink on #f7f9f8, 6.15:1 for muted text, 7.67:1 for the blue action, 6.31:1 for the teal action and 6.59:1 for the Track link. The actions are labelled "Explore IT Infrastructure" and "Explore Software & AI", so they do not rely on colour. |
| Mobile order | Pass | At 360 and 390, the copy and both actions come before the visual. The actions end at y = 383 and 389, inside the 800 px viewport. Each action is 46 px tall, and the Track link is 44 px. There is no horizontal overflow at any width. |
| Focal point | Pass | The gradient Track card is still the only saturated area and the visual focus at all widths. Side-by-side views match the approved composition. |
| Motion | Pass | `hp-connect`, `hp-check-in` and `hp-record` each play once and finish by about 910 ms. The final frame stays fully visible. With `prefers-reduced-motion: reduce`, no animations run. |
| Canvas (DEF-05) | Pass, with judgement | The body, header and opening all compute #f7f9f8. The cooler canvas loses a little of the mockup's warmth, but it fits the blue and teal palette and still looks light and premium next to the gradient card. A visual comparison found no regression. |
| Seam: gap (DEF-05) | Pass | The gap is 0 px and `#service-paths` has a computed top margin of 0 at every width. The edge from #f7f9f8 to the white service section works as a deliberate change of band. |
| Card order (DEF-04) | Pass | The preview shows Physical Infrastructure first, then Digital Systems & Automation, at all widths. `/` still shows Software first. |
| Seam: left alignment | Mismatch, DEF-06 | See below. |
| Actions at 1024 | Mismatch, DEF-07 | See below. |

| ID | Severity | Defect | Design fix (routed to developer) | Status |
| --- | --- | --- | --- | --- |
| DEF-06 | Medium | The preview's left edge is off the site grid. The hero and story start at 80 px at 1440, while the header logo link, service section and footer start at 112 px. The gaps are 16 px at 1024 (48 vs 32), 4 px at 768 (28 vs 24) and 4 px at 360 and 390 (20 vs 16). On `/`, every section shares one edge. The approved mockup had its own header, so this was not visible at approval. | Align the preview `.wrap` with the site container: max-width 1280 px, centred, with 16 / 24 / 32 px side padding at the Tailwind default, `sm` and `lg` breakpoints (`max-w-7xl px-4 sm:px-6 lg:px-8`). Keep the type scale. At 1440, the content width becomes 1216 px. | Verified by QA on the built preview (round 2, 2026-11-24) |
| DEF-07 | Low | At 1024 the action row has two 194 px columns. "Explore IT Infrastructure" wraps to two lines, but "Explore Software & AI" stays on one, so the actions look unequal (FR-01). The mockup does the same, so this is a design gap rather than a build error. | Stack the actions in one column up to 1180 px wide by extending the current 980 px single-column rule. Alternatively, keep labels unwrapped and give the actions enough width to fit them. The actions must stay in the first viewport at 1024 × 768. | Verified by QA on the built preview (round 2, 2026-11-24) |

**Observations, not defects.**

- **O-1.** The service section below keeps the site's Outfit 800 headings. The jump from the Inter opening to Outfit is noticeable. That section was outside the approved scope, so the owner must decide whether to restyle it.
- **O-2.** The floating chat and WhatsApp controls cover the story heading at the first-screen fold at 1440, 1024 and 390. This comes from the site shell, and widget clearance is part of QA's TC-04.

Screenshots are in the designer's local scratch folder and are not committed. They cover the preview at each width (`preview-<width>-viewport.png`, `preview-<width>-seam.png`), the original at 1440 and 390, and the mockup at 768 and 1024.

### Stage 6 QA verification (built)

QA Reviewer, 2026-11-24. These results replace the mockup-based passes recorded under T-08. All checks ran against the flag-on production build served locally at `127.0.0.1:4317`, with `/homepage-preview` and `/` from the same build. The tools were headless Chrome through the DevTools protocol, with the cache disabled unless noted. Fonts are the rendered platform fonts from `CSS.getPlatformFontsForNode`. Links were followed by focusing them and pressing Enter. All results are **local**. Nothing was mocked or deployed. Screenshots are in [`docs/qa/feat-003-stage6/`](../qa/feat-003-stage6/).

| TC | AC | Result | Built-site evidence |
| --- | --- | --- | --- |
| TC-01 | AC-01 | Passed | The static HTML contains `a.action.hardware[href="/hardware"]` "Explore IT Infrastructure" and `a.action.software[href="/software"]` "Explore Software & AI". Pressing Enter on each, in the hydrated SPA and with JS disabled, opened `/hardware` ("Computer and CCTV sales. Server installation and service.", canonical `/hardware`) and `/software` (canonical `/software`). There were no console errors. Both actions sit inside the first viewport at all five widths. |
| TC-02 | AC-02 | Passed | With motion allowed at 1440, `data-motion="ready"` was set about 0.58 s after navigation. `hp-connect`, `hp-check-in` and `hp-record` ran once and had finished at about 0.9 s. No preview animation existed 3 s later. In the final frame, the dashboard, status, check-in, office and site have opacity 1, and both glows have opacity 0. A hit test showed the hardware action clickable in all 28 samples taken over 3 s. The only animations still running are the site chat widget's `ping`, `pulse`, `spin` and `bounce`, which are outside the preview. |
| TC-03 | AC-03 | Passed | **Reduced motion** at 390: no preview animations ran, the full frame was visible, and the links and three story steps were present. **JavaScript disabled** at 390: the resting frame and caption were visible, `noindex,follow` and canonical were in the static HTML, both actions were in the first viewport, and Enter on the hardware action reached `/hardware`. **Animation unavailable** at 360, with `/assets/*.js` blocked: the page never hydrated, but the full resting frame and both actions were visible in the first viewport. |
| TC-04 | AC-04 | Passed. Designer's DEF-06 and DEF-07 and QA's DEF-08 remain open, and none blocks the preview review. | **Order:** At 360 and 390, both actions end above the scene (383 < 408 and 389 < 414). At 768, 1024 and 1440, copy and visual sit side by side, and the actions come first in DOM order. **Focus:** Tab reached hardware, software and then the Track link at every width. Each showed a visible `3px solid rgb(34,76,136)` outline with a 4 px offset and `:focus-visible` matched. **Contrast:** h1 14.20:1, intro and story text 6.15:1, hardware 7.67:1, software 6.31:1, Track link 6.59:1, card captions 6.13:1. **Targets:** actions 46 px tall at ≤760 px, 50–53 px above that, and the Track link 44 px. **Overflow:** `scrollWidth` equals the viewport at all widths, and no labels are clipped. **Widgets:** no floating control overlaps either action. They do cover other content; see DEF-08. **Load:** 390 px, 2× density, 150 ms latency, 180 KB/s, two runs each. Original LCP 812 and 788 ms, CLS 0.0254. Preview LCP 900 and 1,044 ms, CLS 0.0002. Transfer was 372 KB for the original and 487 KB for the preview. The preview also loads the site's Google Inter and Outfit. |
| TC-05 | AC-05 | Passed | The story reads "Check in — A team member checks in at the customer site.", "See the update — The office sees the visit in Saurik Track." and "Review the visit — A manager reviews the recorded activity." Enter on "Explore Saurik Track" opened `/track/` (canonical `/track/`, `index,follow`) with no console errors. |
| TC-06 | AC-06 | Passed | **Preview:** `/homepage-preview` and `/homepage-preview/` serve identical files, with `noindex,follow` and canonical `https://www.saurikit.in/` in the static HTML. After hydration there is still exactly one robots meta and one canonical, with the same values. The console showed no errors or hydration warnings, only one Chrome "Autofocus processing was blocked" info message. **Original:** `/` keeps `index,follow`, makes no `homepage-preview` requests and has no preload. **Sitemap:** the served sitemap has 18 `<loc>` entries and none for the preview. **Flag off:** the repo's flag-off `dist/` has no preview output, and `npm.cmd test` exited 0 with "Homepage preview checks passed (flag off)". |
| TC-07 | AC-07 | Passed (document check) | The matched comparison images (desktop, mobile, storyboard and refined variants) exist in this folder, and T-03 records the owner's approval. This TC has no built-site part. The owner's comparison of the built preview with the original remains T-09. |
| TC-08 | AC-08 | Passed | The test blocked `*InterVariable-latin.woff2` on simulated Slow 3G (400 ms, 62.5 KB/s) at 360×640, 360×740 and 390×844, all at 2× density. `document.fonts` reported `error`, and the h1, intro and actions rendered in `Segoe UI`. The h1 took 2 lines, 81 px tall at 360. At DOMContentLoaded, before hydration, and again 20 s later, both actions sat at 281–383 px, inside even the 640 px viewport. None were clipped, and there was no overflow. |
| TC-09 | — | Passed | At 390 with 2× density, both cards chose the `-800.webp` files at 308×193 px. At 1440 they also chose `-800.webp`, at 530×331 px. Both images show the caption "Illustrative image" and use descriptive alt text. When the images were blocked, the card geometry stayed at 308×193. `/` made no `homepage-preview-media` requests. |

**Retest of audit defects**

| DEF | Result | Evidence |
| --- | --- | --- |
| DEF-02 | Verified | `#preview-hero-title`, `#preview-story-title` and `.story h3` compute `"Inter Variable", "Segoe UI", system-ui, sans-serif`. Their rendered faces are `InterVariable-Display-Medium` (480), `InterVariable-Display-SemiBold` (595) and `InterVariable-Text-Bold` (670). The face status is `loaded` and `fonts.check` is true. All 53 elements in the opening use only Inter, so no glyph falls back to another font. |
| DEF-03 | Verified | The preview makes one request for `/homepage-preview/InterVariable-latin.woff2` (200, 64,676 bytes on the wire), on both URL forms. One preload exists, with `as=font` and `crossorigin=anonymous`. After a 6 s wait, the console had no "preloaded but not used" warning. `/` made no request for the preview font. The preload is in `<body>`, not `<head>`. Chrome still used it. |
| DEF-04 | Verified | The preview shows "Hardware & Regional Support" and then "Software & Applied AI". `/` still shows Software first. |
| DEF-05 | Verified | The bottom of the opening and the top of `#service-paths` are both at 1033.56 px, and the section's computed `margin-top` is 0. The opening, body and shell all compute `rgb(247,249,248)`. The seam screenshot shows no empty band. There is no horizontal overflow at any of the five widths. |

**New defect**

| ID | Severity | Defect | Steps / evidence | Route | Status |
| --- | --- | --- | --- | --- | --- |
| DEF-08 | Low | Floating chat and WhatsApp controls cover preview content in the first viewport. They cover the scene's "Field check-in" chip at 360×640, and the story's "Check in" heading at 1440×900 and 1024×768 (with the AI chat pill). Expected: floating controls never hide content. Actual: content is hidden until the visitor scrolls. The actions are never covered. This is the shared shell's behaviour, so it probably affects `/` as well. | Load `/homepage-preview` at the sizes above. See [`preview-font-blocked-slow3g-360x640.png`](../qa/feat-003-stage6/preview-font-blocked-slow3g-360x640.png), [`preview-1440.png`](../qa/feat-003-stage6/preview-1440.png) and [`preview-1024.png`](../qa/feat-003-stage6/preview-1024.png). It matches the designer's O-2. | Designer, for widget placement or clearance. It does not block the owner's review. | Verified by QA on the built preview (round 2, 2026-11-24), preview only. By owner decision, `/` and all other routes keep today's controls. |

**Observations, not defects**

- **Q-O1.** On every route, including `/` and `/software`, focus starts on `main#main-content`. The first Tab skips the skip link and the header and lands on the first link in main. This is a site-wide keyboard-order question, not a preview regression.
- **Q-O2.** In this run, the preview's first contentful paint and LCP were 90–250 ms later than the original under identical throttling. The preview also transfers about 115 KB more: the font, `preview.css` and two card images. `preview.css` and the font preload are in `<body>`. The developer's earlier spot check (728 ms vs 752 ms) favoured the preview. Both are local runs of two samples or fewer, so neither is conclusive.
- **Q-O3.** Negative-constraint audit of the preview opening: it has no metrics, badges, testimonials or logos. The visual is labelled "Illustrative Saurik Track workflow", and the card images are captioned "Illustrative image". Servers are described as "installation, setup, and on-premises maintenance". The preview has no enquiry status wording.

**Release recommendation (Gate C, owner review only):** GO, so the owner can review the local preview against the original. All nine TCs pass on the built site, and DEF-02 through DEF-05 are verified. DEF-06 (Medium, grid alignment) and DEF-07 (Low, unequal actions at 1024) from the designer, and DEF-08 (Low), remain open. None hides or breaks a service path. The developer should fix DEF-06 before any rollout decision, and QA will retest DEF-06 and DEF-07 after the fix. This is not a GO for production rollout. Rollout still needs T-09 and separate authorization.

## Local verification notes

- The default homepage main HTML matched its pre-change checksum. The Vercel production guard rejected the enabled flag in the configuration test. No deployment was performed.
- Chrome found no recoverable hydration warnings, verified both CTA focus indicators and text contrast (7.67:1 and 6.31:1), and followed Hardware, Software, and Saurik Track. Direct static HTTP requests returned each destination's own canonical document.
- One local 390 px comparison with 150 ms simulated latency and a 180 KB/s download cap measured LCP of 752 ms on the original and 728 ms on the preview, with CLS of 0.0163 and 0.0002 respectively. These are local spot measurements.
- Both build modes emitted Vite's existing large-bundle warning. The full npm suite exited successfully. The unrelated onboarding CLI check used its static fallback because the invoked Python environment lacks Pydantic.

## DEF-08 design specification

**Owner decision (2026-11-24, in chat):** apply this specification **only on `/homepage-preview`**. The floating controls on every other route stay exactly as they are today. The site-wide version is deferred to a future FEAT-004 uplift. The developer implemented it on the preview route only (see T-13).

UI/UX Designer, 2026-11-24. Status: **Design specified – routed to developer.** Original scope was site-wide; see the owner decision above: `src/components/WhatsAppCTA.jsx`, `src/components/ChatWidget.jsx` (launcher only, not the modal), and the bottom padding of `src/components/Footer.jsx`. The brand intent of both controls stays the same: a green WhatsApp circle on the bottom right and a teal-cyan gradient AI launcher on the bottom left, with the "Talk or Ask" hook. Only their resting footprint, timing, and clearance change.

### Measured problem (built site, `127.0.0.1:4317`, headless Chrome, 1× density)

| Width | Resting footprint today | What the controls cover |
| --- | --- | --- |
| 360×640 | WhatsApp 52 px circle at 284,564. AI launcher 56 px at 24,560, with a blurred pulse ring that reaches 72 px (16–88, 552–624). No pills below 640 px. | **`/`: the primary "Discuss your requirement" CTA** (16–344, 556–604) sits under both controls (up to 22%). `/homepage-preview`: "Field check-in" chip (15%). `/software`: "Discuss a data analytics need" and "Quick query via WhatsApp" CTAs. `/contact`: "Full Name" label and input. **Page end (all routes):** "Privacy and analytics choices" (43%) and "Refunds" (30%). |
| 390×844 | Same sizes at 314,768 and 24,764. | `/`: "Tripura & Northeast deployment". Preview: story h2. `/software`: "Generative AI Systems" and "Agentic AI & Workflow Automation" links (35%). `/contact`: phone label and input. Page end: "Privacy and analytics choices" (43%). |
| 768×1024 | Adds the WhatsApp pill (149×30, a **separate tab stop**) and the AI pill (226×34, a click-only `div`). The WhatsApp group is 209 px wide (535–744). The AI group spans 16–314. | `/`: "Saurik AI Chatbot" footer-promo link. `/software`: Saurik Track h2 (17%). `/contact`: textarea. Page end: "Refunds" (44%) and "Privacy and analytics choices" (33%). |
| 1024×768 | Pills at 791–940 and 88–314, y 699–733. | `/`: hero trust row "Agartala on-site support", "Direct founder engineering", "Tripura & Northeast deployment" (up to 57%), and "Workstations →" (44%). Preview: "Check in" (23%) and "Review the visit" (15%). `/contact`: "Operating Schedule" (90%) and the hardware topic select. |
| 1440×900 | Pills at 1207–1356 and 88–314, y 831–865. | Preview: "Check in" and "Review the visit". `/software`: Saurik Track h2. `/contact`: enquiry-handling note and link (40%). **Page end (all routes):** "Terms" and "Refunds" are **100% hidden** by the WhatsApp pill. The "© … SAURIK IT Private Limited" line is hidden by the AI pill. |

Other findings: there is no cookie or consent banner. The consent UI is the footer link "Privacy and analytics choices", which is covered at every width. Both pills are always shown at ≥640 px and are never dismissed (still present after 12 s and after scrolling). Animations run indefinitely: `ping` ×2, `pulse`, `spin`, and `bounce`. They all stop under `prefers-reduced-motion`. At 390 px, the open WhatsApp popover (288×244 at x 78) reaches within 2 px of the AI launcher column. The popover close button is about 20 px and has no focus ring. The launchers' focus rings (`emerald-200` and `cyan-300`) are below 3:1 against the canvas. Tab order has three control stops: the WhatsApp pill, the WhatsApp button, and the AI button.

### Design decision

1. **Icon-only launchers at rest at every width.** Remove both always-on pills. The text moves into the launcher as an **extended label on hover and focus**, at ≥1024 px with a fine pointer only. This keeps the "Talk or Ask" hook without a permanent footprint.
2. **Equal, smaller footprint.** Both launchers are **52×52 px** (the AI launcher shrinks from 56). Remove the blurred `-inset-2` pulse ring, which grew the AI launcher to 72 px.
3. **Hidden at the top of the page.** Launchers stay out of sight while `scrollY ≤ 48`, and fade in once the visitor scrolls. In the first viewport at rest, the hero and its primary CTAs are never covered. The header Contact action and the hero's WhatsApp and contact CTAs keep an enquiry path visible at load.
4. **Reserved end-of-page space** so the last footer row always scrolls clear of the launchers.
5. **Finite motion** (WCAG 2.2.2): no infinite animations.

### Geometry and tokens

| Token (CSS custom property on `:root`) | < 768 px (360, 390) | ≥ 768 px (768, 1024, 1440) |
| --- | --- | --- |
| `--fab-size` | 52px | 52px |
| `--fab-offset` (distance from the viewport edge) | 16px | 24px |
| `--fab-bottom` | `calc(var(--fab-offset) + env(safe-area-inset-bottom, 0px))` | same |
| `--fab-side` (left or right) | `calc(var(--fab-offset) + env(safe-area-inset-left/right, 0px))` | same |
| `--fab-clearance` | `calc(var(--fab-size) + var(--fab-bottom) + 16px)` = **84 px** | = **92 px** |

- WhatsApp: `position: fixed; right: var(--fab-side); bottom: var(--fab-bottom)`. AI launcher: `left: var(--fab-side)`, same bottom. Keep `z-40` (below the AI modal's `z-50`) and `print:hidden`.
- Expected rects with no safe area: at 360, AI 16–68 and WhatsApp 292–344, both at y 572–624. At 1440×900, AI 24–76 and WhatsApp 1364–1416, both at y 824–876.
- **Footer clearance:** the footer's bottom padding becomes `max(3rem, var(--fab-clearance))`, replacing `pb-12`. This gives 84 px below 768 and 92 px at 768 and above, so the last footer row ends at least 16 px above the launchers' top edge at page end.
- `env()` only reports non-zero values if the viewport meta has `viewport-fit=cover`. The developer may add it to `index.html`; without it, the insets are 0 and the layout above still holds.

### Launcher anatomy and states (both controls)

| State | WhatsApp | AI Voice & Chat |
| --- | --- | --- |
| **Hidden (`scrollY ≤ 48`, nothing open, launcher not focused)** | `opacity: 0; transform: translateY(8px); pointer-events: none`. Keep the launcher **in the accessibility tree and tab order**; do not use `display: none`, `visibility: hidden`, or `aria-hidden`. | Same |
| **Default (revealed)** | 52 px `#25D366` circle with the white WhatsApp glyph at 28 px, plus `shadow-card-hover`. | 52 px gradient circle (`from-cyan-500 via-teal-500 to-emerald-400`) with the `MessageCircle` icon at 24 px and the `Mic` badge. `Sparkles` stays as a static decoration (no spin). Remove the dark `ring-offset-slate-900`, which shows as a dark halo on the light canvas. |
| **Reveal transition** | Opacity 0→1 and translateY 8→0 over **150 ms ease-out**. On the first reveal of each page load only, one ring pulse: a 2 px `accent-teal` ring scales 1→1.25 and fades out, 600 ms × **2 iterations**, then stops. | Same, with the ring in `cyan-400`. |
| **Hover** (≥1024 px, `(hover: hover) and (pointer: fine)`) | The button extends leftwards into a capsule: a white `surface` label area containing "WhatsApp enquiry" (14 px/600 Inter, `ink.primary`, 12 px horizontal padding, 8 px gap to the circle) with the green circle on the right. Height stays 52; total width is about 200 px. Width transition is 150 ms. The label shows after a 100 ms hover delay so a passing pointer does not flicker it. | The button extends rightwards: the gradient circle on the left plus a `slate-950` label area containing "AI Voice & Chat · **Talk or Ask**" (white 14 px/600, with "Talk or Ask" in `cyan-300`). Same delay and timing. |
| **Focus-visible** | The label extends at ≥1024 px only, as on hover. The launcher is revealed even when `scrollY ≤ 48`, using `:focus-within` on the `aside`. Focus ring: `outline: 3px solid` `accent.teal` `#087F72`, `outline-offset: 3px`. This is at least 3:1 against `canvas` and `surface`; the light rings fail and are removed. | Same ring. |
| **Active (pressed)** | `scale(0.97)` for 100 ms. | Same |
| **Open** | Icon becomes `X`, the label is hidden, and `aria-expanded="true"`. The launcher stays revealed regardless of scroll position. | The modal opens as today. The launcher stays revealed. |
| Loading / empty / error / disabled | Not applicable to the launchers. The popover and the modal keep their existing states. | Same |

**Touch and < 1024 px:** icon-only in every state. No extended label is shown.

**Accessible names** must contain the visible label (WCAG 2.5.3):

- WhatsApp closed: `aria-label="WhatsApp enquiry: open contact options"`. Open: `"Close WhatsApp contact options"`.
- AI closed: `aria-label="AI Voice & Chat, Talk or Ask: open assistant"`. Open: keep `"Close assistant"`.
- Remove the separate WhatsApp pill button and the click-only AI pill `div`. Each `aside` has exactly **one** focusable control when closed, so there are 2 tab stops in total.

**Reveal rule:** a launcher is revealed when any of these is true:

- `scrollY > 48`
- the document cannot scroll (`scrollHeight − innerHeight ≤ 48`)
- its panel is open
- it contains focus

Hide again when `scrollY ≤ 48`. On route changes the scroll resets, so launchers start hidden. Use one passive scroll listener with rAF throttling, shared through a small hook (suggested name `useFloatingControlReveal`), so both components behave identically.

**WhatsApp popover (open):**

- Width `min(288px, calc(100vw - 2 * var(--fab-offset) - var(--fab-size) - 12px))`, which is 264 px at 360, so it never reaches the AI launcher column. It sits 12 px above the launcher.
- The close button is a **44×44** hit area with the same teal focus ring.
- Escape closes the popover and returns focus to the launcher.
- Move focus to the "Start WhatsApp Chat" link when the popover opens.

**Reduced motion** (`prefers-reduced-motion: reduce`): the reveal is instant (no transform, no opacity transition), and there is no ring pulse, no hover-width transition, and no active scale. The label still appears on hover and focus, without animation.

**Breakpoint summary**

| Width | Offset | Clearance | Label |
| --- | --- | --- | --- |
| 360 / 390 | 16 | 84 | None |
| 768 | 24 | 92 | None (touch-first tablets) |
| 1024 / 1440 | 24 | 92 | On hover (fine pointer) and on keyboard focus |

**Hypothesis (not verified):** hiding the launchers until the first scroll and removing the always-on pills may reduce how often visitors open them. To check, compare `siteMetrics` `chat_opened` counts, and WhatsApp clicks if they are recorded, for an equal period before and after release. If engagement drops materially, the fallback is to reveal at `scrollY > 0`. Do not restore the permanent pills.

### Acceptance checks (TC-10 style, run on the built site)

Routes: `/`, `/homepage-preview`, `/software`, `/hardware`, `/contact`, `/privacy`, and `/404`. Widths: 360×640, 390×844, 768×1024, 1024×768, and 1440×900. Wait 3 s after load. "Covered" means a launcher rect intersects by more than 1 px the rect of a text-bearing or interactive element (`h1`–`h6`, `p`, `li`, `a`, `button`, `input`, `select`, `textarea`, `label`, or a text `span`) outside the `aside`s.

| Check | Expected |
| --- | --- |
| **DEF08-TC-01 At rest** | At `scrollY = 0` on scrollable routes, both launchers compute `opacity: 0` and `pointer-events: none`. No pill or label element is rendered. On non-scrollable routes, the launchers are visible and cover nothing. |
| **DEF08-TC-02 Revealed geometry** | After scrolling 200 px, both launchers have `opacity: 1` and are 52×52. The gap from the bottom edge and side edge is 16 px below 768 and 24 px at 768 and above. The WhatsApp gap is measured as `innerWidth − rect.right`. There is no horizontal overflow (`scrollWidth === innerWidth`). |
| **DEF08-TC-03 Page end** | Scrolled to the bottom, no footer link or text is covered, including "Privacy and analytics choices", "Terms", "Refunds", and the © line. The last footer content ends at least 16 px above the launcher top (`launcher.top − lastFooterContent.bottom ≥ 16`). The footer's computed `padding-bottom` is 84 px below 768 and 92 px at 768 and above. |
| **DEF08-TC-04 Primary CTAs at load** | At `scrollY = 0`, no hero action is covered at any width. This includes "Discuss your requirement" on `/` at 360×640. |
| **DEF08-TC-05 Tab stops and names** | When closed, each `aside` contains exactly one focusable element. The accessible names match the strings above and include the visible label text. |
| **DEF08-TC-06 Focus** | At `scrollY = 0`, Tab to each launcher. It becomes visible (`opacity: 1`) and shows a 3 px `rgb(8,127,114)` outline with a 3 px offset. At 1024 and 1440, the label is shown while focused. |
| **DEF08-TC-07 Hover** | At 1440 with a mouse, hover each launcher. After about 100 ms the label shows, height stays 52, and the text contrast is at least 4.5:1. At 390 and 768 with touch emulation, a tap opens the panel and no label appears. |
| **DEF08-TC-08 Motion** | With motion allowed, `document.getAnimations()` scoped to the `aside`s is empty 3 s after the reveal (no infinite animations). Under reduced motion, it is empty at all times, and the reveal has no transition. |
| **DEF08-TC-09 WhatsApp popover** | At 360 and 390, the open popover does not intersect the AI launcher. The close target is at least 44×44. Escape closes the popover and returns focus to the launcher. The popover stays fully within the viewport. |
| **DEF08-TC-10 Regression** | The AI modal still opens and closes from the launcher with focus restored. WhatsApp links still go to `COMPANY_INFO.whatsappLink`. `npm.cmd test` exits 0, `npm.cmd run build` pre-renders all routes, and the controls stay hidden in print. |

Out of scope: the content of the AI modal and the popover. Mid-page content can still pass under a revealed launcher while the visitor scrolls; this is expected, because TC-01 and TC-03 guarantee that every element can be scrolled clear of the launchers.

The designer's measurement screenshots are in the designer's local scratch folder and are not committed. They use the pattern `<route>-<w>x<h>-top.png` and `-bottom.png`, plus `home-390x844-whatsapp-open.png`.

## Stage 6 QA retest round 2 (built)

QA Reviewer, 2026-11-24. Target: the flag-on production build served by `vite preview` at `127.0.0.1:4318` (files in `saurik-feat003-fix3`, entry `index-Cdm8Dw7p.js`). Tool: headless Chrome 158 (`--headless=new --hide-scrollbars`) driven over CDP from Node 22, at 1× density unless noted, cache disabled. Values are computed in the browser. Rendered fonts come from `CSS.getPlatformFontsForNode`. All results are **local**. Nothing was mocked or deployed. Key screenshots are in [`docs/qa/feat-003-stage6/round2/`](../qa/feat-003-stage6/round2/).

### Defect retest

| DEF | Result | Built-site evidence |
| --- | --- | --- |
| DEF-06 | **Verified** | Left edges in px for h1 / story h2 / header logo link / `#service-paths-heading` / footer container content box / first footer text: **360** 16 (all six), **390** 16, **641, 700, 760** 24, **768** 24, **1024** 32, **1180, 1181, 1280** 32, **1440** 112. Every width matches exactly (0 px difference). `scrollWidth − innerWidth` = 0 at every width. **641–760 visual check:** the single-column hero is coherent. The h1 is two lines, the intro wraps at its measure, the actions are capped at 500 px wide and stacked, and the scene spans the content box with no clipping. At 760 the scene's lower edge falls below a 900 px fold, which is acceptable because the actions end at 414 px. See [`def06-hero-700x900.png`](../qa/feat-003-stage6/round2/def06-hero-700x900.png). |
| DEF-07 | **Verified** | Hardware = software size at every width, and each label is one line (text-node line count). **With Inter loaded:** 360×640 328×46, stacked, bottom 383. 390×844 358×46, bottom 388.7. 641–760 500×46. 768×1024 316.94×50, bottom 516.5. 1024×768 413.33×50, stacked, bottom 501.3. 1180×800 480.78×50, stacked. 1181×800 235.61×50, side by side. 1280×800 245×50. 1440×900 245×50, bottom 540.7. **Inter blocked** (`*InterVariable*` blocked, `document.fonts` = `error`, actions render as `Segoe UI` on the platform): the same geometry at all 11 widths, and every label stays on one line, including 1181 and 1280. Both actions are inside the first viewport at 1024×768 (bottom 501.3) and 360×640 (bottom 383). See [`def07-fontblocked-1181x800.png`](../qa/feat-003-stage6/round2/def07-fontblocked-1181x800.png). |
| DEF-08 | **Verified (preview only)** | All of DEF08-TC-01 to TC-10 pass on `/homepage-preview` at all five sizes (table below). TC-03 at 1440 has a 0.39 px sub-pixel shortfall, recorded as a pass with a note. |

### DEF08 checks on `/homepage-preview` (360×640, 390×844, 768×1024, 1024×768, 1440×900)

| Check | Result | Evidence |
| --- | --- | --- |
| DEF08-TC-01 At rest | Passed | At `scrollY` 0, both `aside.pv-fab` compute `opacity: 0` and `pointer-events: none` with `data-revealed="false"` at all five sizes. The label span has `display: none` below 1024 px and is 0 px wide with `visibility: hidden` at 1024 and 1440. No pill is rendered. The page is scrollable at every size (max scroll 4,425–9,033 px), so the non-scrollable branch does not apply. |
| DEF08-TC-02 Revealed geometry | Passed | After `scrollTo(0,200)`, both have opacity 1, `pointer-events: auto`, and are 52×52. WhatsApp right/bottom and AI left/bottom gaps are 16 px at 360 and 390, and 24 px at 768, 1024 and 1440. Overflow is 0. |
| DEF08-TC-03 Page end | Passed (1440 with a sub-pixel note) | At maximum scroll, no footer element is covered (zero intersections at all sizes). Footer `padding-bottom` is 84 px at 360 and 390 and 92 px at 768, 1024 and 1440 (class `pv-fab-footer`). The gap from the last footer content to the launcher top is 16.39 / 16.02 / 16.31 / 16.44 / **15.61** px. At 1440 the layout height is 5,325.39 px but `scrollHeight` is the integer 5,325, so the footer bottom stays 0.39 px below the viewport (900.39). The nominal 16 px gap therefore measures 15.61. This shortfall is under 1 px and caused only by sub-pixel rounding, so it passes under the agreed rule. "Privacy and analytics choices", "Terms", "Refunds" and the © line are visible and uncovered at every size. See [`def08-bottom-1440x900.png`](../qa/feat-003-stage6/round2/def08-bottom-1440x900.png) and [`def08-bottom-360x640.png`](../qa/feat-003-stage6/round2/def08-bottom-360x640.png). |
| DEF08-TC-04 Primary CTAs at load | Passed | At `scrollY` 0, `elementFromPoint` at the centre of each hero action returns the action at all sizes, and no launcher rect intersects either action. The hidden launchers still overlap some content geometrically ("Field check-in" chip at 360, story h2 at 390 and 1024, and an eyebrow at 768). They are transparent and click-through, so nothing is covered. See [`def08-top-360x640.png`](../qa/feat-003-stage6/round2/def08-top-360x640.png). |
| DEF08-TC-05 Tab stops and names | Passed | Each closed `aside` has exactly one focusable control. The names are "WhatsApp enquiry: open contact options" and "AI Voice & Chat, Talk or Ask: open assistant". The open names are "Close WhatsApp contact options" (with `aria-controls="pv-whatsapp-popover"`) and "Close assistant". The visible labels "WhatsApp enquiry" and "AI Voice & Chat · Talk or Ask" are contained in the names. No `animate-*` classes are inside the asides. |
| DEF08-TC-06 Focus | Passed | Focus was placed on the last control in `main` with `preventScroll`, then real Tab key events were sent with `scrollY` at 0. Focus moved to WhatsApp and then AI, and `scrollY` stayed 0. Each aside showed opacity 1 while `data-revealed` was still `false`, so `:focus-within` worked. `:focus-visible` matched, with a `solid 3px rgb(8,127,114)` outline at a 3 px offset (4.63:1 on the canvas, 4.90:1 on white). The label showed only at 1024 and 1440: WhatsApp label 146.4 px in a 198.4×52 launcher, and AI label 210.1 px in a 262.1×52 launcher. At 360, 390 and 768 it stayed 0 px wide. See [`def08-focus-wa-1440x900.png`](../qa/feat-003-stage6/round2/def08-focus-wa-1440x900.png). |
| DEF08-TC-07 Hover and touch | Passed | **Mouse (fine pointer):** at 1024 and 1440 the label is 0 px wide with opacity 0 at 50 ms and shown by 500 ms (146.4 and 210.1 px, opacity 1), and the launcher height stays 52. At 360, 390 and 768 no label appears on hover. Label contrast: `#102a43` on white is 14.64:1, white on `#020617` is 20.17:1, and "Talk or Ask" `#67e8f9` on `#020617` is 13.92:1. **Touch emulation** (`setTouchEmulationEnabled` with a mobile viewport, where `(hover: hover) and (pointer: fine)` is false and `(pointer: coarse)` is true) at 390, 768, 1024 and 1440: during the touch the label was 0 px wide and `:hover` was false. The tap opened the WhatsApp popover with the launcher still 52 px wide, and a tap on the AI launcher opened the assistant dialog. See [`def08-hover-chat-1440x900.png`](../qa/feat-003-stage6/round2/def08-hover-chat-1440x900.png) and [`def08-touch-tap-wa-390x844.png`](../qa/feat-003-stage6/round2/def08-touch-tap-wa-390x844.png). |
| DEF08-TC-08 Motion | Passed | 120 ms after the reveal, `pv-fab-pulse::after` was running on both launchers. Scoped to the asides, `document.getAnimations()` was empty 3 s later, and so was the whole page. Under `prefers-reduced-motion: reduce`, it was empty at rest, at the reveal (+30 ms, already opacity 1) and 1.5 s later, and the aside `transition-duration` was `0s`. |
| DEF08-TC-09 WhatsApp popover | Passed | Opened with a keyboard Enter on the launcher. Width is 264 px at 360 (x 80–344) and 288 px at 390 and above. It never intersects the AI launcher (16–68 at 360 and 390) and stays fully in the viewport at all sizes. The close button is 44×44, named "Close WhatsApp chat popup", and shows the teal 3 px focus ring. Focus moves to "Start WhatsApp Chat" on open. Escape closes the popover, sets `aria-expanded="false"` and returns focus to the launcher. The close button does the same. See [`def08-popover-360x640.png`](../qa/feat-003-stage6/round2/def08-popover-360x640.png). |
| DEF08-TC-10 Regression | Passed (build not rerun by QA) | Keyboard Enter on the AI launcher opens `[role=dialog][aria-modal=true]` with focus in the message input. The launcher becomes "Close assistant" with `aria-expanded="true"` and stays visible. Escape closes the dialog and returns focus to the launcher. A mouse click opens the dialog, and the modal's close button closes it with focus returned to the launcher. The popover link is `https://wa.me/919862087157?text=…` with `target=_blank` and `rel="noopener noreferrer"`. With print media emulated, both asides compute `display: none`. `npm.cmd test` exits 0 (flag off; see Regression). QA did not rerun `npm.cmd run build` in this round. The developer's T-13 build results stand. |
| Hydration | Passed | No console warnings or errors on `/homepage-preview` at any of the five sizes, or on either URL form at 1440. |

### TC-01 to TC-09 rerun on this build

| TC | Result | Evidence (this round) |
| --- | --- | --- |
| TC-01 | Passed | Keyboard Enter on the hydrated actions opened `/hardware` (canonical `/hardware`, `index,follow`) and `/software` (canonical `/software`). With JavaScript disabled at 390, the actions end at 332.7 and 388.7, and Enter on the hardware action reached `/hardware`. |
| TC-02 | Passed | At 1440, `data-motion="ready"` was set by about 0.32 s. `hp-connect`, `hp-check-in` and `hp-record` ran once and had ended by about 1.2 s. None existed afterwards, and the page had no running animations. Only the two glows have opacity 0 at rest. The hardware action passed the hit test in all 25 samples over 3.3 s. |
| TC-03 | Passed | Reduced motion: no preview or launcher animations. JavaScript disabled at 390: `noindex,follow`, canonical root, and the resting scene with its "Illustrative Saurik Track workflow." caption. `/assets/*.js` blocked at 360: no hydration, actions at 327 and 383 inside 640, and only the two glows at opacity 0. |
| TC-04 | Passed (load timing not rerun) | Tab reaches hardware, software and then "Explore Saurik Track" at all five widths, each `:focus-visible` with a `3px solid rgb(34,76,136)` outline at a 4 px offset. Contrast: h1 14.20:1, hardware 7.67:1, software 6.31:1, Track link 6.59:1. Targets: actions 46 px at 360 and 390 and 50 px above, Track link 44 px. Overflow is 0 at all widths. At 360 and 390 the actions end above the scene (383 < 408; 388.7 < 413.7). Launchers are hidden at load. **Not rerun:** the throttled LCP/CLS comparison; the round 1 values stand. |
| TC-05 | Passed | The story steps read "Check in / See the update / Review the visit" with the same descriptions. Enter on "Explore Saurik Track" opened `/track/` (canonical `/track/`, `index,follow`). |
| TC-06 | Passed | On both `/homepage-preview` and `/homepage-preview/` after hydration: one `noindex,follow`, one canonical `https://www.saurikit.in/`, one font preload, `preview.css` loaded and no console messages. `/`: `index,follow`, no preview requests, no preload and no `preview.css`. The flag-off `npm.cmd test` printed "Homepage preview checks passed (flag off)". |
| TC-07 | Passed (document check, unchanged) | This TC has no built-site part. The owner's comparison remains T-09. |
| TC-08 | Passed | 360×640 at 2× on Slow 3G (400 ms, 62.5 KB/s), with `InterVariable-latin.woff2` blocked. At DOMContentLoaded and again 20 s later, the actions sat at 281–327 and 337–383, the font status was `error`, and overflow was 0. |
| TC-09 | Passed | At 390 and 2×, both cards loaded the `-800.webp` files at 308×193, with descriptive alt text and two "Illustrative image" captions. The card order is Hardware & Regional Support, then Software & Applied AI. `/` made no `homepage-preview` requests, even after scrolling to the end. |

### Regression on other routes (owner decision: legacy controls stay)

- **Static HTML.** On `/`, `/software`, `/hardware`, `/contact`, `/privacy` and `404.html`, the `<aside>` and `<footer>` markup in the flag-on build is byte-identical to the repo's flag-off `dist/` (`index-CMw0xQBh.js`). With the bundle filename normalised, the whole HTML file is identical too. None contains `pv-fab`.
- **Hydrated, 360×640 and 1440×900** on `/`, `/software`, `/hardware`, `/contact`, `/privacy` and `/no-such-page-qa`: the legacy controls are unchanged on every route.
  - WhatsApp is a 52 px button at (284,564) at 360 and a 209 px pill group at (1207,824) at 1440, with 2 focusable controls.
  - The AI launcher is 56 px at (24,560) and (24,820), with the visible "AI Voice & Chat • Talk or Ask" pill at 1440.
  - Both controls are visible at load, and the legacy `ping`, `pulse`, `spin` and `bounce` animations run.
  - The footer has `pb-12` (48 px). No `preview.css` is loaded.
  - The hydrated aside markup equals the static markup. The unknown path renders "Page Not Found".

  This matches the original behaviour measured in the DEF-08 specification, so it is expected and not a defect. See [`reg-home-1440x900-bottom.png`](../qa/feat-003-stage6/round2/reg-home-1440x900-bottom.png) and [`reg-home-360x640-top.png`](../qa/feat-003-stage6/round2/reg-home-360x640-top.png).
- **SPA navigation.** Following the hardware action from the preview renders the legacy controls and the `pb-12` footer on `/hardware`, and `preview.css` is removed. Going back renders the compact launchers again, hidden at `scrollY` 0.
- **`npm.cmd test`** (repo, flag off): exit 0, "Homepage preview checks passed (flag off)", node:test 3/3. The `dist/index.html` modification time was the same before and after the run (23:12:14), so no concurrent build rewrote `dist/` during the test.

### New defects

None against FEAT-003. DEF-09 is not assigned.

### Observations, not FEAT-003 defects

- **Q-O4 (pre-existing, local server only).** Under `vite preview`, `/contact`, `/privacy` and unknown paths without a trailing slash are served the root `index.html` (canonical `/`). Hydration then logs recoverable React errors #418 and #423, and the page re-renders on the client. `/contact/`, `/privacy/` and `/404.html` serve their own files with no warnings. The warning counts are identical on the older local builds at 4316 and 4317, so FEAT-003 did not introduce this. Production uses Vercel `cleanUrls`, which was not tested. Optional follow-up for the developer or architect on preview-server parity.
- **Q-O5 (pre-existing).** After hydration on `/contact/` and `/privacy/`, the canonical gains a trailing slash (`…/contact/`), while the static HTML has `/contact`. The 4316 build behaves the same. This is outside FEAT-003 scope.
- **Q-O1 still applies.** The first Tab lands on the first link in `main`.
- **Negative constraints.** The compact controls add no metrics, badges or response-time claims. The popover says "Open a WhatsApp conversation with SAURIK IT." It does not claim that anything was sent. With JavaScript disabled, the preview's static HTML contains the h1 and both action links.

**Release recommendation (Gate C, owner review only):** **GO**, so the owner can review the local preview against the original (T-09). DEF-06, DEF-07 and DEF-08 (preview only) are verified on the built site. TC-01 to TC-09 and DEF08-TC-01 to TC-10 pass, with one sub-pixel note on DEF08-TC-03 at 1440. There are no new FEAT-003 defects, and the other routes keep the original controls. This is not a GO for production rollout. Promotion, any site-wide DEF-08 change (FEAT-004) and deployment still need T-09 and separate owner authorization. Untested this round: the throttled load comparison, real-device safe areas, real-device touch, and print preview beyond emulated print media.

## Amendment A1 — test cases (QA, written before build)

QA Reviewer, Stage 3, 2026-11-25. These cases come only from [spec Amendment A1](spec.md#amendment-a1--company-first-content-swap-2026-11-25), which the owner approved at Gate A on 2026-11-25. They do not come from the implementation, the technical design, or the mockups.

Every TC is **untested** until Stage 6 runs it against the built application. A TC passes only on the locally served production build. Reading source code counts as evidence only where the AC asks for it (AC-19, AC-21).

**Common preconditions and conditions**

- **ON build:** run `$env:HOMEPAGE_PREVIEW = 'true'; npm.cmd run build`, then `npm.cmd run preview`. Test `/homepage-preview` and `/homepage-preview/` with the cache disabled.
- **OFF build:** unset the variable, run `npm.cmd run build`, then `npm.cmd run preview`.
- **W5 widths:** 360×640, 390×844, 768×1024, 1024×768, and 1440×900 at 1× density. Some cases add 2× density.
- **Harness hygiene (QA Lesson 004):**
  - At the start of every CDP script, reset blocked URLs, network conditions, emulated media, and touch emulation, then log that state.
  - Send Enter with `text: '\r'` and assert that navigation happened.
  - When following links under `vite preview`, use the trailing-slash or `.html` form, or confirm the served canonical with `curl` first.
- **Regions:**
  - **Hero:** the preview opening section that contains the `h1`, the actions, the cards, and the strip.
  - **Why section:** the section whose `h2` is "Why businesses choose SAURIK IT".
  - **Out of scope:** `#service-paths` and everything below it (O-1), except where AC-14 or AC-18 names them.
- **Approved text** is the A1.4 table. C-11 uses the main row: "Issues resolved within 48 working hours of your query, and on-site in Tripura when needed."

### Baseline captured before build (TC-A1-00, for AC-20 and AC-21)

- [x] **TC-A1-00 · Baseline · AC-20, AC-21.** QA captured this on 2026-11-25, before any A1 source change.

  **Precondition:** the working tree is on `codex/homepage-ab-preview`, and `HomepagePreview.jsx` still contains the Track story ("Follow a field visit" is present in `src/`).

  **Steps run:**

  1. Ran `npm.cmd run build` with the flag off. It exited 0 and pre-rendered 17 routes. `dist/` has no `homepage-preview*` files. The entry is `index-CMw0xQBh.js` and the CSS is `index-BCzF2KUx.css`.
  2. Ran `node docs/qa/feat-003-a1-baseline/hash-main.cjs dist flag-off`. For every `dist/**/*.html`, the script hashes the whole file and the exact UTF-8 substring from the first `<main` to the last `</main>`.
  3. Ran `HOMEPAGE_PREVIEW=true npm.cmd run build`. It exited 0 and pre-rendered 17 routes plus `/homepage-preview`. The entry is `index-Cdm8Dw7p.js`. Hashed the output the same way.
  4. Rebuilt with the flag off. Every file is byte-identical to step 1, so the build is deterministic. The repo `dist/` is left as the default flag-off build.

  **Results:**

  - **`/`:** the `<main>` SHA-256 is `64ebc6934e9da9591c6e9460403c5caa50fe0c76a71be63cffc4a4b621895321` in **both** builds. This matches T-12's `64ebc693…895321`. T-12's "33,704" is the JavaScript string length; the UTF-8 size is 33,724 bytes.
  - **`/hardware`:** the `<main>` SHA-256 is `1380a7cd67e8175820b0f5122a1206d591156eb3584e83a75e45920838666447` (27,970 bytes) in both builds. `hardware.html` in the ON build has the same hash.
  - **Other existing routes:** each has an identical `<main>` hash in both builds. These are `/about`, `/ai-chatbot`, `/arthos`, `/contact`, `/privacy`, `/refund-policy`, `/terms`, `/track`, `/software` and `software.html`, the three `/services/*` pages, `/use-cases` and its three children, and `404.html`. The full list is in [`baseline-flag-off.json`](../qa/feat-003-a1-baseline/baseline-flag-off.json) and [`baseline-flag-on.json`](../qa/feat-003-a1-baseline/baseline-flag-on.json).
  - **Pre-change preview `<main>`:** `3d677539257fb44c83ec083a5868dace1a57e0d579744f0268dad4479fc6d995`. This is for reference only, because A1 is expected to change it.
  - **Other files:** `sitemap.xml` is `c90448e1…bb1f06d9`, `robots.txt` is `783209ee…cf8fa5b5`, and `site-metrics.js` is `e39d8ac9…564e6590e`. Each is the same in both builds. The full values are in the JSON files.
  - **Baseline build copy:** a copy of the pre-change ON build is at `C:\Users\soura\AppData\Local\Temp\saurik-feat003-a1-baseline-on` and is byte-identical to `baseline-flag-on.json`. TC-A1-02 and TC-A1-15 use it to compare computed action styles and tokens.

  If any change unrelated to A1 lands in `src/` before the build starts, recapture the baseline and record why.

### Test cases

| TC | AC | Type |
| --- | --- | --- |
| TC-A1-01 | AC-09 | Automated (static HTML) and manual browser |
| TC-A1-02 | AC-10, AC-01 | Manual browser, with an automated static check |
| TC-A1-03 | AC-11 | Manual browser, with an automated static check |
| TC-A1-04 | AC-11, FR-09a, AC-04 | Manual browser |
| TC-A1-05 | AC-11, AC-17 (A1.9 wrapping) | Manual browser |
| TC-A1-06 | AC-12 | Automated (static HTML) and manual browser |
| TC-A1-07 | AC-13 | Automated (static HTML) and manual browser |
| TC-A1-08 | AC-14 | Automated (static HTML) and manual browser |
| TC-A1-09 | AC-15 | Automated (static HTML) and manual browser |
| TC-A1-10 | AC-21, AC-15 (data side), FR-16 | Source inspection (required by the AC) |
| TC-A1-11 | AC-16 (JS disabled or failed) | Manual browser |
| TC-A1-12 | AC-16 (reduced motion, or motion allowed) | Manual browser |
| TC-A1-13 | AC-17, AC-04 | Manual browser |
| TC-A1-14 | AC-08, AC-17 (font blocked) | Manual browser |
| TC-A1-15 | AC-18 | Manual browser |
| TC-A1-16 | AC-19 | Automated (`npm.cmd test`, both flag states) |
| TC-A1-17 | AC-20, AC-06 | Automated hash and manual browser |
| TC-A1-18 | AC-21 (route hashes) | Automated hash |
| TC-A1-19 | Release gates (CLAUDE.md) | Automated and manual |

- [ ] **TC-A1-01 · AC-09 · H1 and supporting copy**
  - *Preconditions:* ON build. W5, with 360 and 1440 at minimum. Run with JavaScript on and with JavaScript disabled.
  - *Steps:*
    1. `curl` `/homepage-preview/` and parse the static HTML.
    2. Load the page hydrated in Chrome.
    3. In both versions, count `h1` elements in the whole document, read the `h1` text, and read the first paragraph after the `h1` inside the hero.
    4. Search `main.textContent` for the two old strings.
  - *Expected:*
    - The document has exactly one `h1`. After whitespace normalisation, its text is exactly "Infrastructure that runs. Software that thinks."
    - The paragraph is exactly "From CCTV, intercom and server installation to custom software and practical AI, SAURIK IT is one partner for your infrastructure and software."
    - `<main>` contains neither "Build what’s next for your business." (with a curly or straight apostrophe) nor "Custom software, practical AI, and the IT infrastructure to run it.", in the static or the hydrated version.
  - *Evidence:* extracted strings, counts, and screenshots at 1440 and 360.

- [ ] **TC-A1-02 · AC-10, AC-01 · Hero action buttons**
  - *Preconditions:* ON build. W5 plus 1180 and 1181, where the action layout switches between stacked and side by side. Use the mouse and the keyboard.
  - *Steps:*
    1. In the static and hydrated HTML, list the hero links other than the two cards.
    2. Record their DOM order, `href`, visible text, and computed accessible name (`Accessibility.getPartialAXTree`).
    3. At each width, record each link's `getBoundingClientRect` width and height.
    4. Compare each action's computed background, border, and text colour with the matching pre-change action in the baseline copy.
    5. Click each action with the mouse. Separately, focus each action and press Enter. After each activation, confirm the URL, the destination's own `h1` and canonical, and that the console has no errors.
  - *Expected:*
    - The hero has exactly two action links. In order, they are "IT Infrastructure & Support" → `/hardware` and "Software & AI" → `/software`.
    - Each accessible name equals its visible label. Any arrow or icon is `aria-hidden`.
    - At every width, the two actions have the same width and height within 1 px.
    - The first action uses the existing blue hardware style and the second uses the existing teal software style. Their computed colours equal those of the baseline actions.
    - All four activations land on the correct route.
    - AC-01: both actions are visible in the first viewport at every W5 size without scrolling.
  - *Evidence:* a table of sizes per width, the computed colours for the new and baseline actions, and the destination URL and canonical for each activation.

- [ ] **TC-A1-03 · AC-11 · Card links: structure, content, accent, and names**
  - *Preconditions:* ON build at 1440 and 360. Test the static and hydrated versions.
  - *Steps:*
    1. Locate the two card links in the hero.
    2. For each card, record:
       - its `href`, visible label, and line text
       - any descendant interactive elements (`a, button, input, select, textarea, summary, [tabindex], [contenteditable]`)
       - every `svg`, with its `aria-hidden` value and Lucide class
       - any emoji (`\p{Extended_Pictographic}`)
       - every computed colour on the card and its descendants: border, background, icon stroke, and text
    3. Measure each card's rendered height.
    4. Read each card's computed accessible name from the AX tree.
    5. Click each card. Separately, press Enter on each card. Confirm the destination each time.
  - *Expected:*
    - **Order and links:** there are two card `a` elements, IT Infrastructure first and Software & AI second. In DOM order they follow the two actions. Card 1 links to `/hardware` and card 2 to `/software`, and each opens its route.
    - **Text:** card 1 shows the label "IT Infrastructure" and the line "CCTV and intercom, server installation, computers and AMC." Card 2 shows "Software & AI" and "Custom apps, automation and AI that fits how you work." Trailing punctuation follows the A1.4 text.
    - **Icon:** each card has one `svg` icon with `aria-hidden="true"`. The defaults are Monitor for card 1 and Code2 or CodeXml for card 2. Neither is a networking icon such as Network, Wifi, Router, or Cable.
    - **Content rules:** there is no emoji and no nested interactive element.
    - **Accent:** a meaning-carrying part of card 1 shows `rgb(36, 86, 166)` (#2456A6), and one of card 2 shows `rgb(8, 127, 114)` (#087F72). Each has at least 3:1 contrast against the adjacent background.
    - **Size:** each card is at least 44 px tall.
    - **Names:** each accessible name contains both the label and the line, for example "IT Infrastructure: CCTV and intercom, server installation, computers and AMC". Neither name equals "IT Infrastructure & Support" or "Software & AI".
  - *Evidence:* a DOM dump, AX name, colours with contrast ratios, height, and destination for each card.

- [ ] **TC-A1-04 · AC-11, FR-09a, AC-04 · Card placement, tab order, focus, and hover**
  - *Preconditions:* ON build at W5. Use the keyboard, and a mouse with a fine pointer at 1024 and 1440. Before running, check `technical-design.md` and this file for an alternative tab order approved at Gate B. If one is recorded, it becomes the expected order, and the cards must still meet AC-11 and WCAG 2.2 AA.
  - *Steps:*
    1. Record the rects of the `h1`, both actions, and both cards.
    2. Focus the element just before the hero's first link (see Q-O1). Tab forward four times with real key events. At each stop, record `document.activeElement`, whether `:focus-visible` matches, and the width, colour, and offset of the outline or box shadow.
    3. Hover each card and compare its computed styles before and during the hover.
  - *Expected:*
    - **Wide layout** (above the hero's two-column breakpoint): the cards sit in the right column. Each card's left edge is at or right of the copy column's right edge, and card 2 is below card 1.
    - **Narrow layout** (360, 390, and any single-column width): card 1's top is below action 2's bottom.
    - The tab order is action 1, action 2, card 1, card 2, or the recorded Gate B alternative.
    - Every focused link shows an indicator at least 2 px thick with at least 3:1 contrast against the adjacent background.
    - Each card's appearance visibly changes on hover.
    - There is no horizontal overflow.
  - *Evidence:* a table of rects per width, the tab sequence and focus styles, and screenshots of card 1 focused at 360 and 1440.

- [ ] **TC-A1-05 · AC-11, AC-17 (A1.9) · Card line wrapping**
  - *Preconditions:* ON build at 360, 390, 768, 1024, 1280, and 1440. Run once with Inter loaded and once with `*InterVariable*` blocked.
  - *Steps:* For each card's line text, count the rendered lines from `Range.getClientRects()`, grouped by `top`.
  - *Expected:* each line is one line at 1024 px and wider, and at most two lines below 1024, in both font states. Labels never clip (`scrollWidth ≤ clientWidth`).
  - *Evidence:* line counts per width and font state.

- [ ] **TC-A1-06 · AC-12 · Strip**
  - *Preconditions:* ON build at 360 and 1440. Test the static and hydrated versions.
  - *Steps:*
    1. Locate the strip below the cards.
    2. Record its list element, its `li` count, each `li`'s trimmed `textContent`, and how the separators are produced.
    3. Read the AX tree role and item count.
    4. Compare the strip's top with card 2's bottom.
  - *Expected:*
    - The strip is a `ul` or `ol` with exactly three `li`, reading exactly "One team", "One point of contact", and "End-to-end support".
    - The separators are not part of any item's text or accessible name; they come from CSS or are `aria-hidden`.
    - The AX tree exposes a list of three items.
    - The strip comes after card 2 in the DOM, and its top is at or below card 2's bottom.
    - No added sentence expands the support claim.
  - *Evidence:* DOM and AX excerpts, and the rects.

- [ ] **TC-A1-07 · AC-13 · "Why businesses choose SAURIK IT" section**
  - *Preconditions:* ON build at 360 and 1440. Test the static and hydrated versions.
  - *Steps:*
    1. Find the first element after the hero.
    2. Record the section's first heading, its `ul` and `li` count, and each `li`'s `h3` and sentence text.
    3. Check the section's position relative to `#service-paths` with `compareDocumentPosition`.
  - *Expected:*
    - The section immediately follows the hero, with no other section between them, and comes before `#service-paths`.
    - Its first heading is an `h2` reading exactly "Why businesses choose SAURIK IT".
    - It contains one `ul` with exactly three `li`. Each `li` has an `h3` and one sentence:

      | `h3` | Sentence |
      | --- | --- |
      | One partner, full stack. | Hardware to software, with fewer handoffs between suppliers. |
      | Built for your business. | We start from your workflow, not a template. |
      | Support that shows up. | Issues resolved within 48 working hours of your query, and on-site in Tripura when needed. |

    - Record whether each `h3` renders the trailing full stop from the bold part of A1.4.
  - *Evidence:* extracted text and the DOM order check.

- [ ] **TC-A1-08 · AC-14 · Saurik Track removed from the preview `<main>` but still in the header**
  - *Preconditions:* ON build. Use static `curl` output and the hydrated page, at 1440 (desktop navigation) and 360 (compact menu).
  - *Steps:*
    1. Search `main.textContent` and every attribute value in `main` (`href`, `src`, `alt`, `aria-*`, `title`, `data-*`), case-insensitively, for "Follow a field visit", "Illustrative Saurik Track workflow", "Field check-in", "Visit activity", and "Saurik Track".
    2. Query `main a[href*="/track"]` and `main [data-preview-scene]`.
    3. Open the header Products menu with the keyboard at 1440, and through the compact menu at 360. Find the `/track/` link and follow it.
  - *Expected:*
    - Each string has zero matches and each selector has zero elements, in the static and the hydrated version.
    - The header contains a link to `/track/`. Following it loads `/track/` with canonical `/track/` and `index,follow`.
  - *Evidence:* match counts, with any hits from `#service-paths` and below listed separately (see A-5), and proof of the destination.

- [ ] **TC-A1-09 · AC-15 · Claims scan of the hero and Why section**
  - *Preconditions:* ON build at 360 and 1440. Use the static HTML and the hydrated DOM.
  - *Steps:*
    1. Collect two sets from the hero and the Why section: the visible `textContent`, and the accessible names plus `alt` and `title` values.
    2. Search both sets, case-insensitively, for "fast response", "24/7", "within 24", "24 hours", "managed IT", "networking", "networks", "Northeast", "Assam", "hosting", "rental", "guarantee", and "nothing falls between".
    3. Split the text into sentences and check every "on-site", "onsite", and "on site".
    4. Count "48 working hours".
    5. Search for `/48[\s-]*(hours?|hrs?)\b/i`.
    6. Search for `\p{Extended_Pictographic}`.
    7. Manually review for metrics, badges, logos, testimonials, AMC terms, server hosting or rental, coverage beyond Tripura, and any suggestion of managed IT.
  - *Expected:*
    - Neither set contains a forbidden term.
    - Every sentence with "on-site" also contains "Tripura".
    - "48 working hours" appears exactly once, inside the C-11 item.
    - The pattern in step 5 matches nothing.
    - There is no emoji.
    - The manual review finds no unsupported claim.
  - *Evidence:* a hit table by term, source (text or attributes), and state (static or hydrated).

- [ ] **TC-A1-10 · AC-21, AC-15 (data side), FR-16 · Facts and copy in `src/data/`**
  - *Preconditions:* the source tree after the change. Inspecting the source is required by the AC.
  - *Steps:*
    1. Find the `src/data/` modules that the architect named for the A1 copy and facts.
    2. Confirm that data values exist for each of these facts:
       - AMC as an offering
       - CCTV and intercom installation
       - on-site support limited to Tripura
       - the commitment: value 48, unit "working hours", meaning "resolution", scope "all customers"
    3. Check that AMC has no terms, such as a duration, price, number of visits, or response time.
    4. Trace how the C-05 and C-11 strings are produced.
    5. Run `git diff` on `src/data/chatContext.js`, `api/_lib/publicFaq.js`, and `src/data/hardwareData.js`. Check whether any existing page or the assistant context reads the new exports.
  - *Expected:*
    - All four facts are data values, not only prose, and the commitment's fields are explicit.
    - AMC has no terms.
    - C-05 and C-11 are built from those values or defined next to them in the same module (FR-16).
    - Neither the assistant grounding nor any existing page uses the new facts (A1.5, O-3).
    - `hardwareData.js` may gain new exports, but rendered output must not change (TC-A1-18).
  - *Evidence:* file and line references, and the diff output.

- [ ] **TC-A1-11 · AC-16 · JavaScript disabled or failed to load**
  - *Preconditions:* ON build, in two cases:
    - **JavaScript disabled:** `Emulation.setScriptExecutionDisabled` at 360×640 and 1440×900.
    - **JavaScript failed:** `/assets/*.js` blocked at 360×640.
  - *Steps:*
    1. Load `/homepage-preview/`.
    2. For the `h1`, the paragraph, both actions, both cards, the strip, and the Why section, record computed `opacity`, `visibility`, `display`, and the rect.
    3. Activate each of the four links with Enter, and also by click at 1440. Reload the preview between activations. Record each destination URL and canonical.
  - *Expected:*
    - Every element listed in step 2 renders with opacity 1, is not hidden, and has a non-zero size.
    - Both actions are inside the first viewport.
    - Each action and card navigates to its route, `/hardware` or `/software`.
    - The static HTML contains `noindex,follow` and the canonical `https://www.saurikit.in/`.
  - *Evidence:* a visibility table, the destinations, and a screenshot of each case.

- [ ] **TC-A1-12 · AC-16, FR-14 · Reduced motion, and motion allowed**
  - *Preconditions:* ON build at 390 and 1440, in two cases: `prefers-reduced-motion: reduce`, and no motion preference.
  - *Steps:*
    - **Reduced motion:**
      1. Load the page.
      2. Read `document.getAnimations()` for the hero and the Why section at 0 ms, 500 ms, and 3 s.
      3. Record whether each element is visible.
    - **Motion allowed:**
      1. Load the page.
      2. Every 100 ms for 3 s, record each action's and card's opacity and the result of `elementFromPoint` at its centre.
      3. List the animations that ran, with their iteration counts and whether they finished.
      4. Check the console for hydration warnings.
  - *Expected:*
    - **Reduced motion:** no animations run in the scoped regions at any time, and all content is visible at first paint.
    - **Motion allowed:**
      - Any card entrance plays once and finishes within 3 s, and no animation is infinite.
      - At every sample, each action and card has opacity above 0, and `elementFromPoint` returns that element.
      - Nothing in the hero or the Why section is hidden after the entrance settles.
      - Neither URL form logs a hydration warning.
  - *Evidence:* sample logs and the list of animations.

- [ ] **TC-A1-13 · AC-17, AC-04 · Responsive, keyboard, and pointer at W5**
  - *Preconditions:* ON build at W5 with Inter loaded. Floating controls in their default state.
  - *Steps:*
    1. **Order:** at narrow widths, compare the actions' bottom edge with card 1's top.
    2. **Focus and size:** Tab through the four hero links and record each focus indicator and height.
    3. **Overflow:** record `scrollWidth − innerWidth`.
    4. **Headings:** list all headings in `main`, and check that no level is skipped from the `h1` onwards.
    5. **Contrast:** compute contrast for every text node in the hero and the Why section. Large text is at least 24 px, or at least 18.66 px at weight 700 or more.
    6. **Floating controls at `scrollY` 0:** run `elementFromPoint` at the centre of each action, each card, each card line, and the strip.
    7. **Floating controls after a reveal:** scroll 49–200 px, or Tab to a launcher. Record any launcher rect that intersects the card text, the strip, or the Why section text.
    8. **360×640:** record the bottom edge of both actions.
  - *Expected:*
    - At narrow widths, the actions come before the cards.
    - All four links show visible focus and are at least 44 px tall.
    - Overflow is 0.
    - The hero and the Why section skip no heading level (`h1` → `h2` → `h3`).
    - Normal text has contrast of at least 4.5:1, and large text at least 3:1.
    - At `scrollY` 0, the floating controls cover none of the elements in step 6.
    - Any overlap found in step 7 must be clearable by scrolling, which is the DEF-08 rule. Record it as an observation, not a failure (see A-4).
    - At 360×640, both actions' bottom edges are at most 640.
  - *Evidence:* a table per width. List any skipped heading levels from `#service-paths` downwards separately, as out-of-scope observations.

- [ ] **TC-A1-14 · AC-08, AC-17 · Web font blocked**
  - *Preconditions:* ON build with `*InterVariable*` blocked, on Slow 3G (400 ms, 62.5 KB/s). Sizes: 360×640 at 2×, 390×844 at 2×, and 1440×900.
  - *Steps:*
    1. Confirm that the `document.fonts` status is `error` and the rendered platform font is the fallback.
    2. At DOMContentLoaded and again 20 s later, record the `h1` line count and height, the rects of both actions, the card labels and lines, and any clipping (`scrollWidth > clientWidth`).
    3. Record horizontal overflow.
  - *Expected:*
    - The `h1`, both actions, and both card labels are readable and not clipped.
    - At 360×640, both actions' bottom edges are at most 640 at both times.
    - Overflow is 0.
  - *Evidence:* measurements and screenshots at 360×640.

- [ ] **TC-A1-15 · AC-18 · Grid alignment, canvas, and font**
  - *Preconditions:* ON build at W5 with Inter loaded.
  - *Steps:*
    1. Record the left edges of the `h1`, the Why section `h2`, the header logo link, and `#service-paths-heading`.
    2. Record the computed background of `body`, the hero, and the Why section.
    3. Record the rendered platform font (`CSS.getPlatformFontsForNode`) for the `h1`, the Why section `h2`, each `h3`, the card labels, and the actions.
    4. Check `document.fonts` and the font requests. Confirm that every text node in the hero and the Why section renders only in Inter, which shows that the subset covers the new copy (NFR).
  - *Expected:*
    - At 360, 390, 768, 1024, and 1440, the four left edges are equal and measure 16, 16, 24, 32, and 112 px.
    - The canvas is `rgb(247, 249, 248)` and matches the baseline copy.
    - Every heading renders in an `InterVariable-*` face, and no glyph falls back to another font.
    - The only font request is `/homepage-preview/InterVariable-latin.woff2`.
  - *Evidence:* a table of edges and the font list.

- [ ] **TC-A1-16 · AC-19 · Automated check that copy lives in `src/data/`**
  - *Preconditions:* the source tree after the change.
  - *Steps:*
    1. Build with the flag on and run `npm.cmd test`.
    2. Build with the flag off and run `npm.cmd test`.
    3. Review `test/verify_homepage_preview.cjs`, or the equivalent the developer names. For C-01 to C-11 and both card accessible names, it must assert that the string is defined under `src/data/` and is not a literal in `src/components/HomepagePreview.jsx`.
    4. Separately, search `HomepagePreview.jsx` for each approved string.
    5. Optional efficacy check: in a scratch copy, never the repo, add one approved string to the component as a JSX literal and run the check. It must fail.
  - *Expected:*
    - Both runs exit 0, print "Homepage preview checks passed (flag on)" and "(flag off)" respectively, and pass node:test.
    - The assertions cover all eleven slots and both names.
    - The search in step 4 finds no literal.
    - If step 5 is run, the check fails.
  - *Evidence:* exit codes, the end of the console output, and the search output.

- [ ] **TC-A1-17 · AC-20, AC-06 · `/`, flag-off output, and preview metadata**
  - *Preconditions:* OFF and ON builds after the change, and the TC-A1-00 baseline.
  - *Steps:*
    1. Run `hash-main.cjs` on each build and compare `index.html` with the baseline.
    2. In the OFF build, check `dist/` for `homepage-preview*` and `homepage-preview-media`. Search the `dist/assets/*.js` bundles for "Infrastructure that runs" (see A-10).
    3. In the ON build, fetch both preview URL forms with `curl` and load them in the browser. Count the robots and canonical tags before and after hydration.
    4. Compare `sitemap.xml` and `site-metrics.js` with their baseline hashes, and check the sitemap for a preview `<loc>`.
    5. Grant analytics consent and check the metrics requests:
       - On the preview, no metrics request is sent.
       - On `/`, a consented event is still sent, as in TC-06.
    6. In the ON build, load `/`. Check that it shows the original hero, has `index,follow`, and makes no `preview.css`, font preload, or `homepage-preview` requests.
    7. From the preview, follow the header logo link to `/`. Check that the original homepage renders.
  - *Expected:*
    - In both builds, the `<main>` hash of `/` equals `64ebc693…895321`.
    - The OFF build has no preview files.
    - Each preview URL form has exactly one `noindex,follow` and one canonical `https://www.saurikit.in/`, in the static and the hydrated version.
    - The sitemap and metrics script hashes equal the baseline, and the sitemap has no preview entry.
    - The preview sends no metrics.
    - `/` serves the default experience in both builds.
  - *Evidence:* the hash comparison and the network logs.

- [ ] **TC-A1-18 · AC-21 · Hashes of `/hardware` and every other route**
  - *Preconditions:* OFF and ON builds after the change.
  - *Steps:*
    1. Run `hash-main.cjs` on each build. Compare every file except the preview files with `baseline-flag-off.json` and `baseline-flag-on.json`.
    2. Search the built `/hardware` `<main>` for "AMC", "intercom", "48 working", and "Tripura".
  - *Expected:*
    - The `<main>` hash of every existing route is unchanged in both builds, including `/hardware`, `hardware.html`, and `software.html`.
    - Any matches in step 2 were already in the baseline; there are no new ones.
  - *Evidence:* the comparison output, which must show no `<main>` differences.

- [ ] **TC-A1-19 · Release gates (CLAUDE.md)**
  - *Preconditions:* the source tree after the change.
  - *Steps:*
    1. Run `npm.cmd test` and `npm.cmd run build` with the flag off and with it on.
    2. Check zero-JS crawlability: fetch `/homepage-preview/`, `/`, `/hardware`, and `/software` with `curl`. Confirm that the preview's static HTML contains all A1 copy and the four hero links.
    3. Audit the preview for the negative constraints: fabricated metrics, badges, testimonials, logos, and any enquiry status wording.
    4. Spot-check that existing preview behaviour still holds: the DEF-08 launchers are hidden at rest, and the `#service-paths` cards show Hardware first.
  - *Expected:*
    - All runs exit 0. The OFF build pre-renders 17 routes, and the ON build pre-renders 17 plus the preview.
    - The static HTML is complete.
    - The A1 regions have no negative-constraint findings.
    - The existing preview behaviour holds.
  - *Evidence:* command output and `curl` excerpts.

### Ambiguities and testability notes for the planner and architect

- **A-1 · AC-20 baseline (resolved by QA).** The recorded baseline hash was truncated, and its size was a character count, not bytes. TC-A1-00 now records the full hash and both sizes, so the spec does not need to change.
- **A-2 · AC-11 accent.** The AC does not say which part of the card carries `#2456A6` or `#087F72`: the border, the icon, a bar, or the label. QA will accept any meaning-carrying part with at least 3:1 non-text contrast. The architect or designer should name the part.
- **A-3 · AC-11 and AC-17 "visible focus ring".** The AC gives no measurable threshold. QA will require an indicator at least 2 px thick with at least 3:1 contrast against adjacent colours, consistent with the existing 3 px rings.
- **A-4 · AC-17 floating controls.** On the preview, the launchers are hidden while `scrollY ≤ 48`, and the DEF-08 specification accepts overlap while the visitor scrolls. QA will apply pass/fail at load and after a launcher is revealed by keyboard focus, and record overlap after scrolling as an observation. The planner should confirm.
- **A-5 · AC-14 versus scope.** AC-14 scans the whole preview `<main>`, which includes the out-of-scope `#service-paths` section and the sections below it (A1.5, O-1). If any of them contains "Saurik Track" or a `/track/` link, AC-14 cannot pass without changing out-of-scope content. QA will report such matches separately for the planner to rule on.
- **A-6 · AC-15 "text".** The AC does not say whether accessible names, `alt`, and `title` count as text. QA will scan visible text and these attributes, and report matches found only in attributes separately for a ruling.
- **A-7 · AC-21 "uses these values".** FR-16 allows the copy to be either derived from the facts or stored next to them. QA will accept either. The check fails if the copy is duplicated in a module that has no link to the facts.
- **A-8 · C-11 fallback (A1.9).** Testing what happens when the commitment is withdrawn needs a data change, so the built site cannot show it. This is **untested by design** unless the developer adds an automated test that renders the fallback, or QA tests a modified scratch copy. The spec also does not say whether the fallback text must already exist in `src/data/`. The planner should rule.
- **A-9 · AC-19 effectiveness.** A passing check does not prove that it would fail on a regression. QA added an optional test on a modified scratch copy (TC-A1-16, step 5).
- **A-10 · Flag-off bundle.** AC-20 does not say whether A1 copy in the flag-off JS bundle counts as "preview output". QA will record it as an observation rather than a failure unless the architect defines it. In T-13, preview-only code was kept out of the flag-off bundle.
- **A-11 · AC-17 heading order.** "No heading level is skipped" could cover the whole page. QA will apply pass/fail to the hero and the Why section, and record skips from `#service-paths` downwards as out-of-scope observations.
- **A-12 · Touch target.** The ACs only require a height of at least 44 px. QA will also record widths, but will fail a target on width only if it is narrower than 24 px (WCAG 2.5.8).

### Independent QA continuation (2026-11-25)

**Browser retry (2026-11-25, independent QA; partial):** The local flag-on build at `%TEMP%\saurik-a1-recheck-20261125`, served at `127.0.0.1:4186`, was exercised with headless Microsoft Edge via CDP after the sandboxed browser crashed. With motion allowed at 1440×900, both cards were actually held in `:active` via CDP pointer events; each computed `matrix(1, 0, 0, 1, 0, 1)` and opacity 1. With emulated reduced motion, the first card while held active computed `transform: none` and had no animations. Thus the **pressed-state portion of DEF-09 passes** on this local build. The full designer recheck (including measuring the one-time settle from page load) remains open; T-25 is not checked on this partial evidence.

At 360×640, 390×844, 768×1024, 1024×768 and 1440×900, DOM smoke checks found the expected heading and both division cards; `scrollWidth − innerWidth` was −15 px, consistent with the visible scrollbar and no horizontal overflow. This is a DOM smoke check, not the full responsive, keyboard, font or visual acceptance audit. Script: `scratch/a1-qa-cdp.cjs`. Browser-dependent TC-A1-01–15, 17 and 19 remain unverified as complete cases. No release recommendation is implied.

- **Scope and environment:** Fresh flag-on build supplied by the coordinator at `C:\Users\soura\AppData\Local\Temp\saurik-a1-recheck-20261125`, served locally on port 4186. The preview URL returned HTTP 200. This is local evidence, not a deployment.
- **Route hash check, partial TC-A1-17/18:** Re-ran `docs/qa/feat-003-a1-baseline/hash-main.cjs` against that build and compared each non-preview `<main>` hash with `baseline-flag-on.json`. No non-preview hash differed. This is a flag-on comparison only; the full two-build cases remain open.
- **DEF-09:** Source inspection confirms the card settle animation now uses `backwards`; this alone does not establish the pressed-state behavior. The independent headless Chrome CDP target crashed before browser measurements. **Retest blocked; not verified.**
- **Browser-dependent TC-A1-01–15, 17 and 19:** The current independent browser run is **blocked** by the crashed browser target. Earlier stage-5 observations above predate the DEF-09 fix and do not substitute for testing this fresh build. Do not mark these cases passed on this evidence. TC-A1-16 and the remaining portions of TC-A1-17–19 have not been independently completed in this continuation.
- **Recommendation:** Further local browser verification is required before A1 QA sign-off. This continuation provides no production release recommendation.
