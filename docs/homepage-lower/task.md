# FEAT-006 — Homepage lower-section uplift: task checklist

**Spec:** [spec.md](spec.md) (Approved at Gate A on 2026-11-26; Draft copy slots confirmed at Gate B on 2026-11-26)
**Single checklist for this feature.** Test cases (TC-XX → AC-XX) are added here by QA in stage 3, before the build.

## Stage 1: Spec

- [x] **T-00 · Product Planner.** Drafted `spec.md` on 2026-11-26 with the current-state inventory, proposed lineup L-1 to L-5, draft copy slots D-01 to D-25, FR-01 to FR-16, NFR-01 to NFR-07, AC-01 to AC-26, and owner questions Q1 to Q11.
- [x] **T-00b · Product Planner.** Revision 2 on 2026-11-26: applied the Gate A answers, reworked the lower page as a six-beat story (S-1 to S-6), added the imagery approach and an SEO copy table (D-01 to D-43), FR-01 to FR-20, NFR-01 to NFR-09, and AC-01 to AC-29.
- [x] **T-01 · Owner (Gate A). Approved 2026-11-26.** Decisions:
  - **Q1 B:** keep a rewritten "Who we work with" section, organised by offering (homes, shops and offices, growing businesses needing software). No implied industry experience, client lists or outcomes. Placed first in the story (spec section 5.1).
  - **Q2 A:** Services → How we work → Example → About → Closing, plus the Q1 section.
  - **Q3 A:** verified content only. The 48-working-hour commitment appears once, in the opening only.
  - **Q4 B now, C later:** illustration and product-UI style visuals now. Real installation and project photos replace or supplement them when available. A licence or consent record is kept for each image. No stock photography.
  - **Q5 A:** products stay off the homepage body.
  - **Q6 A:** per-service enquiry links with the topic pre-selected, plus one closing button. No WhatsApp button in the lower sections.
  - **Q7 B:** one brief rise per section on scroll-in. It respects reduced motion, shows content without JavaScript and causes no layout shift. **Site-wide animation is out of scope.** It is a follow-up feature, decided after the homepage preview is approved, for marketing pages only (not forms, contact or legal pages).
  - **Q8 A:** preview only, behind `HOMEPAGE_PREVIEW`. It goes live only when the owner is comfortable.
  - **Q9:** infrastructure (CCTV, intercom, computers, servers, AMC, on-site work) is offered in Tripura only. Software & AI is offered across India and globally, delivered remotely. **Q9a: Yes.** "Based in Agartala, Tripura" appears in the About section and is recorded in `companyData.js`.
  - **Q10:** revision-1 copy D-01 to D-25 approved (D-25 unused under Q6 A). AMC = "annual maintenance contract". "Technology, Deliberately." approved as a heading. New revision-2 slots D-26 to D-43, except D-41, stay Draft until Gate B.
  - **Q11:** no homepage FAQ.

## Amendment V1: S-6 background video

- [x] **T-V1-00 · Product Planner.** Drafted "Amendment V1 — S-6 background video" in [spec.md](spec.md) on 2026-11-26: FR-V1-01 to FR-V1-14, NFR-V1-01 to NFR-V1-07, AC-V1-01 to AC-V1-22, risks VR-1 to VR-11, copy slots D-44 and D-45 (Draft), and owner questions VQ-1 to VQ-9.
- [x] **T-V1-01 · Owner (Gate A). Approved 2026-11-26.** VQ-1 to VQ-6, VQ-8 and VQ-9: the recommended options (owner: "apart from it all are approved - recommended ones").
  - **VQ-7 (owner):** "remove the watermark or crop it or adjust it so that watermark is not visible". The visible watermark stays out of every shipped frame and the poster. The prepared 1280×400 crop already excludes it, and any re-encode must keep it out. Register entry: AI-generated (Google Gemini), owner-supplied, generated 2026-11-26. The owner did not separately state the Gemini account's terms; that confirmation stays with the owner (VR-8).
- [ ] **T-V1-02 · Solution Architect + UI/UX Designer.** Technical design (flag-gated media location, loader, still-image conditions, pause control, budget) and design states for S-6 with the video. Proposed for Gate B.
  - **Architect part done 2026-11-26 (proposed for Gate B).** Delivered:
    - [technical-design.md](technical-design.md) section LH-V1 (LH-V1-1 to LH-V1-17): media gating into `dist/homepage-preview/`, loader and state machine, poster-only conditions, pause control and the `closing-band-video` key, register entries `VID-01`/`VID-02`, test rescoping, budget, failure behaviour, rollback, design assumptions (LH-V1-12) and answers to QA-V1-Q2 to Q6 and Q8 (LH-V1-17).
    - [plan.md](plan.md) "Amendment V1" steps V0 to V14.
    - The ADR-007 addendum V1 (Proposed) in `docs/decisions.md`.
    - Build tasks T-V1-10 to T-V1-17 (below).
    - Owner questions GV-1 to GV-8.
  - **Designer part done 2026-11-27 (Proposed for Gate B).** Delivered "Amendment V1 design" (V1-1 to V1-16) at the end of [design.md](design.md), [mockup-v1.html](mockup-v1.html), mockup-v1-1440.png (brightest frame, 8.5 s), mockup-v1-390.png (still state) and mockup-v1-1440-paused-focus.png. Contents:
    - overlay CSS (ink-compensated, 0.84 text side / 0.76 right side; flat 0.84 at ≤1023);
    - `object-position: 100% 50%` framing;
    - still-image states;
    - control placement (top-right of the band) and states;
    - playback-state table.

    Measured on the mockup in headless Edge, 40 frames × 768/1024/1440 × WebM and MP4: worst text 5.32:1 and worst non-text 3.88:1, all passing. Poster and gradient states pass at all five widths.

    Designer questions DQ-V1-1 to DQ-V1-3 are in design.md V1-14. **DQ-V1-1 A (paused video stays on its frame) needs a small change to the approved LH-V1-4 rule 6 and LH-V1-6 item 8**, which today return to the poster on every pause. This is routed to the architect.

    Also found: the approved mockup.html has an unclosed reduced-motion `@media` block (design artifact only; the built CSS is not affected). It is fixed in mockup-v1.html and noted in design.md V1-13.
- [x] **T-V1-03 · QA Reviewer.** TC-V1-XX for AC-V1-01 to AC-V1-22 from the amendment only, before the build. **Done 2026-11-26:** TC-V1-01 to TC-V1-25 written below from spec.md "Amendment V1" and the T-V1-01 decisions only (no design, technical design, plan or code read). TC-V1-23 is the VQ-7 watermark check. All statuses Not run. QA questions QA-V1-Q1 to QA-V1-Q10 are listed after the traceability table.

### Amendment V1 test cases (QA, stage 3, written before build)

**Role:** QA Reviewer, stage 3, 2026-11-26. **Source:** spec.md "Amendment V1 — S-6 background video" (V1.1 to V1.12) and the T-V1-01 owner decisions only. QA did not read any design, technical design, plan or implementation file. **Every TC has the status "Not run".** At stage 6, QA records Passed, Failed, Blocked or Untested per TC, with evidence, under a separate "Amendment V1 stage 6" heading.

**Owner decisions applied (T-V1-01).** VQ-1 A (scoped motion exception for S-6 only); VQ-2 A (type B, D-45 source); VQ-3 A (video at 768 px and wider, poster only below 768 px); VQ-4 A (own key holding only `"paused"`, and the video also starts paused when FEAT-005 `living-background` is `"paused"`), so **AC-V1-11 applies**; VQ-5 A (accessible name D-44 "Pause background video" with `aria-pressed`, Lucide pause/play icon); VQ-6 A (1,600,000 B per page view, poster 30 KB or less); VQ-8 A (abstract light, exception recorded in spec section 5.2); VQ-9 A (`data-nudge-avoid` on the pause control), so **AC-V1-14 applies**. **VQ-7 (owner):** the visible Gemini watermark must never be visible in any shipped frame or poster (TC-V1-23). D-44 and D-45 are the oracles; QA treats them as final per the Gate A approval of the recommended options (QA-V1-Q1).

**Shared preconditions (in addition to P-01 to P-12 above, which still apply).**
- **PV-01 · Build under test.** The post-Amendment-V1 flag-on production build, served by `npm.cmd run preview`, at `/homepage-preview`. The flag-off build is used only where a TC names it. Record build time, port, `dist/` asset hashes, Chrome version, and the SHA-256 and byte size of every shipped `closing-band*` file.
- **PV-02 · Pre-V1 baseline.** Before any Amendment V1 edit to `src/`, `scripts/` or the build config, QA (or the developer, with QA hashing the output) captures: `hash-main.cjs` JSON for the flag-off and flag-on builds; a scratchpad copy of the flag-on `dist/` plus `package.json` and `package-lock.json` (the **base FEAT-006 build** for TC-V1-21). Full SHA-256, the `<main>` extraction rule and sizes in bytes (QA Lesson 005).
- **PV-03 · Terms.** "Video-eligible", "video file" and "poster" are as defined in spec V1.7. "Video-eligible widths" are 768×1024, 1024×768 and 1440×900 (VQ-3 A). "Poster-only widths" are 360×640 and 390×844 (DPR 2).
- **PV-04 · Harness.** As P-03 (Lesson 004), and additionally reset and log at the start of each script: `Emulation.setEmulatedMedia` features (`prefers-reduced-motion`, `forced-colors`), any `navigator.connection` override, any `HTMLMediaElement.prototype.play` stub, `Emulation.setScriptExecutionDisabled`, page visibility emulation and CPU and network throttling. Video state is read via `Runtime.evaluate` on the single S-6 `video` element (`paused`, `currentTime`, `readyState`, `networkState`, `currentSrc`, `error`). "Advancing `currentTime`" means two reads 500 ms apart differ by at least 0.3 s.
- **PV-05 · Network accounting.** Video bytes = the sum of `encodedDataLength` (`Network.loadingFinished`, or `dataReceived` for cancelled or partial range requests) over every request whose URL contains a video-file name, over the whole page view, including range requests and loop re-fetches. Poster bytes are summed the same way. 1 KB = 1,024 bytes (QA-Q13), so 30 KB = 30,720 B.
- **PV-06 · Storage.** "New key" means any `localStorage` or `sessionStorage` key present after the TC that was not present after the same steps on the PV-02 base build. The VQ-4 key name is read at stage 6 from the built page's storage after a pause (QA-V1-Q2); QA asserts its value, not its name.
- **PV-07 · Labels.** Every result is labelled **local** (vite preview on localhost). Stubs and emulation (`play()` rejection, `saveData`, blocked URLs, visibility, storage throwing) are labelled **emulated**. Real-device checks (iOS Low Power Mode, a real Save-Data setting) are **untested** unless a device is available.

#### US-V1 See a calm closing band with a background video

**TC-V1-01 → AC-V1-01, FR-V1-01, FR-V1-03 · Video plays when S-6 is in view, muted, decorative, behind the content.** Automated (CDP), at 768×1024, 1024×768 and 1440×900. Video-eligible, fresh state, unthrottled.
- **Steps:**
  1. Load at `scrollY = 0`. Confirm the S-6 `video` exists only once, and record its attributes and `<source>` children (order and `type`).
  2. Scroll in 300 px steps until the S-6 band's bounding rect is fully inside the viewport. Record the timestamp T0 at which any part of S-6 first enters the viewport.
  3. Poll every 100 ms for up to 3 s after T0: `paused`, `currentTime`. Then take two reads 500 ms apart.
  4. Read `muted`, `loop`, `playsInline` and the `controls` attribute; read `aria-hidden` on the video (and on any wrapper/poster).
  5. Tab from the S-6 button to the end of the document and back with Shift+Tab; log every focused element.
  6. Read `video.audioTracks?.length` (if supported); otherwise wait 3 s of playback and read `webkitAudioDecodedByteCount`.
  7. `document.elementFromPoint` at the centre of the S-6 button and the centre of the S-6 `h2`. Also read the computed `pointer-events` of the video and overlay.
- **Expected:**
  - Exactly one `video`; sources WebM first, MP4 second.
  - Within 3 s of T0, `paused === false` and `currentTime` advances.
  - `muted`, `loop` and `playsinline` are true; no `controls`; `aria-hidden="true"`.
  - No focus step lands on the video, its wrapper or the poster.
  - `audioTracks.length === 0`, or `webkitAudioDecodedByteCount === 0`.
  - `elementFromPoint` returns the button (or a descendant) and the `h2` (or a descendant); video and overlay have `pointer-events: none` or are otherwise never hit.
- **Evidence:** per-width state JSON with the poll timeline, focus log, `elementFromPoint` results, and a screenshot of S-6 while playing.

**TC-V1-02 → AC-V1-02, FR-V1-02, NFR-V1-05 · Accessibility tree of S-6 while playing.** Automated (`Accessibility.getFullAXTree`) plus a manual NVDA pass at 1440. At 768×1024 and 1440×900, video playing.
- **Steps:**
  1. Get the AX tree for the S-6 subtree. List every node with role and name.
  2. Search the subtree and the whole page for `<track>`, `title` on the video, `figcaption`, `aria-label`/`aria-describedby` that refer to the video or poster, and any visible text describing it.
  3. NVDA browse mode through S-6 (manual, 1440 only).
- **Expected:**
  - The tree contains the story label, the `h2`, the body, the "Discuss your requirement" link and the pause control (name "Pause background video"), and no video, poster, image, caption or description node.
  - No `<track>`, caption, title or label on the media; no text anywhere calls it SAURIK IT work, a client installation or a service.
  - NVDA announces nothing for the media.
- **Evidence:** AX subtree JSON per width; NVDA notes (manual).

**TC-V1-03 → AC-V1-03, FR-V1-03, NFR-V1-01 · Deferred loading, one file, budget and origin.** Automated, at 768×1024 and 1440×900, cache disabled, fresh profile, unthrottled; repeated once with Chrome's MP4-only path forced (QA-V1-Q3).
- **Steps:**
  1. Load at `scrollY = 0`; wait for load + 5 s without scrolling. Log all requests (PV-05).
  2. Scroll to the end in 300 px steps; leave S-6 in view for 45 s (at least two full loops). Log again.
  3. Sum video bytes and poster bytes per PV-05; list origins of all requests against the PV-02 base build's origin list.
  4. Record the page scroll position at which the first video request is issued, and the S-6 top edge relative to the viewport bottom at that moment.
- **Expected:**
  - Before scroll: 0 video-file requests.
  - After scroll: requests for exactly one video file name (WebM or MP4, never both), same origin as the page.
  - The first video request happens only when the S-6 top edge is within one viewport height below the viewport bottom (FR-V1-03).
  - Total video bytes ≤ 1,600,000 B over the whole page view (including loop and range re-fetches). Total poster bytes ≤ 30,720 B.
  - No origin absent from the base build.
- **Evidence:** the request log JSON, byte sums, and the trigger-position table.

**TC-V1-04 → AC-V1-04, FR-V1-04, NFR-V1-01, NFR-V1-07 · Poster-only conditions download no video and show no control.** Automated, each condition in a fresh profile, separately.
- **Conditions:** (a) 360×640; (b) 390×844 DPR 2; (c) 1440×900 with `navigator.connection.saveData` overridden to `true` by `Page.addScriptToEvaluateOnNewDocument` (and the `Save-Data: on` request header set; labelled emulated); (d) 1440×900 with `prefers-reduced-motion: reduce`; (e) 1440×900 with `forced-colors: active`; (f) 1440×900 with `Emulation.setScriptExecutionDisabled(true)`; (g) 767×1024 (one pixel below the VQ-3 threshold; boundary check, see QA-V1-Q4).
- **Steps:**
  1. Load, scroll to the end, wait 10 s. Log requests.
  2. Screenshot S-6. Read whether a `video` element exists and, if it does, its `currentSrc`, `networkState` and `<source>` children.
  3. Read the AX tree and visible elements for a pause control.
  4. Read the S-6 label, `h2` and body text and their visibility; activate the button (click; in (f) a full navigation) and record the destination.
- **Expected:**
  - 0 video-file requests in every condition, including (g).
  - (a) to (d), (f) and (g): S-6 shows the poster or the current dark gradient band. (e): system colours, no poster and no video visible.
  - No pause control is visible or in the AX tree.
  - All S-6 text is visible, and the button leads to `/contact` (per AC-11; in (f) judged by `href` and the served canonical, QA-Q8).
  - (f): the poster, if present, is not requested before S-6 is near the viewport (lazy).
- **Evidence:** per-condition request log, screenshot and AX excerpt.

**TC-V1-05 → AC-V1-05, FR-V1-05 · Pre-rendered HTML has no playable video.** Automated (`curl` on `/homepage-preview` and `/homepage-preview.html`, parsed without scripts).
- **Steps:**
  1. Extract S-6 from the SSR HTML.
  2. List any `video` element with its attributes and children; any `img` with `loading`, `alt`, `width`, `height`; any CSS background on S-6 (inline style or linked CSS rule).
  3. Compare the S-6 label, `h2`, body, button text and `href` with the AC-11 oracle.
  4. Search the whole SSR document for `autoplay`, `closing-band-1280x400.webm` and `closing-band-1280x400.mp4`.
- **Expected:**
  - No `video` with `src`, no `<source>` child and no `autoplay` anywhere; no video-file name in the SSR HTML.
  - The poster, if present, is an `img` with `loading="lazy"`, `alt=""` and `width`/`height` (or `aspect-ratio`) set, or a CSS background.
  - S-6 text and destination equal AC-11.
- **Evidence:** the S-6 SSR excerpt and the search counts.

**TC-V1-06 → AC-V1-06, FR-V1-04, NFR-V1-04 · Reduced motion switched on while playing.** Automated, at 1440×900, video playing.
- **Coordinator note for QA (2026-11-27, after Gate B DQ-V1-1 A):** the design removes the video when reduced motion switches on, so take the poster check from the removed-video branch. Under DQ-V1-1 A a video that is only paused stays visible on its frame, so "paused but frame visible" is not a pass for this TC. Related: TC-V1-04 (a)/(b) expect the poster (not the gradient) below 768 px; TC-V1-07 step 5 must hide the video by script; TC-V1-24 (d) is an observation. QA owns the final TC wording.
- **Steps:**
  1. With S-6 in view and the video advancing, install a `PerformanceObserver` for `layout-shift` and record S-6's bounding rect.
  2. Emulate `prefers-reduced-motion: reduce`. Poll every 100 ms for 1 s.
  3. Read the video state, poster/gradient visibility (screenshot), the pause control's presence in the DOM, visibility and AX tree; S-6 rect; layout-shift entries.
  4. Observation only: turn reduced motion off again and record what happens (QA-V1-Q5).
- **Expected:** Within 1 s, `video.paused === true` or the video is removed; the poster or gradient shows; the control is hidden and out of the AX tree; S-6 rect unchanged (±1 px) and no layout-shift entry above 0 attributable to S-6.
- **Evidence:** the poll timeline, before/after screenshots and the layout-shift log.

#### US-V2 Keep the text readable and the button the focus

**TC-V1-07 → AC-V1-07, FR-V1-09, NFR-V1-02 · Contrast at every sampled frame.** Automated, at 768×1024, 1024×768 and 1440×900 (DPR 1). Video-eligible.
- **Steps:**
  1. Scroll S-6 fully into view, then pause the video by script (not by the control, so storage is untouched). Record the colours of the label, `h2`, body, button fill, button text, S-6 focus ring (focus the button and read `outline-color`/`box-shadow`), and the pause control's icon, outline and any label (each in its default state; the focus-ring check for the control is in TC-V1-09).
  2. Record the boxes of each text element, the button, and a 4 px ring around the button, the focus ring and the control. Set the S-6 text and controls to `visibility: hidden`.
  3. For `t` = 0, 0.5, … 19.5 s (40 samples): set `currentTime = t`, wait for `seeked` plus one `requestVideoFrameCallback`, and take `Page.captureScreenshot` (PNG, clip = S-6).
  4. For each sample and each box, find the lightest pixel (maximum relative luminance) and compute the WCAG contrast with the element's colour.
  5. Repeat steps 3–4 once on the poster alone (video hidden) and once on the gradient alone (video and poster hidden), at each width.
- **Expected (every sample, every width, and on the poster and the gradient):**
  - Label, `h2` and body ≥ 4.5:1.
  - Button white fill vs the lightest adjacent pixel ≥ 3:1; button text on its fill ≥ 4.5:1.
  - S-6 focus-ring colour ≥ 3:1 against the lightest pixel in its ring.
  - Pause control icon and outline ≥ 3:1; any visible label text ≥ 4.5:1.
- **Evidence:** the 40 × 3 sample screenshots, a per-sample contrast table (minimum per element highlighted) and the script. The brightest-frame timestamp per width is recorded for TC-V1-08.

**TC-V1-08 → AC-V1-08, FR-V1-09 · Button stays the most prominent element (judgement).** Manual review of evidence, at 1024×768 and 1440×900.
- **Steps:**
  1. Confirm the designer's stage 5 record exists, with a screenshot at the brightest sampled frame (cross-check its timestamp against the TC-V1-07 brightest frame).
  2. QA watches one full loop on the built preview at both widths and records an independent observation, including whether the bright cluster behind the button (VR-3) competes with it, and any seam between the media and the `#12283e` band (VR-9, observation only).
- **Expected:** The designer's record states that the button stays the most prominent element, with the screenshot. QA's observation agrees or the disagreement is logged for the owner. **This TC can at most be "Passed (pending owner confirmation at Gate C)"**; final acceptance is the owner's.
- **Evidence:** the link to the designer's record, QA screenshots at the brightest frame per width, and notes.

#### US-V3 Stop the motion and have it stay stopped

**TC-V1-09 → AC-V1-09, FR-V1-06, FR-V1-13 · Pause control: Tab order, focus, size, name, no overlap.** Automated, at 768×1024, 1024×768 and 1440×900, S-6 in view, video playing. Run A with the nudge suppressed (P-04); run B with the nudge eligible (see TC-V1-14).
- **Steps:**
  1. Focus the S-6 button, press Tab once, and record the focused element.
  2. Screenshot the focused control; read the focus indicator colour and compute contrast against the adjacent background at the brightest TC-V1-07 frame and on the current frame.
  3. Read the control's bounding rect (and any padding/pseudo-element hit area via `elementFromPoint` sampling).
  4. Read the AX name, role and `aria-pressed`.
  5. Scroll so the S-6 centre is at the viewport centre. Read the rects of the control, the S-6 label, `h2`, body, button, the floating WhatsApp control and the AI launcher. Compute intersections (P-05: more than 1 px).
  6. Record each width where the control appears; confirm it is absent at 360 and 390 (cross-ref TC-V1-04).
- **Expected:**
  - The element focused after the S-6 button is the pause control.
  - Visible focus ring, ≥ 3:1.
  - Target at least 44×44 px.
  - Name exactly "Pause background video" (D-44), role button (toggle), `aria-pressed="false"` while playing.
  - No intersection with any listed element.
- **Evidence:** focus screenshots, rect and intersection table, AX JSON.

**TC-V1-10 → AC-V1-10, FR-V1-06, FR-V1-07, NFR-V1-06 · Pause and resume by keyboard, remembered across reloads.** Automated, at 768×1024, 1024×768 and 1440×900, fresh state.
- **Steps:**
  1. Snapshot all `localStorage` and `sessionStorage` keys and values.
  2. Tab to the control; press Enter (`text: '\r'`). Poll `video.paused` and `aria-pressed` every 50 ms for 500 ms.
  3. Reload; scroll to S-6; wait 3 s in view. Read `paused`, `currentTime` twice 500 ms apart, `aria-pressed`, the accessible name.
  4. Tab to the control; press Space. Read `paused`, `currentTime` advancing and `aria-pressed`.
  5. Reload; scroll to S-6; wait 3 s. Read the video state.
  6. Snapshot storage again after steps 2, 4 and 5; diff against step 1 and against the PV-02 base build (PV-06).
  7. Activate once by mouse click as well, to confirm the same state change (observation).
- **Expected:**
  1. After Enter: `paused === true` within 500 ms; `aria-pressed="true"`; name still "Pause background video".
  2. After the first reload: the video does not play in view (`currentTime` does not advance); `aria-pressed="true"`.
  3. After Space: plays and `aria-pressed="false"`.
  4. After the second reload: plays when S-6 enters view.
  5. Exactly one new key (the VQ-4 key) with the value `"paused"` or absent; no identifier or personal data; no other new key.
- **Evidence:** the state timeline per step and the storage diffs.

**TC-V1-11 → AC-V1-11, FR-V1-07 (VQ-4 A applies) · FEAT-005 `living-background` pause is honoured.** Automated, at 768×1024 and 1440×900.
- **Steps:**
  1. Fresh state; before load set `localStorage['living-background'] = 'paused'` (via `addScriptToEvaluateOnNewDocument` on first load only, or set then reload).
  2. Load, scroll S-6 into view, wait 3 s. Read the video state and the control's `aria-pressed`.
  3. Press the control (Space) and record that the video plays; reload and record the state (observation, QA-V1-Q6).
- **Expected:** At step 2 the video does not play and `aria-pressed="true"`. `living-background` is not modified by the S-6 control.
- **Evidence:** state JSON and storage diff.

**TC-V1-12 → AC-V1-12, FR-V1-07 · Storage blocked.** Automated, at 1440×900, video-eligible.
- **Steps:**
  1. Via `addScriptToEvaluateOnNewDocument`, make `localStorage.getItem`, `setItem` and `removeItem` throw a `SecurityError` (and, in a second run, make the `window.localStorage` getter itself throw). Record `Runtime.exceptionThrown` and console errors throughout.
  2. Scroll to S-6. Pause with the control, then resume. Read state each time.
  3. Reload (stub still active); scroll to S-6; wait 3 s.
- **Expected:** The control pauses and resumes the video on that page view, with `aria-pressed` updating; 0 uncaught exceptions; after reload the video plays (nothing remembered). The page and S-6 remain intact.
- **Evidence:** console/exception log and state JSON for both stub variants.

**TC-V1-13 → AC-V1-13, FR-V1-08 · Auto-pause off-screen and when the tab is hidden.** Automated, at 1440×900, video playing.
- **Steps:**
  1. (a) Scroll until S-6's rect is fully outside the viewport (up, and in a second pass down into the footer if the page allows). Poll `paused` every 100 ms for 1 s.
  2. (b) Scroll back; read `paused` and advancing `currentTime` within 3 s.
  3. (c) Emulate the tab hidden (`Emulation.setFocusEmulationEnabled` off plus opening and activating a second target, or `Page.setWebLifecycleState` "frozen" is **not** used because it stops scripts; record the method). Read `document.visibilityState` and `paused`. Show the tab again; read the state.
  4. Repeat (a) to (c) after the visitor has paused with the control.
  5. Observation: with S-6 partly in view (for example 10 px), record whether the video plays.
- **Expected:** (a) `paused === true` within 1 s of being fully outside. (b) Plays again within 3 s unless the visitor paused it. (c) Paused while hidden; plays after shown unless the visitor paused it. In the visitor-paused runs, the video never resumes.
- **Evidence:** state timelines per sub-step.

**TC-V1-14 → AC-V1-14, VQ-9 A · Nudge bubble avoids the S-6 button and the pause control.** Automated, at 768×1024 and 1440×900, nudge eligible (FEAT-005 nudge conditions met; key and conditions read from the FEAT-005 design per P-04).
- **Steps:**
  1. Load; scroll S-6 into view and keep it in view until the bubble shows (or until the FEAT-005 maximum wait elapses).
  2. While the bubble is visible, sample every 250 ms the rects of the bubble, the S-6 button and the pause control.
  3. Read `data-nudge-avoid` on the S-6 action and the pause control.
- **Expected:** The bubble intersects neither the button nor the control in any sample; both carry `data-nudge-avoid`. If the bubble never shows, the TC is **Blocked** (not Passed) and the conditions are recorded.
- **Evidence:** rect samples, screenshot with the bubble visible.

#### US-V4 Recover cleanly when the video cannot play

**TC-V1-15 → AC-V1-15, FR-V1-10, NFR-V1-07 · Video files blocked.** Automated, at 1440×900, video-eligible.
- **Steps:**
  1. `Network.setBlockedURLs(['*closing-band-1280x400.webm*', '*closing-band-1280x400.mp4*'])`. Install a `layout-shift` observer and record exceptions.
  2. Load, scroll S-6 into view in 300 px steps, observe 10 s; screenshot at 0, 3 and 10 s.
  3. Read the video `error`, `networkState`, the control's presence and `aria-pressed`.
- **Expected:** The poster or gradient shows throughout; 0 uncaught errors (a blocked-request network log line is not an uncaught error); the control is hidden or shows `aria-pressed="true"` (and if shown, pressing it does not throw); CLS over the scroll ≤ 0.01.
- **Evidence:** screenshots, CLS value, console/exception log.

**TC-V1-16 → AC-V1-16, NFR-V1-07 · Poster and video blocked.** Automated, at 1440×900.
- **Steps:**
  1. Block both video files and `*closing-band-poster-1280x400*`.
  2. Scroll S-6 into view; screenshot; run the TC-V1-07 gradient-only contrast checks on the live page.
  3. Activate the S-6 button (P-10 rules) and Tab through S-6.
- **Expected:** The current dark gradient band shows with no broken-image icon or empty box; TC-V1-07 item 5 holds; text and button work; no layout shift.
- **Evidence:** screenshot, contrast table, destination record.

**TC-V1-17 → AC-V1-17, FR-V1-10, VR-7 · `play()` rejected.** Automated, at 1440×900.
- **Steps:**
  1. Via `addScriptToEvaluateOnNewDocument`, replace `HTMLMediaElement.prototype.play` with a function returning `Promise.reject(new DOMException('', 'NotAllowedError'))`.
  2. Run TC-V1-15 steps 2 and 3. If the control is shown, press it and record the outcome (it calls the same stubbed `play()`).
- **Expected:** TC-V1-15 expectations 1 to 4 hold. No unhandled promise rejection is logged.
- **Evidence:** as TC-V1-15. Labelled emulated; a real Low Power Mode device check is untested unless a device is available.

**TC-V1-18 → AC-V1-18, NFR-V1-03 · Slow network: no height change when playback starts.** Automated, at 1024×768, DevTools "Slow 3G" preset, cache disabled.
- **Steps:**
  1. Install a `layout-shift` observer; record S-6's rect.
  2. Scroll S-6 into view while the video is still loading; screenshot every 1 s until playback starts (or 60 s, whichever first).
  3. Record S-6's rect and CLS when playback starts.
- **Expected:** Until playback, the poster or gradient shows (never a blank or white box); S-6 height unchanged (±1 px) when playback starts; CLS ≤ 0.01. If playback does not start within 60 s, record it and still check the poster/gradient state (not a failure of this AC on its own).
- **Evidence:** the screenshot series, rects, CLS.

