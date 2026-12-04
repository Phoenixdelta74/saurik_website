# FEAT-005 — Design handoff

**Status:** Owner approved at Gate B; see [task.md](task.md) T-05. The [standalone mockup](mockup.html) illustrates the visual direction; it is not the application and does not prove the acceptance criteria. Input: [approved specification](spec.md), [technical design](technical-design.md), and the A1 preview design. The implementation is preview-only. A1 browser verification remains open; see T-02.

## Direction and layout

Keep the A1 hierarchy, type, cards, labels and panel gradient. Add three very soft, decorative radial fields behind the hero: blue `#2456a6` (maximum gradient alpha .22), teal `#087f72` (.20), and pale cyan `#3d9fb8` (.18). Fade the layer into the existing `#f7f9f8` canvas over the bottom 40% of the stage. The fields cannot intercept input or obscure focus. Maintain the mockup's static canvas-coloured reading veil behind the intro; the alpha values are design ceilings, not evidence of contrast. Test composited contrast at each specified animation sample before claiming AC-03.

Use three independent, transform-only, ease-in-out alternate drifts with distinct 20–40 second durations. Show the resting composition with JavaScript disabled or reduced motion; hide the layer in forced colours and print. The mockup illustrates this direction. Keep the stage unclipped and clip only the decorative layer so card focus rings and shadows remain visible.

## Pause control

Centre a minimum 44 × 44 px pill near the bottom of the hero stage, with a 44 px height, 13–16 px horizontal padding, 1 px `#d7e4e5` border, near-white surface, 12 px semibold label and a visible 3 px `#224c88` focus outline with 3 px offset. Use a Lucide pause/play symbol and the proposed accessible name **Pause background animation**, with `aria-pressed` for state. Pressed: navy `#12283e` surface and white text; hover and active use the treatments illustrated in the mockup. Its visible label must be contained in the accessible name. A pressed state freezes the current frame and is remembered. Hide the control when there is no animation: before hydration, reduced motion, forced colours or print.

At widths up to 760 px reserve 72 px hero bottom padding and position the control 14 px above the stage bottom; above 760 px use the existing A1 bottom padding and a proposed 18 px bottom offset. This reservation exists in the initial render to avoid layout shift. Validate clearance against cards, hero actions and floating controls on the built page at all five widths; adjust placement if it intersects.

## Assistant nudge

Attach the bubble above the AI launcher with a 12 px gap and a tail aligned with its centre. Width: `min(336px, 100vw - 2 × launcher offset)`; the launcher offsets are 16 px below 768 px and 24 px from 768 px upward, including the existing safe-area handling. Thus the bubble is at most 328 px at 360 and 336 px at 390, 768, 1024 and 1440 px. It remains within the viewport and never overlaps the WhatsApp launcher, hero actions or division cards. When it cannot fit clear of those elements, defer it. A fixed pre-show height estimate still needs a measured font-blocked maximum plus margin; use the real rectangle as the final check, as specified in LS-7.

Use a white surface, 1 px `#d6e1e5` border, 16 px radius and a restrained shadow. The message is 14 px / 1.45 in dark navy, with a decorative 32 px assistant icon. Close is 44 × 44 px at top right. The three questions are vertically stacked 44 px minimum-height buttons with 8 px gaps, teal-tinted surface `#ecf6f3`, ink `#00655c`, and 14 px semibold type. The close and questions have visible 3 px focus outlines; forced colours retain system-visible borders. Use Lucide icons, marked decorative where accompanying a label.

The approved message is “Hi! Ask me about CCTV, computers, servers or software.” The approved questions are “Do you install CCTV at home?”, “Do you build custom software?” and “Can you service my server?” Visual and keyboard order: launcher, close, then the three questions in that order. The bubble is a polite status, not a dialog; showing it does not move focus. Dismissal returns focus to the launcher only when focus was in the bubble. Selection opens the existing Chat tab and sends the selected question. The existing chat owns its sending, error and recovery states; the nudge does not invent a success message. A dismissible or suppressed bubble has no disabled, loading, empty or error state of its own.

Hover and active states use progressively stronger tint; keyboard focus uses a distinct outline. Use the technical design's existing launcher ring, three 600 ms cycles, and a brief entrance; no ring, entrance, or active translation under reduced motion. Hide after the specified timeout and on the other triggers in the spec. The nudge does not start audio or request microphone access.

