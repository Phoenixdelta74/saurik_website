# FEAT-007: Design specification (Stage 2, T-05)

**Role:** UI/UX Designer · **Date:** 2026-12-04 · **Status:** Proposed for owner review at Gate B (T-06). Not approved.
**Input:** [spec.md](spec.md) (Gate A approved 2026-12-04: Q1 = A, P-01 to P-20 approved, Q3 = video withdrawn at launch). Architect contract: [technical-design.md](technical-design.md) PR-2.6 (H1) and PR-2.8 (header, footer, privacy).
**Skills used:** `role-ui-ux-designer`, `ux-design-brief`, `visual-design-and-art-direction`, `website-design-system`, `responsive-interaction-design`, `accessibility-and-usability-review`, `agent-handoff`. Pre-flight read: `agent-memory/design-lessons.md` (lessons 004, 007, 008, 010-012 applied), `agent-memory/shared-lessons.md`.
**Artifacts (this folder):**
- [mockup.html](mockup.html): a self-contained mockup. Its stylesheet is an inline copy of the built `HomepagePreview.css` plus one block marked "FEAT-007". Add `?font=blocked` to see the system font fallback.
- Screenshots: [mockup-1440.png](mockup-1440.png) (1440×900 viewport), [mockup-1440-full.png](mockup-1440-full.png), [mockup-390.png](mockup-390.png) (full page), [mockup-390x844-first-viewport.png](mockup-390x844-first-viewport.png), [mockup-360x640.png](mockup-360x640.png), [mockup-360x640-font-blocked.png](mockup-360x640-font-blocked.png).

## 1. What changes and what does not

| Area | Change | Unchanged |
| --- | --- | --- |
| Hero `h1` | P-03 (the intent line) is added inside the existing `h1`, above the display line P-04. | The display line's size, weight, line height, tracking, wrapping and colour at every width. Intro paragraph, actions, division panel, strip, living background, "Why" section. |
| S-1 to S-5 | None | Everything (FEAT-006 Gate B) |
| S-6 | Ships **without the video**: the register switch removes the media layer and its control. The band is the FEAT-006 Gate B ink band with blue and teal glows. | Copy, grid, button, padding, colours |
| Header | Text only: P-16 (desktop Services menu), P-17 (mobile menu). The mobile menu's "Navigation" `h2` becomes a `p` that looks the same (SEO-07). | Classes, icons, order, sizes |
| Footer | Text only: P-18 | Link target, classes |
| `/privacy` | One new `p` (P-20) | Every other element |

## 2. H1 decision (Q1 = A)

**Decision:** one `h1` with two block lines.
1. A small **intent line** (P-03), set as two sentences on two lines. "IT infrastructure in Tripura." is in the hardware ink colour and "Software and AI across India." is in the software ink colour.
2. The **display line** (P-04), unchanged.

**Why:**
- The intent line works like an eyebrow, a pattern the page already uses in its section labels. It names both divisions and the true geography before the brand line, so search visitors see the match first.
- Each division is named in words as well as colour.
- The order and colours match the two actions below it (hardware first, blue; software second, teal).
- Putting one sentence on each line avoids an awkward wrap at any width. The intent line is two lines at every width from 320 to 1440 px, in both font states.
- The display line keeps its measured size and line count, so AC-02 holds and the visual identity approved at FEAT-003 is kept.

**Rejected alternatives (for the record):**
- Intent line at display size: this would make the `h1` 6 to 7 lines at 360 px and push the actions below the 640 px fold.
- Intent line in muted grey: contrast would pass, but it would read as a caption, not a heading.
- One colour for the whole intent line: this loses the division cue and the link to the two actions.

### 2.1 Markup contract (refines technical-design PR-2.6)

```html
<h1 id="home-hero-title"><span class="hero-title__intent"><span class="hero-title__hw">IT infrastructure in Tripura.</span> <span class="hero-title__sw">Software and AI across India.</span></span> <span class="hero-title__display">Infrastructure that runs. Software that thinks.</span></h1>
```

- **Two inner spans are added** inside `.hero-title__intent`, one per sentence. The architect's contract had a single text node. The intent span's `textContent` is unchanged, so AC-02 and the architect's contract still hold.
- **Spaces:** keep a literal space (`{' '}` in JSX) between the two sentence spans and between the intent and display spans. Measured `h1.textContent`: "IT infrastructure in Tripura. Software and AI across India. Infrastructure that runs. Software that thinks."
- **Data split:** build the two sentences from data, not from hardcoded JSX. For example, `HOMEPAGE_HERO.intentLine = { hardware: 'IT infrastructure in Tripura.', software: 'Software and AI across India.' }`. A test can then assert that joining them with a space equals P-03. The architect decides the exact shape.
- Exactly one `h1` on the page. Heading order is `h1` > `h2` (Why) > `h3` × 3, as built.

