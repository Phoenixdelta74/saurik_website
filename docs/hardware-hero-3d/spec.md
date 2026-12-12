# FEAT-009: Hardware hero 3D scene and signal backdrop (spec)

- **Status:** Gate A and Gate B approved by the owner in chat on 2026-12-12 (see "Owner decisions"). Shortened standard-feature path (CLAUDE.md tiers): this spec, a technical note and checklist in [task.md](task.md), QA test cases before build, build, self-review design check, independent QA.
- **Approved design reference:** [preview.html](preview.html), with **Glass** style, **Signals** left backdrop, **Sheen** on, **Entrance + idle** motion and **Tilt** on. The preview's control bar is not part of the feature.
- **Route:** `/hardware` hero only. No other route changes.

## Goal

Make the `/hardware` hero feel premium and alive: a 3D illustration of the equipment Saurik sells and services (server rack, monitor, CCTV camera on a post) in the empty right column, and fine "signal" lines behind the text that flow into the scene, without hurting readability, accessibility or speed.

## Owner decisions (2026-12-12)

| ID | Decision | Answer |
| --- | --- | --- |
| D-1 | Visual direction | The preview: Glass 3D scene, Signals backdrop, headline sheen ("that looks really good, let's have it") |
| D-2 | Motion | **Entrance + idle**: entrance settles, then continuous slow idle motion, with a visible pause control; amends ADR-006 for this hero (new ADR-012) |
| D-3 | Pointer tilt | **Yes, desktop only** (fine pointer with hover); off on touch and for reduced motion |
| D-4 | Phones and tablets (below 1024 px) | **Scene below the buttons**: compact scene between the hero actions and the "On this page" chips, with fewer signal lines |
| D-5 | Pause control (revised after the build, 2026-12-12) | **No pause button.** Supersedes D-2's continuous idle: "Settle, alive on hover". The automatic entrance settles within 5 s; idle motion runs only while a mouse is over the hero, and freezes when the mouse leaves. Visitor-initiated motion needs no pause control under WCAG 2.2.2. Phones get the entrance only. |
| D-6 | Motion pattern (owner delegated: "I will go with the general norm, I will place that decision with you", 2026-12-12) | **Keep D-5 as built**: a finite entrance plus hover-driven idle motion and tilt, with no continuous loop and no pause button. This is the common premium-site pattern, and it meets WCAG 2.2.2. Scroll-linked motion for touch devices is deferred as a possible follow-up. |

## Scope

In scope: the hero's 3D scene, the signal-line backdrop, the soft ambient glow behind the scene, the headline sheen, hover-driven idle motion, pointer tilt, and their reduced-motion, no-JS, forced-colours and print states.

Out of scope: any other section or route; any change to hero copy, actions, links or the "On this page" chips; WebGL, canvas or new npm dependencies; analytics.

## Functional requirements

- **FR-01 · Scene.** At 1024 px and wider, a 3D scene (server rack with a dark front of rack units and status lights, a monitor on a stand showing four abstract camera tiles, a CCTV camera on a post with a soft light pool on the floor, on a faint grid floor) fills the right hero column above the "On this page" chips. Below 1024 px it sits between the hero actions and the chips.
- **FR-02 · Signals.** Thin lines start at the left edge of the hero, run behind the hero text with straight angled bends (45° at 1024 px and wider), and converge into a tight bundle ending at a node beside the monitor base, as in the approved preview. Five lines at 1024 px and wider, four below. The lines are faintest at the left edge and strongest near the scene. Moving pulses appear only beyond the hero text (DEF-01, DEF-04 revision, 2026-12-12).
- **FR-03 · Entrance.** After the page is interactive and visible: the scene fades in and swings into its resting angle, the three objects rise in a stagger, the lines draw in, one pulse runs along each line into the monitor, and one light band sweeps across the headline. The entrance settles within 5 s.
- **FR-04 · Idle (visitor-initiated, D-5).** While a mouse pointer is over the hero: the scene turns very slowly, the camera pans with its light pool, the screen shows a slow scan line, rack lights pulse gently, and pulses flow along the lines at varied speeds. When the pointer leaves, idle motion freezes where it is and the pulses fade out. Without hover (touch devices), nothing moves after the entrance.
- **FR-05 · No pause control (D-5).** There is no pause button. All motion that starts without visitor action is the FR-03 entrance, which ends within 5 s, so WCAG 2.2.2 needs no pause mechanism. Nothing is stored in the browser.
- **FR-06 · Tilt.** On devices with a fine pointer and hover, the scene leans gently toward the pointer (at most about 7° horizontally and 4° vertically) with easing, and returns to rest when the pointer leaves the page. No tilt on touch devices or under reduced motion.
- **FR-07 · Resting frame.** Without JavaScript, before hydration and under `prefers-reduced-motion: reduce`, the scene shows its still resting angle with nothing moving. After the entrance, with no pointer over the hero, the scene stays still.
- **FR-08 · Off-screen.** Idle motion pauses while the hero is off-screen or the tab is hidden, and resumes when it returns.

