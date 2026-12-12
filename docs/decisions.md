# Architecture Decision Records (ADRs)

This document records the architectural and strategic decisions made for SAURIK IT's digital platform, their context, alternatives considered, and consequences.

---

## ADR-001: Zero-Cost Native Voice Engine with Serverless GPU Fallback

* **Status:** Accepted
* **Date:** 2026-10-09 (Updated 2026-11-07)
* **Deciders:** Solution Architect, Product Planner, Human Stakeholder

### Context
SAURIK IT needed an interactive voice assistant for its regional website. Traditional cloud speech APIs (OpenAI, ElevenLabs, Google Cloud TTS) charge recurring per-minute audio bills. For an early-stage regional IT and software company in Northeast India, paying continuous recurring cloud fees for casual visitors is unsustainable. However, many client devices (especially Windows and Android) lack pre-installed regional voices (such as Bengali or Assamese).

### Decision
1. **Primary Voice Engine (Zero-Cost):** Use the browser's native Web Speech API (`SpeechRecognition` for STT and `window.speechSynthesis` for TTS). This provides instant 0ms latency, zero server compute, and 100% free voice capability for devices with matching voices installed.
2. **Fallback Voice Engine:** When a visitor's device has no matching voice installed for the reply language, route through `/api/tts` to an open-weight **Maya 2 Native** (2.5B parameter) streaming TTS model hosted on a **Modal Serverless GPU** (NVIDIA L4).
3. The serverless GPU container scales down to zero when idle, ensuring zero ongoing expenses during periods of inactivity.

### Consequences
* **Positive:** Complete elimination of mandatory recurring audio subscriptions. High-fidelity 24kHz natural Indic speech for Northeast Indian languages.
* **Negative:** Serverless GPU instances encounter cold starts when idle, requiring a dedicated mitigation strategy (see ADR-002).

---

## ADR-002: Fast-Fail Timeout (7.5s) & Instant Cloud Fallback for Low-Traffic Serverless Cold Starts

* **Status:** Accepted
* **Date:** 2026-11-07
* **Deciders:** Solution Architect, Developer, Human Stakeholder

### Context
Website visitation is sporadic. As a result, when a new visitor initiates a voice turn, the Modal GPU container is typically in a scaled-to-zero state. Cold-booting an L4 GPU, mounting model weights, and loading 2.5B parameters into VRAM takes ~70–95 seconds. In voice applications, waiting 45–90 seconds in silence makes users believe the application is frozen or crashed.

### Decision
1. Implement an aggressive **7.5-second fast-fail timeout** (`MAYA_TTS_TIMEOUT_MS = 7500`) in `api/tts.js`.
2. If Maya does not deliver headers within 7.5 seconds, immediately abort the connection and cascade directly to the secondary cloud fallback (OpenAI `tts-1`).
3. Extend the Modal container warm keep-alive window (`scaledown_window`) from 3 minutes to **10 minutes (600s)**.
4. Emit telemetry header `X-TTS-Engine: maya2-native` or `X-TTS-Engine: openai-tts-1`.

### Consequences
* **Positive:** Visitors never experience a 45–90s freeze. During a cold start, speech arrives via fallback in ~2.9s. Meanwhile, the container finishes booting in the background, so subsequent questions in that same 10-minute session enjoy warm ~3.5s Maya Indic speech.
* **Negative:** First-time cold-start questions use the secondary cloud provider rather than the custom open-weight model.

---

## ADR-003: Recursive Agent Learning Protocol & Lesson Graduation Ladder

* **Status:** Accepted
* **Date:** 2026-11-13
* **Deciders:** Solution Architect, QA Reviewer, Human Stakeholder

### Context
Autonomous coding agents lack state across fresh sessions. Without a persistent feedback loop, agents repeat past implementation mistakes, ignore past bugs, and accumulate unverified assumptions. Conversely, dumping every lesson into a single instruction file causes context bloat and prompt confusion.