## Responsive and verification handoff

| Width | Design intent |
| --- | --- |
| 360 / 390 px | A1 hero remains stacked. Bubble fills available width up to 336 px; defer until it clears the hero cards and actions. Pause pill sits in reserved bottom space. |
| 768 px | A1 two-column layout remains; bubble and control maintain the existing 24 px launcher offset. |
| 1024 px | A1 composition and card geometry remain; keep the bubble within the viewport and control clear of content. |
| 1440 px | Preserve centred A1 max-width content and full-bleed decorative stage; no clipping of card focus or shadows. |

The standalone mockup approximates the floating controls and does not implement all storage and eligibility rules. Before Gate B, measure the maximum bubble height with fallback font at the five widths, check the pill's clearance, and sample contrast. No built-page, browser, screen-reader, contrast, or performance result is claimed in this handoff. Stage 5 must review the actual built application against the approved design at all five widths.

## Owner decisions at Gate B

Review the visual direction and [technical plan](technical-design.md), including its LS-13 precedence table. Decide whether the temporary bubble may cover other body content for up to 20 seconds; approve the scoped test changes that allow the background's continuous animation; and confirm the accessible names “Dismiss assistant suggestion”, “Suggested questions” and “Pause background animation”. Privacy wording is a later public-rollout decision. These items are proposed, not approvals.

**Update:** The owner approved the proposed design and plan in chat; see T-05 in [task.md](task.md). Privacy wording remains a later rollout decision.

## Pre-build design review

The following are calculated WCAG contrast ratios for the mockup's specified opaque colour pairs, not measurements from a rendered application: message `#12283e` on white **15.01:1**; suggestion text `#00655c` on default `#ecf6f3` **6.31:1**, hover `#dcefe9` **5.82:1**, and active `#cfe8e1` **5.40:1**. These exceed 4.5:1 for normal text. The pause control uses a translucent surface, so its actual composited contrast must be measured on the built page.

Computer-use browser access reported its native pipe unavailable. Fallback-font bubble height, responsive geometry, pause-control clearance, and built-page contrast remain **unverified**. Stage 5 must run on the served build at all five widths; the formula calculations above do not constitute a browser or accessibility pass.

## Stage 5 built-preview review — first pass, retest required

Reviewed the locally served flag-on build at `127.0.0.1:4187/homepage-preview` using a separate Edge headless CDP profile at 1× density. Evidence script and screenshots: `scratch/feat005-design-check.cjs` and `scratch/feat005-design-{360,390,768,1024,1440}.png`. The screenshots show the nudge after scrolling, not the hero at load. Browser-derived layout samples, not a complete acceptance review:

- At 360×640, 390×844, 768×1024, 1024×768 and 1440×900, horizontal overflow was 0. Nudge widths were 328, 336, 336, 336 and 336 px respectively, and its measured height was 234.59 px. All four nudge buttons were at least 44×44 px; bubble bounds were inside the viewport in these sampled scrolled states.
- The pause control measured 221.25×44 px at each width. In the initial viewport geometry its rectangle did not intersect the hero actions or cards. The heading's computed stack was Inter Variable and weight 480; this is not a rendered-platform-font check.
- Three running field animations had durations 38 s, 34 s and 30 s. Under emulated reduced motion the toggle computed `display: none` and the fields had no animations.
- **Design defect, routed to developer:** the approved design calls for a decorative 32 px assistant icon beside the nudge message. The built bubble omits it. Its addition will change bubble geometry; rerun sizing and overlap checks after the fix.

**Not verified:** fallback-font maximum bubble height, rendered platform font, composited text contrast over moving fields, focus and hover fidelity, actual keyboard order, pause-control interaction, and detailed motion sampling. This first pass is not a Stage 5 sign-off and must be repeated on the corrected build.

### Corrected build retest

