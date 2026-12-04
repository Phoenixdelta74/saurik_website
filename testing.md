# SAURIK IT Website Testing & Quality Assurance Guide

**Version:** 1.2  
**Scope:** Automated testing, manual quality assurance checklists, and verification procedures for developers and AI agents.

---

## 1. Automated Testing Strategy

The repository employs a multi-tiered verification pipeline:
1. **Compilation & Bundle Verification:** Vite production build ensures strict syntax, JSX compliance, CSS compilation, asset generation, and tree-shaking.
2. **Saurik Track Landing Spec Verification:** Comprehensive assertions verifying all 13 criteria of `SAURIK-TRACK-LANDING-SPEC.md` (metadata, H1, 10 sections in order, JSON-LD, image dimensions, verbatim snippets, negative constraints, and page weight budget).
3. **End-to-End Route & SSR Artifacts Check:** Verifies both the static zero-JS HTML distribution (`dist/track/index.html`) and the React SPA routing shell.
4. **Chatbot & Context Integrity Verification:** Confirms serverless endpoint handlers, LLM provider fallbacks, empathy hooks, and prompt grounding.
5. **Accessibility (a11y) & Performance Budgets:** WCAG 2.2 AA contrast, keyboard accessibility audits, and page weight limits (≤ 250 KB).

---

## 2. Automated Test Scripts

### 2.1. Production Build Test
```bash
npm run build
```
**Pass Criteria:** Exit code `0`. Zero compilation warnings. Bundles and static assets generated in `dist/`.

### Homepage regression suite (`test/verify_homepage.cjs`)

FEAT-007 renamed `test/verify_homepage_preview.cjs` to `test/verify_homepage.cjs` and retired the `HOMEPAGE_PREVIEW` flag, so there is one build state. Run `npm.cmd run build` before `npm.cmd test`. The suite checks the promoted homepage in `dist/index.html`:

- the approved copy oracles for `src/data/homepageContent.js` (FEAT-003 A1 plus the FEAT-007 P-03 intent line) and `src/data/homepageLowerContent.js` (FEAT-006), and that no approved string is a literal in the components;
- one `h1` whose text is P-03 then the display line, in the design.md 2.1 markup, and that it is the first heading in the document;
- the font in `public/fonts/` (subset, size budget, licence), its single preload inside `<main>`, `Homepage.css` bundled from `main.jsx`, and a CSS scoping guard (every selector starts with `.homepage-opening`, `.pv-` or `:root`, and `:root` declares only `--fab-*`);
- the compact launchers, nudge, living background and lower sections on `/` only, and the legacy launchers and footer on the other 16 prerendered routes;
- retirement: no `homepage-preview` reference in `src/`, `scripts/`, `public/`, `index.html` or `vite.config.js`, no preview output or aliases in `dist/`, the archive README, no `src/` import from `archive/`, the retired homepage's unique strings absent from every `dist/` HTML, JS and CSS file, and no `docs/` path in the build scripts;
- consent metrics on `/` (none without consent or under GPC or DNT; `page_view` and `cta_clicked` with consent);
- the closing-video switch: `CLOSING_VIDEO_ENABLED` is a boolean literal, the register entries have `termsConfirmed: true`, the tracked `media/closing-band/` files match the pinned SHA-256 values, and the switch state decides the register, the `dist/media/closing-band/` output, the S-6 markup and the `/privacy` notice (P-20 or its OD-3 variant).

`test/verify_seo_prerender.cjs` checks the FEAT-007 Part B heads (`/`, source `index.html`, `/hardware`, the two service pages, `/ai-chatbot`, `/arthos/`), banned head wording on every built page, the header and footer strings, no heading before `<main>`, the JSON-LD against `companyData.js` on every templated route, the unchanged sitemap and robots, and the 17-route count.

`<main>` hash comparisons and browser checks are not automated. Use the A1-8 script (`docs/homepage-redesign/technical-design.md`) and the FEAT-007 QA cases in [docs/homepage-promotion/task.md](docs/homepage-promotion/task.md).