### Decision
1. **Persistent Project Memory:** Establish role-specific lesson files in `agent-memory/` and cross-role lessons in `agent-memory/shared-lessons.md`.
2. **Evidence-Based Standard:** Every lesson must follow a strict schema containing `Cause`, `Action`, `Evidence`, and `Status` (`Observed`, `Proposed`, `Verified`, `Superseded`).
3. **The Lesson Graduation Ladder:**
   ```
   Observation ──► Verified Lesson ──► Automated Test (test/) ──► Project Rule (AGENTS.md)
   ```
4. **Human Gatekeeper Rule:** Only **You (Human Decision Maker)** can approve promoting a lesson into root `AGENTS.md`. Agents cannot unilaterally modify their own constitution.
5. **Anti-Thrashing Circuit Breaker:** Agents are capped at a maximum of two focused correction attempts before escalating blockers to the human stakeholder.

### Consequences
* **Positive:** Self-improving development lifecycle, prevention of recurring defects, minimal prompt bloat, and regression prevention codified into fast automated test suites.
* **Negative:** Requires agents to spend a turn reading and updating memory files during task handoffs.

---

## ADR-004: Sentence-Pipelined TTS & Audio Queue Streaming for Regional Voice Synthesis

* **Status:** Accepted
* **Date:** 2026-11-13
* **Deciders:** Solution Architect, Fullstack Developer, Product Owner, Human Stakeholder

### Context
When the visitor's device has no installed regional voice (especially for Bengali or Assamese), the voice assistant invokes the serverless Maya 2 Native GPU endpoint on Modal via `/api/tts`. While warm inference takes ~3.5s–5.0s for an entire paragraph (50–100 words), this blocking delay creates an unnatural silence before speech begins. Conversely, synthesizing Sentence 1 alone (5–8 words) takes only ~600ms–800ms on an NVIDIA L4 GPU.

### Decision
1. **Sentence-Pipelined Fast-Path:** In `src/hooks/useVoiceAgent.js`, segment multi-sentence responses across Latin and Indic sentence boundaries (`.`, `!`, `?`, `।`, `\n`).
2. Dispatch Sentence 1 immediately to `/api/tts`. As soon as Sentence 1 returns (~600–800ms), begin client audio playback (Time To First Audio $\le 1.2$s).
3. Concurrently pre-fetch Sentence 2 in the background while Sentence 1 is playing.
4. Manage an in-memory `audioQueue` that stitches consecutive sentence buffers with a natural 100ms prosodic pause, preventing audio gaps or popping.
5. In `api/tts.js`, add a non-blocking `GET /api/tts?warmup=true` endpoint that can be pinged upon microphone permission or voice drawer mount to pre-warm the container before user speech finishes.

### Consequences
* **Positive:** Drops perceived conversational latency from ~5s down to $\le 1.2$s. Works reliably over HTTP without requiring persistent WebSockets. Audio playback is fluid and conversational.
* **Negative:** Makes multiple sequential HTTP calls for longer answers, requiring robust `AbortController` cancellation to handle barge-in interruptions cleanly.

---

## ADR-005 — Pre-rendered homepage design preview

- **Status** · Accepted for the local opt-in preview
- **Date** · 2026-11-24
- **Decision owner** · Solution Architect and site owner

The existing build produces one static document per route. Comparing two homepage designs on the same build requires both to render directly, including with JavaScript disabled. A query parameter on the homepage would leave the original HTML in place until JavaScript runs. A separate host for each design would add deployment and comparison overhead.

Use a build-gated `/homepage-preview` path with separate static HTML and matching React hydration. The existing homepage remains the root page in both builds. Give the preview noindex metadata, the homepage canonical, and exclusion from the sitemap and site metrics. Use local review by default. An authorized remote preview can use deployment access controls.

This adds a route to both routers and the static generator when enabled. Turning the flag off and rebuilding withdraws the preview. Validate both build states, zero-JavaScript rendering, metadata before and after hydration, and a clean flag-off rebuild. Revisit the decision if a live experiment needs audience assignment at the public homepage. [Technical design](homepage-redesign/technical-design.md)


## ADR-006 — Preview-scoped ambient motion and assistant nudge