On the separate corrected build served at `127.0.0.1:4188`, the assistant icon now measures **32×32 px** at all five widths; the initial design defect is resolved for the sampled states. Repeated with cache disabled and the `*InterVariable*` request blocked: the `Inter Variable` face reported `error`, and at the sampled scrolled position the bubble stayed within the viewport at **328×234.59 px** at 360 and **336×234.59 px** at 390, 768, 1024 and 1440. The close and suggestion buttons measured at least 44×44 px. No horizontal overflow was detected. The pause control measured 211.06×44 px with this font blocked and did not intersect the hero actions or cards at the sampled initial position. Screenshots: `scratch/feat005-design-fallback-{360,390,768,1024,1440}.png`; script: `scratch/feat005-design-check.cjs --font-blocked`.

The retest confirms these sampled geometry and icon fixes, not the maximum possible fallback-font height on other platforms. Rendered platform font, composited contrast over animated fields, keyboard and focus fidelity, pause interaction and full scroll-position clearance still need verification; this remains a partial design review, not an unconditional Stage 5 pass.

### Focus, motion control and rendered font follow-up

On the same corrected build at 390×844, isolated Edge CDP reported the actual heading face as `InterVariable-Display-Medium` and the pause label as `InterVariable-Text-SemiBold` via `CSS.getPlatformFontsForNode`. With keyboard focus, the pause toggle displayed a 3 px `#224c88` outline, offset 3 px. Enter changed `aria-pressed` to true, all three field animation play states to `paused`, and the functional preference to `paused`; a second Enter resumed all fields and cleared the preference.

After a fresh page load, Tab from the AI launcher reached close and the three approved suggestions in visual order. Each reported `:focus-visible` with a 3 px teal outline. Escape hid the nudge and returned focus to the launcher. Evidence script: `scratch/feat005-interaction-check.cjs`. These are 390 px sampled interactions, not a screen-reader audit or a persistence-across-reload test. Composited text contrast over moving fields, full scrolling clearance and other platform/device behavior remain unverified; Stage 5 is still partial.

### Composited hero text contrast sampling

On corrected build `4188`, Edge captured the moving background at 0%, 33% and 66% of each field's animation duration at all five specified widths (1× density). The text was made transparent for each capture, preserving its layout and background; every background pixel within the heading and intro paragraph rectangles was compared with the respective computed text colour. This yields conservative minimum ratios across the rectangles, including areas outside glyphs:

| Width | Heading minimum | Paragraph minimum |
| --- | ---: | ---: |
| 360 | 10.08:1 | 4.93:1 |
| 390 | 10.08:1 | 5.25:1 |
| 768 | 12.28:1 | 5.63:1 |
| 1024 | 12.18:1 | 5.39:1 |
| 1440 | 12.13:1 | 5.18:1 |

All sampled minima exceed 4.5:1. Evidence: `scratch/feat005-contrast-sample.cjs`, `scratch/feat005-contrast-results.jsonl` and `scratch/feat005-contrast-<width>-<fraction>.png`. This samples three synchronized animation positions, not all independent phase combinations or the pause control, and does not establish full WCAG conformance. Full scrolling clearance, screen-reader behavior and other devices remain unverified.

## Stage 5 completion (2026-11-26)

The `ui-ux-designer` subagent reviewed the R2 build at all five widths (`docs/qa/feat-005-stage5/stage5-results.md`). Results:
- **Contrast:**
  - Pause control 6.40:1 or better.
  - Hero text at least 4.97:1 across 8 independent phase mixes and under reduced motion.
- **Motion fidelity:** passed.
- **Full scroll clearance at 768, 1024 and 1440:** passed.

The review raised these issues:
- **DES-F005-01 (blocker):** at 360 and 390 the bubble covered the pause control.
- **DES-F005-02 and DES-F005-03:** missing hover, active and pressed+hover states.
- **DES-F005-04:** the suggestion border, send icon and avatar style differ from the mockup. This is for the owner to accept or reject.
- **DES-F005-05:** the launchers overlap a division card at 360. It is pre-existing and identical on the A1 build.

DES-F005-01 to 03 were fixed in R3, and the R3 retest was a lead-session self-review (`docs/qa/feat-005-r3-retest/`):
- No pill~nudge overlap at any width; the minimum gap is 67.7 px.
- Computed states match the mockup values.

**Stage 5 status:** signed off for the sampled checks, with DES-F005-04 left for the owner. Fallback-font clearance on other platforms, real devices and screen readers remain unverified.
