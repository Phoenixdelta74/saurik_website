# FEAT-006 — Implementation plan

- **Status** · **Approved at Gate B (2026-11-26), all recommended options (task.md T-05).** Solution Architect, 2026-11-26.
- **Design** · [technical-design.md](technical-design.md) (section references are LH-n). The designer's `design.md` and `mockup.html` in this folder provide layout, colours, artwork, alt text and captions, and the rise values.
- **Checklist** · [task.md](task.md). The build tasks T-11 to T-24 below are for the coordinator to merge into task.md. QA's TC-XX in task.md are the acceptance oracle.
- **Scope** · `/homepage-preview` in flag-on builds only. `/` and every other route keep the same `<main>` output (FR-18).
- **Owner decisions already applied** · D-42 replaces D-18 in S-4, and HA-03 removal is confirmed (both 2026-11-26).

## Preconditions (do not start step 1 until all of these hold)

1. **Gate B approved (T-05).** This includes the confirmed copy for D-26 to D-40 and D-43, and the owner's answers to G-1 to G-8 (LH-20).
2. **T-02 confirmed.** No pending FEAT-003 (T-27) or FEAT-005 edits to `Home.jsx`, `HomepagePreview.jsx`/`.css`, `homepagePreviewContent.js` or `test/verify_homepage_preview.cjs`.
3. **QA's TC-XX are in task.md (T-06)**, with text oracles updated to the Gate B copy.
4. **The designer's `design.md` supplies:**
   - per-section layout at the five widths
   - section ids (or accepts LH-4)
   - colours and spacing
   - final SVG artwork for each illustration id kept, with alt text and captions
   - rise distance (≤ 24 px), duration (≤ 220 ms) and easing
   - hover and focus treatments
   - forced-colours handling for illustrations
5. **No other session is building in this checkout.**

## Ordered steps