- **Status** · Proposed (Gate B for FEAT-005)
- **Date** · 2026-11-25
- **Decision owner** · Solution Architect and site owner

FEAT-005 adds continuous background motion and a one-time assistant invitation to `/homepage-preview`. Both conflict with earlier rules. DEF-08 set "no infinite animations" on floating controls and "never hide content". The site also had no browser storage outside opt-in analytics. Any later site-wide rollout (FEAT-005 FR-17) will reuse whatever pattern is chosen now.

**Decision 1 — Ambient motion.** Continuous decorative motion is allowed only when all of these hold:

- It is CSS-only and compositor-only (`transform`, optionally `opacity`), with no `filter`, blend modes, canvas, WebGL, rAF loops or dependencies.
- It starts only after hydration, so the server-rendered resting frame is the no-JS state.
- It runs only under `prefers-reduced-motion: no-preference`, and is not rendered in forced colours or print.
- It pauses when its region is off-screen (IntersectionObserver) or the tab is hidden.
- It has a visible, keyboard-operable pause control remembered in the browser (WCAG 2.2.2).

**Decision 2 — Functional browser storage.** UI state may persist in `localStorage` only under these conditions:

- It uses unprefixed kebab-case keys whose values hold no identifier, personal data or free text.
- Every access goes through a `try/catch` accessor that degrades to in-memory state.
- It is never sent over the network and is independent of the analytics consent.

FEAT-005 uses `assistant-nudge` (time and outcome) and `living-background` (`"paused"`).

**Decision 3 — Overlay precedence.** While the assistant nudge is visible, the FEAT-005 criteria override DEF08-TC-05 (one focusable control) and DEF08-TC-08 (no animation 3 s after reveal), within the bounds in the FEAT-005 technical design (LS-13). The DEF-08 checks otherwise apply unchanged.

**Consequences.** The preview test suite narrows two A1 and DEF-08 CSS assertions to exclude a delimited background block. Before any public rollout, the owner decides whether the Privacy page mentions the functional keys. Revisit this ADR if motion needs JavaScript per frame, if stored state needs an identifier, or if the nudge moves to routes with forms. [FEAT-005 technical design](living-site/technical-design.md)


## ADR-007 — Progressive-enhancement scroll motion and registered inline illustrations

- **Status** · Accepted (FEAT-006 Gate B, 2026-11-26)
- **Date** · 2026-11-26
- **Decision owner** · Solution Architect and site owner

FEAT-006 adds a one-time rise as each lower homepage section scrolls into view, and adds designer-made illustrations, on `/homepage-preview`. The owner plans a site-wide animation follow-up for marketing pages and will later replace illustrations with real installation photos. Whatever pattern FEAT-006 uses will be reused, so it needs to be safe by default.

**Decision 1 — Scroll-in motion.** Scroll-triggered entrance motion is a Web Animations API enhancement with **no start state** in HTML, CSS, attributes or React state:

- One IntersectionObserver, `threshold: 0`. Elements that are in view at load never animate.
- When an element first enters after load, it is unobserved and then gets `element.animate()` with transform-only keyframes, at most 24 px and 220 ms, and no `fill`.
- It runs only when `IntersectionObserver`, `Element.animate` and `prefers-reduced-motion: no-preference` are all available. Reduced motion is re-checked when the animation would start.
- There are no CSS keyframes, rAF loops or scroll listeners.

A JS-applied "pending" offset class and CSS scroll-driven animations were rejected. The first can leave content displaced if a script fails. The second replays on every scroll and has limited browser support.

**Decision 2 — Imagery.**

- Illustrations (type B) are inline SVG components with no text, ids or external references. Every wording is HTML from `src/data/`. Each SVG is capped at 30 KB serialized.
- Every visual has an entry in an in-code image register: id, type, source, author, licence or consent reference, date, permitted use, section and alt text. The register is the single source used by both the component and the tests.
- Real photos (type C) will use self-hosted lazy rasters with `srcset`. They ship only with an opaque consent reference and no personal data in the repository.
- No stock photography.