### 2.2 CSS (new rules only; built `h1` rules stay on `h1`)

Write the rules with the renamed scope `.homepage-opening` (technical-design PR-2.5). The mockup uses the old `.homepage-preview-opening` scope because it copies the built file.

```css
.homepage-opening h1 .hero-title__intent { display: block; margin-bottom: 16px; font-size: clamp(16px, 1.25vw, 18px); font-weight: 620; line-height: 1.4; letter-spacing: -.01em; }
.homepage-opening h1 .hero-title__hw, .homepage-opening h1 .hero-title__sw, .homepage-opening h1 .hero-title__display { display: block; }
.homepage-opening h1 .hero-title__hw { color: var(--blue); }  /* #224c88 */
.homepage-opening h1 .hero-title__sw { color: var(--teal); }  /* #00655c */
@media (max-width: 760px) { .homepage-opening h1 .hero-title__intent { margin-bottom: 12px; font-size: 15px; } }
@media (forced-colors: active) { .homepage-opening h1 .hero-title__hw, .homepage-opening h1 .hero-title__sw { color: CanvasText; } }
```

- Keep the built `h1` rules where they are: `font-size`, weight 480, `line-height 1.04`, `letter-spacing -.046em`, `max-width 11.5em`, `text-wrap: balance`, and the ≤760 `clamp(39px, 10.7vw, 54px)`. The display span inherits them unchanged. Do **not** move them to `.hero-title__display`. Moving them would change what `max-width: 11.5em` resolves against for the intent line, and nothing would be gained.
- The intent span overrides only size, weight, line height and tracking. Its 11.5em limit then resolves at the `h1`'s size (≥ 448 px), which never limits a sentence.
- **Tokens reused:** `--blue` `#224c88` and `--teal` `#00655c` are the existing action-button ink variables. `--ink` `#12283e` is used for the display line. There are no new colours and no new fonts. Weight 620 is a variable-axis value, like the built 480, 595 and 650. With the font blocked, Segoe UI renders it as semibold.
- **Motion:** none. The `h1` is not animated, so LCP is unaffected (see the architect's note on reporting LCP from the spans).

## 3. Breakpoint measurements

Method: headless Edge over CDP at device pixel ratio 1, on 2026-12-04.
- **Built:** the current built preview served at `localhost:4173/homepage-preview`, measured as is, then with the section 2 markup and CSS injected into the real shell (81 px header, living background, real fonts).
- **Mockup:** `mockup.html`.

The two methods gave **identical** numbers. "Blocked" means `*InterVariable*` and `*.woff2` were blocked, so the page fell back to Segoe UI. Values are viewport px at scroll 0. L = rendered lines (height ÷ line height).

| Width × height | Display line (before → after) | Intent line | `h1` box after | Action 2 bottom: before → after | In first viewport? | Overflow |
| --- | --- | --- | --- | --- | --- | --- |
| 360×640 | 39 px, 3 L, 121.6 h → **same** | 15 px, 2 L, 42 h | 119–294.6 | 473.5 → **527.5** | Yes, 112.5 px spare | 0 |
| 390×844 | 41.73 px, 3 L, 130.2 h → same | 15 px, 2 L, 42 h | 119–303.2 | 482 → 536 | Yes | 0 |
| 768×1024 | 46 px, 4 L, 191.3 h → same | 16 px, 2 L, 44.8 h | 158–410.1 | 617.4 → 678.2 | Yes | 0 |
| 1024×768 | 48.33 px, 3 L, 150.8 h → same | 16 px, 2 L, 44.8 h | 158–369.5 | 576.8 → 637.6 | Yes | 0 |
| 1440×900 | 67.97 px, 3 L, 212.1 h → same | 18 px, 2 L, 50.4 h | 158–436.4 | 596.8 → 663.2 | Yes | 0 |
| 320×640 (reflow check) | 39 px, 3 L | 15 px, 2 L | 119–294.6 | → 527.5 | Yes | 0 |

- **The numbers are identical with Inter loaded, with the font blocked, and under `prefers-reduced-motion: reduce`, at every width.** Line heights are fixed, and no line count changes between fonts.
- The `h1` grows by 54 px (≤760: 42 + 12) to 66.4 px (1440: 50.4 + 16). Everything below moves down by that amount. The action buttons' sizes are unchanged.
- **AC-15 fold check:** at 360×640 both actions sit fully inside the first viewport in both font states. Action 2 ends at 527.5 px of 640. See [mockup-360x640-font-blocked.png](mockup-360x640-font-blocked.png). R-1 does not trigger, so Q1 option B is not needed.
- At 1024×768 the actions end at 637.6 of 768. The top of the division panel stays visible at 1440×900, as before.
- **Values for AC-02 (Gate B):** display line font size per width = 39 / 41.73 / 46 / 48.33 / 67.97 px at 360 / 390 / 768 / 1024 / 1440, weight 480, line height 1.04 × size, with 3 / 3 / 4 / 3 / 3 lines.

## 4. States

| State | `h1` intent and display lines | S-6 band (withdrawn) | Shell strings |
| --- | --- | --- | --- |
| Default | As section 2 | Ink `#12283e` with the built right-edge glows. Label, `h2`, body and white button as at FEAT-006 Gate B. | Text only |
| Hover / active / focus | Not interactive (heading text) | The button keeps its built states: hover `#e8f3f0`, pressed `#dcefe9` + `translateY(1px)` (no-preference only), focus 3 px `#9fd9cf` offset 4. Pressed rules stay after the `(hover: hover)` block (lesson 010, DEF-02). | Unchanged |
| Loading | None: the text is prerendered. With the font blocked, the system fallback gives the same box (section 3). | No media requested, so there is nothing to load | n/a |
| Empty / error | Not applicable. A missing data value should fail a test, not render an empty span. | No poster `img` and no `.closing-media` element in the DOM, so there is no broken-image frame (lesson 012). | n/a |
| No JavaScript | Identical (static HTML) | Identical: the band is pure CSS | Identical |
| Reduced motion | Identical (measured) | Identical. The only motion is the button's press nudge, which is already off under reduce. | n/a |
| Forced colours | Both sentence spans use `CanvasText`. The division difference is carried by the words. | Built rule: focus ring uses `CanvasText` | Unchanged |
| Print | Prints as text | The band prints per the browser's background setting (Gate B rule) | n/a |

## 5. S-6 without the video

**Decision:** ship the FEAT-006 Gate B band exactly as built, with no compensating artwork or extra gradient.
- The video was only ever a backdrop. With `hasClosingVideo()` false, the band renders its original ink background: `radial-gradient(ellipse 60% 90% at 100% 100%, rgb(8 127 114 / .30) …)` plus the blue ellipse at the top right.
- The owner approved this band at FEAT-006 Gate B, before Amendment V1. Its right-edge blue and teal glow balances the right-aligned button at ≥1024 px.

**Measured on the built preview with the media layer removed** (the DOM the register switch produces):

| Width | Band height | Button | Video, poster or control in DOM |
| --- | --- | --- | --- |
| 360 | 391.6 (Segoe UI 391.6) | 328 × 52, full width | None |
| 390 | 391.6 (Segoe UI 366.7) | 358 × 52, full width | None |
| 768 | 350.6 | 258.6 × 52, left | None |
| 1024 | 350.8 | 258.6 × 52, right-aligned | None |
| 1440 | 378.4 (same as Gate B 378) | 258.6 × 52, right-aligned | None |

Developer notes:
- When the video is off, render **no** `.closing-media`, no `picture`/`img`, no overlay and no toggle. Do not render a hidden poster.
- Do not reserve space for the top-right pause control. It is absolutely positioned and has no layout effect.
- Keep `.lower-closing > .wrap { position: relative; z-index: 1 }`. It is harmless without media and avoids a stacking change when the video is enabled.
- Contrast was computed at FEAT-006 (body 7.44:1 at the worst glow mix, label 6.96:1, button 15.01:1). Stage 5 (T-12) should sample the built band pixels, because the earlier S-6 values were calculations.

Owner-visible look: [mockup-390.png](mockup-390.png) (S-6 near the bottom) and [mockup-1440-full.png](mockup-1440-full.png).

## 6. Header, footer and privacy placement

### 6.1 Header

| Slot | Element | Before → after | Measured |
| --- | --- | --- | --- |
| P-16 | Desktop Services menu (≥1280 px), Website Development description `p` (`text-xs leading-relaxed`) | "…for Tripura & Northeast India." → "Custom websites, portals & local SEO for businesses across India." | 3 → **2** lines at 1440, in both fonts. Menu item 90.6 px tall. |
| P-17 | Mobile menu (<1280 px), Website Development sub-line (`text-[11px]`) | "Tripura & Northeast India" → "Delivered across India" | 1 line at 360 to 1024. Link 53.6 px tall (unchanged). |
| SEO-07 | Mobile menu title | `<h2 id="menu-title" class="text-xl font-semibold text-ink-primary">` → `<p id="menu-title" class="font-heading text-xl font-semibold text-ink-primary tracking-[-0.02em]">` | See below |

**SEO-07 detail.** Add `tracking-[-0.02em]` to the architect's class list. The base layer gives every `h1`–`h6` `letter-spacing: -0.02em`, and a `p` loses it. Measured on the built menu, the `p` without tracking was **4 px wider** (100.4 vs 96.4 px). With `font-heading`, the font (Outfit 20/28, weight 600) and the colour `rgb(16, 42, 67)` already match. The dialog keeps `aria-labelledby="menu-title"`, so its accessible name stays "Navigation".

### 6.2 Footer (P-18)

"Website Development & Design (Tripura)" → "Website Development & Design" (same `Link`, same classes, `/services/website-development`).
- At 1024 px the old label wrapped to 2 lines. The new one is **1 line** at all five widths, in both fonts (209.5 px with Inter, 201.9 px with Segoe UI).

### 6.3 Privacy (P-20)

- **Placement:** in `section#website-privacy` ("Your choices on this website"), as the **last child, after the analytics checkbox `label`**.
- **Why there:** it keeps the analytics paragraph next to its own control, and groups all of the site's browser-storage choices in one section.
- **Element:** a plain `<p>` with no extra classes. It inherits the card's `text-sm sm:text-base leading-relaxed text-ink-secondary` and the section's `space-y-3`.
- **Text:** P-20 verbatim while the video is off. If the owner pre-approves the video variant (technical-design OD-3), the same element carries that text.
- No heading, link or icon is added.

## 7. Accessibility

**Contrast, sampled on the built preview** (text hidden, every pixel in each text box compared, 5 screenshots over 32 s of the moving living background, motion allowed). These are the worst values found:

| Text | 360 | 390 | 768 | 1024 | 1440 | Need |
| --- | --- | --- | --- | --- | --- | --- |
| Intent, hardware `#224c88` | 7.26 | 7.51 | 7.85 | 7.77 | 7.68 | 4.5 |
| Intent, software `#00655c` | **5.81** | 6.03 | 6.28 | 6.30 | 6.26 | 4.5 |
| Display `#12283e` | 11.13 | 11.25 | 13.25 | 13.06 | 12.52 | 3 (large) |

**Other checks:**
- **Targets:** nothing interactive is added. The actions stay 46 px tall (≤760) and 50 px above that.
- **Name and reading order:** the `h1` is read as one heading: intent line, then display line. Colour is never the only cue: both sentences name their division.
- **Reflow:** at 320 px wide, each sentence stays on one line and there is no horizontal overflow.
- **Not verified:** 200% browser zoom, real screen-reader speech, Firefox or Safari, Android or iOS fallback fonts, and the floating controls over the hero after scrolling. Stage 5 and QA cover these on the built `/`.

## 8. Verification done at Stage 2 (not a substitute for Stage 5)

- Six widths (320, 360, 390, 768, 1024, 1440) × three modes (Inter, blocked, reduced motion) on the mockup. The same 5 × 2 grid was run on the built preview with the treatment injected. Results match within 0 px.
- `scrollWidth − innerWidth` was 0 in all mockup runs.
- Mockup CSS brace depth is 0 in every `<style>` block (lesson 011).
- In the mockup, the computed display-line font size, weight and line height equal the built values per width (lesson 010).

## 9. Hypotheses

- **Hypothesis:** search visitors will notice the coloured intent line before the large display line, because of its position and colour, despite its smaller size. Only behaviour data after release could confirm this. No metric is added (Q8).
- **Hypothesis:** the S-6 band without video reads as finished, not as missing media, because it was designed and approved that way before V1.

## 10. For the owner at Gate B

1. Approve the H1 treatment in section 2: a two-line coloured intent line above the unchanged display line.
2. Approve the S-6 band without video, as built at FEAT-006 Gate B (section 5).
3. Approve P-20 placement after the analytics checkbox (section 6.3).

No new owner decisions are needed beyond Gate B itself. Q1 option B is not required.

## 11. Developer handoff checklist

- [ ] `h1` markup per 2.1, with sentences from `src/data/`, literal spaces, and one `h1`.
- [ ] CSS per 2.2 under the renamed scope. The built `h1` rules stay on `h1`.
- [ ] S-6: no media DOM when `hasClosingVideo()` is false (section 5).
- [ ] Header P-16/P-17 from `src/data/`. The menu title is a `p` with `font-heading … tracking-[-0.02em]`.
- [ ] Footer P-18. Privacy P-20 as the last child of `#website-privacy`.
- [ ] Stage 5 (T-12) re-measures section 3 on the built `/`. It checks the computed font family (Inter Variable vs fallback) in the browser, samples S-6 contrast, and screenshots forced colours and reduced motion (lesson 011).
