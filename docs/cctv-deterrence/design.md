# FEAT-008: Design specification (Stage 2, T-05)

**Role:** UI/UX Designer · **Date:** 2026-12-11 · **Status:** Approved at Gate B (T-06, 2026-12-11), then revised on 2026-12-11 under DES-12 (see "Revision" below) so that this document and `mockup.html` describe what was approved and built.

## Revision after Gate B and Stage 5 (DES-12)

This revision changes only the items below. Everything else in this document is unchanged from the Gate B version. The [design check](design-check.md) records the evidence.

| Item | Was (Gate B draft) | Now | Source |
| --- | --- | --- | --- |
| Hero index | "On this page" panel with three title-and-line links | Three compact chips (`.hw-chip`, a literal `.lower-chip` mirror): "CCTV and intercom", "Computers", "Servers", with the Camera, Monitor and Server icons, inside `<nav aria-labelledby>`. At ≥1024 the chips sit in the `5fr` column, bottom-aligned with the actions, under a visible "On this page" label (13 px, weight 600, muted, 10 px below). At ≤1023 they sit under the actions (24 px gap, 20 px at ≤760) and the label is hidden, but it is still the nav's name. | Gate B Q5; DES-01 |
| AMC line | A row at the end of Servers | A card after the four How-it-works steps: an H3 under the process H2, 48 px below the steps (36 px at ≤760). Values are unchanged otherwise. | Gate B Q3 |
| Planning lead | `routes[].description` | The retired selector's context line, verbatim: "Business premises and shared operational sites" and "Houses, apartments, and other residential premises". | G-6, deviation (d) |
| Sentence case | The mockup rewrote "&" as "and" in item titles | Only letter case changes, and "&" is kept: "Computer sales & upgrades", "Server installation & service", "Coverage & camera options", and so on. `BUYING_PROCESS` step titles stay as stored. | G-5, deviation (c) |
| Step H3 | `line-height: 1.3` | Inherited 1.55 (27.9 px), which copies homepage `.lower-step h3` exactly | DES-10 |
| No-`:has()` fallback | Two blocks, each an action plus a panel | Both actions stack in the action cell and both tagged panels follow. Each action names its premises. | Deviation (e) |
| Scene cross-fade | User-initiated only | The 240 ms opacity cross-fade applies only while the comparison switch is hovered or contains focus, so a premises change swaps instantly | Deviation (f) |
| Comparison focus | `#9fd9cf` ring, with a 1 px navy inner ring as the fallback | `#9fd9cf` 3 px ring at offset 2, plus a 2 px `#12283e` box-shadow that fills the offset. The ring never touches the white pill, which resolves the §8 known limit. | G-11, deviation (g) |
| Comparison columns | `1fr 1fr` | `minmax(0, 1fr) minmax(0, 1fr)`, with segment padding 6 px at ≤380 px. The percentage-sized pill then always matches its segment. | DES-02 |
| Gap above footer | 0 px in the mockup shell | 80 px from the shell footer's `mt-20` (`/` shows 96 px). Accepted; this is a shell item. | Deviation (h) |

The approved items in §13 are settled: Q1 accepted, Q2 labels approved, Q3 and Q5 as above, Q4 the comparison state is kept, Q6 confirmed.

`mockup.html` now carries the hero, AMC, lead, sentence-case, step-H3 and comparison-column changes. Its hero chips, label and AMC placement match the release build to the pixel at 360 to 1440. The AMC card is 2 to 4 px taller in the build because the title link copies `.lower-item a`. Only `screens/a-*-first-viewport.png` and `screens/a-*-full.png` were re-rendered; the `state-*` and `a-*-cctv` renders still show the Gate B hero.
**Input:** [spec.md](spec.md) (Gate A approved 2026-12-11: D-1 to D-17 as recommended; owner-approved glass visual direction). Architect contract: [technical-design.md](technical-design.md) HW-2 to HW-7 and the trade-offs T-4 to T-10, read on 2026-12-11 after the mockup's first pass.
**Skills used:** `role-ui-ux-designer`, `ux-design-brief`, `ux-journey-mapping`, `website-wireframing`, `visual-design-and-art-direction`, `website-design-system`, `responsive-interaction-design`, `accessibility-and-usability-review`, `agent-handoff`. Pre-flight reading: `agent-memory/design-lessons.md` (lessons 004, 005, 007, 008, 010 to 012 applied) and `agent-memory/shared-lessons.md`.
**Review status:** self-review. No independent design reviewer ran on these artifacts.