**Consequences.** FEAT-006 removes the HA-02/HA-03 raster pipeline, and the preview test assertions for those images are replaced. Native `loading="lazy"` fetches near-fold rasters early, so type C placement must be decided when photos arrive. Revisit this ADR if motion needs a later trigger point, a stagger or opacity, or if illustrations need embedded text. [FEAT-006 technical design](homepage-lower/technical-design.md)

### ADR-007 addendum V1 — Decorative background video and gated preview media

- **Status** · Accepted (FEAT-006 Amendment V1 Gate B, 2026-11-27)
- **Date** · 2026-11-26
- **Decision owner** · Solution Architect and site owner

Amendment V1 adds an owner-supplied, AI-generated, looping background video behind the S-6 closing band on `/homepage-preview`. Three existing rules do not cover it. ADR-006 Decision 1 allows only CSS-driven ambient motion. ADR-007 Decision 2 defines type B imagery as inline SVG. And the preview has no media pipeline since HA-02/HA-03 were removed. The owner approved the scoped motion exception at Gate A (VQ-1 A).

**Decision 1 — Decorative video is its own class of ambient motion.** It is allowed only when all of these hold:

- The server HTML contains no `<video>`, video source or `autoplay`. A hook attaches the video after hydration, only when the region is within one viewport height of the viewport, and starts it with `play()`.
- No video bytes are requested under reduced motion, forced colours, Save-Data, narrow viewports (below 768 px for V1), missing `IntersectionObserver`, or JavaScript off. Those visitors get a lazy poster or the plain band.
- It is muted, has no audio track, is `aria-hidden`, is not focusable, and carries no caption or text.
- It pauses off-screen and on hidden tabs. A visible, keyboard-operable pause control is remembered under ADR-006 Decision 2 (key `closing-band-video`, value `"paused"` only). The control also honours a paused FEAT-005 background.
- Load, decode and autoplay failures fall back to the poster with no layout shift and no uncaught error.

**Decision 2 — AI-generated media is registered as type B with provenance.** It records:

- the generator and an owner author line
- the generation date and the processing applied
- the owner's watermark decision
- a `termsConfirmed` flag

Type B still means "not a real installation photo". The `Original, SAURIK IT` licence applies only to designer-made artwork.

**Decision 3 — Preview-only media ships through the gated copy step.** Files are copied by `scripts/prerender.js` into `dist/homepage-preview/` only when `HOMEPAGE_PREVIEW=true`. They are never placed in `public/` and never imported from JS. `npm.cmd test` checks the flag-off `dist/` for any media name and pins the reviewed files by SHA-256.

**Consequences.**

- The preview test suite rescopes the "no raster images in the lower sections" and register assertions.
- About 3.16 MB of web media enter the repository.
- Any public rollout needs:
  - the owner's account-terms confirmation (VR-8)
  - the ADR-006 Privacy-page decision, now also covering the new key
  - a review of the video budget for production traffic

Revisit this addendum if video is wanted outside the preview, on phones, with sound, or from a third-party host. [FEAT-006 technical design, LH-V1](homepage-lower/technical-design.md)


## ADR-008 — Promoted homepage on `/`: global scoped stylesheet, public font, switch-gated media

- **Status** · Accepted 2026-12-04 (FEAT-007 Gate B, owner in chat). It supersedes ADR-005 and amends ADR-006 and ADR-007 addendum V1.
- **Date** · 2026-12-04
- **Decision owner** · Solution Architect and site owner

FEAT-007 moves the reviewed homepage from the build-gated `/homepage-preview` to `/` (Gate A, D-1). The preview relied on three things:

- a flag-gated route
- a stylesheet and font copied into `dist/homepage-preview/` and linked inside `<main>`
- media copied from untracked files in `docs/`

None of these is safe on the public root. The prerender script also uses the Vite dev SSR loader, so any URL in server markup must be a stable, unhashed path.

**Decision 1 — Retire the preview mechanism (supersedes ADR-005).**

