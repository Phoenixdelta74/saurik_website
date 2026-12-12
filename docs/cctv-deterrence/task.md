# FEAT-008: Task checklist (single checklist)

- **Feature:** Hardware page uplift: one site, with CCTV that people notice.
- **Spec:** [spec.md](spec.md). **Gate A was approved on 2026-12-11** (all of D-1 to D-17 as recommended; D-17 is still an open owner action).
- **Design and plan:** [technical-design.md](technical-design.md) (HW-1 to HW-15), [plan.md](plan.md) (steps 0 to 12), ADR-010 and ADR-011 in [decisions.md](../decisions.md). The designer's `design.md` and `mockup.html` are in this folder.
- **Pipeline:** the CLAUDE.md feature delivery pipeline at the complex tier, with three owner gates.
- **Rules:**
  - No build step starts until the owner approves Gate B in chat (T-06) **and** QA's test cases are filled in below (T-07).
  - Nothing in this feature deploys anything.
  - The four concept stills do not ship until D-17 is closed (T-03).

## Stage 1: Spec

- [x] **T-01 · Product Planner.** Wrote `spec.md` (FR-01 to FR-16, NFR-01 to NFR-08, AC-01 to AC-24, copy rows P-01 to P-12, conflicts C-1 to C-8, decisions D-1 to D-17). Revised on 2026-12-09 to cover the whole page.
- [x] **T-02 · Owner (Gate A). Approved 2026-12-11:** "approve all recommendations" (D-1 to D-17, bolded options). The visual and motion direction (glass switches, preview reference) was approved separately on 2026-12-11. This does not authorize deployment.
- [x] **T-03 · Owner (D-17). Closed 2026-12-12:** source is Saurik, no watermark (owner, in chat). Recorded in the `cctvSceneRegister.js` provenance (`termsConfirmed: true`, `status: 'approved'`). Original task: for each of the four CCTV stills, supply the generator name, the account-terms confirmation and the watermark decision. Until then, the stills are concept assets and do not ship. The build is designed to ship without them (HW-6, HW-7). This task blocks only the image states, not the build.

## Stage 2: Technical solution (after Gate A)

- [x] **T-04 · Solution Architect. Done 2026-12-11.**
  - **Outputs:** [technical-design.md](technical-design.md) (HW-1 to HW-15), [plan.md](plan.md) (steps 0 to 12), and **ADR-010** (C-5 page-scoped stylesheet with a parity test; C-6 font preload on `/hardware`) and **ADR-011** (D-17 provenance-gated stills; radio and `:has()` glass switches; the user-initiated transition class), both proposed and appended to `docs/decisions.md`.
  - **C-8:** no ADR, because B is not built (HW-6).
  - **Owner decisions for Gate B:** G-1 to G-12 (HW-15).
  - **Pre-flight reads:** `agent-memory/architect-lessons.md` and `agent-memory/shared-lessons.md`.
  - **Self-review only.** No independent architecture review was run.
- [x] **T-05 · UI/UX Designer (parallel). Done 2026-12-11.** Produce `design.md` and `mockup.html` at 360, 390, 768, 1024 and 1440 px: every section, both premises states, the scene with and without media, the focus, reduced-motion, no-`backdrop-filter` and forced-colours states, and the no-`:has()` fallback.
  - **Constraints from the technical design:**
    - reuse homepage patterns literally (HW-2.1)
    - equal-width switch segments (HW-5)
    - dark-glass alpha of at least 0.66, or a measured overlay (T-5)
    - a selected-segment cue that does not rely on colour (HW-5)
    - comparison focus ring white plus navy (G-11)
    - no essential text drawn on the image (HW-6)
    - a story headline element that keeps the heading outline valid (HW-2.5)
    - Q-1 (residential distinction without teal)
  - **Conflicts:** any conflict with these constraints is recorded as a trade-off in `design.md` and sent to the architect.