**Artifacts (this folder):**
- [mockup.html](mockup.html): treatment A, the whole `/hardware` page in a shell approximation. Query flags: `?premises=home`, `?view=without`, `?font=blocked`, `?glass=off`, `?img=missing`, `?js=off`, `?shell=off` (they can be combined).
- [mockup-b.html](mockup-b.html): treatment B storyboard for the owner-run mobile concept review. Business and home rows at 390 × 844, each with entry, approach, glance, pause, a still, and a failed-media frame.
- [screens/](screens/): headless Edge renders at device pixel ratio 1, captured on 2026-12-11. They are mockup renders, not verification of the build.
  - `a-{360,390,768,1024,1440}-full.png` (full page)
  - `a-{w}x{h}-first-viewport.png` and `a-{w}x{h}-cctv.png` (the CCTV section scrolled in)
  - `state-*-{390,1440}.png`: business or home, with or without, no glass, image missing, JS off, reduced motion with comparison focus, premises focus
  - `state-forced-colors-390.png` and `state-font-blocked-360x640-cctv.png`
  - `b-storyboard-board.png`

The CCTV stills in `assets/` are **concept assets only** (D-17 open). The mockups label them "Concept asset · D-17 open" and "Storyboard sketch · D-17 open". Under HW-6 and G-3, the build ships **without** the scene and the comparison switch until D-17 closes. The launch layout is therefore the one in `state-img-missing-*.png`.

---

## 1. Design decisions in brief

1. **One site.** Every value in `<main>` reuses a value from `src/components/Homepage.css`. These include the type roles, colour roles, grid, section rhythm, label, panel, action, CTA, steps, dark band and focus style. Section 4 lists the only new values, all of them for the CCTV switches and scene.
2. **CCTV comes straight after the hero**, as an Apple-style centred moment. The section opens with a label, then the H2 service heading. The **story headline** follows at display size, then the invitation and the premises switch. The large scene comes next, with the dark-glass comparison switch over its lower-left corner. The action row and the planning detail follow it.
3. **No essential text on the image** (HW-6). The headline sits above the scene, not in the preview's gradient overlay. The only items over the image are a small "Illustration" chip and the comparison switch, and the switch carries its own opaque-enough glass.
4. **The story headline is a `<p>`**, set in the homepage display role (`clamp(36px, 4.3vw, 60px)`, weight 480, the S-5 `.lower-about h2` values). It is the visual hook without being a heading, and the outline stays H1 > H2 > H3 (HW-2.5).
5. **The H1 uses the homepage hero values** (`clamp(46px, 4.72vw, 70px)`, with `clamp(39px, 10.7vw, 54px)` at ≤760 px), as A-2 asks. It stays larger than the story headline at every width.
6. **The hero adds compact in-page chips** (D-10, revised by Gate B Q5). The original draft was an "On this page" panel. The chips sit in the right column at ≥1024 px and under the actions below that (see Revision).
7. **Selected switch segments carry a non-colour cue:** a 1 px `#2456a6` border around the light pill (6.97:1 against the track), and the opaque white pill on dark glass (5.77:1 or better against the track). Because the switches are native radios (ADR-011), the state is also announced as "checked".
8. **The residential journey (Q-1) is distinguished by words and icon, not by colour:** the House icon, the "Residential premises" tag, "Discuss CCTV for my home", and the "Company name is optional…" note. Teal never appears on a hardware action.
9. **The closing band is S-6 with a hardware-only glow.** Both radial glows use `#2456a6`, the label text is `#c9d6e2`, and the label bar is `#7fb0ff`. The teal glow and the mint label from the homepage are dropped on this page. Focus stays `#9fd9cf`, as AC-10 states.

## 2. Page structure and copy placement

Order follows spec section 4 (D-10). The labels are new sentence-case microcopy under P-10 and are Draft until Gate B. All other wording is spec 3.1/3.2, homepage S-2/S-6 wording, or the page's existing wording with sentence case applied (architect G-5, G-6, G-7).

