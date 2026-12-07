# SAURIK IT Website Change Log

All notable changes to the SAURIK IT Private Limited website codebase will be documented in this living file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased] - 2026-12-07

### Added

- **Cookieless Website Analytics:** Integrated `@vercel/analytics/react` (`<Analytics />` in `src/App.jsx`) for site-wide aggregate visitor, page-view, referrer, and geography tracking.
- **Server-Side Chat Logging & Analytics Schema:** Added `api/_lib/supabaseStore.js` and `deploy/website_chat_logs.sql` (including `website_chat_daily_stats` view), and updated `api/chat.js` and `src/components/ChatWidget.jsx` to log chat sessions (`session_id`, `page_mode`, `source_page`, `source`, `lang`, `turn_index`, `user_message`, `assistant_reply`, `reply_source`) fail-safely to Supabase without impacting chat latency or reliability.
- **Documentation & Tests:** Added `ADR-009` in `docs/decisions.md`, updated `architecture.md`, updated `/privacy` disclosures in `src/pages/Privacy.jsx`, and extended `test/visitor-assistant.test.js` to cover chat session validation and fail-safe logging.

### Changed

- **Hero Living Background (ADR-009):** Replaced the infinite hero gradient loop and the centered `"Pause background animation"` button (`LivingBackground.jsx`, `Homepage.css`, `useAssistantNudge.js`, `livingSiteContent.js`, `test/verify_homepage.cjs`) with a finite 4.2s–4.8s automatic entrance settle that stops within 5 seconds (WCAG 2.2.2 compliant without a pause control).

## [Unreleased] - 2026-12-04

### Fixed

- **FEAT-007 DEF-007-01:** Both hardware audience descriptions now name Tripura in the same sentence as on-site work.

### Changed

- **Homepage audience artwork:** The three “Who we work with” cards use the owner's selected generated illustrations, with an example-interface caption and fictional-illustration disclosure. Mobile displays each scene at its landscape aspect ratio.
- **FEAT-007 DEF-007-02:** The homepage header and footer use a 13.1 KB logo derivative. The reduction in transfer size is verified. The mobile LCP release budget remains open.

## [Unreleased] - 2026-11-29

### Fixed
- **FEAT-006 Amendment V1, DEF-V1-01 (`/homepage-preview` only):** A poster that fails to load is now concealed, so the closing band shows the overlay only, with no broken-image icon or 1 px frame. The check also runs on mount, because the error can fire before hydration. With JavaScript off, a blocked poster still shows the browser's icon; this residual is noted for the planner.
- **FEAT-006 Amendment V1, DEF-V1-02:** A network failure on the WebM source alone now falls through to the MP4 instead of removing the video. React was passing the `<source>` error to the video's `onError`. The video now fails only on its own MEDIA_ERR, or when the last playable `<source>` fails. New pure helpers `isOwnMediaError`, `laterSourceRemains` and `posterBroken` in `closingVideoPolicy.js` are covered by `verifyClosingVideo`.
- Verified: `npm.cmd test` and `npm.cmd run build` exit 0 with the flag off (17 routes) and on (18). The flag-off `dist/` is byte-identical to the V0 baseline (`diff -r`). Flag-on gzip growth over the first V1 build is about +370 B (JS +294, `preview.css` +73, HTML +1). Designer and QA retests are pending.

### Added
- **FEAT-006 Amendment V1, S-6 background video (`/homepage-preview` only):** A muted, looping, decorative video plays behind the closing band. It is loaded after hydration only near S-6, at 768 px and wider, and never under reduced motion, forced colours or Save-Data. Narrower viewports and JavaScript-off visitors get a lazy poster under the same overlay. A pause control (D-44 "Pause background video", `aria-pressed`) stores `closing-band-video = "paused"`. A paused `living-background` also starts the video paused. New modules: `ClosingBandVideo.jsx`, `useClosingVideo.js`, `closingVideoPolicy.js`. The video and poster are registered as `VID-01`/`VID-02` (AI-generated, Google Gemini; account terms not yet confirmed). `test/verify_homepage_preview.cjs` gains a `// FEAT-006 V1` section and rescoped base checks.
- **FEAT-006 Amendment V1:** The flag-on prerender copies the four web files (WebM 1,541,767 B, MP4 1,582,885 B, WebP 13,848 B, JPEG 24,257 B) into `dist/homepage-preview/`. Their SHA-256 values are pinned in the test.

### Verified
- **FEAT-006 Amendment V1:** `npm.cmd run build` and `npm.cmd test` exit 0 with the flag off (17 routes) and on (18). The flag-off `dist/` is byte-identical to the pre-V1 baseline (`diff -r`), with no `closing-band` file or string. With the flag on, `<main>` changed only in the two preview HTML files.
  - Flag-on gzip growth: JS +2,178 B, `preview.css` +666 B, preview HTML +140 B.
  - A developer smoke run in headless Chrome passed at 768, 1024, 1440, 390 and 360 px, plus reduced motion and four failure paths (`docs/homepage-lower/task.md` T-V1-16).
  - Awaiting the design check (stage 5), QA (stage 6) and Gate C. The owner's confirmation of the generator account terms is a Gate C precondition for any public rollout (GV-4).

## [Unreleased] - 2026-11-26

### Added
- **FEAT-006, homepage lower-section story (`/homepage-preview` only):** The preview no longer reuses the `/` sections below the opening. A new `HomepageLower` component renders six sections in the preview root: who we work with, service paths, how we work, illustrative example, about, and closing. Supporting changes:
  - All copy comes from the new `src/data/homepageLowerContent.js`, which also holds the image register for six designer-drawn inline SVG illustrations (`HomepageLowerIllustrations.jsx`).
  - New fact exports `COMPANY_LOCATION` and `SOFTWARE_DELIVERY` in `companyData.js`. Only the new module uses them.
  - A one-time, transform-only scroll-in rise per section (`useSectionRise`, `sectionRisePolicy.js`) uses Web Animations and has no start state in HTML or CSS (ADR-007).
  - `test/verify_homepage_preview.cjs` is extended.

### Removed
- **FEAT-006:** Removed the HA-02/HA-03 preview card images, `SERVICE_IMAGES`, and the `homepage-preview-media` WebP copy step in `prerender.js` (Gate B G-6).

### Verified
- **FEAT-006:** `npm.cmd run build` and `npm.cmd test` pass with the flag off (17 routes) and on (plus `/homepage-preview`). `<main>` hashes for `/` and every default route equal the pre-change baseline in both modes. Only the two preview HTML files changed.
  - The flag-off JS bundle is 533,286 bytes against a 533,315-byte baseline and contains no FEAT-006 code.
  - Flag-on gzip transfer grew by about 12.2 KB.
  - Awaiting the design check, QA and Gate C.

## [Unreleased] - 2026-11-25

### Changed
- **FEAT-003 Amendment A1, company-first preview (`/homepage-preview` only):** Replaced the Saurik Track hero scene and field-visit story with the approved company copy: new H1, supporting copy and action labels, two linked division cards (IT Infrastructure, Software & AI) with a three-item strip, and a "Why businesses choose SAURIK IT" section. All copy lives in the new `src/data/homepagePreviewContent.js`, built from new owner-confirmed fact exports (`SUPPORT_COMMITMENT`, `ON_SITE_SUPPORT`, `HARDWARE_CONFIRMED_OFFERINGS`). Extended `test/verify_homepage_preview.cjs`. `/` and every other route keep the same `<main>` HTML in both build modes; the flag-off entry bundle was renamed by a module-order change and contains no A1 code. Awaiting design check, QA, and Gate C.

### Fixed
- **FEAT-003 A1 DEF-09 (`/homepage-preview` only):** The division-card settle animation now uses `animation-fill-mode: backwards` instead of `both`, so its finished transform no longer overrides the pressed `translateY(1px)`. The settle still runs once, transform only. `test/verify_homepage_preview.cjs` checks the fill mode. Flag-off `<main>` hashes for `/` and `/hardware` are unchanged. Awaiting the designer's recheck.

## [Unreleased] - 2026-11-24

### Added
- **Design system proposal (draft, not binding) — `docs/design/design-system-proposal.md`:** Another agent session drafted a site-wide design system (Inter Variable typography, colour and surface tokens, 4-phase uplift roadmap) from the Stripe/Superlist references and the FEAT-003 preview. On 2026-11-24 the owner downgraded it from "binding" to a draft input for the future FEAT-004 spec: it was moved out of `agent-memory/`, annotated with known issues, the related lessons were set to Proposed, and its wording-only test (`verify_design_constitution.cjs`) was archived to `archive/design-constitution/` and removed from `npm test`.

### Changed
- **Governance & Instruction Synchronization (`AGENTS.md`):**
  - **Full Parity with `CLAUDE.md`:** Synchronized `AGENTS.md` with explicit human stakeholder approval under the Human Gatekeeper Rule.
  - **Feature Delivery Pipeline Codification:** Embedded the owner-defined 6-stage lifecycle table (`Spec` → `Gate A` → `Technical Solution` → `Gate B` → `Test Cases` → `Build` → `Design Check` → `Verification` → `Gate C`) and single `task.md` checklist rule.
  - **Route & Build Inventory:** Added build-gated preview route `/homepage-preview`, clean-URL `.html` alias architecture, and preview build command (`$env:HOMEPAGE_PREVIEW = 'true'; npm.cmd run build`).
  - **Pre-Release Testing Gate Update:** Formally mandated all 14 automated test suites (13 scripted verification suites `test/verify_*.cjs` + `node --test test/visitor-assistant.test.js`) and 17 pre-rendered static routes.
  - **Responsive & Callback Invariants:** Added the Header desktop navigation boundary rule (`xl` $\ge 1280$px) and the `CallbackForm.jsx` → `api/callback.js` → Supabase callback intake architecture.

## [Unreleased] - 2026-11-13