- Remove the `HOMEPAGE_PREVIEW` flag, the build-time define, the route, the preview metadata, the prerender branch and the `.html` aliases.
- Rename the files and identifiers, so that no `homepage-preview` reference remains in `src/`, `scripts/`, `public/`, `index.html` or `vite.config.js`.
- `/homepage-preview` becomes a 404. A `vite preview`-only plugin serves `dist/404.html` with status 404 and maps clean URLs to `dist/<route>/index.html`, which mirrors Vercel `cleanUrls`.
- The previous homepage moves to `archive/homepage-v1/`.

**Decision 2 — Homepage styles ship in the global CSS bundle.**

- `Homepage.css` is imported by the client entry after `index.css`.
- Every rule must stay scoped to homepage-only classes. A test guards this.
- About 10 KB gzip of render-blocking CSS is added to other routes. This is accepted, because it avoids an unstyled flash when navigating to `/` and removes a request on `/`.

**Decision 3 — Self-hosted font in `public/fonts/`.**

- The Inter Variable Latin subset and its OFL licence are tracked under `public/fonts/`. They are referenced by absolute URL from the CSS and by one preload inside `/`'s `<main>`.
- No route's `<head>` changes.
- Unhashed public assets are renamed on any content change.

**Decision 4 — Media location and switch (amends ADR-007 addendum V1 Decision 3).**

- The closing-band media is tracked at `media/closing-band/`, outside `public/`.
- `scripts/prerender.js` copies it to `dist/media/closing-band/` only when the image register contains VID-01 and VID-02.
- A single data constant, `CLOSING_VIDEO_ENABLED`, decides whether those entries are in the exported register. The register, the prerender copy, the privacy wording and the tests all use one predicate, `hasClosingVideo()`.
- At launch the constant is `false`. As a result, no media ships, and the build passes whether or not the files are present.
- Enabling the video later is a one-line, reviewed change. It requires the owner's by-eye TC-V1-08 check, the O-9 decision and committed files. The account terms were confirmed by the owner on 2026-12-04 (GV-4), so `termsConfirmed` is `true`.

**Decision 5 — Public rollout of ambient motion and storage on `/` (amends ADR-006).**

- ADR-006 Decisions 1 to 3 now apply on the public `/`. They still do not apply site-wide (FEAT-005 FR-17 stays deferred).
- The ADR-006 Privacy-page condition is met: `/privacy` lists the functional keys, `living-background` and `assistant-nudge`. It adds `closing-band-video` only when the switch is on.
- Compact floating controls and the nudge are scoped by a runtime `pathname === '/'` check instead of a build flag. Every other route keeps today's markup.

**Consequences.**

- The preview test suite is replaced by `test/verify_homepage.cjs`, which asserts the homepage unconditionally on `/`.
- About 3.2 MB of media and a 64 KB font enter the repository.
- There is no side-by-side preview tool. A future design review would need a new, explicitly approved mechanism.
- Rollback is a commit revert.

Revisit this ADR if:

- the global CSS cost becomes material (split per route with FEAT-004)
- the prerender moves to an SSR build (hashed asset URLs become possible)
- the video is wanted on phones or from a third-party host

[FEAT-007 technical design](homepage-promotion/technical-design.md)

---

## ADR-009 — Finite hero entrance animation, Vercel Web Analytics, and Supabase chat logging

- **Status** · Accepted 2026-12-07 (owner in chat). Amends ADR-006 and ADR-008.
- **Date** · 2026-12-07
- **Decision owner** · Solution Architect and site owner

### Context
1. The infinite 30–38s background gradient drift on `/` required a visible `Pause background animation` button under WCAG 2.2.2, which sat centered beneath the hero actions and looked visually out of place.
2. The existing PostHog analytics required visitors to visit `/privacy` and tick an opt-in checkbox before counting page views, and `/api/chat` did not log visitor questions, leaving the site owner without visibility into site traffic or chat usage.