The homepage suite also checks that both S-1 hardware audience sentences name Tripura where they say “on-site.” For TC-15, use the five-pair Chrome run in [the Stage 6 report](docs/qa/feat-007-stage6/release-readiness.md#mobile-performance). The request-blocking mode is for diagnosis. Use the normal mode on the actual build for release results, and set `TC15_OUT` to preserve earlier run evidence.

### 2.2. Saurik Track v3 Spec Verification Suite
```bash
npm test
# OR
node test/verify_track_spec_v3.cjs
```
**Pass Criteria:**
- Primary crawlability: H1 `"Know where your field team is. Know what's left in the van."` verbatim.
- Verbatim title and description metadata (`Saurik Track — GPS Attendance & Van-Stock Tracking for Field Teams`).
- JSON-LD structured data parses as `SoftwareApplication` with ₹0 free trial offer.
- `og-image.png` verified at 1200×630.
- All 10 sections present in exact order with exact IDs.
- All v3 verbatim copy snippets verified (4 features in 2×2 grid, 5 problem points, 6 industry chips).
- Negative constraints verified (no fabricated metrics, no fake compliance claims, no surveillance framing).
- Conversion tracking attributes (`data-conversion="trial-start"` and `data-placement`) and verified `TRIAL_URL` (`/contact?topic=saurik_track`).
- Transferred size (HTML + CSS) ≤ 300 KB (Achieved: **39.1 KB** total).

### 2.3. Saurik Track End-to-End & Integration Suite
```bash
node test/verify_track_e2e.cjs
```
**Pass Criteria:**
- Verifies existence of all static landing page assets (`public/track/index.html`, `styles.css`, `og-image.png`, `apple-touch-icon.png`, `favicon.ico`, `robots.txt`, `sitemap.xml`).
- Verifies cross-links from `Header.jsx`, `Footer.jsx`, and route registration in `App.jsx`.
- Confirms production build output in `dist/track/index.html`.

### 2.4. Data Integrity & Formula Verification
```bash
node test/track_data_test.cjs
```
**Pass Criteria:**
- Multi-currency ROI formula accuracy (USD & INR).
- 4 pillars, 5 problem-solution rows, and security spec exports.

### 2.5. Dual-Panel Voice & Chat Assistant Verification Suite
```bash
node test/verify_voice_assistant.cjs
```
**Pass Criteria:**
- Verifies existence of `api/tts.js`, `src/hooks/useVoiceAgent.js`, `src/components/voice/VoiceVisualizer.jsx`, `src/components/voice/VoiceAgentPanel.jsx`, and `src/components/ChatWidget.jsx`.
- Confirms OpenAI Neural TTS `tts-1` integration and error handling (503/400).
- Confirms speech recognition lifecycle, neural audio playback, and browser speech synthesis fallback.
- Confirms real-time synchronization between speech input and chat message state.
- Confirms responsive desktop split and mobile tab switcher.

### 2.6. Chatbot & Specialist Assistant Verification
```bash
node test/verify_chatbot.cjs
```
**Pass Criteria:**
- `api/chat.js` endpoint validation and dynamic mode router (`mode: 'track'`, `mode: 'arthos'`, `mode: 'ai-chatbot'`).
- Multi-provider engine (Anthropic, OpenAI, OpenRouter, Ollama) with source routing.
- Grounded context and system prompt structure (`chatContext.js`).
- Specialized Saurik Track Operations Assistant grounding, mode router, and inline mounting.
- Specialized Arthos Invoice Studio Assistant grounding, mode router, and inline mounting (`ArthosInlineChat.jsx`).
- Specialized Saurik AI Chatbot Product Assistant grounding (`AI_CHATBOT_KNOWLEDGE`), contextual prompt pills, and `/ai-chatbot` mode routing.

### 2.7. Arthos Invoice Studio Spec Verification
```bash
node test/verify_arthos_spec.cjs
```
**Pass Criteria:**
- Verifies exact 9 section IDs in exact sequence across static HTML and React SPA.
- Confirms 60-day trial status and negative constraints (no direct GST filing, no sync claims).
- Verifies cross-links in Header, Footer, and App routing.

### 2.8. Demand-planning use-case demo
```bash
node test/verify_use_case_analytics.cjs
```
**Pass criteria:**
- FMCG, manufacturing, and apparel each produce a deterministic three-month baseline.
- Sample decisions mix prepare-more, slow-down, and keep-plan outcomes, and stay worded as example planning options.
- The page keeps the sample-data disclaimer and links to `/contact?topic=data_analytics`.
- The route is registered at `/use-cases`, with industry addresses for FMCG, manufacturing, and apparel.
- The headline leads with the planning decision. Software and the footer link to `/use-cases`. The sitemap lists all four addresses.

### 2.9. SEO & Static Prerender Verification Suite
```bash
node test/verify_seo_prerender.cjs
```
**Pass criteria:**
- Verifies existence of all 19 prerendered static HTML files in `dist/` (`index.html`, `/software`, `/hardware`, `/about`, `/contact`, `/privacy`, `/terms`, `/refund-policy`, `/use-cases`, 3 industry demos, 3 priority service pages, `/ai-chatbot`, `/track/`, `/arthos/`, and `404.html`).
- Validates that every static HTML artifact contains non-empty prerendered root markup and no stale `wwwsaurikit.com` domain references.
- Validates canonical tags strictly targeting `https://www.saurikit.in`.
- Validates `robots.txt` points to `https://www.saurikit.in/sitemap.xml` and `sitemap.xml` contains all public URLs including new priority services, `/ai-chatbot`, `/terms`, and `/refund-policy`.
- Confirms Contact page topic dropdown includes `saurik_track` and `ai_chatbot` with custom demo & pilot preparation notices.
- Confirms Homepage positioning highlights Agartala/Tripura & Northeast operations without internal strategy jargon.
- Confirms `vercel.json` has `cleanUrls: true` and outputDirectory `dist`.
- Validates the 4 SEO audit fixes: valid RFC-compliant `tel:+919862087157` URIs (no space), `og:locale` set to `en_IN` across pages, `twitter:url` matching page canonical on `/contact`, and trailing-slash consistency for `/track/` and `/arthos/` internal links.
- **Client Hydration Integrity & Route Component Import Audit:** Inspects `src/App.jsx` ensuring every `<Route>` component is explicitly imported/declared, confirms `ErrorBoundary` is wired in `src/main.jsx`, and validates that the production JS bundle contains zero undeclared component identifiers.

### 2.10. TTS Runtime Security, Timeout & Cascading Suite (FEAT-002)
```bash
node test/verify_tts_runtime.cjs
```
**Pass criteria:**
- **Guarded Warmup (GET /api/tts):** Bounded and rate-limited via `guardRequest`; verifies honest readiness report and target host identification.
- **Bearer Token Authentication:** Asserts propagation of `Authorization: Bearer <token>` matching `MAYA_TTS_KEY` to the Maya endpoint; confirms 200 OK and 24kHz audio output.
- **Fast-Fail Timeout Cascading:** Verifies that when Maya exceeds `MAYA_TTS_TIMEOUT_MS`, `AbortController` triggers cleanly and request cascades immediately to OpenAI `tts-1` fallback with `X-TTS-Engine: openai-tts-1` and `X-TTS-Fallback: true`.
- **Maya 401 Rejection Recovery:** Traps unauthorized Maya responses and cascades seamlessly to OpenAI fallback without crashing.
- **Complete Degradation & Client Sanitization:** When both Maya and OpenAI fail (e.g. expired key), returns HTTP 502 with `{ fallback: 'text-only' }` and strictly verifies zero credentials, tokens, or internal URLs leak to the client payload.
- **Markdown Sanitization:** Confirms headings, bold/italics, code blocks, and markdown links are cleanly stripped before audio generation.

### 2.11. Full Automated Test Suite Execution
Run the complete automated gate:
```bash
npm test
# Runs all 12 test suites: track_spec_v3, track_e2e, arthos_spec, voice_assistant, chatbot, use_case_analytics, seo_prerender, backend_engine, onboard_cli, recursive_learning, tts_latency, and tts_runtime
```

---

## 3. Manual Testing Checklist

### 3.1. Navigation & Routing
- [ ] Clicking logo in Header navigates to `/`.
- [ ] Navigation links (`Software`, `Hardware`, `Saurik Track`, `About`, `Contact`) indicate current active state.
- [ ] Clicking "Discuss your requirement" in Header navigates to `/contact`.
- [ ] Clicking capability anchors (`/software#agentic-ai`, `/hardware#cctv`, `/track#features`) smooth-scrolls to the exact target section.
- [ ] Direct browser request to `/track` serves static HTML instantly with zero JavaScript.
- [ ] Typing an unmapped URL (e.g. `/unknown-page`) renders the custom 404 `NotFound` component.

### 3.2. Contact Form & Enquiry Validation
- [ ] Submitting with empty required fields displays inline errors under **Name**, **Email**, and **Description**.
- [ ] Entering an invalid email (e.g. `user@domain`) displays *"Please provide a valid email address."*
- [ ] Entering valid fields and clicking "Send Project Enquiry" triggers `mailto:` and displays *"Your email draft is ready. Send it from your email app."*
- [ ] Clicking "Send via WhatsApp" opens `https://wa.me/919862087157` with pre-formatted message text.
- [ ] When topic is CCTV, toggling "Commercial Facility" vs "Residential Home" works, and company name is clearly marked optional for residential clients.

### 3.3. Interactive Widgets
- [ ] **Agentic AI Workflow Visualizer (`AgenticWorkflow.jsx`):**
  - Clicking steps 1, 2, 3, 4 highlights the stage, updates badge, and updates verification details.
  - Clicking "Simulate Workflow" automatically cycles through all 4 stages with timer indicator.
- [ ] **CCTV Premise Selector (`CCTVSelector.jsx`):**
  - Clicking "For My Business" shows IP cameras, NVR storage, CAT6 cabling, and link to commercial quote.
  - Clicking "For My Home" shows weatherproof cameras, local storage, concealed wiring, and link to home quote.
- [ ] **Analytics Forecasting Chart (`AnalyticsChart.jsx`):**
  - Toggling "Demand Forecasting" vs "Revenue Trajectory" recalculates bars, confidence intervals, and refresh rates.
- [ ] **Floating WhatsApp CTA (`WhatsAppCTA.jsx`):**
  - Clicking the WhatsApp bubble opens assistance popover showing verified phone `+91 98620 87157`.
  - Clicking "X" or pressing Escape closes popover.
  - Position does not obscure submit button or footer links.
  - Hidden on `/track` route per spec.

### 3.4. AI Website Assistant
- [ ] Opening `ChatWidget.jsx` focuses the input and exposes the accessible assistant name.
- [ ] Submitting a question shows a thinking state, preserves the conversation, and renders the server reply when `/api/chat` is available.
- [ ] API failure shows the truthful fallback message with Contact and WhatsApp links; it does not claim an enquiry was received.
- [ ] Pressing Escape closes the panel and returns focus to the toggle button.
- [ ] Reduced-motion preferences disable the panel entrance animation.
- [ ] Hidden on `/track` route per spec.

### 3.5. Saurik Track Dedicated Landing Page (`/track`)
- [ ] H1 renders: `"Know where your field team is. Know what's left in the van."`
- [ ] Shift manifest visual card renders Rahul Sharma with 4 checkpoint rows and color status dots.
- [ ] Problem band renders 4 numbered items (`01` to `04`) on dark `#212F45` background.
- [ ] 2 feature cards (GPS and Inventory) render with amber bullet dots.
- [ ] 4-step shift walkthrough renders with mono step labels.
- [ ] 5 industry pill chips render in horizontal row.
- [ ] 3 privacy columns render with transparent tracking commitments.
- [ ] 5 FAQ items expand and collapse using pure HTML `<details><summary>` with CSS `+`/`–` toggle.
- [ ] Primary CTA and Repeat CTA buttons link to `#cta`.
- [ ] Footer displays `support@sauriktrack.com` and copyright.

### 3.6. Responsive Design & Mobile Reflow
Test in developer tools responsive mode at:
- **320px:** Extra-small mobile (ensure zero horizontal overflow on `/track`).
- **360px:** Small mobile.
- **390px:** Standard iPhone/Android viewport.
- **768px:** iPad/Tablet portrait (grid transitions to single column).
- **1024px:** Tablet landscape / small laptop.
- **1440px:** Desktop (content bounded to max width).
## Arthos Invoice Studio Landing Page

- `npm.cmd test` includes `test/verify_arthos_spec.cjs`, which checks:
  - The 9 required semantic sections in exact order (`hero`, `editions`, `problems`, `features`, `workflow`, `data-and-backups`, `trial-and-pricing`, `faq`, `final-cta`).
  - Strict parity between static crawler HTML (`public/arthos/index.html`) and the React SPA component (`src/pages/Arthos.jsx`).
  - Route registration in `App.jsx` (`/arthos` and `/arthos/`) and cross-links in `Header.jsx` and `Footer.jsx`.
  - Launch-state enforcement (State A: Pre-launch with "Request early access" pointing to `/contact?topic=arthos_early_access`).
  - 60-day trial claims, edition boundary disclaimers (Desktop offline local storage vs Cloud internet account storage), and zero unverified P&L/GST filing claims.
  - Social preview asset (`public/arthos/og-image.svg` at 1200×630).
# Maya handler integration check

Run `python test/verify_maya_handler.py` with FastAPI and httpx installed. It exercises the actual handler through FastAPI without Modal or a GPU, checking missing, incorrect, and valid Authorization headers. It does not verify deployed synthesis.


### Website assistant verification

Run `node --test test/visitor-assistant.test.js` for FAQ scope, callback validation and consent, configured storage writes, and the analytics property allowlist with mocked provider responses. Use the local site to check a CCTV suggestion, change analytics consent on Privacy, and open the optional follow-up form on mobile and desktop. Live PostHog delivery and an actual staff-visible database row require configured test projects.

### FEAT-005 preview checks (2026-11-25)

`test/verify_homepage_preview.cjs` (now `test/verify_homepage.cjs`, FEAT-007) checks preview feature containment, fixed suggestion grounding, policy timing and storage error behavior, geometry intersection boundaries, static markup and animation CSS contracts. Both flag-on and flag-off builds and `npm.cmd test` passed during implementation. Built-browser acceptance, visual review, performance traces and screen-reader behavior remain pending independent verification.

### FEAT-006 preview lower sections (2026-11-26)

`test/verify_homepage_preview.cjs` (now `test/verify_homepage.cjs`, FEAT-007) has a FEAT-006 section (`verifyHomepageLower`). In both flag states it checks:

- the `COMPANY_LOCATION` and `SOFTWARE_DELIVERY` facts;
- that `src/data/homepageLowerContent.js` matches the Gate B copy oracle, and that none of that copy is a literal in the lower components;
- that software items and process steps come from the existing data, and that contact topics are accepted by `Contact.jsx`;
- the claims rules (whole-word banned terms, Tripura-only on-site wording, AMC and server wording);
- the image register and the illustration source rules, and the rise policy values and hook source;
- the CSS block contract (placement, bans, accents, link minimum heights);
- that lower markers, register strings and alt text ship only in flag-on bundles.

With the flag on, it also checks the static preview HTML: six sections in order with one `h2` each, the story labels, S-1 with no links or digits, link order and `href`s per panel, the D-39 names, exactly one bare `/contact` (with `data-nudge-avoid`), the S-3 to S-6 content, rendered claims, inline SVG attributes and size caps (30 KB each, 60 KB total), captions, and no start state.

The HA-02/HA-03 image and `homepage-preview-media` assertions were replaced by checks that these assets are absent (Gate B G-5). On 2026-11-26 both flag states passed `npm.cmd run build` and `npm.cmd test`. `<main>` hashes are not part of `npm.cmd test`. Compare them with `docs/qa/feat-003-a1-baseline/hash-main.cjs` against `docs/qa/feat-006-baseline/`.

Browser checks (fonts, focus, contrast, nudge and launcher geometry, no-JS, reduced motion, rise timing, CLS, LCP) are covered by the QA cases in `docs/homepage-lower/task.md`.

### FEAT-006 Amendment V1: S-6 background video (2026-11-29)

`verifyClosingVideo` in `test/verify_homepage_preview.cjs` (now `test/verify_homepage.cjs`, where FEAT-007 restructured it around the `CLOSING_VIDEO_ENABLED` switch; the `// FEAT-006 V1` section) adds these checks:

- **Flag off:** no file name or HTML, JS or CSS content in `dist/` contains `closing-band`.
- **Flag on:** `dist/homepage-preview/` holds exactly the four web files. Each is checked for size (videos at most 1,600,000 B, posters at most 30,720 B), signature, MP4 `moov` before `mdat`, and no audio track (no MP4 `soun` handler; no WebM `A_OPUS`, `A_VORBIS` or `A_AAC`). Each SHA-256 must match the reviewed file, so a re-encode fails until the watermark check (VQ-7) is repeated and the pin is updated.
- **Static HTML:** no `<video>`, `autoplay`, video `<source>`, `poster=` or control. The `aria-hidden` media layer precedes `.wrap`. S-6 has one lazy, decorative poster `img`; S-1 to S-5 have none.
- **Component and hook source:** `muted`, `loop`, `playsInline`, WebM before MP4, no `autoPlay`, `controls`, `<track>` or `title=`. The label comes from data. A rejection handler on `play()`, `started` set by `playing`, no pause listener, and no timers, scroll listeners, direct storage or `fetch`.
- **Policy:** the `closingVideoPolicy.js` truth table, imported by `node`.
- **Register:** `VID-01`/`VID-02` fields, type B, the generator, and no "network".
- **CSS:** the V1 block's placement, its forced-colours, reduced-motion and print rules, the 44 px control, the `[data-state="started"]` visibility rule, and the FEAT-006 bans.

Base FEAT-006 checks were rescoped as LH-V1-9 lists (register ids, the licence rule, the copy oracle, bundle markers, raster images).

On 2026-11-29 both flag states passed `npm.cmd run build` and `npm.cmd test`. Baselines and post-change hashes and sizes are in `docs/qa/feat-006-v1-baseline/`. A Tailwind note: Tailwind scans `src/` for class names. Words in V1 source such as `!visible` or `blur` would add CSS utilities and change the flag-off CSS hash, so compare the whole `dist/` with `diff -r` after V1 edits.

Playback, contrast per frame, keyboard, storage, failure paths, LCP/CLS and the watermark frame scan are QA's TC-V1-01 to TC-V1-25 in `docs/homepage-lower/task.md`, run on `%TEMP%\saurik-f006-v1-build`.