### Added
- **FEAT-003 homepage preview:** Added a build-gated, statically rendered review route with refined typography, one-time Saurik Track motion, and a responsive pair of illustrative service-card images. Added regression checks for original and preview output, image delivery, and analytics isolation.
- Added four project-scoped Codex agents that use the shared roles and skills in .agents/skills/.
- Added FastAPI handler authentication integration coverage and warmup failure and throttling checks. Modal logs on 2026-11-17 report an L4 GPU capacity wait; live synthesis remains unverified.

### Fixed
- Bound Maya authentication to the HTTP Authorization header and made unsuccessful warmup checks report unavailable.

### Added
- **FEAT-002 Production Voice Remediation Implementation:**
  - **FastAPI Bearer Token Authentication (`deploy/modal_maya_app.py`):** Enforced strict Bearer token header verification against `MAYA_AUTH_TOKEN` secret in the Modal container. Removed hardcoded plaintext tokens from all tracked codebase files.
  - **Lightweight Zero-Inference Health Check (`deploy/modal_maya_app.py`):** Added instant JSON health probe (`{ input: 'ping', health: true }`) returning 200 OK and model readiness without consuming GPU compute or invoking 2.5B parameter inference.
  - **Guarded & Rate-Limited Warmup (`api/tts.js`):** Applied `guardRequest` (20 req/min) to GET requests and targeted warmup to clients lacking native regional voices, awaiting health checks with a 2,000ms deadline.
  - **Serverless Response Sanitization & Telemetry (`api/tts.js`):** Added telemetry headers (`X-TTS-Engine`, `X-TTS-Latency-MS`, `X-TTS-Fallback`). Sanitized HTTP 502 responses to strictly mask upstream provider credentials, internal URLs, and raw error messages from client inspection.
  - **Targeted Client Warmup (`src/hooks/useVoiceAgent.js`):** Optimized `triggerContainerWarmup()` to only trigger background GET pings when the visitor's device actually lacks native voice support for the active language.
  - **Automated Runtime Verification Suite (`test/verify_tts_runtime.cjs`):** Authored in-memory socket-free test suite asserting warmup rate-limiting, Bearer token propagation, fast-fail timeout cascading, Maya 401 recovery, and zero-leak response degradation. Integrated as the 12th test suite in `npm test` (12/12 passing).
- **FEAT-002 production voice remediation plan (`docs/tasks/FEAT-002-production-voice-remediation-2026-11-13.md`):** Documented the live Bengali/Assamese audio failure, separate Maya and OpenAI recovery work, endpoint protection, warmup correction, runtime tests, and production release gate.

### Changed
- **Constitutional Governance Alignment (`AGENTS.md` & `CLAUDE.md`):**
  - **Complete Route Inventory:** Codified all live routes across Core & Company (`/`, `/software`, `/hardware`, `/about`, `/contact`, `/privacy`, `/terms`, `/refund-policy`), Products & Platforms (`/track`, `/arthos`, `/ai-chatbot`), Specialized Services (`/services/*`), and Industry Use Cases (`/use-cases/*`).
  - **Multi-Agent Operating Model:** Codified the 5 specialist roles (`role-product-planner`, `role-solution-architect`, `role-ui-ux-designer`, `role-fullstack-developer`, `role-qa-reviewer`) and the file-based Markdown handoff protocol (`docs/product/`, `docs/design/`, `docs/architecture/`, `docs/tasks/`, `docs/qa/`, `docs/handoffs/`).
  - **Product Truth Boundaries:** Codified Arthos Invoice Studio's local-first Chrome/Edge architecture with local persistence & 30-day trial, and Saurik Track's operational telemetry with verified trial URL and zero privacy invasion.
  - **Pre-Release Testing Gate:** Updated commands to mandate `npm.cmd test` (10 automated verification suites) and `npm.cmd run build` (17 pre-rendered static HTML routes) prior to release.

### Added
- **FEAT-002: Maya TTS Latency Mitigation & Sentence Pipelining:**
  - **Sentence-Pipelined Fast-Path (`src/hooks/useVoiceAgent.js`):** Extracted `splitSentencesForSpeech()` to split multi-sentence replies on Latin (`.!?`) and Indic (`।`, `\n`) boundaries. Dispatches Sentence 1 immediately to reduce Time To First Audio (TTFA) to $\le 1.2$s.
  - **Sequential Audio Queue & Prosodic Stitching:** Chained playback of Sentence 1 while pre-fetching subsequent chunks in the background, buffering transitions with a 100ms prosodic rest without clipping or popping.
  - **Barge-In Cancellation:** Managed `AbortController` in `cloudAbortRef` to immediately terminate in-flight chunk requests and pause audio elements on user interruption.
  - **Proactive Container Warmup (`api/tts.js`):** Enabled non-blocking `GET /api/tts?warmup=true` keepalive handler to pre-warm Modal GPU container during user speech input.
  - **ADR-004 Codified (`docs/decisions.md`):** Documented architecture decisions, trade-offs, and consequences for Sentence-Pipelined TTS.
  - **Automated Verification Harness (`test/verify_tts_latency.cjs`):** Authored test suite asserting sentence chunking, warmup query handling, audio queue chaining, and zero-cost native engine compliance (now 11/11 test suites in `npm test`).
- **Modular Agent Skill Architecture (`.agents/skills/`):**
  - **Decoupled Persona Roles vs. Modular Tactical Skills:** Separated monolithic agent definitions into focused, reusable `SKILL.md` playbooks with YAML frontmatter schemas.
  - **PO Modular Skills:**
    - `po-discovery`: Problem framing, target audience profiling, and separating verified facts from assumptions.
    - `deliver-prd`: Authoring structured Product Requirements Documents with strict scope boundaries.
    - `deliver-user-stories`: Authoring atomic user stories with Dual-Path Given/When/Then acceptance criteria (Happy Path + Failure/Recovery Path).
    - `po-prioritization`: MoSCoW prioritization and dependency sequencing grounded in real business value.
    - `po-decision-management`: Stakeholder clarifications and the 5-category Taxonomy of Truth.
  - **Solution Architect Modular Skills:**
    - `architect-context-assessment`: Codebase inspection, runtime analysis, and architectural constraints verification.
    - `solution-design`: Proportionate system topology, component composition, client/server boundaries, and failure paths (`architecture.md`).
    - `architecture-tradeoff-analysis`: 7-step technology selection comparing build/run cost, complexity, performance, and vendor lock-in.
    - `architecture-decision-records`: Authoring and maintaining ADRs in `docs/decisions.md` (Context, Drivers, Decision, Consequences, Validation).
    - `api-and-integration-design`: Serverless API route schemas, HTTP status codes, fast-fail timeout ceilings, and telemetry headers.
    - `website-security-architecture`: Defensive security, zero client credential leakage, input sanitization, anti-abuse, and log privacy.
    - `implementation-planning`: Structured, ordered developer tasks with file paths, test assertions, dependencies, and rollback strategies.
  - **Fullstack Developer Modular Skills:**
    - `developer-codebase-exploration`: Inspects existing components, styles, routes, and developer lessons before editing.
    - `website-feature-implementation`: Implements user stories with idle, loading, success, and error states (preserving form input).
    - `frontend-react-implementation`: Builds responsive (360px–1440px), accessible (WCAG 2.2 AA) React components with Tailwind design tokens.
    - `website-api-implementation`: Implements Vercel serverless endpoints (`api/`) with input validation, fast-fail timeouts, and telemetry.
    - `systematic-debugging`: Methodical 6-step root-cause debugging under the 2-attempt anti-thrashing circuit breaker.
    - `developer-testing`: Authors automated assertion scripts (`test/verify_*.cjs`) and verifies `npm test` & SSG production builds.
    - `secure-web-implementation`: Enforces zero client secrets, server-only secret retrieval, input sanitization, and PII-free logging.
    - `verification-before-completion`: Audits deliverables before handoff: transparently states what was tested, results, and what is unverified.
  - **UI/UX Designer Modular Skills:**
    - `ux-design-brief`: Evaluates requirements, user context, brand rules, and prior design lessons (`design.md`).
    - `ux-journey-mapping`: Maps visitor journeys, sitemaps, entry points, and conversion flows, strictly labeling hypotheses.
    - `website-wireframing`: Defines page structure, section sequence, and mobile-vs-desktop layout grids.
    - `visual-design-and-art-direction`: Establishes visual mood, typography hierarchy, palette application, and Lucide icon discipline.
    - `website-design-system`: Manages design tokens and the 8 mandatory component interaction states.
    - `responsive-interaction-design`: Specifies viewport adaptations (360px–1440px), mobile menu drawers, and reduced motion.
    - `accessibility-and-usability-review`: Conducts WCAG 2.2 AA audits, contrast checks ($\ge 4.5:1$), and visible focus verification.
  - **QA Reviewer Modular Skills:**
    - `qa-acceptance-review`: Deconstructs user stories into Happy Path, Failure Path, and Edge Case scenarios.
    - `qa-risk-based-test-planning`: Evaluates change blast radius (Tier 1 to 4) to select proportionate testing depth.
    - `qa-browser-testing`: Exercises end-to-end user journeys, forms, and error states from a visitor's perspective.
    - `qa-code-review`: Audits code diffs for unhandled errors, secret leaks, missing tests, and shared component regressions.
    - `qa-responsive-visual-review`: Audits rendering across 360px–1440px viewports, text overflow, and layout fidelity against design tokens.
    - `qa-accessibility-testing`: Audits WCAG 2.2 AA: keyboard navigation, visible focus rings, form labels, and color contrast ($\ge 4.5:1$).
    - `qa-api-integration-testing`: Validates serverless endpoints (`api/`), status codes, 7.5s fast-fail timeouts, and telemetry headers.
    - `qa-defect-triage-and-retest`: Standardizes reproducible defect reports with severity ratings and verifies post-fix retests.
    - `qa-release-readiness`: Synthesizes test runs into an evidence-based GO / NO-GO recommendation (Passed, Failed, Blocked, Untested).
  - **Cross-Role Shared Skills:**
    - `agent-handoff`: High-density structured handoff package and contract reusable across all roles (Product -> Architecture/UX -> Development -> QA).
    - `team-learning`: Standardized protocol for Step 0 Pre-Flight memory reading, Anti-Thrashing Circuit Breaker (max 2 attempts), post-flight empirical lesson logging, and the Lesson Graduation Ladder.
  - **Role Orchestrators (`role-product-planner`, `role-solution-architect`, `role-fullstack-developer`, `role-ui-ux-designer`, `role-qa-reviewer`):** Refactored personas to orchestrate modular skills while anchoring role memory and constitutional guardrails.
  - **Test Suite Alignment (`test/verify_recursive_learning.cjs`):** Enhanced automated test harness to assert YAML frontmatter, tactical sections, and schemas for all 38 modular skills and 5 role personas (10/10 test suites passing).