| # | Section, anchor, background | Element order (heading level) | Copy and source |
| --- | --- | --- | --- |
| 1 | Hero, no id, canvas | Label · **H1** · intro · location line · two actions │ compact chips (`nav`, no headings; visible "On this page" label at ≥1024) | Label "Hardware & IT Support" (P-10). H1 P-03. Intro P-04. Location P-05 "Installed and serviced on-site in Tripura." with MapPin. Actions: "Request a quotation" → `hardware_quote`; "WhatsApp equipment enquiry" → `COMPANY_INFO.whatsappLink`, new tab, with a visually hidden "(opens in a new tab)". Chips (Gate B Q5): "CCTV and intercom" → `#cctv`, "Computers" → `#computers`, "Servers" → `#servers`; Camera, Monitor and Server icons. |
| 2 | CCTV, `#cctv`, canvas with top rule | Label · **H2** · story `p` · invitation · premises switch · scene (with "Illustration" chip and comparison switch) · action row (action, guide link, two notes) · planning panel (tag, lead, three **H3** cards, scope note) | Label "CCTV and intercom". H2 P-06. Story P-07. Invitation "Tell us which areas you'd like to cover." Switch "For my business · For my home". Comparison "With visible CCTV · Without visible CCTV". Action "Discuss CCTV for my business" or "…for my home". Guide "Read the CCTV installation guide". Notes: the quotation note (3.1), then P-08. Planning: tag `routes[].context` ("Commercial premises" / "Residential premises") with the Building2 or House icon, lead = the retired selector's context line (G-6; revised), the three current selector cards, and the current package-scope note (G-6). |
| 3 | Computers, `#computers`, white band | Label · **H2** · intro · body · **H3** scope list · action │ panel **H3** "Terms to confirm before purchase" with three items | Label "Computers". H2 "Computer sales & upgrades" (G-5 sentence case, "&" kept). Current subtitle as intro, current paragraph as body, current four scope items, current terms. Action "Request computer quotation" → `hardware_computers`. Item titles are `strong`, not headings. |
| 4 | Servers, `#servers`, canvas | As section 3, plus the "Service clarification" callout after the body | Label "Servers". H2 "Server installation & service" (G-5). Clarification text kept verbatim. Action "Request server installation service" → `hardware_servers`. Panel **H3** "Possible maintenance checks". (The AMC row moved to section 5, Gate B Q3.) |
| 5 | How it works, no id, white band | Label · **H2** │ intro · four steps (**H3**) · AMC card (**H3**) | Label "How it works". H2 and intro kept. The `BUYING_PROCESS` steps, with numbers "01" to "04" shown and `aria-hidden`, and "Step n: " visually hidden in each H3. Then the AMC general service line (Gate B Q3): **H3** link "AMC (annual maintenance contract)" → `hardware_quote`, then the line "Maintenance for your equipment, with terms agreed in your quotation." (P-09). No anchor. |
| 6 | Questions, no id, canvas | Label · **H2** │ four disclosures (**H3** > button) | Label "Questions". H2 kept. `HARDWARE_FAQS`; all four answers are in the HTML (D-16, HW-2.3). |
| 7 | Closing, no id, dark band | Label · **H2** · intro │ CTA | Label "Talk to us" (homepage S-6). H2 promoted from H3, wording kept. Intro kept. CTA "Request itemized quotation" → `hardware_quote`. |

Heading outline (checked in the mockup): one H1, seven H2s, and H3s only under H2s. There is no H4.

## 3. Layout per breakpoint

Grid and section padding are the homepage's. `.wrap` is `min(100% − 32px, 1248px)`, then `− 48px, 1232px` at ≥640 px and `− 64px, 1216px` at ≥1024 px. Section padding is 88 px, 72 px at ≤1023 px and 52 px at ≤760 px. The measured wrap left edge equals the shell header's left edge at every width: 16, 16, 24, 32 and 112 px (design-lessons 004).

| Element | 360 | 390 | 768 | 1024 | 1440 |
| --- | --- | --- | --- | --- | --- |
| Hero | One column. H1 39 px, 4 lines. Actions stacked, 46 px tall. Chips under the actions in 2 rows (44 px); label hidden. | As 360. H1 41.7 px, 4 lines. | One column. H1 46 px, 3 lines. Actions in 2 columns, 50 px tall. Chips in 1 row. | `7fr / 5fr`, bottom-aligned. H1 48.3 px, 3 lines. Actions stacked (≤1180 rule). Chips in the `5fr` column under "On this page", 2 rows, bottoms aligned with the actions. Hero 625.5 px. | As 1024. H1 68 px, 3 lines. Actions in 2 columns. Chips in 1 row. Hero 640.8 px. |
| CCTV head | Centred. H2 27 px, 2 lines. Story 36 px, 3 lines. Switch full width (2 × 157 px). | H2 27 px, 2 lines. Story 36 px, 3 lines. Switch 2 × 172 px. | H2 27 px, 1 line. Story 36 px, 2 lines. Switch inline, 2 equal segments. | H2 30.7 px. Story 44 px, 2 lines. | H2 37 px. Story 60 px, 2 lines. |
| Scene | 4:5, 328 × 410, radius 12 | 4:5, 358 × 448 | 3:2, 720 × 480 | 16:9, 960 × 540 | 16:9, 1216 × 684, radius 14 |
| Comparison switch | Inset 10 px, full width, 13 px labels. Measured 140 + 150 px in Inter. | Inset 10 px, 2 × 160 px | Bottom-left, inset 24 px, 14 px labels, 2 equal segments | As 768 | As 768 |
| Action row | Action full width, guide link below, notes below that | As 360 | Action and guide on one row, notes below | Action, guide, notes in 3 columns; notes right-aligned, max 46ch | As 1024 |
| Planning panel | Cards stacked as icon/text rows | As 360 | As 360 | 3 columns | 3 columns |
| Computers, servers | One column. Panel after the list. Action full width. | As 360 | As 360 | `7fr / 5fr`, 40 px gap | `7fr / 5fr`, 56 px gap |
| Steps | Vertical timeline | As 360 | As 360 | 4 columns with connector | As 1024 |
| Questions | Head above list. Question 16 px. | As 360 | Head above list. Question 17 px. | `5fr / 7fr` | `5fr / 7fr` |
| Closing | One column. CTA stretched. | As 360 | One column. CTA left. | `7fr / 4fr`, CTA right | As 1024 |