### Decisions
1. **Finite <=5s hero entrance settle (amends ADR-006 / ADR-008):** Replace the infinite background drift with a single 4.2s–4.8s ease-out settle (`data-state="ready"`, transform-only, `prefers-reduced-motion: no-preference`). Because the animation stops automatically within 5 seconds, WCAG 2.2.2 does not require a pause button, so the pill button and `living-background` storage usage are removed from `LivingBackground.jsx` and `Homepage.css`.
2. **Cookieless Vercel Web Analytics:** Mount `@vercel/analytics/react` (`<Analytics />`) in `src/App.jsx` to measure aggregate visitor counts, pages, referrers, and geography without cross-site tracking cookies. Keep the optional PostHog consent toggle on `/privacy`.
3. **Fail-safe server-side chat logging:** Update `api/chat.js` and `ChatWidget.jsx` to record conversation turns (with per-session UUID, `page_mode`, `source_page`, `source`, `lang`, `turn_index`, `user_message`, `assistant_reply`, `reply_source`) to `public.website_chat_logs` in Supabase (`deploy/website_chat_logs.sql`) via `api/_lib/supabaseStore.js`. Logging uses a 2.5s timeout and never blocks or fails visitor responses if Supabase is unconfigured or unreachable. Update `/privacy` to disclose both Vercel Web Analytics and chat turn logging.

---

## ADR-010 — Homepage theme on `/hardware` through a page-scoped, parity-tested stylesheet

- **Status** · Accepted (FEAT-008 Gate B, owner approval 2026-12-11). Amends ADR-008 Decision 3. Leaves ADR-008 Decision 2 unchanged.
- **Date** · 2026-12-11
- **Decision owner** · Solution Architect and site owner

FEAT-008 must render `/hardware`'s main content in the homepage's typeface, colours, focus style, grid, actions and cards (spec FR-05 to FR-07, D-7 to D-9). Several existing constraints block the obvious route:

- The homepage rules exist only under `.homepage-opening` in `Homepage.css`, and a test parses every selector to keep them there.
- The homepage suite forbids `homepage-opening`, `lower-section` and `data-homepage-lower` in every other route's HTML.
- Tailwind tokens must not change site-wide (D-7).
- No homepage rule may change (spec C-5, NFR-07).
- The prerender uses the Vite dev SSR loader, so CSS Modules would produce different class names in the static HTML and the client.

**Decision 1 — Page-scoped stylesheet.**

- `src/pages/Hardware.css` is imported by `src/main.jsx` immediately after `Homepage.css`, so it joins the global CSS bundle as ADR-008 Decision 2 does for the homepage.
- Every selector starts with `.hw-page`, and class names use the `hw-` prefix. None of them contains a word from the homepage isolation regexes.
- The file declares no `@font-face`, `@keyframes` or `:root` rule.
- Values are copied **literally** from `Homepage.css`, with the same custom-property names, for each role the page uses: tokens, type roles, labels, panels, actions, chips, steps, the dark band, focus, and their media variants.
- A new test, `test/verify_hardware.cjs`, holds a parity map of homepage selector, hardware selector and properties. It fails when a mirrored declaration differs. The map names the allowed differences, such as the label-bar colour and the glass switches, which have no homepage counterpart.
- `Homepage.css` stays byte-identical.

**Decision 2 — Font preload on `/hardware` (amends ADR-008 Decision 3).**

- `/hardware` renders the same `<link rel="preload">` for `/fonts/InterVariable-latin.woff2` as `/` does, as the first child of its page root inside `<main>`.
- No route's `<head>` changes.
- `font-display: swap` stays. Fallback-metric overrides are deferred to FEAT-004.

**Rejected.**

- Wrapping the page in `.homepage-opening`: it fails the isolation tests and leaks homepage-only rules with generic names.
- Adding hardware selectors to the homepage rules: this changes released homepage rules.
- Tailwind token changes: excluded by D-7.
- A shared theme file extracted from `Homepage.css`: this is FEAT-004's natural next step, but it edits the homepage now.
- CSS Modules: their hashed class names differ between the dev SSR loader and the client build.

**Consequences.**