- [x] **T-06 · Owner (Gate B). Approved 2026-12-11:** "approve all recommendations". G-1 to G-12 approved as recommended (G-6: fold the old selector's planning text into the new section, keeping its meaning). Designer questions: Q1 accepted; Q2 labels approved as drafted; Q3 AMC moves to a general service line, not the end of Servers; Q4 the with/without choice is kept across a premises switch; Q5 compact in-page chips replace the "On this page" panel; Q6 confirmed. ADR-010 and ADR-011 accepted. D-17 stays open (T-03); under G-3 the page may ship without the scene and comparison switch. This does not authorize deployment.

## Stage 3: Test cases (before build)

- [x] **T-07 · QA Reviewer. Done 2026-12-11.** TC-01 to TC-38 and the AC → TC traceability table are below. Write TC-XX mapped to AC-01 to AC-24 from `spec.md` and the Gate A and Gate B answers only, in the section below. Mark AC-03 as "Not applicable: treatment B not built (D-2)". Mark the image cases (AC-02, the image parts of AC-06, AC-07, AC-20 and AC-23) as runnable on the G-4 dry-run build or after T-03.

## Test cases (QA, Stage 3)

Written by the QA Reviewer on 2026-12-11 (T-07). **Sources:** `spec.md` (AC-01 to AC-24, FR, NFR, P-01 to P-12, D-1 to D-17, section 6.2 failure paths) and the owner's Gate A and Gate B answers (T-02, T-06). The technical design, plan, mockups and code were not used to derive these cases. Every TC starts as **Not run**.

### Common conditions

- **B1, the release candidate.** The FEAT-008 default production build: `npm.cmd run build`, then `npm.cmd run preview`. Before any browser TC, check with `curl` that the served URL returns the pre-rendered `/hardware` HTML rather than the homepage shell (QA lesson 004).
- **B0, the baseline.** The pre-FEAT-008 build, which is the T-08 `%TEMP%\saurik-feat008-before\dist` copy. It is served on a different port for the comparison TCs.
- **B-DR, the image build.** The G-4 local-only concept dry-run build, with the concept stills enabled. **TCs or steps marked [B-DR] run only on B-DR or, after T-03 closes D-17, on a build that ships the stills.** On B1 they are recorded as Blocked, with the reason.
- **Viewports (V5):** 360, 390, 768, 1024 and 1440 px wide. Unless stated otherwise, the height is 800 px for 360 and 390 px, and 900 px for the others.
- **Browser harness:** a fresh headless Chrome profile per scenario, driven over CDP on ports 9600 to 9699, with a busy-port check (lesson 007). At the start of each scenario, reset blocked URLs, emulated media, touch and init scripts (lessons 004 and 006). Use deadlines on every CDP call, and fail any run that produces no samples (lesson 008). Send keyboard Enter with `text: '\r'`.
- **Evidence:** saved under `docs/qa/feat-008-stage6/`, with scripts, JSON results, logs and screenshots. Results are labelled local or mocked. Nothing in this feature is tested live.
- **Do not send anything.** Mailto and `wa.me` navigations are intercepted and only their URLs are recorded. No email or WhatsApp message is sent.

### Test cases

**TC-01 · CCTV section at entry (JS on)** · AC-01, FR-01, D-15
- **Preconditions:** B1 with JavaScript on.
- **Steps:**
  1. At each V5 width, open `/hardware#cctv` and also `/hardware`, then scroll to the CCTV section.
  2. Do not interact with any media or switch.
- **Expected:**
  - Inside the `#cctv` section, the following are visible:
    - the H2 "CCTV installation for homes and businesses in Tripura" (P-06, exact text)
    - the story headline "A visible camera can make someone think twice." (P-07)
    - the invitation "Tell us which areas you'd like to cover."
    - both premises choices, labelled "For my business" and "For my home"
    - the action "Discuss CCTV for my business"
  - "For my business" is selected (D-15).
  - All of these appear before any media interaction and do not depend on an image loading. The same holds on B1 without the scene (G-3).
- **Status:** **Pass** (B1, local). At all five V5 widths, `/hardware#cctv` and `/hardware` scrolled to `#cctv` show P-06, P-07, the invitation, both premises labels and "Discuss CCTV for my business", with business checked and no media present. `sweep-b1.json`, `sweep-b1-*-cctv-business.png`. Round 2 (fixed build, `stage6/r2/`): re-run on the fixed build with the same result (V5 sweep, keyboard, motion and JS-off scripts; the DES-01 hero grid shows no overflow, overlap or order change).

**TC-02 · CCTV section without JavaScript** · AC-01, AC-04, AC-21, G-6, spec 6.2
- **Preconditions:** `dist/hardware/index.html` from B1. Chrome with script execution disabled.
- **Steps:**
  1. Parse the static HTML.
  2. Load `/hardware` with JS off at 390 and 1440 px.
- **Expected:**
  - The static HTML contains all the TC-01 text and both CCTV enquiry `href`s (`/contact?topic=cctv_commercial` and `/contact?topic=cctv_residential`).
  - It contains the guide link, the quotation note and the planning text (coverage, recording and installation) for the default premises, business (G-6, keeping the meaning of the old selector text).
  - With JS off, all of this is visible and every link navigates.
- **Status:** **Pass**. The static HTML has all TC-01 text, both CCTV `href`s, the guide link, the quotation note and the business planning text (`static-b1.json`). With JS off at 390 and 1440, every section is visible, the business default shows, and 9/9 internal links navigate (`motion-nojs-b1.json`, `nojs-b1-*-full.png`).

**TC-03 · Premises switch keeps the action, topic and planning text in sync** · AC-04, FR-04, Q6, spec 6.2
- **Preconditions:** B1 with JS on, at 390 and 1440 px.
- **Steps:**
  1. Select "For my home".
  2. Read the action label and `href`, and the planning text.
  3. Select "For my business" again.
  4. Toggle 5 times, then press the browser Back button once.
- **Expected:**
  - Home shows "Discuss CCTV for my home", linking to `/contact?topic=cctv_residential`, with the home planning text.
  - Business shows "Discuss CCTV for my business", linking to `cctv_commercial`, with the business planning text.
  - Label, `href` and planning text always change together.
  - Home and business are distinguished by words and an icon (Q6).
  - No confirmation prompt appears.
  - Back returns to the previous page, not to an earlier toggle state, and `history.length` does not grow while toggling.
- **Status:** **Pass**. A real click on "For my home" shows only "Discuss CCTV for my home" → `cctv_residential` with the Residential panel. Business reverts it, and five toggles stay in sync at V5. `history.length` was unchanged by toggling at each width (2→2, 5→5, …). After / → /hardware → 6 toggles, Back landed on `/`. Words plus Building2/House icons are present. No prompt appeared. `sweep-b1.json`, `anchors-b1.json`. Round 2 (fixed build, `stage6/r2/`): re-run on the fixed build with the same result (V5 sweep, keyboard, motion and JS-off scripts; the DES-01 hero grid shows no overflow, overlap or order change).

**TC-04 · CCTV enquiry reaches the right contact state** · AC-04, AC-14
- **Preconditions:** B1 with JS on. Mailto and `wa.me` navigation intercepted.
- **Steps:**
  1. With business selected, follow the primary action.
  2. Record the URL, the selected category and the CCTV type.
  3. Go back, select home, and follow the action.
  4. On the home journey, fill the required fields, leave Company empty, and prepare an email draft and a WhatsApp draft.
- **Expected:**
  - Business opens `/contact?topic=cctv_commercial` with commercial CCTV preselected.
  - Home opens `/contact?topic=cctv_residential` with residential CCTV preselected.
  - The home enquiry proceeds with an empty company field, with no validation error.
  - The prepared mailto and `wa.me` URLs contain the residential topic.
- **Status:** **Pass** (round 2). B1 matches B0. Business → `cctv_commercial` (CCTV type commercial). Home → `cctv_residential` (residential). The home draft with Company empty had no validation error. The intercepted mailto subject was "CCTV Sales & Services (Residential Home)", and the `wa.me` text was "...CCTV Sales & Services (Residential Home)". Nothing was sent. `r2/contact-b1-b0.json`.

**TC-05 · Guide link and quotation note in every state** · AC-05, FR-04
- **Preconditions:** B1, plus B-DR for the comparison states.
- **Steps:**
  1. In each premises state, and on B-DR in each comparison state, read the guide link and the quotation note.
  2. Follow the guide link.
- **Expected:**
  - "Read the CCTV installation guide" is present in every state and opens `/services/cctv-installation`.
  - "Your quotation sets out the equipment and installation work included." is present in the section in every state.
- **Status:** **Pass** (round 2). On B1, the guide link and quotation note show in both premises states. On B-DR at 360, 390 and 1440, the guide and note stay visible in every premises × comparison state. `r2/bdr.json`.

**TC-06 · Truthful enquiry wording** · AC-05, FR-13, CLAUDE.md Smart Enquiry System
- **Preconditions:** B1. Contact reached from `cctv_commercial`, `cctv_residential` and `hardware_quote`.
- **Steps:**
  1. Prepare an email draft and a WhatsApp draft from each topic.
  2. Read the status text and its live-region announcement.
  3. Read every action and WhatsApp label on `/hardware`.
- **Expected:**
  - The status text says a draft was opened or a WhatsApp message was prepared for the visitor to review and send. It never says "sent" or "received".
  - `/hardware` labels describe discussing, requesting, starting or preparing an enquiry.
  - Status changes are announced in a live region.
- **Status:** **Pass** (round 2). For `cctv_residential`, `cctv_commercial` and `hardware_quote`, the `role=status` live region says "If your email app opened, review the draft and send it... Nothing has been sent by this website." This is identical to B0. "sent" occurs only in "Nothing has been sent". The WhatsApp button reads "send this directly via WhatsApp" and opens a prepared `wa.me` link (intercepted). The `/hardware` labels are discuss/request wording. `r2/contact-b1-b0.json`.

**TC-07 · [B-DR] Comparison A: with and without visible CCTV** · AC-02, FR-02, D-3, Q4
- **Preconditions:** B-DR with JS on, at 360, 390 and 1440 px. Runnable only on the G-4 dry run or after T-03. Blocked on B1.
- **Steps:** For business, then home:
  1. Note the default comparison state.
  2. Switch to "Without visible CCTV", then back to "With visible CCTV".
  3. Read the selected state and the action `href` in each state.
  4. With "Without" selected, switch premises.
- **Expected:**
  - The default is "With visible CCTV" (D-3).
  - The same scene (crop, light and subjects) stays recognisable. The camera disappears and then reappears, and the image `alt` text changes to match (P-12, which states whether a camera is visible and labels the image an illustration).
  - The selected label updates both visually and in the accessibility tree.
  - The premises-specific action works in both comparison states.
  - The comparison choice persists across a premises switch (Q4). The switch is reversible any number of times.
  - At 360 px the home camera is discernible in the crop. Any doubt is recorded as an observation for the designer's R-5 check.
- **Status:** **Pass** (round 2, B-DR local concept dry run). At 360, 390 and 1440, the default is "With visible CCTV". Without and with swap to the matching still, the alt text follows (P-12, "(illustration)"), and the AX tree updates the radio checked state. The action is correct in both states. "Without" persists across a premises switch (Q4). Six toggles reversed cleanly, and `history.length` did not change. Home crop `object-position` is 36% 50% at ≤760 (designer R-5). `r2/bdr.json`, `r2/bdr-*.png`.

**TC-08 · Shipping without the scene (G-3, D-17 open)** · AC-02, AC-07, AC-15, AC-23, D-17
- **Preconditions:** B1 with D-17 still open.
- **Steps:**
  1. Search `dist/` for the four concept stills and any reference to them.
  2. Load `/hardware` at V5 and record network requests.
  3. Inspect the CCTV section.
- **Expected:**
  - No concept still is in `dist/`, referenced in HTML, CSS or JS, or requested.
  - No empty media frame, broken-image icon or orphaned placeholder appears.
  - A with/without comparison switch is not shown when there is no scene to compare. See ambiguity note A-4.
  - The TC-01 content is complete.
- **Status:** **Pass**. `dist/media/` is absent. No `cctv-scenes` reference is in `dist/hardware/index.html`, and there are 0 scene requests at V5. There is no `img`, `figure` or `hw-view` radio in `<main>` (no comparison switch, A-4) and no empty frame. TC-01 content is complete. `sweep-b1.json`, `static-b1.json`. Round 2 (fixed build, `stage6/r2/`): re-run on the fixed build with the same result (V5 sweep, keyboard, motion and JS-off scripts; the DES-01 hero grid shows no overflow, overlap or order change).

**TC-09 · Treatment B** · AC-03
- **Status:** **Not applicable: treatment B not built (D-2).** QA re-opens this TC only if a B build is introduced.

**TC-10 · Keyboard operation of the CCTV controls** · AC-06, NFR-01
- **Preconditions:** B1, plus B-DR for the comparison switch. JS on at V5.
- **Steps:**
  1. Tab from the page start into the CCTV section.
  2. Operate the premises control with the keyboard (Tab, Arrow keys, Space and Enter as its role requires).
  3. On B-DR, operate the comparison control the same way.
  4. Tab to the action and the guide link, and activate each with Enter.
  5. Query the accessibility tree.
  6. Measure the bounding boxes.
- **Expected:**
  - Focus is visible on every control, and the order follows the visual order.
  - Selected state is exposed to assistive technology: a radio with `checked`, or `aria-checked`/`aria-pressed`, with an accessible name and a group name.
  - The selection changes with the keyboard. Each key event is asserted to change state (lesson 004).
  - Every target is at least 44 × 44 px.
  - There is no horizontal scroll at any width, and the controls stay readable.
  - On B-DR, the comparison focus ring follows G-11: `#9fd9cf` with a navy inner ring, and at least 3:1 against the image or glass behind it.
- **Status:** **Pass** (round 2, now including the comparison control on B-DR). Arrow Right moved the checked value from with to without. Focus is a 3 px `rgb(159,217,207)` ring, offset 2 px, with a 2 px `#12283e` inner ring: 9.51:1 against the navy ring. The pixels beyond the outer edge (the photo or track edge) measure 1.7 to 2.1:1, so the indicator relies on the two-tone ring (designer DES-08, accepted). Round 1 B1 results re-run on the fixed build, unchanged (`r2/keyboard-b1.json`).

**TC-11 · Reduced motion in the CCTV section** · AC-07, AC-19, NFR-04
- **Preconditions:** B1 and B-DR, with `prefers-reduced-motion: reduce` emulated.
- **Steps:**
  1. Load the page.
  2. Switch premises, and on B-DR switch comparison.
  3. Sample `document.getAnimations()` and the computed `transition-duration` during each switch.
- **Expected:**
  - No running animation, sliding pill motion or scene cross-fade. Each state change is instant.
  - A still image is shown on B-DR.
  - Treatment B's reduced-motion still is not applicable (TC-09).
- **Status:** **Pass** (round 2). B1 as before (`r2/motion-nojs-b1.json`). B-DR under reduce: 0 animations during the comparison switch, image `transition-duration` 0s, and a still image is shown. `r2/bdr.json`.

**TC-12 · [B-DR] Failed media** · AC-07, NFR-02, spec 6.2
- **Preconditions:** B-DR, with `Network.setBlockedURLs` on the CCTV image URLs. Cleared afterwards and checked to be cleared.
- **Steps:**
  1. Load the page at 390 and 1440 px.
  2. Switch premises and comparison.
- **Expected:**
  - The service heading, story headline, active premises, enquiry action, guide link and quotation note stay visible and operable.
  - No essential text is drawn only on the image.
  - No broken-image icon overlaps text, and the layout does not collapse.
- **Status:** **Pass** (round 2, B-DR). With `*cctv-scenes*` blocked at 390 and 1440, the figure is `display:none` (`data-media=failed`). The heading, story, premises switch, action (it switches to home correctly), guide and note stay visible. There are 0 broken-image icons and no overflow. After clearing the block (`blockedURLs []`), the still shows again. `r2/bdr.json`, `r2/bdr-*-failed-media.png`.

**TC-13 · Glass switch fallbacks** · AC-06, AC-20, owner visual direction ("legible fallback without backdrop blur")
- **Preconditions:** B1, plus B-DR for the comparison switch.
- **Steps:**
  1. Load the page with a test stylesheet injected that forces `backdrop-filter: none`.
  2. Repeat with forced colours (`forced-colors: active`).
- **Expected:**
  - The switch labels stay legible at 4.5:1 or better.
  - The selected segment stays identifiable.
  - The controls stay operable.
- **Note:** the injected override only approximates a browser without `backdrop-filter`. Record it as an emulated result.
- **Status:** **Pass** (round 2, emulated). B1 premises switch at 390 and 1440, with `backdrop-filter` forced to none: the track is `rgba(255,255,255,.6)` on canvas and the labels stay `#224c88` (about 8:1). The selected pill keeps its 1 px `#2456a6` border (6.95:1 against the track), and Arrow keys still work. With forced colours: the pill is hidden, the selected label has a 2 px Highlight border and the unselected label 1 px CanvasText, and the switch is still operable. B-DR comparison labels without backdrop: worst unselected 7.1:1, selected ≥12.9:1. `r2/r2-b1.json`, `r2/tc13-*.png`, `r2/bdr.json`.

**TC-14 · Typography parity (computed and rendered)** · AC-08, FR-05, D-8
- **Preconditions:** B1 at 1440 px, after `document.fonts.ready`.
- **Steps:** For the H1, every H2 and H3, a body paragraph, a label, a link and a button in `<main>`:
  1. Read the computed `font-family`, `font-weight`, `line-height`, `letter-spacing` and `font-size`.
  2. Read `CSS.getPlatformFontsForNode` (lesson 003).
  3. Scan every element in `<main>` for Outfit.
- **Expected:**
  - Every font-family starts with `"Inter Variable"`, and the rendered platform font is Inter Variable.
  - No `<main>` element computes to or renders Outfit.
  - H1: weight 480, line-height 1.04, letter-spacing −0.046em. Its size falls within `clamp(46px, 4.72vw, 70px)` or `clamp(36px, 4.3vw, 60px)`.
  - H2: weight 595, line-height 1.16, letter-spacing −0.038em, `clamp(27px, 3vw, 37px)`. The dark-band H2 may use `clamp(28px, 3.4vw, 44px)`.
  - H3: weight 650.
  - Body text: weight 400, line-height 1.55.
  - No `text-transform: uppercase` on headings or labels.
  - Body copy is at least 14 px and captions at least 13 px.
- **Status:** **Pass with notes**. Computed family `"Inter Variable", "Segoe UI", system-ui, sans-serif` on all sampled elements. Rendered glyphs (`getPlatformFontsForNode`, 170 nodes) are 100 % Inter Variable at 1440 and 390, with 0 Outfit. H1 480/1.04/−0.046em is 67.97 px at 1440 (4.72vw). Story 480 at 60/36 px. H2 595/1.16/−0.038em at 37/27 px, dark band 44/28. H3 card titles 650; the FAQ question H3 text renders 650 in its button. Body `.lower-item__line` mirror 15/1.5; other body 16/1.55–1.56. No uppercase. Labels and hero actions are 13 px at ≤760, as on the homepage. Notes O-1 and O-3. `sweep-b1.json`. Round 2 (fixed build, `stage6/r2/`): re-run on the fixed build with the same result (V5 sweep, keyboard, motion and JS-off scripts; the DES-01 hero grid shows no overflow, overlap or order change).

**TC-15 · Font loading and fallback** · AC-08, AC-23, NFR-08, spec 6.2
- **Preconditions:** B1 with a cold cache.
- **Steps:**
  1. Record the font requests.
  2. Reload with `/fonts/InterVariable-latin.woff2` blocked.
- **Expected:**
  - Inter Variable is requested once, from the same origin.
  - When the file is blocked, text renders in `"Segoe UI"`/`system-ui`, stays legible, and is never invisible while the font loads.
  - No preload-unused warning appears in the console 3 s after load.
- **Status:** **Pass** (round 2). Cold load: one same-origin request, `/fonts/InterVariable-latin.woff2` 200, and every sampled node renders Inter Variable. With the font blocked, text renders in Segoe UI / Segoe UI Semibold, the H1 is visible (212 px tall), and `document.fonts` status is "error" with no invisible text. No preload console warning after 3.5 s. `r2/r2-b1.json`.

**TC-16 · Colour parity** · AC-09, FR-06, D-7, PD-2
- **Preconditions:** B1 at 1440 and 390 px, in both premises states.
- **Steps:** Walk every element in `<main>` and collect its computed `color`, `background-color`, `border-*-color` and `outline-color`.
- **Expected:**
  - Headings and body text are `rgb(18, 40, 62)`.
  - Secondary text is `rgb(77, 96, 113)`.
  - Rules are `rgb(220, 228, 233)` and card borders `rgb(216, 228, 232)`.
  - The canvas is `rgb(247, 249, 248)` and cards are `rgb(255, 255, 255)`.
  - Hardware link and action text is `rgb(34, 76, 136)`.
  - Hardware top rules and icons are `rgb(36, 86, 166)`.
  - No element uses `rgb(16, 42, 67)` (#102A43), `rgb(72, 97, 116)` (#486174) or `rgb(214, 225, 229)` (#D6E1E5).
  - The D-10 dark closing band is checked against the homepage S-6 values instead. See ambiguity note A-1.
- **Status:** **Pass**. The colour walk at 1440 and 390 in both premises states found ink `rgb(18,40,62)`, muted `rgb(77,96,113)`, action ink `rgb(34,76,136)`, decorative `rgb(36,86,166)`, rules `rgb(220,228,233)`, card borders `rgb(216,228,232)`, canvas and white surfaces. Extra values `#c5d5ed`, `#c9d5dc`, `#e3eaee` and `#edf3fd` all come from `Homepage.css`. The dark band uses the S-6 values (white H2, `#c9d6e2` intro; A-1). 0 occurrences of #102A43, #486174, #D6E1E5 or any teal. `sweep-b1.json`. Round 2 (fixed build, `stage6/r2/`): re-run on the fixed build with the same result (V5 sweep, keyboard, motion and JS-off scripts; the DES-01 hero grid shows no overflow, overlap or order change).

**TC-17 · Focus style and tab order across `<main>`** · AC-10, FR-07, G-11
- **Preconditions:** B1 at 1440 and 390 px, plus B-DR.
- **Steps:**
  1. Tab through every focusable element in `<main>`, then Shift+Tab back.
  2. For each element, read the computed `outline` and `outline-offset` and the bounding box.
- **Expected:**
  - Each element shows a 3 px solid `rgb(34, 76, 136)` outline with a 4 px offset.
  - The dark band uses `rgb(159, 217, 207)`.
  - The comparison switch follows the G-11 exception.
  - The DOM tab order matches the visual top-to-bottom order.
  - No element is skipped or unreachable, and nothing traps focus.
  - Focus is never hidden under the sticky header or the floating controls.
- **Status:** **Pass with note**. 16 focusable elements in `<main>`, forward and back in visual order. 3 px `rgb(34,76,136)` offset 4 px; dark band `rgb(159,217,207)`. Once scrolling settles, nothing sits under the 81 px sticky header or a floating control at 1440, 390 or 360. Nothing is skipped or trapped. The FAQ buttons use offset 2 px (O-1). `keyboard-b1.json`, `focus-probe.json` (360/390), `focus-probe-1440.json` (the first 1440 run in `focus-probe.json` rendered unstyled under machine load and is invalid). Round 2 (fixed build, `stage6/r2/`): re-run on the fixed build with the same result (V5 sweep, keyboard, motion and JS-off scripts; the DES-01 hero grid shows no overflow, overlap or order change).

**TC-18 · Side-by-side parity with the homepage** · AC-11, G-12
- **Preconditions:** `/` and `/hardware` on B1 at 1440 px, then 390 px.
- **Steps:** Compare these pairs on font-family, size, weight, letter-spacing, line-height, colour, fill, border colour and width, radius, min-height and box-shadow:
  - the homepage S-2 H2 with a `/hardware` section H2
  - the S-2 "Request a hardware quote" action with a `/hardware` section action
  - an S-2 panel with a `/hardware` card
  - a homepage chip with a `/hardware` hero chip (Q5)
- **Expected:**
  - All listed properties match within each pair.
  - The premises toggle follows G-12. It is compared against the approved glass reference rather than `.lower-chip`. See ambiguity note A-2.
- **Status:** **Pass** (round 2). At 1440 and 390, `/` vs `/hardware` computed styles are identical for the H2 pair (`.lower h2` / `#hw-computers-heading`), the action pair ("Request a hardware quote" `.lower-action` / `.hw-action`) and the chip pair (`.lower-chip` / `.hw-chip`). The panel pair differs only in `min-height` (auto vs 0px), which has no visible effect because neither panel is height-constrained. The premises toggle matches the approved glass values in `design.md` (track `rgba(255,255,255,.6)`, blur 16 px saturate 1.4, pill 1 px `#2456a6`), per G-12 and A-2. `r2/r2-b1.json`.

**TC-19 · Section order and heading outline** · AC-12, FR-08, D-10, Q3, Q5
- **Preconditions:** `dist/hardware/index.html` and the hydrated page on B1.
- **Steps:**
  1. List the headings with their levels, in document order, and the section order.
  2. Compare the static list with the hydrated list.
- **Expected:**
  - Sections appear in this order:
    1. hero, with compact chips to `#cctv`, `#computers` and `#servers` (Q5)
    2. CCTV
    3. Computers
    4. Servers
    5. How it works
    6. Questions
    7. Closing dark band
  - The AMC general service line (Q3) is present and is not the last item of the Servers section.
  - There is exactly one `h1`.
  - Every `h3` follows an `h2`. There is no `h4` without an `h3`, and no level is skipped.
  - The story headline does not break the outline.
  - The closing heading is an `h2`, and the four process steps are `h3`.
  - The static outline equals the hydrated outline.
- **Status:** **Pass**. Order: hero (chips to #cctv, #computers, #servers) → CCTV → Computers → Servers → How it works (AMC H3 after the steps, not in Servers) → Questions → dark closing. One `h1`. Every `h3` follows an `h2`; no `h4`. The story is a `p`. The closing is an `h2`; the steps are `h3` with a screen-reader-only "Step N:" prefix. The hydrated outline equals the static outline at all V5 widths. `static-b1.json`, `sweep-b1.json`. Round 2 (fixed build, `stage6/r2/`): re-run on the fixed build with the same result (V5 sweep, keyboard, motion and JS-off scripts; the DES-01 hero grid shows no overflow, overlap or order change).

**TC-20 · Anchors land below the sticky header** · AC-13, FR-09, spec 6.2
- **Preconditions:** B1 at 390 and 1440 px.
- **Steps:**
  1. Load each of `/hardware#cctv`, `#computers` and `#servers` directly.
  2. Follow the Footer links from `/` and from `/hardware` itself.
  3. Follow the homepage S-2 links.
  4. Follow the hero chips.
  5. Load `/hardware#amc`, an unknown anchor.
- **Expected:**
  - Each lands on the matching `<section id>`, and its heading is fully visible: the heading's top is at or below the sticky header's bottom, and its bottom is inside the viewport.
  - `#amc` loads at the top with no error and no console exception.
- **Status:** **Pass** (after harness retest). Direct `#cctv`, `#computers` and `#servers`, the Footer from `/` and from `/hardware` (A-7), the S-2 links and the hero chips land with the heading fully below the 81 px header at 390 and 1440. `#amc` stays at the top with no error. First run: the Footer link at 1440 "missed". Cause: the link wraps to two lines and the harness clicked its bounding-box centre (it hit the `li`, the same on B0). Re-clicked on its first line box, it passed at 1440, 1024 and 390. `anchors-b1.json`, `footer-probe.json`, `footer-retest.json`.

**TC-21 · Every destination in `<main>`** · AC-14, FR-10
- **Preconditions:** B1, with `src/data/companyData.js` read for `COMPANY_INFO.whatsappLink`.
- **Steps:**
  1. Collect every `a[href]` in `<main>`, both static and after toggling premises.
  2. Follow each internal link.
  3. Read the WhatsApp anchor's attributes without opening `wa.me`.
- **Expected:**
  - The link set equals section 4:
    - `hardware_quote` (hero, AMC line, closing)
    - `cctv_commercial`
    - `cctv_residential`
    - `hardware_computers`
    - `hardware_servers`
    - `/services/cctv-installation`
    - the WhatsApp link
    - the three in-page anchors
  - No other external link.
  - Each contact link opens `/contact` with the matching category preselected. `hardware_quote` preselects "General Hardware Quotation".
  - WhatsApp: the `href` equals `COMPANY_INFO.whatsappLink`, with `target="_blank"` and `rel` containing `noopener` and `noreferrer`.
- **Status:** **Pass** (link set). The link multiset matches section 4. The WhatsApp `href` equals `COMPANY_INFO.whatsappLink`, with `target=_blank` and `rel="noopener noreferrer"`. There is no other external link, and the set is the same after toggling. All 9 internal links navigate to the right page (JS off). Per-topic category preselection is covered by TC-36 (Blocked). `static-b1.json`, `sweep-b1.json`, `motion-nojs-b1.json`. Round 2 (fixed build, `stage6/r2/`): re-run on the fixed build with the same result (V5 sweep, keyboard, motion and JS-off scripts; the DES-01 hero grid shows no overflow, overlap or order change).

**TC-22 · Content preserved and sourced from data** · AC-15, FR-11, G-6
- **Preconditions:** `dist/hardware/index.html`, `src/data/` and the B1 source tree (Stage 6 code review).
- **Steps:**
  1. Check each FR-11 item in the static HTML against `src/data/`.
  2. Check that `Hardware.jsx` and its components contain no hardcoded business copy.
- **Expected:**
  - The static HTML contains:
    - the computer scope and the terms-to-confirm content
    - the server scope
    - the service clarification (installation and service only, no public cloud hosting or server rental)
    - the maintenance checks
    - the four `BUYING_PROCESS` steps
    - the four `HARDWARE_FAQS` questions and answers
    - the old selector planning text, with its meaning kept (G-6)
  - Warranty and condition are stated as "as stated in the quotation".
  - The rendered business copy comes from `src/data/`.
- **Status:** **Pass**. All FR-11 items are in the static HTML (computer scope and terms, server scope, service clarification, maintenance checks, four `BUYING_PROCESS` steps, four FAQs, and the G-6 planning text for both premises). Warranty and condition are "stated in/identified in the quotation". Code review: `Hardware.jsx` and `components/hardware/*` render copy only from `HARDWARE_PAGE`, `BUYING_PROCESS`, `HARDWARE_FAQS` and `COMPANY_INFO`; there is no hardcoded business copy.

**TC-23 · Claims audit (negative constraints)** · AC-15, FR-12, FR-13, spec 3.1 and 3.2
- **Preconditions:** `dist/hardware/index.html` and the hydrated text in each premises state.
- **Steps:**
  1. Run a case-insensitive search for: 24/7, guarantee, best, leading, trusted, certified, Northeast, Assam, networking, security, crime prevention, monitoring, emergency, free site visit, complete coverage, and "sent"/"received" in an enquiry context.
  2. Extract every number.
  3. Map every visible sentence to `src/data/` or a section 3 row.
- **Expected:**
  - No banned term appears in a claim context. Any hit is listed with its context and judged.
  - Every number is in `src/data/` or is a step number.
  - No metric, count, testimonial, logo, certification, partnership, warranty promise, response time, coverage outside Tripura, hosting, rental, networking or crime-prevention outcome appears.
  - Every sentence traces to a source.
  - Labels are in sentence case (G-5).
- **Status:** **Pass**. The banned-term scan hits only non-claim, pre-existing uses: "security requirements" (remote-viewing FAQ), "preventive maintenance", "SMART monitoring" (disk health) and warranty "stated in the quotation". Numbers are DDR4/DDR5, 3D and step numbers only. No metric, testimonial, certification, response time or coverage outside Tripura. Labels are sentence case. `tc23-claims-scan.log`.

**TC-24 · Intercom and AMC lines** · AC-16, FR-14, D-12, Q3
- **Preconditions:** B1.
- **Steps:**
  1. Read the CCTV section.
  2. Find the AMC line.
  3. Follow its link.
- **Expected:**
  - P-08 ("Intercom installation can be included in the same enquiry.") appears in the CCTV section.
  - P-09 ("AMC (annual maintenance contract): Maintenance for your equipment, with terms agreed in your quotation.") appears on a general service line, not at the end of Servers (Q3).
  - The AMC line has no price, duration, response time or other term.
  - Its link opens `/contact?topic=hardware_quote` with "General Hardware Quotation" preselected.
  - No `id="amc"` anchor is added.
- **Status:** **Pass** (preselection part Blocked with TC-36). P-08 is in the CCTV notes. P-09 is a general line after the process steps (H3 link "AMC (annual maintenance contract)" plus "Maintenance for your equipment, with terms agreed in your quotation."), not in Servers, with no terms. The link goes to `/contact?topic=hardware_quote`. There is no `id="amc"`.

**TC-25 · FAQ crawlability and disclosure** · AC-17, FR-15, D-16, G-9
- **Preconditions:** `dist/hardware/index.html`. B1 with JS on and with JS off.
- **Steps:**
  1. Count the questions and answers in the static HTML.
  2. With JS on, operate each question with Enter and then Space. Read `aria-expanded`, the answer's visibility and the accessibility tree.
  3. With JS off, view the FAQ.
- **Expected:**
  - The static HTML contains all four questions and all four answers.
  - Each question is a `button` whose `aria-expanded` matches its state.
  - Both Enter and Space toggle a question.
  - Collapsed answers are hidden visually and from assistive technology.
  - With JS off, answers 2 to 4 stay hidden, but all four are present in the HTML (G-9).
- **Status:** **Pass**. 4 questions and 4 answers are in the static HTML. Each is a `button` with `aria-expanded` and `aria-controls`; the answer is `role=region` with `hidden` when collapsed. Enter and Space each toggled every question (state asserted). Only the expanded answer is in the AX tree. With JS off, answer 1 is visible and answers 2–4 are hidden (G-9). `keyboard-b1.json`, `focus-probe.json`, `motion-nojs-b1.json`. Round 2 (fixed build, `stage6/r2/`): re-run on the fixed build with the same result (V5 sweep, keyboard, motion and JS-off scripts; the DES-01 hero grid shows no overflow, overlap or order change).

**TC-26 · Responsive layout and covered actions** · AC-18, NFR-03
- **Preconditions:** B1 at V5, in both premises states, with the WhatsApp and chat controls in their resting state.
- **Steps:**
  1. Scroll the full page and record `document.documentElement.scrollWidth`.
  2. Check for clipped text (`scrollWidth > clientWidth` on text nodes and containers) and overlapping text boxes.
  3. Scroll each section's primary action into view, then use `elementFromPoint` at its four corners and centre.
- **Expected:**
  - `scrollWidth` is never greater than the viewport width.
  - No text is clipped or overlapping.
  - Each primary action can be placed fully visible and is not covered by the WhatsApp or chat control.
  - Screenshots are saved for each width.
- **Status:** **Pass**. `scrollWidth` equals the viewport at all V5 widths in both premises states. No clipped text. The only text "overlap" is the visually hidden legend (false positive). Every primary action centres fully visible, and `elementFromPoint` at its centre and corners never hits the WhatsApp or chat control (corner misses are on the action's own rounded parent). Screenshots: `sweep-b1-{w}-full.png`. Round 2 (fixed build, `stage6/r2/`): re-run on the fixed build with the same result (V5 sweep, keyboard, motion and JS-off scripts; the DES-01 hero grid shows no overflow, overlap or order change).

**TC-27 · Reduced motion across the page** · AC-19, NFR-04, D-11
- **Preconditions:** B1 with `prefers-reduced-motion: reduce`.
- **Steps:**
  1. Load the page and wait 1 s.
  2. Sample `getAnimations()`, then scroll to the end in steps, sampling at each step.
  3. Hover each action and chip and read `transition-duration`.
- **Expected:**
  - No running animation after load or after scrolling.
  - No hover transition plays.
  - Every section is fully visible (opacity 1 and no transform offset) without scrolling it into view.
- **Status:** **Pass**. Reduce: 0 animations after load and at every scroll step. All sections have opacity 1 and no transform before scrolling. Hover transitions on actions, chips, CTA, links and FAQ are `0s`. `motion-nojs-b1.json`. Round 2 (fixed build, `stage6/r2/`): re-run on the fixed build with the same result (V5 sweep, keyboard, motion and JS-off scripts; the DES-01 hero grid shows no overflow, overlap or order change).

**TC-28 · JavaScript disabled** · AC-19, AC-21, NFR-04, NFR-06, spec 6.2
- **Preconditions:** B1 with script execution disabled, at 390 and 1440 px.
- **Steps:**
  1. Load the page and scroll to the end.
  2. Check that each section is visible (opacity and visibility).
  3. Follow a sample of links: every contact topic, the guide and an anchor.
- **Expected:**
  - Every section, heading, label and link is visible and readable. No content waits for an observer or script.
  - Links work as plain navigation.
  - The FAQ follows G-9.
  - The CCTV section shows the business default (TC-02).
- **Status:** **Pass**. JS off at 390 and 1440: no section waits for script; the only hidden text is the non-selected home panel and action (by design). The business default shows, and the CSS-only toggle switches to home. FAQ per G-9. All links navigate as plain links. `motion-nojs-b1.json`, `nojs-b1-*-full.png`. Round 2 (fixed build, `stage6/r2/`): re-run on the fixed build with the same result (V5 sweep, keyboard, motion and JS-off scripts; the DES-01 hero grid shows no overflow, overlap or order change).

**TC-29 · Motion with no reduced-motion preference** · AC-19 (control case), NFR-04, D-11, owner visual direction
- **Preconditions:** B1 and B-DR with `prefers-reduced-motion: no-preference`.
- **Steps:**
  1. Load the page and scroll.
  2. Switch premises, and on B-DR switch comparison.
  3. Record the animations and their durations.
- **Expected:**
  - Only the ADR-007 scroll-in rise runs on below-the-fold sections, and the switch slide and scene transition are brief and subtle.
  - There is no ambient background, no hero settle, no homepage nudge and no compact floating controls (D-11).
  - Content is readable mid-transition.
- **Status:** **Pass** (round 2; DEF-02 closed as a harness artefact). With an `Element.prototype.animate` wrapper (no-preference) at 390, 1024 and 1440: 6 `[data-rise]` blocks, 0 calls at load (the block in view does not animate), then 5 calls of 200 ms as the page scrolls (two `hw-split` blocks, process, FAQ, closing). 6 to 8 running rise animations were sampled. Every block ends at opacity 1 and no transform. Reduce: 0 calls. The pill slides 300 ms, hovers are 150 ms, and the B-DR scene cross-fade is 240 ms. There is no ambient background, settle, nudge or homepage floating controls. `r2/r2-b1.json` (def02), `r2/bdr.json`.

**TC-30 · [B-DR for image states] Contrast** · AC-20, NFR-05
- **Preconditions:** B1 at 390 and 1440 px in each premises state, plus B-DR in each premises and comparison state.
- **Steps:**
  1. Run an automated contrast scan of `<main>` (axe-core from a local copy, or a WCAG-formula script over computed colours if axe-core is unavailable).
  2. By hand, measure the focus outline against adjacent colours, the selected premises and comparison states, and the action borders.
- **Expected:**
  - The scan reports no contrast violation.
  - Focus outlines, selected states and action borders reach at least 3:1, or the control is identified by text and fill instead, which is recorded per control.
  - Text over glass or image on B-DR is at least 4.5:1, or 3:1 for large text, at the worst-case pixel region.
- **Status:** **Pass** (round 2; WCAG-formula scan, because axe-core is not installed). 92 to 93 text elements in `<main>` per state, at 390 and 1440, business and home: 0 failures. The minimum is 6.15:1 (13–14 px section label). Non-text: focus `#224c88` 8.08:1 on canvas, 8.55:1 on white, 7.67:1 on tint; dark-band focus 9.51:1; selected-premises pill border 6.95:1. Actions: border `#c5d5ed` 1.49:1 and fill 1.05:1, so they rely on the "identified by text and fill" clause (A-6). B-DR glass labels ≥7.1:1. "Illustration" chip worst case (muted on 90 % white over black) 5.19:1. `r2/r2-b1.json`.

**TC-31 · Build, test suites and static HTML** · AC-21, NFR-06
- **Preconditions:** A clean B1 working tree.
- **Steps:**
  1. Run `npm.cmd test` and `npm.cmd run build` and record both exit codes.
  2. Count the pre-rendered HTML routes in `dist/`.
  3. Fetch `/hardware` with `curl` (no JavaScript).
- **Expected:**
  - Both commands exit 0. Every scripted suite passes, including the new `verify_hardware.cjs` and the `node --test` visitor-assistant tests, and the suite count is recorded.
  - 17 routes are pre-rendered.
  - The HTML contains:
    - the H1 "Computer and CCTV sales. Server installation and service."
    - every section heading
    - P-06 and P-07
    - `id="cctv"`, `id="computers"` and `id="servers"`
    - every enquiry `href`
  - The title is "CCTV, Computers & Server Infrastructure | SAURIK IT".
  - The meta description equals P-02.
  - The canonical equals the B0 value.
  - P-05 "Installed and serviced on-site in Tripura." is in the hero.
- **Status:** **Pass**. `npm.cmd test` exit 0: 14 scripted suites ("verify_hardware: all FEAT-008 /hardware checks passed"), plus `node --test` 4/4. `npm.cmd run build` exit 0: 17 routes pre-rendered, no `dist/media/`, and `dist/` byte-identical to `%TEMP%\saurik-feat008-after\dist`. Static HTML: the H1, every H2, P-05, P-06, P-07, `id="cctv"`, `id="computers"`, `id="servers"` and every enquiry `href`. The title, P-02 description and canonical `https://www.saurikit.in/hardware` equal B0 (the `<head>` is identical to B0 apart from asset names). `build.log`, `test.log`, `static-b1.json`.

**TC-32 · Other routes unchanged** · AC-22, NFR-07, C-7
- **Preconditions:** B0 and B1, both built.
- **Steps:**
  1. Hash `<main>` for every `dist/**/*.html` in B0 and B1, using UTF-8 from the first `<main` to the last `</main>` (lesson 005).
  2. Run a full-HTML diff of `/`, `/software`, `/services/cctv-installation` and `/contact`.
  3. Take pixel-diff screenshots of those four routes at 390 and 1440 px.
  4. Diff `test/verify_homepage.cjs` between B0 and B1.
  5. Compare the FAQs on `/software` and `/ai-chatbot`.
- **Expected:**
  - Every route except `/hardware` has an identical `<main>` hash.
  - The four routes show no markup difference, apart from any difference accepted in ADR-010 for `<head>`, which is recorded, and no visual difference.
  - `verify_homepage.cjs` is unchanged and passes.
  - The FAQs on `/software` and `/ai-chatbot` are unchanged.
- **Status:** **Pass** (all steps; step 3 in round 2). Pixel diff, B0 vs B1, reduced motion, full page: `/software`, `/services/cctv-installation` and `/contact` at 390 and 1440, and `/` at 1440, have 0 differing pixels. `/` at 390 showed a 46–60 k pixel difference in one region (y about 2000–2600), but B0 vs B0 repeat captures differ by 53,931 px in the same region and a second B0/B1 pair is identical (0), so it is run-to-run noise. `/contact` at 390 (1,368 px in the first run) was 0 on all repeats. `r2/pixeldiff.json`, `r2/pixel-noise.json`, `r2/px-*.png`.

**TC-33 · [B-DR for image part] Network and layout stability** · AC-23, NFR-08
- **Preconditions:** B0 and B1 (plus B-DR), each with a cold cache. 390 px with a "Fast 3G"-style throttle, and 1440 px without a throttle.
- **Steps:**
  1. Record every request for `/hardware` on B0 and B1.
  2. On B-DR, record `layout-shift` entries while the CCTV images load.
  3. Check each image's reserved box (`width`/`height` or `aspect-ratio`) before it loads.
- **Expected:**
  - B1 adds no third-party origin or script compared with B0. New same-origin requests, such as the Inter font, are listed and justified.
  - On B-DR, images reserve their space and text does not move when they load: cumulative layout shift from the images is 0.
  - Below-the-fold media does not block first render.
- **Status:** **Pass** (round 2). B0 vs B1 `/hardware`, cold, scrolled to the end, at 1440 unthrottled and 390 throttled (150 ms, 1.6 Mbps). There is no new third-party origin; both builds use only same-origin plus `fonts.googleapis.com` and `fonts.gstatic.com` (pre-existing, R-2). B1 adds one same-origin request, `/fonts/InterVariable-latin.woff2`, justified by ADR-010 Decision 2. B-DR: each figure reserves its box before load (4:5 at 390 with a 448 px high frame; 16:9 at 1440, 684 px; `width`/`height` 1600×900). Image-attributable CLS is 0; the only shifts were 0.0002 (an `li`) and 0.0005 (shell header and launchers). `r2/r2-b1.json`, `r2/bdr.json`.

**TC-34 · Division labelling without colour** · AC-24, FR-16, Q6, D-8
- **Preconditions:** B1 (and B-DR) with `forced-colors: active` emulated, and separately with a `filter: grayscale(1)` screenshot.
- **Steps:**
  1. Review the section labels, the premises toggle and the actions.
  2. Scan the actions' computed `color`, `background-color` and `border-color`.
- **Expected:**
  - Hardware content carries a text label.
  - The selected premises is identifiable without colour, and home and business are distinguished by words and an icon (Q6).
  - No hardware action uses teal (`rgb(0, 101, 92)`, `rgb(8, 127, 114)` or `rgb(7, 110, 99)`), whether as fill, text or border.
  - The residential action is no longer `btn-primary` teal (F-9).
  - No uppercase pill badges and no "Hardware Division • 0X" text.
- **Status:** **Pass** (round 2). With forced colours, the selected premises is identified by a 2 px Highlight border (unselected 1 px CanvasText) plus the native radio checked state, and words plus Building2/House icons distinguish home and business. Grayscale screenshots show the selected pill by its border and shading (`r2/tc34-grayscale-*.png`). No teal on any element (round 1 and round 2 colour walks). The home action is not teal. There are text labels and no uppercase pills.

**TC-35 · Regression: shared shell on `/hardware`** · AC-14, AC-18, AC-22, NFR-07, D-11
- **Preconditions:** B1 at V5.
- **Steps:**
  1. Use Header navigation to reach `/hardware`: the desktop navigation at 1440 px, and the compact menu at 360 and 1024 px, operated by keyboard and closed with Esc.
  2. Use the Footer links.
  3. Operate the WhatsApp control and open and close the chat widget.
  4. Read the console.
- **Expected:**
  - The Header, Footer, WhatsApp control and chat widget look and behave as on B0.
  - The homepage-only nudge and compact floating controls are absent from `/hardware`.
  - No console error appears. Any hydration warning on the canonical `/hardware` URL is compared with B0 before it is raised (lesson 004).
- **Status:** **Pass** (round 2). Identical on B0 and B1: the desktop nav "Hardware & IT Support" link at 1440 goes to `/hardware`. The compact menu at 360 and 1024 by keyboard: Enter opens it (aria-expanded true, focus moves to Close), Esc closes it and returns focus to the toggle, 8 Tabs reach Hardware, and Enter navigates. On `/hardware`, the same four launcher buttons are present. The WhatsApp button opens its popup, and the chat opens and closes with Esc. The only console error is the local `/_vercel/insights/script.js` 404, present on both builds. No exceptions. The homepage-only controls are absent. `r2/r2-b1.json`, `r2/menu-probe.json`. (The first round-2 menu attempt had a harness Tab-search failure on both builds; the direct probe is the evidence.)

**TC-36 · Regression: `/contact?topic=` deep links** · AC-04, AC-14, AC-16
- **Preconditions:** B1.
- **Steps:**
  1. Open `/contact?topic=` with each of `hardware_quote`, `cctv_commercial`, `cctv_residential`, `hardware_computers`, `hardware_servers`, `custom_apps` and `data_analytics`.
  2. Compare each with B0.
- **Expected:**
  - Every topic preselects the same category and sub-options as on B0.
  - The CCTV topics set the CCTV type.
  - Company stays optional for residential.
  - The draft status wording is unchanged and truthful.
- **Status:** **Pass** (round 2). All seven topics preselect identically on B1 and B0: `hardware_quote` → General Hardware Quotation; `cctv_commercial` and `cctv_residential` → CCTV with the matching type; `hardware_computers`; `hardware_servers` with installation; `custom_apps`; `data_analytics`. Company is labelled "(Optional)" with no `required`. Draft wording is truthful (TC-06). `r2/contact-b1-b0.json`.

**TC-37 · Regression: pre-rendered routes and 404** · AC-21, NFR-06
- **Preconditions:** B1 served by `npm.cmd run preview`.
- **Steps:**
  1. Request each of the 17 routes listed in CLAUDE.md with `curl`.
  2. Request `/no-such-page` and `/homepage-preview`.
- **Expected:**
  - Each route returns HTTP 200 with its own pre-rendered `<title>` and `<main>` (not the homepage shell).
  - Both unknown paths return HTTP 404 with the `dist/404.html` content.
- **Status:** **Pass**. With `Accept: text/html`, all 18 public routes (17 pre-rendered plus `/track` and `/arthos`) return 200 with their own `<title>`, canonical and `<main>`. `/no-such-page` and `/homepage-preview` return 404 with a body byte-identical to `dist/404.html`. `tc37-routes.log`. Note: without an HTML `Accept` header the preview plugin passes through to Vite's SPA fallback; Edge sends it, so browser results are unaffected.

**TC-38 · Regression: data and content constraints** · AC-15, AC-16, FR-12
- **Preconditions:** Diff of `src/data/` between B0 and B1.
- **Steps:**
  1. Review every changed or added data value.
  2. Check `HARDWARE_CONFIRMED_OFFERINGS` and `COMPANY_INFO`.
- **Expected:**
  - The phone number, email and WhatsApp link are unchanged.
  - `HARDWARE_CONFIRMED_OFFERINGS.amc` still has no published terms.
  - No added value introduces a metric, warranty, response time, AMC term, client logo, testimonial, certification or partnership.
  - The homepage S-2 hardware copy and its `HARDWARE_CATEGORIES` anchor ids are unchanged.
  - Any changed existing wording is limited to the approved section 3.2 rows and G-5 sentence case.
- **Status:** **Pass**. `git diff` of `src/data/`: only `hardwareData.js` changed (one import, an updated comment, and the new `HARDWARE_PAGE` export; existing exports unchanged). `companyData.js` is unchanged. `HARDWARE_CONFIRMED_OFFERINGS.amc.publishedTerms` is still `null`. The new register has every slot `null` and `enabled: false`. No new metric, warranty, response time or AMC term. Changed wording is limited to G-5 case changes.

### Ambiguities and untestable points (for the architect, designer or owner)

- **A-1 · AC-09 versus the dark closing band.** AC-09 requires all headings and body text to be `rgb(18, 40, 62)`. D-10 approves the S-6 dark band, where text is light. QA will apply the homepage S-6 colour values inside the dark band. The owner or architect should confirm this.
- **A-2 · AC-11 versus the glass toggle.** AC-11 compares "a homepage chip with the premises toggle". However, the owner-approved glass treatment and G-12 exempt the CCTV switches from `.lower-chip`. QA will compare the hero chips (Q5) with `.lower-chip`, and the premises toggle with the approved glass reference.
- **A-3 · AC-19 versus G-9.** AC-19 says that with JS off "every section and link is visible and readable". Under G-9, FAQ answers 2 to 4 stay hidden with JS off. QA treats G-9 as the approved exception: the answers are present in the HTML but not visible.
- **A-4 · G-3 wording.** "Without the scene and with/without comparison switch" is read as shipping without both. A comparison switch with no scene behind it would have nothing to compare, so QA will log it as a defect if it appears on B1.
- **A-5 · AC-15's "every visible sentence matches `src/data/`".** This check relies on judgement. QA will produce a sentence-to-source map as evidence instead of a pass/fail script.
- **A-6 · AC-20's "or the control is identified by text and fill instead".** The homepage action border (`#c5d5ed` on white) is below 3:1, so actions will rely on this clause. QA will record which clause each control meets.
- **A-7 · AC-13 after "the Footer links".** Following the Footer link from `/hardware` itself is a same-page hash change. It is included in TC-20, but the spec does not name it explicitly.

### AC → TC traceability

| AC | Requirement | TC(s) | Notes |
| --- | --- | --- | --- |
| AC-01 | FR-01 entry state | TC-01, TC-02 | |
| AC-02 | FR-02 comparison A | TC-07, TC-08 | TC-07 on B-DR or after T-03; TC-08 covers the shipped-without-scene state (G-3) |
| AC-03 | FR-03 treatment B | TC-09 | **Not applicable: treatment B not built (D-2)** |
| AC-04 | FR-04 premises → topic; empty company | TC-02, TC-03, TC-04, TC-36 | |
| AC-05 | FR-04 guide, quotation note, draft wording | TC-05, TC-06 | Comparison states on B-DR |
| AC-06 | NFR-01/02 keyboard, selected state, targets | TC-10, TC-13 | Comparison-control parts on B-DR |
| AC-07 | NFR-02 reduced motion, failed media | TC-08, TC-11, TC-12 | TC-12 and the image part of TC-11 on B-DR |
| AC-08 | FR-05 typography | TC-14, TC-15 | |
| AC-09 | FR-06 colour | TC-16 | A-1 |
| AC-10 | FR-07 focus | TC-17 | G-11 exception |
| AC-11 | FR-05/06/07 side by side | TC-18 | A-2, G-12 |
| AC-12 | FR-08 order and outline | TC-19 | |
| AC-13 | FR-09 anchors | TC-20 | A-7 |
| AC-14 | FR-10 destinations | TC-04, TC-21, TC-35, TC-36 | |
| AC-15 | FR-11/12/13 content and claims | TC-08, TC-22, TC-23, TC-38 | A-5 |
| AC-16 | FR-14 intercom and AMC | TC-24, TC-36, TC-38 | Q3 placement |
| AC-17 | FR-15 FAQ | TC-25 | G-9 |
| AC-18 | NFR-03 responsive | TC-26, TC-35 | |
| AC-19 | NFR-04 reduced motion and JS off | TC-11, TC-27, TC-28, TC-29 | A-3 |
| AC-20 | NFR-05 contrast | TC-13, TC-30 | Image states on B-DR; A-6 |
| AC-21 | NFR-06 static HTML and build | TC-02, TC-31, TC-37 | |
| AC-22 | NFR-07 isolation | TC-32, TC-35 | Needs the B0 copy from T-08 |
| AC-23 | NFR-08 loading | TC-08, TC-15, TC-33 | Image part on B-DR |
| AC-24 | FR-16 division labelling | TC-34 | |

## Stage 4: Build (after T-06 and T-07)

- [x] **T-08 · Developer, plan step 0. Done 2026-12-11.** Baselines on the unchanged working tree (HEAD `654f7305bddf7a22d66d1070463e642aa90bb2f0`, plus the uncommitted working-tree changes listed by `git status` at the start; the baseline is the working tree, not HEAD). `npm.cmd run build` exit 0, 17 routes. Complete `dist/` copied to `%TEMP%\saurik-feat008-before\dist` (kept for QA as B0). HW-11 script run on the copy: `before.json` with 17 entries. `exports-before.json` (5,185 bytes) snapshot of the four `hardwareData.js` exports. `npm.cmd test` exit 0 (the `pydantic` tracebacks in the onboard dry run are pre-existing and non-fatal). Evidence files are in the developer session scratchpad (not committed).
- [x] **T-09 · Developer, plan steps 1 to 3. Done 2026-12-11.** `HARDWARE_PAGE` added to `src/data/hardwareData.js` with `import { ON_SITE_SUPPORT } from './companyData.js'`; P-05, P-08 and P-09 are derived there with the HW-2.4 guards; the `HARDWARE_CONFIRMED_OFFERINGS` comment names FEAT-008 D-12/D-13. Re-running the step-0 snapshot gave output byte-equal to `exports-before.json` (`cmp` clean). `src/data/cctvSceneRegister.js` as in HW-7 (`enabled: false`, `reviewOverride: false`, four `null` slots). `src/config/hardwareMedia.js`: `CCTV_MEDIA`, `cctvSceneProblems()`, `cctvScenesReady()`; under plain `node` the default register is not ready (four empty-slot problems), an in-memory complete approved register is ready, concept slots are ready only with the override. `scripts/prerender.js` media step (Vercel refusal, SHA-256 check, copy, warning). Step-3 build: exit 0, 17 routes, no `dist/media/`. **ACs:** AC-15, AC-16, AC-21, AC-23 (gate).
- [x] **T-10 · Developer, plan steps 4 to 8. Done 2026-12-11.** `src/pages/Hardware.css` (ADR-010 contract; imported in `src/main.jsx` after `Homepage.css`), `src/components/hardware/` (`GlassSwitch`, `HardwareCctv`, `CctvSceneA`, `HardwareServicePanel`, `HardwareFaq`), new `src/pages/Hardware.jsx`, old page and selector moved to `archive/hardware-v1/` with a README (G-10). Step-6 build exit 0, 17 routes; `npm.cmd test` (13 suites) exit 0. `test/verify_hardware.cjs` (HW-10 items 1 to 6, 89-row parity map plus 14 named allowed differences) added to `package.json` after `verify_homepage.cjs`; mutation check: changing `.hw-chip` `min-height` to 42px in `Hardware.css` failed the suite with "Parity drift on min-height", then the file was restored (`cmp` clean) and the suite passed. **ACs:** AC-01, AC-04 to AC-21, AC-24, plus AC-02 and AC-23 when media is present.
  - **Step-7 self-check (developer, not a QA pass).** Headless Edge over CDP on `npm.cmd run preview` (scrollbars hidden), `/hardware` at 360×800, 390×800, 768×900, 1024×900 and 1440×900: `scrollWidth − innerWidth` = 0 at every width; wrap left edge 16/16/24/32/112 px; no `a`, `button` or switch label under 44 px in `<main>`; no element in `<main>` computes to Outfit; H1 39 / 41.7 / 46 / 48.3 / 68 px, weight 480; H2 27–37 px, weight 595; story 36–60 px; body ink `rgb(18, 40, 62)`, muted `rgb(77, 96, 113)`; premises segments equal width (157+157 at 360, 172+172 at 390, 168+168 from 768). Mouse click on "For my home" shows only "Discuss CCTV for my home" → `cctv_residential` and the residential panel; Arrow keys switch back; focus ring on the label `solid 3px rgb(34, 76, 136)` offset 4 px; `history.length` stayed 2 through every toggle. Reduced motion: 0 animations after load and after scrolling, pill `transition-duration` 0s; no-preference: pill 0.3s. JS disabled at 390 and 1440: page not hydrated, clicking "For my home" still switches the action, `href` and panel; FAQ answers 2 to 4 `hidden`, answer 1 open. No-`:has()` emulation (CSSOM removal of the `@supports selector(:has(*))` blocks, fallback applied): switch hidden, both actions and both panels visible. Forced colours emulated (media feature only): selected segment shows the 2 px `Highlight` border. Not checked: Safari, Firefox, a real `:has()`-less browser, a screen reader, a font-blocked run on the build.
- [x] **T-11 · Developer, plan step 9. Done 2026-12-11.** Final `npm.cmd run build` exit 0, 17 routes, no `dist/media/`. Final `npm.cmd test` exit 0: 14 scripted suites (including `verify_hardware.cjs`: "all FEAT-008 /hardware checks passed") plus `node --test` 4/4 pass. `dist/` copied to `%TEMP%\saurik-feat008-after\dist`; HW-11 `after.json` vs `before.json`: only `hardware/index.html` changed, 16 `<main>` hashes identical. Full HTML of `/`, `/software`, `/contact` and `/services/cctv-installation`: identical apart from the hashed `index-*.css`/`index-*.js` names. `diff -rq` of the two `dist/` trees shows no other changed file outside `assets/` and route HTML. Global CSS `index-*.css`: 146,992 → 168,754 bytes raw, 24,011 → 27,040 bytes gzip (level 9), **+3,029 bytes gzip** (AS-2 estimated about 4 KB). JS `index-*.js`: 566,294 → 565,728 bytes raw, 152,881 → 155,289 gzip. **ACs:** AC-21, AC-22, NFR-07.
- [x] **T-11a · Developer, plan step 10 (G-4 approved). Done 2026-12-11.** The four concept PNGs were copied to the scratchpad and encoded to WebP with headless Edge canvas `toBlob` (960 w and 1600 w; 91–96 KB and 160–191 KB; total 1,098,776 bytes ≤ 1.2 MB). Files copied into `media/cctv-scenes/`; register set to `enabled: true`, `reviewOverride: true`, four `status: 'concept'` slots with real SHA-256 values, P-12 alt text ending "(illustration)", provenance text "pending D-17" and `termsConfirmed: false`. Build exit 0, 17 routes, `dist/media/cctv-scenes/` with 8 files. `VERCEL=1 node scripts/prerender.js` exit 1: "reviewOverride is true: concept media cannot build on Vercel". `npm.cmd test` exit 1 (expected): `verify_hardware.cjs` fails on "reviewOverride must be false"; note that `verify_homepage.cjs` fails first, see the plan-change log. Browser check of the dry run at 390×844 and 1440×900: default shows the shop with camera; "Without visible CCTV" shows only the without image (alt follows); switching to home keeps "without" (Q4); back to "with" works; keyboard Arrow on the comparison switch moves the checked value with focus `3px #9fd9cf` offset 2 px plus a 2 px `#12283e` inner ring; no overflow; with the scene URLs blocked the figure is `display: none` and the heading and business action remain; `history.length` unchanged. **The dry-run build is kept for QA (B-DR) at `%TEMP%\saurik-feat008-dryrun\dist`.** Reverted: `cctvSceneRegister.js` byte-equal to the release version (`cmp`), `media/cctv-scenes/` removed, then the final build and tests in T-11 ran on the release state.
- [x] **T-11b · Developer, plan step 11. Done 2026-12-11.** `architecture.md`: O-3 note updated (FEAT-008 D-12, D-13), `HARDWARE_PAGE` and the register added to the data list, and a "Hardware page (FEAT-008)" topology section. `CLAUDE.md` (G-8 approved): only the suite count wording changed, 13 → 14, in the two places it appears. `npm.cmd test` re-run afterwards (T-11). `AGENTS.md` not edited.

### AC → build traceability (architect; QA adds TC ids in its own table)

| AC | Requirement | Plan step(s) | Automated check (`verify_hardware.cjs`, HW-10) | Browser check owner |
| --- | --- | --- | --- | --- |
| AC-01 | FR-01: service, Tripura, headline, both premises, business action at entry | 1, 5, 6 | 3 (P-06, P-07, radios, `cctv_commercial`) | QA |
| AC-02 | FR-02: comparison A, reversible | 2, 5, 10 | 5 (gate); only when media is present | QA (dry run or after T-03; G-3) |
| AC-03 | FR-03: treatment B | — | — | Not applicable (D-2; HW-6) |
| AC-04 | FR-04: destination follows premises; empty company for home | 5, 6 | 3 (both topics in the static HTML) | QA |
| AC-05 | FR-04: guide, quotation note, draft wording | 1, 5 | 3, 4 | QA |
| AC-06 | NFR-01/02: keyboard, selected state, targets | 4, 5 | 1 (focus rule present) | QA |
| AC-07 | NFR-02: reduced motion, failed media | 4, 5 | 1 (reduced-motion and fallback blocks), 5 | QA |
| AC-08 | FR-05: typography parity | 4 | 1, 2 (parity map) | QA (computed styles) |
| AC-09 | FR-06: colour parity | 4, 5 | 2, 3 (forbidden Tailwind classes) | QA |
| AC-10 | FR-07: focus 3 px `#224c88` (dark band and G-11 exceptions) | 4 | 1, 2 | QA |
| AC-11 | FR-05/06/07: side-by-side match (G-12 for the switch) | 4 | 2 | QA |
| AC-12 | FR-08: order, one `h1`, no skipped heading level | 6 | 3 | QA |
| AC-13 | FR-09: anchors under the sticky header | 6 | 3 (ids on `<section>`) | QA |
| AC-14 | FR-10: destinations and WhatsApp `rel` | 1, 6 | 3 (exact `href` multiset) | QA |
| AC-15 | FR-11/12/13: content preserved, no claims | 1 | 4, 6 | QA |
| AC-16 | FR-14: P-08 and P-09 | 1, 6 | 3, 6 | QA |
| AC-17 | FR-15: four answers static, `aria-expanded` | 5 | 3 | QA |
| AC-18 | NFR-03: no horizontal scroll; actions not covered | 4 | — | QA, Designer (T-12) |
| AC-19 | NFR-04: reduced motion; JS off | 4, 6 | 1 | QA |
| AC-20 | NFR-05: contrast scan, both premises states | 4 | — | QA (image states on the dry run) |
| AC-21 | NFR-06: static HTML, 17 routes, head unchanged | 3, 6, 9 | 3, plus `verify_seo_prerender.cjs` | QA |
| AC-22 | NFR-07: other routes unchanged | 0, 9 | `verify_homepage.cjs` (unchanged); HW-11 hash diff | QA |
| AC-23 | NFR-08: no new third-party requests; reserved image space | 3, 5 | 5 | QA (network; image part on the dry run) |
| AC-24 | FR-16: text label, no teal, selection without colour | 4, 5 | 3 (no `accent-teal`) | QA, Designer |

## Stage 5: Design check (built output)

- [x] **T-12 · UI/UX Designer. Done 2026-12-11.** Fidelity check of the built `/hardware` against `mockup.html` at 360, 390, 768, 1024 and 1440 px (typography, spacing, colour, motion, glass fallbacks). Includes the R-5 pair check on the dry-run build if G-4 is approved. Report: [design-check.md](design-check.md). Evidence: [stage5/](stage5/) (headless Edge on B1 and B-DR). **No blockers.**
  - Should-fix for the developer, each with exact CSS in the report:
    - **DES-01:** the hero at 1024 px and wider is one column with about 48 % of the width empty, and it is 68 px taller than the mockup. Proposed fix: the approved `7fr / 5fr` grid, with the chips in the right column. Verified by injection.
    - **DES-02:** on B-DR at 360 px, the comparison pill is 4.6 px off its segment. Fix: `minmax(0, 1fr)` columns, plus 6 px padding at 380 px and narrower.
  - **DES-01 · Fixed, awaiting retest (developer, 2026-12-11).** `Hardware.css`: at `min-width: 1024px` the hero `.hw-wrap` is a `minmax(0, 7fr) minmax(0, 5fr)` grid (`column-gap: 64px`, `align-items: end`), the copy sits in column 1 and `.hw-jump` in column 2 (`grid-row: 1 / span 5`, `align-self: end`, `margin-top: 0`). `Hardware.jsx`: the nav uses `aria-labelledby="hw-jump-label"` (no `aria-label`), and its first child is `<p id="hw-jump-label" className="hw-jump__label">{hero.jumpLabel}</p>`. The text comes from the existing `HARDWARE_PAGE.hero.jumpLabel` = "On this page" (Gate B Q2). The label shows only at 1024 px and wider. **Deviation from the design-check snippet:** the base `.hw-jump__label { display: none; … }` rule is placed *before* the media block. With equal specificity, the snippet's order (base after media) would hide the label at every width. The designer's trial drew the label with `::before`, so it did not show this. Developer self-check on the built page (headless Edge, scrollbars hidden):
    - **1024 × 768:** hero 625.5 px, columns 522.7 / 373.3 px, chips' bottom = actions' bottom (625.5), H1 3 lines, label `display: block`.
    - **1440 × 900:** hero 640.8 px, columns 672 / 480 px, chips' bottom = actions' bottom, CCTV H2 top 841 (first viewport).
    - **360 and 390:** one column as before (hero 675.9 / 687.3 px), label `display: none`.
    - **All four widths:** overflow 0.
    - **Guards added to `verify_hardware.cjs`:** grid values, column placement, label display per context, rule order, and the static nav markup. Mutation check: replacing the 7fr / 5fr value fails with "DES-01: hero columns are 7fr / 5fr".
  - **DES-02 · Fixed, awaiting retest (developer, 2026-12-11).** `.hw-page .hw-switch--view { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }`, and `@media (max-width: 380px) { .hw-page .hw-switch--view .hw-switch__option { padding: 0 6px; } }`, placed after the 760 px block it overrides. Checked on a rebuilt B-DR (`%TEMP%\saurik-feat008-dryrun\dist`, built from this code):
    - **360:** segments 145 + 145 px and the pill 145 px on whichever segment is checked. "Without visible CCTV" is 131.6 px in Inter Variable, 6.7 px from each segment edge, not clipped.
    - **390:** 160 + 160 px, unchanged.
    - **Page overflow:** 0.
    - **Guards added to `verify_hardware.cjs`:** the column value, the 380 px padding and the rule order. Mutation check: removing the rule fails with "DES-02: comparison segments are truly equal".
  - Should-fix for the designer: **DES-12**, update `design.md` and `mockup.html` for Q3, Q5 and the accepted deviations.
  - Accepted deviations: (b) to (h) as DES-03 to DES-09, plus DES-10 (step H3 line height mirrors the homepage) and DES-11 (shell launchers, out of scope).
  - R-5: the home camera is discernible at 360 px.
  - Not checked: Safari, Firefox, real devices, touch, a screen reader, and the B0 comparison of launcher overlap.
  - **Re-check after fix round 1 (2026-12-11): DES-01, DES-02 and DES-12 closed, no new items.** Results are in [design-check.md](design-check.md) under "Re-check". The hero grid holds at 1024, 1100, 1180, 1181, 1280 and 1440; stacked actions between 1024 and 1180 are acceptable. The comparison pill is aligned at 360, 380, 381 and 390 in both fonts. `design.md` and `mockup.html` are revised for Q3, Q5 and the accepted deviations.

## Stage 6: Verification (built output)

- [x] **T-13 · QA Reviewer. Done 2026-12-11 (round 1 partial; round 2 complete, every TC run, see below).** Run every TC against the built application. Record Passed, Failed, Blocked or Untested with evidence, raise DEF-XX defects, and give a release recommendation. Defects route to the developer (code) or to the architect or designer (plan or design gaps). QA retests before marking a TC passed.

### Stage 6 QA verification (built), round 1

- **Builds:**
  - B1 is the repo `dist/` from QA's own `npm.cmd run build`. It is byte-identical to `%TEMP%\saurik-feat008-after\dist`.
  - B0 is `%TEMP%\saurik-feat008-before\dist`.
  - B-DR is `%TEMP%\saurik-feat008-dryrun\dist`.
  - Each was served by `vite preview` with the FEAT-007 clean-URL plugin, on ports 4300, 4301 and 4302.
- **Harness:** headless Edge 159 over CDP, ports 9740 to 9799, with the busy-port check, CDP deadlines and init-script cleanup.
- **Results:** all results are **local**. Nothing was tested live, and no email or WhatsApp message was sent.
- **Evidence:** `docs/cctv-deterrence/stage6/` (scripts, JSON, logs and screenshots). This folder replaces the `docs/qa/feat-008-stage6/` path named in the common conditions, at the orchestrator's instruction.
- **Commands:**
  - `npm.cmd run build`: exit 0, 17 routes.
  - `npm.cmd test`: exit 0, 14 scripted suites plus `node --test` 4/4.
- **Interruption:** partway through, the system stopped all three preview servers and QA's last batch (`contact.cjs`, `bdr.cjs`) because memory was low. Under the session rules, the servers were not restarted without instruction.
  - **Contributing cause (QA harness):** on Windows, `proc.kill()` left the headless Edge child processes running. About 60 of them had built up and loaded the machine. Every server response then took 8 to 11 s, and one 1440 probe rendered unstyled; that run is marked invalid.
  - **Fix:** the harness now kills by unique profile directory (`kill-profile.ps1`). The timing-sensitive checks (anchors and motion) were re-run after the cleanup.

**Counts (37 runnable TCs plus TC-09):**

| Result | Count | TCs |
| --- | --- | --- |
| Pass | 23 | TC-01, 02, 03, 08, 14, 16, 17, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 31, 32 (step 3 Untested), 37, 38, plus 10 and 11 for the B1 scope only |
| Pass on B1, [B-DR] part Blocked | 1 | TC-05 |
| Fail (provisional) | 1 | TC-29 (DEF-02) |
| Blocked | 12 | TC-04, 06, 07, 12, 13, 15, 18, 30, 33, 34, 35, 36 |
| Not applicable | 1 | TC-09 (D-2) |

TC-10 and TC-11 pass on B1, but their comparison-switch parts are Blocked. They are counted in the Pass row.

**Defects**

- **DEF-01 · Medium · Owner: architect (decision), then developer. Closed: verified fixed in round 2.** `test/verify_homepage.cjs:1087` asserts `!fs.existsSync(dist/media)` while the closing video is withdrawn. Any build that ships the CCTV stills creates `dist/media/cctv-scenes/` and fails `npm.cmd test`. This breaks the HW-7 / ADR-011 promise that closing D-17 needs only a register and media change.
  - **Repro:** the B-DR tree has `dist/media/cctv-scenes/` but no `closing-band/`. The assertion would fail (`stage6/def01-repro.log`), and the developer saw the same in T-11a.
  - **Expected:** the assertion is scoped to `dist/media/closing-band/` (or to closing-band files only).
  - **Actual:** it rejects any `dist/media/`.
  - **Impact:** none on the current release, which has no stills. It blocks the stills release path.
  - **Fix · Fixed, awaiting retest (developer, 2026-12-11; orchestrator decision, consistent with ADR-011).** The assertion now reads `assert.equal(fs.existsSync(distMediaDirectory), false, 'No dist/media/closing-band folder while the video is withdrawn')`, where `distMediaDirectory` is `dist/media/closing-band`. The existing per-file check that no `dist/` file name contains `closing-band` is kept, and every other homepage assertion is unchanged. Proof:
    - **Only `cctv-scenes/` present:** a throwaway `dist/media/cctv-scenes/def01-probe.txt` (no stills) was added to the release `dist/`. The new suite passed, while the HEAD version (run as a temp copy) failed with "No dist/media folder while the video is withdrawn".
    - **Empty `dist/media/closing-band/` present:** the new suite fails with "No dist/media/closing-band folder while the video is withdrawn".
    - **Clean-up:** both probes and the temp copy were removed, and the release build was re-run (no `dist/media/`).
- **DEF-02 · Low · Owner: developer. Closed: not a product defect (QA harness sampling), verified in round 2.** With `prefers-reduced-motion: no-preference`, no ADR-007 scroll-in rise ran on `/hardware`. That is 0 rise animations across two runs (once on an unloaded machine), in 23 and 15 scroll samples at 390 and 1440, with `document.getAnimations()` sampled 60 ms after each 400 px instant scroll.
  - **Expected (D-11, TC-29):** a 200 ms rise on below-the-fold `[data-rise]` blocks.
  - **Actual:** no animation, and content is fully visible.
  - **Impact:** visual only; accessibility and content are unaffected.
  - **Retest note:** the harness may have missed it, so QA retests with a slower, smooth scroll and an animation observer. Compare against `/` on B1 first.
  - **Developer investigation · No code change; the rise works. Awaiting QA retest (2026-12-11).** Built `/hardware` (current B1), headless Edge, `prefers-reduced-motion: no-preference`. An init script logged every `Element.prototype.animate` call.
    - **At load:** there are 6 `[data-rise]` blocks, and 0 `animate()` calls (the block already in view does not animate, by design).
    - **Instant 400 px steps:** at 360, 390, 1024 and 1440 there were 5 `animate()` calls of 200 ms on `.hw-wrap` blocks (the two `hw-split` blocks, process, FAQ and closing). `document.getAnimations()` sampled 60 ms after each step caught 10 running rise animations per width.
    - **Mouse-wheel scrolling:** also 5 calls per width.
    - **Reduced motion at 390:** 0 calls and 0 animations.
    - **Why QA saw 0:** QA's exact loop (`scrollTo(0,y)`, which is smooth under `html { scroll-behavior: smooth }`, plus 60 ms sleep) still produced all 5 `animate()` calls at 390 and 1440, but 0 sampled. A timed run at 390 showed samples about 420 ms apart, because of the CDP round trips. Each 200 ms rise started and finished between two samples. For example, the first rise started at 3408 ms, with samples at 3292 and 3714 ms.
    - **Suggested retest:** log calls by wrapping `Element.prototype.animate` in an init script, or sample immediately after each instant (`behavior: 'instant'`) scroll.
    - **Scripts:** developer scratchpad (`probe.cjs`, `probe-qa.cjs`), not committed.

**Observations (no defect raised)**

- **O-1 · Spec vs approved design, for the architect or owner.** FAQ answers are 16 px/1.6, and the FAQ focus offset is 2 px, both per `design.md` row 118 (Gate B). AC-08 and AC-10 state 1.55 and 4 px. Confirm that the design row governs.
- **O-2 · B-DR only.** The "Illustration" scene chip is 12 px, below the spec's 13 px caption floor. It mirrors the homepage's own 12 px scene chip (`Homepage.css:331`).
- **O-3.** At ≤760 px the H1 uses the homepage hero's mobile `clamp(39px, 10.7vw, 54px)`, an existing homepage value rather than one of the two named clamps. Accepted as parity.
- **O-4 · Designer Stage 5.** DES-01 (hero composition at 1024 px and wider) and DES-02 (360 px comparison pill, B-DR only) are cross-referenced. QA found no TC failure from DES-01: the TC-01 content is present at entry, and `#cctv` lands correctly.

**Round 1 release recommendation (superseded by round 2):** not ready, because 12 TCs were Blocked when the servers stopped.

### Stage 6 QA verification (built), round 2

- **Builds:**
  - Fix round 1 is applied.
  - QA's own `npm.cmd run build`: exit 0, 17 routes, no `dist/media/`. `dist/` is identical to `%TEMP%\saurik-feat008-after\dist` (`diff -rq` clean).
  - `npm.cmd test`: exit 0, 14 scripted suites ("Homepage checks passed", "verify_hardware: all FEAT-008 /hardware checks passed") plus `node --test` 4/4.
- **Servers:** B1, B0 and B-DR on 4300, 4301 and 4302 (authorised restart), each checked by SHA-256 of the served `/hardware`. The designer's ports 4311 and 4312 were not used.
- **Harness:** headless Edge 159 on ports 9740 to 9799. Every browser was closed by profile folder (`kill-profile.ps1`), with 0 leftovers after each script.
- **Results:** local only; nothing was sent or deployed.
- **Evidence:** `docs/cctv-deterrence/stage6/r2/`.

**Final counts (38 TCs):**

| Result | Count | Notes |
| --- | --- | --- |
| Pass | 37 | TC-01 to TC-08 and TC-10 to TC-38 |
| Fail | 0 | |
| Blocked | 0 | |
| Not applicable | 1 | TC-09 (treatment B not built, D-2) |

- The [B-DR] cases (TC-05, 07, 10, 11, 12, 13, 29, 30, 33 image parts) passed on the **local concept dry run**. That build is not a shippable build, because D-17 is still open.

**Retests**

- **DEF-01: verified fixed and closed.** `verify_homepage.cjs` now bars only `dist/media/closing-band/`.
  - With a probe `dist/media/cctv-scenes/qa-probe.txt`, the suite passed (exit 0).
  - Adding an empty `dist/media/closing-band/` made it fail with "No dist/media/closing-band folder while the video is withdrawn" (exit 1).
  - The probes were removed and `dist/` is again identical to the after copy (`r2/def01-retest.log`).
- **DEF-02: closed, no product defect.** The `Element.prototype.animate` wrapper shows 5 rises of 200 ms per width at 390, 1024 and 1440, and 0 under reduced motion. The round 1 "no rise" came from QA's sampling interval being longer than the 200 ms animation (TC-29).
- **DES-01: no TC regression.**
  - At 1024, 1100, 1180, 1280 and 1440 the hero is a `7fr / 5fr` grid. The chips are in the right column under a visible "On this page" label, and the nav is named "On this page" via `aria-labelledby` (AX tree).
  - At 360, 390, 768 and 1023 the hero stays one column and the label is hidden.
  - No overflow and no text overlap at any width. Tab order: the two actions, then the three chips.
  - At 1440×900 the CCTV H2 now starts inside the first viewport (top 841 px).
  - TC-01, 03, 14, 16, 17, 19, 21, 25, 26, 27 and 28 were re-run on the fixed build with the same results. The static outline equals the hydrated outline; the label is a `p`, not a heading.
  - Fidelity remains the designer's call.
- **DES-02: no TC regression (B-DR).** The comparison segments are equal at 360 (145/145), 375 (152.5/152.5) and 390 (160/160). The pill follows the selected segment, and no label overflows (`r2/des02-probe.json`).

**Open observations:** O-1 to O-3 above (spec vs design values, the 12 px chip, the mobile H1 clamp). They are for owner or architect confirmation and block nothing.

**Release recommendation (Gate C): GO for releasing B1 without the scene and comparison switch (G-3).**

- Every TC passes on the built application. There are no open defects, and the negative constraints hold:
  - no fabricated metrics or badges (TC-23)
  - truthful draft and status wording, "Nothing has been sent by this website" (TC-06)
  - zero-JS crawlability of `/hardware` (TC-02, TC-28, TC-31)
  - the other routes unchanged (TC-32)
- **Residual risks:** not tested in Safari, Firefox, a real `:has()`-less browser or a screen reader. The no-`backdrop-filter` and forced-colours results are emulated in Edge.
- **Stills:** do **not** ship the CCTV stills until T-03 (D-17 provenance) closes. The concept dry-run results show that the image path works once approved assets are in the register, and DEF-01 no longer blocks that path.
- **Deployment:** still needs the owner's separate authorisation (T-15).

## Gate C and release

- [x] **T-14 · Owner (Gate C). Approved 2026-12-12: release.** D-17 closed in the same answer, so the release includes the scene and comparison switch (the G-3 fallback is not needed).
- [ ] **T-15 · Owner.** Separate, explicit production deployment authorization (not part of this pipeline). 2026-12-12: the owner will deploy themselves.
- [ ] **T-16 · All roles.** Post-flight `team-learning`, recording evidence-based lessons only. An architect candidate is the route-isolation and O-3 identifier guards in `verify_homepage.cjs` that shaped HW-2.1 and HW-2.4. Record it once a build confirms that no existing assertion needed to change.

## Plan-change log

- 2026-12-11 · Architect · Initial technical design, plan and checklist (T-04). ADR-010 and ADR-011 proposed. The designer's `design.md` was not yet in the folder when this was written, so plan step 4 is blocked on it (R-H).
- 2026-12-11 · Architect · `mockup.html` and `screens/` arrived during T-04 (`design.md` not yet). Reconciled them in HW-5:
  - The mockup's `aria-pressed` buttons and measured pill are built as ADR-011 radios with `:has()`, keeping the mockup's visual values (T-10).
  - The cross-fade cap is set to the mockup's 240 ms (ADR-011 Decision 4 aligned).
  - G-11 now adopts the designer's `#9fd9cf` comparison focus colour, with a 1 px navy inner ring as the fallback.
  - The mockup's glass alpha (0.76) and `#2456a6` selected border meet the HW-5 floors.
- 2026-12-11 · Orchestrator · Gate B approved by the owner (T-06). Design changes the build must carry from the Gate B answers: AMC moves to a general service line (Q3), and compact in-page chips replace the "On this page" panel (Q5). The designer updates `design.md` and `mockup.html` for Q3 and Q5 during T-10; the build follows the Gate B answers where the mockup still shows the old layout.
- 2026-12-11 · QA Reviewer · T-07: wrote TC-01 to TC-38 from `spec.md` and the Gate A and Gate B answers, covering AC-01 to AC-24, with AC-03 not applicable. Image cases need B-DR (G-4) or T-03. Ambiguities A-1 to A-7 are listed for the architect, designer and owner.
- 2026-12-11 · Developer · Stage 4 build (T-08 to T-11b). Deviations from `plan.md`, `design.md` and `mockup.html`, each following a Gate B answer or the technical contract:
  - **Q5 hero chips.** The "On this page" panel is replaced by three compact chips (`.hw-chip`, a literal `.lower-chip` mirror) labelled with the section labels "CCTV and intercom", "Computers" and "Servers", with Camera, Monitor and Server icons, inside `<nav aria-label="On this page">`. The hero is a single column, so the right side of the hero is empty at 1024 px and above. Designer to confirm at T-12.
  - **Q3 AMC line.** The P-09 row sits after the four How-it-works steps, inside that section (H3 under the process H2), with no anchor. It is not in the Servers section.
  - **G-5 sentence case.** Applied to the computers and servers H2s ("Computer sales & upgrades", "Server installation & service"), scope and panel headings, planning card titles and term labels. "&" is kept and only trailing colons are dropped, because G-5 allows letter case changes only. The mockup's "&" → "and" rewording is not used. `BUYING_PROCESS` step titles stay as stored (existing export, unchanged).
  - **G-6 planning lead.** Each premises panel's lead line is the retired selector's verbatim context line ("Business premises and shared operational sites" / "Houses, apartments, and other residential premises"), not `routes[].description` as in `design.md`, so the selector's planning text is kept as G-6 lists it. The tag is `routes[].context` with the Building2 or House icon (Q6).
  - **Premises blocks.** Both actions sit in one action cell and both planning panels follow the action row; CSS shows the checked premises' action and panel. Without `:has()` both actions show in the action row and both panels stack below it, rather than as two action-plus-panel blocks.
  - **Scene cross-fade.** The 240 ms opacity cross-fade applies only while the comparison switch is hovered or contains focus, so a premises change swaps the images without a transition using CSS alone (HW-5).
  - **G-11 inner ring.** The navy ring is a 2 px `#12283e` box-shadow that fills the 2 px outline offset, so the `#9fd9cf` ring never touches the white pill.
  - **Image dimensions.** `width`/`height` come from the register (1600 × 900 in the dry run), not the source 1672 × 941; same aspect ratio.
  - **CLAUDE.md.** Only the suite count wording changed (13 → 14), as instructed. The plan's other CLAUDE.md edits (component list, `media/cctv-scenes/`) were not made.
  - **Finding for the architect (blocks the "after D-17 closes, no code change" path).** `test/verify_homepage.cjs:1087` asserts that `dist/media/` does not exist at all while the closing video is withdrawn. Any build that ships the CCTV stills creates `dist/media/cctv-scenes/`, so that homepage assertion fails (seen in the T-11a dry run, before `verify_hardware.cjs` ran). Before the stills ship, that assertion needs narrowing to `dist/media/closing-band/`, which is a change to an existing homepage assertion and needs an architect or owner decision. Not changed in this build.
  - **Shell observations (out of scope, for T-12).** The footer's existing `mt-20` leaves an 80 px canvas gap after the dark closing band. The legacy floating launchers overlap content at 390 px until scrolled (existing Lesson 005 shell issue).
- 2026-12-11 · UI/UX Designer · T-12 design check ([design-check.md](design-check.md)). Defects for the developer: DES-01 (hero grid at 1024 px and wider) and DES-02 (comparison pill at 360 px; B-DR only). Designer action: DES-12 (`design.md` and `mockup.html` to reflect Q3, Q5 and the accepted deviations). The developer's deviations (b) to (h) are accepted.
- 2026-12-11 · Developer · Fix round 1 after Stages 5 and 6 (DES-01, DES-02, DEF-01, DEF-02; all "Fixed, awaiting retest"; notes against each item above).
  - **DES-01:** the hero is the approved 7fr / 5fr grid at 1024 px and wider, with the chips in the right column under a visible "On this page" label (`HARDWARE_PAGE.hero.jumpLabel`). The nav uses `aria-labelledby`, and the hero is one column below 1024 px as before. The base label rule was moved ahead of the media block, which the design-check snippet had the other way round.
  - **DES-02:** equal `minmax(0, 1fr)` comparison segments, plus 6 px segment padding at 380 px and narrower.
  - **DEF-01:** `test/verify_homepage.cjs` now bars only `dist/media/closing-band/` while the closing video is withdrawn, per the orchestrator's decision and ADR-011 ("stills ship by data change only"). No other homepage assertion changed.
  - **DEF-02:** investigated; the rise works, and QA's sampling interval (about 420 ms) was longer than the 200 ms animation. No code change.
  - **`verify_hardware.cjs`:** three allowed differences added (hero grid, jump column, jump label), plus DES-01/DES-02 assertions and static nav-label checks. The 89-row parity map is unchanged and passes.
  - **Files:** `src/pages/Hardware.css`, `src/pages/Hardware.jsx`, `test/verify_hardware.cjs`, `test/verify_homepage.cjs`, this file. `src/data/hardwareData.js` was not changed, because `jumpLabel` already existed.
  - **Evidence:** `npm.cmd run build` exit 0, 17 routes, no `dist/media/`. `npm.cmd test` exit 0: 14 scripted suites plus `node --test` 4/4.
  - **Build copies:** `%TEMP%\saurik-feat008-after\dist` refreshed (identical to the final release `dist/`). `%TEMP%\saurik-feat008-dryrun\dist` rebuilt from this code with the G-4 override, then the override was reverted: `cctvSceneRegister.js` is byte-identical to the release version (sha256 `aa5f7913…`), and `media/cctv-scenes/` was removed.
  - **Clean-up:** 296 leftover FEAT-008 headless Edge processes from earlier rounds (`f008-*`, `hwcdp-*` and `hwwebp-*` temp profiles) were stopped first, because free memory was 172 MB. Every browser and preview server started in this round was closed (0 leftovers).
- 2026-12-11 · UI/UX Designer · T-12 re-check after fix round 1: DES-01, DES-02 and DES-12 closed. Owned up to a cascade-order error in the DES-01 snippet (the base rule came after the media block); the developer's ordering is correct. `design.md` and `mockup.html` were revised (DES-12).
- 2026-12-11 · QA Reviewer · Stage 6 round 2 (T-13 complete). All 37 runnable TCs pass; TC-09 not applicable. DEF-01 verified fixed and closed. DEF-02 closed as a QA sampling artefact. DES-01 and DES-02 caused no TC regression. Release recommendation: GO for releasing B1 without the scene (G-3). Evidence: `stage6/r2/`.
- 2026-12-12 · Orchestrator · Gate C approved (release), and D-17 closed by the owner ("image source - Saurik, no watermark"). The release state was set by data change only (ADR-011):
  - The eight WebP files QA verified on B-DR (byte-identical, same SHA-256) were copied into `media/cctv-scenes/`.
  - `cctvSceneRegister.js` is now `enabled: true` and `reviewOverride: false`, with four `status: 'approved'` slots carrying the owner's provenance.
  - The first attempt failed `verify_hardware.cjs`, because the provenance text named the internal `docs/` path (the concept-path leak guard). The text was reworded.
  - **Evidence:** `npm.cmd run build` exit 0, 17 routes, `dist/media/cctv-scenes/` with 8 files. `VERCEL=1 node scripts/prerender.js` exit 0. `npm.cmd test` exit 0 (14 suites plus `node --test` 4/4).
  - The built `/hardware` HTML is identical to the QA-verified B-DR apart from the hashed bundle names, so the round 2 [B-DR] results carry over.
  - Midway through, a concurrent, unrelated Track/Contact edit briefly failed `verify_seo_prerender.cjs`. It was not touched here, and it passed on re-run.
  - O-1 to O-3 remain open for owner confirmation. Nothing was committed or deployed.