**Mobile crop (spec 6.3: "check the home camera remains discernible").** At ≤760 px the 1672 × 941 stills are shown at 4:5 with `object-fit: cover`. The shop uses `object-position: 50% 50%`, which places the camera at about 53 % across and 23 % down. The home uses `36% 50%`, which places the camera at about 11 % across and 35 % down, with the gate in frame. At 390 px the home camera renders about 24 px wide, against about 12 px in a plain 16:9 crop. See `state-home-with-390.png`. If the replacement assets change composition, recompute the focus point. The architect's `<picture>` slot (HW-7) can carry a separate mobile crop instead.

**Measured in the mockup** (headless Edge, Inter Variable loaded and blocked):
- `scrollWidth` equals the viewport width at all five widths, in both fonts.
- No `a` or `button` in `<main>` is under 44 px in either dimension.
- No switch label overflows its segment in either font.

**Floating controls (shell, out of scope).** At 360 × 640, on first load, the shell's chat launcher and WhatsApp button overlap the hero's "WhatsApp equipment enquiry" action (`a-360x640-first-viewport.png`). The action clears once the page is scrolled, so AC-18 ("can be scrolled into a position where it is fully visible") can still pass. This is the existing Lesson 005 shell issue. It is recorded here and not redesigned in this feature.

## 4. Tokens and type

**Reused unchanged** from `Homepage.css`:
- Colours: `--canvas #f7f9f8`, `--surface #fff`, `--ink #12283e`, `--muted #4d6071`, `--line #dce4e9`, `--blue #224c88`, `--accent-hw #2456a6`, `--tint-hw #edf3fd`, hover `#e0ebfc`, chip border `#c5d5ed`, card border `#d8e4e8`, inner rule `#e3eaee`, step ring `#c9d5dc`, media border `#d7e4e5`.
- Shadows: the panel shadow (`0 6px 16px #16385912, 0 1px 3px #1638590d`) and the media/diagram shadow (`0 19px 43px #263b5414`).
- Radii: panel 16 (14 at ≤760), media 14 (12 at ≤760), inner nodes 12, action 8.
- Type: body `400 1rem/1.55`. Label 14 px/600 (13 at ≤760). Section H2 `clamp(27px, 3vw, 37px)`, 595, 1.16, −.038em. Dark H2 `clamp(28px, 3.4vw, 44px)`. Intro `clamp(16px, 1.25vw, 18px)`, 1.56. H3 16 to 19 px, 650, −.015 to −.02em. Caption 12 to 13 px.
- Components: hero action `.action.hardware` (50/46 px, 13 px/650). Section action `.lower-action` (48 px, 14 px/650). Text link `.lower-text-link` (44 px, 16 px/650). CTA `.lower-cta` (52 px, 15 px/650). Steps `.lower-step*`.

**Hardware-only adaptations** (existing values, used in a different place):
- Label bar: solid `#2456a6` instead of the homepage's blue/teal split.
- Dark band: both glows `rgb(36 86 166 / .26–.30)`; label text `#c9d6e2` (the S-6 intro colour); label bar `#7fb0ff` (half of the S-6 bar). CTA hover `#edf3fd` and pressed `#e0ebfc` replace the teal-tinted `#e8f3f0` and `#dcefe9`.
- Story headline: the `.lower-about h2` display values, applied to a `p`.

**FEAT-008 new values** (the owner-approved glass direction; all measured in section 8):

| Token | Value | Use |
| --- | --- | --- |
| Light track | `rgb(255 255 255 / .6)`, 1 px `#c5d5ed`, `backdrop-filter: blur(16px) saturate(1.4)`, shadow `0 5px 20px rgb(22 48 69 / .08), inset 0 1px 0 rgb(255 255 255 / .8)`, padding 4 px | Premises switch |
| Light pill | `linear-gradient(145deg, #fff, #edf3fd)`, 1 px `#2456a6`, shadow `0 2px 7px rgb(34 76 136 / .14), inset 0 1px 1px rgb(255 255 255 / .75)` | Selected premises |
| Dark track | `rgb(18 40 62 / .76)`, 1 px `rgb(255 255 255 / .35)`, `blur(16px) saturate(1.3)`, shadow `0 8px 24px rgb(8 24 36 / .28), inset 0 1px 0 rgb(255 255 255 / .18)`, padding 5 px | Comparison switch |
| Dark pill | `rgb(255 255 255 / .92)`, shadow `0 2px 8px rgb(8 24 36 / .25)`; label `#12283e` | Selected comparison |
| Solid fallbacks | Light: `#fff`. Dark: `rgb(18 40 62 / .9)`. | No `backdrop-filter`, or `prefers-reduced-transparency: reduce` |
| Segment | Min-height 44 px, radius 999, 14 px/600, −.01em; padding 0 18/16 px (≥761) or 0 10/8 px (≤760); comparison labels 13 px at ≤760 | Both switches |
| Scene chip | `rgb(255 255 255 / .9)`, 1 px `#d7e4e5`, 12 px/600 `#4d6071`, inset 14 px (10 at ≤760) | "Illustration" |