| # | Step | Files | Done when |
| --- | --- | --- | --- |
| 0 | **Baselines (LH-12).** Build both modes and copy them to `%TEMP%\saurik-f006-before-{off,on}`. Hash both with `docs/qa/feat-003-a1-baseline/hash-main.cjs` into `docs/qa/feat-006-baseline/`. Record gzip/Brotli sizes and bundle names. Run `npm.cmd test` in both modes. Compare `/` with FEAT-005 `after-r2`. Hand the flag-on copy to QA for the AC-28 LCP baseline. | `docs/qa/feat-006-baseline/*.json` only | Values recorded in T-11 |
| **Commit A — facts and copy** |||
| 1 | **Fact exports.** Append `COMPANY_LOCATION` and `SOFTWARE_DELIVERY` after `ON_SITE_SUPPORT`, exactly as in LH-5. Do not touch the existing exports. | `src/data/companyData.js` | `node -e "import('./src/data/companyData.js')"` prints both |
| 2 | **Lower copy module.** Create the exports listed in LH-5, using the derivation rules, the Gate B–confirmed strings, D-42 for the S-4 steps and the contact-topic constants. The module throws at import if a referenced category id is missing. The image register starts empty: entries are added in step 9. | `src/data/homepageLowerContent.js` | Importable by `node`; no `window` or `document` access |
| 3 | **Data tests.** Add LH-11 items 1–5. Extend the O-3 guard: add the new file to the allowed set, and add `COMPANY_LOCATION` and `SOFTWARE_DELIVERY` to the guarded names. | `test/verify_homepage_preview.cjs` | `npm.cmd test` passes in both modes; the `/` `<main>` hash is unchanged |
| **Commit B — lower page in the preview** |||
| 4 | **Lower component.** `HomepageLower` renders the six sections according to LH-4, entirely from step 2. Rules: React Router `Link`; Lucide icons are `aria-hidden`; no `tabIndex`; no text literals; `data-rise` on each section's content element; D-39 `aria-label`s. Add `data-nudge-avoid` on the S-6 action if G-4 is accepted. Leave a figure slot for illustrations; it renders nothing while the register is empty. | `src/components/HomepageLower.jsx` | Renders on the server with no warnings |
| 5 | **Mount it and remove HA-02/HA-03.** Render `<HomepageLower />` after `section.story` in `HomepagePreview`. Delete `PreviewServiceImage` and its config imports. Remove `HOMEPAGE_PREVIEW_MEDIA`, `SERVICE_IMAGE_WIDTHS` and `SERVICE_IMAGES` from the config. Remove the media `mkdirSync` and WebP copy loop from the flag-on block of `prerender.js`. | `src/components/HomepagePreview.jsx`, `src/config/homepagePreview.js`, `scripts/prerender.js` | Flag-on build emits no `homepage-preview-media` |
| 6 | **Stop sharing the old sections with the preview.** In `Home.jsx`, move the `</>}` that closes the `!showPreview` fragment from after `#wedge-track` to after the closing enquiry section. Replace `orderedServicePaths` with `servicePaths`. Delete the `showPreview && <PreviewServiceImage …/>` line and the `PreviewServiceImage` import. Change nothing else in the `/` branch. | `src/pages/Home.jsx` | Flag-off `/` `<main>` hash equals the baseline (check it now, before continuing) |
| 7 | **Lower CSS.** Add the delimited FEAT-006 block after `/* end FEAT-005 living background */` and before `/* DEF-08` (LH-6). Rules: no `figcaption` selector text, `infinite`, `@keyframes`, filters, `will-change`, `content-visibility`, or `[data-rise]` rule. Hover and focus transitions go inside the block's own no-preference media query. Links are ≥ 44 px tall. Include forced-colours and print rules. | `src/components/HomepagePreview.css` | The existing CSS assertions still pass |
| 8 | **Structure tests.** Apply the LH-11 rescoping: HA-02/HA-03, media directory, the `#service-paths` order check, and the `opening` slice ending at `data-homepage-lower`. Add LH-11 items 8, 9 and 10–14 and 16. | `test/verify_homepage_preview.cjs` | `npm.cmd test` passes in both modes |
| **Commit C — illustrations (can ship later; sections are complete without it)** |||
| 9 | **Illustrations and register.** Add the designer's inline SVG components to LH-8 rules: no text, ids, `defs` or hrefs; `viewBox`, `width` and `height` set; `aria-hidden` or `role="img"` from the register. Add one register entry per kept id, type B. Wire the figure slot, including the IL-05 `figcaption class="lower-caption"`. | `src/components/HomepageLowerIllustrations.jsx`, `src/data/homepageLowerContent.js`, `src/components/HomepageLower.jsx`, `src/components/HomepagePreview.css` | Each SVG ≤ 30 KB serialized; total ≤ 60 KB |
| 10 | **Image tests.** Add LH-11 items 6 and 15. | `test/verify_homepage_preview.cjs` | `npm.cmd test` passes in both modes |
| **Commit D — scroll-in rise** |||
| 11 | **Policy module.** Constants with the designer's values within the caps, `canRise(win)` and `riseKeyframes(d)` (LH-7). Side-effect-free. | `src/hooks/sectionRisePolicy.js` | Importable by `node` |
| 12 | **Hook and wiring.** Implement `useSectionRise(rootRef)` following LH-7 steps 1–6: first-callback-at-load exclusion, `unobserve` before animating, live reduced-motion re-check, no `fill`, disconnect and cancel on unmount. Call it from `HomepageLower` with a ref on the `.lower` wrapper. | `src/hooks/useSectionRise.js`, `src/components/HomepageLower.jsx` | No hydration warning; static HTML unchanged by this commit apart from the bundle |
| 13 | **Motion tests.** Add LH-11 item 7. | `test/verify_homepage_preview.cjs` | `npm.cmd test` passes in both modes |
| **Verification and documents** |||
| 14 | **Build and verify.** Run `npm.cmd run build` and `npm.cmd test` in both modes; each must exit with 0. The flag-off build pre-renders 17 routes with no preview output; the flag-on build adds `/homepage-preview`. Copy to `…-after-{off,on}`, hash, and diff against step 0 (the LH-12 required and acceptable rules). Record the size deltas (LH-13). Smoke-check in a browser: no hydration warning; sections rise once when scrolled into view; nothing moves under reduced motion or with JS off; links open the right anchors and topics. Record any check that was not run as "not run". Leave `dist/` in flag-off mode and copy the flag-on build to `%TEMP%\saurik-f006-build` for stages 5 and 6. | none | Evidence in T-23 |
| 15 | **Living docs.** Update `architecture.md` (preview paragraph: lower sections, new modules, the two new fact exports, HA-02/HA-03 removed, the media pipeline retired), `change_log.md` and `testing.md`. Record verified results only. | as named | T-24 checked |