- About 4 KB gzip of CSS (an estimate, measured at build) reaches every route.
- Homepage values are duplicated in one more file. The parity test makes any drift a failing build, not a silent difference, and it turns a later FEAT-004 consolidation into a mechanical change.
- `/hardware` main content no longer uses Outfit, the Tailwind ink, muted and border values, the teal focus ring or the solid `btn-hardware` button. Header, Footer and every other route are unchanged.
- Rollback is a commit revert.

Revisit this ADR when FEAT-004 introduces a shared theme scope, if a third route needs the theme (then extract it rather than mirror it again), or if routes become code-split. [FEAT-008 technical design, HW-2.1 and HW-2.2](cctv-deterrence/technical-design.md)

## ADR-011 — Provenance-gated CCTV scene stills and CSS-driven glass switches on `/hardware`

- **Status** · Accepted (FEAT-008 Gate B, owner approval 2026-12-11). Applies ADR-007 Decision 2 and addendum V1 Decision 2 to a new media set. Follows ADR-008 Decision 4's switch pattern.
- **Date** · 2026-12-11
- **Decision owner** · Solution Architect and site owner

FEAT-008's CCTV centrepiece compares the same entrance with and without a visible camera, using four AI-generated stills. Their provenance is still open (D-17): they may not ship until the owner supplies the generator, the account-terms confirmation and the watermark decision. The owner wants images that can be swapped in or out without code changes, and a build that ships correctly without them.

The owner-approved glass switches also bring three things the existing ADRs do not cover:

- user-initiated transitions (a sliding selection and a scene change)
- `backdrop-filter`
- a premises choice that must keep both enquiry routes usable when JavaScript is off (spec AC-19, AC-21)

**Decision 1 — A data-only register decides whether stills ship.**

- `src/data/cctvSceneRegister.js` holds an `enabled` switch, a `reviewOverride` flag and four slots: `shop-with`, `shop-without`, `home-with` and `home-without`.
- Each filled slot lists:
  - its files, with name, width and SHA-256
  - its dimensions
  - its alt text, ending "(illustration)"
  - its status
  - type B provenance: generator, author line, date, processing, watermark decision and `termsConfirmed`
- One predicate, `cctvScenesReady()` in `src/config/hardwareMedia.js`, is used by the component, `scripts/prerender.js` and the tests. It is true only when the register is enabled and all four slots are complete and approved.
- Files are tracked at `media/cctv-scenes/`, outside `public/`. They are copied to `dist/media/cctv-scenes/` only when the predicate is true, are never imported from JS, and are never read from `docs/`.
- If the register is incomplete, the build ships the CCTV section without scene or comparison control, and prints the missing fields.
- If the register is complete but a file is missing or its hash differs, the build fails.
- Adding, swapping or withdrawing a still is an edit to the register and the media folder only.

**Decision 2 — Local concept review is allowed, but it cannot ship.**

- `reviewOverride: true` lets concept-status slots pass the predicate, for a local dry run only.
- `npm.cmd test` fails while it is true, and the prerender refuses to run with it when `VERCEL` is set.
- The converted concept files are never committed. The suite fails if `media/cctv-scenes/` holds a file that no slot references.
- This decision applies only if the owner approves it at Gate B (G-4).

**Decision 3 — Switches are native radio groups whose visible state is driven by CSS.**

- Each switch is a `fieldset` with two radio inputs inside labels. `:has(input:checked)` selects the premises panel, the image and the pill position.
- There is no React state and no measuring script, so the switch works without JavaScript and the static HTML contains both premises routes.
- Inside `@supports not selector(:has(*))`, the switches are hidden and both premises panels show.
- The glass uses `backdrop-filter` only on the two switch tracks. A solid fallback applies under `@supports not`, `prefers-reduced-transparency` and forced colours. White switch text on dark glass needs a glass alpha of at least 0.66 to reach 4.5:1 over a white backdrop.

**Decision 4 — User-initiated transitions are a separate, bounded motion class.**

