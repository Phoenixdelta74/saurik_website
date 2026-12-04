# FEAT-005 — Living background and AI assistant nudge

**Status:** Approved at Gate A by the owner on 2026-11-25 (recommended answers to Q1–Q5; see task.md T-01).
**Role:** Product Planner, 2026-11-25
**Related documents:** [Task checklist](task.md) · [FEAT-003 spec](../homepage-redesign/spec.md) (read-only dependency) · [FEAT-003 DEF-08 floating-control specification](../homepage-redesign/task.md#def-08-design-specification) (read-only dependency) · [design.md](../../design.md)

## Owner brief (verbatim, 2026-11-25)

> "can we add some swirling element animation that looks super smooth or any other design which actually gives the vibe that the website is living and breathing in the background or anyother places. Also the people should utilize the AI bot once they arrive - hence when someone opens the website there should be some flashing or pop out or something else I dont know you decide that we can have ?"

The owner delegated the choice of treatment. This spec proposes one. The owner approves or changes it at Gate A.

## Goal

1. **Living background.** Make the homepage feel calm and alive through slow ambient motion behind the content. The motion must not compete with the content, slow the page, or reduce readability.
2. **AI assistant nudge.** Get more first-time visitors to try the AI assistant. A polite, one-time invitation next to the existing chat launcher offers a few grounded starter questions.

**Why not flashing:** Flashing content can fail WCAG 2.3.1 (Three Flashes) and 2.2.2 (Pause, Stop, Hide). It also reads as spam and conflicts with the FEAT-003 DEF-08 decision of no infinite animations on floating controls. This spec uses a short pulse and a small speech bubble instead.

## Audience and journeys

| Visitor | Need | Expected journey |
| --- | --- | --- |
| First-time business or home visitor on a phone | Understands the offer quickly and gets a simple way to ask a question | Reads the hero, which has a soft moving background, and scrolls. A few seconds later a small bubble next to the AI launcher says what they can ask. They tap "Do you install CCTV at home?", the chat opens, and they get a grounded answer. |
| Desktop visitor comparing providers | Reads without distraction | Sees slow ambient motion in the hero. The bubble appears once and they dismiss it with the close button or Esc. It does not come back on later visits during the re-show window. |
| Keyboard or screen-reader user | Can use the page without being interrupted | The screen reader announces the bubble once, politely. Focus does not move. The visitor can Tab to the suggestions or press Esc to dismiss. |
| Visitor who prefers reduced motion | No unnecessary motion | Sees a static background composition and a bubble that appears without animation or pulse. |
| Returning visitor | Is not nagged | Does not see the bubble again within the re-show window, or at all after opening the chat. |

## Taxonomy of truth

### Verified facts (inspected in the repo on 2026-11-25)

- **F-1.** The preview route uses a compact AI launcher (`CompactChatLauncher` in `src/components/PreviewFloatingControls.jsx`). Per DEF-08, the launcher is **hidden while `scrollY ≤ 48`**. It fades in after scrolling and plays one 2-iteration ring pulse on first reveal. It has no infinite animations.
- **F-2.** On `/` and every other route, the default launcher in `src/components/ChatWidget.jsx` already runs **infinite** `animate-ping`, `animate-pulse`, `animate-spin` and `animate-bounce`. It also shows an always-on "AI Voice & Chat • Talk or Ask" pill at ≥640 px. Adding a nudge there would stack attention effects on a launcher that already pulses all the time.
- **F-3.** The chat already has quick-topic buttons. They send the question immediately (`handleQuickQuestion`, `ChatWidget.jsx` around line 488). It records `chat_opened` and `first_question_sent` through `window.siteMetrics`.
- **F-4.** `api/_lib/publicFaq.js` returns fixed, pre-written answers when the visitor's first message exactly matches an entry title in English. Examples of `general` titles are "Do you install CCTV at home?", "Do you build custom software?", "Can you service my server?" and "Do you offer computer servicing?". These answers do not depend on an LLM provider.
- **F-5.** AMC is recorded as an offering in `src/data/hardwareData.js` (`amc: { offered: true, publishedTerms: null }`). It is **not** in the assistant's grounding (`src/data/chatContext.js`, `api/_lib/publicFaq.js`). An AMC question would currently reach the LLM without grounded facts.
- **F-6.** `public/site-metrics.js` is opt-in. It is disabled under GPC and DNT, and **disabled on `/homepage-preview`**. `api/metrics.js` accepts only an allow-list of events (`page_view`, `cta_clicked`, `chat_opened`, `first_question_sent`, `answer_delivered`, `lead_form_started`, `lead_submitted`). There is no consent banner. Visitors opt in only through the Privacy page or the footer link.
- **F-7.** `design.md` asks for brief transitions of about 150–220 ms, no autoplay carousels, and essential content that stays visible if animation fails.
- **F-8.** FEAT-003 Amendment A1 is being built on `/homepage-preview` now. It replaces the hero scene with company-first content and cards. Release of the preview to `/` is still the owner's open decision (FEAT-003 T-09).

### Assumptions (low risk, reversible; the architect may revise them at Gate B)

- **A-1.** The background is CSS-only: pre-blurred radial-gradient shapes animated with `transform` and `opacity`. It uses no canvas, WebGL or new npm dependency.
- **A-2.** The nudge state lives in one `localStorage` key that holds only a timestamp and an outcome. There is no identifier and no personal data, so no change to the Privacy page is needed. The architect confirms this.
- **A-3.** Starter questions use exact `general` titles from `publicFaq.js`, so their answers are fixed and grounded (F-4).
- **A-4.** Selecting a starter question opens the chat and **sends** the question, matching the existing quick topics (F-3). The brief said "pre-filled"; Q4 asks the owner to choose.
- **A-5.** FEAT-005 is built after FEAT-003 A1 lands, so the two do not edit `HomepagePreview.jsx` and its CSS at the same time.

### Decisions needing the owner (Gate A)

See [Owner questions](#owner-questions-for-gate-a). Q1 (scope), Q2 (measurement), Q3 (the WCAG 2.2.2 approach for continuous motion), Q4 (copy and suggestion behaviour) and Q5 (re-show policy) are business or risk decisions. The planner has not decided them.

## Proposed treatment

### A. Living background ("aurora")

- 2 or 3 large, soft, blurred colour fields sit behind the hero, in tints of the division tokens: blue `#2456A6` and teal `#087F72`, optionally with a pale cyan. They sit over the `#F7F9F8` canvas.
- Each field drifts and swirls slowly on its own loop of 20–40 s, with offset timings so the pattern never visibly repeats. Motion is limited to translate, rotate, scale and opacity.
- The overall impression is a slow breath. There are no sharp edges, no fast movement, no flashes and no particles.
- Below the hero, the page stays as it is. The background stops where the hero ends, with a soft fade into the canvas.

### B. AI assistant nudge

- **Trigger:** The bubble appears once, at least 6 s after page load. It needs the AI launcher to be revealed (the visitor has scrolled past 48 px, per DEF-08), and the bubble's area must be clear of the hero actions and cards.
- **Pulse:** A soft ring pulses around the launcher for at most 3 cycles, then stops. All nudge motion finishes within 5 s.
- **Bubble:** A small speech bubble next to the launcher, with proposed copy "Hi! Ask me about CCTV, computers, servers or software." It has a close button and 3 suggestion buttons:
  1. "Do you install CCTV at home?"
  2. "Do you build custom software?"
  3. "Can you service my server?"

  All copy is proposed and needs the owner's confirmation (Q4). AMC is left out until it has a grounded answer (F-5).
- **The nudge never** opens the chat by itself, plays audio, starts the voice agent, requests the microphone, or moves focus.

## Scope

**In scope (proposed for this release; subject to Q1):**

- The living background behind the hero of `/homepage-preview` only.
- The assistant nudge on `/homepage-preview` only.
- Reduced-motion, JavaScript-disabled, forced-colours, print, storage-unavailable and chat-failure behaviour for both.
- Copy defined in `src/data/`.

**Deferred:**

- Site-wide nudge. It first needs either the site-wide DEF-08 launcher (FEAT-004) or the removal of the infinite pulses on the default launcher (F-2). Suppression on `/contact` and during form focus becomes testable in that phase (AC-23).
- The background on the homepage's final enquiry band. That section is shared with `/`, and the `/` `<main>` hash must not change (FEAT-003 AC-20).
- The background on other pages.
- New analytics events (see Q2).
- An AMC starter question, until an owner-approved, grounded AMC answer exists.
- A/B experiment setup and production rollout.

**Out of scope (will not do):** Flashing or strobing effects. Auto-opening the chat. Autoplaying audio or voice. Modal pop-ups on arrival. Exit-intent pop-ups. Canvas, WebGL or 3D libraries.

## Functional requirements

| ID | Priority | Requirement |
| --- | --- | --- |
| FR-01 | Must | Render a decorative background layer behind the preview hero content. It is `aria-hidden="true"`, does not receive pointer events, and never sits above text or controls. |
| FR-02 | Must | Animate the layer with 2–3 soft colour fields in blue and teal tints. Each loop is 20–40 s, uses easing with no visible jump at the loop seam, and animates only compositor-friendly properties (`transform`, `opacity`). |
| FR-03 | Must | Pause the background when the hero is fully outside the viewport or the tab is hidden, and resume when it returns. |
| FR-04 | Must | Show a static resting composition under `prefers-reduced-motion: reduce`, and when JavaScript has not run or has failed. Do not render the layer under `forced-colors: active` or in print. |
| FR-05 | Must | Comply with WCAG 2.2.2 for any motion that lasts more than 5 s, using the approach the owner chooses in Q3. Recommended: a visible, keyboard-operable "Pause background animation" toggle that is remembered in this browser. |
| FR-06 | Must | Show the nudge at most once per page load, and only when all of these hold: at least 6 s have passed since load, the AI launcher is revealed, the tab is visible, the chat and the WhatsApp popover are closed, no text field has focus, the bubble would not intersect the hero actions or cards, and the re-show policy allows it (Q5). If a condition is unmet when the delay ends, defer the nudge until all are met during the same page visit. |
| FR-07 | Must | Run a launcher ring pulse of at most 3 cycles. All nudge animations finish within 5 s of the bubble appearing. Under reduced motion, there is no pulse and no transition. |
| FR-08 | Must | The bubble shows the approved message, a close button, and 2–3 suggestion buttons. All its text comes from a module in `src/data/`, and each suggestion is an exact `general` title in `api/_lib/publicFaq.js`. |
| FR-09 | Must | Selecting a suggestion opens the chat on the Chat tab, not Voice, and then sends the question (or pre-fills it, per Q4). The bubble is removed and the outcome is recorded as engaged. |
| FR-10 | Must | The close button and Esc dismiss the bubble, unless another popover or the chat dialog is open, in which case Esc goes to that first. If focus was inside the bubble, it returns to the launcher. The outcome is recorded as dismissed. |
| FR-11 | Must | The bubble hides itself, recorded as shown, after 20 s without interaction. It also hides when the visitor scrolls back to `scrollY ≤ 48` or more than one viewport height further, opens the chat or the WhatsApp popover, or focuses a text field. Hovering or focusing inside the bubble pauses the 20 s timer. |
| FR-12 | Must | Expose the bubble to assistive technology as a polite status announcement, once. Use no `role="alert"` and no dialog semantics, and do not move focus. While the bubble is visible, its controls follow the launcher in tab order. |
| FR-13 | Must | Store the nudge state (time and outcome) so the re-show policy works across visits. If storage is unavailable, fall back to once per page load. Opening the chat by any means also counts as engaged. |
| FR-14 | Must | Never auto-open the chat, play audio, call `/api/tts`, start speech recognition, or request microphone permission as part of the nudge. |
| FR-15 | Must | Keep FEAT-005 output to the preview route. `/` and every other route are unchanged, and the default build emits no preview output. |
| FR-16 | Should | Use the designer's geometry so that the bubble is attached to the launcher, fits within 360 px, and leaves the WhatsApp launcher clear. |
| FR-17 | Could (later phase) | Site-wide nudge with suppression on `/contact` and during form focus (AC-23), after Q1 and FEAT-004. |

## Non-functional requirements

| ID | Requirement |
| --- | --- |
| NFR-01 Performance | The LCP element stays a hero text element. Median LCP over 5 runs is no more than 100 ms above the pre-change preview baseline under the same throttling as FEAT-003 TC-04 (390 px, 2× density, 150 ms latency, 180 KB/s). CLS is at most 0.01. No new network requests and no new npm dependency. Added compressed CSS and JS together are at most 6 KB. |
| NFR-02 Smoothness and CPU | No per-frame JavaScript: no `requestAnimationFrame` loop and no scroll-driven style writes beyond the existing DEF-08 reveal hook. Animated properties are limited to `transform` and `opacity`. After the first 2 s idle, there are no recurring Layout events. |
| NFR-03 Readability | All hero text keeps at least 4.5:1 contrast (3:1 for large text), and focus indicators at least 3:1, against the background at every sampled frame. |
| NFR-04 Accessibility | WCAG 2.2 AA, including 2.2.2, 2.3.1 (no flashing), 1.4.13 (dismissible), 2.1.1, 2.4.3 (no focus theft), 2.4.11 (focus not obscured), 2.5.8 and the project's 44 px target size, and 4.1.3 (status messages). |
| NFR-05 Truthfulness | Nudge copy makes no claims about response times, availability (such as "24/7" or "instant"), metrics, guarantees or outcomes. It uses no emoji and only offerings grounded in `src/data` and `publicFaq.js`. |
| NFR-06 Privacy | The stored state contains no identifier and no personal data. Under GPC, DNT or no consent, metrics behaviour is unchanged. The preview keeps its metrics exclusion unless the owner decides otherwise in Q2. |
| NFR-07 Isolation | Flag-off build output is unchanged. `npm.cmd test` and `npm.cmd run build` pass, with 17 pre-rendered routes in the default build. |

## Acceptance criteria

All criteria run on the **built** preview (`HOMEPAGE_PREVIEW=true` build, served locally) unless stated otherwise. Widths are 360×640, 390×844, 768×1024, 1024×768 and 1440×900. "Intersects" means the rectangles overlap by more than 1 px. "Fresh state" means `localStorage` and `sessionStorage` are cleared before load.

### US-01 Living background

**As a** visitor, **I want** the homepage to feel calm and alive, **so that** SAURIK IT comes across as modern and cared for, without distracting me from the content.

| AC | Given | When | Then |
| --- | --- | --- | --- |
| AC-01 | The preview has loaded at 1440 and 390, motion is allowed, and the page has hydrated | The hero is inspected | A background layer sits behind the hero content. It has `aria-hidden="true"` and `pointer-events: none`, and contains 2 or 3 colour fields. `getAnimations()` on the layer shows running animations, each with a duration of 20–40 s and infinite iterations. Their keyframes change only `transform` and/or `opacity`. A hit test at the centre of each hero link and card returns that link or card, never the layer. |
| AC-02 | AC-01 holds and the hero is in view | A 10 s DevTools performance trace is recorded after a 2 s settle | There are no `requestAnimationFrame` callbacks or timers from FEAT-005 code, no recurring Layout events, and no long tasks (>50 ms) attributable to the background. |
| AC-03 | Motion is allowed, at each spec width | Each background animation's `currentTime` is set to 0%, 25%, 50% and 75% of its duration, and the composited background behind each hero text element is sampled | Contrast is at least 4.5:1 for normal text (the H1 needs 3:1 if large) and at least 3:1 for the focus outline of each hero link. |
| AC-04 | Motion is allowed and the background is running | (a) The visitor scrolls until the hero is fully above the viewport. (b) The visitor scrolls back. (c) The tab is hidden and then shown again. | (a) Within 1 s, every background animation has `playState` "paused". (b) The animations are "running" again. (c) They are "paused" while the tab is hidden and "running" after it is shown. |
| AC-05 | `prefers-reduced-motion: reduce` is emulated | The preview loads and is observed for 10 s | The background layer shows a static composition. `getAnimations()` on the layer is empty at all times. AC-03 contrast holds on the static frame. No pause control is shown, because nothing moves. |
| AC-06 | JavaScript is disabled, or `/assets/*.js` is blocked | The preview loads at 360 and 1440 | The hero is fully readable over a static background or the plain canvas. No background animation runs. Both hero actions and both cards navigate correctly. CLS is at most 0.01. |
| AC-07 | Motion is allowed. Applies if Q3 is answered with option A (recommended); if Q3 is answered with option B, AC-07b replaces it. | The visitor uses the keyboard to reach the "Pause background animation" control and activates it with Enter or Space, then reloads | The control is visible, at least 44×44 px, and has a visible focus ring. Its accessible name reflects its state (`aria-pressed`). After activation, all background animations are "paused". After reload, they stay paused until the control is activated again. The control does not intersect the hero actions, the cards or the floating launchers at any spec width. |
| AC-07b | Motion is allowed. Applies only if Q3 is answered with option B. | The preview loads | Every background animation finishes within 5 s of starting and holds its final frame. `getAnimations()` on the layer is empty 6 s after load. |
| AC-08 | Pre-change and post-change preview builds | Each is measured 5 times at 390 px, 2× density, 150 ms latency and 180 KB/s, with the cache disabled | The LCP element is a hero text element in every run. The post-change median LCP is no more than 100 ms above the pre-change median. CLS is at most 0.01. The post-change build makes no extra requests. `package.json` dependencies are unchanged. Added compressed CSS and JS are at most 6 KB. |
| AC-09 | The preview is loaded | `forced-colors: active` is emulated, and then print media is emulated | In both cases the background layer is not rendered (`display: none` or absent), and hero text keeps the system colours or print styling. |

### US-02 Assistant nudge (expected path)

**As a** first-time visitor, **I want** a short, friendly hint about what the assistant can answer, **so that** I can try it with one tap.

| AC | Given | When | Then |
| --- | --- | --- | --- |
| AC-10 | Fresh state, motion allowed, at each spec width | The visitor loads the preview, scrolls 200 px within the first 3 s, and waits | The bubble appears no earlier than 6.0 s after navigation start and within 1 s once all FR-06 conditions hold. It is attached to the AI launcher and shows the approved message, a close button and the approved suggestion buttons. The chat dialog is not open, and `document.activeElement` is unchanged from before the bubble appeared. |
| AC-11 | Fresh state, motion allowed | The visitor stays at `scrollY = 0` for 20 s | No bubble appears (the launcher stays hidden, per DEF-08). After the visitor scrolls 200 px, the bubble appears within 1 s, because the 6 s delay has already passed. |
| AC-12 | AC-10 holds | The launcher and its `aside` are observed from the moment the bubble appears | The launcher ring pulse runs at most 3 cycles. `getAnimations()` scoped to the chat `aside` is empty 5 s after the bubble appears. No animation changes luminance more than 3 times in any 1 s period (WCAG 2.3.1). |
| AC-13 | AC-10 holds, with a screen reader or the accessibility tree inspected | The bubble appears | The bubble text is in a container with `role="status"` or `aria-live="polite"`. It is announced once, and there is no `role="alert"`, `role="dialog"` or `aria-modal` on the bubble. Focus does not move. Pressing Tab from the launcher reaches the bubble's controls next, in visual order. |
| AC-14 | The bubble is visible | The visitor activates the first suggestion with a mouse. The test is repeated in a fresh state, using the keyboard (Tab, then Enter or Space). | The chat dialog opens on the Chat tab. The bubble is removed. The suggestion text appears as the first visitor message, or is pre-filled in the input if Q4 selects pre-fill. The reply shown is the matching `publicFaq.js` answer text. No `/api/tts` request is made, `speechSynthesis.speaking` stays false, and no microphone permission prompt appears. |
| AC-15 | The bubble is visible | (a) The visitor activates the close button. (b) In a fresh state, the visitor presses Esc while focus is elsewhere on the page. (c) In a fresh state, the visitor presses Esc while focus is inside the bubble. | In all cases the bubble is removed, the chat stays closed, and the pulse stops. The close button is at least 44×44 px with the accessible name "Dismiss assistant suggestion" (final wording at Gate B). In (a) and (c), focus moves to the AI launcher. In (b), focus does not change. |
| AC-16 | The bubble is visible | The visitor does nothing for 20 s. The test is repeated with the pointer hovering over the bubble, and again with focus inside it. | The bubble hides after 20 s ±1 s when there is no interaction. While the pointer hovers or focus is inside, it stays visible, and the timer restarts after the pointer leaves or focus leaves. |
| AC-17 | The bubble is visible at each spec width | The visitor scrolls through the page while it is visible | The bubble is fully inside the viewport. `scrollWidth` equals `innerWidth`. The bubble never intersects the hero action buttons, the hero cards or the WhatsApp launcher. Bubble text contrast is at least 4.5:1. Each suggestion button is at least 44 px tall. The bubble hides when `scrollY ≤ 48` or after the visitor scrolls more than one viewport height past the position where it appeared. |

### US-03 Nudge restraint and recovery

**As a** visitor, **I want** the hint to stay out of my way and never repeat itself, **so that** the site feels respectful.

| AC | Given | When | Then |
| --- | --- | --- | --- |
| AC-18 | The bubble has been shown once and dismissed, engaged or auto-hidden | The visitor reloads, opens the preview in a new tab, and returns 1 day later (simulated by editing the stored timestamp) | The bubble does not appear. If the stored timestamp is set to older than the approved re-show window (Q5; proposed 30 days) and the outcome is not "engaged", the bubble appears again on the next qualifying visit. |
| AC-19 | Fresh state | The visitor opens the chat with the launcher before the trigger, then closes it and waits 30 s while scrolling | The bubble does not appear on this visit or on a reload within the re-show window. |
| AC-20 | Fresh state, with the trigger about to fire | (a) The WhatsApp popover is open at 6 s. (b) The tab is hidden at 6 s. (c) The visitor navigates to another route before 6 s. (d) The bubble is visible and the visitor then opens the WhatsApp popover. | (a) The bubble waits until the popover closes, then appears. (b) The bubble appears only after the tab becomes visible and FR-06 still holds. (c) No bubble appears on the new route. (d) The bubble hides and is recorded as shown. At no time are the bubble and the WhatsApp popover visible together. |
| AC-21 | `prefers-reduced-motion: reduce` is emulated, fresh state | The trigger conditions are met | The bubble appears without a transition and the launcher shows no pulse. `getAnimations()` scoped to the chat `aside` is empty at all times. AC-13 to AC-15 still hold. |
| AC-22 | `localStorage` access throws (for example, storage is blocked) | The preview loads and the trigger conditions are met | The bubble appears at most once on that page load. There are no uncaught errors in the console, and the page and chat work normally. |
| AC-23 | Later phase only (FR-17, after Q1); not tested on the preview | The site-wide nudge is enabled on `/contact`, or any text field has focus when the trigger would fire | No bubble appears on `/contact`. On other routes the bubble waits until no text field has focus, and hides if a field gains focus while it is shown. |
| AC-24 | The bubble is visible | A suggestion is selected while `/api/chat` returns HTTP 500 or the network is offline | The dialog shows the existing failure message with the WhatsApp and contact-page paths. Nothing states the question was answered or sent to the team. The suggestion text stays visible in the transcript (or in the input, under pre-fill). The page stays usable. |

### US-04 Truthful copy and isolation

| AC | Given | When | Then |
| --- | --- | --- | --- |
| AC-25 | The source tree and the built preview | The bubble copy is inspected, and an automated check is run in `npm.cmd test` | Every bubble string is defined in a module under `src/data/` and is not a literal in JSX. Each suggestion exactly equals a `general` entry title in `api/_lib/publicFaq.js`. The text contains none of: "24/7", "instant", "within", "guarantee", "%", "AMC" (unless the owner approves a grounded AMC answer under Q4), or any emoji. The text matches the copy approved at Gate A. |
| AC-26 | The built preview, with metrics consent set to "yes" in `localStorage` | The full nudge flow runs (shown, suggestion selected, answer delivered) | Unless Q2 changes the policy, no request is made to `/api/metrics` from the preview. If Q2 option B is approved, only the approved events are sent, and none are sent under GPC, DNT or without consent. |
| AC-27 | Flag-off and flag-on builds exist | `/`, `/software`, `/hardware`, `/contact` and `/404` are loaded, and `<main>` on `/` is hashed | No background layer and no nudge exist on these routes. The SHA-256 of `<main>` on `/` matches the baseline recorded immediately before this change. The flag-off `dist/` has no preview output. `npm.cmd test` and `npm.cmd run build` exit 0, and the default build pre-renders 17 routes. |
| AC-28 | The bubble is not visible | The FEAT-003 DEF08-TC-01 to TC-09 checks are re-run on the preview | They pass. While the bubble is visible, the FEAT-005 criteria take precedence over DEF08-TC-05 (one focusable control per `aside`) and DEF08-TC-08 (no animations 3 s after reveal), as recorded in Risk R-4. |

## Failure and recovery paths

- **JavaScript fails or is disabled:** Static background, or none. No nudge. All hero links still work (AC-06).
- **Reduced motion:** Static background, and a nudge with no motion (AC-05, AC-21).
- **Storage blocked:** The nudge falls back to once per page load (AC-22).
- **Chat API down or LLM unavailable:** Suggestions match `publicFaq.js`, so the server returns the fixed answer without an LLM. If `/api/chat` itself fails, the existing failure message offers WhatsApp and the contact page (AC-24).
- **Conflicting overlays:** The nudge waits for, or hides on, the WhatsApp popover, the chat, a focused text field, a hidden tab or a route change (AC-20).
- **Low-end device:** Motion is compositor-only, pauses off-screen, and has an opt-out control (AC-02, AC-04, AC-07).

## Success measures

- **Preview phase:** The owner reviews the built preview at the five widths and judges whether the background feels "living" without distraction and whether the nudge is noticeable but polite. All ACs pass in QA.
- **After any rollout (depends on Q2):** Compare the share of consenting sessions with `chat_opened` and `first_question_sent`, before and after rollout, over equal periods. Consent is opt-in with no banner (F-6), so the sample may be small. Treat the result as directional. No numeric target is set until a baseline exists.

## Risks

| ID | Risk | Mitigation |
| --- | --- | --- |
| R-1 | Continuous motion conflicts with WCAG 2.2.2 and the `design.md` guidance of 150–220 ms transitions (F-7). | Q3. Recommended: a pause control, reduced-motion support, and pausing off-screen. |
| R-2 | Large blurred layers can cost GPU memory and battery on low-end phones. | Pre-blurred gradients, not an animated `filter`. Compositor-only properties. Pausing off-screen and in hidden tabs (AC-02, AC-04, AC-08). |
| R-3 | Tinted fields lower text contrast. | Contrast is sampled at four frames (AC-03). The designer sets maximum tint opacity at Gate B. |
| R-4 | The nudge adds focusable controls and animation inside the chat `aside`, which conflicts with the wording of DEF08-TC-05 and TC-08 in FEAT-003. | AC-28 sets precedence while the bubble is visible. The architect records it in the technical design. FEAT-003 docs are not edited here. |
| R-5 | On narrow screens, the bubble could cover hero cards or body links while the page scrolls. | The trigger requires the hero to be clear. Auto-hide on scroll and after 20 s. The geometry checks in AC-17. |
| R-6 | Concurrent FEAT-003 A1 build in the same files. | Start FEAT-005 build only after A1 lands (A-5, task T-02). |
| R-7 | Measurement conflict: the preview is excluded from metrics (F-6). | Q2. |
| R-8 | A site-wide nudge would stack with the default launcher's infinite pulses (F-2). | Q1. Recommended: preview first, site-wide only with FEAT-004 or after the pulses are removed. |
| R-9 | An AMC suggestion could trigger an ungrounded LLM answer (F-5). | AMC is excluded unless the owner approves grounded AMC wording (Q4). |

## Owner questions for Gate A

**Q1. Rollout scope.**
- **Option A (recommended):** Both features on `/homepage-preview` only, reviewed together with FEAT-003 T-09. A site-wide nudge comes later, together with FEAT-004 or after the default launcher's infinite pulses are removed.
- **Option B:** Background on the preview, and the nudge site-wide now. This needs the default launcher's infinite animations and always-on pill to change first (F-2), plus `/contact` and form-focus suppression (AC-23).

**Q2. Measurement.** The preview is excluded from metrics today, so the nudge cannot be measured during the preview phase.
- **Option A (recommended):** Collect no metrics on the preview and keep the exclusion. At rollout, compare the existing `chat_opened` and `first_question_sent` events before and after. Add `nudge_shown`, `nudge_dismissed` and `nudge_question_selected` to the `api/metrics.js` allow-list only at rollout.
- **Option B:** Allow only those nudge events on the preview. This changes the preview's metrics exclusion (FEAT-003 TC-06/AC-20).
- In both options, consent stays opt-in and GPC/DNT are respected.

**Q3. Continuous background motion and WCAG 2.2.2.**
- **Option A (recommended):** Endless slow drift, plus a small visible "Pause background animation" toggle, remembered in this browser.
- **Option B:** Drift for about 5 s on load, then settle. This is less "living", but needs no control.
- **Option C:** Rely on the reduced-motion setting only. Not recommended; it leaves an accessibility risk.

**Q4. Nudge copy and suggestion behaviour.**
- Approve or edit the message "Hi! Ask me about CCTV, computers, servers or software." and the suggestions "Do you install CCTV at home?", "Do you build custom software?" and "Can you service my server?"
- Should selecting a suggestion **send** it immediately (recommended; matches the existing quick topics and gives an instant grounded answer) or **pre-fill** it for the visitor to send?
- Do you want AMC mentioned? If yes, approve a one-line grounded answer with no terms, for example "Yes, we offer AMC. Tell us which equipment you want covered."

**Q5. Timing and re-show policy.**
- **Proposed:** First eligible moment 6 s after load, after the visitor has scrolled. Auto-hide after 20 s.
- Show at most once per browser per 30 days. Never again after the visitor opens the chat.
- Approve, or set a different delay or window.

## Handoff after Gate A

- **Architect and designer (stage 2):** Background technique, bubble geometry and states at the five widths, pause-control placement, and the storage key. Record the AC-28 precedence over DEF-08 and confirm assumptions A-1 to A-5.
- **QA (stage 3):** Write TC-XX for AC-01 to AC-28 from this spec alone, before the build. Mark AC-23 as later phase.
- **Developer (stage 4):** Starts only after Gate B and after FEAT-003 A1 has landed.