## Build tasks (for the coordinator to merge into task.md)

| Task | Owner | Steps | Files touched | Covers |
| --- | --- | --- | --- | --- |
| T-11 | Developer | 0 | `docs/qa/feat-006-baseline/` (new JSON only) | AC-27 (baseline), AC-28 (baseline hand-off), AC-29 (pre-change test run) |
| T-12 | Developer | 1 | `src/data/companyData.js` | FR-12; AC-14 item 3, AC-17 items 3 and 4 |
| T-13 | Developer | 2 | `src/data/homepageLowerContent.js` | FR-03 to FR-13 (copy); AC-03 to AC-06, AC-10, AC-12 to AC-16, AC-18 (data side) |
| T-14 | Developer | 3 | `test/verify_homepage_preview.cjs` | FR-20; AC-10, AC-15, AC-16, AC-17, AC-18 |
| T-15 | Developer | 4 | `src/components/HomepageLower.jsx` | FR-01 to FR-11, FR-14, FR-15, FR-17; AC-01 to AC-14, AC-19, AC-21 item 6, AC-22 (G-4) |
| T-16 | Developer | 5 | `src/components/HomepagePreview.jsx`, `src/config/homepagePreview.js`, `scripts/prerender.js` | FR-19 (HA-02 and HA-03 removed); AC-25 item 7, AC-27 item 2 |
| T-17 | Developer | 6 | `src/pages/Home.jsx` | FR-15, FR-18; AC-19, AC-27 item 1 |
| T-18 | Developer | 7 | `src/components/HomepagePreview.css` | NFR-01, NFR-02; AC-04 item 3, AC-20, AC-21 |
| T-19 | Developer | 8 | `test/verify_homepage_preview.cjs` | FR-20; AC-01 to AC-07, AC-11 to AC-15, AC-19, AC-23 item 4, AC-25 item 7, AC-27 items 2–3, AC-29 |
| T-20 | Developer | 9 | `src/components/HomepageLowerIllustrations.jsx`, `src/data/homepageLowerContent.js`, `src/components/HomepageLower.jsx`, `src/components/HomepagePreview.css` | FR-19, NFR-08; AC-13 item 5, AC-25, AC-26 |
| T-21 | Developer | 10 | `test/verify_homepage_preview.cjs` | FR-20; AC-25 items 1–4 and 6, AC-26 item 3 |
| T-22 | Developer | 11–13 | `src/hooks/sectionRisePolicy.js`, `src/hooks/useSectionRise.js`, `src/components/HomepageLower.jsx`, `test/verify_homepage_preview.cjs` | FR-16, NFR-09; AC-23, AC-24 |
| T-23 | Developer | 14 | none (temp copies, evidence in task.md) | NFR-03, NFR-06; AC-27, AC-28 items 4–5, AC-29 (automated part) |
| T-24 | Developer | 15 | `architecture.md`, `change_log.md`, `testing.md` | Documentation |

**Commits:** A = T-12 to T-14; B = T-15 to T-19; C = T-20 and T-21; D = T-22; documentation = T-24. T-11 and T-23 are evidence only. Each commit must leave `npm.cmd test` and `npm.cmd run build` passing in both modes, so any one can be reverted alone. A can only be reverted together with or after B.

