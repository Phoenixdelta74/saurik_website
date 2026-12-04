# FEAT-006 — Homepage lower-section story: design specification (Stage 2)

**Role:** UI/UX Designer · **Date:** 2026-11-26 · **Status:** **Approved at Gate B (2026-11-26).** Q-1 to Q-8 resolved as recorded in task.md T-05 (Q-5: keep the 80 px gap; Q-8: designer-drawn drafts)
**Input:** [spec.md](spec.md) (Gate A approved 2026-11-26; the owner accepted D-42 and confirmed the HA-03 removal on the same day). Copy is used verbatim, and suggested changes are listed in section 11.
**Artifacts:** [mockup.html](mockup.html) (all six sections with a shell header, an opening stub, the footer and floating-control stubs) · [mockup-390.png](mockup-390.png) · [mockup-1440.png](mockup-1440.png) (full page, every section after its rise)
**Built dependencies (read-only):** FEAT-003 A1 opening (`HomepagePreview.jsx/.css`, [a1-design.md](../homepage-redesign/a1-design.md)) · FEAT-005 living background and nudge ([design.md](../living-site/design.md))
**Aligned with:** [technical-design.md](technical-design.md) LH-4 (markup contract), LH-7 (rise), LH-8 (inline SVG and register), LH-18 (design assumptions). The architect owns that document, `plan.md` and `task.md`, and I have not edited them.
**Amendment V1 (S-6 background video):** design appended at the end of this file as "Amendment V1 design". **Proposed for Gate B**; it changes nothing above until the owner approves it.

Mockup review flags: `?font=blocked` (system fallback font), `?motion=off`, `?fab=off`.

---

## 1. Story and rhythm

The lower page continues the opening's story in six beats. Each section has a different layout and background, so no single card grid repeats.

| # | Section (`id`) | Story label | Layout idea | Background |
| --- | --- | --- | --- | --- |
| S-1 | Who we work with (`who-we-work-with`) | Who it's for | Three illustrated **scenes**, one per audience. No links. | Canvas, with a hairline rule above (continues the "Why" section) |
| S-2 | Find the service you need (`service-paths`) | What we do | Two **division panels** side by side, each with a visual, a list of linked services and one action | Canvas, with white panels |
| S-3 | How we work (`how-we-work`) | How it goes | A numbered **timeline** (horizontal on desktop, vertical rail on smaller screens) | Full-bleed white band, with hairlines above and below |
| S-4 | Illustrative example (`example`) | What you end up with | Text and a **schematic diagram**, then three steps ending in a highlighted "Agreed output" | Canvas; the diagram sits on the A1 division-panel gradient |
| S-5 | About (`about-saurik-it`) | Who we are | **Editorial** layout: large signature heading, then a reading-size paragraph. Text only. | Canvas, with a hairline rule above |
| S-6 | Closing (`start-enquiry`) | Talk to us | **Dark band** with a heading, body and one white button | Full-bleed ink `#12283e`, with a soft blue and teal glow at the right edge |

**Story label (eyebrow).** Each label is a `p.lower-label` placed before the `h2`. It is never a heading. In front of the text sits a 22×3 px two-tone bar: the left half is `#2456a6` and the right half `#087f72`. This is design.md's "connection motif" linking infrastructure and software. The bar is decorative and drawn with a CSS pseudo-element. Labels contain no numbers, because S-1 must contain no digits (AC-03).

**Left edge.** Every section's content sits in the built `.wrap`. Bands (S-3, S-6) are full-bleed `section` backgrounds with `.wrap` inside, never a rounded inset box, because a box would push the `h2` off the A1 left edge (AC-20, design lesson 004). Measured `h2` left edges in the mockup are **16 / 16 / 24 / 32 / 112 px** at 360 / 390 / 768 / 1024 / 1440, equal to the `h1` and the logo, with Inter loaded and with the font blocked.

## 2. Tokens

The lower sections reuse the opening's root tokens. They add **no new colour token** except the dark-band set (marked "new").

| Role | Value | Use |
| --- | --- | --- |
| Canvas | `#f7f9f8` (`--canvas`) | Page; S-1, S-2, S-4, S-5 |
| Surface | `#ffffff` | S-2 panels, S-3 band, S-4 output step and diagram nodes, chips |
| Ink | `#12283e` (`--ink`) | Headings, item titles, output text, S-5 body |
| Muted | `#4d6071` (`--muted`) | Intros, item lines, captions, story labels (light sections) |
| Line | `#dce4e9` (`--line`) | Section rules, S-3 band borders |
| Item divider | `#e3eaee` | Between S-2 items and above S-3 outputs |
| Control border | `#c9d5dc` | S-3 step circles and connectors, S-4 label pill, S-4 step rules |
| Panel border | `#d8e4e8` | S-2 panels, S-4 nodes and output (the A1 card value) |
| Infrastructure accent | `#2456a6` (accent.blue) | S-2 panel top bar, panel icon, item icons, illustration details |
| Software accent | `#087f72` (accent.teal) | Same roles in the software panel |
| Infrastructure text | `#224c88` (`--blue`) | S-1 "IT Infrastructure" tag, chip and action text, About link, focus ring |
| Software text | `#00655c` (`--teal`) | S-1 "Software & AI" tag, software action text |
| Tints | `#edf3fd` / `#ecf6f3`, hover `#e0ebfc` / `#dcefe9` | Panel icon tile, visual frame, action fill, chip hover |
| Chip and action border | `#c5d5ed` / `#c0dcd5` | Built `.action` border values |
| **Dark band (new)** | `#12283e` background; h2 `#ffffff`; body `#c9d6e2`; label `#9fd9cf`; label bar `#7fb0ff` and `#6fd1c2` | S-6 only |
| **Dark band glow (new)** | `radial-gradient(ellipse 60% 90% at 100% 100%, rgb(8 127 114 / .30), transparent 70%)` and `radial-gradient(ellipse 45% 80% at 100% 0%, rgb(36 86 166 / .30), transparent 70%)` | Decorative, right edge only |
| **Focus on dark (new)** | `outline-color: #9fd9cf` (3 px, offset 4) | S-6 only |
| Radii | Panels 16 (≤760: 14); diagram 20 (≤760: 14); scene frames 14 (≤760: 12); nodes, output and visual frame 12/10; actions 8; chips and pills 999 | |
| Shadows | Panel and output `0 6px 16px #16385912, 0 1px 3px #1638590d` (A1 card); diagram `0 19px 43px #263b5414` (A1 panel) | |

### Contrast (WCAG relative luminance, computed)

| Pair | Ratio | Need |
| --- | --- | --- |
| Ink `#12283e` on canvas / white | 14.20 / 15.01 | 4.5 |
| Muted `#4d6071` on canvas / white / `#edf3fd` / `#ecf6f3` | 6.15 / 6.51 / 5.84 / 5.90 | 4.5 |
| Muted on scene-frame gradient stops `#e6eefb` / `#e3f1ec` (S-1 caption pill sits on white) | 5.57 / 5.60 | 4.5 |
| `#224c88` on white / `#edf3fd` / `#e0ebfc` (chips, action, link) | 8.55 / 7.67 / 7.10 | 4.5 |
| `#00655c` on white / `#ecf6f3` / `#dcefe9` | 6.96 / 6.31 / 5.82 | 4.5 |
| Accent `#2456a6` / `#087f72` on white (bars, icons) | 7.10 / 4.90 | 3 (non-text) |
| Accent `#087f72` on `#ecf6f3` (software icon tile) | 4.44 | 3 (non-text) |
| **S-6:** `#ffffff` h2 on `#12283e` | 15.01 | 3 (large) |
| **S-6:** body `#c9d6e2` on `#12283e`, and on the glow's lightest mixes `#0f424e` (teal) and `#173a6c` (blue) | 10.15 / 7.44 / 7.64 | 4.5 |
| **S-6:** label `#9fd9cf` on `#12283e` / `#0f424e` / `#173a6c` | 9.51 / 6.96 / 7.16 | 4.5 |
| **S-6:** button text `#12283e` on `#ffffff` / hover `#e8f3f0` / active `#dcefe9` | 15.01 / 13.23 / 12.4 (approx.) | 4.5 |
| **S-6:** focus `#9fd9cf` on `#12283e` | 9.51 | 3 |
| Focus `#224c88` on canvas / white | 8.08 / 8.55 | 3 |

