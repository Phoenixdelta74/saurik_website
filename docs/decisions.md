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