## Validation map

| Check | Where | Pass |
| --- | --- | --- |
| `/` and default routes unchanged | LH-12 hash diff, both modes | Every `<main>` SHA-256 except the two preview HTML files equals the baseline |
| Flag-off containment | `npm.cmd test` (flag off) | No lower markers, media directory or lower copy in `dist/` |
| Data, copy, claims, topics, register, motion policy, CSS contract | `npm.cmd test`, both modes | All LH-11 items pass |
| Static preview structure and links | `npm.cmd test` (flag on) | LH-11 items 10–16 pass |
| Visual, interaction, motion, LCP and CLS | Designer stage 5 and QA stage 6 on `%TEMP%\saurik-f006-build` | Per QA's TC-XX |

## Rollback

See LH-16. The fastest withdrawal is to unset `HOMEPAGE_PREVIEW` and rebuild. Per-commit reverts are independent, except that A must be reverted with or after B. After any revert, rebuild both modes and compare against the step 0 hashes.

---

# Amendment V1 — S-6 background video: implementation plan (Approved at Gate B, 2026-11-27)

- **Status** · **Approved at Gate B (2026-11-27), task.md T-V1-04.** Solution Architect, 2026-11-26 (task.md T-V1-02).
- **Design** · [technical-design.md](technical-design.md) section LH-V1 (references are LH-V1-n). The designer's V1 states in `design.md` supply the overlay, poster fit and seam, control look and placement, and contrast evidence.
- **Checklist** · Build tasks T-V1-10 to T-V1-17 are in [task.md](task.md) under "Amendment V1". QA's TC-V1-XX (T-V1-03) are the acceptance oracle.
- **Scope** · S-6 on flag-on `/homepage-preview` only. Every other route's `<main>` and the flag-off `dist/` are unchanged (FR-V1-12, AC-V1-19).
- **Plan-change (Gate B, DQ-V1-1..3), 2026-11-27, Solution Architect.** Steps V8, V9, V11 and V12 and precondition 4 are amended for the designer's approved DQ-V1-1 A (after the first `playing`, a paused video stays visible on its current frame; `data-state="started"` replaces `data-state="playing"`; no `pause` listener), DQ-V1-2 A (overlay values from design.md V1-3: 0.84/0.76 at ≥1024, flat 0.84 at ≤1023) and DQ-V1-3 A (poster under the overlay below 768 px). See technical-design.md LH-V1 "Plan-change". Order, commits, files and rollback are unchanged.

## Preconditions

1. **Gate B approved for V1.** This covers LH-V1, the designer's V1 states and the answers to GV-1 to GV-7.
2. **T-V1-03 done.** QA's TC-V1-XX are in task.md, written from the amendment only.
3. **GV-7.** Base FEAT-006 T-08 and T-09 have reported, or the owner chose to build in parallel.
4. **The designer's V1 states provide (met: design.md "Amendment V1 design", approved at Gate B 2026-11-27):**
   - overlay gradient values (V1-3; DQ-V1-2 A)
   - `object-position: 100% 50%` and the seam treatment (V1-5, V1-6)
   - control placement at 768, 1024 and 1440 px, and its colours, focus ring and pressed state (V1-8)
   - the poster shows below 768 px (DQ-V1-3 A; LH-V1-12 item 5)
   - a paused video stays on its current frame (DQ-V1-1 A; LH-V1-4 rule 6)
