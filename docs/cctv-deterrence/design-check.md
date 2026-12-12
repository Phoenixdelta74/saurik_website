# FEAT-008: Stage 5 design check (T-12)

**Role:** UI/UX Designer · **Date:** 2026-12-11 · **Review type:** independent of the developer, but the designer is checking their own design (self-review of the design side).
**Builds checked (served with `vite preview --outDir`, clean URLs, `/hardware` pre-rendered HTML confirmed with `Accept: text/html`):**
- Release B1: `%TEMP%\saurik-feat008-after\dist` on port 4311. No scene, no comparison switch (G-3).
- Concept dry run B-DR: `%TEMP%\saurik-feat008-dryrun\dist` on port 4312. Concept stills, local only (G-4).

**References:** [design.md](design.md), [mockup.html](mockup.html) (`?img=missing` = the launch layout), [screens/](screens/), the Gate B answers at T-06, and the developer's plan-change log in [task.md](task.md).
**Method:** headless Edge over CDP, device pixel ratio 1, fresh profile, cache disabled, scrollbars hidden. Widths 360×640, 390×844, 768×1024, 1024×768 and 1440×900. Computed styles were read with `getComputedStyle`. Rendered fonts were read with `CSS.getPlatformFontsForNode`. Pressed states used a real held mouse button (design-lessons 010). Scripts, logs, JSON and screenshots are in [stage5/](stage5/).

## Re-check after fix round 1 (2026-12-11)

**Result: DES-01, DES-02 and DES-12 are closed. No new DES items.** I checked the fix-round builds as given and did not rebuild: release `%TEMP%\saurik-feat008-after\dist` on port 4311 and dry run `%TEMP%\saurik-feat008-dryrun\dist` on port 4312. Both pre-rendered `/hardware` pages contain the `hw-jump__label` element. Scripts and evidence are in [stage5/r1/](stage5/r1/): `recheck.cjs` / `.log` / `.json`, `mock-vs-built.cjs` / `.log`, and `r1-*.png`.

**Correction to my DES-01 snippet.** The developer was right. In my snippet, the base `.hw-jump__label { display: none }` came after the `@media (min-width: 1024px)` block with equal specificity, so it would have hidden the label at every width. The build puts the base rule first (`Hardware.css` line 124, before the media block at 125–130), and the label shows from 1024 up.

### DES-01, hero (release build, Inter and Segoe UI)