The S-6 glow mixes were computed at the gradient's 30% alpha peak, as a worst case. Text sits to the left of the peaks. These are calculations, not sampled pixels. Stage 5 should sample the built band.

## 3. Type scale (Inter Variable; fallback "Segoe UI", system-ui)

| Element | Size / weight / line-height / tracking | Notes |
| --- | --- | --- |
| Story label | 14 / 600 / 1.3 / +0.005em (≤760: 13) | Muted on light; `#9fd9cf` on dark |
| `h2` (S-1 to S-4) | `clamp(27px, 3vw, 37px)` / 595 / 1.16 / −0.038em, `text-wrap: balance` | The built "Why" `h2`, so the page reads as one |
| `h2` S-5 (brand signature) | `clamp(36px, 4.3vw, 60px)` / 480 / 1.04 / −0.046em | Echoes the `h1` treatment |
| `h2` S-6 | `clamp(28px, 3.4vw, 44px)` / 595 / 1.16 / −0.038em, white | |
| Section intro | `clamp(16px, 1.25vw, 18px)` / 400 / 1.56, max 62ch | Muted (light), `#c9d6e2` (dark) |
| S-1 scene `h3` | 18 / 650 / 1.3 / −0.018em (≤760: 17) | |
| Panel label (D-03, D-09) | 19 / 650 / 1.25 / −0.02em | Ink |
| Coverage line (D-37, D-38) | 14 / 400 / 1.4 | Muted, with a 16 px accent icon |
| S-2 item `h3` link | 16 / 650 / 1.3 / −0.015em | Ink, with a 16 px accent arrow |
| Item line, S-1 line, S-3 description, S-4 step text | 15 / 400 / 1.5–1.55 | Muted |
| S-3 step `h3` | 18 / 650 / −0.018em | |
| S-3 output | 14 / 600 / 1.45 | Ink, with a 16 px `CircleCheck` icon |
| S-4 label pill (D-15) | 13 / 600 / 1.35 | Ink, in a white pill with an `Info` icon |
| S-4 body (D-17) | 16 / 400 / 1.56, max 52ch | |
| S-5 body | `clamp(17px, 1.4vw, 20px)` / 400 / 1.6, max 58ch | Ink (reading size) |
| S-5 location (D-41) | 15 / 600 | Ink, with a muted `MapPin` |
| Tag (S-1 division) | 13 / 650 | `#224c88` or `#00655c`, with an 8 px square swatch |
| Caption | 13 / 400 / 1.4 (S-1 pill at ≥1024: 12 / 600) | Muted |
| Buttons, chips, text link | Action 14 / 650; chip 14 / 600; S-6 button 15 / 650; About link 16 / 650 | |

`SAURIK IT` is wrapped in `.brand-name` (nowrap) wherever it appears (A1 rule). Wrap the About link's label in one `span` so the flex `gap` does not double the space before "SAURIK IT" (seen and fixed in the mockup).

## 4. Layout per section and breakpoint

Breakpoints are the built ones (1180 / 980 / 760) plus **1023**, where the lower page collapses to one column. Section padding is **88 px** (≥1024), **72 px** (761–1023) and **52 px** (≤760) top and bottom. For S-1 and S-5, the padding-top moves inside `.wrap`, below the hairline rule. Spacing within the section head: label → `h2` 12 px, `h2` → intro 14 px, head → content 44 / 36 / 28 px.

### 4.1 S-1 Who we work with

| Width | Layout |
| --- | --- |
| ≥1024 | Three equal columns, gap 32 (≤1180: 24). Each column has a scene frame (aspect 8:5, full column width: 384×240 at 1440, 304×190 at 1024), then 18 px, the tag, the `h3` and the line. The IL-03 "Example interface" caption is a white pill inside the frame's bottom-left corner (10 px inset). Keeping it inside the frame keeps the three text blocks aligned. |
| 761–1023 | One column of rows, gap 28. Each row has a 208×130 frame on the left, a 24 px gap, then the text. The caption sits under the frame as plain 13 px text. |
| ≤760 | Rows with a **96×96** square thumbnail (the SVG is centre-cropped, so the subject stays in the middle 200 px of the 320 px artwork), a 16 px gap, then the text. The row is compact, so S-1 stays short on mobile (R-6). |

S-1 groups are a `ul` of `li`. Each has a `figure` (illustration, plus the caption for IL-03), a tag, an `h3` and a `p`. There are no links and no digits.

**Division tags (my addition, flagged at Gate B, Q-1).** Groups 1 and 2 show "IT Infrastructure" and group 3 shows "Software & AI". These reuse the approved D-03 and D-09 strings, so the colour coding is also given in text. AC-03 still holds, because the tags contain no digits, no links and none of the banned words.

### 4.2 S-2 Find the service you need

| Width | Layout |
| --- | --- |
| ≥1024 | Two panels, equal height (grid stretch), gap 32 (≤1180: 24). Panel padding 28 (≤1180: 24). The panel action is pushed to the bottom, so both actions share a baseline. At 1440 each panel measures 592×958. The infrastructure panel has some white space above its action because it has four items against six; this is accepted, so the actions align. |
| 761–1023 | Panels stacked at full width (720 at 768), infrastructure first. |
| ≤760 | Stacked, padding 20/18, radius 14. Each panel is about 850–1010 px tall at 360–390 px. |

**Panel anatomy (top to bottom).**

1. A **4 px top border** in the division accent. This is the accent AC-04 measures: `border-top-color` computes to `#2456a6` or `#087f72`.
2. A **head row**. On the left, a 40×40 tile with a tint fill and an accent icon (Lucide `Monitor` or `Code2`, 22 px; the same icons as the A1 cards). On the right, the label (D-03 or D-09) with the coverage line under it (D-37 with `MapPin`, D-38 with `Globe`).
3. A **visual**: IL-04 or IL-05 in a frame with a tint fill, a 1 px `#dfe8ec` border and radius 10, aspect 560:220. IL-05 has the caption "Example interface" 8 px below it.
4. An **item list** (`ul`). Each item is a two-column grid: a 28 px icon column, then the text column with the `h3` link and the line. Items are separated by 1 px `#e3eaee` dividers.
   - Infrastructure icons: `Cctv`, `Monitor`, `Server`, `Wrench`.
   - Software icons: `ChartLine`, `Sparkles`, `Workflow`, `AppWindow`, `Globe`, `Smartphone`.
   - All are 18 px, in the accent colour, with `aria-hidden`. No network, router, wifi or cable icons.
5. **CCTV item only.** Two **chips** below the line: "For my home" (`House` icon) and "For my business" (`Building2` icon). Chips have their own 44 px targets. They sit side by side, and wrap to two rows when the text column is narrower than about 310 px (≤390).
6. The **panel action** (D-08 or D-11). It is inline (not full width), so it stays clear of both floating controls at mid-viewport.

**Link grouping.** Each `h3` contains exactly one link: the service name plus an arrow. The line under it is plain text. On the CCTV item, the chips are the only other links, and they carry the D-39 names. In each panel the tab order is: CCTV title, home chip, business chip, computers, servers, AMC, panel action. Then the six software titles and the software action follow. I measured this order in the mockup: 16 lower-section tab stops from the first S-2 link to the S-6 button.

### 4.3 S-3 How we work

| Width | Layout |
| --- | --- |
| ≥1024 | Split head: label and `h2` on the left (5fr); the intro on the right (6fr), aligned to the bottom, gap 48. Below, an `ol` with **four columns**, gap 28. Each step has a 44 px circle with the step number (14 / 700, tabular numerals, white-on-canvas fill `#f7f9f8`, 1 px `#c9d5dc` border). A 1 px `#c9d5dc` connector runs from 8 px right of the circle into the next column. Then `h3` (18 px top margin), the description, and the output block (top divider, `CircleCheck` icon, ink 14/600). |
| ≤1023 | Head stacks. The `ol` becomes a **vertical rail**: a 44 px number column and a content column, gap 20. A 1 px rail runs from under each circle to the next step. Steps are separated by 28 px. |