5. **The four web files match the LH-V1-9 SHA-256 values** (no re-encode since the architect's probe), and the source has the visible watermark cropped out (VQ-7). If a file changed, stop and ask for a watermark re-check.
6. **No other session is building in this checkout.**

## Ordered steps

| # | Step | Files | Done when |
| --- | --- | --- | --- |
| V0 | **Baselines.** Build flag off and flag on from the current source and copy each build to `%TEMP%\saurik-f006v1-before-{off,on}`. Hash both with `docs/qa/feat-003-a1-baseline/hash-main.cjs` into `docs/qa/feat-006-v1-baseline/`. Compare with `docs/qa/feat-006-baseline/after-flag-{off,on}.json` and explain any difference. Record gzip −9 sizes of `preview.css`, the JS bundles and the preview HTML. Run `npm.cmd test` in both modes. Hand the flag-on copy to QA for the AC-V1-21 LCP base. | `docs/qa/feat-006-v1-baseline/*.json` only | Values recorded in T-V1-10 |
| **Commit V1-A: gated media emission** |||
| V1 | **Config constant.** Append `HOMEPAGE_PREVIEW_CLOSING_MEDIA`, a literal object of the four file names plus `width: 1280` and `height: 400` (LH-V1-3). No source path, and no calls. | `src/config/homepagePreview.js` | The module cannot be imported by `node` (it reads the Vite `define` global), so V3 checks its source text for the four names; the flag-off bundle has no `closing-band` |
| V2 | **Copy step.** In the `if (previewEnabled)` block of `prerender.js`, after the font copy, copy the four names from `docs/homepage-lower/assests/web/` into `previewDirectory`. Do not touch the flag-off path or the route list. | `scripts/prerender.js` | Flag-on `dist/homepage-preview/` holds the four files; flag-off `dist/` has none |
| V3 | **Gating tests.** Add LH-V1-9 new checks 1 and 2: flag-off walk; flag-on names, sizes, signatures, faststart, no audio and SHA-256 pins. | `test/verify_homepage_preview.cjs` | `npm.cmd test` passes in both modes |
| V4 | **Commit the web set** (GV-2: the four files only, unless the owner chooses otherwise). | `docs/homepage-lower/assests/web/*` | Files tracked; the source original follows GV-2 |
| **Commit V1-B: data and policy** |||
| V5 | **Copy and register.** Append `HOMEPAGE_LOWER_CLOSING_VIDEO = { pauseLabel: 'Pause background video' }`. Add an `aiGeneratedMedia()` helper and the `VID-01` and `VID-02` entries inside the existing register IIFE, exactly as in LH-V1-7. Do not change `HOMEPAGE_LOWER_CLOSING`. | `src/data/homepageLowerContent.js` | Importable by `node`; no banned terms |
| V6 | **Policy module.** Write `closingVideoPolicy.js` as in LH-V1-5. Top level: constants and function declarations only. | `src/hooks/closingVideoPolicy.js` | Importable by `node`; no `window.`/`document.` |
| V7 | **Data and policy tests.** Apply the LH-V1-9 register and oracle rescoping (ids, `illustrationKeys`, licence rule, `ILLUSTRATION_SECTIONS`, `D.alts`, D-44 oracle, the `VID` id filter). Add new checks 5 and 7. | `test/verify_homepage_preview.cjs` | `npm.cmd test` passes in both modes |
| **Commit V1-C: band media, loader and control** |||
| V8 | **Hook.** Write `useClosingVideo()` following LH-V1-6 steps 1 to 10: stages, two observers, the `visibilitychange` and reduced-motion listeners, play and pause with rejection handling, toggle and storage through `readKey`/`writeKey`/`removeKey`, error handling on the last source and the video, and unmount cleanup. Track `started` (set once on the first `playing`, reset only when the video unmounts); add no `pause` listener (DQ-V1-1 A, LH-V1-6 item 8). | `src/hooks/useClosingVideo.js` | No rAF, timers or scroll listeners; pausing never clears `started` |
| V9 | **Components.** Write `ClosingBackdrop` (poster `picture`, client-only `video` with the muted ref callback, overlay `span`, `data-state="started"` only while `started` is true, per LH-V1-4 rule 6) and `ClosingVideoToggle` (native button, `aria-pressed`, `data-nudge-avoid`, Lucide icon `aria-hidden`, label from data), following LH-V1-4. | `src/components/ClosingBandVideo.jsx` | Server render emits no `<video>` and no button |
| V10 | **Wire into S-6.** Give `LowerSection` optional `backdrop` and `after` props (rendered before and after `.wrap`). In `Closing`, look up the `VID-01`/`VID-02` register entries at render time; when both exist, call the hook and pass the two components. Change nothing else in the S-6 markup. | `src/components/HomepageLower.jsx` | No hydration warning; S-6 copy and link unchanged |
| V11 | **CSS.** Add the delimited V1 block inside the FEAT-006 block, immediately before `/* end FEAT-006 lower sections */`, with the LH-V1-8 rules and the designer's values: the design.md V1-3 overlay block verbatim (0.84/0.76 at ≥1024, flat 0.84 at ≤1023; DQ-V1-2 A), `object-position: 100% 50%`, the video visible on `[data-state="started"]` with no paused-state hide (DQ-V1-1 A), the poster not hidden below 768 px (DQ-V1-3 A), and the V1-8 control placement and states. No banned properties. | `src/components/HomepagePreview.css` | Existing CSS assertions still pass |
| V12 | **Markup and source tests.** Apply the item 15 `<img` and S-5 rescoping and the item 9 bundle markers. Add new checks 3, 4, 6 and 8, including the DQ-V1-1 A items (`started`, no `pause` listener, no `data-state="playing"` selector). | `test/verify_homepage_preview.cjs` | `npm.cmd test` passes in both modes |
| **Verification and documents** |||
| V13 | **Build and verify.** <ol><li>Run `npm.cmd run build` and `npm.cmd test` in both modes; all must exit with 0.</li><li>The flag-off build pre-renders 17 routes and contains no `closing-band` file.</li><li>Copy both builds to `%TEMP%\saurik-f006v1-after-{off,on}`, hash them, and diff against V0. Only `homepage-preview/index.html` and `homepage-preview.html` may differ, and only in flag-on mode.</li><li>Record the gzip deltas (LH-V1-10).</li><li>Smoke-check in a browser at 1440 and 390 px: no hydration warning; the video attaches only near S-6 and plays in view; Pause, reload and the stored state work; it pauses off-screen; 390 px requests no video.</li><li>Record every check that was not run as "not run".</li><li>Leave `dist/` in flag-off mode, and copy the flag-on build to `%TEMP%\saurik-f006v1-build` for stages 5 and 6.</li></ol> | none | Evidence in T-V1-16 |
| V14 | **Living docs.** Update `architecture.md` (preview media copy step, new modules, storage key), `change_log.md` and `testing.md` with verified results only. | as named | T-V1-17 checked |

**Commits.** V1-A = V1 to V4; V1-B = V5 to V7; V1-C = V8 to V12; documents = V14. V0 and V13 are evidence only. Each commit must leave `npm.cmd test` and `npm.cmd run build` passing in both modes. V1-C reverts alone. V1-B reverts only with or after V1-C. V1-A reverts last.

## Validation map (Amendment V1)

| Check | Where | Pass |
| --- | --- | --- |
| Flag-off isolation | `npm.cmd test` flag off (LH-V1-9 new check 1); V13 hash diff | No `closing-band` file or string; every `<main>` equals V0 |
| Shipped media and budget | `npm.cmd test` flag on (new check 2) | Four files, sizes, signatures, no audio, pinned hashes |
| Static markup (no video before JS) | `npm.cmd test` flag on (new check 3, rescoped item 15) | No `<video>`/`autoplay`; one lazy poster `img` in S-6 only |
| Register, copy, policy, hook and CSS contracts | `npm.cmd test`, both modes | LH-V1-9 checks 4 to 8 and the rescoped items |
| Playback, contrast, keyboard, storage, failures, LCP and CLS | Designer stage 5 and QA stage 6 on `%TEMP%\saurik-f006v1-build` | Per TC-V1-XX |

## Rollback (Amendment V1)

See LH-V1-14. To withdraw only the video, remove the `VID-01` and `VID-02` register entries, then remove the config names and the copy lines.