- **Recursive Learning and Project Memory System (`agent-memory/`, `docs/`, `AGENTS.md`):**
  - **Persistent Role Memory (`agent-memory/`):** Created role-specific lesson logs (`product-lessons.md`, `design-lessons.md`, `architect-lessons.md`, `developer-lessons.md`, `qa-lessons.md`) and cross-cutting `shared-lessons.md`.
  - **Structured Lesson Schema:** Enforced empirical fields (`Date`, `Role`, `Task`, `Context`, `Problem`, `Cause`, `Action`, `Evidence`, `Result`, `Status: Observed | Proposed | Verified | Superseded`).
  - **Architecture Decision Records (`docs/decisions.md`):** Documented ADR-001 (Zero-Cost Voice), ADR-002 (Fast-Fail Timeout & Cloud Fallback), and ADR-003 (Recursive Agent Learning Protocol).
  - **Living Requirements (`docs/requirements.md`):** Established living requirements repository covering product scopes, target users, and non-functional constraints.
  - **Constitutional Learning Protocol (`AGENTS.md`):** Integrated pre-task memory reading, post-task outcome recording, **Anti-Thrashing Circuit Breaker** (max 2 focused attempts), and the **Human Gatekeeper Rule** (only Human Stakeholder can approve promoting lessons into `AGENTS.md`).
  - **Automated Verification Harness (`test/verify_recursive_learning.cjs`):** Automated test suite verifying memory files, structured schemas, ADRs, requirements, and AGENTS.md protocols (now 10/10 test suites in `npm test`).

## [1.13.0] - 2026-11-07

### Added
- **Multi-Tier Resilient TTS Fallback Engine (`api/tts.js`, `src/hooks/useVoiceAgent.js`, `deploy/modal_maya_app.py`):**
  - **7.5s Fast-Fail Timeout Protection:** Replaced blocking 45s wait in `api/tts.js` with configurable `MAYA_TTS_TIMEOUT_MS = 7500` (7.5s). If Maya is cold or offline, the system aborts gracefully and immediately cascades to OpenAI `tts-1`, returning audio in ~2.9s rather than freezing the interface.
  - **Engine Header Telemetry:** Injected `X-TTS-Engine: maya2-native` and `X-TTS-Engine: openai-tts-1` headers to trace exact audio synthesis sources.
  - **Graceful Client-Side Degradation:** `src/hooks/useVoiceAgent.js` cleanly handles missing cloud keys or 502 responses by presenting a non-intrusive status notice while preserving the continuous hands-free call loop (`scheduleRelisten()`).
  - **Modal Keep-Alive Extension:** Increased container `scaledown_window` from 180s (3m) to 600s (10m) in `deploy/modal_maya_app.py`, ensuring users in active voice conversations enjoy warm <4s latency.
  - **Dedicated Automated Fallback Test Harness (`scripts/test_tts_fallback.cjs`):** Automated verification testing Maya offline cascading, graceful 502 payloads, and live synthesis.
- **Expanded 7-Language Indic Voice Matrix (`src/hooks/useVoiceAgent.js`, `api/chat.js`, `api/tts.js`, `src/data/chatContext.js`):**
  - Added full native and serverless voice support for **Assamese (`as-IN`)**, **Gujarati (`gu-IN`)**, **Tamil (`ta-IN`)**, and **Telugu (`te-IN`)**, complementing **English (`en-IN`)**, **Bengali (`bn-IN`)**, and **Hindi (`hi-IN`)**.
  - Script auto-detection regex handles Unicode code point ranges for Tamil (`\u0B80-\u0BFF`), Telugu (`\u0C00-\u0C7F`), Gujarati (`\u0A80-\u0AFF`), Bengali/Assamese (`\u0980-\u09FF` with `ৰ`/`ৱ` differentiator), and Devanagari (`\u0900-\u097F`).
  - Modal serverless function `deploy/modal_maya_app.py` redeployed with regex script-level language routing.
- **7-Language Automated Benchmark Audit (7/7 Passed):**
  - Ran automated validation against live Modal GPU endpoint (`scripts/test_maya_tts.cjs`).
  - Warm inference latency averaged ~4.1 seconds across Indic languages:
    - English (`en-IN`): PASS (401.3 KB, initial cold-start)
    - Bengali (`bn-IN`): PASS (5.7s, 442.5 KB)
    - Assamese (`as-IN`): PASS (3.7s, 397.5 KB)
    - Gujarati (`gu-IN`): PASS (3.3s, 326.3 KB)
    - Tamil (`ta-IN`): PASS (3.5s, 360.0 KB)
    - Telugu (`te-IN`): PASS (4.6s, 371.3 KB)
    - Hindi (`hi-IN`): PASS (4.1s, 408.8 KB)
  - Audio artifacts saved to `test/output/maya_test_*.wav` in valid 24kHz mono PCM WAV format.
- **Dual-Engine Voice Pipeline Rule (`AGENTS.md`):** Codified the separation of cognitive text generation (LLM layer) from audio speech synthesis (Zero-Cost Web Speech + Maya 2 on Modal fallback).
- **Verified Maya 2 Native Serverless GPU Deployment (`deploy/modal_maya_app.py`):**
  - Successfully deployed to Modal.com Serverless GPU (`https://phoenixdelta74--saurik-maya2-tts-mayattsservice-speech.us-east.modal.run`) powered by an NVIDIA L4 GPU (24GB VRAM).
  - Model weights permanently cached on Modal Volume `maya2-weights`.
  - Tri-lingual benchmark passed (3/3): English (en-IN), Bengali (bn-IN), and Hindi (hi-IN) generated 24kHz WAV audio files in `test/output/` with warm latency under 4.3 seconds.
- **Skill Routing Matrix (`skill-routing.md`):** Master registry and routing engine detailing workspace and system skills, trigger conditions, input/output contracts, and execution prioritization.
- **Dedicated Maya & Voice AI Skills (`.agents/skills/`):**
  - `maya-serverless-deployer`: Runbook and packaging workflow for deploying Maya 2 Native 2.5B parameter Indic TTS model to Modal Serverless GPU (NVIDIA L4 24GB VRAM) with persistent volume caching and Bearer token authentication.
  - `voice-audio-benchmark-tester`: Automated benchmark and validation harness for testing tri-lingual audio synthesis (English, Bengali, Hindi), auditing 24kHz sampling, verifying MIME types, and calculating warm vs cold latency.
  - `website-voice-integration`: Workflow to connect the serverless Maya endpoint to the website's `api/tts.js` and `src/hooks/useVoiceAgent.js` while strictly respecting the **Zero-Cost Native Voice Engine Rule**.
- **Serverless GPU Deployment Package (`deploy/modal_maya_app.py`):** Standalone Modal application serving Maya 2 Native via FastAPI web endpoint, with auto-scaling to zero and persistent model volume caching.
- **Automated Tri-Lingual Benchmark Runner (`scripts/test_maya_tts.cjs`):** Automated test suite for testing English, Bengali, and Hindi synthesis with latency reporting and audio asset generation in `test/output/`.
- **Living Change Witness (`change-log.md`):** Active change-tracking file for ongoing infrastructure modifications.

### Changed
- **Serverless TTS Fallback Proxy (`api/tts.js`):** Extended proxy with `MAYA_TTS_ENDPOINT` and `MAYA_TTS_KEY` support, cascading from Maya Serverless GPU to OpenAI `tts-1` with 10s timeout protection.
- **Technical Architecture (`architecture.md`):** Extended Section 11 with Section 11.5 documenting the hybrid Serverless GPU pipeline, Bengali fallback flow, and zero-cost compliance guarantees.

## [1.12.5] - 2026-11-07

### Fixed
- **Arthos claims match the app as built (`public/arthos/index.html`, `src/pages/Arthos.jsx`, `src/data/chatContext.js`, `src/components/ChatWidget.jsx`):** The page and the AI assistant no longer present a Windows EXE "Arthos Desktop" or a cloud-storage "Arthos Cloud" as available. Arthos is described as a web app for Chrome/Edge on Windows with records kept in the browser on the customer's computer; Arthos Cloud is marked as planned. Trial changed from 60 to 30 days with read-only access after it ends (Arthos decisions D-03, D-05). Business Health exports and Tally files are stated plainly instead of "only where verified".
- **Social preview (`public/arthos/og-image.png`):** og:image and twitter:image now use a 1200x630 PNG; Facebook, LinkedIn, and X do not render SVG previews.
- **Footer and sitemap:** Added a Terms link to the Arthos footer and updated the `/arthos/` sitemap `lastmod`.

### Added
- **Launch switch (`public/arthos/launch-config.js`):** A `live` state that points every CTA at `https://arthos.saurikit.in/`. The page stays on `prelaunch` until sign-up and purchase are verified on production.

## [1.12.4] - 2026-10-09

### Fixed
- **Long Spoken Questions (`src/hooks/useVoiceAgent.js`):** Desktop browsers now use continuous recognition and submit after a ~1.8s pause (or "Done Speaking"), so long questions are no longer cut off at the first breath. Android/iOS keep single-phrase mode because their continuous mode repeats or drops results. Cancelled rounds (close / end call) are discarded instead of submitted.
- **Accuracy Claims (`src/pages/AiChatbot.jsx`):** Replaced "Zero Hallucinations" headings, chip, and "guarantee" FAQ wording with descriptions of the grounding and handoff safeguards.
- **Voice/Chat Accessibility (`src/components/voice/VoiceAgentPanel.jsx`, `src/components/ChatWidget.jsx`):** Language listbox supports Arrow/Home/End/Escape/Tab with focus return, and Escape no longer closes the whole dialog while the menu is open; the assistant dialog traps Tab focus; mobile Chat/Voice tabs expose `aria-pressed`; header, mute, language, and tab controls meet the 44px touch target, and the hands-free switch has an enlarged hit area.