## Non-functional requirements

- **NFR-01 · Readability and contrast.** Hero text keeps at least 4.5:1 contrast (3:1 for the H1 as large text) at every moment, including during the sheen. Nothing decorative overlaps the actions or chips in a way that hides them.
- **NFR-02 · Accessibility.** The scene, lines and glow are hidden from assistive technology (`aria-hidden`) and are not focusable. No new focusable element is added. Heading outline, tab order of existing controls and the static HTML text are unchanged.
- **NFR-03 · Forced colours and print.** Under `forced-colors: active` and in print, the decorative scene, lines, glow and sheen are not shown and the hero reads as before.
- **NFR-04 · Performance.** CSS 3D transforms and SVG only; no WebGL, canvas, images, video or new dependencies. Continuous animation is limited to `transform`, `opacity` and SVG stroke offsets of a few small paths. The tilt loop runs only while easing toward a target and stops when settled. Global CSS grows by no more than about 4 KB gzip; no layout shift of hero text when the scene appears.
- **NFR-05 · Layout.** No horizontal overflow and no overlap of text with the scene at 360, 390, 768, 1024 and 1440 px.
- **NFR-06 · Isolation.** Only the `/hardware` hero changes. The other 16 pre-rendered routes are unchanged apart from hashed bundle names. Existing test suites keep passing.
- **NFR-07 · Claims.** The illustration shows generic equipment only: no brand marks, readable text, fake metrics or footage of people.

## Acceptance criteria

- **AC-01** (FR-01, NFR-05) At 1024 and 1440 px the scene is in the right column above the chips; at 360, 390 and 768 px it is between the actions and the chips; no overflow or text overlap at any of these widths.
- **AC-02** (FR-02) Lines start at the hero left edge and end in a bundle (ends within about 30 px of each other) at a node within about 45 px of the monitor; bends are straight segments, 45° at ≥1024 px; 5 lines at ≥1024 px, 4 below; lines are fainter on the left than near the scene; pulses are not visible over the hero text column.
- **AC-03** (FR-03) With motion allowed, the entrance plays once after load and everything is at rest or in idle by 5 s; the headline sheen runs once and ends with the headline fully visible in its normal colour.
- **AC-04** (FR-04) After the entrance, with no pointer over the hero, no hero animation is running. With a mouse over the hero, idle motion (scene turn, camera pan, pulses) runs; moving the pointer off the hero stops it within about 1 s, without a visible jump.
- **AC-05** (FR-05) The hero contains no button or other new focusable element, and every automatically started hero animation ends within 5 s of starting.
- **AC-06** (FR-05) The feature does not read or write `localStorage` or cookies.
- **AC-07** (FR-06) With a mouse, moving the pointer tilts the scene within the stated limits and it returns to rest on leaving the page; no tilt with touch emulation or with reduced motion.
- **AC-08** (FR-07, NFR-02) Under reduced motion: no animation runs in the hero, including on hover, and the scene shows the resting frame.
- **AC-09** (FR-07) With JavaScript disabled: the hero text, actions and chips render as today, the scene shows its resting frame, and nothing animates.
- **AC-10** (FR-08) Scrolling the hero out of view or hiding the tab pauses idle motion; returning resumes it.
- **AC-11** (NFR-01) Hero text contrast meets 4.5:1 (H1 3:1) at rest and at the sheen's midpoint.
- **AC-12** (NFR-02) The scene, lines and glow are `aria-hidden` and contain no focusable elements; the accessibility tree, tab order and static HTML heading outline of `/hardware` are unchanged.
- **AC-13** (NFR-03) Under forced colours and in print, the scene, lines, glow and sheen are not displayed.
- **AC-14** (NFR-04) No new npm dependency, no `<canvas>`, WebGL, image or video added for the feature; global CSS gzip growth ≤ about 4 KB.
- **AC-15** (NFR-06) `npm.cmd test` and `npm.cmd run build` pass (17 routes); the other 16 routes' `<main>` HTML is unchanged.
- **AC-16** (NFR-07) The illustration contains no brand marks, readable text or metrics.