The visible number is the circle. The `h3` may carry a visually hidden "Step 01:" prefix, or the number may stay as visible text in the `li` (the architect's choice). Either way, AC-12 requires the number to be visible text, and the circle text satisfies that. The output icon is ink, not a division colour, because the process applies to both divisions.

### 4.4 S-4 Illustrative example (D-42 wording)

| Width | Layout |
| --- | --- |
| ≥1024 | Two columns (5fr / 7fr, gap 56, vertically centred). Left: story label, then the **D-15 pill** (16 px below), the `h2` (14 px below), and D-17. Right: the **diagram** on the A1 gradient panel (padding 28, radius 20). It holds three white **nodes** (radius 12) in a row with `ArrowRight` connectors between them. Each node has an IL-06 glyph (max 120 px wide, 3:2) above an HTML label: "Cameras", "Recorder or server", "Permission-aware dashboard". Below, at full width (48 px gap), the three D-42 steps form an `ol` in three columns. "Requirement" and "Possible scope" have a top rule. **"Agreed output"** is the story's payoff: a white raised card with a 3 px blue-to-teal top bar and ink text. |
| 761–1023 | One column: text, diagram (nodes still in a row at 720 px), then steps in three columns. |
| ≤760 | The diagram nodes **stack vertically** as rows (72 px glyph, then the label), with the arrows rotated to point down. The steps stack, and the output card is padded 18. |

The node labels are HTML text, and AC-13 item 4 holds: S-4 has no digits. The D-15 pill is a `p`, not a heading, so the heading order stays label, pill, `h2`.

### 4.5 S-5 About

| Width | Layout |
| --- | --- |
| ≥1024 | Two columns (5fr / 7fr, gap 64). Left: label, the **signature `h2`** (60 px at 1440), and the location line (D-41) 22 px below it with `MapPin`. Right: the body (D-20 followed by D-40 as one paragraph) at reading size, max 58ch, offset 34 px down so its first line sits near the heading's second line. Then the "About SAURIK IT" link (`#224c88`, arrow) 18 px below. |
| ≤1023 | Stacked: label, `h2`, location, body (24 px gap), link. |

S-5 has no image (Q4 and AC-25 item 6). Its distinct look comes from the large type.

### 4.6 S-6 Closing

| Width | Layout |
| --- | --- |
| ≥1024 | Full-bleed dark band. Grid 7fr / 4fr, gap 48, aligned to the bottom. Left: label, `h2` and body. Right: the **white button** "Discuss your requirement" (min height 52, padding 0 20, radius 8, `ArrowRight`), right-aligned. |
| 761–1023 | Stacked; the button is left-aligned at its natural width. |
| ≤760 | Stacked; the button is **full width** (328 at 360) with the arrow at its right end. |

**Footer join.** The built footer keeps `mt-20` (80 px). Below the band there is therefore an 80 px canvas strip before the white footer. The shell is out of scope (A-6), so the mockup shows this as built. A flush join would need a preview-only change to the footer class (Q-5).

### 4.7 Measured section heights (mockup, Inter loaded, px)

| Width | S-1 | S-2 | S-3 | S-4 | S-5 | S-6 | Overflow |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 360×640 | 934 | 2204 | 1245 | 1226 | 610 | 392 | 0 |
| 390×844 | 862 | 2185 | 1199 | 1141 | 545 | 392 | 0 |
| 768×1024 | 779 | 2194 | 971 | 832 | 453 | 351 | 0 |
| 1024×768 | ≈717 | 1409 | 610 | 664 | 409 | 351 | 0 |
| 1440×900 | ≈757 | 1322 | 605 | 662 | 433 | 378 | 0 |

The values come from the first measurement pass. At 1024 and 1440, S-1 shrank by about 26 px after the caption moved into the frame. The ≈ values are from the font-blocked rerun, which applies the same layout. Horizontal overflow was 0 at every width in Inter, font-blocked and reduced-motion modes.

`h2` line counts (Inter):

| Width | S-1 | S-2 | S-3 | S-4 | S-5 | S-6 |
| --- | --- | --- | --- | --- | --- | --- |
| 360 | 1 | 1 | 2 | 3 | 2 | 2 |
| 768 | 1 | 1 | 1 | 1 | 1 | 1 |
| 1440 | 1 | 1 | 2 | 3 | 2 | 2 |

The font-blocked counts are identical.

## 5. Component states

| Element | Default | Hover (`hover: hover` only) | Active (pressed) | Focus-visible | Other |
| --- | --- | --- | --- | --- | --- |
| S-2 item title link | Ink text with an accent arrow; no underline | 1 px underline in the accent colour, offset 4; arrow `translateX(3px)` | Text changes to the text accent (`#224c88` / `#00655c`) | 3 px `#224c88` outline, offset 4 (built ring) | Target ≥44 px tall (inline-flex, min-height 44) |
| CCTV chips | White fill, `#c5d5ed` border, `#224c88` text and icon | Fill `#edf3fd` | Fill `#e0ebfc` | Built ring | 44 px tall; width 138 / 161 px |
| Panel action (D-08, D-11) | Built `.action` look: tint fill, border, text accent; height 48 | Fill `#e0ebfc` / `#dcefe9` | Hover fill, border in the accent colour, `translateY(1px)` (no-preference only) | Built ring | Inline width (238–240 px) |
| About link | `#224c88`, 16/650, arrow | Underline; arrow `translateX(3px)` | `#1b3d6e` | Built ring | Height 44 |
| S-6 button | White fill, ink text | Fill `#e8f3f0`; arrow `translateX(3px)` | Fill `#dcefe9`, `translateY(1px)` (no-preference only) | 3 px **`#9fd9cf`**, offset 4 | Height 52 |
| Story labels, tags, captions, S-1 scenes, S-3, S-4 steps, diagram | Static | None (not interactive; no hover lift, so they do not look clickable) | — | — | — |

- **Visited:** same as default (navigation links).
- **Loading:** not applicable. All content is static, pre-rendered HTML.
- **Empty:** not applicable. All copy is required data. A missing value fails the AC-17 check rather than rendering an empty item. A missing or unregistered illustration renders **no figure**. The text block then takes the full width at ≥1024, or the row loses its thumbnail at smaller widths, and the section stays complete (FR-19, LH-8).
- **Error:** none on the page. Enquiry outcomes belong to `/contact`. S-6 copy (D-23) says that a draft is prepared.
- **Transitions:** colour, background and border transitions last 150 ms ease-out. Arrow nudges and the press transform appear only under `prefers-reduced-motion: no-preference`. With reduced motion, colours still change instantly and nothing moves.
- **Lesson 008:** the rise animates the `.wrap`, never a link, and it has `fill: none`. The press transforms on buttons are therefore never overridden after the rise ends.
- **Forced colours:** hide the illustration figures (S-1 frames, S-2 visual frames, S-4 node glyphs) and their captions. Keep all text, the node labels and the arrows (`currentColor`). The S-1 rows collapse to text only. Links keep their system colours, and the ring uses the system colour.
- **Print:** hide the illustrations and print the text. The S-6 band prints with the browser's background setting; no special rule is needed.

## 6. Motion: one rise per section (Q7 B)

The mechanism follows the architect's LH-7 (Web Animations). **There is no start state in HTML, CSS, attributes or React state.**

| Property | Value |
| --- | --- |
| Target | The section's `.wrap` (marked `data-rise`). Never the `section` itself, so full-bleed backgrounds (S-3, S-6) stay put and no seam opens above a band. |
| Keyframes | `transform: translateY(16px)` → `none`. Opacity is never animated. |
| Distance / duration / easing | **16 px** (cap 24) / **200 ms** (cap 220) / `cubic-bezier(0.2, 0, 0, 1)` (fast start, gentle settle) |
| Fill | `none`. `getAnimations()` is empty about 200 ms later. |
| Trigger | `IntersectionObserver`, `threshold: 0`, no root margin. It fires when the first pixel enters. The observer's first callback records the state at load: sections already intersecting are unobserved and never animate. |
| Once | `unobserve` before playing. Scrolling back does not replay. |
| Stagger | None. One rise per section, not per child. |
| Guards | No IntersectionObserver, no `Element.animate`, or `prefers-reduced-motion: reduce` (checked at load **and** again before each play): nothing happens. With JS off, the pre-rendered final layout is all there is. |

Verified on the mockup at 1440×900 (headless Chrome over CDP):

- At load, every `[data-rise]` computes `transform: none`.
- On scrolling to S-2, one animation runs: duration 200, keyframes on `transform` only, opacity 1.
- One second later, `getAnimations()` is empty and the transform is `none`.
- Scrolling away and back does not replay it.
- CLS over a full scroll was **0.0015**.
- Under emulated reduced motion, `document.getAnimations()` was empty at all five widths.

**Hypothesis:** a 16 px, 200 ms rise reads as "the story continuing" without slowing readers down. Owner feedback at Gate B is the only evidence available before any rollout.

## 7. Floating controls and the nudge

- **Footprint (built, DEF-08):** 52 px circles at 16 px offsets (≤767) or 24 px (≥768), bottom-left (AI) and bottom-right (WhatsApp). They are hidden at `scrollY ≤ 48`. The footer reserves `--fab-clearance` (84 / 92 px).
- **AC-22 (action at mid-viewport):** every lower action sits at least 230 px above the controls when centred, even at 360×640 (centre 320 against the control top 572). In the mockup at 390, the panel actions start at x = 35. They lie in the AI launcher's column only when scrolled to the bottom 84 px of the viewport, which is transient and clears with scroll.
- **S-6 full-width button (≤760):** the button spans the launcher columns. When it is the last thing on screen at the page end, the footer's 80 px margin and its clearance padding keep it above the controls. At the band's own bottom position mid-scroll, the overlap is transient.
- **Nudge (FEAT-005):** up to 336×235 px above the AI launcher, for up to 20 s. Following LH-18 item 5 / G-4, add `data-nudge-avoid` to the **S-6 button only**, so the nudge defers rather than covering the page's main call to action. S-2 chips and actions are not added; this keeps the nudge eligible across most of the page. Owner decision: Q-4.
- **Stage 5 must measure:** control and nudge intersection with every lower action at mid-viewport and at the page end, at all five widths, on the built page (design lesson 005). The mockup's control stubs are static and do not run the reveal or nudge logic.

## 8. Illustrations (type B, inline SVG; register ids per LH-8)

### 8.1 Art direction

- **Style:** flat line illustration, like a technical sketch. Strokes are 2 px at viewBox scale (1.5 px for detail), ink `#12283e`, with round caps and joins. Fills are white, canvas `#f7f9f8`, hardware tint `#dbe6f7`, software tint `#ecf6f3`, and `#9fb2c2` for ground lines and placeholder bars.
- **Accent rule:** only small details carry the division accent, such as a lens, a status dot, a chart line or a primary button. Infrastructure scenes use blue `#2456a6`; software scenes use teal `#087f72`. A faint field-of-view wedge (`#2456a6` at 8–10% alpha) signals camera coverage.
- **Never:**
  - text or glyphs that read as letters or numbers (placeholder bars only)
  - people, faces, brands or logos
  - identifiable buildings
  - network racks, cables or connecting lines between equipment (these would imply networking)
  - cloud shapes
  - Saurik Track, Arthos or chatbot screens
  - charts with axes or values that read as results
- **Production rules:**
  - Inline `<svg>` components with no `id` attributes, `viewBox` plus `width` and `height` set, and CSS `width: 100%; height: auto`.
  - Each SVG is ≤30 KB serialized. The mockup drafts are about 1.5–3 KB each.
  - Meaningful images use `role="img"` and `aria-label` from the register. Decorative ones use `aria-hidden="true"` and `focusable="false"`.
  - Captions and labels are HTML with a class, for example `.lower-caption`. The preview test bans the string `figcaption` in the CSS (technical-design table row 21), so style captions by class.
- The mockup's inline SVGs are **drafts** that show composition and colour. Final artwork may refine the details, but must keep the subject, the palette and the "never" list. The designer reviews it again at Stage 5.

### 8.2 Specification per illustration

| Id | Section | Subject and composition | Colours | viewBox / displayed size | Alt text (D-43, Draft) | Caption |
| --- | --- | --- | --- | --- | --- | --- |
| IL-01 | S-1 group 1 | **Home entrance.** Simple house front (gable roof with a tint fill, a door with a tint fill, one window). A bullet camera is wall-mounted above and right of the door, with a faint coverage wedge towards the door. An intercom panel (speaker lines, blue call button) is beside the door, and there is a small plant. The subject sits in the centre 200 px for the square crop. | Ink, white, `#dbe6f7`, blue details, teal plant | 320×200 / 384×240 (1440), 304×190 (1024), 208×130 (768), 96×96 crop (≤760) | "Illustration of a home entrance with a CCTV camera on the wall and an intercom panel beside the door" | None |
| IL-02 | S-1 group 2 | **Shop or office desk.** A desk with a desktop monitor (abstract bars on the screen) and a keyboard. A small tower computer sits under the desk. A ceiling dome camera is in the top-right corner with a faint wedge. A plant is on the desk. There is no shop signage and no products with labels. | As IL-01 | As IL-01 | "Illustration of an office desk with a desktop computer and a CCTV camera in the ceiling corner" | None |
| IL-03 | S-1 group 3 | **Browser window and phone.** A browser with three window dots, a sidebar of bars, an abstract trend line in a panel, and two placeholder cards. A phone overlaps it at the right, with a header block, list bars and a teal primary button. There are no words and no numbers. | Ink, white, `#ecf6f3`, `#f7f9f8`, teal details | As IL-01 | "Illustration of a browser window and a phone showing a generic app layout" | **Example interface** (a UI visual, spec 5.2 item 3) |
| IL-04 | S-2 infrastructure panel | **Equipment line-up.** Three soft tint discs on a ground line, each holding one object: a wall-bracket bullet camera with a blue lens; an intercom unit (camera dot, speaker grille, blue call button); a **tower** server (drive-bay lines, blue and teal status dots, feet). There are **no lines between the objects** and no rack. | Ink, white, `#dbe6f7`, blue details | 560×220 / panel inner width (528 at 1440, 290 at 360) | "Line illustration of a CCTV camera, an intercom unit and a tower server" | None |
| IL-05 | S-2 software panel | **Example interface.** An app window with a sidebar, a main panel showing a teal trend line and a soft area fill (no axes, no values), and a three-step workflow column. The middle step is highlighted with a person glyph and a check, standing for the human review step. This visual echoes the agentic AI line ("scoped permissions and human review") without claiming anything. | Ink, white, `#ecf6f3`, `#f7f9f8`, teal | 560×220 / as IL-04 | "Generic dashboard with a trend chart and a workflow that pauses at a human review step" | **Example interface** |
| IL-06 | S-4 diagram | **Three node glyphs, registered as one entry.** (a) two small bullet cameras; (b) a two-unit recorder or server box with status dots; (c) a dashboard window with a teal line and a padlock badge for "permission-aware". The labels are HTML and the arrows are Lucide `ArrowRight`. The whole diagram sits under the D-15 label. | Ink, white, blue and teal details | 120×80 each / up to 120 px wide (≥761), 72 px (≤760) | Decorative (`aria-hidden`): the HTML node labels and the D-42 steps carry the meaning | None. The D-15 pill labels the section as illustrative (spec 5.2 item 3). |

**Note on the architect's defaults:** LH-8 proposed decorative `alt=""` for IL-01 to IL-03. I recommend short descriptions instead.

- IL-03 carries a visible caption, and a captioned image should be exposed.
- IL-01 and IL-02 add detail that the `h3` does not state (a camera above the door; a corner camera).
- The cost is one short phrase per group.

If the owner prefers a quieter screen-reader pass, IL-01 and IL-02 can become decorative without layout changes.

**IL-06 deviation:** LH-8 assumed one `<svg>` per id. IL-06 is three small SVGs plus HTML labels, so the labels can reflow (horizontal at ≥761, vertical below). Register it as one entry ("S-4 diagram node glyphs"), with three parts in one component.

### 8.3 Register entries (proposed values for `HOMEPAGE_LOWER_IMAGE_REGISTER`)

Each entry is: id as above, `type: 'B'`, `source: 'original, SAURIK IT'`, `author: 'SAURIK IT (designer agent draft, FEAT-006)'`, `licence: 'original work; no third-party assets'`, `date: '2026-11-26'`, `permittedUse: 'homepage preview and site use'`, section as above, alt and caption as above.

Commissioning an external illustrator to finish the artwork would be a purchase, which needs owner authorisation (spec 5.2 item 1). The drafts can ship as they are.

## 9. Accessibility checklist (designer's part)

- **Headings:** one `h1` (opening), then the six lower `h2`s, with `h3`s inside. Story labels, the D-15 pill, tags, the location and captions are `p` or `span` elements. No level is skipped.
- **Targets:** every lower link is at least 44 px tall: item titles 44, chips 44, actions 48, About link 44, S-6 button 52. These values were measured in the mockup at all five widths.
- **Names:** the CCTV chips use the D-39 names. Each visible label is contained in its name (2.5.3). Panel labels are plain text, not headings. If the architect wants named regions, use `section` and `aria-labelledby`; a `div` with `aria-labelledby` has no effect, so I removed it from the mockup.
- **Colour is never the only cue:** division tags in S-1; panel labels and coverage lines in S-2; text icons differ per item.
- **Reflow:** no horizontal overflow at 360 with Inter or the fallback font. The S-1 thumbnail rows and the S-4 vertical diagram avoid narrow multi-column text.
- **Not verified here:** screen-reader speech, 200% zoom and 320 px reflow, Firefox and Safari, mobile platform fonts, and forced-colours rendering (the rule is specified, not rendered).

## 10. Verification performed on the mockup (Stage 2; not a substitute for Stage 5)

The mockup was served locally and checked with headless Chrome 158 over CDP at 1× density, at 360×640, 390×844, 768×1024, 1024×768 and 1440×900. Each width was checked in three modes: Inter loaded, `*.woff2` blocked, and emulated `prefers-reduced-motion: reduce`.

- Overflow was 0 in all 15 runs.
- `h2` left edges were 16 / 16 / 24 / 32 / 112, equal to the `h1` and the logo.
- No lower link was under 44 px tall.
- The lower `h2` font family resolved to "Inter Variable" when the font was loaded, and to "Segoe UI" when it was blocked.
- Keyboard, at 390: Tab visited the 16 lower links in reading order, each `:focus-visible` with a 3 px solid ring. The ring was `#224c88` on the light sections and `#9fd9cf` on S-6.
- Motion: see section 6.
- Visual review of the full-page screenshots and of crops at 390 (S-1, S-2, S-4, S-6) and 1024 (S-1, S-3) led to two fixes:
  - The IL-03 caption pushed the third S-1 text block 20 px lower. It now sits as a pill inside the frame at ≥1024.
  - A doubled gap appeared in "About SAURIK IT". It is now a single label span.

**Not verified:** the built application, real floating-control and nudge behaviour, sampled pixel contrast, forced colours, print, devices and screen readers.

## 11. Copy and design questions for Gate B

**Copy (presented in context in the mockup; all used verbatim):** D-26 to D-40 and D-43 (my alt text and captions in section 8.2) are Draft. D-41 is approved. D-42 has been accepted and is shown in S-4.

**Suggestions (not applied):**

- **S-1 tags.** Show "IT Infrastructure" and "Software & AI" above the S-1 groups, reusing approved D-03 and D-09. The tags give the division in text as well as colour.
- **S-3 output label.** Each step's output is marked by a check icon only, as in today's `ProcessTimeline`. A visible word such as "You receive:" before each output would make it clearer for sighted readers. This would be new copy, so it is not applied.
- **D-36 vs D-38.** The two lines repeat "across India and worldwide ... delivered remotely" within one scroll. This is acceptable as reinforcement. A shorter D-38 ("Delivered remotely, across India and worldwide.") would read less like a repeat. It is not applied, and AC-06 and AC-16 hold either way.

**Design decisions for the owner:**

1. **Q-1 S-1 division tags.** Keep them (recommended) or remove them?
2. **Q-2 Illustration alt text.** Use descriptive alts for IL-01 to IL-03 (recommended), or make IL-01 and IL-02 decorative (the architect's default)?
3. **Q-3 IL-06 as three glyphs plus HTML labels** (one register entry), so the diagram reflows vertically on mobile. Accept?
4. **Q-4 Nudge avoidance.** Add the S-6 button only (recommended, matches architect G-4), or also the S-2 panel actions?
5. **Q-5 Footer join.** Accept the built 80 px canvas gap between the dark band and the footer (shown in the mockup), or authorise a preview-only footer class with no top margin (a shell change outside A-6)?
6. **Q-6 Equal-height S-2 panels.** Accept the white space in the infrastructure panel at ≥1024 so the two actions align (recommended), or let the panels take their natural heights?
7. **Q-7 Software panel action destination (A-5).** Keep `custom_apps` (recommended: the label "Discuss a software project" matches it), or use `not_sure`?
8. **Q-8 Illustration finish.** Ship the designer-drawn drafts (cost-free, refinable), or commission an external illustrator (a purchase, needs separate authorisation)?

## 12. Hypotheses

- **Hypothesis:** scene illustrations in S-1 help visitors "see themselves" faster than text alone. Measurable only after any rollout, through service-link click-through (spec section 1).
- **Hypothesis:** the dark closing band reads as a clear end-of-story invitation without competing with the opening's two actions.
- **Hypothesis:** placing "Agreed output" in a raised card makes the example's payoff obvious without implying a real project. Owner judgement at Gate B.

## 13. Handoff

- **Architect:** the markup contract (LH-4), the ids and `data-rise` are adopted unchanged. There are three deviations for LH-18:
  - IL-06 is three glyphs (Q-3).
  - Alts are descriptive (Q-2).
  - S-1 has tags (Q-1).
  Please fold the token and breakpoint values from sections 2–4 into the CSS block plan. The mockup class names map as follows:

  | Mockup class | Build class |
  | --- | --- |
  | `.hp-lower` | `.homepage-preview-opening .lower` |
  | `.lsec` | `.lower-section` |
  | `.eyebrow` | `.lower-label` |
  | `.panel--hw` / `.panel--sw` | `.lower-panel--hardware` / `--software` |
  | `figcaption` selectors | `.lower-caption` |
- **Developer (after Gate B):** build from this document. Treat the mockup as visual reference only. Copy every string from `src/data/`, not from the mockup HTML.
- **QA:** the rise target is the `.wrap` inside each section. Check `getAnimations()` on that element, or on the section with `{ subtree: true }`.
- **Stage 5 (designer):** on the served flag-on build at all five widths, check:
  - left edges
  - computed font (`CSS.getPlatformFontsForNode`)
  - the type scale and colours in sections 2–3
  - all states in section 5
  - the rise values in section 6
  - floating-control and nudge clearance in section 7
  - sampled S-6 contrast
  - illustration content against the "never" list

---

# Amendment V1 design — S-6 background video

**Status:** **Proposed for Gate B.** UI/UX Designer, 2026-11-26 (task.md T-V1-02, designer part).
**Input:** spec.md "Amendment V1" (Gate A approved 2026-11-26: VQ-1 to VQ-6, VQ-8 and VQ-9 as recommended; VQ-7: the visible Gemini watermark must never be visible). The architect's parallel draft, technical-design.md LH-V1 (markup contract LH-V1-4, states LH-V1-6, style rules and CSS bans LH-V1-8), was read but not edited. Class names below follow LH-V1-4.
**Artifacts:**
- [mockup-v1.html](mockup-v1.html): mockup.html with only S-6 changed. Review flags: `?v1=poster | gradient | nomedia | failed | blocked | loading | paused`, `?seek=<s>`, `?src=mp4`, `?overlay=light`, plus the existing `?font=blocked`, `?motion=off`, `?fab=off`. It must be served over HTTP with Range support (seeking), not opened as a file.
- [mockup-v1-1440.png](mockup-v1-1440.png): S-6 at 1440×900, frozen at 8.5 s (the brightest sampled frame).
- [mockup-v1-390.png](mockup-v1-390.png): S-6 at 390×844 (still-image state).
- [mockup-v1-1440-paused-focus.png](mockup-v1-1440-paused-focus.png): the control pressed (remembered pause) and focused by Tab from the S-6 button.

## V1-1 Visual intent

The video is a **slow texture under a dark band**, not a picture. Its strands show as soft blue-grey light, strongest behind the right half. The white **Discuss your requirement** button stays the brightest and most solid shape in the band at every frame. The left text column stays almost as dark as the Gate B band. Nothing about S-6's copy, layout, heights, button or rise changes.

## V1-2 Layer stack

From back to front, inside `section.lower-closing` (unchanged `#12283e` background and right-edge glow, V-A3):

| z | Layer | Spec |
| --- | --- | --- |
| 0 | `.closing-media` | `position: absolute; inset: 0; overflow: hidden; pointer-events: none; aria-hidden="true"` |
| 0.1 | Poster (`picture` → `img.closing-media__poster`) | `position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 100% 50%` |
| 0.2 | `video.closing-media__video` | Same box and fit as the poster. `visibility: hidden` until the first `playing` event (LH-V1-4 rule 6). No opacity fade (see V1-5). |
| 0.3 | `.closing-media__overlay` | The overlay in V1-3. Present in the server HTML, so it also covers the no-JS poster. |
| 1 | `.wrap` | `position: relative; z-index: 1` (content unchanged) |
| 2 | `.closing-video-toggle` | V1-8 |

No `mix-blend-mode`, `filter`, `@keyframes`, `will-change` or `infinite` is needed (LH-V1-8 bans hold).

## V1-3 Overlay

```css
/* ≥1024 px: text column (to ~60 % of the band) at 0.84, right side at 0.76 */
.closing-media__overlay { position: absolute; inset: 0; background:
  radial-gradient(ellipse 60% 90% at 100% 100%, rgb(8 127 114 / .22), transparent 70%),
  radial-gradient(ellipse 45% 80% at 100% 0%, rgb(36 86 166 / .22), transparent 70%),
  linear-gradient(90deg, rgb(21 47 71 / .84) 0%, rgb(21 47 71 / .84) 62%, rgb(24 51 77 / .76) 74%, rgb(24 51 77 / .76) 100%); }
/* ≤1023 px: stacked layout, text spans the band width, so one flat 0.84 layer */
@media (max-width: 1023px) { .closing-media__overlay { background:
  radial-gradient(ellipse 60% 90% at 100% 100%, rgb(8 127 114 / .22), transparent 70%),
  radial-gradient(ellipse 45% 80% at 100% 0%, rgb(36 86 166 / .22), transparent 70%),
  linear-gradient(rgb(21 47 71 / .84), rgb(21 47 71 / .84)); } }
```

**Why these values.**

- **Ink-compensated colour (VR-9).** The clip's background is near-black (median about `0 5 15`), not the band's `#12283e`. Each overlay stop uses the colour `c = (ink − clip black × (1 − α)) / α`: `rgb(21 47 71)` at 0.84 and `rgb(24 51 77)` at 0.76. The clip's dark areas therefore composite to the band's ink without a blend mode (measurements in V1-5).
- **Alpha.** The 0.84 text-column value is set by the story label `#9fd9cf`. It needs a background luminance of 0.098 or less for 4.5:1, and the clip reaches near-white (luminance 0.79 to 0.94) somewhere in every 64 px column during the loop. A flat 0.77 is the theoretical floor against pure white, and 0.84 adds margin for encoder and browser differences. The 0.76 right side is set by the S-6 focus ring `#9fd9cf` around the button (3:1) and the control border.
- **Glow.** The Gate B right-edge glow is repeated inside the overlay at 0.22 (Gate B: 0.30 on the section), so the band keeps its blue-teal edge over the video.
- **Stops are percentages.** The 7fr text column ends at 59 % (1440) and 60 % (1024) of the band. The ramp from 62 % to 74 % sits in the grid gap, before the button column (75 % at 1440, 72 % at 1024).

**Lighter option tested and rejected.** 0.78 / 0.70 (`?overlay=light`) fails AC-V1-07: label box minimum 4.30 (768), 4.46 (1024) and 4.48 (1440). A more visible video would need lighter S-6 text tokens, which I do not recommend (DQ-V1-2).

## V1-4 Measured contrast (AC-V1-07 method, on the mockup)

**Method.** I used headless Edge 158 over CDP at 1× density. S-6 was scrolled to the middle of the viewport and the floating stubs were hidden. The label, `h2`, body text and label bar were made transparent, and the button and control were hidden. I then seeked `currentTime` to every 0.5 s from 0 to 19.5 (40 samples), waited for the frame and took a screenshot. For each check, I took the lightest pixel by luminance:

- each text element's box (`getBoundingClientRect`, as AC-V1-07 reads it) and its tighter text-line box;
- a 4 px ring outside the button and outside the control;
- the focus-ring band: 4 to 7 px outside the button, and 3 to 6 px outside the control.

I ran this separately for the WebM (VP9) and the MP4 (H.264) file. Widths: 768×1024, 1024×768 and 1440×900. Values are the worst sample over the loop, with the time where it occurred.

| Check (need) | 768 WebM | 768 MP4 | 1024 WebM | 1024 MP4 | 1440 WebM | 1440 MP4 |
| --- | --- | --- | --- | --- | --- | --- |
| Label `#9fd9cf`, element box (4.5) | **5.32** @8.5 | 5.36 @8.5 | 5.40 @1.5 | 5.44 @12 | 5.48 @1.5 | 5.51 @13.5 |
| `h2` `#ffffff`, element box (4.5) | 8.32 @3.5 | 8.30 @14 | 8.54 @3.5 | 8.40 @5 | 8.50 @5 | 8.40 @5 |
| Body `#c9d6e2`, element box (4.5) | 5.56 @16 | 5.57 @10 | 5.76 @5 | 5.75 @5 | 5.81 @11 | 5.82 @12 |
| Button white fill vs 4 px ring (3) | 8.66 | 8.63 | 6.14 | 6.15 | 6.16 | 6.20 |
| Button focus ring `#9fd9cf` (3) | 5.45 | 5.39 | **3.90** @8.5 | 3.93 | **3.88** @5 | 3.89 |
| Control border `#c9d6e2`, default (3) | 5.65 | 5.55 | 4.49 | 4.50 | 4.47 | 4.47 |
| Control border `#9fd9cf`, pressed (3) | 5.29 | 5.20 | 4.21 | 4.21 | 4.19 | 4.19 |
| Control focus ring `#9fd9cf` (3) | 5.29 | 5.27 | 4.16 | 4.16 | 4.23 | 4.19 |

Text-line boxes are equal or higher. For example, the label line box is 5.63 to 6.64 against 5.32 to 5.51 for the element box.

**Worst case overall:** text **5.32:1** (label, 768, 8.5 s); non-text **3.88:1** (button focus ring, 1440, 5 s). Every check passes on every sample.

**Still states** (AC-V1-07 item 5; one sample each, all five widths):

| State | Label | `h2` | Body | Button fill | Button focus |
| --- | --- | --- | --- | --- | --- |
| Poster + overlay (360 / 390 / 768 / 1024 / 1440) | 6.03 / 6.03 / 5.46 / 7.02 / 8.49 | ≥ 8.62 | 5.60 / 5.68 / 5.85 / 8.55 / 9.30 | ≥ 6.84 | ≥ 4.45 |
| Gradient + overlay, poster blocked (same widths) | ≥ 7.68 | ≥ 12.35 | ≥ 8.26 | ≥ 11.19 | ≥ 7.04 |

**Control fills (computed, not over video):** white label and icon on `#0c1f33` 16.67, hover `#1d3a57` 11.70, active `#24476b` 9.60, pressed `#15403f` 11.43, pressed hover `#1b514f` 8.99, pressed active `#1f5755` 8.23. The button text figures are unchanged from Gate B (15.01 / 13.23 / 12.4).

**AC-V1-08 (judgement, for stage 5):** in [mockup-v1-1440.png](mockup-v1-1440.png), taken at the brightest sampled frame, the white button is still the most prominent element in the band. The strands behind it read as texture.

## V1-5 Seam and state changes (VR-9)

Band pixels were sampled in dark areas (corners, the left edge and below the text) at 1440:

| State | Sampled RGB |
| --- | --- |
| Gate B band (`?v1=nomedia`) | `18 40 62` (`#12283e`) |
| Poster + overlay | `17–23, 39–46, 59–67` |
| Video + overlay, 0 s and 7.5 s | `17–20, 39–45, 59–67` |
| Gradient + overlay (poster blocked) | `20–21, 45–46, 69–70` |

- **No seam inside the band.** The media covers the whole band (`inset: 0`, `cover`), and its dark areas land on the band's ink. The only edges are the band's own top and bottom, against canvas, as at Gate B.
- **The poster-only failure state** (poster blocked) is 2 to 8 levels lighter than the Gate B band, because the overlay colour is tuned for the clip. This is not visible as an edge, because it covers the whole band, and it still passes contrast with the widest margins. Accepted (no question).
- **Poster to video switch.** The poster matches the clip's frame at about 0.5 s (mean squared error 10 against more than 100 for every other frame, from all 478 frames at 24 fps). Playback starts at 0 s, so the switch is a 0.5 s jump in a slow, dark clip and needs no fade. This agrees with LH-V1-4 rule 6.
- **Pause.** The video is frozen on its current frame, not swapped back to the poster (DQ-V1-1). Swapping would jump from a bright mid-loop frame to the dim poster every time a visitor pauses or scrolls away.

## V1-6 Framing (`object-fit: cover; object-position: 100% 50%` at every width)

The clip is 1280×400. Right-anchored framing keeps the bright core on the right, behind the button column and away from where the text starts. The left crop removes calm strands only.

| Width × band height | Scale | Visible part of the 1280×400 frame |
| --- | --- | --- |
| 1440 × 378 | 1.125 (1440×450) | Full width; 36 px cropped top and bottom |
| 1024 × 351 | 0.877 (1123×351) | x 113–1280 (99 px cropped on the left) |
| 768 × 351 | 0.877 (1122×351) | x 403–1280 (the right 69 %) |
| 390 × 392 (poster only) | 0.979 (1253×392) | x 882–1280 |
| 360 × 392 (poster only) | 0.979 | x 912–1280 |
| Wider than 1440 (e.g. 1920 × 378) | 1.5 (1920×600) | 100 px cropped top and bottom; soft upscale is acceptable because the clip is already blurred |

**Watermark (VQ-7).** `cover` only ever crops the file and never shows anything outside it. The 1280×400 files exclude the original watermark area. I checked the bottom-right 180×90 px of the frames at 0, 1, 19.25 and 19.75 s, and the poster, by eye at 2.7× zoom: no sparkle or mark is visible. Any re-encode must keep the same crop (the architect pins the hashes, LH-V1-9).

## V1-7 Still-image states (no video bytes, no control)

| Condition | Band shows | Control |
| --- | --- | --- |
| Width < 768 (360, 390) | Poster (lazy) + overlay, framed as V1-6. Button full width as at Gate B. | Not rendered |
| `prefers-reduced-motion: reduce` (at load, or turned on while playing) | Poster + overlay. If the video was playing, it is removed in the same task (AC-V1-06), so the poster shows. | Removed |
| Save-Data | Poster + overlay (14 KB WebP, inside the 30 KB budget) | Not rendered |
| `forced-colors: active` | No media and no overlay (`display: none`). Band in system colours; the focus ring uses `CanvasText` (existing rule). | Hidden |
| JavaScript off | Poster (lazy `img` in the server HTML) + overlay | Not in the HTML |
| No `IntersectionObserver` / no playable type | As JavaScript off | Not rendered |
| Poster blocked or not yet loaded | Gate B band + overlay (V1-5) | Per playback state |
| Print | Media, overlay and control hidden. The band prints per the browser's background setting (Gate B rule). | Hidden |

## V1-8 Pause control (`.closing-video-toggle`)

**Placement.** The control sits at the top-right of the band, with its right edge on the `.wrap` right edge:

- top 24 px at ≥1024 (band padding 88);
- top 16 px at 768 to 1023 (padding 72).

It is positioned against the section, outside `.wrap`, so it never rises with the content (LH-V1-4 rule 7). Use `right: max(32px, calc((100% - 1216px) / 2))` at ≥1024 and `right: max(24px, calc((100% - 1232px) / 2))` at 640–1023, which matches the built `.wrap` widths. This keeps it at the opposite end of the band from both floating launchers (bottom corners of the viewport) and from the nudge (above the bottom-left launcher).

**Measured in the mockup, with S-6 centred in the viewport (Inter / Segoe UI fallback):**

| Width | Control box (x, y, w × h) | Gap to the label below | Overlaps with label, `h2`, body, button, launchers |
| --- | --- | --- | --- |
| 768×1024 | 550, 400, 194 × 44 (Segoe 184 × 44) | 12 px | None |
| 1024×768 | 798, 233, 194 × 44 | 20 px | None |
| 1440×900 | 1134, 285, 194 × 44 | 20 px | None |

**Anatomy.** A pill with a Lucide `Pause` icon (15 px, `aria-hidden`) or `Play` icon when pressed, then the visible label **D-44 "Pause background video"**.

- Visible label and accessible name come from `HOMEPAGE_LOWER_CLOSING_VIDEO.pauseLabel`. The name does not change with state; the state is `aria-pressed`, as in FEAT-005.
- Box: `min-height: 44px`; padding 0 15 px 0 12 px; gap 7 px; radius 999; 1 px border.
- Type: 600 12px/1 Inter Variable, with fallback "Segoe UI", system-ui.
- It is a native `button` with `data-nudge-avoid` (VQ-9 A).
- It is the next Tab stop after the S-6 button (verified in the mockup: focus on the button, then Tab, lands on the control).

| State | Fill | Border | Text and icon | Notes |
| --- | --- | --- | --- | --- |
| Default (playing or loading), `aria-pressed="false"` | `#0c1f33` | `#c9d6e2` | `#ffffff`, `Pause` icon | Solid fill, so the label never sits on video |
| Hover (`hover: hover` only) | `#1d3a57` | `#ffffff` | `#ffffff` | |
| Active | `#24476b` | as current | `#ffffff` | No transform |
| Focus-visible | as current | as current | as current | 3 px `#9fd9cf` outline, offset 3 (the S-6 focus token) |
| Pressed (paused), `aria-pressed="true"` | `#15403f` | `#9fd9cf` | `#ffffff`, `Play` icon | Teal tint plus the icon change, so the state shows in colour **and** shape |
| Pressed + hover | `#1b514f` | `#c4ece5` | `#ffffff` | |
| Pressed + active | `#1f5755` | `#9fd9cf` | `#ffffff` | |
| Hidden | — | — | — | Below 768, reduced motion, Save-Data, forced colours, no JS, failed, print |

**Transitions.** Background and border colours change over 150 ms ease-out, under `prefers-reduced-motion: no-preference` only.

## V1-9 Playback states (band and control)

| State (LH-V1-6 stage) | Band | Control |
| --- | --- | --- |
| `idle` / `armed` (server render, before the band nears view) | Poster + overlay | Not rendered |
| Loading (`attached`, before the first `playing`) | Poster + overlay; video `visibility: hidden` | Shown, default (`Pause`, `aria-pressed="false"`). Pressing it cancels autoplay and stores the choice. No spinner: the poster is already a complete state. |
| Playing | Video + overlay | Default |
| Paused by the visitor | **Video frozen on its current frame** + overlay (DQ-V1-1) | Pressed (`Play`) |
| Remembered pause (`ready`; no video bytes, GV-3) | Poster + overlay | Pressed (`Play`). Pressing it attaches and plays. |
| Off-screen or tab hidden (auto-pause) | Frozen frame (not seen) | Unchanged; resumes unless the visitor paused it |
| Autoplay refused (`blocked`) | Poster + overlay | Pressed (`Play`), so the visitor can start it with a gesture. Nothing is stored. |
| Failed (network or decode error, or Play rejected after a press) | Poster + overlay (or gradient + overlay) | Removed. No message: the band is complete without the video. |

**Design requirement for the architect (DQ-V1-1).** LH-V1-6 item 8 drives `data-state` from `playing` and `pause` events. Under LH-V1-4 rule 6, a pause would then hide the video and show the poster. Please keep the video visible from its first `playing` event until it is removed (failed, `off` or unmount). For example, use `data-state="started"` set once, or never clear `playing` on `pause`. The contrast evidence covers every frame, so a frozen frame is always within the measured range.

## V1-10 Motion

- **The video is the only new motion.** It is slow, with no flashes: luminance rises and falls over seconds, never in flashes per second (WCAG 2.3.1). It plays only while visible and never under reduced motion, and the visitor can pause it (WCAG 2.2.2).
- **No fades.** Poster to video is an instant switch (V1-5). The control appears instantly.
- **Control colours** change over 150 ms (no-preference only).
- **The S-6 rise** (16 px, 200 ms, `.wrap` only) is unchanged. The media layer and control are outside `.wrap`, so the background does not move during the rise.

## V1-11 Breakpoint summary

| Width | S-6 behaviour |
| --- | --- |
| 360 / 390 | Poster + flat 0.84 overlay; no video, no control; Gate B layout (button full width, band 392 px) |
| 768 | Video (right-anchored, 69 % visible) + flat 0.84 overlay; control top-right at 16 px; stacked layout, band 351 px |
| 1024 | Video + 0.84 → 0.76 horizontal overlay; control top-right at 24 px; two-column layout, band 351 px |
| 1440 | As 1024; band 378 px; video full width, cropped 36 px top and bottom |

Band heights and horizontal overflow (0) match Gate B at all five widths in both fonts. The media layer is absolutely positioned, so it adds no layout.

## V1-12 Accessibility checklist (designer's part)

- The media is decorative: `aria-hidden`, poster `alt=""`, video not focusable, no caption (FR-V1-02). The control is the only new accessibility-tree node.
- Name "Pause background video" plus `aria-pressed`. The visible label equals the accessible name (2.5.3). The label is 12 px at 16.67:1 on its fill.
- Target 194 × 44 px (minimum 184 × 44 with the fallback font). Focus ring 3 px at 4.16:1 or more against the band. Tab order is button, then control.
- The state is shown by the icon shape and the fill colour, not by colour alone.
- **Not verified here:** screen-reader speech, Safari and Firefox (WebKit H.264 colour handling may differ slightly from Edge; stage 5 should sample at least one non-Chromium engine if available), real devices, 200 % zoom, rendered forced colours, and the nudge's live behaviour.

## V1-13 Verification performed (mockup only; not a substitute for stage 5)

- Per-frame contrast: 40 samples × 3 widths × 2 encodes, plus still states at 5 widths (V1-4). All checks passed.
- Geometry at 360, 390, 768, 1024 and 1440 with Inter and with the font blocked: control overlaps none, band heights unchanged, overflow 0.
- State flags exercised by screenshot: playing, frozen at 8.5 s, remembered pause, plus focus via Tab from the button. Tab order checked at 1024 and 1440.
- Media facts: 19.92 s, VP9 1280×400 at 24 fps (ffmpeg probe). Poster equals the frame at about 0.5 s. The brightness envelope is near-white somewhere in every column.
- The failed, blocked and loading flags and emulated reduced motion were also run at 1440. Results:
  - failed: control removed, poster shown;
  - blocked: control pressed, poster shown;
  - loading: control shown in its default state, poster shown;
  - reduced motion: no video and no control; poster with the overlay, at 1440 and 390.
- **Defect in the approved mockup.html (inherited, design artifact only):** its `@media (prefers-reduced-motion: no-preference) {` block (line 198) is never closed. Under reduced motion every later rule is dropped, including the 1180, 1023 and 760 breakpoints and the forced-colours and print rules. This came to light when the reduced-motion run of mockup-v1.html showed the poster unstyled in normal flow. mockup-v1.html closes the block. Gate B section 10's reduced-motion checks of mockup.html therefore ran without the breakpoints. The built `HomepagePreview.css` is a separate file and is not affected (its blocks are closed). Stage 5 should still confirm the built preview under reduced motion at 360 to 1023. Still-state contrast was re-run after the fix with the same values. One sample at 768 read 1.00 (a capture glitch, with layout read before the screenshot), and two reruns gave the tabled values.
- **Not run on the built preview at all:** the build does not exist yet, and the served `:4190` preview has no V1 code.

## V1-14 Gate B questions (designer)

- **DQ-V1-1 · Paused look.**
  - **A (recommended):** a paused video stays on its current frame.
  - B: a pause swaps back to the poster (LH-V1-4 rule 6 as drafted). This jumps from bright to dim on every pause and every off-screen pause.
- **DQ-V1-2 · Overlay strength.**
  - **A (recommended):** 0.84 text side / 0.76 right side. Every frame passes with margin (5.32:1 text, 3.88:1 focus ring at worst). The video reads as a calm texture.
  - B: lighter text tokens for S-6 (label and body), so the overlay can drop toward 0.70 and the video shows more. This changes approved Gate B colours and needs re-measuring.
  - The 0.78 / 0.70 overlay with today's tokens is not an option: it fails AC-V1-07.
- **DQ-V1-3 · Phones (below 768).**
  - **A (recommended):** show the still poster under the overlay (14 KB, lazy), so S-6 looks the same family on every device.
  - B: the plain Gate B band (no poster request on phones).

## V1-15 Hypotheses

- **Hypothesis:** a mostly dark, slow texture makes the closing band feel "finished" without pulling attention from the button. Only the owner's review at Gate B and Gate C tests this before any rollout.
- **Hypothesis:** a visible text label on the control ("Pause background video") is found faster than an icon-only button. This is consistent with FEAT-005, but not measured.

## V1-16 Handoff

- **Architect:** the class names and layering follow LH-V1-4. Please take these values into LH-V1-8:
  - the overlay CSS (V1-3);
  - `object-position: 100% 50%` (V1-6);
  - the control placement and states (V1-8).

  One requested change: DQ-V1-1, keep the video visible after the first `playing`. The `picture` element needs no style, because the `img` is positioned against `.closing-media`.
- **Developer (after Gate B):** build from V1-2 to V1-9. Treat mockup-v1.html as a visual reference only. Its loader is a sketch; LH-V1-6 is the contract. Take the label from `src/data/`.
- **QA:** the AC-V1-07 method in V1-4 is reproducible. Hide the text with `color: transparent`, hide the label bar `::before`, the button and the control, and seek in 0.5 s steps. Wait for `seeked` plus `requestVideoFrameCallback` **with a timeout**: the callback does not fire when seeking to the frame already shown, as at 0 s. Sample both encodes if the browser can be forced to each.
- **Stage 5 (designer):** on the built flag-on preview, check the following:
  - repeat V1-4 at 768, 1024 and 1440;
  - V1-5 pixel samples;
  - the V1-8 geometry with the real launchers and nudge;
  - every V1-9 state;
  - AC-V1-08 at the brightest frame;
  - the rendered control font, using `CSS.getPlatformFontsForNode`.
