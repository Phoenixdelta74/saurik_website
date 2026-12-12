# FEAT-009: Task checklist (single checklist)

- **Spec:** [spec.md](spec.md). **Design reference:** [preview.html](preview.html) (Glass, Signals, Sheen, Entrance + idle, Tilt).
- **Path:** shortened standard feature. Gates A and B approved by the owner in chat on 2026-12-12. Nothing in this feature deploys anything.
- **Revision D-5 (owner, 2026-12-12, after the first build):** "the pause button should not be there", then "Settle, alive on hover". The pause control, its storage key and the paused state are removed; idle motion runs only while a mouse is over the hero. Resolutions A-1, A-3, A-4 and A-7 are superseded; A-2 now applies only to the off-screen freeze. QA revises the affected TCs from the updated spec before Stage 6.

## Technical note (architect responsibility, self-authored)

- **Files.**
  - `src/components/hardware/HardwareHeroStage.jsx`: exports two parts. `HardwareHeroBackdrop` (glow plus client-measured signal SVG, first child of the hero section) and `HardwareHeroScene` (server-rendered CSS 3D scene plus the pause control, placed in the hero wrap after the actions). One small hook owns motion state (`data-hw-motion`: `still` | `ready` | `paused`), visibility, the tilt loop and storage.
  - `src/components/hardware/HardwareHeroStage.css`: all stage styles, scoped under `.hw-page`, imported in `src/main.jsx` after `Hardware.css`. `Hardware.css` is not edited (ADR-010 parity file, which also bars `@keyframes` and `infinite`).
  - `src/data/hardwareData.js`: `HARDWARE_PAGE.hero.motion` adds the pause and play labels (copy stays in data).
  - `src/pages/Hardware.jsx`: renders the two parts and passes the H1 a motion hook via the section's data attribute.
- **Layout.** At 1024 px and wider the scene is absolutely positioned in grid column 2, rows 1 to 5 of the existing hero grid, ending above the chips (`.hw-hero .hw-wrap` gets `position: relative` from the new stylesheet). Below 1024 px it is in normal flow between the actions and the chips. The backdrop covers the hero section (`position: relative; isolation: isolate; overflow: clip`).
- **Motion gating.** Every animation is declared only under `@media (prefers-reduced-motion: no-preference)` and only for `[data-hw-motion="ready"]`. The server and no-JS state is `still`. The hydrated effect sets `ready` when the tab is visible, or `paused` when `localStorage["hardware-motion"] === "paused"`. Pausing sets `animation-play-state: paused` on every hero animation. Off-screen (IntersectionObserver) or a hidden tab sets `data-hw-offscreen`, with the same pausing rule.
- **Tilt.** Active only with `(hover: hover) and (pointer: fine)`, motion allowed and not paused. A `requestAnimationFrame` easing loop writes two CSS variables and stops once settled.
- **Storage.** Key `hardware-motion`, value `paused` or removed. All access goes through try/catch; it falls back to in-memory state (ADR-006 Decision 2).
- **ADR-012** (in `docs/decisions.md`) amends ADR-006 Decision 1 for this hero only. It allows continuous idle motion, SVG stroke-offset animation of the signal pulses, and a rAF loop limited to settling the pointer tilt, with the pause control as the WCAG 2.2.2 mechanism.

## Checklist

- [x] **T-01 · Spec.** `spec.md` (FR-01 to FR-08, NFR-01 to NFR-07, AC-01 to AC-16).
- [x] **T-02 · Owner (Gate A and Gate B).** Approved in chat 2026-12-12: the preview direction plus D-2 Entrance + idle, D-3 desktop tilt, D-4 scene below the buttons on phones.
- [x] **T-03 · QA test cases** (before build): TC-XX mapped to AC-XX, written from `spec.md` only. Done 2026-12-12: TC-01 to TC-23 cover AC-01 to AC-16, with a traceability table and 8 spec ambiguities (A-1 to A-8) under "Test cases".
- [x] **T-04 · Build. Done 2026-12-12 (developer responsibility, self-built).**
  - **Files:** `src/components/hardware/HardwareHeroStage.jsx` and `.css` (new), `src/pages/Hardware.jsx`, `src/main.jsx`, `src/data/hardwareData.js` (`hero.motionPauseLabel`), `test/verify_hardware.cjs` (section 7), ADR-012 in `docs/decisions.md`. `Hardware.css` is unchanged.
  - **Deviation from the technical note:** a `pending` server state, hidden before hydration under `@media (scripting: enabled)`, so the scene does not flash and then re-enter. Without scripting the resting frame shows. A remembered pause uses `still`.
  - **Evidence:** `npm.cmd run build` exit 0, 17 routes. `npm.cmd test` exit 0 (14 suites plus `node --test` 4/4). The new checks were mutation-tested: an unscoped `.rogue` animation rule failed the suite, then the file was restored (`cmp` clean). Against the baseline: CSS gzip 27,118 → 29,184 (+2,066 bytes); JS gzip 155,519 → 158,518 (+2,999 bytes). Only `hardware/index.html` `<main>` changed.
  - **Layout fix during the build:** the chips wrap to two rows between 1024 and about 1155 px, so the stage ends 150 px above the hero bottom in that range.
- [x] **T-05 · Design check (self-review, not an independent designer). Done 2026-12-12.** Built `/hardware` (headless Edge, `vite preview`) at 360, 390, 768, 1024 and 1440 matches `preview.html` (Glass, Signals, Sheen): there is no overflow, and the stage overlaps no text box. Stage bottom is above the jump label (1024: 475 < 503; 1440: 545 < 570). There are 5 lines at 1024 px and wider, and 4 below. The pause toggle is in the stage corner with a 44 px target. Note: the existing floating chat and WhatsApp launchers overlap hero content at the viewport bottom on small screens (Lesson 005, unchanged by this feature).
- [x] **T-04a · Build revision for D-5. Done 2026-12-12.** Removed the toggle, `localStorage` and paused state; added `data-hw-active` (mouse `pointerenter`/`pointerleave` on the hero) and `data-hw-entered` (set 4.6 s after the entrance starts, so the pulses fade out when idle). Idle animations are attached from the start with `animation-play-state: paused` and keyframes that begin at the resting pose, so starting or leaving never jumps. One pulse per line now runs as part of the entrance (`hw3d-pulse-once`). Tests: `verify_hardware.cjs` section 7 now asserts that every infinite animation starts paused, that idle runs only under `[data-hw-active]`, that the seven entrance animations end within 5 s (mutation: a 3 s sheen delay fails at 5.60 s), and that there is no button or storage. A headless Edge behaviour check on the built page: at 6 s with no mouse, 0 running hero animations, and no button; with the mouse over the hero, idle, camera, scan, LEDs and pulses run and the tilt moves; after leaving, 0 running; under reduced motion, 0 animations even on hover.
- [x] **T-06 · QA verification** against the built application: pass or fail per TC, DEF-XX, release recommendation. Done 2026-12-12 by the independent QA reviewer. All 24 TCs were run (TC-01 to TC-23 plus TC-08b): 20 passed, 4 failed (Low or Trivial), 0 blocked, 0 untested. See "Stage 6 QA verification (built)" below.
- [ ] **T-07 · Owner (Gate C).** Release decision. Deployment remains the owner's.

## Test cases (QA, T-03)

Written by the QA reviewer from `spec.md` only (plus a look at `preview.html` for the approved visual), on 2026-12-12, before the build. These are not results.