## [1.12.3] - 2026-10-09

### Fixed
- **Voice Agent Reliability (`src/hooks/useVoiceAgent.js`, `src/components/ChatWidget.jsx`, `src/components/voice/VoiceAgentPanel.jsx`):**
  - Speech recognition is created once instead of being torn down on every message, removing the spurious "Microphone notice: aborted" error; raw error codes are replaced with plain-language messages.
  - Voice selection waits for `voiceschanged`, only uses a voice that matches the reply language, and detects the language from the reply script; when the device has no matching voice (typically Bengali) it falls back to `/api/tts`, or shows a text-only notice.
  - Replies are spoken in sentence-sized chunks with live utterance references, fixing Chrome's ~15s cut-off and stuck "Speaking…" state.
  - Hands-free mode retries after silence, keeps going when muted, and ends fully on close/end-call so the microphone cannot reopen after the assistant is closed; iOS speech is unlocked on the first tap.
  - Typed and quick-topic replies are no longer read aloud; only voice turns are spoken.
- **Language Handling (`api/_lib/llmProviders.js`, `src/components/ChatWidget.jsx`):** The voice language is sent only for voice turns, so typed Hindi/Bengali is answered in the same language instead of being forced to English.
- **Chatbot Model & Prompts (`api/_lib/llmProviders.js`, `src/data/chatContext.js`):** OpenRouter default switched to `google/gemini-2.5-flash` with low, hidden reasoning to avoid slow or empty replies; prompts now forbid markdown/emoji, no longer push the model to add facts beyond its sources, resolve the conflicting length rules, and replace absolute "zero hallucination" claims with described safeguards.
- **API Abuse Protection (`api/_lib/requestGuard.js`, `api/chat.js`, `api/tts.js`):** Origin allow-list (same host, saurikit.in, localhost, plus `ALLOWED_ORIGINS`) and best-effort per-instance rate limits (chat 20/min, TTS 10/min per IP); stricter `source`/`lang`/history validation.
- **Embeddable Widget (`public/widget/widget.js`, `services/chatbot_engine/widget/widget.js`):** Citation links are built as DOM nodes with http(s)-only URLs (fixes XSS via crawled titles/URLs); voice language from `data-lang` or `<html lang>`; reply speech language detected from script; history capped; failed turns removed; error message now visible on non-200 responses; guarded `localStorage` and `recognition.start()`.
- **RAG Engine (`services/chatbot_engine/app/`):** Grounded replies (including the no-answer reply) follow the visitor's language; the no-answer fallback is localised for Hindi/Bengali; retrieval uses the last two user turns for follow-ups; session creation now requires an Origin header when a bot has an allowed-domain list.

## [1.12.2] - 2026-10-09

### Fixed
- **Chatbot AI Comprehensive Audit & Quality Hardening:**
  - **Dynamic Route Mode & Dependency Synchronization (`src/components/ChatWidget.jsx`):** Eliminated `pageMode` stale closure by referencing route mode via ref and added missing `isAiChatbot` to `currentQuestions` `useMemo` dependency array, ensuring suggested prompts update across all route transitions.
  - **Embeddable Widget Voice Readout Activation (`public/widget/widget.js`, `services/chatbot_engine/widget/widget.js`):** Resolved dead code condition in Web Speech synthesis by passing `isVoice` input origin flag into `sendMessage()`, allowing the chatbot to speak answers aloud when queried by voice.
  - **Provider Header Verification (`api/_lib/llmProviders.js`):** Corrected OpenRouter default `HTTP-Referer` fallback domain to `https://www.saurikit.in`.
  - **PostgreSQL RLS Public Key Session Resolution (`001_initial_schema.sql`):** Added public `SELECT` policy for active bots and associated domains, preventing session lookup lockouts on clean multi-tenant databases.
  - **Origin Prefix Hijacking Prevention (`services/chatbot_engine/app/main.py`):** Replaced loose `.startswith()` origin comparison with exact hostname and slash-delimited path validation.
  - **HTML Parser Deprecation Cleanup (`services/chatbot_engine/ingestion/parser.py`):** Replaced deprecated `text=` argument with `string=` in BeautifulSoup comment extraction.
  - **Async Test Framework Configuration (`services/chatbot_engine/tests/`):** Added AnyIO test fixture (`conftest.py`) and updated test marks to guarantee 100% test execution (4/4 passed).

## [1.12.1] - 2026-10-02

### Fixed
- **Client Hydration Blank Page Crash (`src/App.jsx`):**
  - Resolved `Uncaught ReferenceError: CustomSoftware is not defined` caused by a missing import statement for `CustomSoftware` in `src/App.jsx`.
  - While static SSG prerendering succeeded via `entry-server.jsx`, the client-side JavaScript bundle previously threw an uncaught runtime reference error upon evaluating the `<CustomSoftware />` route element during `ReactDOM.hydrateRoot`, causing web browsers to blank out.
- **Resilient UI Error Boundary & Hydration Fallback (`src/components/ErrorBoundary.jsx`, `src/main.jsx`):**
  - Introduced accessible, branded `ErrorBoundary` component displaying a recovery dialog rather than an unmounted blank screen if an unhandled UI error occurs.
  - Wrapped client application with `ErrorBoundary` and fortified `src/main.jsx` with a try/catch hydration fallback to a fresh client render in case of fatal hydration anomalies.
- **Automated Bundle Integrity Verification (`test/verify_seo_prerender.cjs`):**
  - Added automated test #8 verifying that every component referenced in `src/App.jsx` route elements is explicitly imported or declared in `src/App.jsx`.
  - Verified client bundle `dist/assets/index-*.js` contains zero unimported route component identifiers.

## [1.12.0] - 2026-10-02

### Added
- **Terms of Service Page (`src/pages/Terms.jsx`, route `/terms`):**
  - Comprehensive business terms covering Saurik Track, Arthos Invoice Studio, Saurik AI Chatbot subscriptions, custom software, and regional hardware delivery.
  - Dedicated AI terms: Grounding guarantees, strict RAG retrieval bounds, human review requirements, origin allowlisting, and acceptable use policies.
  - 18% GST terms (9% CGST + 9% SGST for Tripura, 18% IGST interstate) and liability caps under Indian law.
- **Cancellation & Refund Policy Page (`src/pages/RefundPolicy.jsx`, route `/refund-policy`):**
  - Full compliance with Razorpay payment gateway activation requirements and Indian consumer protection norms.
  - Transparent 14-day evaluation periods, monthly cancellation rules, annual plan pro-rata terms, and setup fee refund guidelines (100% refundable prior to work commencement).
  - 5 to 7 banking working days refund timeline via Razorpay.
- **India DPDP Rules 2025 Privacy Policy Upgrade (`src/pages/Privacy.jsx`):**
  - Formal role classification under India's Digital Personal Data Protection Act 2023: SAURIK IT as Data Fiduciary for website visitors and Data Processor for customer chatbot widget deployments.
  - Multi-tenant PostgreSQL Row-Level Security (RLS) data isolation disclosure.
  - Data retention schedules: 90-day auto-purge for chat transcripts.
  - Designated named Grievance Redressal Officer in Agartala, Tripura with SLA response commitments.
- **SSG Prerendering & SEO Alignment:**
  - Registered `/terms` and `/refund-policy` in `src/entry-server.jsx`, `scripts/prerender.js` (19 physical HTML artifacts total), and `public/sitemap.xml`.
  - Added company footer links in `src/components/Footer.jsx` and metadata in `src/components/PageMetadata.jsx`.
  - Updated `test/verify_seo_prerender.cjs` asserting all 19 static HTML artifacts and canonical tags.

## [1.11.0] - 2026-10-02

### Added
- **Multi-Tenant AI Chatbot Backend Engine (`services/chatbot_engine/`):**
  - **Database & Row-Level Security DDL (`db/migrations/001_initial_schema.sql`):** 16 PostgreSQL tables with `pgvector` support, HNSW cosine vector index, and Row-Level Security (RLS) policies on every tenant table keyed to `current_setting('app.tenant_id')`.
  - **FastAPI Core Application (`app/main.py`):** Origin validation against `bot_domains`, JWT visitor session issuance (`/v1/widget/session`), RAG chat completion (`/v1/chat`), and visitor lead capture (`/v1/leads`).
  - **RAG Grounding & Anti-Hallucination Service (`app/services/rag_service.py`):** Embeds query, performs cosine similarity search, enforces `<SOURCE>` context delimiters, and guarantees zero-guess fallback with instant WhatsApp handoff if similarity < threshold.
  - **Lead Capture & Consent Logging (`app/services/lead_service.py`):** 10-digit mobile number validation, optional email, need description, and timestamped consent logging.
  - **Ingestion Pipeline (`ingestion/`):** Domain-scoped web crawler (`crawler.py`), document parser with HTML comment stripping and PDF extraction (`parser.py`), and 600-word sliding window chunker with SHA-256 deduplication (`chunker.py`).
  - **Provider Adapter Architecture (`app/providers/`):** Pluggable adapters for OpenAI and OpenRouter with token count metering and cost calculation.
- **Embeddable Shadow-DOM Widget (`public/widget/widget.js`):**
  - Self-contained vanilla JS widget (<15 KB) encapsulated in open Shadow Root to prevent host CSS reset collisions.
  - Instant WhatsApp human handoff button (`wa.me`) with prefilled lead context.
  - Client-native Web Speech STT/TTS toggle conforming strictly to the Zero-Cost Native Voice Engine Rule.
- **One-Command Client Onboarding CLI (`services/chatbot_engine/ingestion/onboard.py`):**
  - Instant 3-minute Done-for-You onboarding: creates tenant, registers bot and allowed origins, generates unique public key (`pk_live_...`), crawls and chunks client website/PDFs, and stores embeddings in `pgvector`.
  - Outputs copy-paste client `<script>` embed tag and auto-generates standalone preview test HTML file.