#### US-V5 Isolation, provenance and performance

**TC-V1-19 → AC-V1-19, FR-V1-12, NFR-V1-06 · Isolation and build gates.** Automated. Extends TC-27.
- **Steps:**
  1. Build flag-off and flag-on (in an agreed window, P-02 item 5). Run `hash-main.cjs` on both; diff against the FEAT-006 baseline used by AC-27 item 1 (QA-V1-Q7).
  2. List the flag-off `dist/` recursively; search names and contents for `closing-band`, `gemini_generated_video` and the `.webm`/`.mp4` extensions.
  3. List the flag-on `dist/` media: confirm the shipped files are only the web set (no 7,850,893 B source file, nothing from `docs/homepage-lower/assests/` other than the web set).
  4. Re-check the preview `noindex`, canonical `/`, sitemap exclusion, and 0 metrics requests (TC-27 steps 3 to 5) on the post-change flag-on build, including during video playback.
  5. Run `npm.cmd test` and `npm.cmd run build` (flag-off); record exit codes and the pre-rendered route count. Run zero-JS `curl` crawlability on the 17 default routes.
- **Expected:** No `closing-band` file in the flag-off `dist/`; every hash equals the baseline; exit codes 0; 17 routes pre-rendered; preview exclusions unchanged; 0 metrics requests; no new analytics events.
- **Evidence:** the hash diff JSON, directory listings, command excerpts.

**TC-V1-20 → AC-V1-20, FR-V1-11, FR-V1-13, FR-V1-14 · Register entries and data-sourced names are machine-checked.** `npm.cmd test` plus a mutation proof on a scratch copy, plus a manual register review.
- **Steps:**
  1. Run `npm.cmd test`; identify the check(s) covering FR-V1-11 and FR-V1-13 and FR-V1-14 items.
  2. On a scratchpad copy of the repo (never the working tree), mutate one at a time and confirm the suite fails each time: blank a required register field; change the type from "B"; remove "AI-generated" or "Google Gemini" from the source; hardcode the control name in JSX; add `autoplay` to the video; add a `closing-band` file to the flag-off output.
  3. Manually read both register entries (video and poster): id; type "B"; source = D-45 "AI-generated (Google Gemini), abstract, no people"; author "Owner, generated with Google Gemini"; licence and provenance (generation date 2026-11-26, owner-supplied, SynthID present, visible watermark cropped, the V-F3 processing); date; permitted use "decorative background, S-6, homepage preview"; section "S-6".
  4. Check the register wording for truthfulness: it must not state that the owner confirmed the Gemini account's commercial-use terms unless the owner has done so (T-V1-01 VQ-7 note; QA-V1-Q8). Scan the provenance wording for "network" (spec V1.8).
- **Expected:** All checks present and each mutation fails the suite; both entries complete and accurate; no unconfirmed rights claim; no "network" in the register text.
- **Evidence:** test output, mutation table, register excerpt.

**TC-V1-21 → AC-V1-21, NFR-V1-03 · LCP, CLS and dependencies against the base FEAT-006 build.** Automated, TC-28 method unchanged (390×844 DPR 2, mobile emulation, cache disabled, 150 ms latency, 180 KB/s), plus the same at 1440×900 (video-eligible) as an observation set.
- **Steps:**
  1. Serve the PV-02 base build and the post-change flag-on build on separate ports; 5 interleaved runs each, loading at the top.
  2. Record the LCP element and time, CLS to load + 5 s.
  3. One extra post-change run at 1440×900 per build: scroll to S-6 and wait for playback (or 30 s); record CLS over the whole session including attach, start and a pause/resume with the control.
  4. Diff `package.json` dependencies and devDependencies against the PV-02 copy; list request origins.
- **Expected:** LCP element is hero text in every run; median(post) − median(base) ≤ 100 ms; CLS ≤ 0.01 in every run including the scroll-and-play run; dependencies identical; no new origin.
- **Evidence:** raw runs, medians, the script. Labelled local, not field data.

**TC-V1-22 → AC-V1-22, V1.6 · Base FEAT-006 regression with the V1.6 amendments.** Re-run TC-01 to TC-35 on the post-change flag-on build, with these oracle changes (only these):
- **TC-21 (AC-21 item 5):** S-6 contrast is taken from TC-V1-07 instead of a single static measurement.
- **TC-22 (AC-22):** the pause control joins the overlap check (no intersection with the WhatsApp control or AI launcher, and the S-6 action/control not covered); bubble vs the pause control is now a requirement (VQ-9 A), not an observation.
- **TC-25 (AC-25):** item 6 becomes "S-5 has no visual unless type C; S-6 contains only the Amendment V1 video and poster". The register holds eight entries: IL-01 to IL-06 plus the video and the poster. Items 2 and 3 (alt, captions) apply to the poster (`alt=""` if an `img`, no caption), not to the `aria-hidden` video. The images-blocked step applies to the poster (covered by TC-V1-16).
- **TC-26 (AC-26):** the video and poster are measured by TC-V1-03 instead of TC-26 items 1 and 3; "0 lower-section image requests" excludes the S-6 poster.
- **TC-27:** flag-off search also covers `closing-band` (TC-V1-19).
- **TC-15 (AC-15):** the scan includes the new accessible names (D-44) and any visible control label; "network" must not appear.
- **TC-24 (AC-24):** the S-6 rise is unchanged (one brief rise, ≤ 220 ms, threshold 0); the video does not add or alter the section rise.
- **TC-11:** S-6 copy and destination unchanged.
- **TC-30:** with `IntersectionObserver` deleted, S-6 is poster-only (no video request), in addition to the TC-30 expectations.
- **Expected:** every re-run TC passes under its amended oracle. Any TC result that changed from the FEAT-006 stage 6 run is listed with the reason.
- **Evidence:** a regression table (TC, base result, post-V1 result, amendment applied).

#### Owner decision and edge cases (mapped to FR, NFR, VQ-7 and spec V1.11)

**TC-V1-23 → VQ-7 (T-V1-01), FR-V1-11, VR-8 · The visible Gemini watermark is never visible in any shipped frame or poster.** Automated frame extraction plus manual review. Runs on every shipped media file, not just the one Chrome picks.
- **Pre:** The list of shipped media from TC-V1-19 step 3 (both video files and every poster format). The original source (`docs/homepage-lower/assests/gemini_generated_video_9056f30e.mp4`) is used only as a reference to locate and template the watermark; it is never shipped.
- **Steps:**
  1. **Reference template.** From the original source, capture a frame showing the sparkle watermark at the bottom right (in Chrome, or with `ffmpeg` if available in the environment without installing anything). Record its position, size and appearance, and crop a template patch.
  2. **Every frame of each shipped video.** Load each shipped video file directly (same-origin, from the built preview server) into a scratch page, seek through every frame (step 1/24 s across the full 19.92 s, or use `requestVideoFrameCallback` during playback at 0.25× speed) and draw each frame to a canvas at the intrinsic 1280×400 size. Save every frame.
  3. **Automated scan.** For each frame, run a normalised cross-correlation of the template over the full frame (not only the bottom right, because the crop shifted the coordinates), and flag any score above a threshold calibrated on the source frames (record the calibration: the score on source frames with the watermark and on frames without it).
  4. **Manual review.** Build contact sheets of all frames, plus a 4× enlargement of the bottom-right and bottom-edge regions; review each sheet for any sparkle or logo mark.
  5. **Posters.** Repeat steps 3 and 4 on each shipped poster file (WebP and JPEG) at intrinsic size.
  6. **As rendered.** At 768, 1024 and 1440 widths (and 360/390 for the poster), screenshot S-6 at the brightest frame and at frames 0, 5, 10 and 15 s, and review the bottom-right of the band.
  7. Record the SHA-256 and byte size of each shipped file and compare with V-F3 (1,541,767 B WebM; 1,582,885 B MP4; 13,848 B WebP; 24,257 B JPEG). If any differs (a re-encode), steps 2 to 6 are mandatory on the new file (they are mandatory in any case).
- **Expected:** 0 frames and 0 posters with any detectable or visible part of the watermark, in every shipped file and as rendered at every width. The original source file is not in any `dist/`.
- **Evidence:** the template, calibration scores, per-frame score JSON, contact sheets, the enlargement sheets, the as-rendered screenshots and the file hash table. Stored under `docs/qa/feat-006-stage6/v1-watermark/`. Labelled local.

**TC-V1-24 → FR-V1-04, FR-V1-05, NFR-V1-07, V1.11 · Further resilience conditions.** Automated, at 1440×900 unless stated.
- **Conditions (each separately):**
  - (a) `window.IntersectionObserver` deleted before load: no video request, poster or gradient, no control, no uncaught error.
  - (b) The web font blocked (`*InterVariable*`): S-6 readable, video behaviour unchanged, no layout shift when the video attaches.
  - (c) `forced-colors: active` switched on while the video plays (observation; FR-V1-04 covers the at-load case only, QA-V1-Q5): record whether the video and poster are hidden and the control state.
  - (d) Viewport resized from 1440 to 390 while playing, and from 390 to 1440 after load (observation; the spec defines the conditions "at load", QA-V1-Q4): record video requests and state.
  - (e) Print media at 1440: S-6 text prints legibly; record whether the video/poster appears (observation).
- **Expected:** (a) and (b) as stated, with CLS ≤ 0.01. (c) to (e) are recorded as observations unless the spec is clarified.
- **Evidence:** per-condition state JSON, request logs, screenshots.

**TC-V1-25 → NFR-V1-04, VQ-1 A · Slow motion, no flashes, plays only while visible.** Automated plus manual.
- **Steps:**
  1. Using the TC-V1-23 frame set, compute the mean relative luminance of each frame (and of each 341×256 region, approximating a 10° field at typical viewing distance) and count transitions per second that meet the WCAG 2.3.1 general-flash definition (a pair of opposing changes of 10% or more in relative luminance where the darker state is below 0.80).
  2. Check the loop seam: compare the last and first frames (ping-pong loop, so the seam should be continuous).
  3. Manual: watch two loops at 1440 and note any abrupt cut, strobe or fast movement.
  4. Cross-reference TC-V1-04 (d), TC-V1-06 and TC-V1-13 for "never under reduced motion" and "only while visible".
- **Expected:** No more than three general flashes in any one-second period (target: zero); no abrupt seam; motion reads as slow.
- **Evidence:** the per-second flash count JSON and notes.

### Amendment V1: AC → TC traceability

| AC | TC | Type | Notes |
| --- | --- | --- | --- |
| AC-V1-01 | TC-V1-01 | Auto | 768/1024/1440 per VQ-3 A |
| AC-V1-02 | TC-V1-02 | Auto + manual NVDA | |
| AC-V1-03 | TC-V1-03 | Auto | Budget 1,600,000 B and 30 KB per VQ-6 A. QA-V1-Q3 |
| AC-V1-04 | TC-V1-04, TC-V1-24 (a) | Auto | Save-Data emulated. Boundary (g) per QA-V1-Q4 |
| AC-V1-05 | TC-V1-05 | Auto (SSR parse) | |
| AC-V1-06 | TC-V1-06 | Auto | QA-V1-Q5 (switching back) |
| AC-V1-07 | TC-V1-07 | Auto (pixel sampling) | QA-V1-Q9 |
| AC-V1-08 | TC-V1-08 | Manual (designer evidence + QA observation) | Owner confirms at Gate C |
| AC-V1-09 | TC-V1-09 | Auto | D-44 per VQ-5 A |
| AC-V1-10 | TC-V1-10 | Auto | QA-V1-Q2 (key name) |
| AC-V1-11 | TC-V1-11 | Auto | Applies (VQ-4 A). QA-V1-Q6 |
| AC-V1-12 | TC-V1-12 | Auto (emulated) | |
| AC-V1-13 | TC-V1-13 | Auto (emulated visibility) | QA-V1-Q10 |
| AC-V1-14 | TC-V1-14, TC-V1-22 (TC-22) | Auto | Applies (VQ-9 A) |
| AC-V1-15 | TC-V1-15 | Auto | |
| AC-V1-16 | TC-V1-16 | Auto | |
| AC-V1-17 | TC-V1-17 | Auto (emulated) | Real-device check untested |
| AC-V1-18 | TC-V1-18 | Auto (throttled) | |
| AC-V1-19 | TC-V1-19 | Auto | Needs PV-02. QA-V1-Q7 |
| AC-V1-20 | TC-V1-20 | `npm.cmd test` + mutation proof + manual register review | QA-V1-Q8 |
| AC-V1-21 | TC-V1-21 | Auto (local measurement) | Needs the PV-02 base build |
| AC-V1-22 | TC-V1-22 | Auto (re-runs) + manual | Amends TC-11, 15, 21, 22, 24, 25, 26, 27, 30 |
| VQ-7 (owner) | TC-V1-23 | Auto frame scan + manual review | Every frame of every shipped file and poster |

**FR and NFR coverage:**

| Requirement | TC |
| --- | --- |
| FR-V1-01 | TC-V1-01 |
| FR-V1-02 | TC-V1-01, TC-V1-02 |
| FR-V1-03 | TC-V1-01, TC-V1-03 |
| FR-V1-04 | TC-V1-04, TC-V1-06, TC-V1-24 |
| FR-V1-05 | TC-V1-04 (f), TC-V1-05 |
| FR-V1-06 | TC-V1-09, TC-V1-10 |
| FR-V1-07 | TC-V1-10, TC-V1-11, TC-V1-12 |
| FR-V1-08 | TC-V1-13 |
| FR-V1-09 | TC-V1-01, TC-V1-07, TC-V1-08 |
| FR-V1-10 | TC-V1-15, TC-V1-17 |
| FR-V1-11 | TC-V1-20, TC-V1-23 |
| FR-V1-12 | TC-V1-19, TC-V1-23 |
| FR-V1-13 | TC-V1-09, TC-V1-20 |
| FR-V1-14 | TC-V1-20 |
| NFR-V1-01 | TC-V1-03, TC-V1-04 |
| NFR-V1-02 | TC-V1-07, TC-V1-09, TC-V1-16 |
| NFR-V1-03 | TC-V1-15, TC-V1-18, TC-V1-21 |
| NFR-V1-04 | TC-V1-06, TC-V1-13, TC-V1-25 |
| NFR-V1-05 | TC-V1-02, TC-V1-20, TC-V1-22 (TC-15) |
| NFR-V1-06 | TC-V1-10, TC-V1-19 |
| NFR-V1-07 | TC-V1-04, TC-V1-15, TC-V1-16, TC-V1-24 |

**Total: 25 TCs (TC-V1-01 to TC-V1-25). Status of all: Not run.**

### Amendment V1: QA questions (non-blocking unless stated)

- **QA-V1-Q1 (D-44, D-45 status).** Both are "Draft" in spec V1.8. QA reads the T-V1-01 approval of the recommended options as approving them, and uses them as exact oracles. The planner should mark them approved in spec V1.8 (doc tidy).
- **QA-V1-Q2 (AC-V1-10 item 5, VQ-4 key name).** The spec does not name the new key. QA will identify it at stage 6 as the single new key that appears after a pause (PV-06), and will read its name from the technical design (name only) once it exists. Please confirm the architect records the key name.
- **QA-V1-Q3 (AC-V1-03 item 3, budget under cache-disabled looping).** The test conditions require cache disabled. With the cache disabled, Chrome may re-fetch byte ranges when the loop restarts, so bytes "per page view" could exceed one file size even when the implementation is correct. QA measures the literal rule over at least two loops (TC-V1-03). Should the budget be read as "one file's worth of bytes over the first full loop", or literally over the whole page view? **Potentially blocking at stage 6** if re-fetches push the MP4 (1,582,885 B) over 1,600,000 B.
- **QA-V1-Q4 (VQ-3 threshold boundary and resizing).** QA reads "below 768 CSS px" as 767 px and narrower being poster-only (TC-V1-04 g). The spec defines the conditions "at load"; behaviour after a resize or rotation across 768 px is unspecified. QA records it as an observation (TC-V1-24 d).
- **QA-V1-Q5 (reverting conditions mid-session).** FR-V1-04 covers reduced motion turning on during playback, but not reduced motion turning off again, or forced colours / Save-Data changing mid-session. QA records these as observations only (TC-V1-06 step 4, TC-V1-24 c).
- **QA-V1-Q6 (AC-V1-11 follow-up).** When `living-background` is `"paused"` and the visitor presses Play on the S-6 control, does the next load start paused again (because `living-background` is still paused) or play (because the S-6 key is absent)? The spec does not say which wins. QA records the behaviour as an observation.
- **QA-V1-Q7 (AC-V1-19 item 2 baseline).** "Every hash matches the FEAT-006 baseline (AC-27 item 1)": QA reads this as the post-FEAT-006 `<main>` hashes for `/` and every default route (which AC-27 item 1 requires to equal the pre-FEAT-006 P-02 baseline). FEAT-006 stage 6 (T-09) is still open, so PV-02 must be captured from the final FEAT-006 tree before any V1 edit. If FEAT-006 fixes land after PV-02, the baselines are re-taken.
- **QA-V1-Q8 (register truthfulness, VR-8).** FR-V1-11 asks for "the owner's VQ-7 confirmation" in the register. The owner confirmed the watermark handling but not the Gemini account's commercial-use terms (T-V1-01). QA will treat any register text claiming the account terms were confirmed as a defect until the owner confirms them. Please confirm the intended wording.
- **QA-V1-Q9 (AC-V1-07 method).** The spec samples by seeking to 40 timestamps. Seeking shows the nearest decodable frame, which may not be the exact frame at that time; the brightest moment could fall between samples. QA follows the spec (40 samples) as pass/fail and adds an observation run over every frame from the TC-V1-23 frame set, if time allows. Any frame below threshold in that extra run is reported as a finding for the planner to classify.
- **QA-V1-Q10 (AC-V1-13 (c), hidden-tab emulation).** CDP has no single "hide this tab" command in headless Chrome; QA will use a second foreground target or a headed window minimise, and record the method. If neither changes `document.visibilityState`, (c) is **Blocked** in automation and tested manually in a headed browser.

**Untestable or limited in this phase (Amendment V1):**
- Real Save-Data and real power-saving autoplay blocking are emulated only (PV-07); real-device checks are untested unless a device is available.
- AC-V1-08 is a judgement criterion; QA can only mark it passed pending the owner's Gate C confirmation.
- AC-V1-21 is local measurement only; no field data.
- The owner's confirmation of the Gemini account's terms (VR-8) is a business item; QA can verify only that the register does not overstate it.

### Amendment V1: Gate B and build tasks (Solution Architect, 2026-11-26; proposed for Gate B)

**Source:** [plan.md](plan.md) "Amendment V1" (steps V0 to V14) and [technical-design.md](technical-design.md) LH-V1. Do not start T-V1-10 until T-V1-04 is checked and the plan.md V1 preconditions hold (including GV-7 sequencing). Commits: V1-A gating (T-V1-11), V1-B data and policy (T-V1-12), V1-C band media, loader and control (T-V1-13 to T-V1-15). V1-C can be reverted alone; V1-B only with or after V1-C; V1-A last.

- [x] **T-V1-04 · Owner (Gate B for V1). Approved 2026-11-27: architect part ("Gate B approved, all recommended") and designer part ("all recommended", after the V1 design summary).** Approve LH-V1, the plan.md V1 steps, the designer's V1 states and the ADR-007 addendum V1. Answer GV-1 to GV-8 (LH-V1-16) and the designer's V1 questions.
  - **Approved:** LH-V1, plan.md V1 steps, ADR-007 addendum V1, and GV-1 to GV-8 as recommended (GV-1 `dist/homepage-preview/`; GV-2 commit only the four web files, original outside git with SHA-256 recorded; GV-3 paused visitors get poster plus pressed control and no video bytes; GV-4 build locally with `termsConfirmed: false`, owner terms confirmation is a Gate C precondition for any public rollout; GV-5 SHA-256 pins; GV-6 accepted; GV-7 V1 build starts after base T-08 and T-09 report; GV-8 budget measured to the end of the first full loop).
  - **Designer part (approved 2026-11-27):** design.md "Amendment V1 design" and mockup-v1.html approved. DQ-V1-1 A (pause freezes on the current frame; the architect amends LH-V1-4 rule 6 and LH-V1-6 item 8 before the build), DQ-V1-2 A (overlay 0.84 / 0.76 as measured), DQ-V1-3 A (poster under the overlay below 768 px). T-V1-10 starts after the LH-V1 amendment and GV-7 (base T-08 and T-09 reported).
- [x] **T-V1-10 · Developer · step V0.** Files: `docs/qa/feat-006-v1-baseline/` (new JSON only). Covers: AC-V1-19 item 2 (baseline), AC-V1-21 (base hand-off to QA), AC-V1-22 (pre-change test run).
  - **Done 2026-11-29 (Developer).** Taken from the current tree after the base DEF-01/02/03 fixes, before any V1 edit. Precondition 5 held: all four web files matched the LH-V1-9 SHA-256 pins, and the source original matched GV-2.
    - Both modes built (exit 0; 17 routes flag off, 18 flag on) and `npm.cmd test` exit 0 in both.
    - Copies: `%TEMP%\saurik-f006v1-before-off`, `%TEMP%\saurik-f006v1-before-on`, and `package.json`/`package-lock.json` in `%TEMP%\saurik-f006v1-before-on-pkg` (the PV-02 base for TC-V1-21).
    - `docs/qa/feat-006-v1-baseline/baseline-flag-{off,on}.json` and `sizes-flag-{off,on}.json`.
    - Against `docs/qa/feat-006-baseline/after-flag-{off,on}.json`, every HTML file (20 off, 24 on) is byte-identical in `<main>` and as a whole file, and the bundles are unchanged (`index-CEWjqQuU.js` off, `index-DScHU1TH.js` on).
    - The only difference is `preview.css` (45,654 to 45,926 B), from the 2026-11-29 DEF-01/DEF-02 fixes.
    - Gzip −9: flag-on JS 152,668; `preview.css` 9,098; preview HTML 13,025.
- [ ] **T-V1-11 · Developer · steps V1 to V4 (commit V1-A).** Files: `src/config/homepagePreview.js`, `scripts/prerender.js`, `test/verify_homepage_preview.cjs`, `docs/homepage-lower/assests/web/*` (commit, per GV-2). Covers: FR-V1-12, FR-V1-14 (file checks), NFR-V1-01; AC-V1-03 item 3 (sizes, static), AC-V1-19 item 1; VQ-7 guard (SHA-256 pins, GV-5).
  - **V1 to V3 done 2026-11-29 (Developer). V4 not done.** The owner has not asked for commits. The four web files are in place, untracked, and unchanged (hashes pinned).
    - V1: `HOMEPAGE_PREVIEW_CLOSING_MEDIA` appended to `src/config/homepagePreview.js`.
    - V2: the copy loop is in the `prerender.js` flag-on block, after the font copy.
    - V3: `verifyClosingVideo` checks 1 and 2 in `test/verify_homepage_preview.cjs`.
    - Evidence: the flag-on `dist/homepage-preview/` holds exactly the four files, and the flag-off `dist/` has none. `npm.cmd test` exit 0 in both modes.
- [x] **T-V1-12 · Developer · steps V5 to V7 (commit V1-B).** Files: `src/data/homepageLowerContent.js`, `src/hooks/closingVideoPolicy.js`, `test/verify_homepage_preview.cjs`. Covers: FR-V1-04 (policy), FR-V1-07 (key), FR-V1-11, FR-V1-13; AC-V1-20; AC-V1-04 and AC-V1-11 (policy side); QA-V1-Q8 wording.
  - **Done 2026-11-29 (Developer).**
    - V5: `HOMEPAGE_LOWER_CLOSING_VIDEO` (D-44), plus the `aiGeneratedMedia()` helper and the `VID-01`/`VID-02` entries inside the register IIFE. `termsConfirmed: false` (GV-4). The provenance says the account terms are not yet confirmed (QA-V1-Q8).
    - V6: `src/hooks/closingVideoPolicy.js`, copied verbatim from LH-V1-5.
    - V7: register and oracle rescoping, plus new checks 5 and 7.
    - **Deviation:** the LH-V1-7 provenance phrase "light blur" became "lightly blurred". Tailwind's content scan read `blur` as a utility class and changed the flag-off CSS hash (see T-V1-16). The meaning is unchanged.
    - Evidence: importable by `node`. `npm.cmd test` exit 0 in both modes.
- [x] **T-V1-13 · Developer · steps V8 and V9.** Files: `src/hooks/useClosingVideo.js`, `src/components/ClosingBandVideo.jsx`. Covers: FR-V1-01 to FR-V1-10; AC-V1-01, AC-V1-02, AC-V1-04 to AC-V1-06, AC-V1-09 to AC-V1-18 (behaviour). DQ-V1-1 A: `started` is set once on the first `playing` and reset only when the video unmounts; no `pause` listener; `data-state="started"` (LH-V1-4 rule 6, LH-V1-6 item 8).
  - **Done 2026-11-29 (Developer).** `src/hooks/useClosingVideo.js` follows LH-V1-6 items 1 to 10:
    - Stages: idle, off, armed, ready, attached, failed.
    - Two IntersectionObservers. Off-screen and hidden-tab pauses run inside the callback.
    - `change` listeners for reduced motion and forced colours: `pause()`, then `flushSync` to `off`.
    - `play()` rejection: `blocked`, or `failed` after a Play press. `AbortError` from pause interruption is ignored.
    - Storage goes through `readKey`/`writeKey`/`removeKey` only.
    - `started` is set once by `onPlaying` and reset in the video ref callback on unmount, which also pauses, removes sources and calls `load()`. There is no pause listener.
    - `src/components/ClosingBandVideo.jsx`: `ClosingBackdrop`, and `ClosingVideoToggle` (native button, `aria-pressed`, `data-nudge-avoid`, Lucide Pause/Play `aria-hidden`, label from data).
    - Two small additions to the plan: Play also calls `play()` inside the click handler, so the gesture is kept for stricter autoplay policies; and the hook takes an `enabled` argument (see T-V1-14).
    - Evidence: the server HTML has no `<video>` or control. In the smoke run there were no console errors or exceptions.