- A control may animate the result of the visitor's own action only when all of these hold:
  - transform or opacity only
  - 400 ms or less for the selection pill, and 240 ms or less for the scene cross-fade
  - only under `prefers-reduced-motion: no-preference`
  - the end state is set by CSS state, so no content depends on the transition finishing
  - an element faded out is also `visibility: hidden`, so assistive technology does not read it
- This class does not permit ambient, looping or scroll-triggered motion. Those remain under ADR-006, ADR-009 and ADR-007 Decision 1.

**Not decided here.** Treatment B, a story sequence that carries meaning (spec C-8), needs its own ADR before any build. It would start from addendum V1 Decision 1: no media in the server HTML, nothing fetched under reduced motion or Save-Data, a pause control, and an equivalent still.

**Consequences.**

- `/hardware` can ship before D-17 closes, without the comparison, and gain it later with no code change.
- The static HTML is larger, because both premises panels are always rendered.
- Up to about 1.2 MB of WebP media may enter the repository once the stills are approved.
- `:has()` becomes a dependency of the switch. Browsers without it still get all content.
- Rollback for the images is `enabled: false`. Rollback for the feature is a commit revert.

Revisit this ADR if real photographs replace the stills (they are ADR-007 type C and need consent references), if B is chosen, or if the switch needs to change content that is not already in the static HTML. [FEAT-008 technical design, HW-5 to HW-7](cctv-deterrence/technical-design.md)

## ADR-012 — Hover-driven hero motion on `/hardware` with no pause control

- **Status** · Accepted 2026-12-12 (owner in chat, FEAT-009 Gates A and B, revised by owner decision D-5 the same day before release). Amends ADR-006 Decision 1 for the `/hardware` hero only. ADR-009 Decision 1 (finite homepage settle) is unchanged.
- **Date** · 2026-12-12
- **Decision owner** · Solution Architect and site owner

### Context

The owner approved a CSS 3D equipment scene and a signal-line backdrop for the `/hardware` hero ([preview](hardware-hero-3d/preview.html)), and desktop pointer tilt. The first build had continuous idle motion with a corner pause control. The owner then asked for no pause button (D-5). WCAG 2.2.2 requires a pause mechanism for motion that starts by itself and lasts more than 5 s, and ADR-009 had already removed the homepage's pause pill for looking out of place.

### Decisions

1. **Scope.** The motion lives in the `/hardware` hero only, in its own stylesheet (`src/components/hardware/HardwareHeroStage.css`). `Hardware.css` stays the ADR-010 parity file with no `@keyframes` or `infinite`.
2. **Automatic motion is finite.** Only the entrance starts without visitor action: scene, lines, one pulse per line and the headline sheen. Every entrance animation ends within 5 s.
3. **Idle motion is visitor-initiated.** Infinite animations are attached paused at their resting pose. They run only while a mouse pointer is over the hero (`[data-hw-active]`), and freeze when it leaves. Touch devices get the entrance only. No pause control is needed, and nothing is stored in the browser.
4. **Allowed techniques.** CSS 3D transforms and `opacity` on the scene; SVG `stroke-dashoffset` on the few signal paths; `background-position` on the H1 for the single sheen. There is no WebGL, canvas, media or dependency.
5. **One bounded rAF loop.** Pointer tilt may use `requestAnimationFrame` only while easing toward a pointer target. It stops when settled, and only runs with `(hover: hover) and (pointer: fine)` and motion allowed.
6. **Gating (as ADR-006).** Motion starts after hydration with the tab visible. It never runs under reduced motion, the stage is hidden under forced colours and in print, and everything freezes when the hero is off-screen or the tab is hidden.

### Consequences

- The global CSS grows by about 2 KB gzip, and no focusable control is added.
- The test suite asserts the gating, the paused-by-default idle animations, the 5 s entrance bound, the scoping and the isolation.
- Rollback is a commit revert, or removing the two components from `Hardware.jsx`.

Revisit this ADR if the owner wants motion without hover (that needs a pause control again), if the motion moves to other routes, or if per-frame JavaScript beyond the tilt is needed. [FEAT-009 spec](hardware-hero-3d/spec.md)