- **Automated Verification Suite (`test/verify_backend_engine.cjs`, `test/verify_onboard_cli.cjs`):**
  - 5-stage automated test verifying database schemas, RLS policies, RAG services, crawler, Shadow-DOM widget, and zero-cost voice compliance.
  - Added dedicated Onboarding CLI test suite (`test/verify_onboard_cli.cjs`) into `npm test` gate.

## [1.10.0] - 2026-10-02

### Added
- **Saurik AI Chatbot Product Landing Page (`/ai-chatbot`):**
  - Built dedicated B2B conversion page `src/pages/AiChatbot.jsx` featuring high-converting value propositions for Tripura & Northeast India SMBs.
  - Interactive RAG simulator demonstrating real-time knowledge grounding, verified citations, and instant fallback logic.
  - Regional industry use-case cards: Healthcare Clinics, Tourism & Homestays, Coaching Institutes, and Retail/Wholesale Distribution.
  - Transparent pricing grid (Starter ₹1,499/mo, Growth ₹3,999/mo, Pro ₹7,999/mo) and Done-For-You Setup package (₹4,999 one-time).
  - 4-step delivery process (Understand, Plan, Deliver, Support) and comprehensive FAQ accordion.
  - Embedded JSON-LD structured data schemas (`SoftwareApplication`, `BreadcrumbList`, and `FAQPage`).
- **Contact & Inquiry Routing (`src/pages/Contact.jsx`):**
  - Added `ai_chatbot` topic to service selector and URL query parameter preselection (`/contact?topic=ai_chatbot`).
  - Added dedicated dynamic trial & demo preparation card with custom dataset guidelines.
- **Site-Wide Navigation & SEO Integrations:**
  - Added "Saurik AI Chatbot" with "NEW" badge to desktop products popover and mobile drawer in `src/components/Header.jsx`.
  - Added to software services list in `src/components/Footer.jsx` and feature links in `src/pages/Home.jsx`.
  - Registered route in client router `src/App.jsx` and static prerenderer `src/entry-server.jsx` and `scripts/prerender.js`.
  - Added `https://www.saurikit.in/ai-chatbot` to `public/sitemap.xml` with priority 0.9.
  - Added metadata definitions to `src/components/PageMetadata.jsx`.
- **Chatbot Knowledge Grounding & Mode Routing (`src/data/chatContext.js`, `api/chat.js`, `src/components/ChatWidget.jsx`):**
  - Added `AI_CHATBOT_KNOWLEDGE` to `GROUNDING_CONTEXT` and created `AI_CHATBOT_CHAT_SYSTEM_PROMPT`.
  - Configured `api/chat.js` to route system prompt on `mode === 'ai-chatbot'`.
  - Updated `src/components/ChatWidget.jsx` to detect `/ai-chatbot` route, pass mode to API, and provide 6 contextual prompt pills.
- **Automated Verification Test Suites:**
  - Updated `test/verify_seo_prerender.cjs` to assert `dist/ai-chatbot/index.html` (17 SSG artifacts total), sitemap, and contact form handling.
  - Updated `test/verify_chatbot.cjs` with Test 9 verifying grounding, mode forwarding, and widget contextual prompts.

## [1.9.0] - 2026-09-29

### Fixed
- **SEO Audit Bug Fixes (Pre-Productization Baseline):**
  - **Phone Link RFC Compliance (`companyData.js`, `Footer.jsx`, `Contact.jsx`):** Removed internal space in `COMPANY_INFO.phone` (`'9862087157'`) ensuring all `href="tel:..."` links generate valid `tel:+919862087157` URIs without spaces while preserving readable formatting in `phoneDisplay` (`'+91 98620 87157'`).
  - **Locale Alignment (`index.html`, `PageMetadata.jsx`, `scripts/prerender.js`):** Corrected `og:locale` from `en_US` to `en_IN` across HTML head templates and SSR prerendering.
  - **Twitter Meta URL Alignment (`scripts/prerender.js`, `PageMetadata.jsx`):** Added dynamic `twitter:url` tag injection matching the page's canonical URL, fixing `/contact` (and other inner routes) from falsely displaying the homepage root URL.
  - **Trailing Slash Consistency for Product Landings (`Header.jsx`, `Footer.jsx`, `Home.jsx`, `Software.jsx`, `TrackHeader.jsx`):** Standardized all internal product navigation links to `/track/` and `/arthos/` to strictly match the canonical URLs and `sitemap.xml`.
- **Automated Verification Test Suite (`test/verify_seo_prerender.cjs`):**
  - Added Test 7 asserting valid `tel:+919862087157`, `og:locale=en_IN`, `/contact` twitter URL, and trailing-slash internal links.

## [1.8.0] - 2026-09-26

### Added
- **Dedicated Priority Service Pages:**
  - Built `/services/website-development`: Full responsive guide with Tripura/Agartala focus, deliverables, 3 scope tiers, FAQs, and contact CTA.
  - Built `/services/cctv-installation`: Commercial, retail, and residential surveillance, NVR calculations, technical boundaries, and quote CTA.
  - Built `/services/custom-software`: B2B operational portals, database architecture, offline sync tools, and consultation CTA.
- **Build-Time Static Prerendering (SSG) Pipeline (`scripts/prerender.js`, `src/entry-server.jsx`):**
  - Generates physical `dist/<route>/index.html` for all routes at build time via React `renderToString` and Vite SSR.
  - Generates custom `dist/404.html` with `noindex,follow` for real HTTP 404 error responses on unknown paths.
  - Updated client entry `src/main.jsx` with `hydrateRoot` when pre-rendered DOM is present.
- **Header & Mobile Navigation Services Integration (`Header.jsx`):**
  - Added desktop "Services" dropdown popover with icons and summaries for the 3 priority services.
  - Added "Priority Services" section to the mobile slide-out drawer.
- **Automated SEO & Static Prerender Test Suite (`test/verify_seo_prerender.cjs`):**
  - Validates 16 prerendered static HTML files in `dist/`, canonical URLs, meta tags, `robots.txt`, `sitemap.xml`, and clean Vercel config.

### Changed
- **Canonical Domain & Signal Alignment:**
  - Aligned all signals strictly to `https://www.saurikit.in` across `index.html`, `public/sitemap.xml`, `public/robots.txt`, `public/track/index.html`, `public/arthos/index.html`, `PageMetadata.jsx`, and test suites.
  - Aligned company email to `contact@saurikit.in` and phone to `+91 98620 87157`.
- **Homepage Positioning & Clarity (`Home.jsx`):**
  - Updated hero H1 to *"Software, Field-Team Tools and IT Services in Tripura"*.
  - Replaced internal strategy labels ("PRIMARY WEDGE", "Supporting Digital", "Supporting Physical") with clear customer labels ("Field-Team Software", "Software & AI", "Regional IT Hardware").
  - Linked overview cards directly to dedicated service guides.
- **Cross-Service Navigation:**
  - Added direct links to `/services/website-development` and `/services/custom-software` from `Software.jsx`.
  - Added direct links to `/services/cctv-installation` from `CCTVSelector.jsx`.
  - Added priority service links to `Footer.jsx`.

### Fixed
- **Direct Page Access & 404 Errors on Vercel (`vercel.json`, `dist/`):**
  - Resolved Vercel 404 errors on direct visits and refreshes to `/software`, `/hardware`, `/about`, `/privacy`, and `/contact?topic=saurik_track` by outputting physical `dist/<route>/index.html` files.
  - Nonexistent routes now return genuine HTTP 404 with custom `dist/404.html`.
- **Product Enquiry Flow (`Contact.jsx`):**
  - Added `saurik_track` option in enquiry dropdown, automatically preselected from `?topic=saurik_track`.
  - Added dynamic 30-day trial and 1-2 van pilot setup guidance when Saurik Track is selected.
- **Demand Planning AI Knowledge Base Grounding (`chatContext.js`, `api/chat.js`, `ChatWidget.jsx`):**
  - Grounded the new Demand Planning Use Case (`/use-cases` and dedicated industry routes for FMCG, manufacturing, and apparel) into the AI assistant's core knowledge base via `USE_CASES_KNOWLEDGE` and `USE_CASES_CHAT_SYSTEM_PROMPT`.
  - Added route detection (`isUseCases`) and tailored starter questions for `/use-cases` in `ChatWidget.jsx`, along with `mode === 'use-cases'` support in `api/chat.js`.
  - Added automated test 8 in `test/verify_chatbot.cjs` verifying knowledge grounding and ChatWidget integration.
- **Demand-planning demo visual alignment:**
  - Set the use-case page to the site canvas, navy text, and teal actions. Headings use Outfit at the Software page size, and body and labels use Inter at 14px or larger. The forecast panel remains the single navy stage.
- **Demand-planning demo selling copy and links:**
  - Rewrote the use-case headline around stock, production, and buy decisions, and added three visible questions about real projects, forecast limits, and sample data.
  - Added industry addresses for FMCG, manufacturing, and apparel that reuse the same demo.
  - Linked the demo from the Software data-analytics section and the footer, and listed the four addresses in the sitemap. The header menu is unchanged.
- **Demand-planning use case (`/use-cases`):**
  - Added a self-contained sample demo for FMCG, manufacturing, and apparel. A visitor picks a domain, runs the sample analysis, and sees descriptive figures, a transparent three-month baseline forecast, and example planning options.
  - All figures are labelled sample data. The page does not claim forecast accuracy. Existing header, footer, and service pages are unchanged. The route is `/use-cases`.
  - Added `test/verify_use_case_analytics.cjs` to the `npm test` script.
- **Unified Global AI Advisor Across All Pages (`ChatWidget.jsx`, `chatContext.js`):**
  - Consolidated all AI interactions into the single, omni-present floating **Saurik AI Advisor** modal across every page of the website (including `/arthos` and `/track`).
  - Incorporated full operational specifications (`TRACK_OPERATIONS_KNOWLEDGE` and `ARTHOS_OPERATIONS_KNOWLEDGE`) directly into the global `GROUNDING_CONTEXT` so the AI assistant understands deep ground-reality questions (offline operation, fake GPS detection, mountain routes, van reconciliations, ₹699 pricing, Desktop vs Cloud, 60-day trials, GST document generation) from any page.
  - Expanded route-aware starter questions in `ChatWidget.jsx` with full question sets for Arthos and Track.