- [x] **T-V1-14 · Developer · steps V10 and V11.** Files: `src/components/HomepageLower.jsx`, `src/components/HomepagePreview.css`. Covers: FR-V1-06, FR-V1-09; AC-V1-01 item 4, AC-V1-05, AC-V1-07 (with the designer's overlay, design.md V1-3 verbatim: 0.84/0.76 at ≥1024, flat 0.84 at ≤1023, DQ-V1-2 A), AC-V1-09 item 5, AC-V1-14 (VQ-9 A), AC-V1-18. Video visible on `[data-state="started"]` with no paused-state hide (DQ-V1-1 A); poster not hidden below 768 px (DQ-V1-3 A); `object-position: 100% 50%`.
  - **Done 2026-11-29 (Developer).**
    - V10: `LowerSection` gains `backdrop`/`after` props, rendered outside `.wrap`. `Closing` checks `VID-01`/`VID-02` at render time and calls `useClosingVideo(media)` unconditionally (Rules of Hooks). With either entry missing, the hook goes `off` and nothing renders. S-6 copy and link are unchanged.
    - V11: the delimited V1 block sits inside the FEAT-006 block, before its end marker. It contains:
      - the design.md V1-3 overlay verbatim: 0.84/0.76 at ≥1024, flat 0.84 at ≤1023;
      - `object-position: 100% 50%`;
      - the video visible on `[data-state="started"]`, with no paused-state hide;
      - no rule hiding the poster below 768 px;
      - the V1-8 control placement, fills, borders and focus ring, with `:active` after the hover block (DEF-02 order);
      - reduced-motion, forced-colours and print fallbacks.
    - No banned properties.
- [x] **T-V1-15 · Developer · step V12.** Files: `test/verify_homepage_preview.cjs`. Covers: FR-V1-14; AC-V1-05, AC-V1-20, AC-V1-22 (rescoped AC-25 item 6 assertions; VR-11). Includes the DQ-V1-1 A source and CSS checks (LH-V1-9 checks 6 and 8).
  - **Done 2026-11-29 (Developer).**
    - The item 15 raster rescoping: no `<img` in S-1 to S-5. S-6 has one poster, inside `[data-closing-media]`, with `alt=""`, lazy, async and 1280×400 dimensions, preceded by the WebP `<source>`. S-5 has no img, picture or video.
    - Item 9 bundle markers: `closing-band`, `Google Gemini`, `closing-video-toggle`, D-44.
    - The JSX-literal and oracle checks now also cover `ClosingBandVideo.jsx`.
    - New checks 3, 4, 6 and 8, including the DQ-V1-1 A items.
    - One test-side fix during the build: React serialises `srcSet` with its camel-case name. The poster `srcset` read is now case-insensitive; HTML attribute names are case-insensitive, so this is not a product defect. It took two attempts; the second only restored a backslash lost in shell escaping.
    - Evidence: `npm.cmd test` exit 0 in both modes.
- **Plan-change (Gate B, DQ-V1-1..3), 2026-11-27, Solution Architect.** After T-V1-04, the architect amended technical-design.md LH-V1-4 rule 6, LH-V1-6 items 4 and 8, LH-V1-8, LH-V1-9 checks 6 and 8, LH-V1-11 and LH-V1-12, and plan.md precondition 4 and steps V8, V9, V11 and V12. Change: after the first `playing`, a paused video (control, off-screen, hidden tab) stays visible on its current frame; the poster shows only before the first `playing`, after `failed`/`off`, or in the GV-3 `ready` state. DQ-V1-2 A and DQ-V1-3 A matched the existing assumptions; values are now named. T-V1-13 to T-V1-15 text above updated. No TC text was edited.
- [x] **T-V1-16 · Developer · step V13.** Files: none (temp copies; evidence here). Covers: AC-V1-19 items 1 to 4, AC-V1-21 item 4, NFR-V1-03 (gzip delta), and a smoke run of AC-V1-01, AC-V1-03, AC-V1-04 a and AC-V1-10 (not a substitute for QA).
  - **Done 2026-11-29 (Developer). Evidence:**
    1. Final runs: flag on, build exit 0 (18 routes) and `npm.cmd test` exit 0; flag off, build exit 0 (17 routes) and `npm.cmd test` exit 0. `dist/` is left in flag-off mode.
    2. Flag off: `diff -r dist %TEMP%\saurik-f006v1-before-off` is empty, so bundles, CSS and all HTML are byte-identical to V0. No `closing-band` file.
       - **Fixed during the build:** the first V1 flag-off build changed the Tailwind CSS (and so every route's `<link>` and the JS hash, `<main>` unchanged). Cause: Tailwind's content scan picked up `!visible` (a hook variable) and `blur` (register provenance) as new classes. Fix: renamed the variable and reworded the provenance.
    3. Hashes in `docs/qa/feat-006-v1-baseline/after-flag-{off,on}.json`.
       - Flag off: 0 of 20 files differ.
       - Flag on: `<main>` differs only in `homepage-preview/index.html` and `homepage-preview.html`. The other whole-file differences are the shared flag-on JS bundle name only (`index-DScHU1TH.js` to `index-CvxP7e_D.js`; checked line by line).
       - Flag-on Tailwind CSS is unchanged (`index-uVycFBY8.css`).
    4. Gzip −9 deltas, flag on (`sizes-after-flag-on.json`): JS 152,668 to 154,846 (+2,178); `preview.css` 9,098 to 9,764 (+666); preview HTML 13,025 to 13,165 (+140). Total +2,984 B, above the LH-V1-10 under-2 KB estimate (an estimate, not a limit). The FEAT-006 lower-page total is about 15.2 KB, within the ~20 KB target. Flag off: 0.
    5. Smoke run, headless Chrome 9740-range harness (`docs/qa/feat-006-stage6/lib.cjs`) on `vite preview` of the flag-on build, nudge suppressed, cache enabled. Results are in the session scratchpad (`smoke-results.json`, `failure-results.json`), not committed.
       - At 768, 1024 and 1440:
         - No video element or video request at the top. The poster is not yet loaded (lazy).
         - After scrolling to S-6: one file (WebM), muted with the attribute, `data-state="started"`, `currentTime` advancing.
         - Tab from the S-6 button focuses the control. Enter pauses it: `aria-pressed="true"`, the video stays visible on its frame, and `closing-band-video = "paused"` is stored.
         - Reload: the pressed control over the poster, no video element and 0 video requests (GV-3).
         - Space plays: key removed, one video file (WebM).
         - Scrolling to the top pauses it; back in view it resumes.
       - At 390 and 360: poster loaded (WebP), no video request, no control.
       - Reduced motion at load: no video, no control.
       - Reduced motion switched on while playing: video and control gone within 200 ms.
       - Failure paths at 1440: blocked video files go to `failed` (no video, no control); `play()` rejected shows the pressed control, and pressing it goes to `failed`; no `IntersectionObserver` gives poster only; a throwing `localStorage` getter still pauses and plays in-page.
       - 0 console errors or warnings and 0 exceptions in every run, so no hydration warning.
    6. Not run: the exact trigger position (TC-V1-03), Firefox/Safari, Save-Data, forced colours rendered, JS off, hidden tab, slow network, contrast, LCP/CLS, the watermark scan.
    7. Hand-off copies:
       - `%TEMP%\saurik-f006-v1-build` (path from the coordinator's brief) and `%TEMP%\saurik-f006v1-build` (path in plan.md V13), identical.
       - `%TEMP%\saurik-f006v1-after-{off,on}`.
- [x] **T-V1-17 · Developer · step V14.** Files: `architecture.md`, `change_log.md`, `testing.md`. Covers: documentation (verified facts only).
  - **Done 2026-11-29 (Developer).** Verified facts only:
    - `architecture.md`: the preview V1 paragraph (media copy step, new modules, register switch) and the `closing-band-video` key.
    - `change_log.md`: a new 2026-11-29 entry.
    - `testing.md`: a new "FEAT-006 Amendment V1" subsection, including the Tailwind content-scan note.
- Stage 5 (designer check), stage 6 (QA run of TC-V1-01 to TC-V1-25) and Gate C for V1 follow T-V1-16; the coordinator adds those tasks.
- [x] **T-V1-18 · UI/UX Designer (stage 5).** **Closed 2026-11-29 after the r2 recheck below: DEF-V1-01 and DEF-V1-02 pass, and nothing new was found.** Fidelity check of the built V1 band (`%TEMP%\saurik-f006-v1-build`) at 360/390/768/1024/1440 against design.md "Amendment V1 design" and mockup-v1.html: overlay, framing, still-image states, control placement and states, contrast over the moving video, watermark-free frames. Added by the coordinator 2026-11-29.
  - **Stage 5 run, 2026-11-29 (UI/UX Designer, separate agent). Result: pass on every V1-1 to V1-16 check except one design defect in a failure state (DEF-V1-01). Not ticked until DEF-V1-01 is fixed and rechecked.** One behaviour defect (DEF-V1-02) was also found and is routed to the developer, with QA to judge it.
    - **Method.** The build was served unmodified at `127.0.0.1:4211/homepage-preview` with `vite preview` and stopped afterwards. No CSS was injected except in the contrast runs (text made transparent, per V1-4). The browser was headless Edge over CDP at 1× density with a fresh profile, at 360×640, 390×844, 768×1024, 1024×768 and 1440×900. Geometry ran with Inter and again with `*.woff2` blocked (Segoe UI). All mouse and keyboard input was real CDP input. Evidence: `docs/qa/feat-006-v1-stage5/` (scripts `*.cjs`, results `*.json`, screenshots `*.png`).
    - **Overlay: pass.** Computed `background-image` equals V1-3: the 0.84 → 0.76 horizontal ramp (stops 0/62/74/100 %) at 1024 and 1440, the flat 0.84 layer at 360, 390 and 768, and both 0.22 glows (`geo-inter.json`).
    - **Framing: pass.** Poster and video are `object-fit: cover; object-position: 100% 50%` at every width. Band heights are unchanged from the base T-08 build at all five widths in both fonts (391.6 / 391.6 / 350.6 / 350.8 / 378.4 with Inter; 366.7 at 390 with the fallback font, the Gate B value). Horizontal overflow is 0.
    - **Still states: pass.**
      - Below 768: poster + overlay, with no video element and no control, under normal and reduced motion.
      - Loading (video requests held): poster shown, video `visibility: hidden`, control shown in its default state.
      - Failed (video requests failed): poster shown, control removed.
      - GV-3 ready (remembered pause): no video element, poster shown, control pressed. Pressing Play attaches and starts the video.
      - Autoplay refused (`play()` rejected): poster shown, control pressed, nothing stored.
      - `living-background` paused: starts in the ready state.
      - Paused by the visitor (DQ-V1-1 A): the video stays visible on its frame (`currentTime` unchanged after 1.5 s, `data-state="started"`) at 768, 1024 and 1440.
    - **Control: pass.**
      - Placement: 194.2 × 44 (Inter) and 184.1 × 44 (fallback) at the `.wrap` right content edge (744 / 992 / 1328). Top is 16 px at 768 and 24 px at 1024 and 1440. The gap to the label is 12 / 20 / 20 px. These equal the V1-8 table.
      - No overlap with the label, `h2`, body, button, either launcher or the nudge. The control is a child of the section, outside `.wrap`. It has `data-nudge-avoid`.
      - Font: `CSS.getPlatformFontsForNode` reports InterVariable-Text-SemiBold, 600 12px/12px, padding 0 15 0 12, gap 7, radius 999, border 1 px.
      - States, with a real held mouse button for the pressed states, at 768, 1024 and 1440:
        - default `#0c1f33` / `#c9d6e2`, `Pause` icon;
        - hover `#1d3a57` / `#fff`;
        - active `#24476b`;
        - focus-visible: 3 px `#9fd9cf` outline with offset 3, reached by Tab from the S-6 button;
        - pressed `#15403f` / `#9fd9cf`, `Play` icon, `aria-pressed="true"`, key `paused`;
        - pressed + hover `#1b514f` / `#c4ece5`;
        - pressed + active `#1f5755` / `#9fd9cf`.
      - The label and the accessible name stay "Pause background video". Transitions are 150 ms ease-out on background and border colour only.
    - **Contrast over every frame: pass** (V1-4 method; 40 samples × 3 widths × WebM and MP4, `contrast-*.json`). The built values are within ±0.08 of the mockup table.
      - Worst text: label 5.28:1 (768, WebM, 8.5 s).
      - Worst non-text: button focus ring 3.83:1 (1440, WebM, 5 s).
      - Control border: at least 4.44:1 default and 4.16:1 pressed. Control focus ring: at least 4.16:1.
      - Still states (`stills.json`): poster + overlay text at least 5.46:1; gradient + overlay at least 7.68:1.
      - Seam samples at 1440 agree with V1-5. Dark-area pixels are 17–21, 39–43, 59–65 for the poster and 17–23, 39–49, 59–71 for the video at 0 s and 7.5 s (the highest value is one sample over a strand), against 18 40 62 with no media. The corner samples under the glow were excluded.
      - AC-V1-08: at the brightest frame (`ac-v1-08-brightest-*.png`), the white button stays the most prominent shape. At 1440, the background differs from `mockup-v1-1440.png` by a mean of 1.8 levels. Text matches after a 1 px sub-pixel scroll offset.
    - **Reduced motion: pass.**
      - At load: poster + overlay, no video and no control, at all five widths with the breakpoints intact. The `.wrap` transform is `none`.
      - Switched on while playing: the video and the control are removed, and the poster shows.
    - **Forced colours: pass.** The media and the overlay are `display: none` and no control is rendered. The band is in system colours and the poster is not requested.
    - **Print: pass (computed only).** Under print media, `.closing-media` and the control are `display: none` at 390 and 1440. The PDFs were saved but not inspected visually, because no PDF renderer was available.
    - **VQ-7 watermark: pass.**
      - Method: every frame of both shipped files was decoded in the browser (478 frames each, 24 fps), and the per-pixel minimum over time was built. A static mark survives in the minimum; moving strands do not.
      - The same method on the owner's source clip (reference only, not shipped) shows the sparkle clearly at about x 1135–1185, y 575–620 of 1280×720.
      - Neither shipped file shows it, including at 3× brightness (`wm-shipped-temporal-min-x3-sheet.png`, `wm-compare-source-webm-mp4-4x.png`). The best normalised match with the sparkle template is 0.60–0.62, on strand texture.
      - Both posters' bottom-right corners are clean at 4× zoom.
      - The shipped crop is estimated at y 140–540 of the source, which excludes the mark. This is an estimate: the shipped loop is 19.92 s against a 10.03 s source, so frames do not map one to one.
      - The shipped media hashes equal `docs/homepage-lower/assests/web/`.
    - **Base sections: unchanged from the r2 recheck.** `base/r2/r2-inter.json` and `r2-fb.json` equal the r2 results in every value. The only difference is the server URL. In `base/measure-built*.json`, every section other than S-2 equals the T-08 measurements. S-2 differs only by the DEF-01 fix, as recorded at r2.
    - **DEF-V1-01 · Design defect (minor) · route: developer.** When the poster fails to load (poster and video blocked), Chromium draws its broken-image placeholder under the overlay. The result is a 1 px frame around the whole band at `rgb(49 71 91)` against about `rgb(20 45 69)`, plus the broken-image icon at the band's top-left. V1-7 specifies "Gate B band + overlay". Seen at 390 and 1440 (`gradient-topleft-*.png`). Text contrast still passes (at least 7.68:1). Suggested fix: hide the poster `img` once it errors. Also check `complete && naturalWidth === 0` on mount, in case the error fired before hydration. Retest: `gradient-corner.cjs` and `stills.cjs`. **Fixed 2026-11-29, retest pending** (developer, stage 4 defect round): the poster `img` gets `data-load="failed"` on `error`, and on mount when `complete && naturalWidth === 0` (`posterBroken()` in `closingVideoPolicy.js`). CSS `.closing-media__poster[data-load="failed"] { visibility: hidden; }` conceals it; a later `load` clears the flag. Known residual for the planner: with JavaScript off and the poster blocked, the icon and frame still show, because no script runs to conceal them.
    - **DEF-V1-02 · Behaviour defect (minor) · route: developer; QA to judge against TC-V1-15 / AC-V1-15.** If only the WebM request fails at network level, the video is unmounted (stage `failed`) instead of falling through to the MP4. LH-V1-6 item 6 says "every source exhausted". Trace (`debug-mp4-events.cjs`): `error` on the WebM `<source>`, then no MP4 `loadstart`. The likely cause is that the `<video>` `onError` handler receives the source's error event. The visible result is the designed failed state (poster, no control), so the design impact is low. When WebM is simply unsupported, the browser skips the source without an error, so that path is not affected. In this run, MP4 contrast was measured by removing the WebM `<source>` before load. **Fixed 2026-11-29, retest pending** (developer, stage 4 defect round): cause confirmed. React passes a `<source>` element's `error` to the parent video's `onError`. The video `onError` now fails only on the element's own error carrying a MEDIA_ERR (`isOwnMediaError()`). Each `<source>` has `onSourceError`, which fails the video only when no later playable `<source>` remains (`laterSourceRemains()`). Developer smoke check on `%TEMP%\saurik-f006-v1-build-r2` at 1440×900: with the WebM blocked, the MP4 is requested and plays and the control shows; with both videos blocked, the state is failed with no control and 0 exceptions.
    - **Not checked:** non-Chromium engines, real devices, screen-reader speech, 200 % zoom, visual PDF rendering, and live nudge timing (the nudge was present but not shown during the runs).
  - **Stage 5 recheck r2, 2026-11-29 (UI/UX Designer, separate agent). Result: pass. DEF-V1-01 is fixed, DEF-V1-02 is fixed with no visual impact, and the normal states are unchanged. T-V1-18 is ticked.**
    - **Method.** The fixed build `%TEMP%\saurik-f006-v1-build-r2` was served unmodified with `vite preview --strictPort` on `127.0.0.1:4212`. The port was free beforehand, and the server is now stopped. The browser setup and the five widths were the same as in r1. The media hashes are unchanged. The built CSS has `.closing-media__poster[data-load="failed"] { visibility: hidden; }`. Evidence: `docs/qa/feat-006-v1-stage5/r2/` (`failures.cjs` and `failures.json` are new; the other scripts are r1 copies).
    - **DEF-V1-01: pass at all five widths.** I checked two cases:
      - Poster blocked, with the video requests held (before any frame plays).
      - Poster and both videos blocked.

      In both cases the poster has `data-load="failed"` and computes to `visibility: hidden`. The band's top row, bottom row and left column read `rgb(21 45–49 70)`, the same as the rows 3 px inside, so there is no frame. The lightest pixel in the top-left 32×32 is the band colour, so there is no icon (r1: frame `49 71 91`, icon present). Screenshots: `all-blocked-*-topleft.png` and `compare-topleft-nojs-vs-js-1440-5x.png`.

      The re-run `stills.cjs` gives the gradient seam sample at top-left as `21 45 70` (r1: `50 74 99`). All still-state contrast values equal r1. `gradient-corner.cjs` was also re-run.

      With the poster blocked and the video playing (768 and above), the poster stays hidden, the video shows, and the control is present.
    - **DEF-V1-02: pass, no visual impact.** At 768, 1024 and 1440 I checked two failure cases:
      - **WebM-only blocked:** the MP4 plays (`currentSrc` is the `.mp4`, `data-state="started"`), and the control is present in its default state. The band looks like the normal playing state: edge and corner pixels are in the same range as the WebM run.
      - **Both videos blocked:** the poster is visible (`data-load` not set) and the control is removed. This is the designed failed state.
    - **Normal states unchanged.**
      - `geo.cjs` (Inter, five widths): identical to r1 apart from the server URL.
      - `states.cjs` at 1024: all 15 states are identical in colours, borders, outline, icon, `aria-pressed`, stored key and video visibility. The paused frame stays frozen.
      - WebM contrast (768, 1024, 1440): identical to r1 in every worst value.
      - Base: `measure.cjs` is identical to the r1 base run, and `r2.cjs` with Inter is identical to the base r2 recheck.
    - **QA harness overlap (about 20:10 to 20:13 during r1).** Going by file times, these r1 runs fell in or next to that window:
      - the base `r2.cjs` runs (20:09:40 to 20:12:09);
      - the WebM contrast run (about 20:12:10 to 20:13:42).

      The MP4 contrast, geometry, states, stills, modes and watermark runs started after 20:14. The WebM contrast run and the base `r2.cjs` Inter run were repeated in r2 on a fresh profile, with identical results. The r1 values therefore stand. The base `r2.cjs` fallback-font run was not repeated.
    - **Known residual, JavaScript off with the poster blocked (for the planner).**
      - What shows: the browser's broken-image frame and icon (frame `49 71 91`, icon up to `59 81 101` on about `21 46 70`), at all five widths (`nojs-poster-blocked-*.png`). Text contrast is unaffected.
      - With JavaScript off and the poster loading normally, the band is correct (`nojs-normal-*.png`).
      - **My view: accept it for the preview and record it.** It needs two rare conditions together. It is faint, under the 0.84 overlay, and it hides no content.
      - If it must go before a public rollout, the robust option is to render the poster as a CSS `background-image` on `.closing-media`: a failed CSS background never draws a placeholder. The architect would need to weigh this against the loss of native `loading="lazy"`. No action is requested now.
- [x] **T-V1-19 · QA Reviewer (stage 6).** Run TC-V1-01 to TC-V1-25 on the built V1 output, log DEF-V1-XX, give a release recommendation. Also retest base DEF-03 (test-check fix). Added by the coordinator 2026-11-29.
  - **Done 2026-11-29 (QA, separate agent).** Results are in "Stage 6 QA verification (built), T-V1-19" below.
    - 23 TCs passed. TC-V1-08 passed pending the owner's confirmation at Gate C.
    - TC-V1-16 failed on DEF-V1-01 (Minor; the designer's finding, confirmed by QA).
    - DEF-V1-02 (Minor; the designer's finding, reproduced by QA) fails no AC.
    - Base DEF-03 retest passed and closed.
    - Recommendation: **GO for the preview-only context**, with both Minor defects to be fixed in a short iteration. A public rollout still needs GV-4 and the other conditions listed below.
  - **Retest round 2026-11-29 (QA) on `%TEMP%\saurik-f006-v1-build-r2`:**
    - DEF-V1-01 and DEF-V1-02 are **closed**.
    - TC-V1-16 now **passes**, so all 25 TCs pass. TC-V1-08 still awaits the owner's confirmation.
    - No regression in the affected V1 cases.
    - The JS-off broken-image residual is classified for the planner (O-9). It is not a TC-V1-16 failure.
    - Final recommendation: **GO for the preview-only context.** See "Retest round (r2)" below.
- [ ] **T-V1-20 · Owner (Gate C for V1).** Decide release, iterate or experiment. GV-4 (Gemini account terms) is a precondition for any public rollout.
  - **2026-12-04 (owner, via FEAT-007 Gate A):** decision handed to FEAT-007 (`docs/homepage-promotion/`): the owner chose to **promote** the redesign to `/`. This item closes as "released via FEAT-007" only when FEAT-007 Gate C (T-14) approves; production deployment still needs separate authorization (FEAT-007 T-15).
  - **2026-12-04 (owner):** GV-4 confirmed: the owner confirmed the Gemini account commercial-use terms in chat. Remaining preconditions for the video going public: by-eye TC-V1-08, the four web media files tracked in the repo, and the O-9 decision. Under FEAT-007 the video launches withdrawn via the register switch until those are done.

### Stage 6 QA verification (built), T-V1-19 (2026-11-29)

**Role:** QA Reviewer (separate agent), stage 6. **Status: complete.** Every result is **local**: `vite preview` on 127.0.0.1, headless Chrome 158.0.8127.88 over CDP, fresh profile per launch. TC-V1-13 (c) used a headed Chrome window, minimised. Stubs are labelled **emulated**: Save-Data, `play()` rejection, storage throwing, blocked URLs, hidden tab. Nothing was run against a live or deployed site. Evidence is in `docs/qa/feat-006-v1-stage6/`, with each script next to its results. Builds, source and repo `dist/` were not modified.

**Builds under test**
- **V1 flag on:** `%TEMP%\saurik-f006-v1-build`, served on :4220. It is identical (`diff -r`) to `%TEMP%\saurik-f006v1-build` and `%TEMP%\saurik-f006v1-after-on`.
- **PV-02 base (flag on):** `%TEMP%\saurik-f006v1-before-on`, served on :4221.
- **V1 flag off:** `%TEMP%\saurik-f006v1-after-off`, served on :4222. It is identical to repo `dist/`.
- **Base flag off:** `%TEMP%\saurik-f006v1-before-off`, served on :4223.
- **QA rebuild.** QA rebuilt both flag states from the current source in a scratch copy of the repo (`node_modules` junctioned). The flag-off output is byte-identical to `saurik-f006v1-after-off`, and the flag-on output to `saurik-f006-v1-build`. The builds are deterministic and match the source.
- **Shipped media.** The SHA-256 and sizes of the four shipped files equal the V-F3 sizes and the test pins:
  - WebM: 1,541,767 B, `788a9335…2ec65`
  - MP4: 1,582,885 B, `f05b384a…8bb4`
  - WebP poster: 13,848 B, `efaac764…93bd`
  - JPEG poster: 24,257 B, `0c781d41…4fae`

**Harness incident (for the designer).** QA's first `v1-play.cjs` run connected to a CDP port where the designer's headless Edge was already listening on 127.0.0.1, so it drove the designer's tab for about 3 minutes (around 20:10 to 20:13 local time). That run was discarded (`v1-play-run-INVALID-port-collision.log`). The harness now refuses busy ports and checks that the browser it connects to is the one it launched (QA Lesson 007). Any designer contrast run in that window should be re-run.

**Gates (scratch copy)**
- `npm.cmd run build`: exit 0 in both states. 17 routes pre-rendered with the flag off; 18 with it on.
- `npm.cmd test`: exit 0 in both states. All 13 scripted suites plus `node --test` (`# fail 0`) pass, including "Homepage preview checks passed (flag off/on)".
- Zero-JS fetch of the 17 default routes plus `/404.html` on the flag-off build: every route returns 200 with one `h1` in `<main>`, a canonical link, and no `closing-band` string (`tc19-crawl.json`).

**Results per TC**

| TC | Result | Evidence / note |
| --- | --- | --- |
| TC-V1-01 | **Passed** | At 768, 1024 and 1440: no `video` and 0 video requests at the top of the page. After scrolling, there is exactly one `video` in S-6, with sources WebM then MP4 (`type` set). It is playing 426 / 420 / 848 ms after S-6 first enters the viewport (T0), and `currentTime` advances 0.51 s per 500 ms. It has `muted` (property and attribute), `loop` and `playsInline`, and no `controls`; the media wrapper has `aria-hidden="true"` and the video has `tabindex=-1`. `audioTracks` is unsupported in Chrome; `webkitAudioDecodedByteCount` is 0 after 3 s while video bytes decode. `elementFromPoint` hits the button and the `h2`, and the media layer has `pointer-events: none`. Tab forward to the end of the page and back with Shift+Tab never lands on the media. 0 console errors or exceptions (`v1-play-results.json`, `tc01-playing-*.png`). |
| TC-V1-02 | **Passed** (automated). NVDA **Untested** | Full S-6 AX subtree at 768 and 1440 while playing: region > text "Talk to us", heading (D-22), paragraph (D-23), link "Discuss your requirement", button "Pause background video". There is no video, image, figure or caption node. The page has no `<track>`, video `title`, figcaption or `aria-describedby`/`aria-labelledby` on the media, and the media layer has no text (`tc02-ax-tree.json`). No screen reader was available, so there was no NVDA pass. |
| TC-V1-03 | **Passed** | Cache disabled, 45 s with S-6 in view (more than two loops). At the top after load + 5 s: 0 video and 0 poster requests. After scrolling, one file, as a single `206` range request (`bytes=0-`) with no loop re-fetch: WebM **1,542,114 B** encoded (768 and 1440). With the MP4 path forced (the WebM `<source>` removed on insertion): MP4 **1,583,231 B**. Both are within 1,600,000 B under the literal "per page view" reading and the GV-8 reading, so QA-V1-Q3 is resolved with no blocker. Poster: one WebP, 14,116 B (≤ 30,720). Origins equal the base build: self, plus the pre-existing `fonts.googleapis.com` and `fonts.gstatic.com`. **Trigger position (8 px steps):** no request with the S-6 top 1031.7 px below the viewport bottom (768×1024), and a request after the next step at 1023.7 px. At 1440×900 the figures are 900.4 → 892.4 px. The request fires exactly at one viewport height (FR-V1-03) (`tc03-net.json`, `v1-poster-results.json`). |
| TC-V1-04 | **Passed** (see O-1 for (f)) | (a) 360×640, (b) 390×844@2, (c) Save-Data (emulated through `navigator.connection` plus the `Save-Data: on` header), (d) reduced motion, (g) 767×1024: 0 video requests, no `video`, no control in the DOM or the AX tree; the poster shows (WebP 14,116 B, loaded only after scrolling), all S-6 text is visible, and a click opens `/contact`. (e) Forced colours: 0 video, the media layer is `display: none`, the poster is not requested, the text is visible and the link works. (f) JS off: no `video` and no control in the DOM; the poster `img` is `loading="lazy"` and shows under the overlay (`tc04-f-end.png`); the `href` is `/contact`, which serves 200 with canonical `/contact`. The poster was requested at load, before scrolling, which misses the TC's lazy sub-expectation; see O-1. This is not a product defect (`v1-poster-results.json`, `tc04-*.png`). |
| TC-V1-05 | **Passed** | SSR of `/homepage-preview`, `/homepage-preview.html` and `/homepage-preview/`: 0 `<video>`, 0 `autoplay`, 0 occurrences of `closing-band-1280x400.webm` or `.mp4`, and 0 control markup. The poster is `<picture>` with a WebP `<source>` and `<img alt="" width="1280" height="400" loading="lazy" decoding="async">`. S-6 text and `href="/contact"` equal AC-11 and the PV-02 base (`tc05-ssr.json`, `tc05-base-vs-v1-text.log`). |
| TC-V1-06 | **Passed** | 1440, playing, then reduced motion emulated: the video and the control are removed within 140 ms (the first poll). The poster is visible, the control is not in the DOM or the AX tree, the S-6 rect changes by 0.00 / 0.00 px, and there are 0 layout-shift entries. Observation (QA-V1-Q5): after reduced motion is switched off again, the video does not return during the page view, which is deliberate per a code comment (`v1-auto-results.json`, `tc06-*.png`). |
| TC-V1-07 | **Passed** | 40 seeks (0 to 19.5 s) × 768/1024/1440, text and controls hidden, lightest pixel per box. WebM (Chrome's pick) worst values: label 5.63, `h2` 8.46, body **5.59**, button fill against its ring 6.14, S-6 focus ring **3.83** (1440 at 5 s), control outline 4.44, control focus ring 4.10. MP4 (forced): body 5.57, focus ring 3.88, control outline 4.49. Poster alone: lowest 4.33 (focus ring, 1024). Gradient alone: lowest 7.04. Fixed pairs: button text on fill 15.01, control text and icon on the control fill 16.67. **QA-V1-Q9 every-frame run** (469 seeks at 1/24 s, WebM, 1440 and 768): lowest body 5.55, label 5.49, S-6 focus ring 3.83, control focus ring 4.05. Nothing is below the thresholds. Brightest text frame: 11.5 s (768), 12 s (1024), 12 s (1440) (`tc07*-results.json`). |
| TC-V1-08 | **Passed (pending owner confirmation at Gate C)** | The designer's stage 5 record (T-V1-18, `docs/qa/feat-006-v1-stage5/ac-v1-08-brightest-*.png`) states that the white button stays the most prominent shape at the brightest frame. QA's screenshots at the TC-V1-07 brightest frames (`tc08-brightest-*.png`) agree: the bright strand cluster sits behind and right of the button, and the white fill and dark text still dominate. QA saw no seam between the media and the band. QA reviewed frames; no human watched a full loop. |
| TC-V1-09 | **Passed** | At 768, 1024 and 1440, one Tab from the S-6 button focuses the control (a native `button`): `:focus-visible`, `3px solid #9fd9cf`, offset 3. The ring is ≥ 4.05:1 against the lightest adjacent pixel over every frame (TC-V1-07). The box is 194.2 × 44 and the effective hit height is 44. AX: role button, name "Pause background video", `pressed=false`. With S-6 centred, the control does not intersect the label, `h2`, body, button, WhatsApp launcher or AI launcher (both revealed). Not present at 360 or 390 (TC-V1-04). Run B, nudge eligible: no intersection with the bubble. See O-5 (`v1-play-results.json`, `tc09-focus-*.png`, `tc14-nudge-results.json`). |
| TC-V1-10 | **Passed** | At 768, 1024 and 1440: Enter pauses within the first 50 ms poll; `aria-pressed="true"`, the name is unchanged, and the video stays visible on its frame (DQ-V1-1 A). After reload, the control is pressed, there is no `video` element and 0 video requests (GV-3). Space plays (`aria-pressed="false"`, advancing) and removes the key. After the second reload, it plays. Storage diff against fresh: after the pause, only `closing-band-video = "paused"` is new; after Play and the reloads, no new key. A mouse click toggles the same way (`v1-play-results.json`). |
| TC-V1-11 | **Passed** | At 768 and 1440 with `living-background = "paused"` before load: no video (GV-3 ready state) and 0 video requests; the control is `aria-pressed="true"`. Space plays. `living-background` stays `"paused"` (not modified). QA-V1-Q6 observation: after reload, playback starts paused again, because `living-background` still wins (`v1-auto-results.json`). |
| TC-V1-12 | **Passed** (emulated) | Two stubs: `Storage.prototype` get/set/remove throw `SecurityError`, and the `window.localStorage` getter throws. In each: playing → Enter pauses (pressed) → Enter plays → pause, then reload → plays (nothing remembered). 0 uncaught exceptions, 0 console errors, S-6 intact. |
| TC-V1-13 | **Passed** | 1440, playing. (a) Scrolled to the top: paused within 5 ms. (b) Back in view: advancing. (c) A second foreground target and a minimised headed window both give `visibilityState = hidden` and paused; once restored, it plays. In the visitor-paused run, it never resumes in (a) to (c). The "down into the footer" pass is not possible at 1440×900, because S-6 is still 210 px in view at the page end. Observation: with S-6 only 10 px in view, it plays (`v1-auto-results.json`). |
| TC-V1-14 | **Passed** | Nudge eligible ("near" scenario), at 768, 1024 and 1440: the bubble was visible in 14 / 52 / 56 samples with the control on screen, and in 4 / 43 / 46 with the S-6 button on screen. It intersects the button 0 times and the control 0 times. Both carry `data-nudge-avoid`. In the "far" scenario the bubble was never on screen together with the control (observation only) (`tc14-nudge-results.json`, `tc14-bubble-*.png`). |
| TC-V1-15 | **Passed** (r2 retest: Passed) | Both video URLs blocked: the poster shows at 0, 3 and 10 s; the `video` is removed (failed state); no control; 0 uncaught errors; CLS 0.0003 (pre-existing header shift). DEF-V1-02 (a WebM-only failure does not fall through to the MP4) does not break this AC; see the defects below. |
| TC-V1-16 | First run **Failed (DEF-V1-01)**. **r2 retest: Passed** | Poster and video blocked: no video, no control, and Tab and Enter on the S-6 button reach `/contact`. Gradient contrast: label 8.8, `h2` 13.9, body 9.4, button fill 11.4, focus ring 7.04; CLS 0.0003. **But** Chrome draws its broken-image icon at the band's top-left and a 1 px frame around the poster box, under the overlay (`tc16-gradient-1440.png`, `tc16-broken-image-corner-x8.png`). The TC expects "no broken-image icon". This is the designer's DEF-V1-01, confirmed independently. On r2 the poster has `data-load="failed"` and `visibility: hidden`, and the band corner matches the overlay (`r2/def01-retest.json`); see "Retest round (r2)". |
| TC-V1-17 | **Passed** (emulated) | `play()` rejected with `NotAllowedError`: poster shown, control `aria-pressed="true"`, one WebM request, 0 uncaught errors and no unhandled rejection. Pressing the control (Enter) calls the stubbed `play()` again, which goes to the failed state (poster, control removed) with 0 new exceptions. CLS 0.0003. A real Low Power Mode device is **Untested**. |
| TC-V1-18 | **Passed** | 1024, Slow 3G (2,000 ms, 50,000 B/s), cache off. Page load took 15.1 s. Playback started 1.16 s after S-6 came into view, because the download began one viewport earlier. The poster showed until then (`tc18-slow3g-*.png`). S-6 height 350.84 → 350.84 px; CLS 0.0011. |
| TC-V1-19 | **Passed** | `<main>` hashes: with the flag off, **0 of 20** differ from both the V1 PV-02 baseline and the FEAT-006 AC-27 baseline, and the whole files are identical too. With the flag on, only `homepage-preview.html` and `homepage-preview/index.html` differ; the other 21 differ only in the shared bundle name, which QA checked after normalising that name (`tc19-hash-diff.json`). The flag-off `dist/` has 0 files and 0 strings matching `closing-band`, `gemini` or `.webm`/`.mp4`. The flag-on `homepage-preview/` holds exactly the four web files; the 7,850,893 B source is in no `dist/`. `noindex,follow`, canonical `/` and sitemap exclusion are unchanged. With metrics consent given and the video playing, plus a pause and resume, at 1440 and 768: 0 `/api/metrics` requests and 0 `sendBeacon` calls (`tc19-metrics-play.json`). |
| TC-V1-20 | **Passed** | `npm.cmd test` covers FR-V1-11, FR-V1-13 and FR-V1-14. Mutation proof on a scratch copy, with each file restored and verified (`tc20-mutations.json`). **All 11 mutations make the suite fail**, in both flag states where applicable: blanking provenance, `permittedUse` or the VID-02 `section`; type B → C; removing "AI-generated"; removing "Google Gemini"; hardcoding the control name as JSX text or as an `aria-label`; adding `autoPlay`; removing `muted`; adding a `closing-band` file to the flag-off `dist/`. Register review (VID-01 video and VID-02 poster): type B; source exactly D-45; author "Owner, generated with Google Gemini"; licence "Owner-supplied AI-generated media; provenance recorded"; provenance "Generated 2026-11-26; visible watermark cropped out, as the owner directed at Gate A (VQ-7); account terms not yet confirmed by the owner (VR-8); SynthID retained; 1280x400 seamless loop, darkened, desaturated, lightly blurred, audio removed"; `termsConfirmed: false`; date 2026-11-26; permitted use "Decorative background, S-6, homepage preview"; section S-6. There is no claim that the account terms were confirmed, and no "network". The "light blur" → "lightly blurred" change keeps the V-F3 meaning. |
| TC-V1-21 | **Passed** (local) | TC-28 method unchanged (`tc21-load.cjs`): 390×844@2, mobile, cache off, 150 ms, 180,000 B/s, Edge, 5 interleaved runs. LCP base 1068/1040/1008/1128/1040 ms and V1 1064/1108/1064/1016/1072 ms: **median 1040 → 1064 (+24 ms)**. Hero text in every run. CLS 0.00076 in every run, and in 5 full-scroll runs. No new request types or origins. Route JS+CSS gzip −9 is +2,844 B. 1440 observation set (`tc21-1440-play.json`, 3 runs per build): scroll, play, then pause and resume with the control gives CLS 0.0003 on both builds. `package.json` dependencies and `package-lock.json` are identical to the PV-02 copy. |
| TC-V1-22 | **Passed** (under the V1.6 amended oracles) | The base stage 6 scripts were re-run unchanged against :4220 (`regress/`, `run-all.log`). Every difference from base is either explained by an amendment or pre-existing. See the regression table below. |
| TC-V1-23 | **Passed** | **Crop geometry:** for every 12th shipped frame (40 frames), the best match with its source frame is at row offset **140** (correlation ≥ 0.9908, 1:1 scale). So the shipped crop is rows 140 to 539 of the 1280×720 source. The sparkle, located by temporal median at x 1135 to 1185 and **y 576 to 624**, lies 37 px below the crop. **Manual review** found no sparkle or logo mark anywhere. It covered contact sheets of every 2nd frame, a 2× sheet of the bottom-right 160×60 of every 6th frame, and 4× enlargements of the brightest bottom-right corner, for both files and both posters (`v1-watermark/`). The as-rendered screenshots at all widths (TC-V1-01, TC-V1-04, TC-V1-07) are clean. **Automated NCC scan:** QA ran it on all 956 frames and both posters with plain and high-pass templates. The calibration was **not separable**: the score at the semi-transparent mark is 0.09 to 0.53, against up to 0.82 on strand texture elsewhere. The scan is recorded as inconclusive, not as evidence. The designer's independent temporal-minimum method also found no mark. Hashes equal the V-F3 sizes and the test pins. |
| TC-V1-24 | **Passed** ((a), (b)). (c) to (e) are observations | (a) No `IntersectionObserver`: 0 video requests, poster, no control, sections at opacity 1, CLS 0.0003, 0 exceptions. (b) InterVariable blocked: plays (WebM), CLS 0.0003, 0 exceptions. (c) Forced colours switched on while playing: the video and control are removed and the media is `display: none`. (d) 1440 → 390 while playing: **the video keeps playing at 390 with the control shown**, because the conditions are evaluated at load (O-3). 390 → 1440 after load: no video and 0 requests; the poster-only decision holds for the page view. (e) Print: media and control are `display: none`, and the `h2` is white on `#12283e`. The PDF is saved (`tc24-e-print-1440.pdf`) but was not reviewed by eye. |
| TC-V1-25 | **Passed** (automated). Human two-loop viewing **Untested** | Every frame of both files (478 each): mean relative luminance 0.011 to 0.154. General flashes per 1 s: 0 for the whole frame, and at most 1 in any 341×256 window (limit 3). The largest frame-to-frame luminance change in any window is 0.069 (a flash needs ≥ 0.1). Loop seam (last against first frame): mean absolute difference 1.45 / 1.69 levels, against a median of about 7 between consecutive frames, so there is no cut. The largest step is 11.3 levels. The video never plays under reduced motion and plays only while visible (TC-V1-04 (d), TC-V1-06, TC-V1-13). Motion reads as slow on the contact sheets. |

**TC-V1-22 regression table** (base = FEAT-006 stage 6 rounds 1 and 2; V1 = this re-run)

| Base TC | Base result | V1 result | Amendment / reason |
| --- | --- | --- | --- |
| TC-01 to TC-06, TC-12 to TC-16, TC-18, TC-19, TC-35 | Passed | Passed (`regress/s1-results.json`: 0 fails in these) | none |
| TC-07 to TC-10, TC-14 | Passed | Passed (`run-s3-links.log`, 60/60) | none |
| TC-11 | Passed | Passed (amended) | The script's "single S-6 action" list now also holds the pause **button** (href null). The only link is still bare `/contact` "Discuss your requirement", and D-23 is exact. |
| TC-17 | Passed | Passed | `npm.cmd test` plus the TC-V1-20 mutations. The base DEF-03 repro now fails (below). |
| TC-20 | Passed (with observation) | Passed (with the same observation) | The "48–56 / 80–96 px insets" line flags S-2's bottom inset (73 / 97 / 113 / 117 px) exactly as in base `s4-run.log`. Edges, font and canvas are unchanged; the footer gap is 96 px in both builds. |
| TC-21, TC-33 | Passed (r2) | Passed | 16 lower Tab stops at load in both fonts, minimum hit height 44 to 45, rings unchanged (`run-r2-tc21.log`, `run-tc21-hitarea.log`). TC-33: zoom, reflow, text spacing and forced colours pass. The pause control is covered by TC-V1-09 and TC-V1-07. |
| TC-22 | Passed (r2) | Passed (amended) | Run A and run B pass at 5 widths (`r2-tc22-*results.json`). The bubble against the pause control is covered by TC-V1-14. |
| TC-23 | Passed | Passed (`run-s5-motion.log`) | none |
| TC-24 | Passed, with observations | Passed, with the same observations | One rise per section, 200 ms, `translateY(16px)` only, no replay. The reload and hash-load observations are the same as base. New in this run: at 390, the S-6 rise is logged at scroll step 6600 (base: 6400). The S-6 section and `.wrap` geometry is identical in both builds (`tc22-s6-geometry.json`): the `.wrap` top is 7261 at 390, so it enters at scroll 6417 or later, and the 6600 step is consistent with the `.wrap` trigger. QA reads it as harness sampling under load, not a change. **The video adds no rise and does not alter it.** |
| TC-25 | Passed | Passed (amended) | S-1 to S-5: 0 `img` and 0 background-image. S-6 holds only the poster (`<picture>` WebP + `img alt=""`), which is what fails the unamended script line. Register: 8 entries (IL-01 to IL-06, VID-01, VID-02). |
| TC-26 | Passed | Passed (amended) | The only lower-section image request is the S-6 poster, which is excluded. The fonts origins are pre-existing. |
| TC-27 | Passed | Passed | The flag-off search now also covers `closing-band` (TC-V1-19). Metrics: 0 requests, 0 beacons. |
| TC-28 | Passed | Passed | See TC-V1-21. |
| TC-29 | Passed | Passed | FEAT-003 checks 67/68. The single fail (AC-17 at 768, "visually before cards") is identical in base `r2-tc29-f003-run.log`. |
| TC-30, TC-31 | Passed | Passed | Without `IntersectionObserver`: poster only, no video request (TC-V1-24 (a)). The TC-31 (a) hash-load line fails identically in base `s5-run-31.log` (pre-existing shell smooth scroll). Print passes. |
| TC-32 | Passed | Passed | cmap: 0 missing code points (60 distinct). |
| TC-34 | Passed | Passed (amended) | S-1 to S-5: SSR equals hydrated. S-6 differs only by the client-only control text "Pause background video" (FR-V1-05). No hydration warnings. |

**Base DEF-03 retest: Passed, closed.** In a scratch copy, the repro `{label} Read more here` on the S-1 label now makes `node test/verify_homepage_preview.cjs` fail with "HomepageLower.jsx must contain no JSX text literals", in both flag states. The source was restored and verified (`tc20-mutations.json`, id `DEF-03`).

**Defects**
- **DEF-V1-01 · Minor · route: developer (designer to recheck). Status: CLOSED 2026-11-29 (QA retest on r2 passed; JS-off residual moved to O-9).** This is the designer's stage 5 DEF-V1-01, reproduced independently by QA. **Fixed 2026-11-29, retest pending** (developer, stage 4 defect round): the poster `img` gets `data-load="failed"` on `error`, and on mount when `complete && naturalWidth === 0` (`posterBroken()` in `closingVideoPolicy.js`). CSS `.closing-media__poster[data-load="failed"] { visibility: hidden; }` conceals it; a later `load` clears the flag. Known residual for the planner: with JavaScript off and the poster blocked, the icon and frame still show, because no script runs to conceal them.
  - **Steps:** 1440×900; block `*closing-band-poster-1280x400*` and both video URLs; scroll S-6 into view.
  - **Expected:** the Gate B gradient band with the overlay, and no broken-image icon (TC-V1-16, V1-7).
  - **Actual:** Chrome's broken-image icon at the band's top-left, and a 1 px frame around the 1280×400 box, both under the overlay. Text and contrast still pass.
  - **Evidence:** `tc16-gradient-1440.png`, `tc16-broken-image-corner-x8.png`.
  - **Suggested fix:** hide the poster `img` once it errors, and also check `complete && naturalWidth === 0` after hydration.
  - **Limit:** with JavaScript off and the poster blocked, the icon cannot be hidden by script. The planner may accept that residual.
  - **Retest:** TC-V1-16 and the designer's `gradient-corner.cjs`.
- **DEF-V1-02 · Minor · route: developer. Status: CLOSED 2026-11-29 (QA retest on r2 passed: with the WebM blocked, the MP4 plays).** This is the designer's stage 5 DEF-V1-02, reproduced and judged by QA. **Fixed 2026-11-29, retest pending** (developer, stage 4 defect round): cause confirmed. React passes a `<source>` element's `error` to the parent video's `onError`. The video `onError` now fails only on the element's own error carrying a MEDIA_ERR (`isOwnMediaError()`). Each `<source>` has `onSourceError`, which fails the video only when no later playable `<source>` remains (`laterSourceRemains()`). Developer smoke check on `%TEMP%\saurik-f006-v1-build-r2` at 1440×900: with the WebM blocked, the MP4 is requested and plays and the control shows; with both videos blocked, the state is failed with no control and 0 exceptions.
  - **Steps:** 1440×900; block only `*closing-band-1280x400.webm*`; scroll S-6 into view.
  - **Actual:** Chrome falls through and **requests the MP4**, but the component has already moved to `failed`: the video is unmounted, the poster shows, and there is no control (`def-v1-02-retest.json`).
  - **Expected:** the MP4 plays, because not every source is exhausted (LH-V1-6 item 6, FR-V1-01).
  - **Judgement:** against AC-V1-15 and FR-V1-10 the outcome is still the safe failure state: 0 errors, no shift, poster. **No AC fails.** It is still a defect, because it departs from the technical design and wastes an MP4 request.
  - **Likely cause:** the video `onError` receives the WebM `<source>` error.
  - **Retest:** TC-V1-15 plus this WebM-only case; the MP4 should play.

**Observations (no AC fails)**
- **O-1 · planner (wording).** With JavaScript disabled, Chrome loads the poster eagerly, because the HTML standard applies lazy loading only when scripting is enabled. FR-V1-05's "lazy-loaded poster" and TC-V1-04 (f) item 5 cannot hold with JS off. The cost is 14 KB, within budget.
- **O-2 · architect / developer (optional).** On a reload from the page end, Chrome restores the scroll position with S-6 in view, so the video attaches and one file is requested. At some widths the shell then smooth-scrolls back to the top; this is pre-existing, and the base build shows it too (`obs-reload-scroll.json`). The visitor ends at the top with 1.5 MB fetched and the video paused off-screen. AC-V1-03 loads at the top, so it does not cover this case.
- **O-3 · planner.** If the viewport narrows below 768 px after load (rotation or resize), the video keeps playing, with the control. The conditions are defined "at load" (QA-V1-Q4).
- **O-4.** Switching reduced motion off again does not restore the video (by design). Switching forced colours on mid-play removes it.
- **O-5.** While S-6 scrolls in from the bottom, the control at the top of the band passes under the fixed launchers for 4 to 5 samples at 768 and 1024. This is normal fixed-overlay behaviour; there is no overlap at the AC-V1-09 centred position.
- **O-6 · developer note checked.** The note "the attach observer does not fire if the page loads with S-6 above the viewport" was **not reproduced**. At 1440×600, reloaded with S-6 fully above the viewport, there was no request before scrolling. After scrolling back up, the video attached and played (`dev-note-above-viewport.json`).
- **O-7.** Gzip growth: +2,984 B (developer) and +2,844 B (QA, route JS+CSS), against the LH-V1-10 estimate of under 2 KB. That figure is an estimate, not a limit, and the lower page stays within the ~20 KB target.
- **O-8 · process.** The four web media files are not yet committed (V4 waits for an owner commit instruction). No TC depends on this, because the build copies them from the working tree. A clean checkout cannot rebuild V1 until they are committed.

**Release recommendation for Gate C (T-V1-20), preview-only context: GO for the flag-gated `/homepage-preview`.** DEF-V1-01 and DEF-V1-02 are both Minor and affect failure paths only. They should be fixed in a short iteration, but neither blocks owner review of the preview.
- 23 TCs passed. TC-V1-08 passed pending the owner's judgement at Gate C. TC-V1-16 failed on DEF-V1-01 only.
- Untested: NVDA, Firefox and Safari, real devices (Save-Data, Low Power Mode), human viewing of two loops, and a visual read of the print PDF.
- **Not a GO for any public rollout until:**
  1. the owner confirms the Gemini account's commercial-use terms (GV-4 and VR-8; the register truthfully says they are unconfirmed);
  2. the web media files are committed (V4);
  3. DEF-V1-01 and DEF-V1-02 are fixed and retested;
  4. the owner confirms AC-V1-08 by eye.

QA's scratch servers (4220 to 4223) were stopped after the run, and the scratch repo's `node_modules` junction was removed.

#### Retest round (r2), 2026-11-29: DEF-V1-01 and DEF-V1-02

**Build under test:** `%TEMP%\saurik-f006-v1-build-r2`, served on :4230; the PV-02 base on :4231. Ports 4230 to 4239 only, and the CDP harness refuses busy ports (the designer was on 4212). Same harness, scripts and conditions as the first run. Evidence is in `docs/qa/feat-006-v1-stage6/r2/` (`run-retest.sh`, `run-*.log`, JSON results, screenshots). All results are local; the stubs are emulated.

**What changed (`diff -r` against `saurik-f006-v1-build`):**
- `preview.css` gains only the `.closing-media__poster[data-load="failed"] { visibility: hidden; }` rule.
- There is a new flag-on JS bundle.
- Every other HTML file differs only in the bundle name. `<main>` hashes are identical in all 24 flag-on HTML files (`r2/hash-r2-on.json`).
- Gzip −9 growth over the V1 build is **+368 B**: JS +294, CSS +73, HTML +1. This matches the developer's figure.

**Gates (fresh scratch copy of the current tree, `node_modules` junctioned):**
- `npm.cmd run build`: exit 0 with the flag off (17 routes) and on (18).
- `npm.cmd test`: exit 0 in both states (`# fail 0`, "Homepage preview checks passed").
- The flag-off output is **byte-identical** to repo `dist/` and to `saurik-f006v1-after-off`.
- The flag-on output is byte-identical to `saurik-f006-v1-build-r2`.

**Defect retests**
- **DEF-V1-01: Passed, closed** (`r2/def01-retest.json`, `r2/tc16-gradient-1440.png`, `r2/tc16-corner-x8.png`). With JS on, the poster and both videos blocked, at 390 and 1440:
  - the poster carries `data-load="failed"`, with computed `visibility: hidden`;
  - the 20×20 px band corner equals a reference patch further right (mean 45.3 / max 46 in both), so there is no glyph and no frame;
  - 0 exceptions.

  The detector is proven by a positive control. With JS off, the same corner reads max 80 against 46, which flags the glyph.
- **DEF-V1-02: Passed, closed** (`r2/def-v1-02-retest.json`). With only the WebM blocked, the WebM request fails, the MP4 is requested, and the video **plays from the MP4**, with the control shown and 0 exceptions. Control case: with the MP4 blocked, the WebM plays.
- **TC-V1-15: Passed.** Both videos blocked: poster at 0, 3 and 10 s, video removed, no control, 0 uncaught errors, CLS 0.0003.
- **TC-V1-16: Passed** (with JS on, which is the condition the TC and AC define). No video, no control, no broken-image icon or frame. Gradient contrast unchanged (label 8.8, `h2` 13.9, body 9.4, button fill 11.4, ring 7.04). Tab and Enter reach `/contact`. CLS 0.0003.
- **TC-V1-17 and TC-V1-18: Passed.** Results are the same as the first run (`r2/run-v1-fail.log`).

**JS-off residual (O-9), classified for the planner, not a TC-V1-16 failure.** With scripting off and the poster blocked, Chrome still draws the broken-image icon and frame under the overlay (`r2/def01-jsoff-1440.png`). Reasons it does not fail TC-V1-16:
- TC-V1-16 and AC-V1-16 are scoped to "video-eligible" conditions, and spec V1.7 defines video-eligible as including "JavaScript on".
- The JS-off criteria (AC-V1-04 (f), FR-V1-05) ask for "the lazy-loaded poster or the current gradient", text visible and the button working. All of these still hold.
- NFR-V1-07 requires S-6 to stay "readable, complete and operable, with no layout shift" with JavaScript off or a blocked poster, and it is.

No spec text requires the icon to be absent with JS off. **Route: planner.** Either accept it as a known residual, or ask the architect for a no-JS-safe poster, such as a CSS `background-image`, which draws nothing when it fails. Severity: Low (a double failure: no scripting and a blocked poster; dimmed under the overlay; text unaffected).

**Regression on the V1 cases the fix could touch** (r2 results equal the first run; `r2/run-*.log`):

| Area | TC | r2 result |
| --- | --- | --- |
| Playback start | TC-V1-01 | Passed at 768, 1024 and 1440: 0 video at the top; playing 426 / 424 / 871 ms after S-6 enters; muted, loop, playsinline, `aria-hidden`; hit test on the button and `h2`; 0 console errors. |
| AX tree | TC-V1-02 | Passed (no media nodes; the control is named "Pause background video"). |
| Pause control | TC-V1-09 | Passed: Tab order, 3 px `#9fd9cf` ring, 194.2×44, AX button `pressed=false`, no intersection when S-6 is centred. Run B: no overlap with the bubble; the transient overlap with the launchers during scroll-in at 768 and 1024 is unchanged (O-5). |
| Remembered pause | TC-V1-10, TC-V1-11, TC-V1-12 | Passed: Enter pauses (frame stays visible); after reload, pressed with no video (GV-3); Space plays and clears the key; only `closing-band-video` is stored. `living-background` honoured. Storage stubs give 0 errors. |
| Reduced motion | TC-V1-06, TC-V1-04 (d) | Passed: video and control removed in 152 ms, poster visible, rect delta 0, 0 shifts. At load: 0 video requests. |
| Auto-pause | TC-V1-13 | Passed (off-screen, second target, minimised window; visitor-paused never resumes). |
| Below 768 px and other poster-only states | TC-V1-04 | (a), (b), (c), (d), (e) and (g) Passed: 0 video requests, poster only, no control, `/contact` works. (f) JS off as before (O-1: eager poster). |
| Data budget | TC-V1-03 | Passed: one 206 request; WebM 1,542,114 B, and forced MP4 1,583,231 B over 45 s; poster 14,116 B; trigger at exactly one viewport height (1031.7 → 1023.7 px at 768, 900.4 → 892.4 px at 1440); no new origin. |
| Contrast | TC-V1-07 | Passed: values equal the first run (worst body 5.59, S-6 focus ring 3.83, control outline 4.44, control ring 4.10; poster ≥ 4.33; gradient ≥ 7.04). |
| Nudge | TC-V1-14 | Passed (bubble × button 0, × control 0, at 3 widths). |
| Resilience | TC-V1-24 (a), (b) | Passed. (c) to (e) observations unchanged. |

Not re-run, because the fix does not touch them: TC-V1-05 (`<main>` hashes are identical, so the SSR is unchanged), TC-V1-19 (flag off is byte-identical), TC-V1-20 (`npm.cmd test` passes), TC-V1-21 (the +368 B is negligible next to the LCP noise; not re-measured), TC-V1-22, TC-V1-23 and TC-V1-25 (media unchanged).

**Final status:** **25 of 25 TCs pass**, with TC-V1-08 pending the owner's confirmation at Gate C. DEF-V1-01, DEF-V1-02 and base DEF-03 are closed. Open observations: O-1 to O-9, none failing an AC.

**Final release recommendation (Gate C, T-V1-20): GO for the flag-gated `/homepage-preview` (preview-only).** Still untested: NVDA, Firefox and Safari, real devices, and human two-loop viewing. **Not a GO for any public rollout until:**
1. the owner confirms the Gemini account's commercial-use terms (GV-4, VR-8);
2. the four web media files are committed (V4);
3. the owner confirms AC-V1-08 by eye;
4. the planner decides on the O-9 JS-off residual.

QA's retest servers (4230, 4231) were stopped, and the scratch copy's `node_modules` junction was removed.

## Dependencies

- [x] **T-02 · Coordinator (2026-11-26).** FEAT-005 is closed (Gate C decided 2026-11-26: preview-only), so no FEAT-005 edits are planned. FEAT-003 A1 still has T-25 (DEF-09 recheck), T-26 (QA) and T-27 (Gate C) open; no A1 code edits are queued, and the DEF-09 fix is already in `HomepagePreview.css`. **Risk accepted to proceed:** if A1 stage 6 later needs a fix in a shared file, the FEAT-006 hash baselines are re-taken. The baselines themselves are recorded by the developer in T-11 (step 0) before any `src/` edit. Original task: Confirm no further FEAT-003 A1 (T-27) or FEAT-005 edits are planned in `src/pages/Home.jsx`, `src/components/HomepagePreview.jsx`, `HomepagePreview.css` or `src/data/homepagePreviewContent.js` before the FEAT-006 build starts. Record the pre-change baselines (SHA-256 of `<main>` on `/` and every default route; flag-on preview LCP under FEAT-005 TC-08 conditions) before editing `src/`.

## Stage 2: Technical solution (after Gate A)

- [x] **T-03 · Solution Architect (done 2026-11-26; proposed for Gate B).** Delivered [technical-design.md](technical-design.md) (LH-1 to LH-20), [plan.md](plan.md), ADR-007 (Proposed) in `docs/decisions.md`, build tasks T-11 to T-24 (below) and Gate B questions G-1 to G-8. Write `technical-design.md` and `plan.md`, and an ADR or ADR-005 addendum if needed. Cover how the preview gets its own lower sections without changing `/` (spec A-2, R-1), the data module layout including the Q9a location and Q9 software-geography exports (FR-12, FR-13), progressive-enhancement motion (FR-16), the image register and the automated checks (FR-19, FR-20). Add build tasks to this file.
- [x] **T-04 · UI/UX Designer (done 2026-11-26; proposed for Gate B).** Delivered [design.md](design.md), [mockup.html](mockup.html), mockup-390.png and mockup-1440.png, illustrations IL-01 to IL-06 and design questions for Gate B. Produce mockups and states for S-1 to S-6 (the story lineup) at 360, 390, 768, 1024 and 1440 in the opening's visual language. Cover the story labels, varied layouts, type B visuals with register entries, alt text and captions (D-43), S-2 link grouping, dark closing band contrast, hover and focus states, and the scroll-in rise with its reduced-motion state. Present Draft copy slots D-26 to D-43 in context.
- [x] **T-05 · Owner (Gate B). Approved 2026-11-26: "Gate B approved, all recommended".** Approve the design and plan. Confirm Draft copy slots D-26 to D-43, decide on the D-42 example amendment, and confirm the removal of HA-03 (spec R-11). Recorded decisions:
  - **Copy:** D-26 to D-40 and D-43 (the designer's alt text and captions, design.md section 8.2) confirmed exactly as presented in the mockup. D-42 accepted (earlier). HA-03 removal confirmed (spec R-11). The designer's unapplied copy suggestions (S-3 "You receive:" label, shorter D-38) stay **not applied**.
  - **Architect G-1 to G-8 (recommended options):** G-1 keep approved D-copy keyed to category ids; G-2 inline SVG for type B with the per-`<svg>` 30 KB / 60 KB total reading; G-3 rise starts at first pixel (`threshold: 0`); G-4 `data-nudge-avoid` on the S-6 action only; G-5 test and rule clean-up approved as listed; G-6 remove `SERVICE_IMAGES` and the WebP copy step; G-7 `COMPANY_LOCATION` and `SOFTWARE_DELIVERY` approved, guarded from other pages and `chatContext.js`; G-8 `/contact?topic=custom_apps`.
  - **Designer Q-1 to Q-8:** Q-1 keep S-1 division tags; Q-2 descriptive alts for IL-01 to IL-03; Q-3 IL-06 as three glyphs plus HTML labels accepted; Q-4 S-6 button only; Q-6 equal-height S-2 panels; Q-7 `custom_apps`. Q-5 and Q-8 had no stated recommendation, so the coordinator applied the default that stays inside the approved scope: **Q-5** keep the built 80 px gap before the footer (no shell change outside A-6); **Q-8** ship the designer-drawn drafts (no purchase).
  - ADR-007 moves to Accepted.

## Stage 3: Test cases (after Gate A, before the build)

- [x] **T-06 · QA Reviewer.** Add TC-XX for AC-01 to AC-29 to this file, derived from `spec.md` only. Mark the variant that depends on D-42 (AC-13, AC-15), and update the text oracles after Gate B confirms the Draft copy. **Done 2026-11-26:** TC-01 to TC-35 written from `spec.md` only (no design, plan or code read). There is no D-42 variant, because the owner accepted D-42 on 2026-11-26. The text oracles for Draft slots D-26 to D-40 and D-43 still need updating after Gate B (follow-up for QA). QA questions QA-Q1 to QA-Q16 are listed below.
  - **Oracles updated 2026-11-26 (QA, after Gate B T-05).** D-26 to D-40 are confirmed unchanged, so the spec.md copy table strings (status "Approved (Gate B)") are now final oracles, and every "Draft" caveat in the TCs is removed. D-43 oracles are taken from design.md section 8.2 only (no other part of the design, plan, technical design or code was read; only the image-register location was taken from technical-design.md). Gate B values applied: G-8/Q-7 software action `/contact?topic=custom_apps` (TC-06, TC-10); G-4/Q-4 nudge avoids the S-6 action only (TC-22); spec spacing values kept (TC-20); G-2 inline SVG, measured per serialized `<svg>` with 30 KB each and 60 KB total, and the images-blocked step does not apply to inline SVG (TC-25, TC-26); G-3 rise starts at threshold 0 (TC-24); G-7 `COMPANY_LOCATION` and `SOFTWARE_DELIVERY` (TC-14, TC-17); P-11 register in `src/data/homepageLowerContent.js`. QA-Q answers are recorded in the question list. All TCs remain **Not run**.

## Stages 4 to 6

- [x] **T-07 · Developer.** Build after Gate B and T-02, write automated tests, and record `npm.cmd test` and `npm.cmd run build` evidence (flag on and flag off).
  - **Done 2026-11-26.** Sub-tasks T-11 to T-24 are checked with evidence. `npm.cmd run build` and `npm.cmd test` exit 0 in both flag states (T-23).
- [x] **T-08 · UI/UX Designer.** Design check of the built preview at the five widths against the approved mockups. **Closed 2026-11-29 after the r2 recheck below: DEF-01 (QA) geometry and DEF-02 pass, nothing new found.**
  - **Stage 5 run 2026-11-27 (UI/UX Designer, separate agent). Result: fidelity passes with one Low defect (DEF-01, developer). Box stays open until DEF-01 is fixed and rechecked.** Base FEAT-006 only: Amendment V1 is not built and was not checked.
    - **Method.** Built flag-on preview served at `localhost:4190/homepage-preview` from `%TEMP%\saurik-f006-build` (not rebuilt or modified). Headless Edge 158 over CDP, 1× density, fresh profile per run, at 360×640, 390×844, 768×1024, 1024×768 and 1440×900. The same harness also ran on `mockup.html` for a side-by-side comparison. Scripts, JSON, logs and screenshots are in `docs/qa/feat-006-stage5/`.
    - **Typography (pass).** `CSS.getPlatformFontsForNode` reports Inter Variable for the lower `h2`s (SemiBold; S-5 Medium), body, chips, step numbers and the S-6 button. With `*.woff2` blocked it reports Segoe UI Semibold. Every computed size, weight, line height, tracking and colour in design.md sections 2–3 matches at 390 and 1440. Examples: `h2` 27→37 px / 595 / −0.038em; S-5 `h2` 36→60 / 480 / −0.046em; S-6 `h2` 28→44, white; label 13→14 / 600; S-1 tags 13 / 650 in `#224c88` / `#00655c`; S-6 body `#c9d6e2`. `h2` line counts equal the mockup at all five widths.
    - **Spacing, layout and colour (pass).** Section padding is 88 / 72 / 52 px. The left edges of the `h1` and all six lower `h2`s are 16 / 16 / 24 / 32 / 112, with Inter and with the fallback font. Horizontal overflow is 0 at all five widths in both font modes, under forced colours and in print.
      - S-1 frames: 384×240 (1440), 304×190 (1024), 208×130 (768), 96×96 (≤760).
      - S-2 panels: 592×958 at 1440; top borders `#2456a6` / `#087f72`; the two actions share a baseline at ≥1024; chips wrap to two rows at 360 and 390.
      - S-3: four columns at ≥1024, a vertical rail below that.
      - S-4: nodes stack at ≤760.
      - S-6: the button is right-aligned to the wrap edge at ≥1024, left-aligned at 768 and full width (328 px) at 360. The 80 px canvas strip before the footer matches Q-5.
      - Built section heights equal the mockup's to 0.1 px for S-2, S-3, S-4 and S-6 at every width. S-1 and S-5 differ only because of mockup defects (O-1).
    - **Illustrations (pass).** All 8 SVGs have no `text` element and no `id` (1.4–2.1 KB each). IL-01 to IL-05 use `role="img"` with the D-43 alt text, and the IL-06 glyphs are `aria-hidden`. Captions appear on IL-03 and IL-05 only. Nothing in them falls on the "never" list. A pixel diff against the mockup at 1440 found IL-02 with 0 differing pixels, IL-04/IL-05 with 0, and IL-06 with 18. IL-01 has 226 differing pixels, all anti-aliasing on the roof stroke that is no longer drawn twice; see `il-diff-IL-01-1440-built-vs-mockup.png`. Forced colours and print hide every figure and keep the text, the node labels and the arrows.
    - **States (pass except DEF-01).** These were tested with real mouse and Tab events at all five widths, in both motion modes.
      - Hover matches section 5: item underline in the accent at offset 4 px; chip `#edf3fd`; actions `#e0ebfc` / `#dcefe9`; About link underline; S-6 button `#e8f3f0`; arrows `translateX(3px)`.
      - Pressed: item text turns `#224c88`; actions get an accent border and `translateY(1px)`; About link `#1b3d6e`; S-6 button `translateY(1px)`.
      - Focus-visible: a 3 px solid ring at offset 4, `#224c88` on light sections and `#9fd9cf` on S-6.
      - Tab order is the 16 stops in design.md 4.2 (CCTV title, home chip, business chip, … About, S-6 button).
      - With reduced motion, the colours still change and nothing moves.
    - **Rise (pass).** One animation per section that enters after load, on `div.wrap[data-rise]`. Keyframes are `translateY(16px)` → `none` (transform only), 200 ms, `cubic-bezier(0.2, 0, 0, 1)`, with fill unset (`auto`). Opacity stays 1.
      - At load: every transform is `none`, and S-1 does not animate at 768, where it is already in view.
      - 1 s after the last scroll step: 0 lower animations remain live.
      - Scrolling up and down again: no replay.
      - CLS ≤ 0.0003.
      - With reduced motion: 0 animations at all widths.
    - **Contrast (pass).** Pixels sampled on S-6 with the text hidden, giving a conservative minimum per box: label ≥ 9.51, `h2` ≥ 13.99, body ≥ 8.87 (worst at 390, over the teal glow). Light-section pairs are as computed in design.md section 2.
    - **Floating controls and nudge (pass).** Each of the 16 links was centred in the viewport.
      - No overlap with either launcher. The minimum gap is 225.8 px, at 360 for the 52 px S-6 button; design.md section 7's "≥230" assumed a 44 px link.
      - At the page end, no link overlaps a launcher at any width.
      - Nudge (Q-4): with the S-6 button parked in the bubble zone for 7.5 s, the bubble stayed hidden at 360, 390 and 768. At 1024 and 1440 it appeared but did not intersect the right-aligned button. When the bubble was shown first and the page then scrolled, the bubble disappeared after 128–136 px at ≤768 and never covered the button at any width.
    - **Owner QA answers.** QA-Q10: every lower link is ≥44 px tall at all five widths in both fonts (16 links; item titles and chips 44, About 44, panel actions 48, S-6 52), so WCAG 2.5.8 (24 px) is also met. QA-Q7: all six lower `h2`s compute `text-align: start` and share the `h1` left edge listed above.
    - **Developer deviations, judged.**
      1. S-2 titles without a trailing full stop: **accepted.** They match the approved mockup, and link labels read better without one.
      2. Register `licence: 'Original, SAURIK IT'`: **accepted.** It is not visible, design.md 8.3 marked its value as proposed, and LH-8 plus the test contract govern.
      3. No hidden "Step 01:" prefix: **accepted.** design.md 4.3 allows either option, and the built numbers are visible, non-`aria-hidden` text before each `h3`.
      4. Simplified SVG paths: **accepted.** The pixel diff above shows no visible change.
    - **DEF-01 · Low · route: developer.** The pressed fill of the CCTV chips and the S-6 button shows the hover fill on hover-capable devices.
      - Measured at all five widths: chip pressed background `rgb(237, 243, 253)` against the specified `#e0ebfc`; S-6 button pressed `rgb(232, 243, 240)` against the specified `#dcefe9`.
      - Cause: in `HomepagePreview.css`, `.lower-chip:active` and `.lower-cta:active` come before the `@media (hover: hover)` block. The `:hover` rules there have equal specificity, so they win while the pointer is over the control.
      - Fix: move these two `:active` rules after the hover block, or raise their specificity. The panel actions are unaffected, because their pressed fill equals the hover fill and only the border changes.
      - Evidence: `states-motion.json`, `state-motion-{chip,cta}-pressed-{390,1440}.png`.
    - **Observations (no build action).**
      - **O-1 (designer, documentation).** The mockup has two cascade defects that the build correctly does not copy.
        1. At ≤760 it omits `.lsec--rule { padding-top: 0 }`, which adds 52 px above the S-1 and S-5 rules.
        2. A `.scene-text p` rule overrides the S-1 tags to 15 px muted grey at every width.

        The build follows the written spec, so design.md 4.7's S-1 and S-5 heights are mockup values. Built S-1 is 868 / 797 / 777 / 712 / 752 and S-5 is 558 / 493 at 360 / 390. The designer updates 4.7 after the Amendment V1 edit lands; design.md is not edited in this run.
      - **O-2 (owner awareness).** At 360×640 the nudge bubble (328×235, y 325–560) covers mid-viewport S-2 chips and actions for up to 20 s. This is the accepted Q-4 behaviour; only the S-6 button is avoided.
      - **O-3.** At 1024 the software visual sits 20 px below the infrastructure visual because the D-38 line wraps. This is identical in the mockup and accepted under Q-6.
      - **O-4.** The Lucide `Sparkles` glyph is the current icon-set drawing, which differs slightly from the mockup's inline copy. It is acceptable.
    - **Not checked:** real touch devices and `hover: none` pressed rendering, Firefox and Safari, screen readers, 200% zoom, and mobile platform fonts.
  - **ID note (2026-11-29).** The designer's stage 5 defect above is renamed **DEF-02** (Low, developer): the `:active` rules for `.lower-chip` and `.lower-cta` (`HomepagePreview.css` lines 362 and 417) come before the `@media (hover: hover)` block (lines 419–424). **DEF-01** now refers only to QA's stage 6 defect below.
  - **DEF-01 (QA) fix — designer decision, 2026-11-29. Approved for the developer.** All edits are in `src/components/HomepagePreview.css`, S-2 item rules (lines 351–357). Only the `lower-item` rules change.
    - **Changes (old → new):**
      - Line 351, `.lower-item`: `padding-block: 10px 14px` → `padding-block: 0 14px`.
      - Line 353, `.lower-item__icon`: `padding-top: 12px` → remove it, and add `align-self: first baseline; position: relative; top: 3px`.
      - New rule after line 353: `.homepage-preview-opening .lower-item__icon + div { align-self: first baseline; }`.
      - Line 355, `.lower-item h3 a`: `align-items: center` → `align-items: flex-end`, and add `padding-top: 8px`. `min-height: 44px` stays.
      - Line 356, `.lower-arrow`: add `margin-bottom: 2px`.
      - Line 357, `.lower-item__line`: `margin-top: -6px` → `margin-top: 6px`.
    - **Intent.** The 44 px link box now starts at the item's top edge, and the title sits at the bottom of the box. The description starts 6 px below the box, so nothing overlaps the hit area. The icon follows the first title line. This also covers the titles that wrap at 360 and 390.
    - **Measured on the built preview** (`%TEMP%\saurik-f006-build`, CSS injected, Edge headless, 5 widths, Inter and the fallback font):
      - Hit area: 38 → 44 px for all 10 links (elementFromPoint).
      - Ring-to-description clearance: −8.25 → +3.75 px with Inter, +5.25 px with the fallback font.
      - The ring top is 7 px above the item, crossing the hairline divider into the previous item's 14 px bottom padding. That stays ≥ 8.75 px clear of the previous description's glyphs.
      - Keyboard focus-visible screenshots at all five widths: the ring frames the title and does not touch the description.
    - **Visual delta against the mockup:**
      - Single-line title glyphs sit 1.6 px lower.
      - The title-to-description gap goes from 11.16 to 11.55 px.
      - The space from the description to the divider is unchanged (15.75 px).
      - The icon offset from the title centre goes from −2.1…−0.6 to −1.5…0 px.
      - The arrow offset from the text line goes from +0.41 to +0.8 px.
      - Wrapped titles: the first line sits 11–12 px below the divider (was 14–15). The icon now aligns to the first line (it was about 9 px low). The arrow follows the last line.
    - **Height delta:**
      - Each single-line item: +2 px (85.5 → 87.5; 108 → 110).
      - Each wrapped-title item: +7.6 px (three items at 360, one at 390).
      - Panels (infrastructure / software):

        | Width | Before (px) | After (px) | Change (px) |
        | --- | --- | --- | --- |
        | 360 | 860.9 / 1016.6 | 880.1 / 1034.2 | +19.2 / +17.6 |
        | 390 | 850.1 / 1008.8 | 863.7 / 1020.8 | +13.6 / +12.0 |
        | 768 | — | — | +8 / +12 |
        | 1024 | 1059.3 / 1059.3 | 1071.3 / 1071.3 | +12 / +12 |
        | 1440 | 958.3 / 958.3 | 970.3 / 970.3 | +12 / +12 |

      - S-2 section: +25.6 px at 390, +12 px at 1440.
    - **Not changed:** the focus ring (3 px, offset 4), type sizes, colours, the chips and the panel actions.
    - **Retest:** QA retests TC-21 and TC-33. The designer rechecks fidelity with DEF-02.
    - **Evidence:** `docs/qa/feat-006-def01-design/`: `probe3*.json`, `ring-*.png`, `probe3.cjs`. `margin-bottom: 2px` on the arrow was measured at 360 and 1440 only.
  - **Stage 5 recheck r2, 2026-11-29 (UI/UX Designer, separate agent). Result: pass. DEF-01 (QA) geometry and DEF-02 both pass on the built preview, and nothing new was found. T-08 is ticked.** QA retests TC-21 and TC-33 separately (T-09).
    - **Method.** Fresh flag-on build `%TEMP%\saurik-f006-build-r2` served unmodified at `127.0.0.1:4201/homepage-preview` (stopped afterwards). No CSS was injected. Headless Edge over CDP, 1× density, fresh profile, at 360×640, 390×844, 768×1024, 1024×768 and 1440×900. Each width ran twice: with Inter (`CSS.getPlatformFontsForNode`: Inter Variable) and with `*.woff2` blocked (Segoe UI). The built `homepage-preview/preview.css` has `.lower-chip:active` and `.lower-cta:active` after the `@media (hover: hover)` block.
    - **DEF-01 (QA) geometry: pass, matching the decision above at every width in both fonts.**
      - All 10 item links are 44 px tall (49.6 px for titles that wrap at 360 and 390). The box starts at the item's top edge, after the 1 px divider. `elementFromPoint` hits the link along its full height.
      - Ring-to-description clearance is +3.75 px with Inter and +5.25 px with the fallback font. The link-to-description gap is 6 px. The ring top stays about 12 px clear of the previous item's last description line (line box bottom minus 4 px). Focus-visible screenshots show the ring framing the title only, including the wrapped "Agentic AI & Workflow Automation" at 360.
      - Icon centre to first title line: 0 px with Inter, −0.5 px with the fallback font. Arrow centre to last title line: +0.8 px with Inter, +0.3 px with the fallback font.
      - Panel heights with Inter (infrastructure / software): 880.05 / 1034.23 at 360; 863.73 / 1020.83 at 390; 868.55 / 1015.73 at 768; 1071.33 / 1071.33 at 1024; 970.31 / 970.31 at 1440. These equal the decision table and probe3.json to 0.01 px. S-2 section: 2240.3 / 2210.58 / 2213.69 / 1421.05 / 1333.56.
    - **DEF-02: pass at all five widths in both fonts.** Measured with a real held mouse button while hovering (`:hover` and `:active` both true): chip `rgb(224, 235, 252)` (#e0ebfc) and S-6 button `rgb(220, 239, 233)` (#dcefe9) with `translateY(1px)`. Releasing outside the control kept the page on `/homepage-preview`.
    - **Regression: pass.**
      - Hover is unchanged from the first run: item underline in the accent with the arrow at `translateX(3px)`; chip `#edf3fd`; panel actions `#e0ebfc` / `#dcefe9`; S-6 button `#e8f3f0` with the arrow at `translateX(3px)`.
      - Pressed: item text `#224c88`; panel actions keep the hover fill, gain an accent border and move by `translateY(1px)`.
      - Focus-visible after Tab: a 3 px solid ring at offset 4, `#224c88` on light sections and `#9fd9cf` on S-6.
      - Forced colours (all five widths): figures hidden, 6 `h2`, 16 links, 0 overflow, item links 44 px, no title/description overlap. Pressed chip and S-6 button use system colours (black fill, yellow text and border). The focus ring is a system colour (`rgb(26, 235, 255)`).
      - Print (all five widths): figures hidden, 0 overflow, item links 44 px, 6 px link-to-description gap. A4 PDFs were saved at 390 and 1440.
    - **Observation (no action).** Under forced colours the S-2 item arrows keep the accent colour instead of the system link colour (`forced-s2-focus-390.png`). They are decorative and next to text in the system colour. This is not caused by the fix.
    - **Not checked:** real touch devices and `hover: none` pressed rendering, Firefox and Safari, screen readers, 200% zoom.
    - **Evidence:** `docs/qa/feat-006-stage5/r2/`: `r2.cjs`, `r2-inter.json` / `.log`, `r2-fb.json` / `.log`, `ring-<width>-{agentic-ai,computers}-{inter,fb}.png`, `state-{item,chip,action-hw,action-sw,cta}-{default,hover,pressed,focus}-{390,1440}.png`, `forced-print.cjs` / `.json` / `.log`, `forced-s2-focus-{390,1440}.png`, `print-{390,1440}.pdf`.
- [x] **T-09 · QA Reviewer.** Verify against the built preview, report a result per TC, log defects (DEF-XX), and give a release recommendation.
  - **Done 2026-11-29 (round 2).** DEF-01 and DEF-02 retested and closed; new DEF-03 (Low, test hardening, non-blocking). Recommendation for Gate C: **GO for the preview-only context**, with NVDA, Firefox/Safari and real-device checks untested. See "Stage 6 QA verification (built), T-09" below.
- [ ] **T-10 · Owner (Gate C).** Decide: release, iterate, or experiment. Any production rollout still needs FEAT-003 T-09 and separate authorization.
  - **2026-12-04 (owner, via FEAT-007 Gate A):** decision handed to FEAT-007 (`docs/homepage-promotion/`): the owner chose to **promote** the redesign to `/`. This item closes as "released via FEAT-007" only when FEAT-007 Gate C (T-14) approves; production deployment still needs separate authorization (FEAT-007 T-15).

## Stage 4 build tasks (Solution Architect, 2026-11-26; sub-tasks of T-07)

**Source:** [plan.md](plan.md) and [technical-design.md](technical-design.md). Do not start until T-02 and T-05 (Gate B) are checked. Commits: A data (T-12–T-14), B lower page (T-15–T-19), C illustrations (T-20, T-21), D motion (T-22). Commit A reverts only with or after B.

- [x] **T-11 · Developer · step 0.** Files: `docs/qa/feat-006-baseline/` (new JSON only). Covers: AC-27 (baseline), AC-28 (baseline hand-off), AC-29 (pre-change test run).
  - **Done 2026-11-26, before any `src/` edit.** No other build was running in the checkout (only unrelated MCP node processes).
  - Flag off: `npm.cmd run build` exit 0 (17 routes), copied to `%TEMP%\saurik-f006-before-off`; `npm.cmd test` exit 0. Flag on: build exit 0 (17 routes + `/homepage-preview`), copied to `%TEMP%\saurik-f006-before-on` with `package.json` and `package-lock.json`; `npm.cmd test` exit 0 ("Homepage preview checks passed (flag on)").
  - Hashes: `baseline-flag-off.json` (20 HTML files) and `baseline-flag-on.json` (24 HTML files), made with `docs/qa/feat-003-a1-baseline/hash-main.cjs`. Every `mainSha256` equals FEAT-005 `after-r2-flag-{off,on}.json` (0 differences in both modes). `/` `<main>` SHA-256: `64ebc6934e9da9591c6e9460403c5caa50fe0c76a71be63cffc4a4b621895321`.
  - Sizes (bytes / gzip −9 / Brotli −11) in `sizes-flag-{off,on}.json`. Bundles: flag off `index-DLOGRU3U.js` 533,315 / 139,806 / 115,204 and `index-BCzF2KUx.css`; flag on `index-Bp96oOqo.js` 551,316 / 145,176 / 119,748; `preview.css` 25,357 / 6,083 / 5,251; `homepage-preview/index.html` 56,382 / 11,259 / 8,952. Flag-on `homepage-preview-media/` holds the six HA-02/HA-03 WebP files.
  - **Hand-off to QA (AC-28 LCP baseline):** the pre-change flag-on build is `%TEMP%\saurik-f006-before-on`. LCP runs not done by the developer.
- [x] **T-12 · Developer · step 1.** Files: `src/data/companyData.js`. Covers: FR-12; AC-14 item 3, AC-17 items 3 and 4.
  - **Done 2026-11-26.** `COMPANY_LOCATION` and `SOFTWARE_DELIVERY` appended after `ON_SITE_SUPPORT` exactly as LH-5; no existing export changed. `node -e "import('./src/data/companyData.js')"` printed both. Flag-off `<main>` hashes unchanged (T-23).
- [x] **T-13 · Developer · step 2.** Files: `src/data/homepageLowerContent.js`. Covers: FR-03 to FR-13 (copy); AC-03 to AC-06, AC-10, AC-12 to AC-16, AC-18 (data side).
  - **Done 2026-11-26.** All Gate B copy (D-01 to D-24, D-26 to D-42, D-43 alt text and captions, IL-06 node labels from the mockup), with fact tokens interpolated. Software items come from `SOFTWARE_CAPABILITIES`, and the S-3 steps are `DELIVERY_PROCESS` by reference. Contact topics are constants. The module throws at import if a `/hardware` category id is missing. The image register holds IL-01 to IL-06 (step 9 content, written in the same pass). Each fact-reading export is built by a `/* @__PURE__ */` builder for tree-shaking. Importable by `node` (verified).
  - **Deviations (for QA and the designer):**
    - S-2 item titles have no trailing full stop ("CCTV and intercom installation", "AMC (annual maintenance contract)"), matching the approved mockup and the LH-5 derivation. TC-05 quotes them with a full stop; TC-18 allows either.
    - Register `licence` is `'Original, SAURIK IT'` (LH-8 and the LH-11 test contract), not design.md 8.3's proposed `'original work; no third-party assets'`. `author`, `date` and `permittedUse` follow design.md 8.3.
- [x] **T-14 · Developer · step 3.** Files: `test/verify_homepage_preview.cjs`. Covers: FR-20; AC-10, AC-15, AC-16, AC-17, AC-18.
  - **Done 2026-11-26 (after the owner-authorised third fix).** The FEAT-006 checks (LH-11 items 1 to 5, plus the extended O-3 guard) pass, and `npm.cmd test` exits 0 in both modes.
  - Banned terms use whole-word matching (owner's QA-Q1 answer).
  - The A1 per-sentence on-site rule is applied per container for the S-1 groups (title plus line), because D-34 and D-35 put "Tripura" in the `h3` and "on-site" in the line. This is the same reading as TC-16.
  - Bundle-containment guard (item 9) now also covers register strings, an alt text and the illustration class. It caught the defect recorded under T-23, which is now fixed.
- [x] **T-15 · Developer · step 4.** Files: `src/components/HomepageLower.jsx`. Covers: FR-01 to FR-11, FR-14, FR-15, FR-17; AC-01 to AC-14, AC-19, AC-21 item 6, AC-22 (G-4).
  - **Done 2026-11-26.** `HomepageLower` renders S-1 to S-6 per LH-4, from the data module only:
    - React Router `Link`, `aria-hidden` Lucide icons, no `tabIndex`, and no JSX text literals (tested);
    - D-39 `aria-label`s, and `data-nudge-avoid` on the S-6 action only (G-4);
    - one `data-rise=""` marker per section `.wrap`.

    S-3 step numbers are visible text in each `li`; no visually hidden "Step 01:" prefix was added, to avoid new copy. No console errors or hydration warnings appeared in the smoke run (T-23).
- [x] **T-16 · Developer · step 5.** Files: `src/components/HomepagePreview.jsx`, `src/config/homepagePreview.js`, `scripts/prerender.js`. Covers: FR-19 (HA-02 and HA-03 removed); AC-25 item 7, AC-27 item 2.
  - **Done 2026-11-26.** `<HomepageLower />` renders after `section.story`. Removed: `PreviewServiceImage` and its config imports; `HOMEPAGE_PREVIEW_MEDIA`, `SERVICE_IMAGE_WIDTHS` and `SERVICE_IMAGES`; the media `mkdirSync` and WebP copy loop in `prerender.js`. The flag-on build emits no `homepage-preview-media/` (`previewMediaDir: null` in sizes-after-flag-on.json).
- [x] **T-17 · Developer · step 6.** Files: `src/pages/Home.jsx`. Covers: FR-15, FR-18; AC-19, AC-27 item 1.
  - **Done 2026-11-26.** Moved the fragment end to after the enquiry section, and removed `orderedServicePaths` and the `PreviewServiceImage` line and import. Nothing else changed in the `/` branch. Checked straight after the edit: flag-off build, 0 `<main>` differences against `baseline-flag-off.json` (20 files).
- [x] **T-18 · Developer · step 7.** Files: `src/components/HomepagePreview.css`. Covers: NFR-01, NFR-02; AC-04 item 3, AC-20, AC-21.
  - **Done 2026-11-26.** A delimited FEAT-006 block between `/* end FEAT-005 living background */` and `/* DEF-08`, with values from design.md sections 2 to 5 and the mockup.
    - It contains no `figcaption`, `infinite`, `@keyframes`, filters, `will-change`, `content-visibility` or rise-marker rule (tested).
    - Hover and press transforms sit inside the block's own no-preference query.
    - Link minimum heights: item titles, chips and the About link 44 px; panel actions 48 px; S-6 button 52 px. These are tested in the CSS, and the smoke run measured a minimum of 44 px at all five widths (QA-Q10).
    - Forced-colours and print rules hide the illustrations and keep the text.
- [x] **T-19 · Developer · step 8.** Files: `test/verify_homepage_preview.cjs`. Covers: FR-20; AC-01 to AC-07, AC-11 to AC-15, AC-19, AC-23 item 4, AC-25 item 7, AC-27 items 2–3, AC-29.
  - **Done 2026-11-26.** Rescoped per LH-11 and G-5:
    - The HA-02/HA-03 and media assertions now require those assets to be absent in both flag states.
    - The `#service-paths` order check uses the first `/hardware#` link against the first `/software#` link, and the panel order.
    - The O-3 guard covers the new module and exports.
    - The A1 `opening` slice ends at `data-homepage-lower`.

    LH-11 items 8, 9, 10 to 14 and 16 are added. They pass in both modes, except the item 9 bundle-containment guard in flag-off mode (see T-23).
- [x] **T-20 · Developer · step 9.** Files: `src/components/HomepageLowerIllustrations.jsx`, `src/data/homepageLowerContent.js`, `src/components/HomepageLower.jsx`, `src/components/HomepagePreview.css`. Covers: FR-19, NFR-08; AC-13 item 5, AC-25, AC-26.
  - **Done 2026-11-26.** The designer-drawn artwork is transcribed from the mockup into inline SVG components: no text, ids, defs or hrefs; `viewBox`, `width` and `height` from the register; `role="img"` with `aria-label`, or `aria-hidden`, from the register. IL-06 is three glyphs under one register entry (Q-3). Two path simplifications render identically: IL-01 drops a duplicate roof path, and IL-02 drops a zero-radius arc. All 8 serialized SVGs are within the caps (test item 15 passes).
- [x] **T-21 · Developer · step 10.** Files: `test/verify_homepage_preview.cjs`. Covers: FR-20; AC-25 items 1–4 and 6, AC-26 item 3.
  - **Done 2026-11-26.** LH-11 items 6 and 15 are added and pass: register fields, type B licence, ids matching `ILLUSTRATIONS`, banned SVG content, 30 KB per SVG and 60 KB total, no `<img>`, captions on IL-03 and IL-05 only, and no visuals in S-5 or S-6.
- [x] **T-22 · Developer · step 11–13.** Files: `src/hooks/sectionRisePolicy.js`, `src/hooks/useSectionRise.js`, `src/components/HomepageLower.jsx`, `test/verify_homepage_preview.cjs`. Covers: FR-16, NFR-09; AC-23, AC-24.
  - **Done 2026-11-26.**
    - `sectionRisePolicy.js`: 16 px, 200 ms, `cubic-bezier(0.2, 0, 0, 1)`, caps 24 and 220, `canRise` and `riseKeyframes`.
    - `useSectionRise.js`: threshold 0, first-callback exclusion, `unobserve` before animating, live reduced-motion re-check, no `fill`, and disconnect and cancel on unmount.
    - LH-11 item 7 passes.
    - Developer smoke check on the built preview (headless Edge; not QA evidence): one 200 ms transform-only animation per section that enters after load; none replayed after scrolling back up and down again; 0 live lower animations 1 s later; computed `transform: none` at load and afterwards; 0 animations under reduced motion.
- [x] **T-23 · Developer · step 14.** Files: none (temp copies, evidence in task.md). Covers: NFR-03, NFR-06; AC-27, AC-28 items 4–5, AC-29 (automated part).
  - **Done 2026-11-26.**
  - **Containment defect, fixed.** The flag-off bundle had carried dead `homepageLowerContent.js` data because of top-level `Object.fromEntries(LIST.map(...))` lookups in `HomepageLower.jsx`. A pure annotation covers only the outer call, not its `.map(...)` argument.
    - Attempts 1 and 2 (pure builders in the data module, then pure-annotating the lookups) reduced the residue but did not clear it.
    - Attempt 3, authorised by the owner on 2026-11-26 and limited to `HomepageLower.jsx`, replaced the lookups with render-time `find` functions, leaving no calls at the module top level.
    - The flag-off bundle now contains none of "Original, SAURIK IT", "who-we-work-with", "IL-01", "FEAT-006", "Who it's for" or "lower-illustration".
  - **Builds and tests** (final, from the current source):
    - `npm.cmd run build` flag off: exit 0 (17 routes, no `homepage-preview` output). Flag on: exit 0 (17 routes plus `/homepage-preview`).
    - `npm.cmd test`: **exit 0 flag off** and **exit 0 flag on** ("Homepage preview checks passed", `# fail 0` in both modes).
  - **Hashes** (`docs/qa/feat-006-baseline/after-flag-{off,on}.json`, against `baseline-flag-{off,on}.json`):
    - Flag off: 0 `<main>` differences across 20 HTML files.
    - Flag on: only `homepage-preview/index.html` and `homepage-preview.html` differ (24 files).
    - Bundle names and whole-file hashes changed, as expected (LH-12).
  - **Sizes** (`sizes-after-flag-{off,on}.json`; bytes / gzip −9):
    - Flag-off JS `index-CEWjqQuU.js`: 533,286 bytes, against the 533,315-byte baseline (gzip −117), with no FEAT-006 code.
    - Flag-on JS `index-DScHU1TH.js`: 578,278 bytes (gzip +7,492).
    - `preview.css`: 45,654 bytes (gzip +2,925).
    - Preview HTML: 66,375 bytes (gzip +1,766).
    - Total added gzip is 12,183 bytes, inside the 20 KB target. No `homepage-preview-media/`, so the six WebP requests are gone. FEAT-006 made no `package.json` change.
  - **Developer smoke check** (headless Edge over CDP, scrollbars hidden, the refreshed flag-on build served on port 4190; not QA evidence):
    - Widths 360, 390 (DPR 2), 768, 1024 and 1440: overflow 0; lower `h2`, `h1` and logo left edges 16 / 16 / 24 / 32 / 112; `h2` font Inter Variable; smallest lower link 44 px (16 links).
    - Panel top accents `rgb(36, 86, 166)` and `rgb(8, 127, 114)`; canvas `rgb(247, 249, 248)`; CLS ≤ 0.0003; no console errors, warnings or hydration messages.
    - Rise: `transform` keyframes only (`translateY(16px)` to `none`), 200 ms, no `fill`. It plays once per section that enters after load (S-1 is in view at load at 768 and does not animate). No replay after scrolling back up and down again; 0 live lower animations 1 s later; computed `transform: none` at load and afterwards.
    - Reduced motion (390 and 1440): 0 animations.
    - Section heights are within a few px of design.md 4.7.
  - **Not run by the developer:** LCP (QA, AC-28), no-JS, font-blocked, keyboard, focus-ring and nudge-geometry checks, forced colours, print, and link destinations.
  - **Hand-off:** `dist/` is the flag-off build. `%TEMP%\saurik-f006-build` is the flag-on build of the same source, with `package.json` and `package-lock.json`. The pre-change flag-on build for the AC-28 baseline is `%TEMP%\saurik-f006-before-on`.
- [x] **T-24 · Developer · step 15.** Files: `architecture.md`, `change_log.md`, `testing.md`. Covers: Documentation.
  - **Done 2026-11-26.** Updated `architecture.md` (data layer and preview paragraph), `change_log.md` ("[Unreleased] - 2026-11-26": FEAT-006 added, removed and verified) and `testing.md` ("FEAT-006 preview lower sections"), with verified results only.

## Test cases (QA, written before build)

**Role:** QA Reviewer, stage 3, 2026-11-26. **Source:** `spec.md` revision 2 only (AC-01 to AC-29, FR-01 to FR-20, NFR-01 to NFR-09, section 5 and section 10), including the owner's 2026-11-26 update (D-42 accepted, HA-03 removal confirmed). QA did not read any design, plan, technical design or implementation file. **Post-Gate B update (2026-11-26):** oracles updated from the Gate B decisions in T-05 and the spec copy table; the only design input read is design.md section 8.2 (D-43 alt text and captions), and the only technical-design input is the image-register location. **Every TC has the status "Not run"** because the build has not started. At stage 6, QA records Passed, Failed, Blocked or Untested against each TC, with evidence, under a separate stage 6 heading.

**Text oracles (updated 2026-11-26 after Gate B).** All copy slots used by the TCs are final: D-01 to D-24, D-41 and D-42 (approved earlier), D-26 to D-40 (confirmed unchanged at Gate B, spec.md status "Approved (Gate B)") and D-43 (confirmed at Gate B as the design.md section 8.2 alt text and captions). Quoted strings below are exact oracles after whitespace normalisation. The designer's unapplied suggestions (S-3 "You receive:" label, shorter D-38) are **not** part of the oracle; if either appears in the build, it is a defect.

**S-4 example.** D-42 replaces D-18 (owner, 2026-11-26), so there is no variant. AC-15 item 5 therefore means that **"network" must not appear anywhere in the lower sections** (see QA-Q2).

### Shared preconditions

- **P-01 · Build under test.** Every TC runs on the **built** application: a `HOMEPAGE_PREVIEW=true` production build served by `npm.cmd run preview`, at `/homepage-preview`, unless the TC names the flag-off build or the source tree. Mockups, prototypes and reading the source never count as a pass. The evidence records:
  - the build time;
  - the port;
  - the `dist/` asset hashes;
  - the Chrome version.
- **P-02 · Pre-change baselines (T-02).** These are taken after the FEAT-003 A1 and FEAT-005 edits are final, and before any FEAT-006 edit to `src/`.
  1. Build flag-off, then run `node docs/qa/feat-003-a1-baseline/hash-main.cjs dist <label> > docs/qa/feat-006-baseline/baseline-flag-off.json`.
  2. Build flag-on from the same tree and capture `baseline-flag-on.json` the same way.
  3. Copy the flag-on `dist/` outside the repo, into the scratchpad. This is the **pre-change preview build** for TC-28 and TC-29. Copy `package.json` and `package-lock.json` alongside it.
  4. Record full SHA-256 values, the extraction rule (from the first `<main` to the last `</main>`, UTF-8) and sizes in **bytes** (QA Lesson 005).
  5. QA does not run builds while the developer owns `dist/`. Either use an agreed window, or the developer builds and QA hashes the output.
- **P-03 · Browser harness.** Chrome (latest stable) over CDP, with a fresh profile per run. At the start of every script, reset and log (QA Lesson 004):
  - blocked URLs (`Network.setBlockedURLs([])`);
  - network conditions;
  - emulated media (`prefers-reduced-motion`, `forced-colors`, `print`);
  - touch emulation;
  - CPU throttling.

  Send Enter with `text: '\r'`, and assert after every key event that the page changed (navigation or focus).
- **P-04 · Fresh state.** Clear `localStorage`, `sessionStorage` and the cache before load. Unless the TC says otherwise, set the FEAT-005 nudge state so that the bubble cannot appear (read the key from the FEAT-005 design), so that it does not interfere with lower-section geometry. TC-22 and TC-29 also run with the bubble eligible.
- **P-05 · Widths.** 360×640, 390×844, 768×1024, 1024×768 and 1440×900 (DPR 1, except 390×844 at DPR 2). "Each width" means all five. "Intersects" means the rectangles overlap by more than 1 px.
- **P-06 · Lower sections.** Defined as in spec section 9: every node inside `<main>` that follows the "Why businesses choose SAURIK IT" section in DOM order. The harness locates that section by its `h2` text and takes its following siblings (and their descendants) inside `<main>`. S-1 to S-6 are the six lower sections in DOM order. Their identity is confirmed by the `h2` text (TC-01), not by class names.
- **P-07 · Text extraction.** "Text" means the union of:
  - visible text (`innerText`);
  - `alt`, `title`, `aria-label` and `aria-labelledby` targets;
  - `<figcaption>`;
  - `<title>`/`<desc>` inside inline SVG;
  - `<text>` in SVG.

  This is collected from both the **pre-rendered HTML** (`curl`, parsed without running scripts) and the **hydrated DOM**. Both must satisfy each scan, and any difference between them is itself recorded as a finding.
- **P-08 · Term matching (QA-Q1).** Matching is case-insensitive. Each banned or required term is matched twice:
  - **Whole-word pass.** `\b<term>\b`, with hyphen and space variants: "on-site", "onsite" and "on site"; "24/7" and "24x7"; "north-east", "northeast" and "north east". This is the pass/fail result.
  - **Substring pass.** Each hit is listed for manual triage. For example, "tea" inside "team" is recorded as an observation, not a failure.
  - **Prefix terms.** "guarantee", "accura", "certif", "authori", "testimonial" and "network" are matched as word-starts, so that "guaranteed" and "networks" are caught.
- **P-09 · Topic list.** At stage 6, QA reads the accepted `topic` values from `src/pages/Contact.jsx`, as AC-10 allows. QA does not derive any other expectation from the source.
- **P-10 · No external messages.** No enquiry is ever sent.
  - `mailto:` navigations are captured with CDP `Page.frameRequestedNavigation` or a `window.open`/anchor-click hook, and then cancelled.
  - `wa.me` requests are failed with `Fetch.failRequest`.
  - The prepared URL is recorded as evidence.
- **P-11 · Image register.** Location (from the Gate B technical design, location only): `src/data/homepageLowerContent.js` (plan step 2, T-13). The expected fields come from spec section 5.2 and AC-25. The expected alt text and captions come from D-43 (design.md section 8.2; see TC-25).
- **P-12 · Evidence location.** `docs/qa/feat-006-stage6/` holds the scripts, JSON, screenshots and traces. Results are recorded in this file. Every result is labelled **local** (vite preview on localhost). No API is involved in FEAT-006, so nothing is mocked unless stated. **Live** results are out of scope: deploying is outside QA's authority.

### US-01 Read the lower page as one story

**TC-01 → AC-01, FR-01 · Six sections in story order, one `h2` each.** Automated (CDP), at each width.
- **Pre:** P-01, P-03, P-04, P-06.
- **Steps:**
  1. Load the page and wait for hydration. Collect the lower sections.
  2. For each section, count its `h2` elements and read their text.
  3. List every `h1` to `h6` in `<main>` in DOM order.
  4. Check what follows the last lower section: the next landmark after `<main>`, and whether any element sits between `<main>` and the footer.
  5. Repeat step 1 to step 3 on the pre-rendered HTML (`curl`).
- **Expected:**
  - Exactly six lower sections, each with exactly one `h2`.
  - The `h2` texts in order: "Who we work with." (D-32), "Find the service you need.", "From requirement to agreed handover.", "One requirement can involve both infrastructure and software.", "Technology, Deliberately." and "Tell us what you need to install, build or service.".
  - Titled items inside sections use `h3`.
  - The footer is the next landmark after S-6, and no other content follows S-6 in `<main>`.
  - The pre-rendered HTML gives the same result.
- **Evidence:** a heading outline JSON per width and for the SSR HTML.

**TC-02 → AC-02, FR-02 · Story labels are visible, ordered and not headings. Layouts vary.** Automated, plus a manual visual review at each width.
- **Pre:** TC-01 passes.
- **Steps:**
  1. In each section, find the label text: D-26 "Who it's for", D-27 "What we do", D-28 "How it goes", D-29 "What you end up with", D-30 "Who we are" and D-31 "Talk to us" (all approved at Gate B; exact text).
  2. Compare the label's DOM position with its section's `h2` (`compareDocumentPosition`).
  3. Read its tag, `role` and `aria-level`, and check whether it is visible: a non-zero box, `visibility` and `opacity` not hiding it, and colour contrast ≥ 4.5:1.
  4. Take a screenshot of each section and note the layout pattern of each (for example scene groups, two panels, ordered timeline, diagram, editorial text, dark band).
  5. Check the apostrophe in "it's" renders in Inter (see TC-32).
- **Expected:**
  - All six labels are visible and in order. Each precedes its `h2`.
  - No label is an `h1`–`h6` or has `role="heading"`.
  - No two adjacent sections share the same card-grid layout, and the six do not all use one card grid (FR-02).
  - The layouts match the Gate B mockups. The design check (T-08) owns fidelity. QA records only the pattern.
- **Evidence:** the label table (text, tag, order and contrast) and screenshots at 390 and 1440.

**TC-03 → AC-03, FR-03 · S-1 "Who we work with".** Automated (SSR and hydrated text), at 390 and 1440.
- **Steps:**
  1. In S-1, list the `h3` elements and the line that follows each one.
  2. Run the AC-03 checks on each group's text.
  3. Count `a` elements, `[role=link]` and `[onclick]` in S-1.
  4. Search S-1's text (P-07) for any digit `[0-9]` (also in alt text and SVG text).
  5. Run the banned list with P-08: "clients", "customers include", "worked with", "trusted", "rubber", "bamboo", "tea", "pharma", "healthcare", "FMCG". Also run the AC-15 list (TC-15).
- **Expected:**
  - **Intro (D-33).** "Whether you are protecting a home, running a shop or office, or building software for a growing business, here is where SAURIK IT fits."
  - **Groups.** Exactly three `h3` groups in this order (approved at Gate B; exact text):
    - "Homes in Tripura." + "CCTV and intercom for your home, installed on-site. You do not need a company name to enquire." (D-34)
    - "Shops, offices and businesses in Tripura." + "CCTV and intercom installation, computer sales and service, server installation and service, and AMC, on-site." (D-35)
    - "Businesses across India and worldwide." + "Software and AI, from data analytics and workflow automation to web and mobile apps, delivered remotely." (D-36)
  - **S-1 visuals (D-43).** The IL-01, IL-02 and IL-03 accessible names and the IL-03 caption match TC-25, and are included in the digit and banned-term scans.
  - **Group text.**
    - Groups 1 and 2 contain "Tripura".
    - Group 3 contains "India", "worldwide" and "remotely".
    - Group 3 contains neither "Tripura" nor any on-site variant.
  - **Rest of S-1.**
    - 0 links and 0 digits.
    - No banned-term hit in the whole-word pass.
    - No industry or sector names.
- **Evidence:** the S-1 text dump and the check table.

### US-02 Find a specific service

**TC-04 → AC-04, FR-04 · `#service-paths`: ids, panel order, accents and coverage lines.** Automated, at each width.
- **Steps:**
  1. Read `#service-paths` and `#service-paths-heading` and their text.
  2. Find the two panels and read the order of their visible label text.
  3. Read the computed colours of each panel's accent elements: any of the label text, a rule or border, or an icon. Record which element carries the accent.
  4. Read each panel's coverage line.
  5. Turn on forced-colours emulation and repeat step 2.
- **Expected:**
  - `#service-paths` contains `#service-paths-heading` with the text "Find the service you need.".
  - "IT Infrastructure" comes first and "Software & AI" second. Both labels are visible text.
  - The accents compute to `rgb(36, 86, 166)` (#2456A6) and `rgb(8, 127, 114)` (#087F72).
  - The coverage lines are "Installed and serviced on-site in Tripura." (D-37) and "Delivered remotely for businesses across India and worldwide." (D-38), both approved at Gate B (exact text; the designer's shorter D-38 was not applied).
  - In forced colours, the division is still identified by text.
- **Evidence:** a JSON of ids, text and colours, and a screenshot.

**TC-05 → AC-05, FR-05 · Infrastructure panel items and links.** Automated, plus a manual check.
- **Steps:**
  1. List the items in the infrastructure panel: titles, lines and every `a[href]` with its visible text and accessible name.
  2. Normalise each `href` to its path, query and hash. Record the raw attribute too.
  3. Read the panel action.
- **Expected:**
  - **Exactly four items, in this order:**
    - "CCTV and intercom installation." + "For homes and businesses."
    - "Computer sales and service." + "Requirements, upgrades, diagnostics and setup."
    - "Server installation and service." + "On-premise installation, configuration and servicing."
    - "AMC (annual maintenance contract)." + "Maintenance for your equipment, with terms agreed in your quotation."
  - **Item links:**
    - The CCTV title links to `/hardware#cctv`.
    - "For my home" links to `/contact?topic=cctv_residential`.
    - "For my business" links to `/contact?topic=cctv_commercial`.
    - The computers item links to `/hardware#computers`.
    - The servers item links to `/hardware#servers`.
    - The AMC item links to `/contact?topic=hardware_quote`.
  - "Request a hardware quote" links to `/contact?topic=hardware_quote`.
  - No other links. No raw `href` contains a trailing `/` before `#` or `?`.
- **Evidence:** the item and link table.

**TC-06 → AC-06, FR-06, NFR-05 · Software panel matches `SOFTWARE_CAPABILITIES`.** Automated. The rendered page is compared with the data export, which is imported in Node at stage 6. This is the comparison the AC defines, not a design-derived expectation.
- **Steps:**
  1. List the software panel's items: title, subtitle and link.
  2. Import `SOFTWARE_CAPABILITIES` (ESM import in a scratch script) and compare by index.
  3. Read the agentic AI item's text.
  4. Read the panel action.
  5. Search the panel text for "Tripura" and on-site variants.
- **Expected:**
  - Six items, with the title and subtitle equal to `SOFTWARE_CAPABILITIES[i].title` and `.subtitle` (after whitespace normalisation), in data order.
  - Each item links to `/software#<id>`, with the id equal to the data `id`.
  - The agentic AI item contains "scoped permissions" and "human review".
  - "Discuss a software project" links to `/contact?topic=custom_apps` (confirmed at Gate B, G-8 and Q-7). It must also be an accepted topic (TC-10).
  - 0 hits for "Tripura" or on-site.
- **Evidence:** the comparison table and the import script.

**TC-07 → AC-07 · Every S-2 detail link reaches its anchor, by mouse and by Enter.** Automated, at 390 and 1440, plus one manual pass at 1024.
- **Steps:**
  1. For each detail link (`/hardware#cctv`, `#computers`, `#servers`, and the six `/software#<id>` links), start on the preview at the link's position.
  2. Click with `Input.dispatchMouseEvent`. Then reload the preview, focus the link with Tab and press Enter (P-03).
  3. After navigation settles (1 s), read `location.pathname` and `location.hash`, and check `document.getElementById(hash)`.
  4. Read the target's `getBoundingClientRect()` and the sticky header's bottom edge.
  5. Check that the raw `href` has no `/` before `#`.
- **Expected:**
  - The destination path is correct, and the element with the id exists.
  - Its top is inside the viewport, and the target heading is not hidden under the sticky header. If the header covers the heading, record it as an observation against WCAG 2.4.11, not as an AC-07 failure.
  - The mouse and Enter results are the same.
  - No trailing slash.
- **Evidence:** a table of link × input method with path, hash, rect and screenshot.

### US-03 Start a pre-selected enquiry

**TC-08 → AC-08 · "For my home" pre-selects residential CCTV, and the company field is optional.** Automated, plus a manual check (P-10), at 390 and 1440.
- **Steps:**
  1. Activate "For my home" with the mouse, and separately with Enter.
  2. On `/contact?topic=cctv_residential`, read the selected category and sub-option controls (checked or `aria-pressed` state).
  3. Fill the required fields with test values only, leave Company empty, and choose the email draft path.
  4. Capture the attempted `mailto:` URL without opening it.
  5. Repeat step 3 to step 4 with the WhatsApp path, blocking `wa.me`.
  6. Read the status text and its live region.
- **Expected:**
  - CCTV and residential are selected.
  - No validation error for Company, and the draft URL is produced.
  - The status says a draft or message was opened or prepared. It never says "sent" or "received".
  - Entered values remain after the attempt.
- **Evidence:** screenshots, the captured URLs (test data only) and the status text.

**TC-09 → AC-09 · "For my business" pre-selects commercial CCTV.** Automated.
- **Steps:**
  1. Activate "For my business" with the mouse and with Enter.
  2. Read the selection state.
- **Expected:** `/contact?topic=cctv_commercial` opens with CCTV and commercial selected.
- **Evidence:** a screenshot and the state JSON.

**TC-10 → AC-10, FR-07 · Every topic link is valid and pre-selects.** Automated (built page plus source, P-09).
- **Steps:**
  1. Collect every lower-section `a[href^="/contact?topic="]` from both the SSR HTML and the hydrated DOM.
  2. Compare each topic with the accepted list from `Contact.jsx`.
  3. Open each unique topic URL and read the pre-selection.
  4. Negative control: open `/contact?topic=not_a_topic` and record that the page handles it without errors. This is an observation only, because the behaviour is out of scope.
- **Expected:**
  - Every topic is accepted. The expected set is exactly `cctv_residential`, `cctv_commercial`, `hardware_quote` and `custom_apps` (software topic confirmed at Gate B, G-8).
  - Each URL pre-selects its topic.
  - The SSR and hydrated sets are identical.
- **Evidence:** the topic table.

**TC-11 → AC-11, FR-11 · One closing action. No WhatsApp. Truthful wording.** Automated, at each width.
- **Steps:**
  1. In S-6, find the action and activate it with the mouse and with Enter.
  2. Collect every lower-section `a` whose `href` is exactly `/contact`, and every `href` containing `wa.me` or `whatsapp`.
  3. Read the S-6 body text.
  4. Search the lower-section text for: "enquiry sent", "enquiry received", "message sent", "we will respond within", "we'll get back", and also "we will get back" and "respond within".
- **Expected:**
  - "Discuss your requirement" opens `/contact`.
  - S-6 has the only bare `/contact` action.
  - 0 WhatsApp links in the lower sections. The floating WhatsApp control is shell, outside `<main>`, and is not counted.
  - The body equals D-23: "Describe your requirement on the contact page. It prepares an email draft or a WhatsApp message with your topic included, and you send it yourself."
  - 0 banned-phrase hits.
- **Evidence:** the link inventory and the text dump.

### US-04 How the work goes, what you get, who is accountable

**TC-12 → AC-12, FR-08 · S-3 timeline matches `DELIVERY_PROCESS`.** Automated. The rendered page is compared with the data import, as in TC-06.
- **Steps:**
  1. In S-3, find the `ol` and its `li` children.
  2. Read each `li`'s number, name, description and output.
  3. Compare by index with `DELIVERY_PROCESS`.
  4. Check the S-3 intro.
- **Expected:**
  - One `ol` with exactly four `li` (01 Understand, 02 Plan, 03 Deliver, 04 Support). Each `li` shows its number, name, description and output, equal to the data.
  - The heading is D-12 and the intro is D-13.
  - The `ol` semantics are kept: no `role="list"` override and no `list-style` removal without a list role in the accessibility tree.
- **Evidence:** the comparison table and an accessibility-tree excerpt.

**TC-13 → AC-13, FR-09 · S-4 illustrative example (D-42).** Automated, plus a manual check.
- **Steps:**
  1. Read the S-4 label, its position relative to the `h2`, the body and the three steps.
  2. Search for digits, quote marks or `blockquote`/`q`, logos (`img`/`svg` with brand-like alt text) and personal or company names.
  3. List every visual in S-4: tag, `src`, content type from the network log, and whether it is inline SVG, CSS or raster.
- **Expected:**
  - The label "Illustrative example — not a client case study" is visible above the `h2`.
  - The body equals D-17.
  - **The steps equal D-42:**
    - "A business with several premises in Tripura wants to review security incidents and equipment status in one place."
    - "Review the existing cameras and recording equipment, then define a permission-aware dashboard for event records and follow-up tasks."
    - "The quotation would identify selected equipment, software functions, access roles, delivery stages, and support terms."
  - The D-18 strings "multi-site operator" and "network setup" are absent.
  - There is no client name, logo, quote or number. Step-order markers are discussed in QA-Q12.
  - Any visual is SVG or CSS, or a type B register entry. There is no raster photo (no JPEG, PNG, WebP or AVIF in S-4 unless the register says type B illustration).
  - Per D-43 and G-2, the only expected S-4 visual is IL-06 (inline SVG node glyphs, one register entry), decorative (`aria-hidden="true"`), with no caption. It sits under the D-15 label.
- **Evidence:** the text dump and the visual inventory.

**TC-14 → AC-14, FR-10, FR-12 · S-5 About section: legal name, geography and location.** Automated, plus source comparison (data import).
- **Steps:**
  1. Read the S-5 `h2`, body sentences, location line and links.
  2. Import `COMPANY_LOCATION` and `SOFTWARE_DELIVERY` from `companyData.js` (export names approved at Gate B, G-7) and `COMPANY_INFO.name`.
  3. Split the body into sentences.
  4. Follow the `/about` link with the mouse and with Enter.
- **Expected:**
  - The `h2` is "Technology, Deliberately.".
  - The text contains "SAURIK IT Private Limited" (equal to `COMPANY_INFO.name`), the D-20 text "SAURIK IT Private Limited works across IT infrastructure and software. We start with your requirement, then agree the scope and terms with you before work begins. On-site support is available in Tripura." and the D-40 text "Software and AI projects are delivered remotely for businesses across India and worldwide." (approved at Gate B).
  - The `/about` link text is "About SAURIK IT" (D-21).
  - "Based in Agartala, Tripura." is visible, and its place part equals the data value.
  - The sentence containing "On-site" also contains "Tripura".
  - The D-40 sentence contains "India", "worldwide" and "remotely", and does not contain "Tripura".
  - `/about` opens, with the About `h1` present.
- **Evidence:** the sentence table and the data values.

### US-05 Truthful, consistent claims

**TC-15 → AC-15, NFR-05, FR-14 · Banned-term, sign, link and emoji scan.** Automated, on the SSR HTML and the hydrated DOM (P-07, P-08), at 390 and 1440.
- **Steps:**
  1. Extract the lower-section text.
  2. Scan with P-08 for: "Northeast", "North-East", "Assam", "networking", "networks", "structured cabling", "hosting", "rental", "cloud", "24/7", "guarantee", "accuracy", "accurate", "testimonial", "certified", "authorised", "authorized", "trusted by", "happy clients", "our clients", "years of experience", "best", "leading", "branch", "our office", "Saurik Track", "Arthos", "AI Chatbot" and "48 working hours". Also scan for "network" (QA-Q2) and for "48" anywhere.
  3. Run the regexes `%` and `\d\+`.
  4. Query the selectors `a[href*="/track"]`, `a[href*="/arthos"]` and `a[href*="/ai-chatbot"]`.
  5. Run the emoji regex `\p{Extended_Pictographic}`.
  6. Repeat step 2 to step 5 on the raw `src/data/` strings feeding the lower sections, once they are identified at stage 6. Hits there that are not rendered are observations only.
- **Expected:**
  - 0 whole-word hits.
  - 0 `%` and 0 digit-plus.
  - 0 product links.
  - 0 emoji.
  - "network" appears 0 times, because D-42 is accepted.
- **Evidence:** the hit table, including triage of the substring pass.

**TC-16 → AC-16, FR-12 · Geography attribution.** Automated, plus a manual review of the grouping.
- **Steps:**
  1. Collect every lower-section text node containing an on-site variant, "Tripura", "India" or "worldwide".
  2. For each one, record its nearest container: an S-1 group (`h3` group), an S-2 panel, an S-2 item, or the S-5 sentence (split as in TC-14).
- **Expected:**
  - **"On-site"** appears only in:
    - S-1 groups 1 and 2;
    - the infrastructure panel;
    - the D-20 sentence.

    Each of these containers also contains "Tripura".
  - **"India" and "worldwide"** appear only in:
    - S-1 group 3;
    - the software panel;
    - the D-40 sentence.
  - No software item, line or action contains "Tripura" or an on-site variant.
  - No text implies an office or presence outside Tripura. Check manually for "office", "branch", "located in" and "presence".
- **Evidence:** the attribution table.

**TC-17 → AC-17, FR-13, FR-20 · The automated source check exists, and it fails when it should.** Automated (`npm.cmd test`), plus an independent QA check.
- **Pre:** The source tree after the build.
- **Steps:**
  1. Run `npm.cmd test` with the flag off, and again with `HOMEPAGE_PREVIEW=true` in the environment. Record the exit codes and the suite names.
  2. Find the FEAT-006 check. Confirm that it covers:
     - FR-07 (topics);
     - FR-12 (`COMPANY_LOCATION` with "Agartala" and source "FEAT-006 Q9a"; `SOFTWARE_DELIVERY` with source "FEAT-006 Q9"; export names per G-7);
     - FR-13 (no JSX literals);
     - FR-14 (no product links);
     - the AC-15 banned list;
     - the image-register required fields.
  3. **Mutation proof, in a scratch copy of the repo, never in the repo itself.** Make each change below, run the suite, and confirm that it fails:
     - (a) put a literal lower-section string in the JSX;
     - (b) add "Northeast" to a lower-section data string;
     - (c) delete the location export's source field;
     - (d) change a topic to `bogus`;
     - (e) remove one field from a register entry;
     - (f) retype one `SOFTWARE_CAPABILITIES` title instead of reading it from the data.
  4. Independently, search the lower-section component source for quoted English strings longer than 3 words.
- **Expected:**
  - The suite passes in both flag states.
  - Every mutation makes the suite fail.
  - The independent search finds 0 copy literals. Class names, ids and `href` construction are exempt.
- **Evidence:** the command output, a mutation table and the search results.

**TC-18 → AC-18, FR-05 · Server and AMC wording.** Automated.
- **Steps:**
  1. Read the server item's text.
  2. Read the AMC item's text.
  3. Scan the AMC text for any digit, currency (₹, Rs, INR), "month", "year", "yearly", "visit", "hour", "day", "response", "within", "covers", "coverage", "free" and "unlimited". The required expansion "annual maintenance contract" is excluded from this scan (QA-Q9).
- **Expected:**
  - The server item contains "installation" and "service" or "servicing".
  - The server item has 0 hits for "sale", "hosting", "rental" and "cloud".
  - The AMC title is exactly "AMC (annual maintenance contract)" (trailing full stop allowed).
  - The AMC text has 0 term hits.
- **Evidence:** the text dump.

**TC-19 → AC-19, FR-15 · The old sector section is absent.** Automated (SSR and hydrated, the whole preview `<main>`).
- **Steps:** Search for "Regional Operational Focus", "Rubber & Bamboo", "Tea & Agro-Horticulture", "FMCG & Wholesale" and "Healthcare & Pharma", in both their HTML-escaped forms (`&amp;`) and as text.
- **Expected:** 0 hits.
- **Evidence:** the search output.

### US-06 Looks like one page, moves gently, works for everyone

**TC-20 → AC-20, NFR-01 · Typography, background and alignment.** Automated (CDP), at each width (QA Lesson 003).
- **Pre:** Fonts loaded (`document.fonts.status === 'loaded'`) and blocked URLs reset.
- **Steps:**
  1. For every lower `h2`, every `h3`, one story label and one body paragraph per section, read the computed `font-family`. Read the rendered face with `CSS.getPlatformFontsForNode`.
  2. Read the computed `background-color` of `body` and of the `<main>` region behind the lower sections (QA-Q7).
  3. Read the left edge of every lower `h2`, the `h1` and the header logo link with `getBoundingClientRect().left`, rounded to 1 px.
  4. Read the computed colours of the body text, muted text and lines, and compare them with the NFR-01 tokens: ink `#12283e`, muted `#4d6071`, line `#dce4e9`.
  5. Measure the vertical padding between sections.
- **Expected:**
  - `font-family` starts with "Inter Variable", and the platform font is InterVariable for every sampled element.
  - 0 elements render in Outfit or a fallback.
  - The background is `rgb(247, 249, 248)`.
  - The left edges are 16, 16, 24, 32 and 112 px at 360, 390, 768, 1024 and 1440 px, and equal for every lower `h2`, the `h1` and the logo.
  - The token colours match.
  - The section spacing is 80–96 px on desktop and 48–56 px on mobile (spec NFR-01 values, kept at Gate B). The gap between S-6 and the footer is recorded separately and expected to stay at the built 80 px (Gate B Q-5, no shell change); it is not counted as section spacing.
- **Evidence:** a JSON of the platform fonts, edges and colours per width.

**TC-21 → AC-21, NFR-02 · Keyboard, focus, targets, overflow, headings, contrast and accessible names.** Automated, plus a manual keyboard and screen reader pass (NVDA + Chrome, at 1440 and 390).
- **Steps:**
  1. Starting from the last focusable element of "Why businesses choose", press Tab through every lower-section focusable element. For each one, record:
     - its position;
     - its accessible name;
     - its focus-ring computed `outline` or `box-shadow`;
     - the colour contrast between the ring and the adjacent background (sampled from a screenshot with the ring on);
     - its box height (the link's hit area).
  2. Read `document.documentElement.scrollWidth − innerWidth`.
  3. Build the heading outline of the whole page.
  4. Compute text contrast for every lower text node against its effective background, including the S-6 band, captions and text next to visuals (pixel-sample where the backdrop is not a flat colour).
  5. Read the accessible names of "For my home" and "For my business".
- **Expected:**
  - The focus order is monotonic in reading order. Rows go top to bottom, and within a row the order matches the visual order of the layout for that width.
  - Every focus ring is visible, with contrast ≥ 3:1.
  - Every target is ≥ 44 px tall (QA-Q10).
  - Overflow is 0.
  - There is one `h1` and no skipped levels.
  - Text contrast is ≥ 4.5:1, or ≥ 3:1 for large text.
  - The names equal D-39: "CCTV and intercom for my home: start an enquiry" and "CCTV and intercom for my business: start an enquiry" (approved at Gate B; exact text).
  - The visible label text is contained in the accessible name (WCAG 2.5.3).
- **Evidence:** a focus-order table per width, a contrast table and screen reader notes.

**TC-22 → AC-22 · Floating controls never cover a lower-section action.** Automated, at each width.
- **Pre:** Run A uses P-04 (nudge suppressed). Run B has the FEAT-005 nudge eligible (QA-Q6).
- **Steps:**
  1. For each lower-section link or button, scroll it to the vertical middle of the viewport.
  2. Read its rectangle and the rectangles of the floating WhatsApp control and the AI launcher. In run B, also read the nudge bubble (if shown) and the FEAT-005 pause control.
  3. Run `elementFromPoint` at the centre of the action.
- **Expected:**
  - No intersection with the WhatsApp control or the launcher.
  - `elementFromPoint` returns the action itself or one of its descendants.
  - **Run B, S-6 action (Gate B G-4 and Q-4).** The nudge avoid list covers the S-6 "Discuss your requirement" action only. With the bubble shown, it must not intersect the S-6 action, and `elementFromPoint` at the action's centre returns the action. A failure is logged as a defect against the Gate B decision, not against AC-22.
  - **Run B, other actions.** Bubble or pause-control intersections with any other lower-section action are reported separately as observations (outside AC-22 and outside the G-4 avoid list).
- **Evidence:** the geometry table.

**TC-23 → AC-23, FR-16, FR-17, NFR-04 · No JavaScript, reduced motion, font blocked.** Automated, at 360×640 and 1440×900. Three conditions, each run in a fresh profile.
- **Condition A: JavaScript disabled** (`Emulation.setScriptExecutionDisabled(true)`).
- **Condition B: reduced motion** (`prefers-reduced-motion: reduce`, JavaScript on).
- **Condition C: font blocked** (`Network.setBlockedURLs(['*InterVariable-latin.woff2*'])`, motion allowed). Confirm that the font request failed and that `document.fonts` reports an error before recording.
- **Steps:**
  1. Load the page. Starting at the first paint (`Page.loadEventFired` and the first screenshot), sample the computed `opacity` and `transform` of each lower section and its direct children every 100 ms while scrolling to the end in 300 px steps.
  2. In condition B, call `getAnimations({subtree: true})` on each lower section after it enters the viewport and again 1 s later.
  3. In condition A, parse the SSR HTML. For each lower section and its ancestors up to `<main>`, list the classes and inline styles, and check the CSS rules they match for `opacity < 1`, `transform`, `translate`, `visibility: hidden`, `display: none` and `clip`.
  4. In all conditions, check that every lower-section link is present with an `href`. Follow one detail link, one topic link and `/about` (in condition A, by checking the served document; see QA-Q8).
  5. In condition C, read `scrollWidth − innerWidth`, and run a text-clipping check (any element whose `scrollWidth > clientWidth` with `overflow: hidden`).
- **Expected:**
  - At every sample, every lower section has opacity 1 and `transform: none`.
  - In condition B, `getAnimations()` is empty.
  - In condition A, there is no offsetting or hiding class or style.
  - Links work.
  - In condition C, there is no overflow and no clipped text, and the fallback font is readable.
  - On condition C motion, see QA-Q4. Until the planner answers, QA records whether animation occurs under condition C as an observation, and fails only on hidden content or a transform present at first paint.
- **Evidence:** the per-condition sample JSON and screenshots at the end of each scroll.

**TC-24 → AC-24, FR-16, NFR-09 · Scroll-in rise.** Automated, at 390 and 1440, plus a manual visual check.
- **Pre:** Motion allowed, JavaScript on, `IntersectionObserver` available, and the page loaded at `scrollY = 0`. "Enters the viewport" means the first pixel of intersection (`threshold: 0`, Gate B G-3).
- **Steps:**
  1. Record which lower sections intersect the viewport at load. Hook `Element.prototype.animate` and use `document.getAnimations()` polling, plus `transitionrun` and `animationstart` listeners on `document`.
  2. Scroll down in 200 px steps with 300 ms pauses to the end. For each section, record the first scroll step at which it intersects the viewport by 1 px or more, and the step at which its animation starts; with `threshold: 0` these are expected to be the same step (an additional 20 px fine-step pass around each boundary confirms it). When it first intersects, capture every animation or transition on it and its children:
     - the animated properties (keyframes or `transitionProperty`);
     - the transform translate values;
     - the duration;
     - the opacity during the run.
  3. 1 s after each section enters, call `getAnimations({subtree: true})`.
  4. Scroll back to the top and down again, and count the animations.
  5. Reload with `scrollY` restored to the middle of S-3 (also load `/homepage-preview#service-paths`). Record the animations of the sections in view.
  6. Use a `PerformanceObserver('layout-shift')` with buffered entries over the whole sequence, and sum the session windows.
- **Expected:**
  - Each section that enters after load plays exactly one animation or transition, starting at its first-pixel intersection (G-3).
  - That animation changes only `transform`, with a translate of 24 px or less and a duration of 220 ms or less. Durations under 150 ms are an observation (NFR-09, QA-Q11).
  - Opacity stays at 1 throughout.
  - There are no replays.
  - The animations are empty 1 s after entry.
  - Sections in view at load, or at a restored or hash position, do not animate.
  - CLS is 0.01 or less.
- **Evidence:** a JSON of the animation log per section and the CLS entries.

**TC-25 → AC-25, FR-19, NFR-08 · Image register, attributes, captions and blocked images.** Automated, plus a manual review of the register.
- **Steps:**
  1. List every lower-section `img`, `picture source`, CSS `background-image` with a URL, and inline `svg` with more than decorative content (anything not `aria-hidden` and not inside a link icon). Also include the decorative IL-06 glyphs, which are registered (D-43). Lucide interface icons (for example the IL-06 arrows) are listed but are not register items.
  2. Find each one in the register (P-11) by id, file name or a `data-` attribute (the method is recorded).
  3. For each register entry, check that these fields are present and non-empty: id, type (B or C), source, author, licence or consent record, date, permitted use and section.
  4. Read `width`/`height` or the computed `aspect-ratio`. For rasters, also read `loading` and `decoding`.
  5. Read `alt` (and `role`/`aria-hidden` for SVG) and judge whether it is descriptive or correctly decorative.
  6. Read the captions. Type B UI visuals must read "Example interface".
  7. Note which section each visual is in.
  8. Search the network log for `ha-02-network-rack` and `ha-03-software-workflow`.
  9. **Only if any lower-section raster or external image file ships.** Block all images (`Network.setBlockedURLs(['*.png','*.jpg','*.jpeg','*.webp','*.avif','*.svg'])`), reload, scroll to the end, and measure CLS and section heights compared with the unblocked run. For inline SVG this step does not apply (Gate B G-2); record it as **N/A (inline SVG)** and instead confirm from the network log that no lower-section image request exists.
  10. Visually review each visual for people, brands or logos, identifiable premises, network racks or cabling, cloud or hosting imagery, product screens and claim text.
- **D-43 oracle (approved at Gate B: design.md section 8.2 text).** "Accessible name" means `alt` for an `img`, or the `role="img"` name (`aria-label`/`aria-labelledby`) for inline SVG. Exact text after whitespace normalisation:

  | Id | Section | Accessible name | Caption |
  | --- | --- | --- | --- |
  | IL-01 | S-1 group 1 | "Illustration of a home entrance with a CCTV camera on the wall and an intercom panel beside the door" | None |
  | IL-02 | S-1 group 2 | "Illustration of an office desk with a desktop computer and a CCTV camera in the ceiling corner" | None |
  | IL-03 | S-1 group 3 | "Illustration of a browser window and a phone showing a generic app layout" | "Example interface" |
  | IL-04 | S-2 infrastructure panel | "Line illustration of a CCTV camera, an intercom unit and a tower server" | None |
  | IL-05 | S-2 software panel | "Generic dashboard with a trend chart and a workflow that pauses at a human review step" | "Example interface" |
  | IL-06 | S-4 diagram (three glyphs, one register entry) | Decorative: `aria-hidden="true"`, no accessible name; the HTML node labels and the D-42 steps carry the meaning | None (the D-15 label marks S-4 as illustrative) |

- **Expected:**
  - Every visual has a complete register entry. Exactly six register entries, IL-01 to IL-06, all type B, in the sections listed above.
  - Dimensions are reserved (`viewBox` plus `width`/`height` or `aspect-ratio` on each inline SVG). Rasters, if any, are lazy and async.
  - Alt text is correct: each accessible name equals the D-43 table. IL-01 to IL-05 are exposed as images (not `aria-hidden`); IL-06 is hidden from the accessibility tree.
  - Captions are correct: "Example interface" appears for IL-03 and IL-05 only, and no other lower-section visual has a caption. A type C caption reads "SAURIK IT installation, Tripura" only when the register records owner confirmation and consent.
  - The HTML node labels next to IL-06 count as lower-section copy and are scanned by TC-15 and TC-16.
  - There are no visuals in S-5 or S-6 unless they are type C.
  - There is no raster photo in S-4.
  - 0 requests for HA-02 or HA-03.
  - With images blocked (raster or external files only), section heights are unchanged (±1 px) and CLS is 0.01 or less. For inline SVG, **N/A** (G-2).
  - The visual review finds nothing prohibited. Any text inside a visual passes TC-15.
  - If no type C image ships, items 5 and the type C part of item 6 are recorded as **N/A (no type C)**.
- **Evidence:** the image inventory, a register cross-check table and screenshots with images blocked.

**TC-26 → AC-26, NFR-08 · Image loading and weight at 390×844, DPR 2.** Automated.
- **Pre:** Cache disabled, a fresh profile, and the FEAT-005 TC-08 throttling. Run once more unthrottled.
- **Steps:**
  1. Load the page at `scrollY = 0`, wait for load + 3 s, and log every image request: URL, origin, initiator, transfer size and decoded size.
  2. Scroll to the end in 300 px steps and log again.
  3. Map each request to the lower sections, using the TC-25 inventory.
  4. Read the size of each raster or SVG file on the wire and decoded, if any ship.
  5. **Inline SVG (Gate B G-2).** For every registered inline `<svg>` (IL-01 to IL-05, and each of the three IL-06 glyphs), measure the UTF-8 byte length of its serialized markup (from `<svg` to its matching `</svg>`) in the pre-rendered HTML, and of `outerHTML` in the hydrated DOM. Report both, and the per-id and total sums.
- **Expected:**
  - 0 lower-section image requests, before and after scrolling, because the type B visuals are inline SVG (G-2). Any lower-section image request is a finding; if a raster ships later, the literal AC-26 item 1 rule applies (QA-Q5).
  - All requests are from the site's own origin.
  - Each serialized `<svg>` is 30 KB or less, and all lower-section inline SVG together is 60 KB or less (G-2; 1 KB = 1,024 bytes, QA-Q13). The pre-rendered measurement is the pass/fail value; the hydrated value is recorded alongside.
  - Each raster, if any, is 120 KB or less (decoded), and the total for lower-section images is 400 KB or less.
- **Evidence:** the request log JSON and the size table.

### US-07 Isolation and performance

**TC-27 → AC-27, FR-18, NFR-06 · Isolation, flag-off output, preview flags, and build and test gates.** Automated.
- **Pre:** The P-02 baselines exist, and post-change builds exist in both flag states.
- **Steps:**
  1. Run `hash-main.cjs` on the post-change flag-off and flag-on `dist/`. Diff against the P-02 JSON for `/` and every default route (and the flag-on clean-URL aliases, QA-Q14).
  2. Search the flag-off `dist/` for `homepage-preview`, `homepage-preview-media`, FEAT-006 data strings (for example "Who we work with", "Based in Agartala") and new FEAT-006 asset names.
  3. On the flag-on preview, read the `<meta name="robots">` and `<link rel="canonical">` tags.
  4. Check that `dist/sitemap.xml` does not list `/homepage-preview`.
  5. With `localStorage['site-metrics']='yes'` (GPC and DNT unset), load and scroll the preview for 10 s. Count requests to `/api/metrics` and `sendBeacon` calls.
  6. Run `npm.cmd test` and `npm.cmd run build` and record the exit codes and the pre-rendered route count.
  7. **Zero-JS crawlability.** Run `curl` on each of the 17 default routes (trailing slash form) and check for `<main>` and the expected `<h1>`.
- **Expected:**
  - Every hash equals the baseline.
  - No preview output in the flag-off build.
  - `noindex` and a canonical of `/` are present.
  - The sitemap excludes the preview.
  - 0 metrics requests.
  - Both commands exit 0, and 17 routes are pre-rendered.
  - The SSR HTML contains `<main>` and the `<h1>` on all 17 routes.
- **Evidence:** the hash diff JSON, the command output excerpts and the route table.

**TC-28 → AC-28, NFR-03 · LCP, CLS, dependencies and origins against the pre-change preview.** Automated. The method is FEAT-005 "How to measure AC-08" (`docs/living-site/task.md`), reused unchanged.
- **Steps:**
  1. Serve the pre-change (P-02) and post-change flag-on builds on separate ports.
  2. Run 5 interleaved runs each at 390×844, DPR 2, with mobile emulation, cache disabled, 150 ms latency and 180 KB/s.
  3. Record the LCP element and time, CLS (with session windows until load + 5 s, and over a full scroll in a separate pass) and the request origins.
  4. Diff `package.json` `dependencies` and `devDependencies` against the P-02 copy.
- **Expected:**
  - The LCP element is hero text in all 10 runs.
  - median(post) − median(pre) is 100 ms or less.
  - CLS is 0.01 or less in every post-change run.
  - The dependencies are identical.
  - There are no new origins.
- **Evidence:** the raw runs, medians and script. Labelled local, not field data.

**TC-29 → AC-29, NFR-06 · FEAT-003 and FEAT-005 regression on the post-change preview.** Automated (re-running the existing scripts where they exist), plus a manual check.
- **Steps:**
  1. Re-run the FEAT-003 checks for AC-09 to AC-21 as written in `docs/homepage-redesign/task.md`. Pay particular attention to AC-14 (no Saurik Track or `/track/` in the preview `<main>`), AC-15 (claims in the hero and "Why businesses choose") and AC-18 (left edges of the `h1`, the "Why" `h2`, the logo and `#service-paths-heading`).
  2. Re-run the FEAT-005 TCs that concern the hero and body: TC-01, TC-03, TC-05, TC-06, TC-10, TC-11, TC-17, TC-20, TC-21 and TC-28. The list is QA's proposal (QA-Q15).
  3. With the nudge eligible, check at each width that the bubble never intersects the hero actions or cards.
- **Expected:**
  - All the re-run checks pass.
  - Any check that the FEAT-006 spec intentionally changes (for example checks that expected HA-02/HA-03 or the old `#service-paths` content) is recorded as **superseded by FEAT-006**, with the spec reference, not as failed (QA-Q15). Gate B G-5 (test and rule clean-up as listed) and G-6 (remove `SERVICE_IMAGES` and the WebP copy step) confirm that checks expecting HA-02/HA-03 images, `SERVICE_IMAGES` or the WebP copy step are superseded; QA cites G-5/G-6 for each.
  - The nudge never covers the hero actions or cards.
- **Evidence:** a regression table showing each source check, its result and any supersession note.

### Additional edge and failure cases (mapped to FR, NFR and spec section 10)

**TC-30 → FR-16, section 10 · Missing `IntersectionObserver`, or a script error mid-scroll.** Automated.
- **Steps:**
  - (a) Use `Page.addScriptToEvaluateOnNewDocument` to delete `window.IntersectionObserver` before the app loads. Load the page at 390 and 1440 and scroll to the end, sampling as in TC-23.
  - (b) Load normally. After the first section has animated, inject a stub that makes `IntersectionObserver.prototype.observe` and the callbacks throw. Alternatively, call `disconnect` on all observers through a wrapper installed at page start. Then scroll the rest of the page.
- **Expected:**
  - (a) Every section has `transform: none` and opacity 1, and there are no uncaught errors that break the page.
  - (b) No section stays offset or hidden. Any section that never received its entry state is in its final state.
- **Evidence:** the sample JSON and the console log.

**TC-31 → FR-16, FR-17, NFR-04 · Content is never hidden by the motion start state.** Automated.
- **Steps (motion allowed, JavaScript on, 390 and 1440):**
  - (a) Load `/homepage-preview#service-paths` directly.
  - (b) Use Find in page (`window.find('Technology, Deliberately')`) on a section that has not yet entered the viewport.
  - (c) Tab from the top into S-2 links without scrolling first, and check that the focused link's section is not offset at the moment of focus (or is fully visible within 220 ms).
  - (d) Navigate from the preview to `/hardware#cctv` and back with the browser Back button (client-side navigation), then scroll.
  - (e) Emulate print media and capture a PDF screenshot.
- **Expected:**
  - (a) The target is in view, and its section does not animate.
  - (b) and (c) The content is visible and the focus ring is visible.
  - (d) Every section reaches its final state.
  - (e) All six sections print with no offset or blank areas.
- **Evidence:** screenshots and the state JSON.

**TC-32 → NFR-07, A-7 · Every character renders in Inter Variable (latin subset).** Automated.
- **Steps:**
  1. With the font loaded, call `CSS.getPlatformFontsForNode` on every lower-section text node container (including labels, captions and SVG text, where the API allows).
  2. List any platform font other than InterVariable, with the glyph count.
  3. Independently, collect the set of code points in the lower-section text and check them against the `cmap` of `InterVariable-latin.woff2`. Use a scratch script; if no tool is available without adding a dependency, rely on step 1 and record the limitation.
- **Expected:**
  - 0 glyphs fall back to a non-Inter face, including the em dash, the apostrophe and "&".
  - Every code point is in the subset.
- **Evidence:** the per-node font JSON and the code-point table.

**TC-33 → NFR-02 · Zoom, text spacing and forced colours.** Automated, plus a manual check.
- **Steps:**
  1. At 1280×800 with 200% browser zoom, and at 320 CSS px (400% reflow), scroll the lower sections and check for horizontal overflow and overlap.
  2. Inject the WCAG 1.4.12 text-spacing bookmarklet styles (line height 1.5, paragraph spacing 2×, letter spacing 0.12em, word spacing 0.16em) at 390 and 1440, and check for clipped or overlapping text.
  3. Turn on `forced-colors: active` and check that the panel labels, story labels, focus rings, S-6 band text and illustrations remain perceivable. The division must still be identified by text.
- **Expected:**
  - No horizontal scroll at 320 px. No loss of content.
  - No clipping under text spacing.
  - Everything stays perceivable in forced colours.
- **Evidence:** screenshots per condition.

**TC-34 → FR-17, NFR-04, CLAUDE.md crawlability · The pre-rendered preview contains the full lower story.** Automated.
- **Steps:**
  1. Run `curl` on the flag-on `/homepage-preview` (and `/homepage-preview.html`).
  2. Parse it without running scripts, and check for:
     - the six `h2`s and six labels;
     - the S-1 groups;
     - the infrastructure and software items and their `href`s;
     - the S-3 `ol`;
     - the D-42 steps;
     - the S-5 location line;
     - the S-6 action.
  3. Check that the SSR text equals the hydrated text for each section (whitespace normalised).
- **Expected:** All the content is present. SSR equals the hydrated text, with 0 hydration mismatch warnings for the preview route in the console. Pre-existing warnings on other routes are classified as described in QA Lesson 004.
- **Evidence:** the parsed outline and the diff.

**TC-35 → spec section 5.4, FR-12, FR-18 · SEO and metadata guards.** Automated.
- **Steps:**
  1. Count "Agartala" in the lower sections.
  2. Compare the preview `<title>` and `<meta name="description">` with the P-02 flag-on build.
  3. Compare `/` metadata between the P-02 and post-change flag-off builds.
  4. Check that the lower sections have no new `<h1>`.
  5. Read the anchor text of the S-2 detail links.
- **Expected:**
  - "Agartala" appears exactly once, in S-5.
  - The preview and `/` metadata are unchanged.
  - There is no `h1` in the lower sections.
  - The detail links use service names, not "click here" or "learn more" alone.
- **Evidence:** the metadata diff and the counts.

### AC → TC traceability

| AC | TC | Type | Notes |
| --- | --- | --- | --- |
| AC-01 | TC-01, TC-34 | Auto | D-32 final (Gate B) |
| AC-02 | TC-02 | Auto + manual visual | Labels D-26 to D-31 final (Gate B) |
| AC-03 | TC-03, TC-15 | Auto | D-33 to D-36 final (Gate B). P-08 matching (QA-Q1) |
| AC-04 | TC-04 | Auto | D-37 and D-38 final (Gate B) |
| AC-05 | TC-05, TC-18 | Auto | |
| AC-06 | TC-06, TC-16 | Auto (data import) | QA-Q3 (answered). Destination `custom_apps` (G-8) |
| AC-07 | TC-07, TC-31 | Auto + manual at 1024 | Header obscuring is an observation |
| AC-08 | TC-08 | Auto + manual | No external message sent (P-10) |
| AC-09 | TC-09 | Auto | |
| AC-10 | TC-10 | Auto (built page + `Contact.jsx` topic list) | |
| AC-11 | TC-11 | Auto | |
| AC-12 | TC-12 | Auto (data import) | QA-Q3 |
| AC-13 | TC-13 | Auto + manual | D-42 only (owner, 2026-11-26) |
| AC-14 | TC-14, TC-35 | Auto | D-40 final (Gate B). Exports per G-7 |
| AC-15 | TC-15, TC-03, TC-25 | Auto | "network" banned outright (QA-Q2). QA-Q1, QA-Q3 |
| AC-16 | TC-16 | Auto + manual grouping review | |
| AC-17 | TC-17 | `npm.cmd test` + mutation proof | Scratch copy only |
| AC-18 | TC-18 | Auto | QA-Q9 |
| AC-19 | TC-19 | Auto | |
| AC-20 | TC-20, TC-32 | Auto | QA-Q7 |
| AC-21 | TC-21, TC-33 | Auto + manual (keyboard, NVDA) | QA-Q10 |
| AC-22 | TC-22 | Auto | QA-Q6 (G-4: nudge avoids S-6 action only) |
| AC-23 | TC-23, TC-30, TC-31 | Auto | QA-Q4, QA-Q8 |
| AC-24 | TC-24, TC-31 | Auto + manual visual | QA-Q11. Threshold 0 (G-3) |
| AC-25 | TC-25 | Auto + manual register review | D-43 from design.md 8.2. Type C items N/A unless type C ships. Item 8 N/A for inline SVG (G-2) |
| AC-26 | TC-26 | Auto | Per serialized `<svg>` 30 KB, 60 KB total (G-2). QA-Q5, QA-Q13 |
| AC-27 | TC-27, TC-35 | Auto | Needs the P-02 baseline. QA-Q14 |
| AC-28 | TC-28 | Auto (local measurement) | Needs the P-02 pre-change build |
| AC-29 | TC-29 | Auto (re-runs) + manual | QA-Q15 |

**FR and NFR coverage:**

| Requirement | TC |
| --- | --- |
| FR-01 | TC-01 |
| FR-02 | TC-02 |
| FR-03 | TC-03 |
| FR-04 | TC-04 |
| FR-05 | TC-05, TC-18 |
| FR-06 | TC-06 |
| FR-07 | TC-10, TC-17 |
| FR-08 | TC-12 |
| FR-09 | TC-13 |
| FR-10 | TC-14 |
| FR-11 | TC-11 |
| FR-12 | TC-14, TC-16, TC-17, TC-35 |
| FR-13 | TC-17 |
| FR-14 | TC-15 |
| FR-15 | TC-19 |
| FR-16 | TC-23, TC-24, TC-30, TC-31 |
| FR-17 | TC-23, TC-34 |
| FR-18 | TC-27, TC-35 |
| FR-19 | TC-25 |
| FR-20 | TC-17 |
| NFR-01 | TC-20 |
| NFR-02 | TC-21, TC-22, TC-33 |
| NFR-03 | TC-28 |
| NFR-04 | TC-23, TC-30, TC-31 |
| NFR-05 | TC-11, TC-15, TC-16 |
| NFR-06 | TC-27, TC-29 |
| NFR-07 | TC-32 |
| NFR-08 | TC-25, TC-26 |
| NFR-09 | TC-24 |

**Total: 35 TCs (TC-01 to TC-35). Status of all: Not run.**

### Ambiguous or hard-to-test items (QA questions for the planner, architect and designer; non-blocking unless stated)

- **QA-Q1 (AC-03, AC-15, AC-18: matching rule).** The spec does not say whether banned terms are substrings or whole words. As substrings, "tea" matches "team" and "instead", "best" matches "bestow", and "leading" matches "misleading". QA will treat whole-word matches (with the P-08 variants and prefixes) as pass or fail, and list substring hits for triage. Please confirm. **Post-Gate B (2026-11-26):** **Answered (owner, 2026-11-26: "answer with the recommended options").** Whole-word matches (with the P-08 variants and prefixes) decide pass or fail; substring hits are listed for triage only.
- **QA-Q2 (AC-15 item 5 and the D-42 row: spec wording).** D-42 is accepted, so AC-15 item 5 is read as "network" must not appear at all. Two spec lines still say otherwise and should be tidied by the planner: **Answer (coordinator, 2026-11-26):** fixed in spec.md: AC-15 item 5 now reads that "network" does not appear anywhere in the lower sections, and the D-42 row is marked "Replaces D-18 (owner accepted 2026-11-26)". **Post-Gate B (2026-11-26):** **Partly closed.** AC-15 item 5 is fixed in spec.md. The D-42 row Status column (spec section 5.3, S-4 table) still reads "Draft. D-18 stays the default unless the owner accepts D-42"; doc tidy for the planner, non-blocking. TC-13 uses D-42 as final.
  - AC-15 item 5 still reads "only if D-42 is not accepted".
  - The D-42 row's Status column still says "Draft. D-18 stays the default unless the owner accepts D-42", although the row now says it replaces D-18.
- **QA-Q3 (AC-06 and AC-12 against AC-15 and AC-03: possible conflict, potentially blocking at stage 6).** AC-06 and AC-12 require the software items and process steps to equal the `SOFTWARE_CAPABILITIES` and `DELIVERY_PROCESS` text exactly. AC-15 bans terms such as "accuracy", "accurate", "cloud", "best", "%" and digit-plus across the lower sections. QA has not read the data (spec-only rule). If any existing data string contains a banned term, the two ACs cannot both pass. The planner should decide which rule wins (for example, a curated homepage subtitle in `src/data/`, or an exemption). The developer should run the AC-15 scan on these exports early. **Answer (coordinator, 2026-11-26):** no conflict. A scan of `SOFTWARE_CAPABILITIES` and `DELIVERY_PROCESS` (imported with Node, 6,766 characters as JSON) found no match for accuracy/accurate, cloud, best, guarantee*, leading, network*, Northeast, Assam, "%" or a digit followed by "+". Re-scan if either export changes before stage 6. **Post-Gate B (2026-11-26):** **Closed** (coordinator scan above). Re-scan at stage 6 if either export changed.
- **QA-Q4 (AC-23 condition C against FR-16 and section 10).** With the font blocked and motion allowed, FR-16 would still apply the start offset to sections below the fold. However, AC-23 item 1 requires `transform: none` "from first paint", and section 10 says "Reduced motion or a failed font load: nothing animates". Should animation be disabled when the font fails to load, or does AC-23 condition C only require that content is never hidden or offset at first paint and stays readable? QA uses the second reading as the pass rule until answered (TC-23). **Post-Gate B (2026-11-26):** **Answered (owner, 2026-11-26: "answer with the recommended options").** Animation is not disabled on font failure. AC-23 condition C requires only that content is never hidden or offset at first paint and stays readable (the TC-23 rule).
- **QA-Q5 (AC-26 item 1: lazy-load distance).** Chrome fetches `loading="lazy"` images within about 1,250–2,500 px of the viewport at load. S-1 and S-2 rasters may therefore be requested before any scroll, even when lazy loading is correct. QA will measure the literal criterion. Please confirm whether a request triggered by the browser's lazy-load threshold, for a correctly lazy image, fails AC-26 item 1. Inline SVG avoids the issue. **Post-Gate B (2026-11-26):** **Closed (moot) by G-2.** Type B visuals are inline SVG, so no lower-section image request is expected (TC-26). The question reopens only if a raster ships.
- **QA-Q6 (AC-22: scope).** AC-22 names the WhatsApp control and the AI launcher only. Should the FEAT-005 nudge bubble and pause control also be excluded from covering lower-section actions? QA reports them separately (TC-22 run B) as observations unless confirmed. **Post-Gate B (2026-11-26):** **Answered by G-4 / designer Q-4.** The nudge avoid list covers the S-6 action only. TC-22 run B checks bubble vs the S-6 action as a Gate B requirement; other actions and the pause control stay observations.
- **QA-Q7 (AC-20 items 2 and 3).** "Page background is `#f7f9f8`" is read as the body or canvas behind the lower sections, excluding the S-6 dark band and any panel surfaces. "The left edge of every lower `h2`" assumes no section places its `h2` in a right-hand column or centres it (for example in S-5 or S-6). The designer should confirm that the Gate B layouts respect this, or the planner should narrow the AC. **Post-Gate B (2026-11-26):** **Answered (owner, 2026-11-26: "answer with the recommended options").** Page background means the canvas behind the lower sections, excluding the S-6 dark band and panel surfaces. Every lower h2 is left-aligned to the shared edge.
- **QA-Q8 (AC-23 item 2 and AC-07: local preview artefact).** With JavaScript off, following a link is a full document request. Under `vite preview`, clean URLs without a matching `<route>.html` (for example `/contact` or `/about` without a trailing slash) may serve the root `index.html` (QA Lesson 004). The flag-on build emits aliases only for the preview, `/software` and `/hardware`. AC-07 forbids a trailing slash before `#`. QA will judge "links work" with JavaScript off by the `href` value and the served document's canonical. A local-only mismatch is classified as a preview-server artefact, not a FEAT-006 defect. Live confirmation needs a deployment, which is out of QA's authority. **Post-Gate B (2026-11-26):** **Answered (owner, 2026-11-26: "answer with the recommended options").** With JavaScript off, links are judged by the `href` value and the served document's canonical. A local-only `vite preview` mismatch is a preview-server artefact, not a FEAT-006 defect.
- **QA-Q9 (AC-18 item 3).** The required expansion "annual maintenance contract" contains "annual", which is literally a duration term. QA excludes the expansion itself from the duration scan. **Post-Gate B (2026-11-26):** **Answered (owner, 2026-11-26: "answer with the recommended options").** The expansion "annual maintenance contract" is excluded from the duration scan.
- **QA-Q10 (AC-21 item 2).** The 44 px minimum height is applied to every lower-section link, including inline item-title links and the "For my home" and "For my business" links. This is stricter than WCAG 2.5.8 (24 px). Please confirm that this is intended for inline links. **Post-Gate B (2026-11-26):** **Answered (owner, 2026-11-26: "answer with the recommended options").** The 44 px minimum applies to every lower-section link, including inline item-title links (matches the project touch-target rule). Report the WCAG 2.5.8 result alongside.
- **QA-Q11 (AC-24 against NFR-09).** AC-24 sets only a maximum (220 ms). NFR-09 says "about 150–220 ms". QA records durations under 150 ms as an observation, not a failure. "Enters the viewport" has no threshold; QA uses the first intersection of more than 0 px. **Post-Gate B (2026-11-26):** **Partly answered by G-3.** "Enters" = first-pixel intersection (`threshold: 0`), now in TC-24. The 150 ms lower bound is still open (observation only).
- **QA-Q12 (AC-13 item 4).** "No number" in S-4: QA ignores ordinal step markers such as 1, 2, 3 or 01 to 03 if the design numbers the three example steps. QA flags any other digit. Please confirm, or ask the designer to use non-numeric markers. **Post-Gate B (2026-11-26):** **Answered (owner, 2026-11-26: "answer with the recommended options").** Ordinal step markers (1–3 or 01–03) on the three S-4 steps are allowed; any other digit is flagged.
- **QA-Q13 (AC-26 item 3).** The size unit and basis are not defined. QA uses the decoded resource size, with 1 KB = 1,024 bytes, and also reports the transfer size. **Post-Gate B (2026-11-26):** **Partly answered by G-2.** Basis for SVG is the serialized inline `<svg>` (30 KB each, 60 KB total), now in TC-26. The 1 KB = 1,024 bytes unit remains a QA assumption.
- **QA-Q14 (AC-27).** The flag-on build also emits clean-URL `.html` aliases. QA hashes them too and expects them unchanged, except the preview's own output. "Pre-change baseline" means the state after FEAT-003 A1 and FEAT-005 are final (T-02). QA captures it independently with `hash-main.cjs`, even if the coordinator also records one. **Post-Gate B (2026-11-26):** **Answered (owner, 2026-11-26: "answer with the recommended options").** The flag-on clean-URL `.html` aliases are hashed too and must be unchanged, except the preview's own output. QA captures its own baseline with `hash-main.cjs`.
- **QA-Q15 (AC-29: superseded checks).** Some FEAT-003 or FEAT-005 checks may reference the content FEAT-006 removes, such as HA-02 and HA-03 or the old `#service-paths` cards and wording. The planner should list which earlier checks are superseded, so that they are not reported as regressions. QA's proposed FEAT-005 body-related set is TC-01, TC-03, TC-05, TC-06, TC-10, TC-11, TC-17, TC-20, TC-21 and TC-28. **Post-Gate B (2026-11-26):** **Partly answered by G-5 and G-6.** Checks expecting HA-02/HA-03, `SERVICE_IMAGES` or the WebP copy step are superseded (TC-29). The full list of superseded FEAT-003/FEAT-005 checks and QA's proposed FEAT-005 set still need planner confirmation.
- **QA-Q16 (spec section 5.4 against AC-01).** Section 5.4 says "the page keeps one `h1` and six descriptive `h2`s", but the opening already has the "Why businesses choose SAURIK IT" `h2`. QA reads this as six `h2`s in the lower sections, giving at least seven on the page. **Post-Gate B (2026-11-26):** **Answered (owner, 2026-11-26: "answer with the recommended options").** Six descriptive h2s in the lower sections, so at least seven on the page.

**Untestable or limited in this phase:**
- **AC-25, type C items.** These are N/A unless a type C image ships.
- **AC-25 item 8 (images blocked).** N/A for inline SVG (Gate B G-2); applies only if a raster or external image file ships.
- **AC-27 item 3 (metrics exclusion) and AC-28.** These are verified locally only. Field, live or deployed verification is out of QA scope.
- **AC-08, the send step.** This is verified up to the prepared draft only. Nothing is sent (P-10).
- **Screen-reader wording** (TC-21). This is a manual NVDA check. The automated proxy is the accessibility-tree names.

## Stage 6 QA verification (built), T-09: COMPLETE (round 1 2026-11-27, round 2 2026-11-29)

**Role:** QA Reviewer. **Status: complete (2026-11-29).** Round 1 (below) was paused partway through at the owner's request on 2026-11-27. Round 2 retests the DEF-01 and DEF-02 fixes, finishes the outstanding items, and gives the release recommendation; see "Round 2" and "Consolidated result" at the end of this section. Round 1 text is kept as the historical record. Evidence, scripts and JSON are in `docs/qa/feat-006-stage6/`. Every result is **local** (vite preview on 127.0.0.1) and comes from headless Chrome 158 over CDP.

**Builds under test**
- Flag on: `%TEMP%\saurik-f006-build`. QA served a byte-identical scratch copy on port 4196, because 4190 is on Node fetch's blocked-port list.
- Flag off: a snapshot of repo `dist/` served on 4195.
- Pre-change flag on: `%TEMP%\saurik-f006-before-on`, served on 4192.
- QA rebuilt both flag states from the current source in a scratch copy of the repo. Flag off was byte-identical to `dist/`. Flag on was byte-identical to `saurik-f006-build`, apart from the package files. Builds are deterministic and match the source.
- QA's scratch servers are stopped. To resume, re-serve the builds with `npx vite preview --outDir <dir> --port <p> --host 127.0.0.1`.

**Gates (scratch copy, `dist/` untouched)**
- `npm run build` exited 0 in both states: 17 pre-rendered routes with the flag off, and 17 plus `/homepage-preview` with it on.
- `npm test` exited 0 in both states ("Homepage preview checks passed (flag off/on)", `# fail 0`).
- Logs: `build-flag-{off,on}.log` and `npm-test-flag-{off,on}-tail.log`.

**Results so far**

| TC | Result | Evidence / note |
| --- | --- | --- |
| TC-01 | Passed | Checked at 5 widths plus SSR at 390 and 1440. Six sections, one `h2` each, exact order, `h3` items. The lower wrapper is the last block in `<main>` (`s1-results.json`). Observation: the next element after `<main>` is the shell's floating WhatsApp `aside` (pre-existing), then the footer. |
| TC-02 | Passed (pattern only) | All six labels are exact, visible, are `P` elements (not headings) and precede their `h2`. Section screenshots: `tc02-*`. The designer owns fidelity (T-08). |
| TC-03 | Passed | D-33 to D-36 are exact. 0 links, 0 digits (alt text included), 0 banned whole-word and 0 substring hits. |
| TC-04 | Passed | Ids, panel order and D-37/D-38 are correct. Accents are `rgb(36,86,166)` and `rgb(8,127,114)`. |
| TC-05 | Passed | 4 items, 7 links, exact hrefs, no trailing slash. Titles have no full stop; this matches the spec character counts (D-04 to D-07). |
| TC-06 | Passed | 6 items equal `SOFTWARE_CAPABILITIES` (`data-export.json`). `custom_apps` action. No Tripura or on-site wording. |
| TC-07 | Passed | 9 links × mouse and Enter at 390, 1024 and 1440. Path, hash and target are in the viewport, and no heading sits under the sticky header. At 390, the last two targets differ by 4 and 15 px between mouse and Enter because of the scroll clamp at the page end. |
| TC-08 | Passed | Residential CCTV is pre-selected and the company field can stay empty. The mailto draft was captured, not opened. The WhatsApp URL was prepared through a hooked `window.open` with `wa.me` blocked, so nothing was sent. The status says "Continue in your email app … Nothing has been sent by this website". Values are kept. |
| TC-09, TC-10, TC-11, TC-14 | Passed | Mouse and Enter at 390 and 1440. Every topic is in the `/contact` option list. S-6 is the only bare `/contact` link. D-23 is exact. The `/about` link opens the About `h1`. |
| TC-12 | Passed | The data matches. The `ol` is exposed as role `list` with 4 `listitem`s in Chrome's accessibility tree. Safari is untested. |
| TC-13, TC-15, TC-16, TC-18, TC-19 | Passed | D-42 is exact. No digits, quotes or raster images in S-4. 0 banned-term, "network", "48", `%`, emoji and product-link hits. Geography attribution holds. AMC and server wording hold. No old sector strings. |
| TC-20 | Passed | Inter Variable is the rendered face for every lower node (`CSS.getPlatformFontsForNode`). Canvas is `rgb(247,249,248)`. Edges are 16/16/24/32/112. Padding is 52 px on mobile and 88 px on desktop; 768 px uses 72 px (between the spec's mobile and desktop values; observation). The footer gap is unchanged from the pre-change build (main→footer 80 px, `tc20-footer-gap.json`). Extra panel border tints beyond the `#dce4e9` token are left to the designer. |
| TC-21 | **Failed (DEF-01)** | Everything else passed at 5 widths: Tab order, focus rings 3 px with ≥ 4:1 contrast, overflow 0, one `h1` and no skipped levels, pixel-sampled text contrast ≥ 6.15:1, D-39 names and WCAG 2.5.3. NVDA pass not run. |
| TC-22 | Run A passed. Run B mostly done | Run A: 16 actions × 5 widths with no overlap. Run B: the bubble never covered the S-6 action at any width. The TC-29 1440 sample did not finish, and the "bubble-first" scenario never showed the bubble; this needs re-investigation (`s6-run-22.log`). |
| TC-23 | Passed | Checked at 360 and 1440 with no JS, reduced motion and the font blocked (fallback Segoe UI). Content is never hidden. Rise animations still occur with the font blocked, as allowed by QA-Q4. |
| TC-24 | Passed, with observations | One 200 ms `translateY(16px)` transform-only rise per section, opacity 1, no replay, CLS ≤ 0.01. Observations: (1) The rise is triggered by the `.wrap` element, so on sections with top padding it starts about 88 px after the section's first pixel. (2) A hash load or mid-page reload always smooth-scrolls through the shell's `ScrollToTop` (pre-existing), so the target section rises on arrival. Technical design (approved at Gate B) explicitly accepts this, and AC-24 item 3 is not violated. |
| TC-25 | Passed | Register IL-01 to IL-06 is complete. Names and captions match D-43. IL-06 is `aria-hidden`. No raster images and no HA-02/03 requests. The visual review of `tc25-contact-sheet-1440.png` found nothing prohibited. |
| TC-26 | Passed (lower sections) | 0 lower-section image requests, throttled and unthrottled. Inline SVG totals 10,117 B (largest 2,120 B). Observation: the page also requests `fonts.googleapis.com` and `fonts.gstatic.com`. This is pre-existing: the same link is in the pre-change builds. |
| TC-27 | Passed | `<main>` hashes: flag off has 0 of 20 differences; flag on differs only in the two preview files (`tc27-hash-diff.json`). QA independently re-hashed the pre-change copies, and they equal the baseline. The flag-off build has no preview output or new FEAT-006 strings. `noindex` and canonical `/` are present. The sitemap excludes the preview. All 18 routes are crawlable without JS. The metrics count is in `s6-results-12-25-26-27-33-02.json` (still to be reviewed). |
| TC-30, TC-31 | Passed | Checked at 390 and 1440. Without `IntersectionObserver`, and after observers disconnect mid-scroll, every section reaches its final state. Find-in-page, Tab without scrolling, Back navigation and print all pass. The PDF `tc31-e-print-1440.pdf` is not yet reviewed by eye. |
| TC-32 | Passed (step 1) | Every lower node renders in InterVariable at 5 widths. Step 3, the cmap check, is untested. |
| TC-33 | Passed, except DEF-01 | 200% zoom, 320 px reflow and text spacing: no overflow and no clipped or overlapping glyphs. The only box overlap is DEF-01. In forced colours, labels, division text, S-6 text and the focus ring are visible. Illustrations are hidden, as approved in design.md line 218. |
| TC-34, TC-35 | Passed | SSR equals hydrated text, links and alt text. No hydration warnings. The `.html` alias is identical. "Agartala" appears once, in S-5. Preview and `/` metadata are unchanged. |
| TC-17 | **Untested** | `npm test` passes. The mutation proof has not been run. |
| TC-28 | **Untested** | The LCP comparison (pre-change vs post-change) has not been run. |
| TC-29 | **Untested** (step 3 partly passed) | The FEAT-003 and FEAT-005 regression re-runs have not been done. The nudge never covered hero actions or cards at 360 to 1024. |

**Defects**
- **DEF-01 · Major · S-2 item-title links: effective target 38 px and focus ring over the description (AC-21 item 2, QA-Q10).**
  - **Where:** all 10 item-title links in S-2 (4 infrastructure, 6 software), at every width.
  - **Cause:** `.lower-item__line { margin-top: -6px }` (`HomepagePreview.css` line 357, copied from `mockup.html` line 128) pulls the description line up into the 44 px link box. The later `<p>` wins the hit test for the bottom 6 px.
  - **Measured:** the effective hit height is 38 px (`tc21-hitarea.json`, elementFromPoint sampled every 1 px).
  - **Visible effect:** the 3 px focus ring (offset 4) is drawn through the first line of the description (`tc21-focus-1440-agentic-crop.png`).
  - **Still passing:** WCAG 2.5.8 (24 px) is met.
  - **Route:** the designer to approve the spacing fix, then the developer to implement it. Retest TC-21 and TC-33.

**Still to do (round 1, now superseded by round 2):** TC-17 mutation proof, TC-28 LCP (5 interleaved runs), TC-29 regression re-runs, TC-22 run B re-check of the bubble-first scenario and TC-29 step 3 at 1440, a manual NVDA pass, a review of the metrics and print evidence, the TC-32 cmap check, then the release recommendation.

### Round 2 (2026-11-29): DEF-01/DEF-02 retest, outstanding items, recommendation

**Role:** QA Reviewer (separate agent). Every result is **local**: `vite preview` on 127.0.0.1, headless Chrome 158 over CDP, fresh profile per launch. Nothing is mocked except the FEAT-005 TC-21 chat harness, which reuses the FEAT-005 local `api/chat.js` handler with the provider keys removed. No live results. Evidence: `docs/qa/feat-006-stage6/r2-*`.

**Builds under test**
- **Flag on, post-fix:** `%TEMP%\saurik-f006-build-r2`, served on :4197. QA diffed it against the round 1 build `saurik-f006-build`: the only differing file is `homepage-preview/preview.css`, and the diff is exactly the DEF-01 rules (designer decision under T-08) plus the DEF-02 move of `.lower-chip:active` and `.lower-cta:active` after the `@media (hover: hover)` block. `preview.css` is byte-identical to `src/components/HomepagePreview.css`. The HTML and JS bundles are unchanged.
- **Flag off:** repo `dist/`. It is byte-identical to the round 1 flag-off snapshot (`diff -r`). QA served a scratch copy on :4195; `dist/` was not modified.
- **Pre-change flag on (P-02):** `%TEMP%\saurik-f006-before-on`, served on :4192.
- QA's scratch servers on 4192, 4195 and 4197 are stopped.

**Gates.** `npm.cmd test`, flag off, run in a scratch copy of the repo (`node_modules` junctioned, repo untouched): exit 0, all 13 scripted suites plus `node --test` (`# fail 0`); log `r2-npm-test-flag-off.log`. The FEAT-006 suite (`verify_homepage_preview.cjs`) passes in both flag states, with the r2 build swapped in as `dist/` for flag on (`r2-tc17-mutations.json` controls). QA did not re-run `npm.cmd run build`: the coordinator reports exit 0 in both states, and QA verified the r2 output by diff instead.

**Round 2 results per TC**

| TC | Round 2 result | Evidence / note |
| --- | --- | --- |
| TC-21 | **Passed** (DEF-01 retest). NVDA **Untested**. | 5 widths × Inter and font blocked (Segoe UI fallback). Real Tab (16 stops, all in the lower wrapper, each `:focus-visible`, focus changed on every key). Names match D-39. The ring is `solid 3px #224c88` offset 4, and `#9fd9cf` on S-6. Effective hit height: 44–45 px for all 16 links; previously 38 px on the 10 item titles. 0 links are covered by another element. Pixel diff of focused vs blurred captures: ring to own description glyphs ≥ 3.5 px (Inter) and ≥ 4.5 px (fallback); was −8.25 px. Previous description glyphs to ring ≥ 9.25 px. The ring top sits 6–7 px above the item top, crossing the hairline divider, as accepted in the designer decision. Overflow 0. (`r2-tc21-results.json`, `r2-tc21-ink.json`, `r2-tc21-ink-*.png`.) |
| TC-33 | **Passed** (DEF-01 retest) | 200% zoom at 1280×800, 320 px reflow, and WCAG 1.4.12 text spacing at 390 and 1440: overflow 0, **0 overlapping boxes** (was 20, all S-2 title vs description), 0 clipped. Forced colours at 390 and 1440: labels, division text, S-6 text and focus ring are visible; illustrations hidden as approved (`r2-s6-results-33.json`, `r2-tc33-*.png`). |
| DEF-02 retest | **Passed** | Real mouse: hover, then press-and-hold with the pointer still over the control, click navigation cancelled. 5 widths: chip pressed `rgb(224,235,252)` (#e0ebfc), S-6 pressed `rgb(220,239,233)` (#dcefe9), each different from hover (#edf3fd / #e8f3f0). Panel actions unchanged (#e0ebfc / #dcefe9 plus accent border). S-6 and actions `translateY(1px)`. Reduced motion (390, 1440): same fills, transform `none`. 35/35 checks (`r2-def02-results.json`, `r2-def02-*-pressed-*.png`). |
| TC-27 | **Passed** (re-taken) | `hash-main.cjs` on repo `dist/` and on r2: flag off differs from the P-02 baseline in **0 of 20** files. Flag on differs only in `homepage-preview.html` and `homepage-preview/index.html` (29,823 → 39,816 bytes), identical to round 1 (`r2-hash-flag-{off,on}.json`, `r2-tc27-hash-diff.json`). Metrics evidence reviewed: the preview made 0 `/api/metrics` requests and 0 beacons. The flag-off `/` control with the same consent did request `/api/metrics`, so the counter would have seen that traffic. |
| TC-20 | **Passed** (spot re-check, 5 widths) | The `h1` and six lower `h2` edges are 16/16/24/32/112. Overflow 0. Canvas `rgb(247,249,248)`. 30 S-2 text nodes render only "Inter Variable" (`CSS.getPlatformFontsForNode`). The DEF-01 rules are live. S-2 panels are 880 / 1034.2 (360), 863.7 / 1020.8 (390), 868.5 / 1015.7 (768), 1071.3 (1024) and 970.3 (1440), equal to the designer's predicted values. main→footer gap 80 px (`r2-tc20-24-results.json`). |
| TC-24 | **Passed** (spot re-check, 5 widths) | Exactly one WAAPI rise per section entering after load (S-2: 1), `translateY(16px)` → `none`, 200 ms, no opacity. S-1 is not animated at 768, where it is in view at load. 0 running after 1 s. No replay on scrolling up and down. CLS ≤ 0.0003. |
| TC-22 | **Passed** (run A re-check + run B corrected) | **Run A** (nudge suppressed), 5 widths: 16/16 actions centred, 0 intersect the WhatsApp control or AI launcher, and `elementFromPoint` = the action (`r2-tc22-runA-results.json`). **Run B:** round 1's "bubble-first" never showed the bubble because the launchers, and so the nudge, only reveal after the visitor scrolls (`revealed = isOpen || scrolledOrStatic`); round 1 waited at scrollY 0, a harness gap. Round 2 runs two scenarios. "Near": the S-6 action is just below the fold, wait for the bubble, then scroll 20 px steps to the centre. "Far": the bubble appears at 300 px, then scroll 120 px steps. The bubble was shown in both scenarios at every width (in "far" at 360 and 390 it appeared during the scroll). It **never intersected the S-6 action**: it expires when the action, a `data-nudge-avoid` element, reaches it. `elementFromPoint` = the action whenever fully in view (`r2-tc22-results.json`, `r2-tc22-B-*.png`). Observation: at ≤768 in "near", the bubble intersected the `/about` link (outside the G-4 avoid list, same class as stage 5 O-2). |
| TC-17 | **Passed** | Step 1: suite passes in both states (controls). Step 2: covers FR-07 topics, FR-12 exports (deep-equal incl. sources), FR-13 no-literal checks, FR-14, the AC-15 banned list, and register fields. **Step 3 mutation proof** (scratch copy only; each file restored and verified): (a) JSX literal fails; (b) "Northeast" fails; (c) location source deleted fails (and the software-geography source); (d) topic `bogus` fails; (e) register field removed fails (shared default `author`; IL-01 `permittedUse`); (f) title retyped with drift fails. All in **both flag states**. Extra probes: **(a2)** English text next to a JSX expression (`{label} Read more here`) **passes undetected**, logged as DEF-03. **(f2)** an identical retype is an equivalent mutant: it renders the same, and any later divergence from `SOFTWARE_CAPABILITIES` is caught by the deep-equal; observation only. **Step 4:** independent search of `HomepageLower.jsx` and `HomepageLowerIllustrations.jsx` finds 0 copy literals; the only hits are cross-quote spans over imports and SVG attributes (`r2-tc17-mutations.json`, `r2-tc17-mutate.cjs`). |
| TC-28 | **Passed** (local) | FEAT-005 "How to measure AC-08" method unchanged (`r2-tc28-load.cjs`, copied from `feat-005-stage6/tc08-load.cjs`): 390×844 DPR 2, mobile, cache off, 150 ms latency, 180,000 B/s, fresh profile per run, interleaved, 5 runs each. LCP pre 1124/1252/1204/1076/1116, post 1220/1292/1160/1104/1248; **median delta +96 ms (≤ 100)**. LCP element is the hero text `H1#preview-hero-title` in all 10 runs. CLS 0.00076 in every run (pre and post). Full-scroll pass: 5 post runs, CLS 0.00076. Origins: none new (127.0.0.1 plus the pre-existing fonts.googleapis.com / fonts.gstatic.com). One request type removed (HA-02 WebP, per G-6). `dependencies`, `devDependencies`, scripts and `package-lock.json` are identical to the P-02 copy (`r2-tc28-deps.json`). JS/CSS +10,466 B gzip (the lower-section module; no budget set). **Observation:** +96 ms is close to the limit, and run-to-run spread is about 200 ms. A second interleaved set, for observation only, gave pre 1176 / post 1164 median, **−12 ms** (`r2-tc28-results-set2.json`), so the delta is within noise. |
| TC-29 | **Passed** (with supersession and harness notes) | **Step 1, FEAT-003 AC-09 to AC-21** (`r2-tc29-f003.cjs`, browser parts re-implemented; no FEAT-003 scripts were preserved): 67 checks pass at 5 widths. They cover the `h1`/intro, two actions (names, hrefs, equal size, blue/teal), two cards (names, hrefs, no nested controls, aria-hidden svg, ≥ 44 px), the strip, the Why `h3`s before `#service-paths`, no skipped heading, overflow 0, Tab order action 1 → action 2 → card 1 → card 2 with visible focus, launchers not covering actions or cards, both actions in the first 360×640 viewport, edges (h1 / Why h2 / logo / `#service-paths-heading` = 16/16/24/32/112, Inter Variable, canvas), all 4 links by mouse and Enter at 390 and 1440, and AC-16 with no JS and with reduced motion (360, 1440). One harness check failed at 768 ("actions visually above cards"). QA had wrongly treated < 1024 as narrow. At 768 the hero is two-column, with cards in the right column, which is AC-11's wide layout. Geometry is identical on the pre-change build, so this is not a defect. Static AC-09, 12–15 and 19 are covered by the FEAT-006 suite flag-on control; AC-20/21 by the TC-27 hashes (`/` and `/hardware` unchanged). **Step 2, FEAT-005 TC-01, 03, 05, 06, 10, 11, 17, 20, 21, 28:** all pass, re-run from isolated copies in `r2-tc29-f005/` (originals untouched). Harness notes: FEAT-005 TC-28 needs `F005_HIDE_SCROLLBARS=1`, as its header states; the first run without it failed only on scrollbar width. FEAT-005 TC-17 and TC-20 use fixed scroll depths (600 px at 360, 400 px at 390) that no longer qualify **on the pre-change build or on r2**: the FEAT-005 pause control sits in the bubble zone. This is identical on both builds (`r2-tc29-zone-probe.cjs`), so it is not a FEAT-006 regression. Re-run at 700 / 500 px (the depths at which r2 TC-10 got the bubble): all pass. TC-20 includes case b (headed tab switch). TC-10 at 360/390 passes on the QA-Q4 deferral reading, as in FEAT-005. **Step 3:** with the nudge eligible, 5 widths, start at 120 and 300 px. At 768, 1024 and 1440 the bubble was shown (28/48 samples, hero in view) and never intersected hero actions or cards. At 360 and 390 the bubble does not appear at those depths, so step 3 holds trivially there. Superseded: nothing beyond G-5/G-6 items already recorded in round 1. |
| TC-31 (e) | **Passed** (print re-take) | r2 print media at 1440: six sections displayed, opacity 1, transform none (`r2-tc31-print.json`, `r2-tc31-print-1440.pdf`). The PDF could not be rasterised locally (no poppler), so the visual review used print-media screenshots at the Letter page width (816 px) and 1440 (`r2-tc31-printmedia-*.png`). All six sections' text is present and legible, with no overlap. S-2 items read correctly after the DEF-01 change. Illustrations are hidden. Round 1 PDF superseded. |
| TC-32 | **Passed** (step 3 done) | cmap check with no new dependency: WOFF2 parsed by hand plus Node brotli (`r2-tc32-cmap.cjs`). `homepage-preview/InterVariable-latin.woff2` maps 240 code points. The lower wrapper's SSR text (5,036 chars incl. alt/aria-label/title and SVG text) uses 60 distinct code points, including U+2014 (—), `'` and `&`. **0 missing** (`r2-tc32-cmap.json`). |
| NVDA pass (TC-21 manual) | **Untested** | No screen reader available to QA in this environment. |

**Harness defects found and fixed in round 2 (no product impact).** (1) Round 1 TC-22 "bubble-first" never scrolled, so the nudge could not reveal. (2) A `Page.addScriptToEvaluateOnNewDocument` suppression script registered for run A stays on the tab for later navigations, so it suppressed the nudge in the first run B attempt. Those lines are labelled invalid in `r2-tc22-runA-run.log`, and the script is now removed after run A. (3) `Storage.clearDataForOrigin` while the previous page is still open lets that page re-write the nudge record. The harness now navigates to `about:blank` first, and each load asserts that the nudge storage is empty.

### Consolidated result (rounds 1 and 2)

- **Passed:** TC-01 to TC-35 (TC-02 pattern only; TC-12 Chrome only; TC-23 and TC-30 from round 1, unaffected by CSS-only S-2 spacing; TC-34 and TC-35 from round 1, `<main>` HTML unchanged in r2), and the DEF-02 retest.
- **Failed:** none.
- **Blocked:** none.
- **Untested:** the NVDA + Chrome pass (TC-21 manual); Safari list semantics (TC-12); Firefox, Safari, real touch devices and `hover: none` pressed rendering; mobile platform fonts; live (deployed) behaviour, which is outside QA authority; and Amendment V1 (not built).

**Defects**

| ID | Severity | Status | Route | Summary |
| --- | --- | --- | --- | --- |
| DEF-01 | Major | **Closed: fixed and retested 2026-11-29** | Designer (decision) → developer | S-2 item-title links: hit area 38 px and focus ring over the description. Now 44–45 px; ring ≥ 3.5 px clear of the description glyphs; 0 TC-33 overlaps. |
| DEF-02 | Low | **Closed (QA retest passed 2026-11-29)**; designer's fidelity recheck is theirs | Developer | Pressed fills of CCTV chips and the S-6 button showed the hover fill. Now #e0ebfc / #dcefe9 while hovered. |
| DEF-03 | Low | **Closed 2026-11-29: fixed by the coordinator as developer; QA retest passed in T-V1-19 (repro fails the suite in both flag states, `docs/qa/feat-006-v1-stage6/tc20-mutations.json`)** | Developer (test hardening) | The FEAT-006 no-JSX-literal assertion (`test/verify_homepage_preview.cjs`, regex `/>[^<>{}]*[A-Za-z][^<>{}]*</` on `HomepageLower.jsx`) skips any text run that also contains `{…}`. Repro, in a scratch copy: change `<p className="lower-label">{label}</p>` to `<p className="lower-label">{label} Read more here</p>` and run `node test/verify_homepage_preview.cjs`. **Expected:** fail (AC-17 item 1, "none is a JSX literal"). **Actual:** "Homepage preview checks passed" in both flag states. The current source has 0 such literals (TC-17 step 4), so no user impact. Suggested: strip `{…}` expressions before the text test, or assert on JSX text children via a parser. |

**Release recommendation for Gate C (preview-only context): GO.**
- **Basis:** every TC is passed, and both open defects from stage 5 and stage 6 are closed.
- **Isolation:** flag-off output is byte-identical to the P-02 baseline (0 of 20 `<main>` hashes differ), and only the two preview files change with the flag on. The preview stays `noindex`, canonical `/`, out of the sitemap, and excluded from metrics.
- **Budgets:** LCP is within budget (+96 ms on set 1, −12 ms on a repeat set), CLS ≤ 0.001, no new dependencies or origins, and no FEAT-003 or FEAT-005 regression.
- **Conditions and risks for the owner:**
  1. NVDA, Safari, Firefox and real-device checks are untested.
  2. DEF-03 is a Low test-coverage gap and can be fixed after the decision.

**DEF-03 fix (coordinator acting as developer, 2026-11-29).** `test/verify_homepage_preview.cjs` now strips innermost `{expressions}` (repeatedly, never across nested JSX) before the no-literal regex. Evidence: the current source passes; the QA repro (`{label} Read more here` on the S-1 label) fails with "HomepageLower.jsx must contain no JSX text literals" (source restored afterwards). `npm.cmd test` exits 0 with the flag off and on, and `npm.cmd run build` exits 0 in both states (`dist/` restored to flag off). Source code and built CSS are unchanged, so no other TC is affected. Independent QA retest of the repro is still open.
  3. At ≤768 the nudge bubble can sit over mid-page S-2 or About links for up to 20 s (designer O-2; QA TC-22 observation). This is accepted Q-4 behaviour; only the S-6 action is avoided.
  4. Amendment V1 (S-6 video) is not built and is not covered by this recommendation.
  5. This is not a production release recommendation. Any production rollout still needs FEAT-003 T-09 and separate owner authorization, and QA has not deployed anything.