Weights: 480, 595, 600 and 650 are variable-axis values, as on the homepage. With the font blocked, Segoe UI renders them as the nearest static weights. Every element in `<main>` computed `"Inter Variable"` as its first family in the mockup.

## 5. Component states

The rules hold at every width unless stated. Hover rules sit inside `@media (hover: hover)`. **Pressed rules must come after the hover block** (design-lessons 010). Every transition sits inside `@media (prefers-reduced-motion: no-preference)`.

| Component | Default | Hover | Focus-visible | Selected or pressed | Reduced motion | No `backdrop-filter` | Media missing, JS off, forced colours |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Hero action (tinted) | `#edf3fd` fill, `#c5d5ed` border, `#224c88` 13 px/650, ArrowRight | Fill `#e0ebfc`; arrow moves 3 px right | 3 px `#224c88`, offset 4 | Border `#2456a6`, fill `#e0ebfc`, `translateY(1px)` | No arrow move or press transform | n/a | Plain link. Forced colours: system `LinkText` |
| Hero action (quiet, WhatsApp) | White fill, otherwise as above; MessageCircle icon | Fill `#e0ebfc` | As above | As above | As above | n/a | As above |
| Hero chip | `.lower-chip` mirror: 44 px, radius 999, white, 1 px `#c5d5ed`, `#224c88` 14/600, 16 px icon `#2456a6` | Fill `#edf3fd` | 3 px `#224c88`, offset 4 | Pressed `#e0ebfc` | No fill transition | n/a | Anchor jump works with no JS; `scroll-margin-top: 7rem` exists globally |
| Section action, CCTV action | `.lower-action` values | Fill `#e0ebfc`, arrow moves | 3 px `#224c88`, offset 4 | Border `#2456a6`, fill `#e0ebfc`, 1 px press | Static | n/a | Plain link |
| Guide link, AMC title link | 16/650 `#224c88` (AMC 16/650 ink) | Underline (AMC in `#2456a6`), arrow moves | As above | Guide pressed `#1b3d6e` | Static | n/a | Plain link |
| Premises switch segment | `#224c88` 14/600 with icon (Building2 or House) | Unselected: `rgb(237 243 253 / .8)` | 3 px `#224c88`, offset 4, drawn on the `label` via `:has(input:focus-visible)` | Selected: light pill, 1 px `#2456a6` border. Pressed (unselected): `#e0ebfc` | Pill jumps; no slide | Track solid `#fff`; text values unchanged | No `:has()`: switch hidden and both premises blocks shown (HW-4). Forced colours: selected segment 2 px `Highlight`/`CanvasText` border, pill hidden |
| Comparison segment | White 14/600 (13 at ≤760) on dark glass | Unselected: `rgb(255 255 255 / .12)` | **3 px `#9fd9cf`, offset 2** (G-11). The ring falls inside the track's 5 px padding, so it is drawn on dark glass rather than the photo. | Selected: white pill, `#12283e` label. Pressed (unselected): `rgb(255 255 255 / .2)` | Pill jumps; image swaps instantly | Track `rgb(18 40 62 / .9)` | Not rendered when media is not ready or fails (HW-4). Forced colours: the scene and switch are hidden; the text and actions remain |
| Scene | 16:9 / 3:2 / 4:5 frame, 1 px `#d7e4e5`, `#f1f5fd → #e6eefb` placeholder fill, reserved by `aspect-ratio`, plus `width`/`height` | n/a | n/a | Active image `opacity: 1`, the others `opacity: 0; visibility: hidden` | Instant swap | n/a | **Image fails or is not ready: the whole figure is removed**, including chip and comparison. Text, the premises switch, the action, guide and notes remain (`state-img-missing-*.png`). Never show the browser's broken-image frame (design-lessons 012). |
| FAQ disclosure | Question 17/650 ink (16 at ≤760), 64 px minimum height, 32 px `#edf3fd` chevron circle, `--line` rules | Question `#224c88`; circle `#e0ebfc` | 3 px `#224c88`, offset 2, radius 6 | Expanded: chevron rotated 180°; answer 16 px/1.6 muted, max 64ch | Rotation instant | n/a | JS off: answer 1 open; answers 2 to 4 hidden but in HTML (G-9) |
| Closing CTA | White, ink 15/650, 52 px | `#edf3fd`, arrow moves | 3 px `#9fd9cf`, offset 4 | `#e0ebfc`, 1 px press | Static | n/a | Forced colours: focus `CanvasText` |

**Loading state.** There is no spinner anywhere. The scene reserves its box. The placeholder gradient shows until the first image decodes, then the image appears without a fade, since the crossfade applies only to user-initiated changes (ADR-011). The other premises' pair loads only after the visitor chooses that premises or the page is idle.

**Empty state.** None applies. Every list is sourced from fixed data. If `HARDWARE_CONFIRMED_OFFERINGS.amc` stops qualifying, the AMC row is omitted and no gap is left (HW-2.4).