- **Cleaned Product Page Layouts (`Track.jsx`, `Arthos.jsx`, `Track.css`, `Arthos.css`):**
  - Removed redundant duplicate inline chat boxes from `/track` and `/arthos` FAQ sections, eliminating clutter and providing a clean, distraction-free reading experience while maintaining 100% of the knowledge in the floating AI Advisor.
  - Archived previous inline chat components to `archive/inline-chat/` per workspace preservation standards.
  - Purged unused inline chat CSS, trimming the production CSS bundle by ~10 kB.
- **Verification Suite Alignment (`verify_chatbot.cjs`):**
  - Updated tests 6 & 7 in `test/verify_chatbot.cjs` to verify that both Track and Arthos operational knowledge are deeply grounded in the global chat context and that product pages maintain clean layouts. All test suites pass with 0 errors.

### Fixed
- **Voice Assistant Language Inversion & Speech Synthesis Cutoff (`chatContext.js`, `llmProviders.js`, `useVoiceAgent.js`):**
  - Enforced bidirectional language matching in `src/data/chatContext.js` and explicit affirmative English directives in `api/_lib/llmProviders.js`, preventing the model from inverting English queries into Hindi.
  - Calibrated voice prompt pacing to strictly 2 to 3 sentences, preventing browser Web Speech API (`SpeechSynthesis`) buffer overflow and mid-sentence audio cutoff.
  - Added dynamic Unicode script detection in `useVoiceAgent.js` (`speak()`) to ensure synthesizer voices automatically align with Devanagari, Bengali, or English text without speech synthesis error.
  - Included active `speechSynthesis.resume()` call prior to speaking to prevent browser playback stalls.

### Changed
- **Header Navigation Redesign (`Header.jsx`):**
  - Replaced the crowded flat row of products and services with a dedicated, accessible **"Products"** dropdown menu.
  - Grouped **Saurik Track** (`LIVE ERP`) and **Arthos Invoice Studio** (`INVOICING`) inside a floating flyout menu with feature summaries and iconography (`Compass`, `Receipt`).
  - Added strict `whitespace-nowrap` across all links and action buttons, completely eliminating two-line text wrapping, staggered heights, and mobile reflow issues on desktop/laptop displays.
  - Organized mobile drawer navigation into distinct "Software Products" and "Corporate Services" sections.

### Added
- **Arthos Blueprint Induction Proposal:** Added
  `docs/ARTHOS_BLUEPRINT_INDUCTION_RECOMMENDATIONS.md` with the recommended
  positioning, validation, website, funnel, content, measurement, risk, and
  founder-decision changes for a future growth-blueprint revision.

## [1.7.0] - 2026-09-23

### Added
- **Interactive Dual-Panel Voice & Chat Assistant (`ChatWidget.jsx`):**
  - Upgraded floating chat assistant into an interactive dual-panel popup modal.
  - On desktop (`md:` breakpoint), renders side-by-side: Text Chat Studio on the left, Voice Agent Studio on the right.
  - On mobile (< 768px), provides an accessible top tab switcher (`[💬 Text Chat]` and `[🎙️ Voice Agent]`) to prevent cramped layouts while maintaining unified audio/transcript state.
- **Neural Text-to-Speech Serverless Endpoint (`api/tts.js`):**
  - Added serverless endpoint using OpenAI `tts-1` (`nova` voice) returning `audio/mpeg` with audio caching headers and markdown-stripping speech text sanitization.
  - Implemented graceful HTTP 503 fallback when `OPENAI_API_KEY` is not present, triggering instant browser-native `speechSynthesis`.
- **Speech & Audio Orchestration Hook (`src/hooks/useVoiceAgent.js`):**
  - Integrated browser-native SpeechRecognition (`webkitSpeechRecognition`) for zero-cost, instant client-side speech-to-text.
  - Built dual-engine speech synthesis: streams high-fidelity neural audio from `/api/tts` with automatic fallback to natural browser voices.
  - Implemented real-time interruption: tapping the mic or speaking instantly halts active audio playback.
- **Voice Agent UI Components (`VoiceAgentPanel.jsx`, `VoiceVisualizer.jsx`):**
  - Built animated multi-ring audio visualizer orb reacting to speaking, listening, and idle states with bounce bars.
  - Added real-time interim speech transcript preview ("Hearing: ..."), microphone action button with pulse rings, and speaker mute/unmute control.
- **Zero-Cost Native Voice Engine Standard (`AGENTS.md`, `masterdeveloper.md`, `architecture.md`):**
  - Codified the non-negotiable architectural rule establishing client-side browser Web Speech APIs as the primary, zero-cost voice engine with zero recurring cloud API charges.
  - Added native multilingual selection supporting Indian English (`en-IN`), Hindi (`hi-IN`), and Bengali (`bn-IN`) for both Speech Recognition and Speech Synthesis.
  - Built continuous **Hands-Free Call Mode** with automatic 450ms acoustic cushion between speech ending and microphone reactivation for an effortless phone-call experience.
- **Automated Verification Suite (`test/verify_voice_assistant.cjs`):**
  - Added automated checks for zero-cost voice synthesis, hook lifecycle, continuous mode, and ChatWidget dual-panel layout integrated into `npm test`.
- **Apple Glass & UX Refinements (`ChatWidget.jsx`, `VoiceAgentPanel.jsx`):**
  - Locked in the 65% Apple Sheer Glass design token (`bg-white/65 backdrop-blur-3xl ring-1 ring-white/60`) with specular white highlights and deep blur.
  - Replaced the horizontal scrolling quick-prompt carousel with responsive in-chat topic suggestion cards displayed immediately upon opening the chat without horizontal scroll.
  - Unified branding across all surfaces to **"Saurik AI Advisor"** and purged internal developer cost wording from user-facing UI.
- **Multi-Model Routing & Strict Language Mirroring (`api/chat.js`, `api/_lib/llmProviders.js`, `chatContext.js`):**
  - Added source-based LLM routing: voice queries automatically run on OpenAI GPT for fast, natural spoken reasoning; text typing queries run on OpenRouter (Gemini Pro / Flash).
  - Enforced Language Matching Mandate: queries in Hindi or Bengali are guaranteed responses purely in Hindi (Devanagari) or Bengali, preventing unwanted English translation.

## [1.6.0] - 2026-09-15

### Added
- **Arthos Invoice Studio React SPA Integration (`src/pages/Arthos.jsx` & `src/pages/Arthos.css`):**
  - Integrated `Arthos.jsx` as a first-class React SPA route mounted under `/arthos` and `/arthos/` in `src/App.jsx`.
  - Scoped CSS under `.arthos-page` preventing global style leakage into the main application shell.
  - Implemented all 9 required semantic sections per `ARTHOS-LANDING-PAGE-SPEC-v2.md`: two-tier navigation, Hero with illustrative Business Health preview card, Desktop vs Cloud editions comparison, 5 structured business problem cards, 5 feature cards, 5-step workflow, data/backup isolation disclosure, 60-day trial status, and 7 native FAQ accordions.
  - Connected navigation links in `Header.jsx` (desktop and mobile) and `Footer.jsx` using React Router's `<NavLink>` and `<Link>` for instant client-side routing.
  - Extended automated test suite in `test/verify_arthos_spec.cjs` to enforce React SPA parity and App shell routing.

### Changed
- **Navigation Flow:** Converted external `<a>` tags for `/arthos` in Header and Footer into native React Router links.
- **Architecture Documentation:** Updated `architecture.md` (Section 10) to detail the dual-surface SPA and static SSR architecture for Arthos.

## [1.5.0] - 2026-09-15

### Added
- **Saurik Track Operations & Technical Specialist (`TrackInlineChat.jsx`):**
  - Built and mounted an inline interactive AI specialist directly inside the `#faq` section of `/track`.
  - Eliminates mobile clutter by rendering as a native in-page card rather than a viewport-obstructing floating widget.
  - Features high-contrast suggestion chips ("How does fake GPS detection work?", "Tally & Excel data export?", "Battery drain on budget phones?", etc.), conversational thread history, and direct trial handoff.
  - Grounded in `TRACK_CHAT_SYSTEM_PROMPT` containing 10 founder-verified operational and technical answers (location as evidence with manager exception queues, Android foreground battery checklists, offline SQLite queues, Tally field mapping, van damaged-goods stock separation, and shift-based privacy).
- **Dual-Mode Serverless AI API (`api/chat.js`):**
  - Added support for `mode: 'track'`, dynamically routing to `TRACK_CHAT_SYSTEM_PROMPT` while preserving corporate site knowledge under `mode: 'general'`.
- **Zero-JS Static Crawler Fallback (`public/track/index.html`):**
  - Added a matching static, crawler-friendly operational specialist card within `<section id="faq">` preserving all 10 section IDs and passing strict zero-JS SSR verification.
- **Automated Verification:**
  - Expanded `test/verify_chatbot.cjs` to validate dual-mode routing, prompt grounding, and inline mounting.

### Changed
- **Track CSS Styles (`src/pages/Track.css`, `public/track/styles.css`):**
  - Added comprehensive responsive styles for `.track-inline-chat-container`, suggestion chips, loading bounce dots, and mobile viewports.

## [1.4.0] - 2026-09-14

### Added
- **Homepage Strategic Repositioning (`Home.jsx`):**
  - Repositioned homepage to lead with operational workforce clarity: *"Replace operational guesswork with visible, controlled field workflows."*
  - Elevated **Saurik Track Operational Wedge** directly beneath Hero (`#wedge-track`) using warm Navy (`#212F45`) and Amber (`#C57A2E`) brand tokens with verified feature highlights.
  - Added dedicated **Regional Operational Focus** section highlighting key commercial sectors in Tripura and Northeast India (Rubber & Bamboo processing, Tea & Agro-horticulture, FMCG distribution, and Healthcare logistics).
  - Integrated three-layer operational stack overview in Hero right-hand panel (Primary Wedge, Supporting Digital, Supporting Physical).