| Width | Layout | Hero height | Actions | Chips | "On this page" label | CCTV H2 top / viewport |
| --- | --- | --- | --- | --- | --- | --- |
| 1023 | One column (≤1023 rule) | 603.3 | 2 columns | 1 row under the actions | Hidden (`display: none`; still the nav's name via `aria-labelledby`) | 787.5 / 768 |
| 1024 | Grid 522.7 / 373.3 px | 625.5 (mockup 625.5) | Stacked, 500 × 50 ×2 | 2 rows, bottom aligned with the actions (625.5) | Block, 13 px / 600, `rgb(77, 96, 113)`, 10 px margin, left 618.7 | 825.7 / 768 |
| 1100 | Grid 567 / 405 | 636.7 | Stacked | 2 rows, bottoms aligned | Shown | 836.9 / 800 |
| 1180 | Grid 613.7 / 438.3 | 649.0 | Stacked | 1 row, bottoms aligned | Shown | 849.2 / 800 |
| 1181 | Grid 614.3 / 438.8 | 589.2 | 2 columns | 1 row | Shown | 789.4 / 800 |
| 1280 | Grid 672 / 480 | 610.5 | 2 columns | 1 row | Shown | 810.7 / 800 |
| 1440 | Grid 672 / 480 | 640.8 (mockup 640.8) | 2 columns | 1 row | Shown, left 848 | 841 / 900 (H2 in first viewport) |

- **Stacked actions between 1024 and 1180 px: acceptable.** The same ≤1180 rule stacked the actions in the approved mockup at 1024, where the panel sat in the right column. In the build, the stacked actions and the two-row chips end on the same baseline. The tallest hero in that range is 649 px, close to the mockup's 625.5 px. The 2-row chip wrap at 1024 and 1100 ("Servers" on its own row) is acceptable: the chips stay a left-aligned group under their label. At 1181 the actions switch to 2 columns and the hero drops to 589 px, as designed. See `r1-hero-{1024x768,1100x800,1180x800,1280x800,1440x900}.png`.
- **The "On this page" label is shown only at ≥1024 px.** At 13 px, weight 600 and `#4d6071` it reaches 6.15:1 on canvas. The `nav` has `aria-labelledby="hw-jump-label"` and no `aria-label`, so the name is not doubled.
- **Every width, in both fonts:** overflow 0, no hero link under 44 px, and the H1 is still 3 lines at ≥1024 (4 lines at 360 and 390). Widths from 360 to 1023 are unchanged from round 0.

### DES-02, comparison pill (dry run)

| Width | Columns | Pill (left, width) / second position | Segment padding | Text inset, "Without" (Inter / Segoe UI) | Overflow |
| --- | --- | --- | --- | --- | --- |
| 360 | 145 / 145 px | 5, 145 / 154 | 6 px | 6.7 / 11.7 px each side | 0 |
| 380 | 155 / 155 | 5, 155 / 164 | 6 px | 11.7 / 16.7 | 0 |
| 381 | 155.5 / 155.5 | 5, 155.5 / 164.5 | 8 px | 11.9 / 17 | 0 |
| 390 | 160 / 160 | 5, 160 / 169 | 8 px | 14.2 / 19.2 | 0 |

The pill matches each segment exactly, and both labels are centred within it (equal left and right insets). See `r1-pill-{with,without}-{360,390}.png`.

### DES-12, design artifacts

- `design.md` has a new "Revision after Gate B and Stage 5 (DES-12)" section. Its rows 1, 4 and 5 (§2), the hero layout row (§3), the chip state row (§5) and the §8 known limit are updated.
- `mockup.html` changes:
  - The chips and the "On this page" label replace the panel.
  - AMC moves after the steps.
  - The G-6 leads are used.
  - G-5 sentence case keeps "&".
  - The step H3 inherits its line height.
  - The comparison columns are `minmax(0, 1fr)`, with padding 6 px at ≤380.
- Checks on the revised mockup: the CSS brace depth is 0 in both style blocks (design-lessons 011), and the `div`, `section`, `nav`, `ul` and `li` tags are balanced.
- Mockup against the release build (`r1/mock-vs-built.log`): the hero height, chip rectangles, label position, AMC placement and gap, step H3 (27.9 px), lead and H2 text are identical at 360, 390, 768, 1024 and 1440. The AMC card is 2 to 4 px taller in the build because its title link copies `.lower-item a`. Recorded, not a defect.
- `screens/a-*-first-viewport.png` and `screens/a-*-full.png` were re-rendered. The `state-*` and `a-*-cctv` renders still show the Gate B hero.

## Verdict (round 0, before fix round 1)

- **No blockers.** The build matches the approved type, colour, focus, motion, fallback and image-state values at all five widths.
- **Two should-fix items for the developer:**
  - DES-01: the hero composition at 1024 px and wider
  - DES-02: comparison pill alignment at 360 px. This affects only builds that ship the scene.
- **One should-fix item for the designer:** DES-12, bring `design.md` and `mockup.html` up to date with Q3, Q5 and the accepted deviations.
- Every other listed deviation is accepted.

## Findings

| ID | Area | Width(s) | Expected (approved) | Built (measured) | Severity | Owner |
| --- | --- | --- | --- | --- | --- | --- |
| DES-01 | Hero, deviation (a): Q5 chips in a one-column hero | 1024, 1440 | Mockup hero is `7fr / 5fr`, bottom-aligned, 625.5 px (1024) and 640.8 px (1440) tall. At 1440 × 900 the CCTV H2 starts in the first viewport (top 862). | One column. 48 % of the wrap is empty to the right of the content (460 px at 1024, 593 px at 1440). The chips sit on their own row under the actions, so the hero is 693.5 / 708.8 px tall (+68 px). At 1440 × 900 only the "CCTV and intercom" label shows above the fold, and the H2 is pushed below it. | **should-fix**, closed in fix round 1 | Developer |
| DES-02 | Comparison switch pill (B-DR only) | 360 | Equal-width segments under a CSS pill (HW-5). The pill sits exactly on the selected segment. | The segments are 140.4 + 149.6 px, because "Without visible CCTV" is wider than `1fr` at 13 px. The pill is 145 px wide, so it overhangs "With" by 4.6 px into the gap and starts 4.6 px inside "Without". The label then looks off-centre in the pill (about 5 px left, 10 px right; `stage5/dryrun-business-without-360.png`). At 390 the segments are 160 + 160 and aligned. | **should-fix** (before the stills ship; no effect on B1), closed in fix round 1 | Developer |
| DES-03 | AMC line, deviation (b) | all | Q3: a general service line, not the end of Servers | An H3 card after the four steps, inside How it works. It has the ClipboardCheck icon box, the title link (16 px, weight 650, ink) and the P-09 line (15 px, muted). Hover underlines in `#2456a6` and moves the arrow 3 px. Card padding 14/24/20 px (12/18/18 at ≤760), radius 16 (14). It reads as a general line, not server-only. | accept | — |
| DES-04 | G-5 sentence case, deviation (c) | all | G-5 allows letter-case changes only | "Computer sales & upgrades", "Server installation & service", "Cabling & installation context". "&" is kept, and the approved mockup also kept "&". | accept | — |
| DES-05 | G-6 planning lead, deviation (d) | all | `design.md`: lead = `routes[].description` | The lead is the retired selector's context line ("Business premises and shared operational sites"), 16 px ink. The lead is 1 to 2 lines instead of 2 to 4, so the panel is 33 to 57 px shorter. This is closer to G-6 ("keep the selector's planning text"). | accept (designer updates `design.md`, see DES-12) | Designer |
| DES-06 | No-`:has()` fallback, deviation (e) | 390, 1440 (emulated) | Both premises blocks shown, each starting with its tag | The switch is hidden. "Discuss CCTV for my business" and "…for my home" stack in the action cell, and the guide and notes keep their places. Both planning panels follow, each starting with its tag and icon (`stage5/state-nohas-{390,1440}.png`). Each action names its premises, so nothing is ambiguous. | accept | — |
| DES-07 | Scene cross-fade, deviation (f) (B-DR) | 390, 1440 | 240 ms opacity, user-initiated only | Pointer on the comparison switch: image `transition-duration` 0.24 s. On click, the opacities went 1 → 0.62 → 0.21 → 0 over about 150 to 200 ms with no blur. A premises click (pointer elsewhere) swapped instantly. With nothing hovered or focused, the duration was 0 s. Under reduced motion, every image was 0 s and there were 0 animations. Keyboard uses `:focus-within`, so it also cross-fades. Touch was not tested. | accept | — |
| DES-08 | G-11 comparison focus ring, deviation (g) (B-DR) | 390, 1440 | `#9fd9cf` ring 3 px offset 2 px, with a navy inner ring | Outline `3px solid rgb(159,217,207)`, offset 2 px, plus `box-shadow 0 0 0 2px #12283e`. Sampled pixels: navy right at the pill edge, then mint. Ratios: mint vs navy 9.51:1. Mint vs the dark glass it replaces: 6.64:1 (shop), 7.78:1 (home). Mint never touches the white pill, which closes the known limit in design.md §8 (1.58:1). Beyond the ring's outer edge, where the track border meets the photo, the ratio drops to 2.3:1, or to 1.2:1 on the light right edge. The indicator's own contrast against the unfocused state still passes. Screenshots: `stage5/dryrun-focus-compare-*.png`. | accept | — |
| DES-09 | Gap above the footer, deviation (h) | all | The mockup's shell footer touched the band (0 px) | 80 px of canvas between the dark band and the footer. This comes from the shell footer's `mt-20`. The homepage `/` has a 96 px gap after its S-6 band. That matches the "one site" rule and is outside this feature's scope. | accept (optional shell follow-up) | — |
| DES-10 | Step H3 line height | all | Mockup `line-height: 1.3` (23.4 px) | 27.9 px (inherited 1.55). This copies the homepage `.lower-step h3` exactly, and the homepage sets no line-height. The step is 4.5 px taller. The mockup was the outlier. | accept | — |
| DES-11 | Floating launchers (Lesson 005, shell) | 360, 768, 1024 | Out of scope (design.md §3) | At first load, an elementFromPoint corner probe found overlaps on the "Computers" chip at 360 (1 of 5 points), the premises switch at 768 (WhatsApp pill, 208 px wide) and the "CCTV and intercom" chip at 1024. Nothing in the first viewport was covered at 390 × 844 or 1440 × 900. Every control clears when scrolled. This was **not** compared with the B0 build, so "no worse than before" is unverified. QA covers AC-18 in TC-26. | accept (out of scope) | — |
| DES-12 | Design artifacts | — | `design.md` and `mockup.html` describe what was approved | Both still show the "On this page" panel, AMC at the end of Servers, the `routes[].description` lead and step H3 at 1.3. | **should-fix** (docs), closed in fix round 1 | Designer |

## Exact fixes

**DES-01 (recommended).** At 1024 px and wider, return to the mockup's approved hero grid and put the Q5 chips where the panel was. The left column is unchanged. Add this to `Hardware.css` (page-scoped), after the hero rules:

```css
@media (min-width: 1024px) {
  .hw-page .hw-hero .hw-wrap { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); column-gap: 64px; align-items: end; }
  .hw-page .hw-hero .hw-wrap > :not(.hw-jump) { grid-column: 1; }
  .hw-page .hw-jump { grid-column: 2; grid-row: 1 / span 5; align-self: end; margin-top: 0; }
  .hw-page .hw-jump__label { display: block; }
}
.hw-page .hw-jump__label { display: none; margin-bottom: 10px; color: var(--muted); font-size: 13px; font-weight: 600; line-height: 1.3; }
```

In `Hardware.jsx`, make the nav `aria-labelledby="hw-jump-label"` instead of `aria-label`. Add `<p id="hw-jump-label" className="hw-jump__label">{hero.jumpLabel}</p>` as the nav's first child. Use a real element, not CSS `content`, so the label is not announced twice. "On this page" was approved at Gate B Q2.

- **Trial.** I injected this CSS, with the label drawn through `::before`, into the built page (`stage5/hero-fix.cjs`).
  - **Hero height:** 625.5 px at 1024 and 640.8 px at 1440, equal to the mockup. The chips' bottom lines up with the actions' bottom.
  - **CCTV H2:** back in the 1440 × 900 first viewport (top 841).
  - **Overflow:** 0. The H1 is 3 lines at 522.7 / 672 px wide, as in the mockup.
  - **Screenshots:** `stage5/trial-des01-hero-{1024x768,1440x900}.png`.
- **Below 1024 px:** nothing changes, and the compact chips stay under the actions.
- **The other option is for the owner:** accept the one-column hero as it is. The empty right side is a balance judgement, not an accessibility defect. The cost is the extra 68 px and the H2 dropping below the fold at 1440 × 900.

**DES-02.** Make the comparison segments truly equal, and give the long label room at the narrowest phones:

```css
.hw-page .hw-switch--view { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
@media (max-width: 380px) { .hw-page .hw-switch--view .hw-switch__option { padding: 0 6px; } }
```

I verified this by injection (`stage5/pill-fit.cjs`). At 360 the segments became 145 + 145, aligned with the 145 px pill. "Without visible CCTV" fits with no overflow in Inter (131.6 px of text in a 133 px content box) and in Segoe UI (121.6 px). Nothing changes at 390.

## Per-width record (release B1 unless marked)

All five widths, in both Inter and Segoe UI (font blocked):
- `scrollWidth − innerWidth` = 0.
- The wrap's left edge equals the header logo and the footer container: 16 / 16 / 24 / 32 / 112 px.
- No `a`, `button` or switch label in `<main>` is under 44 px.
- No switch label overflows.
- Every `<main>` element's family starts with "Inter Variable", and none computes to Outfit.
- With Inter loaded, the platform font is "Inter Variable" for the H1, story, H2, intro, chip, segment, FAQ and CTA. With the font blocked, it is "Segoe UI" or "Segoe UI Semibold".

| Width | H1 (size, lines) | CCTV H2 | Story | Hero height (mock) | Other checks |
| --- | --- | --- | --- | --- | --- |
| 360 | 39 px, 4 | 27 px, 2 | 36 px, 3 | 675.9 (824.6) | The hero is 149 px shorter than the mockup because of Q5, as predicted. Premises segments 157 + 157. Scene (B-DR): 328 × 410, 4:5, radius 12. DES-02 applies. The home camera is discernible at the left, about 20 px wide, with `object-position 36% 50%` (R-5 passes, `dryrun-home-with-360.png`). |
| 390 | 41.7 px, 4 | 27 px, 2 | 36 px, 3 | 687.3 (832.8) | Segments 172 + 172. Scene 358 × 447.5. Comparison segments 160 + 160, 13 px. |
| 768 | 46 px, 3 | 27 px, 1 | 36 px, 2 | 596.2 (844.1) | Scene 720 × 480 (3:2). Comparison 2 × 179.8 px, 14 px. |
| 1024 | 48.3 px, 3 | 30.7 px, 1 | 44 px, 2 | 693.5 (625.5) | DES-01. Scene 960 × 540 (16:9). Planning panel in 3 columns. Steps in 4 columns. |
| 1440 | 68 px, 3 | 37 px, 1 | 60 px, 2 | 708.8 (640.8) | DES-01. Scene 1216 × 684, radius 14. |

The scene chip and switch insets measure 11 / 15 / 25 px from the figure's border edge. That is the specified 10 / 14 / 24 px from the padding edge plus the 1 px border, as specified.

### States (390 and 1440)

**Hover and pressed (held mouse, no-preference).** All values match design.md §5.

| Control | Hover | Pressed |
| --- | --- | --- |
| Hero action | `#e0ebfc`, arrow +3 px | border `#2456a6`, `translateY(1px)` |
| Chip | `#edf3fd` (the `.lower-chip` mirror) | `#e0ebfc` |
| Premises segment (unselected) | `rgb(237 243 253 / .8)` | `#e0ebfc` |
| CCTV and computers actions | `#e0ebfc`, arrow +3 px | border `#2456a6`, 1 px press |
| Guide link | underline, arrow +3 px | — |
| AMC title | underline in `#2456a6`, arrow +3 px | — |
| FAQ question | text `#224c88`, chevron circle `#e0ebfc` | — |
| CTA | `#edf3fd`, arrow +3 px | `#e0ebfc`, 1 px press |

Under reduced motion, the fills are the same and there are no transforms.

**Focus (Tab walk, 16 stops in visual order).**
- 3 px `#224c88` at offset 4 everywhere.
- The FAQ buttons use offset 2.
- The premises ring is drawn on the label.
- The closing CTA uses `#9fd9cf`.
- Each radio group is one Tab stop.
- No focused element was under the sticky header (81 px).

**Motion.**
- Reduced motion: 0 animations after load and while scrolling. Every transition computed `none 0s`. The pill jumped instantly.
- No-preference:
  - **Rise:** only on sections below the fold: 200 ms, `cubic-bezier(0.2, 0, 0, 1)`, `translateY(16px)`, fill `auto`. The hero has no rise.
  - **Pill:** `transform 0.3s cubic-bezier(.2,.8,.2,1)`. Sampled every 45 ms: 0 → 94 → 157 → 168 → 174 → 176 px.
  - **Colour and arrow transitions:** 150 ms ease-out.
  - **Shell animations:** the other 3 to 5 running animations belong to the shell launchers, outside `.hw-page`.

**Glass and fallbacks.**

| State | How tested | Result |
| --- | --- | --- |
| Normal | — | Light track `rgba(255,255,255,.6)` with `blur(16px) saturate(1.4)`. Dark track `rgba(18,40,62,.76)` with `blur(16px) saturate(1.3)`. |
| No `backdrop-filter` | Emulated: the `@supports not` block applied and the filter removed | Light track `#fff`, label `#224c88` |
| `prefers-reduced-transparency: reduce` | Emulated (the media query matched) | `#fff`, filter `none` |
| Forced colours | Emulated | Selected segment `2px solid Highlight`; pill hidden |
| JavaScript off | Screenshot only (`state-js-off-*.png`) | Developer's T-10 note covers the switching behaviour |

`backdrop-filter` appears only on `.hw-switch` rules in `Hardware.css`.

### Image states (B-DR)

- **Four states at every width.** The correct image shows. The alt text follows P-12 and ends "(illustration)". 960 w files are used up to 768 and 1600 w from 1024.
- **Q4.** With business and without selected, switching to home kept "without" at all five widths.
- **Sampled label contrast**, measured with the labels hidden. For each label box, I took the lightest backdrop pixel under unselected labels and the darkest under selected ones:
  - white on dark glass: 8.92 to 12.01:1
  - ink on the selected pill: 13.04 to 13.18:1
  - the design.md floor is 4.5:1
- **Failed media.** With `*cctv-scenes*` blocked, the figure is `display: none` with `data-media="failed"`. The H2, story, premises switch, action, guide and notes remain, there is no comparison switch, and overflow is 0 (`dryrun-img-blocked-*.png`). The blocked list was cleared afterwards.

## Not checked

- Safari, Firefox, a real `:has()`-less browser, and real devices. The no-`:has()` and no-glass states were emulated through CSSOM.
- Touch input: the cross-fade on tap, and sticky hover.
- A screen reader. I did not check how the radios are announced.
- Forced colours on a real Windows high-contrast theme. Only the emulated media feature was used.
- Floating-launcher overlap compared with the B0 build (DES-11).
- Image states other than through the concept stills. Final assets may change the crop focus point (R-5).

## Evidence index (`docs/cctv-deterrence/stage5/`)

**Scripts:**
- `lib.cjs`
- `layout.cjs`, with output in `layout-{inter,blocked}.{log,json}`
- `hero.cjs` (`hero.{log,json}`)
- `states.cjs` and `states-nopref.cjs` (`states*.{log,json}`)
- `dryrun.cjs` (`dryrun.{log,json}`)
- `pill-fit.cjs` (`pill-fit.log`)
- `hero-fix.cjs` (`hero-fix.log`)

**Screenshots:**
- `built-{w}x{h}-first-viewport.png`, `built-{w}x{h}-cctv.png`, `built-{w}-full.png` (at 1024 and 1440 the full page is captured at 0.5 scale; fixed launchers appear mid-page as a capture artifact)
- `built-{390,1440}-dark-to-footer.png`
- `focus-*.png`
- `state-{nohas,noglass,forced-colors,js-off}-{390,1440}.png`
- `dryrun-{business,home}-{with,without}-{w}.png`
- `dryrun-focus-compare-*.png`
- `dryrun-img-blocked-*.png`
- `trial-des01-hero-*.png`