**Revision R1 for D-5 (QA, 2026-12-12, before Stage 6, from the rewritten `spec.md` only).** The pause control and storage are gone; idle motion is now visitor-initiated (mouse over the hero). Revised cases are marked **(R1)**. Replaced cases keep their ID with the old text struck through in one line and the new case below it. Changed: the common harness locators, TC-05, TC-06, TC-08 (replaced), TC-09 (replaced), TC-10 (replaced), TC-11 (replaced), TC-12, TC-14, TC-15, TC-16, TC-17, TC-18, TC-19, TC-20, TC-23. Unchanged: TC-01 to TC-04, TC-07, TC-13, TC-21, TC-22. "Mouse over the hero" in R1 means a CDP `Input.dispatchMouseEvent` `mouseMoved` to a point inside the hero that is not on the text group (the scene centre at ≥1024 px; a point in the hero's right padding below 1024 px), with `(hover: hover) and (pointer: fine)` asserted true. "Leave" means a `mouseMoved` to a point outside the hero (below it, inside the page). Stage 6 runs every TC against the **built** site (`npm.cmd run build`, then `npm.cmd run preview`, route `/hardware/`). A check against a mockup, `preview.html` or the source code does not count as a pass.

### Common harness and preconditions

- **Browser.** Headless Edge or Chrome over CDP. Use a fresh `--user-data-dir` for each scenario and a free port, and assert which browser answered (Lessons 007 and 009). At the start of every scenario, reset emulated media, touch emulation, blocked URLs and init scripts. Navigate to `about:blank` before clearing storage (Lesson 006). Close the browser by killing its profile processes and confirm none are left (Lesson 009).
- **Default state ("motion allowed").** `prefers-reduced-motion: no-preference` emulated explicitly, `forced-colors: none`, screen media, JS on, empty `localStorage`, mouse pointer. The scenario records `matchMedia('(hover: hover) and (pointer: fine)').matches`.
- **Instrumentation.** An init script (removed when the scenario ends) does three things: logs every `animationstart`, `animationend` and `animationiteration` event in the capture phase with target and `performance.now()`; wraps `requestAnimationFrame` to count calls; and wraps `HTMLCanvasElement.prototype.getContext` to count calls. Also enable the CDP `Animation` domain (`Animation.animationStarted`), so short animations are logged at the source rather than sampled (Lesson 10). Scroll with `behavior: 'instant'`.
- **Element locators** (defined by role and position, not by implementation):
  - **Hero:** the `<section>` that contains `main h1`.
  - **Text group:** the eyebrow, H1, lead paragraph, the two hero actions, and the "On this page" chips.
  - **Decoration:** every `aria-hidden="true"` subtree in the hero.
  - **Scene:** the decoration subtree that holds the rack, monitor and camera.
  - ~~**Pause control**~~ (R1: removed by D-5). **Hero focusables (R1):** every element in the hero matching `a,button,input,select,textarea,[tabindex],[contenteditable],iframe,video,audio,summary`; compared with the baseline set.
  - **Hero motion:** `document.getAnimations()` filtered to targets inside the hero.
  - **Storage probe (R1):** an init script wrapping `Storage.prototype.getItem/setItem/removeItem/clear/key`, the `window.localStorage` and `window.sessionStorage` getters and the `document.cookie` getter and setter, counting calls whose stack does not come from the harness.
- **"Nothing moves".** All three must hold:
  1. No hero animation is in `playState === 'running'`.
  2. No `animationstart` events occur in the window.
  3. Three hero screenshots taken 1 s apart (CDP `Page.captureScreenshot` with the hero clip) are byte-identical.
- **Baseline.** Comparisons use a production build of the pre-change commit `86fdce5`, built in a separate worktree. Record:
  - the `<main>` SHA-256 for all 17 routes (UTF-8, from the first `<main` to the last `</main>`; Lesson 005);
  - the `/hardware/` static heading outline, the hero accessibility (AX) subtree and the tab order;
  - the total gzip size of `dist/assets/*.css`;
  - the `/hardware` image and video requests, and the H1 computed colour.

  Store the script and its JSON in `docs/qa/feat-009-stage6/`.
- **Widths.** 360×640, 390×844, 768×1024, 1024×768 and 1440×900, plus a boundary check at 1023 and 1024 where stated.

### Test cases

**TC-01 · Desktop placement and no overlap** (AC-01, NFR-01)
- *Pre:* 1024 and 1440; default state. Wait 6 s after `load`.
- *Steps:*
  1. Read the bounding boxes of the scene, the H1, the lead paragraph, the actions and the chips.
  2. Read `document.documentElement.scrollWidth` and `innerWidth`.
  3. At the centre of each action and chip, call `document.elementFromPoint`. Do the same at five points on the H1.
- *Expected:*
  - The scene's left edge is at or right of the text column's right edge.
  - The scene's bottom is at or above the chips' top.
  - The scene does not intersect any text-group box.
  - `scrollWidth <= innerWidth`.
  - Each `elementFromPoint` result is the control or text itself (or one of its descendants), never a decoration node.

**TC-02 · Phone and tablet placement** (AC-01, D-4)
- *Pre:* 360, 390, 768 and 1023; default state. Wait 6 s.
- *Steps:* repeat the TC-01 measurements.
- *Expected:*
  - The scene is in the flow below the actions: the scene's top is at or below the bottom of the last action.
  - The scene's bottom is at or above the chips' top.
  - The scene's width fits inside the hero padding.
  - There is no horizontal overflow and no text intersection.
  - The `elementFromPoint` checks pass as in TC-01.
  - At 1024 the TC-01 layout applies, so the switch happens exactly at 1024.

**TC-03 · No layout shift of hero text when the scene appears** (AC-01, NFR-04)
- *Pre:* 390 and 1440. Two runs: JS disabled, and default state.
- *Steps:*
  1. Record the text-group boxes in the JS-off run.
  2. In the JS-on run, record the same boxes at DOMContentLoaded, at `load` and at 6 s, with a `PerformanceObserver` running for `layout-shift`.
- *Expected:*
  - The text-group boxes are identical (±1 px) across all samples and both runs.
  - No `layout-shift` entry has a source inside the hero.

**TC-04 · Signal-line geometry, count, bundle end and pulse placement** (AC-02) **(R2, re-derived from the reworded AC-02 after DEF-01 was accepted)**
- ~~R1 expectations: 45° bends at every width; ends within 12 px of each other at the monitor base.~~
- *Pre:* default state, JS on. Run at all five widths (plus 1023), after 6 s, pointer parked outside the hero.
- *Steps:*
  1. In the line SVG, collect the visible base trace paths (distinct geometries; exclude pulse overlays).
  2. Parse each path's vertices and map them to viewport coordinates with `getScreenCTM()`. Compute every segment's angle.
  3. Find the end node (the junction circle where the traces end) and the monitor's projected box (union of its faces).
  4. Pulse placement: at 1024 and 1440, hover the scene and take 10 frames 0.5 s apart with the text group hidden. Compare each with a frame where the pulse layer is hidden. Measure the largest pixel difference inside the text column (from the hero left edge to the text column's right edge, over the hero height). At 390, do the same during the entrance (0.8 to 4.5 s, every 0.3 s) inside the text-group boxes.
- *Expected:*
  - 5 lines at 1024 and 1440, and 4 at 360, 390, 768 and 1023.
  - Every start point is within 8 px of the hero's left edge.
  - Every segment is a straight line. At 1024 px and wider, every angle is 0° or 45° (±3°); below 1024, angles are recorded only.
  - All end points are within 30 px of each other, and the end node is within 45 px of the monitor's projected box.
  - Pulses are not visible over the text column: the largest per-channel difference against the no-pulse frame is ≤ 2 in every frame.

**TC-05 · Lines fade from left to scene** (AC-02) **(R1)**
- *Pre:* 1440 and 390; default state. Wait 6 s after `load` with no pointer over the hero, so the frame is at rest (no pause control exists any more).
- *Steps:*
  1. Take a screenshot with the text group hidden by an injected `visibility:hidden` style used only during the measurement.
  2. Sample each line's pixel at 10 % and at 90 % of its length, avoiding pulse positions.
  3. Compute the contrast of each sample against the adjacent background.
- *Expected:* for every line, the contrast at 10 % is lower than the contrast at 90 %.

**TC-06 · Entrance plays once and settles within 5 s** (AC-03, AC-05) **(R1)**
- *Pre:* 1440 and 390; default state; tab visible; no pointer over the hero at any time.
- *Steps:*
  1. Load the page. Log all hero animations through the CDP Animation domain and the `animationstart`/`animationend` events.
  2. For each finite animation (`iterations !== Infinity`), compute `startTime + delay + activeDuration` on the document timeline (which starts at navigation start), and the time from the first entrance `animationstart` (the entrance start).
  3. At 5.0 s after the entrance start, and at 6 s after `load`, list the hero animations and their `playState`.
  4. Scroll the hero out of view and back. Then switch the tab hidden and visible (simulated as in TC-17).
- *Expected:*
  - Entrance animations exist for each of the following: the scene fade/swing, the staggered rise of the three objects, the line draw, one pulse per line, and the H1 sheen.
  - Every finite (automatically started) animation ends within 5000 ms of the entrance start. The navigation-relative end time is recorded for information.
  - At 5.0 s after the entrance start, and at 6 s, no hero animation is `running`: each is `finished`, or infinite and not running (idle waits for a pointer).
  - No finite (entrance) `animationstart` occurs after step 4. The entrance does not replay.

**TC-07 · Headline sheen runs once and ends in the normal colour** (AC-03)
- *Pre:* 1440 and 360; default state.
- *Steps:*
  1. Log the animations on the H1 and its descendants.
  2. At 6 s, read the H1's computed `color`, `-webkit-text-fill-color`, `background-image` and `background-clip`.
  3. Screenshot the H1 box and compare it with a screenshot of the H1 from the JS-off run.
- *Expected:*
  - Exactly one sheen animation, with 1 iteration, `finished` by 5 s.
  - At 6 s, the H1 colour equals the baseline H1 colour.
  - The text fill is not `transparent`, or, if gradient-clipped text is used, every gradient stop equals the baseline colour.
  - The two screenshots are pixel-identical (allow ±2 per channel for anti-aliasing).

**TC-08 · Idle runs only while a mouse is over the hero** (AC-04, FR-04) **(R1, replaces "Idle motion continues after the entrance")**
- ~~Old: idle runs continuously from 6 s to 9 s without a pointer.~~
- *Pre:* 1440 and 1024 (fine pointer with hover asserted). Default state. Wait 6 s after `load` with the pointer outside the hero.
- *Steps:*
  1. With no pointer over the hero, run the "nothing moves" check for 3 s (hero clip screenshots, `playState`, events).
  2. Move the mouse over the hero (scene centre). At +0.5 s and +3.5 s read the computed `transform` of the scene's rotating root, the camera head and its light pool, the scan line `transform`/`opacity`, the rack-light `opacity`, and each pulse's `stroke-dashoffset`/`opacity`.
  3. List the infinite hero animations, their `playState`, durations and delays, and each `KeyframeEffect.getKeyframes()` property set.
- *Expected:*
  - Step 1: nothing moves.
  - Step 2: the scene turn, camera pan (pool moves with it), scan line, rack-light pulse and pulse offsets each change between the two samples; the infinite animations are `running`.
  - The pulse animations do not all share one duration and delay ("varied speeds").
  - Continuous (infinite) animations animate only `transform`, `opacity` and `stroke-dashoffset` (NFR-04).

**TC-08b · No idle without hover (touch-like device)** (AC-04, FR-04) **(R1, new)**
- *Pre:* 390 and 1440 with touch emulation on and `hover: none`, `pointer: coarse` emulated. Default otherwise.
- *Steps:* load; at 6 s run the "nothing moves" check for 3 s; dispatch a tap (touchStart/touchEnd) on the scene and run the check again for 3 s.
- *Expected:* the entrance plays (as TC-06); after it, nothing moves, including after the tap.

**TC-09 · No pause control or other new focusable element in the hero** (AC-05, AC-12, FR-05) **(R1, replaces "Pause control is visible, named…")**
- ~~Old: pause control visible, named, keyboard reachable, 44 px, focus ring.~~
- *Pre:* 1440 and 390; default state; and the JS-off run of TC-16. Also the baseline build at the same widths.
- *Steps:*
  1. List the hero focusables (common locator) and every `button` and `[role=button]` in the hero, after hydration at 6 s.
  2. Read `Accessibility.getFullAXTree` and list nodes with role `button` inside the hero.
  3. Search the built `dist/hardware/index.html` hero section for `button` and for names matching `/pause|play|motion|animation/i`.
- *Expected:*
  - The hero focusables and buttons equal the baseline set exactly (same count, tags, text and `href`s); no element with a pause/play/animation name exists.
  - No new AX `button` node in the hero.

**TC-10 · Leaving the hero freezes idle within about 1 s, without a jump** (AC-04, FR-04) **(R1, replaces "Pause stops all hero motion; Play resumes")**
- ~~Old: pause/play via the control with Enter and Space, including during the entrance.~~
- *Pre:* 1440 and 1024; default state; fine pointer with hover asserted. Wait 6 s, then move the mouse over the hero for 4 s so idle is running. Variant (b): the mouse enters the hero at about 1.5 s, during the entrance, and leaves at about 3 s.
- *Steps:*
  1. Move the mouse out of the hero. Sample every 100 ms for 2 s: hero animations' `playState`, the scene-root and camera computed `transform`, and the pulse `opacity`. Take hero screenshots at +1.2, +2.2 and +3.2 s.
  2. Compare the scene-root transform immediately before the leave with the first sample after it (jump check).
  3. Re-enter, wait 3 s, leave again (repeatability), and re-enter from rest (start-jump check: the transform at +100 ms differs from the rest pose by no more than the turn rate allows, i.e. < 1° in any axis).
- *Expected:*
  - Within ≤ 1.2 s of leaving, no hero animation is `running` and the "nothing moves" check holds from +1.2 s on (pulses may finish a fade-out inside that window).
  - The scene-root rotation does not change by more than 1° between the last sample before the leave and the first after it (no visible jump); after freezing, it stays at the frozen pose, not snapping back to rest.
  - Re-entry resumes idle; re-entry from rest starts without a jump.
  - Variant (b): no error; after the entrance ends and the pointer is gone, nothing moves; every finite animation still ends within 5 s of the entrance start.

**TC-11 · The feature stores nothing in the browser** (AC-06, FR-05) **(R1, replaces "Remembered pause across reload")**
- ~~Old: a remembered pause in `localStorage` survives reload.~~
- *Pre:* 1440; default state with the storage probe; new build and baseline build, identical scenario.
- *Steps:*
  1. Load `/hardware/`, wait 6 s, hover the hero for 3 s, leave, move the pointer across the scene (tilt), scroll the hero out and back, then reload once.
  2. Count storage and cookie calls (probe) and list the `localStorage`, `sessionStorage` keys and `document.cookie` (CDP `Network.getCookies`) at the end.
- *Expected:*
  - Storage/cookie call counts and the final key and cookie sets are identical between new and baseline builds (anything present is pre-existing site behaviour, not the feature). No key matching `/hardware|motion|hero/i`.

**TC-12 · Storage unavailable does not affect the hero** (AC-06) **(R1)**
- *Pre:* 1440; default state. Variant (a): an init script makes `Storage.prototype.getItem`, `setItem` and `removeItem` throw a `SecurityError` `DOMException`. Variant (b): an init script redefines `window.localStorage` with a getter that throws.
- *Steps:*
  1. Load the page and listen for `Runtime.exceptionThrown` and console errors.
  2. Check the entrance (TC-06 criteria), then hover the hero for 3 s and leave.
  3. Reload the page.
- *Expected:*
  - In both variants, the page renders and has no uncaught exception. Console errors are no higher than the baseline count under the same variant.
  - The entrance plays and settles; idle runs on hover and freezes on leave, as with storage available.
  - After reload, the same behaviour without error.

**TC-13 · Pointer tilt within the limits, returning to rest** (AC-07)
- *Pre:* 1440 and 1024; default state, with `(hover: hover) and (pointer: fine)` true (asserted). Wait 6 s.
- *Steps:*
  1. With the pointer outside the hero, record the scene's tilt transform. Decompose the rotateX and rotateY of the tilted element, measured separately from the idle turn (see A-5).
  2. Use `Input.dispatchMouseEvent` to move the pointer to the scene's left-top corner, then right-bottom, then to the hero's far left and right edges. Wait 1.5 s after each move and read the angles.
  3. Move the pointer outside the hero, wait 2 s, and read the angles.
  4. After settling, count `requestAnimationFrame` calls for 1 s.
- *Expected:*
  - The scene leans toward the pointer, by at least 1° in the pointer's direction.
  - |rotateY| ≤ 7.5° and |rotateX| ≤ 4.5° at every position, including the extremes.
  - Between the samples, the angle changes smoothly (eased, not a jump).
  - The scene returns to rest within ±0.5°.
  - Once settled, the tilt adds no `requestAnimationFrame` calls (the loop stops).

**TC-14 · No tilt on touch or under reduced motion** (AC-07) **(R1)**
- *Pre:* 1440. Variant (a): `Emulation.setTouchEmulationEnabled` on, plus the emulated media features `pointer: coarse` and `hover: none`. ~~Variant (b): paused through the control~~ (R1: removed, no control). Variant (c): `prefers-reduced-motion: reduce`.
- *Steps:*
  1. Record the tilt angles.
  2. Dispatch mouse moves across the scene in (c). In (a), dispatch touch start, move and end across the scene.
  3. Wait 1.5 s and record the angles again.
- *Expected:* in every variant, the tilt angles are unchanged (±0.1°) and the tilt adds no `requestAnimationFrame` calls.

**TC-15 · Reduced motion: resting frame, nothing animates, even on hover** (AC-08) **(R1)**
- *Pre:* all five widths; `prefers-reduced-motion: reduce` set before navigation. ~~Variant (b): reduce plus a remembered pause~~ → Variant (b) (R1): reduce, with the mouse over the hero for 3 s (1024 and 1440). Variant (c): load with motion allowed, hover the hero from 6 s so idle runs, then switch the emulated media to reduce at 8 s while still hovering (A-6).
- *Steps:*
  1. Load the page. At 1 s and 6 s, run the "nothing moves" check and collect the Animation domain events.
  2. Screenshot the scene as the reference resting frame.
  3. In (b), hover and re-run the "nothing moves" check; record tilt angles.
- *Expected:*
  - Zero hero animations start, and nothing moves, including while hovering.
  - The scene is visible (non-zero box) at its resting angle (compare with the JS-off frame of TC-16).
  - In variant (c), within 1 s of the switch no hero animation is running and nothing moves.

**TC-16 · JavaScript disabled** (AC-09, zero-JS crawlability)
- *Pre:* 360 and 1440; `Emulation.setScriptExecutionDisabled(true)`. Also fetch `/hardware/` with `curl`.
- *Steps:*
  1. Compare the hero text, the action labels and `href`s, and the chips' text and `href`s against the baseline static HTML.
  2. Screenshot the scene three times, 1 s apart, with the Animation domain on.
  3. (R1) List the hero focusables and press Tab through the hero.
- *Expected:*
  - Text, labels and links are identical to the baseline.
  - The scene markup is present in the `curl` HTML and renders at its resting angle (visible, non-zero box).
  - No animation events occur, and the screenshots are identical.
  - (R1) The hero focusables and tab stops equal the baseline JS-off set; no button is added.
  - The signal lines may be absent.

**TC-17 · Off-screen and hidden tab pause idle motion** (AC-10) **(R1)**
- *Pre:* 1440 and 1024 (fine pointer with hover); default state; after 6 s, with the mouse over the hero so idle is running.
- *Steps:*
  1. Scroll instantly until the hero's bottom is above the viewport top; then move the mouse 1 px (so boundary events fire). Wait 0.5 s. List the hero animations' `playState` and sample the scene transform at two times 1 s apart.
  2. Scroll back and move the mouse over the hero again. Repeat the readings.
  3. Hidden tab while the mouse stays over the hero (do not use `Page.setWebLifecycleState`, which freezes the whole page): override `document.visibilityState` and `document.hidden` to report hidden and dispatch `visibilitychange`. Repeat the readings, then restore visible. Label this result *simulated*. Supporting evidence where feasible: a headed check that minimises the window.
- *Expected:*
  - While off-screen or hidden, no hero animation is `running` and the transform is unchanged.
  - On return with the mouse over the hero, the idle animations are `running` and the transform changes.
  - The entrance does not replay (see TC-06).

**TC-18 · Hero text contrast at rest and at the sheen midpoint** (AC-11, NFR-01)
- *Pre:* 1440 and 360; default state.
- *Steps:*
  1. **At rest** (R1: after the entrance, no pointer over the hero): take one screenshot. Then inject `color: transparent` on the text group only and take a background screenshot.
  2. For each text element, compute the contrast between its computed text colour and the worst background pixel inside its box.
  3. Also sample the background at 4 idle moments while it is playing (R1: mouse over the scene, 1440 only; 360 has no hover idle), to catch pulses passing behind the text.
  4. **Sheen midpoint:** seek the sheen animation to 50 % of its active duration (`currentTime`), then pause it. Screenshot the H1 and, from the glyph pixels, find the lightest glyph colour. Compute its contrast against the background behind it, and against the lightest stop of the computed gradient.
- *Expected:*
  - The eyebrow, lead paragraph, action labels and chip text are at least 4.5:1 at rest and at all idle samples.
  - The H1 is at least 3:1 at rest, at the sheen midpoint, and at all idle samples.

**TC-19 · Decoration hidden from assistive technology; outline and tab order unchanged** (AC-12, NFR-02)
- *Pre:* 1440 and 390; default state.
- *Steps:*
  1. For the scene, lines and glow, read `aria-hidden`.
  2. Inside them, run `querySelectorAll('a,button,input,select,textarea,[tabindex],[contenteditable],iframe,video,audio')`. Also check that SVG elements are not focusable.
  3. ~~Check that the pause control is not a descendant of any `aria-hidden` node.~~ (R1: no control.)
  4. Compare `Accessibility.getFullAXTree` for the hero with the baseline.
  5. Compare the h1–h6 sequence and text in `dist/hardware/index.html` with the baseline.
  6. Log the tab order from the page top through the last chip and compare it with the baseline.
- *Expected:* **(R1)**
  - All three roots have `aria-hidden="true"` and contain zero focusable elements.
  - The hero AX tree (roles and names of non-ignored nodes) is identical to the baseline.
  - The static heading outline is identical.
  - The tab order is identical to the baseline (no inserted stop).

**TC-20 · Forced colours and print** (AC-13, NFR-03)
- *Pre:* 1440 and 390. Variant (a): `Emulation.setEmulatedMedia` with `forced-colors: active`. Variant (b): media `print`, plus `Page.printToPDF` of `/hardware/`.
- *Steps:*
  1. Read the computed `display` and `visibility` and the box of the scene, lines and glow.
  2. Read the H1's `background-image` and `background-clip`, and its sheen animations.
  3. ~~Read the pause control's state.~~ (R1: no control; A-7 superseded.) In (a), also hover the hero and confirm no hero animation runs on hidden elements.
  4. Compare the PDF's first page with a baseline PDF.
- *Expected:*
  - The scene, lines and glow are not rendered (`display:none`, or zero box, or `visibility:hidden`).
  - The H1 has no sheen gradient or sheen animation and uses the normal or system text colour.
  - The hero text, actions and chips are readable.
  - The PDF hero matches the baseline layout.

**TC-21 · Performance and asset constraints** (AC-14, NFR-04)
- *Pre:* the built site and the baseline build. Default state, 1440.
- *Steps:*
  1. Diff `dependencies` and `devDependencies` in `package.json`, and the lock file's top-level packages, against `86fdce5`.
  2. Count `canvas`, `img`, `picture`, `video` and `source` in the `/hardware` DOM and in `dist/hardware/index.html`, compared with the baseline.
  3. Record `getContext` calls and the Network-domain image and video requests on `/hardware`, compared with the baseline.
  4. Sum the gzip size (level 9) of `dist/assets/*.css`, compared with the baseline.
- *Expected:*
  - There are no new packages.
  - Zero `canvas` elements and zero `getContext` calls.
  - No added image or video elements or requests.
  - CSS gzip growth is ≤ 4096 bytes. Growth of 4097–4608 bytes is reported to the owner as "about 4 KB". More than 4608 bytes fails.

**TC-22 · Test suites, build and route isolation** (AC-15, NFR-06)
- *Pre:* the built tree.
- *Steps:*
  1. Run `npm.cmd test`.
  2. Run `npm.cmd run build` and count the pre-rendered route HTML files.
  3. Hash `<main>` for every route using the baseline rule.
  4. Request an unknown path through the preview server.
- *Expected:*
  - Both commands exit 0, and all 14 `verify_*.cjs` suites plus the `node --test` tests pass.
  - 17 routes are pre-rendered.
  - The `<main>` hashes of the 16 non-hardware routes equal the baseline exactly.
  - `/hardware` differs only inside the hero section.
  - The unknown path still returns 404 with the 404 page.

**TC-23 · No brand marks, readable text or metrics in the illustration** (AC-16, NFR-07)
- *Pre:* 1440 and 390 at `deviceScaleFactor: 2`; default state at rest after the entrance (R1: no pointer over the hero, replacing "paused"); and JS off.
- *Steps:*
  1. Read the trimmed `textContent` of the scene, lines and glow.
  2. Count SVG `text`, `title` and `desc` elements and any `img`.
  3. Inspect the 2× screenshots of the scene, including the monitor tiles, rack front and camera, by eye.
- *Expected:*
  - The text content is empty and there are zero `text`, `title`, `desc` and `img` elements.
  - The screenshots show no logos, letters, numerals, gauges, people or footage-like imagery. The camera tiles are abstract.

### Traceability (AC to TC)

| AC | TCs |
| --- | --- |
| AC-01 | TC-01, TC-02, TC-03 |
| AC-02 | TC-04 (R2), TC-05 |
| AC-03 | TC-06, TC-07 |
| AC-04 | TC-08 (R1), TC-08b (R1), TC-10 (R1) |
| AC-05 | TC-09 (R1), TC-06 (R1, 5 s bound) |
| AC-06 | TC-11 (R1), TC-12 (R1) |
| AC-07 | TC-13, TC-14 (R1) |
| AC-08 | TC-15 (R1), TC-14 (c) |
| AC-09 | TC-16 (R1) |
| AC-10 | TC-17 (R1) |
| AC-11 | TC-18 (R1) |
| AC-12 | TC-19 (R1), TC-09 (R1) |
| AC-13 | TC-20 |
| AC-14 | TC-21, TC-08 (animated properties) |
| AC-15 | TC-22 |
| AC-16 | TC-23 |

### Spec ambiguities (for the product owner or architect before or during the build)

- **A-1 · The pause control is "in the scene", but the scene is `aria-hidden`.** FR-05 places the button "in the scene", while AC-12 requires the scene to be `aria-hidden` with no focusable elements. The button must be visually inside the scene but outside the hidden DOM subtree. Otherwise it is unreachable for assistive technology. TC-19 checks this.
- **A-2 · Pose when paused.** FR-07 says the paused scene shows "its still resting angle". Freezing the motion would instead leave the scene at whatever idle or entrance pose it had reached. Decide which applies, especially when the control is pressed during the entrance. Until then, TC-10 only requires that nothing moves. TC-11 (paused on reload) requires the resting frame.
- **A-3 · Changing name plus pressed state.** The spec asks for both an action-based name ("Pause…" / "Play…") and an exposed pressed state. If the name changes, `aria-pressed` usually should not be used as well, because screen readers would announce, for example, "Play background animation, pressed". Confirm which combination is wanted and what "pressed" means. TC-09 assumes `aria-pressed="true"` when paused.
- **A-4 · Play after a remembered pause.** It is not specified whether pressing Play then runs the entrance or goes straight to idle. TC-11 accepts either.
- **A-5 · How tilt is measured.** The tilt limits (about 7° by 4°) apply to the tilt only, but the idle turn also rotates the scene. The build should keep the tilt on its own element or its own CSS variables, so QA can measure it separately. "About" is taken as at most 7.5° by 4.5°.
- **A-6 · Reduced motion turned on during a visit, and the trigger conditions.** It is unspecified whether turning on reduced motion mid-visit stops motion live (TC-15 (c) expects that it does). It is also unspecified what happens if the tab is hidden at load ("after the page is interactive and visible": TC-06 assumes the entrance waits until the tab is visible), and what "out of view" means (TC-17 uses fully out of view).
- **A-7 · The pause control under forced colours and print.** The spec hides the decoration there, but says nothing about the control. With the motion hidden, it should presumably also be hidden in print. Under forced colours, the motion may still run on hidden elements. Confirm.
- **A-8 · "About 4 KB" and the baseline.** The CSS limit and the "unchanged" checks in AC-12 and AC-15 need a pre-change baseline. QA will build `86fdce5` in a separate worktree at Stage 6, unless a baseline is captured before T-04. TC-21 sets the tolerance band.

### Resolutions (architect responsibility, self-authored, 2026-12-12, before T-04)

- **A-1.** The pause control is a sibling of the `aria-hidden` scene subtree. It is placed visually in the scene's bottom-right corner and is not inside any `aria-hidden` element.
- **A-2.** Pressing pause during a visit freezes every hero animation at its current pose (`animation-play-state: paused`), including during the entrance. A remembered pause at load shows the resting frame (no animations applied). FR-07's wording is narrowed to match.
- **A-3.** The control has one fixed accessible name, "Pause background animation", with `aria-pressed="true"` while paused (the standard toggle pattern). Only the visible icon swaps between pause and play. FR-05's wording is updated to match.
- **A-4.** Pressing play after a remembered pause runs the entrance, then idle.
- **A-5.** Tilt is on its own wrapper element, separate from the idle turn, with limits of 7° (horizontal) and 4° (vertical). QA's 7.5° / 4.5° tolerance is accepted.
- **A-6.** Motion stops immediately when reduced motion turns on mid-visit, because all animations are declared inside `prefers-reduced-motion: no-preference`. If the tab is hidden at load, the entrance waits until it becomes visible. "Out of view" means fully out of view (IntersectionObserver, threshold 0).
- **A-7.** The pause control is hidden under forced colours, in print and under reduced motion. Under forced colours the stage is `display: none`, so nothing animates.
- **A-8.** Baseline captured before T-04: the release `dist/` built from `86fdce5` code is copied to `%TEMP%\saurik-feat009-before\dist`. Global CSS is 169,381 bytes raw. QA may use it instead of building a worktree, or verify it against one.

## Stage 6 QA verification (built)

Run by the independent QA reviewer on 2026-12-12 against the test cases as revised in R1, which were derived from the current `spec.md` (D-5).

### Environment

- **Build and server.** `npm.cmd run build` (exit 0, 17 routes pre-rendered) served with `npx vite preview --port 4330 --strictPort`. Baseline: the 86fdce5 `dist/` at `%TEMP%\saurik-feat009-before\dist`, served on port 4331.
- **Browser.** Headless Edge 159 over CDP on ports 9870–9899. Each script uses a fresh profile and kills Edge by that profile at the end. Every script ended with 0 leftover processes.
- **Evidence.** All results are **local**: nothing was deployed and no live site was tested. Scripts, JSON and screenshots are in `docs/qa/feat-009-stage6/`:
  - `static.cjs`: dist hashes, CSS size, packages, static HTML.
  - `layout.cjs`: TC-01 to TC-05.
  - `motion.cjs`: TC-06, 07, 08, 08b, 10, 13, 14, 17.
  - `a11y.cjs`: TC-09, 11, 12, 15, 16, 18, 19, 20, 21, 23.
  - Follow-up checks: `settle.cjs`, `contrast2.cjs`, `nojs-real.cjs`, `rafsrc.cjs`, `tiltnoise.cjs`.
  - `build.log` and `test.log`.
- **"Mouse over the hero"** is a CDP `mouseMoved` to the scene centre. `(hover: hover) and (pointer: fine)` was asserted true for every hover case.
- **"Nothing moves"** means three hero screenshots taken 1 s apart, with page chrome outside the hero hidden by a stylesheet. Per-channel differences of 2 or less count as identical (raster noise; the same allowance as TC-07). Strict byte equality is recorded alongside.

### Harness corrections made before any result was recorded

None of these changed a TC verdict.

1. **Pointer parking point.** The first parking point (bottom-left) was inside the 984 px-tall hero at 390 px, so it started the idle motion. The pointer is now parked at (2, 2) in the header.
2. **Site chrome in "nothing moves".** The site's floating chat launcher animates (`animate-ping`, `pulse`, `spin`), and the first hiding style triggered its own transitions. Chrome is now hidden through a stylesheet that covers descendants, with `transition` and `animation` set to `none`, and a 400 ms settle before the screenshots.
3. **Rotation parsing.** The regex read the "3" in `matrix3d` as the first number. The function name is now stripped before parsing.
4. **Sheen "midpoint".** At 50 % of the sheen's time, the band is already past the text because of the easing. The sheen is now measured at 9 seek points (10 % to 90 %) using a glyph-core mask.

### Results

| TC | AC | Result | Evidence (summary) |
| --- | --- | --- | --- |
| TC-01 | AC-01 | **Pass** | Projected scene box: 1024 px x 692–967 / y 206–416; 1440 px x 943–1296 / y 210–479. Text column right edge 612 / 855; "On this page" top 503 / 570. No intersection with any text box. `elementFromPoint` hit 10/10 controls and H1 points. `scrollWidth` = `innerWidth`. |
| TC-02 | AC-01 | **Pass** | In flow at 360, 390, 768 and 1023. Stage top is below the actions (617 vs 589, 628 vs 600, 565 vs 537, 572 vs 544) and stage bottom is above the chips (897 vs 917, 908 vs 928, 905 vs 929, 912 vs 936). Stage fits inside the wrap. No overflow. `elementFromPoint` passes. Switches exactly at 1024. |
| TC-03 | AC-01 | **Pass** | Text-group boxes are identical (0 px) at DOMContentLoaded, `load`, 6 s and JS-off, at 390 and 1440. `layout-shift` entries (≤ 0.00055) come only from the header and launchers, none from the hero. |
| TC-04 | AC-02 | **R3: Pass** (DEF-05 fixed; R2: Fail (DEF-05); R1: **Fail (DEF-01)**) | Pass: count 5/5 at 1024 and 1440, 4/4/4/4 at 360, 390, 768 and 1023; every start at −4 px (within 8); bends 0°/45° at ≥ 1024 and at 1023. Fail: bends at 360, 390 and 768 are 50–74°; end points spread 21 px (< 1024) and 28 px (≥ 1024) against a 12 px tolerance; at ≥ 1024 the lines end at a junction node 33 px (1024) and 42 px (1440) left of the monitor's projected box, at monitor-base height. |
| TC-05 | AC-02 | **R2: Pass** (DEF-02 fixed) (R1: **Fail (DEF-02)**) | 1440: contrast at 10 % is 1.02–1.03 and at 90 % is 1.17–1.20 on all 5 lines (pass). 390: 10 % is 1.18–1.22 and 90 % is 1.18–1.21, so the left end is not fainter. |
| TC-06 | AC-03, AC-05 | **R2: Pass** (OBS-1) (R1: **Pass** (OBS-1)) | Entrance present: fade, world swing, floor, 3 staggered rises, 5 (4) line draws, 5 (4) one-shot pulses, 1 sheen. Last finite end is 4060 ms (1440) and 3920 ms (390) after the entrance start; navigation-relative up to 5.28 s (for information). At entrance + 5 s and at 6 s, 0 animations running and nothing moves. No replay after scrolling out and back, or after hidden then visible. |
| TC-07 | AC-03 | **Pass** (OBS-4) | One `hw3d-sheen`, 1 iteration, 3.1 s including a 0.5 s delay, `finished` by 6 s. At rest the H1 is gradient-clipped text whose visible part is the navy rgb(18, 40, 62). 23 of 25,584 glyph pixels differ from the JS-off render, by ≤ 10, where signal lines pass behind; at 360 px the whole H1 differs by at most 2. The literal "every stop equals baseline" check is not met (the blue and teal stops sit off the text at rest); the rendered pixels meet the AC's intent. |
| TC-08 | AC-04 | **Pass** | Without a pointer, nothing moves for 3 s. With the mouse over the hero, scene turn, camera, light pool, scan line, LEDs and all pulses change between +0.5 s and +3.5 s, with 23/23 infinite animations running. Pulse duration/delay pairs: 5.5 s/0.3 s, 6.8 s/0.91 s, 8.1 s/1.52 s, 5.5 s/2.13 s, 6.8 s/2.74 s. Animated properties: `transform`, `opacity`, `stroke-dashoffset`. Same at 1024. |
| TC-08b | AC-04 | **Pass** | Touch emulation with `hover: none` and `pointer: coarse`, at 390 and 1440. The entrance plays; after it, nothing moves, also after a tap; `data-hw-active` is never set. |
| TC-09 | AC-05, AC-12 | **Pass** | 0 `button`/`[role=button]` in the hero (static HTML and DOM). Hero focusables (5) match the baseline exactly. No AX button added. |
| TC-10 | AC-04 | **R2: Pass** (R1: **Pass**) | After leaving the hero, 0 running within 662–719 ms, then nothing moves. Rotation changes ≤ 0.05° across the leave (no jump) and stays frozen at about −4.3° (no snap to rest). Re-entry runs 23 animations. Entry from rest changes 0.003° at +100 ms. Mid-entrance variant: no errors, entrance still ends at 4060 ms. |
| TC-11 | AC-06 | **Pass** | Storage and cookie calls are identical to the baseline: 2 × `getItem('site-metrics')`, from the existing metrics script. No `localStorage` or `sessionStorage` keys, no cookies, no key matching `hardware`, `motion` or `hero`. |
| TC-12 | AC-06 | **Pass** | Both variants (throwing `Storage` methods; throwing `localStorage` getter): 0 uncaught exceptions. Console errors equal the baseline (2 resource 404s, present in both builds). Entrance 17 animations ≤ 4060 ms; hover 23 running, leave 0; same after reload. |
| TC-13 | AC-07 | **Pass** | Max \|rotateY\| 6.98° (1440) and 6.94° (1024); max \|rotateX\| 3.78°. Leans toward the pointer: hero left −6.96°, hero right +6.98°. Eased over about 1 s; the largest 100 ms step is about 35 % of a 14° travel, so not a jump. Leaving the page returns to 0.00°. 0 rAF after settling. The tilt is relative to the viewport centre and stays active anywhere on the page, as FR-06 specifies. |
| TC-14 | AC-07 | **R2: Pass** (DEF-03 fixed) (R1: **Fail (DEF-03)**) | (a) Touch: angles 0° → 0°, but 1 `requestAnimationFrame` call during the swipe from a handler on `<html>` in the new bundle (baseline 0), and 0 afterwards. (c) Reduced motion: 0° change, 0 rAF. |
| TC-15 | AC-08 | **Pass** (OBS-2, OBS-3) | At all 5 widths: nothing moves at 1 s and 6 s, 0 hero animations, 0 events, scene visible (opacity 1). Hovering at 1024 and 1440: 0 animations, tilt 0°. Variant (c): 23 → 0 running within 150 ms of switching to reduce, then nothing moves. |
| TC-16 | AC-09 | **Pass** | CDP script-disabled at 360 and 1440, plus real no-JS (`--blink-settings=scriptEnabled=false`, `(scripting: none)` true) at 360, 390, 768, 1023, 1024 and 1440. Hero text, labels and `href`s equal the baseline. Scene visible at rest (60 faces), lines absent. 0 animations, hero still. Focusables and tab order equal the baseline. No overlap or overflow at any width. The static HTML hero equals the baseline once the scene markup is removed. |
| TC-17 | AC-10 | **Pass** | Off-screen (`data-hw-offscreen`): idle transform frozen and 0 idle animations running (only the 0.6 s pulse fade-out was finishing). Back in view with hover: 23 running. Simulated hidden tab: 0 running. Real background tab (second tab activated; `visibilityState` reported `hidden`): 0 running, frozen. No entrance replay. A headed minimise check was not run; the real background tab replaced it. |
| TC-18 | AC-11 | **R2: Pass** (DEF-04 fixed) (R1: **Fail (DEF-04)**) | At rest (1440 / 360): eyebrow 6.15 / 5.22 (text line boxes), H1 10.4 / 11.6, lead 5.43 / 5.32, location 14.2 / 12.7, actions 7.67–8.55, "On this page" 5.47, chips 8.55. Sheen at 9 seek points: worst H1 core-versus-background 4.38 (1440) and 3.79 (360), at least 3:1 (pass). Hover idle (1440): H1 at least 7.88 and all controls unchanged, but the lead paragraph falls to 2.76–2.88:1 in 3 of 18 frames when a teal pulse passes behind it (140–267 pixels below 4.5:1, between glyphs rather than on glyph ink). |
| TC-19 | AC-12 | **Pass** | `.hw3d-backdrop` (lines and glow) and `.hw3d-fade` (scene) are `aria-hidden="true"`, with 0 focusables and `svg focusable="false"`. No decoration node sits outside a hidden root. The hero AX tree (40 / 39 nodes) and the tab order equal the baseline at 1440 and 390. The static heading outline is identical. |
| TC-20 | AC-13 | **Pass** | Forced colours (1440, 390): stage and backdrop `display: none`, lines absent, H1 has no gradient or animation, text uses system colours; hovering starts nothing. Print media: the same items are hidden, and the hero text boxes equal the baseline. Page-1 PDFs were produced (`print-p1-new.pdf` 423,301 bytes, `print-p1-old.pdf` 423,334). The layout comparison used the print-media boxes rather than a rendered-PDF diff. |
| TC-21 | AC-14 | **R2: Pass** (R1: **Pass**) | Dependencies and lock file unchanged since 86fdce5. 0 `canvas` and 0 `getContext` calls. Image requests identical to the baseline (5); `img` 6/6. No media files added to `dist`. CSS gzip-9 +2,110 bytes (limit 4,096). JS +2,821 bytes (for information). |
| TC-22 | AC-15 | **R2: Pass** (R1: **Pass**) | `npm.cmd test` exit 0 (14 suites plus `node --test` 4/4). `npm.cmd run build` exit 0, 17 pre-rendered. `<main>` SHA-256 is identical to the baseline for all 19 other HTML files (16 routes, `404.html` and the verification file). In `/hardware`, the parts before and after the hero are identical, and the hero matches once the feature markup is stripped. An unknown path and `/homepage-preview` return 404 with the 404 page (`Accept: text/html`). |
| TC-23 | AC-16 | **Pass** | Decoration `textContent` is empty; 0 `text`, `title`, `desc` or `img` elements; no `url()` backgrounds. 2× screenshots (`scene-1440@2x.png`, `scene-390@2x.png`) show abstract tiles, dots and shapes, with no letters, numerals, logos or people. |

**Totals (R1):** 24 TCs. 20 passed, 4 failed, 0 blocked, 0 untested. **After retest round 1 (R2): 23 passed, 1 failed (TC-04, DEF-05, Low), 0 blocked, 0 untested. After retest round 2 (R3): 24 passed, 0 failed, 0 blocked, 0 untested.** The R2 evidence for each retested row is in "Stage 6 retest round 1 (built, R2)" below.

### Defects

- **DEF-01 · Low · route: designer/architect, then owner (design/spec gap, not a code defect). Status: Closed, accepted as built; FR-02/AC-02 reworded (fix round 1). TC-04 re-derived as R2.** The signal-line geometry does not match the literal FR-02/AC-02 wording.
  - **Repro:** `layout.cjs`, `/hardware/` at 360, 390, 768 and 1440 px; `layout.json` (`segs`, `ends`, `spread`).
  - **Expected:** 45° bends at every width, and lines ending at one common point at the monitor base.
  - **Actual:**
    - Below 1024 px, the diagonal segments are 50–74°.
    - The five (four) ends are staggered 7 px apart, a spread of 28 (21) px.
    - At 1024 px and wider, the ends meet a junction node 33–42 px left of the monitor.
  - **Cause:** the build matches the approved `preview.html` routing exactly: `x2 = Math.min(bend + run, tx - 30)`, a 7 px stagger, and `tx` at 20 %/30 % of the stage.
  - **Decision needed:** accept the approved design and amend the AC-02 wording, or adjust the routing.
- **DEF-02 · Low · route: designer (design gap). Status: Verified fixed (R2, TC-05).** On narrow screens the lines do not fade from left to right.
  - **Repro:** `layout.json` `fade` at 390.
  - **Expected:** fainter at the left edge than near the scene.
  - **Actual:** equal contrast (about 1.2:1) at 10 % and 90 % of each line.
  - **Cause:** the fade mask spans the whole hero width (as in the preview), but below 1024 px the lines occupy only the left 30 % or so of the hero.
- **DEF-03 · Trivial · route: developer. Status: Verified fixed (R2, TC-14).** One `requestAnimationFrame` call during a touch swipe on a coarse-pointer, no-hover device. The handler is on `<html>`, in `index-*.js`; the baseline has 0 calls.
  - **Repro:** `rafsrc.cjs`.
  - **Expected:** no tilt rAF on touch (FR-06, ADR-012 Decision 5).
  - **Actual:** 1 call, no tilt movement, and the loop stops at once.
  - **Impact:** negligible. Fix by guarding the leave/return handler with the same fine-pointer check.
- **DEF-04 · Low · route: designer/architect (design gap). Status: Verified fixed (R2, TC-18 and TC-04 pulse check).** During mouse-hover idle, the moving teal pulses pass behind the lead paragraph.
  - **Repro:** `contrast2.cjs` (`idleIntro`) and `a11y-tc18-tc20.json`. Hover the scene at 1440 px and sample every 0.5 s.
  - **Expected:** NFR-01, "at least 4.5:1 at every moment".
  - **Actual:** local contrast 2.76–2.88:1 against the pulse in about 1 frame in 7. The affected pixels are between glyphs, not under glyph ink. This happens only while a visitor's mouse is over the hero, never on touch devices or under reduced motion.
  - **Options:** mask the pulses under the text column, lower pulse opacity behind text, or accept as a transient decorative crossing.

### Observations (no defect raised)

- **OBS-1 · Pulse fade-out timing.** The pulse fade-out is a 600 ms opacity transition on `.hw3d-pulse-wrap`, started by a JS timer about 4.6 s after the entrance starts. It sometimes ends 4.80–5.21 s after the entrance start. It is invisible: the inner pulses are already at opacity 0, and hero screenshots are identical from 4.9 s. Suggestion: start it earlier to keep a margin under the 5 s bound.
- **OBS-2 · Tilt under reduced motion mid-visit.** When reduced motion turns on mid-visit while the mouse is over the hero, the tilt keeps its last lean (about 0.9°, 3.6°). It is static, not moving.
- **OBS-3 · Scene scale before hydration.** Before hydration and without JS, the scene uses the CSS fallback scale. Projected faces differ by up to 45 px from the hydrated fit at 1024 px. There is no overlap or overflow, and no visible jump, because the motion-allowed scene is hidden until hydration.
- **OBS-4 · H1 text fill after the sheen.** After the sheen the H1 stays `color: transparent` with `background-clip: text`. It renders identically, but user-agent features that rely on the text colour, such as selection rendering or recolouring extensions, may differ. Forced colours are handled (TC-20).
- **OBS-5 · Floating launchers (pre-existing).** At 360–390 px the site's floating chat and WhatsApp launchers overlap the lower part of the scene in the first viewport. FEAT-009 did not change this (see T-05).

### Negative-constraint audit

- **Claims:** no metrics, badges, brand marks or readable text in the illustration (TC-23).
- **Copy:** hero copy, links and enquiry wording are unchanged (TC-16, TC-22). No form or status copy is touched.
- **Zero-JS crawlability:** the static `/hardware/` HTML contains the full hero text and links, identical to the baseline, plus the scene markup (`curl` and real no-JS, TC-16).

### Residual risks and gaps

- **Browsers:** only Chromium (Edge 159) was tested. Firefox and Safari (CSS `preserve-3d`, the `scripting` media feature, `background-clip: text`) are untested.
- **Devices:** touch was emulated; real phones, real low-end GPUs and a real screen reader were not tested (the AX tree and tab order were compared instead).
- **Hidden tab:** this was verified by simulation and by a real background tab. A headed window minimise was not run.
- **Hosting:** the result is local `vite preview` only; the Vercel deployment was not tested.

### Release recommendation (for the owner's Gate C) — superseded by the R2 recommendation below

**GO, with owner decisions on three Low design items.**

- No failure is above Low. All motion gating, accessibility, isolation, performance and crawlability criteria pass on the built site.
- DEF-01 and DEF-02 reflect the approved preview's geometry. The owner should either accept them and have the AC-02 wording amended, or send them back to the designer.
- DEF-04 is a transient, hover-only contrast dip behind the lead paragraph. Accept it, or ask for a pulse mask under the text column.
- DEF-03 is trivial and can be fixed in the next touch to the component, with no retest needed beyond TC-14.
- If any of these are fixed, QA will retest TC-04, TC-05, TC-14 and TC-18, plus the TC-06 and TC-10 motion checks.

### Fix round 1 (developer and architect responsibility, self-applied, 2026-12-12). All Fixed, awaiting QA retest.

The owner delegated the motion-pattern decision (D-6). The Low items were handled within that delegation:

- **DEF-01 (spec gap). Accepted as built:** the routing matches the owner-approved preview. FR-02 and AC-02 are reworded to cover angled bends (45° at 1024 px and wider), ends bundled within about 30 px at a node within about 45 px of the monitor, and pulses kept off the text column.
- **DEF-02:** below 1024 px, the trace fade now spans the left third, where the lines are (`linear-gradient(90deg, rgb(0 0 0 / .3), #000 32%)`).
- **DEF-03:** `settle()` requests no animation frame when the tilt is already at rest, so a touch swipe triggers no rAF.
- **DEF-04:** the pulses moved to their own SVG layer (`.hw3d-pulses`). It is masked transparent up to 52% of the hero width and fully visible from 62%, so the pulses appear only beyond the text column and flow into the scene. Below 1024 px they fade in across the left third.
- **Evidence:** `npm.cmd run build` exit 0, 17 routes. `npm.cmd test` exit 0.

## Stage 6 retest round 1 (built, R2)

Run by the independent QA reviewer on 2026-12-12, after "Fix round 1".

### Environment

- **Build.** QA rebuilt from the fixed code: `npm.cmd run build` exit 0, 17 routes pre-rendered (`docs/qa/feat-009-stage6/r2/build.log`).
- **Tests.** `npm.cmd test` exit 0: 14 suites plus `node --test` 4/4, including the FEAT-009 checks in `verify_hardware` (`r2/test.log`).
- **Server and browser.** Served with `npx vite preview` on port 4330, baseline on 4331. Headless Edge 159 over CDP on ports 9870–9899, with 0 leftover processes after every script. Both servers were stopped afterwards.
- **Evidence.** All results are local. R2 outputs are in `docs/qa/feat-009-stage6/r2/`: `pulses.cjs`, `pulses.json` and `pulses-1440-hover.png` for TC-04 (R2); re-runs of `layout.cjs`, `motion.cjs`, `rafsrc.cjs`, `a11y.cjs`, `contrast2.cjs` and `static.cjs`; and `run.log`. The R1 files at the folder top level are unchanged.
- **TC-04 rewrite.** TC-04 was re-derived as R2 from the reworded AC-02, before it was run.

### Results

| TC | R2 result | Evidence |
| --- | --- | --- |
| TC-04 (R2) | **Fail (DEF-05)** | **Pass:**<br>• Count is 5 at 1024 and 1440, and 4 at 360, 390, 768 and 1023.<br>• Every line starts at −4 px.<br>• Every line is straight segments (`M H L H`), with 0° and 45° bends at ≥ 1024.<br>• End spread is 28 px (≥ 1024) and 21 px (< 1024), within 30.<br>• The end node is within 45 px of the monitor's projected box at the five standard widths: 0 px (360, 390), 44.7 px (768), 33 px (1024), 42.3 px (1440).<br>• Pulses are not over the text. Over the text line boxes, the largest difference from a no-pulse frame is ≤ 2 (1440) and 0 (1024) across 10 hover frames, and 0 at 390 across all entrance-pulse frames. The one 390 frame at 197 ms was my injected style transitioning, before the first pulse delay of 900 ms.<br>• At ≥ 1024, visible pulses start at x ≥ 762 (1440) and x ≥ 537 (1024). This is inside the grid column box but right of every text line end (735 and 504).<br>**Fail:**<br>• At tablet widths the node is 55.1 px (820), 71.1 px (900), 83.1 px (960) and 95.7 px (1023) from the monitor. |
| TC-05 | **Pass** | 390: contrast at 10 % is 1.07–1.09 and at 90 % is 1.18–1.19, on all 4 lines. 1440: 10 % is 1.03 and 90 % is 1.19–1.21, on all 5 lines. |
| TC-06 | **Pass** (OBS-1 unchanged) | Last finite animation ends 4060 ms (1440) and 3920 ms (390) after the entrance start. 0 running and nothing moves at 6 s. No replay. The invisible 0.6 s pulse-wrap fade still ended 5.18 s after the entrance start in one 390 run. |
| TC-10 | **Pass** | 0 running 627–730 ms after leaving. Rotation change across the leave is ≤ 0.03°, and the pose stays frozen at about −4.3°. Re-entry runs 23 animations. Entry from rest changes 0.003°. Mid-entrance variant: no errors. |
| TC-14 | **Pass** | Touch swipe: 0 rAF calls, angles unchanged. Reduced motion: 0 rAF calls, 0° change. |
| TC-18 | **Pass** | Hover idle: the lead paragraph stays at 5.42:1 in all 18 frames (4 plus 14), with 0 pixels below 4.5:1. H1 is at least 10.39:1, and controls are unchanged. At rest: eyebrow text 6.15 / 5.22, lead 5.42 / 5.32, H1 10.39 / 11.6. Sheen worst case is 4.38 (1440) and 3.79 (360), at least 3:1. |
| TC-21 | **Pass** | Dependencies and lock file unchanged. 0 `canvas` and 0 `getContext` calls. Image requests and `img` count equal the baseline. No media files added. CSS gzip +2,146 bytes against the baseline (limit 4,096). JS +2,856 bytes (for information). |
| TC-22 | **Pass** | Tests and build exit 0, 17 routes. `<main>` hashes of all 19 other HTML files equal the baseline. In `/hardware`, the parts outside the hero are identical, and the hero equals the baseline once the feature markup is removed. Unknown path returns 404 with the 404 page. |

**Totals after R2:** 24 TCs. 23 passed, 1 failed, 0 blocked, 0 untested.

### Defect status

| DEF | Status |
| --- | --- |
| DEF-01 | Closed: accepted as built, and the spec was reworded. |
| DEF-02 | Verified fixed. |
| DEF-03 | Verified fixed. |
| DEF-04 | Verified fixed. |
| DEF-05 | **Verified fixed (R3, see "Stage 6 retest round 2").** |

- **DEF-05 · Low · route: developer (routing), or architect/owner to scope AC-02.** Between about 800 and 1023 px, the signal-line end node is more than 45 px from the monitor.
  - **Repro:** `r2/pulses.cjs` (`geo`). Load `/hardware/` at 820, 900, 960 or 1023 px and wait 6 s.
  - **Expected (AC-02):** the end node is within about 45 px of the monitor.
  - **Actual:** 55.1, 71.1, 83.1 and 95.7 px. Below 1024 px the node x is a fixed 30 % of a stage that keeps widening, while the scene stays centred, so the gap grows with width. All five standard widths pass; 768 px is at 44.7.
  - **Impact:** cosmetic only. On landscape tablets the bundle stops short of the monitor.
  - **Options:** anchor the narrow-layout node to the monitor's position, or confirm that AC-02 applies only at the five standard widths.

### Revised Gate C recommendation — superseded by the R3 recommendation below

**GO.**

- Every motion, accessibility, isolation, performance and crawlability criterion passes on the rebuilt site.
- DEF-02, DEF-03 and DEF-04 are verified fixed, and DEF-01 is closed by the spec change.
- The only open item is DEF-05 (Low, cosmetic, 800–1023 px). The owner can accept it for this release, or have it fixed and retested (TC-04 only).
- The R1 residual risks still apply: Chromium only, emulated touch, no real screen reader, and local preview rather than Vercel.

### Fix round 2 (developer responsibility, self-applied, 2026-12-12). Fixed, awaiting QA retest of TC-04.

- **DEF-05:** the line end is no longer a fixed fraction of the stage. `routeTraces` projects the monitor base's left end (world point (-31, -3, 95)) through the same resting transforms the CSS uses: `translateY(96px) rotateX(-21deg) rotateY(-36deg)`, `scale(s)` with `s = min(w/620, h/450, 1.15)`, and perspective 1500 px at the scene origin. The node sits 10 px to the left of that point. The fit and the routing share one `sceneScale()`.
- **Self-check on the built page at rest:** node-to-monitor-base distance is 6, 6, 8, 8, 8, 8, 7, 6, 7 and 8 px at 360, 390, 768, 820, 900, 960, 1023, 1024, 1180 and 1440. The monitor base box gained the class `hw3d-monitor-base`, for measurement only.
- **Evidence:** `npm.cmd run build` exit 0. `npm.cmd test` exit 0.

## Stage 6 retest round 2 (built, R3)

Run by the independent QA reviewer on 2026-12-12, after "Fix round 2".

### Environment

- **Build and tests.** QA rebuilt from the fixed code: `npm.cmd run build` exit 0, 17 routes pre-rendered. `npm.cmd test` exit 0.
- **Server and browser.** Served on port 4330, baseline on 4331. Headless Edge over CDP on ports 9870–9899, with 0 leftover processes. Both servers were stopped afterwards; the port 4320 server was not touched.
- **Evidence.** All results are local. Files are in `docs/qa/feat-009-stage6/r3/`: `pulses.cjs`, `pulses.json`, `static.json`, `run.log`, `build.log` and `test.log`.

### Results

| TC | R3 result | Evidence |
| --- | --- | --- |
| TC-04 (R2) | **Pass** | **Count:** 5 lines at 1024 and 1440; 4 at 360, 390, 768, 820, 900, 960 and 1023. Every line starts at −4 px.<br>**Shape:** straight segments (`M H L H`), with 0° and 45° bends at ≥ 1024. The bends are also 45° from 768 to 1023, and 45–65° at 360 and 390, where AC-02 does not require 45°.<br>**Bundle:** end spread is 28 px (≥ 1024) and 21 px (< 1024), within 30.<br>**End node:** inside the monitor's projected box (distance 0 px) at all nine widths: 360, 390, 768, 820, 900, 960, 1023, 1024 and 1440.<br>**Pulses over text:** over the text line boxes, the largest difference from a no-pulse frame is ≤ 2 (1440) and 0 (1024) across 10 hover frames. At 390 it is 0 in every entrance frame from 600 ms on. The only non-zero 390 frame, at 204 ms, comes before the first pulse delay (900 ms); it is the same artefact of QA's own injected style as in R2. |
| TC-22 (spot check) | **Pass** | The `<main>` hashes of all 19 other HTML files equal the baseline. In `/hardware`, the parts outside the hero are identical, and the hero equals the baseline once the feature markup is removed. Unknown paths return 404. CSS gzip is +2,146 bytes against the baseline. |

**Totals after R3:** 24 TCs. 24 passed, 0 failed, 0 blocked, 0 untested.

### Defect status

DEF-05 is verified fixed. DEF-02, DEF-03 and DEF-04 are verified fixed, and DEF-01 is closed (accepted as built, with the spec reworded). No defects are open.

### Gate C recommendation (R3)

**GO.**

- Every acceptance criterion passes on the rebuilt production build served locally.
- The remaining items are observations only: OBS-1 to OBS-5.
- The R1 residual risks still apply: Chromium only, emulated touch, no real screen reader, and local preview rather than Vercel.