- **SEO & Canonical Foundation (`PageMetadata.jsx`):**
  - Dynamically injected `<link rel="canonical">` pointing to `https://www.wwwsaurikit.com/` across all SPA routes.
  - Aligned page titles and meta descriptions with the operational technology positioning.

### Changed
- **Software Page Alignment (`Software.jsx`):** Updated the Saurik Track spotlight banner from legacy neon cyan styling to warm Navy & Amber tokens matching the v3 brand system.
- **Claim & Metric Scrubbing (`trackData.js`, `DemoModal.jsx`, `PilotModal.jsx`):**
  - Replaced `"100% Mock GPS Rejection"` with grounded `"Hardware-Level Spoofing Detection"`.
  - Replaced `"100% Data Delivery"` with `"Store-and-Forward Sync"`.
  - Replaced `"99.9% Uptime Guarantee"` with `"Monitored Cloud Infrastructure"`.
  - Replaced `"TAMPER-PROOF MOBILITY"` with `"TAMPER-RESISTANT MOBILITY"`.
  - Replaced `"Zero spam guarantee"` with `"No unsolicited marketing emails"`.

### Fixed
- Fixed unverified absolute claims across `Home.jsx`, `trackData.js`, `DemoModal.jsx`, and `PilotModal.jsx`.


### Added
- **Saurik Track v3 Landing Page (`/track`):**
  - Rebuilt `/track` strictly adhering to `SAURIK-TRACK-LANDING-SPEC-v3.md` with zero-JS static HTML/CSS pre-rendering (`public/track/index.html` and synchronized `src/pages/Track.jsx` component).
  - Two-tier sticky navigation inside `<nav id="site-nav">`: SAURIK IT corporate tier + Saurik Track product navigation tier.
  - 4-card 2×2 responsive desktop feature grid: GPS Attendance & Field Visibility, Live Van-Stock & In-Transit Orders, Tamper-Resistant Audit Trail, One-Click Field Reports & CSV Export.
  - 5-item structured problem breakdown including "Opaque tracking damages trust".
  - Hero shift manifest preview with "Illustrative shift example" badge and verified accuracy metadata.
  - 6 interactive industry chips (`#industries`): FMCG & Beverages, Pharmaceuticals, Consumer Durables, Building Materials, Dairy & Fresh Foods, Industrial Supplies.
  - 5 native `<details><summary>` FAQ accordions with pure CSS toggles.
  - Structured data: Embedded JSON-LD `SoftwareApplication` declaring operating systems (`Android, Web`) and ₹0 free trial offer.
  - OpenGraph card (`public/track/og-image.png`): Generated at exact 1200×630 dimensions with verified metadata.
  - Conversion tracking attributes (`data-conversion="trial-start"` and `data-placement`) routing to `/contact?topic=saurik_track`.
  - Comprehensive automated test suites: `test/verify_track_spec_v3.cjs` asserting all 17 criteria of v3 specification, plus `npm test` script in `package.json`.