**Error state.** The only runtime error is a failed image, covered above. The contact draft messaging is unchanged (FR-13).

## 6. CCTV interaction contract (treatment A)

- **Mechanics follow ADR-011 (T-10).** There are two native radio groups (`hw-premises`, `hw-view`) in `fieldset`s with visually hidden legends ("Choose your premises", "Compare the entrance"), and the `label` is the visible segment. The mockup demonstrates the visuals with `aria-pressed` buttons and a script-measured pill. The build keeps the **visual values above** and uses the architect's radios with `:has()` and the `::before` pill (`width: calc(50% − inset)`, `translateX(0 | 100%)`). Segments are **equal width** (HW-5); the mockup was updated to match and still measures no overflow.
- **Defaults:** business (D-15) and with visible CCTV (D-3).
- **Changing premises** swaps the scene pair, the action label and `href`, and the planning block together. It **keeps** the current comparison state. That avoids a hidden reset, since the visitor's last choice stays visible in the comparison switch.
- **Comparison order:** "With visible CCTV" on the left, matching spec 3.1 and the default.
- **Announcement:** a radio change announces "Without visible CCTV, radio button, checked" natively, so no live region is needed with radios. (The mockup's polite live region exists only because it uses buttons.) The active image's `alt` follows P-12:
  - "Shop entrance with a visible CCTV camera above the door (illustration)"
  - "The same shop entrance without a visible CCTV camera (illustration)"
  - "Home gate with a visible CCTV camera on the house wall (illustration)"
  - "The same home gate without a visible CCTV camera (illustration)"
- **No-`:has()` fallback (HW-4):** both switches are hidden, and the two premises blocks (action row plus planning panel) stack. Each block starts with its tag, "Commercial premises" or "Residential premises", as the short heading the architect asked for. That tag is part of the block in this design, so no extra copy is needed. The scene, if any, stays on the default image.
- **Images (build):** `width="1672" height="941"`, `decoding="async"`, and WebP via the HW-7 slot. The default pair loads eagerly because the scene is near the fold at 1024 and 1440. Load the home pair after the first premises change or when the page is idle.

## 7. Motion

| Motion | Spec | Under reduced motion |
| --- | --- | --- |
| Scroll-in rise (D-11) | ADR-007 Decision 1 as built: `useSectionRise`, 16 px, 200 ms, `cubic-bezier(0.2, 0, 0, 1)`, no fill, never for elements in view at load. Apply `data-rise` to each section's `.wrap`, except the hero. | Does not run |
| Pill slide (new) | `transform` and `width`, 300 ms, `cubic-bezier(.2, .8, .2, 1)`. The preview used 400 ms; 300 ms keeps it brief and is within the 400 ms cap in HW-5. | Instant |
| Scene crossfade (new) | Opacity only, 240 ms ease-out; the outgoing image's `visibility` flips after 240 ms. User-initiated only. The preview's 3 px blur dip is dropped (T-4); I agree with that, because blur on a large photo reads as loading. | Instant swap |
| Colour transitions | 150 ms ease-out on background, border and colour (homepage) | None |
| Arrows and chevron | Arrow moves 3 px right (2 px down on index links), chevron rotates; 150 ms | None |
| Press | `translateY(1px)` on actions and the CTA. No `scale`; the old `active:scale` is retired. | None |

No ambient background motion, no hero settle, no nudge, and no looping animation. Entrance motion never uses `fill: both` (design-lessons 008). In the mockup under reduced-motion emulation, `document.getAnimations().length` was 0 and the pill and image transition durations computed to `0s`.

## 8. Contrast (WCAG 2.2 AA)

Computed with the WCAG relative-luminance formula on 2026-12-11. "Sampled" means rendered pixels: the mockup was screenshotted in headless Edge with the comparison labels made transparent, and I took the lightest backdrop pixel under each unselected label and the darkest under each selected label, at 390 and 1440, in all four scene states and with glass off.

| Pair | Ratio | Need |
| --- | --- | --- |
| Ink `#12283e` on canvas / white | 14.20 / 15.01 | 4.5 |
| Muted `#4d6071` on canvas / white / `#edf3fd` | 6.15 / 6.51 / 5.84 | 4.5 |
| `#224c88` on white / canvas / `#edf3fd` / `#e0ebfc` | 8.55 / 8.08 / 7.67 / 7.10 | 4.5 |
| `#224c88` on the light track (computed `#fcfdfc`) | 8.38 | 4.5 |
| Icons `#2456a6` on white / canvas / tint | 7.10 / 6.72 / 6.37 | 3 |
| Selected pill border `#2456a6` vs track / vs pill fill | 6.97 / 6.37 | 3 (non-colour cue) |
| **White on dark track, worst case over a pure-white backdrop, alpha .76** | **6.89** | 4.5 (the architect's floor is .66 = 5.00) |
| White on dark track, **sampled** over the four stills | 8.81 to 12.36 | 4.5 |
| Ink on the selected dark pill, worst case / sampled | 12.81 / 9.38 to 9.90 | 4.5 |
| Selected dark pill vs track (non-text, worst case) | 5.77 | 3 |
| Focus `#9fd9cf` vs dark track, worst case | 4.37 | 3 |
| Focus `#224c88` on canvas / white / `#edf3fd` | 8.08 / 8.55 / 7.67 | 3 |
| Dark band: white H2 / `#c9d6e2` label and intro / `#9fd9cf` focus, on the band with glow (worst) | 12.19 / 8.25 / 7.72 | 4.5 / 4.5 / 3 |
| CTA ink on white / `#edf3fd` / `#e0ebfc` | 15.01 / 13.3 (≥12.04) / ≥12.04 | 4.5 |
| Scene chip: muted on `rgb(255 255 255 / .9)` over black (worst) | 5.21 | 4.5 |
| No-glass dark track `rgb(18 40 62 / .9)`: white text, worst | above 6.89 (higher alpha) | 4.5 |

Decorative only, never a control's sole boundary: `--line` on canvas 1.22, chip border `#c5d5ed` on white 1.49, step ring `#c9d5dc` on canvas 1.42. Every control is identified by its text label and fill.

**Known limit (resolved in the build):** without an inner ring, the `#9fd9cf` ring would meet the selected white pill at 1.58:1 along one edge. The build adds a 2 px `#12283e` box-shadow in the outline offset (G-11), so the mint sits on navy (9.51:1) and on dark glass (6.64:1 or better, sampled on B-DR).

## 9. Treatment B storyboard (mockup-b.html)

This is for the owner-run concept review (D-2, D-5) only. It is not a build specification, because B needs the C-8 ADR and motion assets first.

- **Same section as A:** label, H2, story, invitation and premises switch, the same action, guide and notes, and the same destinations. B has **no** comparison switch, so the glass treatment applies to the premises switch and a "Replay" control (new microcopy, Draft).
- **Sequence, 4.5 s in total:**
  - 0 to 1.6 s: approach
  - 1.6 to 2.6 s: the person's eyes and head lift toward the camera
  - 2.6 to 4.5 s: pause, then hold on the pause frame. No outcome is shown (D-4).
- **Playback:** plays once when at least half the scene is in view and never loops. Because it is under 5 s, no pause control is needed (WCAG 2.2.2). Replay (44 px, dark glass, RotateCcw icon) appears only after the end.
- **Still:** reduced motion, JS off, Save-Data and forced colours get the pause frame as a still, with alt text that describes the glance and pause.
- **AC-03:** the enquiry action sits below the scene from the first frame, so a visitor can enquire before playback ends.
- **Failed media:** the figure is removed and everything else remains, as in A.
- **Sketch status:** the figure, dashed ring and gaze line are storyboard sketches over the concept stills. The final asset must not add a highlight ring, caption or sound.

## 10. Accessibility checklist against the ACs (design side)

| AC | How the design meets it | Checked in mockup |
| --- | --- | --- |
| AC-01 | Service H2, Tripura, story, both premises choices and the business action are all HTML outside the image | Yes (`state-img-missing-*`) |
| AC-06, NFR-01 | Radios in fieldsets (build); 44 px segments; visible focus on every control | Partly. Targets measured; radio mechanics belong to the build. |
| AC-08, AC-09 | All type and colour values per section 4 | Yes, computed styles at 360 to 1440 |
| AC-10 | 3 px `#224c88` offset 4 everywhere, except `#9fd9cf` on the dark band and the comparison switch (G-11 exception, offset 2) | Yes, computed outline |
| AC-12 | One H1; H2 then H3; no H4 | Yes |
| AC-18 | No horizontal scroll at five widths in two fonts | Yes |
| AC-19 | Transitions only under `no-preference`; rise via ADR-007 | Yes, 0 animations under emulation |
| AC-20 | Section 8 | Yes, computed and sampled |
| AC-24 | Labels name the division and premises; selection has a border or opaque pill; no teal on actions | Yes, including the forced-colours render |

## 11. Deviations from the approved preview, and why

| Preview | This design | Reason |
| --- | --- | --- |
| Story-style H1 and headline in a gradient overlay on the image | H1 stays P-03 (D-14). The story headline (P-07) sits above the scene as a display `p`. | D-14. HW-6 (no essential text on the image). AC-01 holds without media. Text over a varying photo cannot be guaranteed 4.5:1. |
| Dark glass `rgba(18,40,62,.58)` | `.76` | .58 measures 3.92:1 worst case. .76 gives 6.89:1 over pure white, and 8.81:1 or better sampled. |
| Selected light pill with a `rgba(197,213,237,.8)` border | 1 px `#2456a6` border | The preview's border is about 1.4:1 and colour-only; this one is a 6.97:1 non-colour cue (AC-20, AC-24). |
| Selected label `#173e76` | `#224c88` in both states | Avoids a new colour and keeps AC-09's single hardware ink. The pill carries the state. |
| Pill slide 400 ms | 300 ms | Brief motion; within the HW-5 cap. |
| Scene change: blur and opacity dip on a `src` swap | Opacity crossfade between stacked images; no blur | Avoids a flash while the new `src` loads; compositor-only (T-4). |
| Unequal segment widths, script-measured pill | Equal widths, CSS pill (build) | ADR-011 radios work without JS (T-10). |
| "Without" left, "With" right | "With" left (default), "Without" right | Spec 3.1 order; the default sits first. |
| Draft copy ("A moment can make a difference", "My business", "Discuss business CCTV", caption line) | Spec 3.1 wording only | Gate A D-1. |
| Centred closing "Let's plan what matters" | The page's existing closing in the S-6 dark band | D-10, P-11. |
| Preview's own header and footer | Shell approximation; content aligned to the shell grid | Design-lessons 004. |

## 12. Handoff notes for the architect and developer

- **Role mirrors used (HW-2.1 item 4, the final list):**
  - `.wrap`; the section base, `--rule` and `--band` variants, and the dark band with its 1023 px and 760 px reductions
  - label (bar recoloured); section H2; intro; tag
  - panel; panel label (as H3, 19 px); item icon box (40 px, radius 10)
  - hero `.action.hardware`; `.lower-action`; `.lower-text-link`; `.lower-cta`
  - `.lower-head-split`; `.lower-steps` and `.lower-step*`
  - the S-5 display clamp (story); the hero H1 values with the ≤760 override
  - hover, active, reduced-motion and forced-colours companions
- **Not mirrored, and composed from homepage values instead:** `.lower-chip` (the hero index uses panel and item values instead of chips) and `.lower-item` (the check lists use the item grid with a 1 px `#e3eaee` rule).
- **Class names:** the mockup's `.hw-compare` should become `.hw-switch.hw-switch--view` in the build, and the premises switch `.hw-switch--premises`, so that the HW-7 check "backdrop-filter only in `.hw-switch` rules" holds. The mockup's scope is already `.hw-page`.
- **Heading reset:** use `.hw-page :where(h1, h2, h3, p, figure) { margin: 0 }`. With `:is()`, the reset out-ranks single-class spacing rules. That happened in the first mockup pass and collapsed the H1-to-intro gap.
- **Flex gap:** keep each link's visible text in one `span`, with only the label and icon as flex items (design-lessons 009).
- **The comparison focus ring** must stay inside the track: offset 2 px plus width 3 px fits the 5 px track padding.
- **Stage 5 (T-12) will check:**
  - computed font family, weight and size per type-table element at 390 and 1440, with the font loaded and blocked
  - pill and border cues
  - a held-mouse pressed state over CDP
  - the reduced-motion animation count
  - forced colours, the no-glass state, the no-`:has()` state, and the media-missing layout
  - the R-5 pair check on the dry-run build if G-4 is approved

## 13. Open questions for the owner at Gate B

1. **Story headline size.** The story headline is set at display size (36 to 60 px), below the 37 px H2. Is the hook allowed to be visually louder than the service heading? The alternative is the H2 size with muted colour, which is quieter but weakens the "noticed" moment.
2. **New microcopy:** the section labels ("Hardware & IT Support", "CCTV and intercom", "Computers", "Servers", "How it works", "Questions", "Talk to us"), "On this page", "Illustration", and B's "Replay". Approve or revise.
3. **AMC placement.** The AMC row sits at the end of the Servers section (spec row 5). A visitor could read it as server-only. Is that acceptable, or should it move to a short row after How it works? That position is still an H3, but under the process H2.
4. **Comparison state on premises change.** It is kept, not reset to "with". Confirm.
5. **Hero index panel.** It reuses the homepage S-2 lines and adds about 230 to 300 px of hero height at ≤1023 px, which pushes CCTV down on phones (`#cctv` starts at 906 px at 360). The alternative is three compact chips, which saves about 150 px.
6. **Q-1 residential distinction.** The design uses words and an icon, no colour. Confirm that no softer visual treatment is wanted.
7. **D-17 remains open.** Until it closes, A ships without the scene and the comparison switch (G-3), so the "Show the difference" comparison is not visible at launch. The concept review should use mockup.html and mockup-b.html.

## 14. Verification performed, and not performed

**Performed** (mockup only, headless Edge 2026-12-11, scripts in the session scratchpad, not committed):
- overflow and touch targets at five widths in two fonts
- computed type and colour per element
- wrap and shell alignment
- switch label fit
- sampled glass contrast in 10 state renders
- reduced-motion animation count and computed outline values
- forced-colours, no-glass, missing-image and JS-off renders
- a CSS brace balance of 0 in both mockups (design-lessons 011)

**Not performed:**
- anything on the built application (Stage 5, T-12)
- a real screen reader
- a real `:has()`-less browser
- Safari, Firefox or a real mobile device
- B motion, which has no asset yet
- the radio mechanics, which are not in the mockup
