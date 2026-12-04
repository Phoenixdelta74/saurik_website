# FEAT-003 Amendment A1 — Design specification (Stage 2)

**Role:** UI/UX Designer · **Date:** 2026-11-25 · **Status:** Ready for owner review at Gate B (not approved)
**Input:** [spec.md, Amendment A1](spec.md#amendment-a1--company-first-content-swap-2026-11-25) (Gate A approved 2026-11-25; A1.4 "Approved text" used verbatim)
**Artifacts:** [a1-mockup.html](a1-mockup.html) · [a1-desktop.png](a1-desktop.png) (1440×900 viewport) · [a1-mobile.png](a1-mobile.png) (390, full page) · [a1-360x640-font-blocked.png](a1-360x640-font-blocked.png)
**Related:** [technical-design.md](technical-design.md), [plan.md](plan.md), [task.md](task.md) (owned by the architect; not edited here)

## 1. What changes and what does not

| Area | Change |
| --- | --- |
| Hero left | New H1 (C-01), supporting copy (C-02), action labels (C-03, C-04). Same type scale, button styles, grid and breakpoints. |
| Hero right | The Saurik Track scene and caption are replaced by a **division panel**: two stacked, linked division cards (C-05, C-06) and the strip (C-07). |
| Section below hero | "Follow a field visit…" becomes **"Why businesses choose SAURIK IT"** (C-08 to C-11) in the same `.story` layout. The "Explore Saurik Track" link is removed. |
| Unchanged | Canvas `#f7f9f8`, ink/muted/line tokens, button tokens, Inter Variable latin subset, `.wrap` widths and T-12 left edges, hero grid `.92fr / 1.08fr`, breakpoints 1180 / 980 / 760, focus outline, DEF-08 floating controls, everything from `#service-paths` down. |

The mockup includes an approximation of the shared header (`max-w-7xl px-4 sm:px-6 lg:px-8`, 80 px + 1 px border) and a stub `#service-paths` section, so left edges can be compared (design lesson 004). Only the preview opening is to be built from it.

## 2. Structure and DOM order

```html
<section class="hero wrap" aria-labelledby="preview-hero-title">
  <div class="intro">
    <h1 id="preview-hero-title">{C-01}</h1>
    <p>{C-02 with <span class="brand-name">SAURIK IT</span>}</p>
    <div class="actions">
      <a class="action hardware" href="/hardware">{C-03}<ArrowRight aria-hidden/></a>
      <a class="action software" href="/software">{C-04}<ArrowRight aria-hidden/></a>
    </div>
  </div>
  <div class="divisions" data-preview-divisions data-motion="ready" (set after hydration)>
    <a class="division-card hw" href="/hardware" aria-label="{card.accessibleName}">
      <span class="card-icon"><Monitor size={20} aria-hidden/></span>
      <span class="card-label">IT Infrastructure</span>
      <ArrowRight class="card-arrow" size={18} aria-hidden/>
      <span class="card-line">{C-05 line}</span>
    </a>
    <a class="division-card sw" href="/software" aria-label="{card.accessibleName}">… Code2 …</a>
    <ul class="strip"><li>One team</li><li>One point of contact</li><li>End-to-end support</li></ul>
  </div>
</section>
<section class="story wrap" aria-labelledby="preview-why-title">
  <h2 id="preview-why-title">Why businesses choose <span class="brand-name">SAURIK IT</span></h2>
  <ul class="story-grid"><li><h3>{C-09 title}</h3><p>{C-09 sentence}</p></li> … </ul>
</section>
```

- DOM order = reading order = tab order: H1, copy, action 1, action 2, card 1, card 2, strip, then the "Why" section. On narrow screens the actions therefore precede the cards with no CSS reordering.
- The panel is a plain `div`, not a `figure` (it is navigation, not an illustration). No caption.
- Each card is one `<a>` with no nested interactive elements. Icons and arrows are `aria-hidden="true"`.
- `.brand-name { white-space: nowrap }` keeps "SAURIK IT" on one line. Without it, the first mockup pass broke "SAURIK / IT" across lines at 1024 and 1440 px. It does not change `textContent`, so AC-09 and AC-13 text matching still pass. Render the brand from `COMPANY_INFO.shortName` (FR-13).
- `story-grid` changes from `ol` to `ul` (FR-11: reasons are unordered).

## 3. Visual specification

All values are CSS pixels. "Built" means the current `HomepagePreview.css` value, kept as is.

### Hero left (built values, new copy)

| Element | Spec |
| --- | --- |
| H1 | Inter Variable 480, `clamp(46px, 4.72vw, 70px)` (≤760: `clamp(39px, 10.7vw, 54px)`), line-height 1.04, tracking −0.046em, `text-wrap: balance`, max-width 11.5em. Built. |
| Supporting copy | `--muted #4d6071`, `clamp(17px, 1.45vw, 20px)` (≤760: 16 px), line-height 1.56, **max-width 32ch (built)**, margin-top 23 (≤760: 13). |
| Actions | Built `.action.hardware` / `.action.software`: 13 px / 650, 8 px radius, min-height 50 (≤760: 46), side by side above 1180, stacked at ≤1180, max-width 500, gap 10. Lucide `ArrowRight` 15 px. Only the labels change. |

### Division panel (new, replaces `.hero-scene`)

| Part | Spec |
| --- | --- |
| Panel | `display: grid; gap: 12px` (≤760: 10). Padding 28 (≤1180: 16, ≤760: 14). Radius 20 (≤760: 14). Border `1px #d7e4e5`, shadow `0 19px 43px #263b5414` (both from the built scene). Background: a lighter version of the built scene gradient — `radial-gradient(ellipse at 92% 108%, #cfe7e2 0, transparent 60%), radial-gradient(ellipse at 4% 0%, #dde6f8 0, transparent 62%), linear-gradient(133deg, #f1f5fd, #e8f3f0 70%, #e6edf7)` plus the built 24 px grid texture at alpha `0d`. It is the one localized colour band in the hero, as in the approved FEAT-003 direction. |
| Card | White `#fff` surface, border `1px #d8e4e8`, radius 12, shadow `0 6px 16px #16385912, 0 1px 3px #1638590d`. Grid: `auto 1fr auto` / areas `"icon label arrow" "line line line"`, column-gap 12, row-gap 10. Padding 20 22 20 25 (≤1180: 18 16 18 19; ≤980: 16 16 16 19). Min-height 112 (≤980: 104, ≤760: none — content gives about 124). `overflow: hidden` to clip the accent bar to the radius. |
| Accent bar | `::before`, 3 px wide, full height, left edge, `background: var(--accent)`: **`#2456A6` (accent.blue) on the IT Infrastructure card, `#087F72` (accent.teal) on Software & AI**. |
| Icon tile | 36×36, radius 8, tint `#edf3fd` (hardware) / `#ecf6f3` (software), icon colour = accent. Lucide `Monitor` and `Code2` (`CodeXml`) at 20 px, stroke 2. |
| Label | 18 px / 650, line-height 1.25, tracking −0.02em, ink `#12283e` (≤980: 17 px). Visible text: "IT Infrastructure", "Software & AI". |
| Arrow | Lucide `ArrowRight` 18 px in the accent colour, right-aligned on the label row. |
| Line | Muted `#4d6071`, line-height 1.45. **15 px above 1180, 14 px at 761–1180, 15 px at ≤760.** One line at ≥1024 px (A1.9); may wrap to two lines below 1024. |
| Strip | `ul.strip`, ink `#12283e`, 14 px / 600 (≤980: 13 px), line-height 1.4, margin-top 6 inside the panel. **≥981 px:** one centred row; separators are 4 px `#5b7184` dots with 12 px side margins, drawn by `li + li::before` (no text glyph, so screen readers announce three plain list items). **≤980 px:** stacked, left-aligned column with a 4 px leading dot per item, 4 px row gap, 6 px inset. This avoids a wrapped row starting with an orphan separator (seen at 768 in a first pass). |

### "Why businesses choose SAURIK IT" (built `.story` layout)

Built values: top rule `1px #dce4e9`, padding 57/63 (≤760: 38/38), h2 `clamp(27px, 3vw, 37px)` / 595 / −0.038em, three columns with `clamp(15px, 3vw, 33px)` gap (≤760: one column), each item with a top rule and 12 px padding, h3 16 px / 670, p 14 px muted. Changes: `ol` → `ul`; grid `margin-block: 21px 18px` → `margin-top: 21px` (no link follows); `.product-link` removed.

### CSS to delete

`.hero-scene` and its descendants (`.scene-label`, `.route`, `.route-glow`, `.station`, `.office`, `.site`, `.dashboard*`, `.window-*`, `.visit*`, `.status`, `.check-in`), `figcaption`, the `hp-connect` / `hp-check-in` / `hp-record` keyframes, `.product-link`, and the ≤760 `.hero-scene` rule. Keep every `.pv-fab*` rule (DEF-08).

## 4. States

| State | Action buttons (built) | Division cards (new) | Strip / Why section |
| --- | --- | --- | --- |
| Default | As built. | White card, hairline border, accent bar and icon in division colour. | Static text. |
| Hover (pointer) | Built: fill → `--button-hover`. | Border → `#87a4ca` (hardware) / `#7ab7b3` (software) (45% accent over `#d8e4e8`, precomputed; do not use `color-mix`). Shadow → `0 10px 22px #1638591c, 0 2px 4px #16385912`. Arrow `translateX(3px)`. 150 ms ease-out. Cursor pointer. | None (not interactive). |
| Focus-visible | Built: `outline: 3px solid #224c88; outline-offset: 4px`. | Same outline, **offset 3 px** so it stays inside the panel padding at 14 px. No hover styling is required on focus. The ring extends 6 px (3 offset + 3 width) into the 12 px gap (10 at ≤760), leaving 4–6 px clear of the neighbouring card. | n/a |
| Active (pressed) | Built (none beyond hover). | Background → tint (`#edf3fd` / `#ecf6f3`), `translateY(1px)`. | n/a |
| Visited | Same as default (navigation links, no visited styling). | Same as default. | n/a |
| Loading | Not applicable: static links in pre-rendered HTML. | Not applicable. | Not applicable. |
| Empty | Not applicable: all copy is required data. If a data value is missing, the build should fail a test (AC-19), not render an empty card. | Same. | Same. |
| Error | Not applicable on the page. A withdrawn claim is handled in data (A1.9). | Same. | C-11 fallback text swaps in from `src/data/` without layout change. |
| No JavaScript | Links work from pre-rendered HTML. | Cards render in their final position; `data-motion` is never set, so no animation. **Measured:** all four links, three strip items and three reasons at opacity 1 and full size with JS disabled. | Visible. |
| Reduced motion | No change. | No entrance animation; hover and active have no transform or transition (colour and shadow only). | Static. |
| Font blocked | System fallback (Segoe UI on Windows). | Same layout; line counts unchanged at all five widths (measured). | Same. |

## 5. Motion

- **Card settle (optional, once):** after hydration set `data-motion="ready"` on the panel (the existing `TrackScene` `useEffect` pattern). Under `prefers-reduced-motion: no-preference` only:
  - Card: `translateY(6px) → none`, 240 ms ease-out, `animation-fill-mode: both`; card 2 delayed 70 ms.
  - Accent bar: `scaleY(.35) → none` from the top, 320 ms ease-out, delay 120 ms (card 2: 190 ms).
  - Total ≤ 510 ms. **Opacity is never animated** — content, labels and links are visible and clickable from first paint (FR-14). Measured during the animation: card opacity 1, transform `translateY(6px)`.
- Hover: 150 ms colour, shadow and arrow transitions.
- `prefers-reduced-motion: reduce`: no keyframes, no transitions on cards or arrows, no transforms on hover or active.
- No looping animation anywhere in the opening.

## 6. Breakpoints (measured on the mockup)

Headless Chrome 1× density, Inter loaded, shell header 81 px. Values are top–bottom in viewport px at scroll 0. "L" = rendered lines.

| Width × height | Layout | H1 | Copy | Action 1 / Action 2 | Panel | Cards (each) | Strip | "Why" h2 top | Left edges (logo / h1 / why h2 / service h2) | Overflow |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 360×640 | 1 column | 39 px, 3 L | 4 L | 328×46 at 371.5–417.5 / 427.5–473.5 | 498.5–864 | 298×123.5, line 2 L | stacked, 3 rows | 942 | 16 / 16 / 16 / 16 | 0 |
| 390×844 | 1 column | 41.7 px, 3 L | 4 L | 358×46 at 380–426 / 436–482 | 507–872.5 | 328×123.5, line 2 L | stacked | 950.5 | 16 ×4 | 0 |
| 768×1024 | 2 columns, actions stacked | 46 px, 4 L | 4 L | 316.9×50 at 507.4–557.4 / 567.4–617.4 | 203.8–571.6 | 338.1×120.6, line 2 L | stacked | 756.4 | 24 ×4 | 0 |
| 1024×768 | 2 columns, actions stacked | 48.3 px, 3 L | 4 L | 413.3×50 at 466.8–516.8 / 526.8–576.8 | 213.6–521.2 | 451.2×112, **line 1 L** | 1 row | 715.8 | 32 ×4 | 0 |
| 1440×900 | 2 columns, actions side by side | 68 px, 3 L | 4 L | 245×50 each at 546.8–596.8 | 211.6–543.2 | 552×112, **line 1 L** | 1 row | 735.8 | 112 ×4 | 0 |

- **360×640:** both actions end at 473.5 px, 166 px inside the viewport, with Inter **and** with the font blocked (identical boxes; see [a1-360x640-font-blocked.png](a1-360x640-font-blocked.png)). The top of card 1 is visible at the fold, which signals more content.
- **Card line headroom at ≥1024:** C-05 needs 398 px at 14 px Inter (368 px Segoe UI); the line box is 414 px at 1024. At 1181 px (15 px text) it needs 425 of 458 px. Above 1181 headroom grows.
- Action buttons are equal within 0 px at every width (AC-10).
- H1 at 768 is four lines ("Infrastructure / that runs. / Software / that thinks.") because the left column is 317 px. It reads correctly; no type change proposed.
- DEF-08 controls are hidden at `scrollY ≤ 48`, so nothing covers the actions at load. Clearance over cards and reasons after scrolling was **not** measured on the mockup (it has no floating controls); verify at Stage 5.

## 7. Accessibility

### Contrast (computed, WCAG relative luminance)

| Pair | Ratio | Need |
| --- | --- | --- |
| H1 / h2 / h3 ink `#12283e` on canvas `#f7f9f8` | 14.20:1 | 4.5 |
| Copy and reasons `#4d6071` on canvas | 6.15:1 | 4.5 |
| Card label `#12283e` on `#fff` | 15.01:1 | 4.5 |
| Card line `#4d6071` on `#fff` | 6.51:1 | 4.5 |
| Card line on active tint `#edf3fd` / `#ecf6f3` | 5.84 / 5.90:1 | 4.5 |
| Strip `#12283e` on darkest panel stop `#cfe7e2` | 11.57:1 | 4.5 |
| Accent bar / arrow `#2456a6` on `#fff` | 7.10:1 | 3 (non-text) |
| Accent bar / arrow `#087f72` on `#fff` | 4.90:1 | 3 |
| Icon `#2456a6` on `#edf3fd` / `#087f72` on `#ecf6f3` | 6.37 / 4.44:1 | 3 |
| Focus ring `#224c88` on canvas / on panel `#cfe7e2` / `#f1f5fd` | 8.08 / 6.59 / 7.82:1 | 3 |
| Action ink on fill (built) hardware / software | 7.67 / 6.31:1 | 4.5 |
| Strip separator dot `#5b7184` on `#cfe7e2` | 3.91:1 | decorative |

Note: the white card on the panel is low contrast (border `#d8e4e8` on `#e8f3f0` = 1.14:1). The card is identified as a link by its label, arrow (≥4.9:1) and accent bar, not by its outline, so 1.4.11 is met. This is an inference, not a tool-verified result.

### Targets, headings and names

- Targets: actions 46 (≤760) / 50 px tall; cards 104–124 px tall and full column width. All ≥ 44.
- Headings: `h1` (hero) → `h2` (Why) → `h3` × 3. The panel has no heading; card labels are `span`s inside links, so no heading level is skipped.
- Accessible names (measured in the Chrome accessibility tree): "IT Infrastructure & Support", "Software & AI", "IT Infrastructure: CCTV and intercom, server installation, computers and AMC", "Software & AI: Custom apps, automation and AI that fits how you work". All four differ. Use `aria-label={card.accessibleName}` from `src/data/` so the colon form is exact; the name starts with the visible label and contains the visible line, so WCAG 2.5.3 Label in Name is met.
- Colour is never the only cue: each card and button names its division in text; the icon differs (`Monitor` vs `Code2`).

### FR-09a tab order — recommendation: keep cards in the tab order

Measured order on the mockup at every width: logo → action 1 → action 2 → card 1 → card 2, each with `:focus-visible` and a 3 px `#224c88` outline.

| Option | For | Against |
| --- | --- | --- |
| **A. Default (recommended):** four tab stops | Every visible, clickable link is keyboard reachable (2.1.1). Cards' longer names describe the divisions; screen-reader link lists show both. Matches AC-11 with no Gate B exception. Simple to build and test. | Two extra Tab presses for the same two destinations before reaching the "Why" section. |
| B. `tabindex="-1"` on cards | Two fewer tab stops. | Creates mouse-only links. Screen-reader users still meet them in browse mode, then focus behaves inconsistently. Keyboard users see a clickable card they cannot reach. Needs a recorded Gate B exception and a test change. |
| C. Cards not links (`div`) or `aria-hidden` | No duplication. | Contradicts FR-09 and AC-11 (owner Q7 asked for linked cards). `aria-hidden` on focusable content fails 4.1.2. |

The cost of option A is two extra key presses; the cost of B is an inconsistent interaction model. Recommend **A**.

## 8. Verification on the mockup (Stage 2, not a substitute for Stage 5)

Run on 2026-11-25 with headless Chrome over CDP against a local static server, at 360×640, 390×844, 768×1024, 1024×768 and 1440×900, in three modes: Inter loaded, `*.woff2` blocked, and `prefers-reduced-motion: reduce`.

- `scrollWidth − innerWidth = 0` in all 15 runs; no element in the opening has horizontal overflow.
- Left edges match T-12: 16, 16, 24, 32, 112.
- Both actions inside 360×640 in all three modes (bottom 473.5).
- Card lines one line at 1024 and 1440 in both fonts.
- JS disabled (360): all links and content at opacity 1.
- Hover on card 2: border `rgb(122,183,179)`, arrow `translateX(3px)`. Keyboard focus on card 1: `:focus-visible` true.
- Focus ring between cards: the 6 px ring extent leaves 6 px clear of the next card at 1440 (checked visually) and, by arithmetic, 4 px at ≤760 (not screenshotted).

**Not verified:** the built application (Stage 5), the real shared header and DEF-08 controls over cards after scrolling, Android/iOS fallback fonts (only Windows Segoe UI was tested), 200% zoom and 320 px reflow, screen-reader speech output (only the Chrome accessibility tree names were read), Firefox and Safari rendering, and widths between the five spec widths other than 1180/1181/1280.

## 9. Hypotheses

- **Hypothesis:** the light gradient panel keeps the "premium" focal point the owner approved, without implying a product screenshot. Owner to judge at Gate B.
- **Hypothesis:** first-time visitors will read the cards as navigation (arrow and hover lift) rather than as information tiles. Live behaviour data would confirm this only after T-09.

## 10. Questions for the owner at Gate B

1. **Tab order:** approve option A (cards stay in the tab order), or record option B as an exception?
2. **Division panel background:** keep the light blue-to-teal panel behind the cards (recommended), or place the cards directly on the canvas for a plainer look?
3. **Strip on small screens:** below 981 px the strip becomes a short stacked list with dots. Acceptable, or prefer it to always stay one line (would need smaller text than 13 px at 360–390)?
4. **H1 line breaks:** at 1440 the headline breaks as "Infrastructure that / runs. Software / that thinks." A break after "runs." would need a wider left column or smaller type, both outside A1 scope. Accept the balanced three-line break?