### Changed
- **Previous Work Isolation:** Archived prior v1 exploration artifacts safely into `archive/track-v1/`.
- **Design Tokens & Accessibility:** Introduced `--amber-strong: #8E4D14`, `--amber-hover: #733C0E`, and `--amber-on-dark: #E4AE70` ensuring WCAG 2.2 AA contrast on both paper (`#EEF0E7`) and dark navy (`#212F45`) backgrounds.
- **Font Stack Optimization:** Switched to system font stack (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif`) guaranteeing zero network font latency and page weight under 40 KB (HTML: 22.7 KB, CSS: 16.4 KB).
- **Canonical Domain:** Standardized to `https://www.wwwsaurikit.com/track/` across `index.html`, metadata, robots.txt, and sitemap.xml.
- **Support & Routing:** Updated public support contact to `contact@wwwsaurikit.com`.

### Fixed
- Fixed literal copyright symbol rendering in `public/track/index.html` and `src/pages/Track.jsx`.


### Added
- **AI Website Assistant:**
  - Added the global `ChatWidget` with keyboard-accessible open/close behavior, reduced-motion support, conversation history, thinking state, and truthful service-unavailable fallback.
  - Upgraded trigger button with high-energy pulsing rings (`animate-ping` / `animate-pulse`), spinning sparkle indicator, dynamic hook pill ("AI Advisor • Ask Instant Question"), and interactive scale feedback.
  - Added the `POST /api/chat` serverless endpoint with request validation and bounded message history.
  - Added server-side provider selection for Anthropic, OpenAI, OpenRouter, and Ollama through `api/_lib/llmProviders.js`.
  - Added empathetic, consultative tone directives and curiosity hooks in `src/data/chatContext.js`, prompting visitors with real-world operational insights and discovery questions.
- **Saurik Track Landing Page (`/track`):**
  - Dedicated, high-converting product marketing page for the Saurik Track mobile ERP application targeting field sales directors, operations managers, and distribution owners.
  - Cyber-slate dark theme (`#0F172A` canvas, `#06B6D4` cyber cyan, `#10B981` emerald indicators) with glassmorphism telemetry cards.
  - **Founding Partner Ribbon (`TrackRibbon.jsx`):** Sticky top announcement for the first 20 enterprise deployments (zero setup fee + direct Slack access).
  - **Track Header (`TrackHeader.jsx`):** Dedicated dark navigation with smooth anchor navigation (`#features`, `#inventory`, `#roi`, `#security`, `#pricing`), Admin Sign In demo modal trigger, and Free Pilot CTA, plus back-link to the corporate site.
  - **Hero Section:** Authoritative headline, live field telemetry simulation preview card, high-contrast CTAs, and 4 micro-trust badges.
  - **Problem vs. Solution Matrix (`ProblemSolutionMatrix.jsx`):** 5-row comparison between legacy manual field chaos and Saurik Track automated workflows.
  - **Four Core Product Pillars:**
    1. Hardware-Enforced Anti-Tamper (Mock GPS spoof detection, hardware geofencing, cell-tower triangulated check-ins).
    2. Dynamic Van Inventory & Leakage Shield (Rolling stock balances, camera-based barcode scanning, end-of-day discrepancy audit).
    3. Live Field Telemetry Command Center (Sub-10-second sync, live rep breadcrumbs, battery & network telemetry).
    4. Offline-First Synchronization Engine (Local SQLite storage, zero data loss, automated retry queue).
  - **Interactive ROI Calculator (`ROICalculator.jsx`):** Real-time interactive sliders for sales force size (1-100), average hourly rate, and daily time waste (15-120 min), calculating monthly payroll leakage, Saurik Track operational cost, and net savings.
  - **Multi-Currency Flexibility (USD $ and INR ₹):**
    - Seamless global toggle button across Header navigation, ROI Calculator, and Pricing section allowing switching between **USD ($)** and **INR (₹)**.
    - USD mode: pricing at \$9/user/month, wage slider \$8-\$60/hr (default \$18/hr).
    - INR mode: pricing at ₹699/user/month, localized wage slider ₹60-₹600/hr (default ₹180/hr).
    - Synchronized live updates across all recovery calculations, badges, and pricing cards.
  - **Enterprise Security & Compliance:** SOC-2 Type II roadmap, AES-256 at rest, TLS 1.3 in transit, role-based access control, tamper-evident audit logs.
  - **Founding Partner Pricing Grid:** Standard ($9 or ₹699/user/month), Professional ($15 or ₹1199/user/month), and Custom Enterprise plans with transparent SLA and feature matrix.
  - **Interactive Modals:**
    - `PilotModal.jsx`: 14-day free pilot registration modal with automated email draft generation and WhatsApp dispatch.
    - `DemoModal.jsx`: 2-minute live command center interactive walkthrough simulation.
  - **Track Footer (`TrackFooter.jsx`):** Dedicated product footer with corporate attribution to SAURIK IT Private Limited.
- **Cross-Linking Across Corporate Website:**
  - `Header.jsx`: Added `Saurik Track` link with a vibrant animated `LIVE ERP` pill badge in both desktop and mobile navigation.
  - `Footer.jsx`: Added `Saurik Track (Field & Fleet ERP)` in the Software & IT column.
  - `Home.jsx`: Added flagship product showcase banner linking directly to `/track` and `/track#roi`.
  - `Software.jsx`: Added high-impact dark glassmorphic spotlight banner linking to `/track` and `/track#roi`.
  - `Contact.jsx`: Integrated `saurik_track` topic pre-selection.
- **Automated Testing Suite:**
  - Added `test/track_data_test.cjs`: Unit test validating data exports, 5 comparison matrix rows, 4 pillars, and mathematical ROI precision in both USD and INR modes.
  - Added `test/verify_track_e2e.cjs`: End-to-end integration test validating component existence, multi-currency toggle controls, cross-page links, App routing, and production build output.

### Changed
- Reordered Software & IT capabilities across the website to lead with Data Analytics, followed by Generative AI, Agentic AI, Custom Web Applications, Website Design & Support, and Mobile App Development.
- Positioned the analytics and Agentic AI interactive explainers directly after their corresponding capability sections.
- Configured `App.jsx` layout shell to isolate corporate navigation from `/track` so that Saurik Track has an immersive dedicated navigation and footer.

## [1.0.0] - 2026-09-13

### Added
- **Complete Project Scaffolding:** Initialized React 18, Vite 6, Tailwind CSS 3, PostCSS, and React Router v6 in `c:/Saurik/saurik_website`.
- **Design System ("Light and Precise"):** Configured custom design tokens in `tailwind.config.js` and `src/index.css` (`#F7F9F8` canvas, `#102A43` navy ink, `#087F72` software teal, `#2456A6` hardware blue).
- **Centralized Data Layer (`src/data/`):**
  - `companyData.js`: Legal entity details, verified email (`contact@wwwsaurikit.com`), verified phone (`98620 87157`), working principles, 4-stage delivery process.
  - `softwareData.js`: 5 confirmed software capabilities, Agentic AI workflow steps, software FAQs.
  - `hardwareData.js`: 3 confirmed hardware categories, CCTV Home vs Business specs, buying process, hardware FAQs.
- **Full Route Suite (`src/pages/`):**
  - `Home.jsx`: Dual-division hero, 4-step delivery pipeline, scope statement, closing CTA.
  - `Software.jsx`: 5 capabilities, interactive Agentic AI visualizer, forecasting chart, FAQs.
  - `Hardware.jsx`: 3 hardware offerings, interactive CCTV premise selector, buying steps, FAQs.
  - `About.jsx`: "Technology, Deliberately." ethos, working principles, direct accountability.
  - `Contact.jsx`: Dual-column smart enquiry form with dynamic topic preselection (`?topic=...`), validation, email draft generator, and direct WhatsApp option.
  - `Privacy.jsx`: Plain-English enquiry handling and data protection policy.
  - `NotFound.jsx`: Friendly 404 page with navigation recovery links.
- **Interactive UI Components (`src/components/`):**
  - `Header.jsx`: Sticky responsive navbar with active link indicator and mobile drawer.
  - `Footer.jsx`: Dual-division sitemap, verified contact details, copyright notice.
  - `WhatsAppCTA.jsx`: Floating WhatsApp assistance widget with verified number (`98620 87157`).
  - `AgenticWorkflow.jsx`: Step-by-step interactive workflow visualizer with live simulation mode.
  - `CCTVSelector.jsx`: Dual-tab comparison switching between Home and Business surveillance.
  - `AnalyticsChart.jsx`: Interactive predictive forecasting simulation with historical actuals vs projections.
  - `FAQAccordion.jsx`: Accessible disclosure accordion component.
  - `ProcessTimeline.jsx`: 4-step delivery pipeline cards.
- **Official Brand Logo Integration:**
  - Integrated official high-resolution logo (`/logo.png`) in Header, Footer, Homepage Hero, and About page.
  - Generated cropped S-constellation mark (`/logo-mark.png`) as browser favicon and Apple touch icon in `index.html`.

### Added
- **Complete Project Scaffolding:** Initialized React 18, Vite 6, Tailwind CSS 3, PostCSS, and React Router v6 in `c:/Saurik/saurik_website`.
- **Design System ("Light and Precise"):** Configured custom design tokens in `tailwind.config.js` and `src/index.css` (`#F7F9F8` canvas, `#102A43` navy ink, `#087F72` software teal, `#2456A6` hardware blue).
- **Centralized Data Layer (`src/data/`):**
  - `companyData.js`: Legal entity details, verified email (`contact@wwwsaurikit.com`), verified phone (`98620 87157`), working principles, 4-stage delivery process.
  - `softwareData.js`: 5 confirmed software capabilities, Agentic AI workflow steps, software FAQs.
  - `hardwareData.js`: 3 confirmed hardware categories, CCTV Home vs Business specs, buying process, hardware FAQs.
- **Full Route Suite (`src/pages/`):**
  - `Home.jsx`: Dual-division hero, 4-step delivery pipeline, scope statement, closing CTA.
  - `Software.jsx`: 5 capabilities, interactive Agentic AI visualizer, forecasting chart, FAQs.
  - `Hardware.jsx`: 3 hardware offerings, interactive CCTV premise selector, buying steps, FAQs.
  - `About.jsx`: "Technology, Deliberately." ethos, working principles, direct accountability.
  - `Contact.jsx`: Dual-column smart enquiry form with dynamic topic preselection (`?topic=...`), validation, email draft generator, and direct WhatsApp option.
  - `Privacy.jsx`: Plain-English enquiry handling and data protection policy.
  - `NotFound.jsx`: Friendly 404 page with navigation recovery links.
- **Interactive UI Components (`src/components/`):**
  - `Header.jsx`: Sticky responsive navbar with active link indicator and mobile drawer.
  - `Footer.jsx`: Dual-division sitemap, verified contact details, copyright notice.
  - `WhatsAppCTA.jsx`: Floating WhatsApp assistance widget with verified number (`98620 87157`).
  - `AgenticWorkflow.jsx`: Step-by-step interactive workflow visualizer with live simulation mode.
  - `CCTVSelector.jsx`: Dual-tab comparison switching between Home and Business surveillance.
  - `AnalyticsChart.jsx`: Interactive predictive forecasting simulation with historical actuals vs projections.
  - `FAQAccordion.jsx`: Accessible disclosure accordion component.
  - `ProcessTimeline.jsx`: 4-step delivery pipeline cards.
- **Official Brand Logo Integration:**
  - Integrated official high-resolution logo (`/logo.png`) in Header, Footer, Homepage Hero, and About page.
  - Generated cropped S-constellation mark (`/logo-mark.png`) as browser favicon and Apple touch icon in `index.html`.
- **Engineering Documentation Suite:**
  - `architecture.md`: Architectural overview, design principles, component hierarchy.
  - `maintenance.md`: Maintenance procedures, contact updates, troubleshooting.
  - `masterdeveloper.md`: Developer & AI agent onboarding guide and implementation patterns.
  - `testing.md`: Automated and manual QA checklists and verification scripts.
  - `designer.md`: UI/UX design specifications, tokens, and typographic scale.
  - `change_log.md`: THIS FILE: Living chronology of project updates.
  - `README.md`: Public repository overview and quick start guide.

### Changed
- Transitioned visual aesthetic from dark technology to warm, high-contrast "Light and Precise" theme per `design.md` v0.2.
- Replaced mock contact form feedback with truthful email draft notification (*"Your email draft is ready. Send it from your email app."*).
- Formatted contact topics to automatically pre-select from service CTA deep links.

---

## [1.2.0] - 2026-09-14

### Added - Saurik Track Dedicated SSR/Static Landing Page (`SAURIK-TRACK-LANDING-SPEC.md`)
- **Static SSR-Ready Landing Page (`public/track/index.html`):**
  - Zero-JS, crawler-indexable static HTML page output directly at `/track`.
  - Verbatim headline: `"Know where your field team is. Know what's left in the van."`
  - Verbatim subhead, CTA buttons (`"Start free 30-day trial"`), micro-text, and semantic Shift Manifest HTML/CSS visual.
  - Complete 10 sections in exact order with exact IDs: `#site-nav`, `#hero`, `#problem`, `#features`, `#how-it-works`, `#industries`, `#privacy`, `#faq`, `#cta`, `#site-footer`.
  - Pure CSS `<details><summary>` zero-JS FAQ accordions with CSS `+`/`–` toggles.
- **Dedicated SEO & Social Sharing Assets:**
  - `public/og-image.png`: 1200×630 high-contrast brand card with `--navy` background, `--amber` accent, and product typography.
  - `public/apple-touch-icon.png`: 180×180 high-resolution touch icon.
  - `public/favicon.ico`: Crisp 32×32 favicon.
  - `public/robots.txt` & `public/sitemap.xml`: Full crawler indexing rules and sitemap integration.
- **Design Tokens & Typography (`public/track/styles.css` & `src/pages/Track.css`):**
  - Space Grotesk, Inter, and IBM Plex Mono fonts.
  - Design tokens: `--paper: #EEF0E7`, `--paper-dim: #E5E7DB`, `--white: #FDFDFB`, `--ink: #1C2620`, `--navy: #212F45`, `--amber: #C57A2E`, `--moss: #3E7C4C`, `--line: #CDD0C2`.
  - Fluid clamp typography, 80ch max body length, WCAG AA compliance, and `prefers-reduced-motion` support.
- **Test Automation Suite (`test/verify_track_spec.cjs` & `test/verify_track_e2e.cjs`):**
  - Automated assertions validating all 13 criteria from Section 11 of the spec, including grep check, metadata tags, JSON-LD schema parsing, image dimensions, verbatim snippets, and strict negative constraint enforcement (no fabricated metrics, no fake compliance claims, no surveillance framing).

### Changed
- Refactored `src/pages/Track.jsx` to render the exact unified 10-section structure for client-side navigation.
- Updated `src/components/PageMetadata.jsx` to declare the verbatim product title and meta description.
- Updated `vercel.json` with `cleanUrls: true` and explicit routing for `/track` to `/track/index.html`.
- Updated `ChatWidget.jsx` welcome prompt to eliminate surveillance framing.
- Updated repository root rule file `AGENTS.md` to mandate continuous synchronization of `architecture.md`, `change_log.md`, and test suite execution.

---

## Guidelines for Future Log Entries

When committing changes, prepend an entry under `## [Unreleased]` or a new version header following this structure:
- **Added**: for new features, pages, or data models.
- **Changed**: for modifications to existing behavior or styling.
- **Deprecated**: for soon-to-be-removed features.
- **Removed**: for now-removed features.
- **Fixed**: for any bug or accessibility fixes.
- **Security**: in case of vulnerabilities addressed.
## 2026-09-15

### Added

- Arthos Invoice Studio v2 landing-page verification covering required sections,
  claim boundaries, pre-launch CTA routing, and crawlable metadata.
- Centralized Arthos pre-launch configuration and a 1200x630 product social
  preview asset.

### Changed

- Updated Arthos social metadata to use a large-image card and the dedicated
  product preview asset.

### Fixed

- Added automated regression coverage for the Arthos v2 acceptance criteria.

## Website assistant and visitor enquiries — 2026-11-21

- Added context-specific welcomes, direct public FAQ answers, a voluntary phone or email follow-up form and a private database schema.
- Added opt-in page and action measurement, including standalone product pages, with controls on the privacy page.
- Changed the assistant prompt to ask follow-up questions when they help the visitor resolve an enquiry.

## Homepage preview

- Restored the original homepage and archived the corporate preview.
- Fixed horizontal overflow in the shared navigation at tablet and narrow desktop widths.

## 2026-11-25 — FEAT-005 local preview

### Added
- Added a preview-only pausable ambient hero background and an assistant question prompt with functional local preferences.

### Changed
- Extended homepage-preview checks for the fixed question copy, policy boundaries, static markup and flag isolation. Production promotion remains subject to the owner decision and QA.
