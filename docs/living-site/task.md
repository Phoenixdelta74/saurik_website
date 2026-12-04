# FEAT-005 — Living background and AI assistant nudge: task checklist

**Spec:** [spec.md](spec.md) (Draft for owner review)
**Single checklist for this feature.** Test cases (TC-XX → AC-XX) are added here by QA in stage 3, before the build.

## Stage 1: Spec

- [x] **T-00 · Product Planner.** Drafted `spec.md` on 2026-11-25 with AC-01 to AC-28 and owner questions Q1 to Q5.
- [x] **T-01 · Owner (Gate A, approved 2026-11-25).** Owner approved all five recommendations in chat: Q1 preview only for both; Q2 no analytics on the preview (compare before/after at rollout); Q3 endless drift with a "Pause background animation" toggle; Q4 copy "Hi! Ask me about CCTV, computers, servers or software." with the three grounded suggestions, tap sends immediately, no AMC; Q5 6 s after load once scrolled, auto-hide 20 s, once per browser per 30 days, never after chat opened. Review `spec.md` and answer Q1 to Q5: scope, measurement, the WCAG 2.2.2 approach, copy and suggestion behaviour, and the re-show policy. Approve or amend the ACs. **Do not start stage 2 until this is checked.**

## Dependencies

- [x] **T-02 · Coordinator.** A1 is present in the preview source and its DEF-09 fix is in the fresh build. No further A1 edits are currently planned in the shared files; A1 browser verification remains blocked and is not signed off. If QA later finds an A1 defect requiring edits, reassess the FEAT-005 baseline and retest both features.

## Stage 2: Technical solution (after Gate A)

- [x] **T-03 · Solution Architect (done 2026-11-25; proposed for Gate B).** Write `technical-design.md`, `plan.md` and an ADR if needed. Cover the background technique, the pause logic, the storage key, and the AC-28 precedence over FEAT-003 DEF-08. Delivered [technical-design.md](technical-design.md), [plan.md](plan.md), [ADR-006](../decisions.md#adr-006--preview-scoped-ambient-motion-and-assistant-nudge), build tasks T-11 to T-24 and the answers to QA-Q1 to QA-Q11 (see "Stage 4 build tasks" below). Owner questions G-1 to G-5 are in technical-design LS-18.
- [ ] **T-04 · UI/UX Designer.** Produce mockups and states at 360, 390, 768, 1024 and 1440. Cover maximum tint opacity, bubble geometry, and pause-control placement.
- [x] **T-05 · Owner (Gate B, approved in chat).** Owner approved the proposed FEAT-005 design and plan, including the LS-18 G-1 precedence, G-2 temporary coverage of ordinary body content, G-3 test rescoping, and G-5 proposed accessible names. G-4 remains a decision for any later public rollout. The scope remains the local preview.

## Stage 3: Test cases (after Gate A, before the build)

- [x] **T-06 · QA Reviewer (done 2026-11-25: TC-01 to TC-31, see "Test cases" section).** Add TC-XX for AC-01 to AC-28 to this file, derived from `spec.md` only.

## Stages 4 to 6

- [x] **T-07 · Developer (done; R3 fixes 2026-11-26).** Build, write automated tests, and record `npm.cmd test` and `npm.cmd run build` evidence.
- [x] **T-08 · UI/UX Designer (done 2026-11-26, see docs/qa/feat-005-stage5/).** Design check of the built preview at the five widths.
- [x] **T-09 · QA Reviewer (done 2026-11-26; R3 retest is self-review).** Verify against the built preview, report a result per TC, and give a release recommendation.
- [x] **T-10 · Owner (Gate C, decided 2026-11-26).** Decide: release, iterate, or experiment. **Decision: keep FEAT-005 preview-only for now; public rollout decided later.** DES-F005-04 (suggestion border, send icon, avatar style vs mockup) accepted for now. O-B1 (~65 px deferral band at narrow widths) accepted for now; owner will tune it later.


## Test cases (QA, written before build)

### Independent QA preliminary evidence (2026-11-25)

**Status: partial, no release sign-off.** Tested the initial developer-supplied flag-on build `%TEMP%\saurik-f005-after-on-20261125` locally at `http://127.0.0.1:4187/homepage-preview`, in Edge 158 over CDP. The pre-change build is `%TEMP%\saurik-f005-before-on-20261125`. This is not a live deployment. Initial app bundle `index-BmlpoaPU.js`, shared CSS `index-DTMWb-DM.css`. Scripts: `scratch/feat005-qa-smoke.cjs`, `scratch/feat005-qa-widths.cjs`, `scratch/feat005-qa-interactions.cjs`. No complete TC is passed on these partial results.

| Case | Partial result and scope |
| --- | --- |
| TC-01 | At 1440×900, the background had three running animations with 30, 34 and 38 s durations, `aria-hidden=true` and `pointer-events:none`. Hit tests and animation property checks remain. |
| TC-07 / TC-29 | Clicking the pause toggle set `aria-pressed=true` and `living-background=paused`; after reload the toggle remained pressed and all three animations were paused. Keyboard, clearance and off-screen precedence are untested. |
| TC-10 / TC-17 | At 360×640, 390×844, 768×1024, 1024×768 and 1440×900, after scrolling to 800 px and waiting, the approved bubble appeared; its bounds were inside the viewport, with no intersection of protected elements, and all four buttons were 44 px tall. `scrollWidth − innerWidth` was −15 px (scrollbar present). Timing boundaries, all scroll positions and contrast remain untested. |
| TC-24 / TC-31 | With `/api/chat` deliberately blocked through CDP, selecting the CCTV suggestion opened chat, preserved the visitor question and showed the existing failure message linking WhatsApp and contact; the nudge record became `engaged`. No `/api/tts` or `/api/metrics` request was observed and `speechSynthesis.speaking` was false. This is a mocked failure, not a live API or microphone-permission test. |

**Remaining:** Complete the individual TC procedures, including performance traces and LCP baseline, contrast sampling, keyboard and focus, reduced motion, storage failures and boundary policy, local FAQ success harness, overlay races, route isolation and manual screen-reader/device checks. TC-07b is N/A; TC-23 is deferred. Re-run against a fresh build after any fix.

**R2 developer evidence (reported to QA, 2026-11-25; T-11/T-23):** Both flag-on and flag-off `npm.cmd run build` and `npm.cmd test` passed; default `dist/` restored. Comparing `docs/qa/feat-005-baseline/after-r2-flag-off.json` and `after-r2-flag-on.json` with their corresponding baseline JSON, the developer reports 20 flag-off entries unchanged and only the two preview entries changed in flag-on. Combined gzip delta was +3,800 bytes and Brotli +3,388 bytes. These are developer-reported results, not independently rerun QA evidence; LCP, CLS and network comparisons remain open.

**Independent R2 browser retest:** On corrected build at `http://127.0.0.1:4188/homepage-preview` (local Edge 158/CDP), the earlier TC-01, TC-07, TC-10/17 and mocked TC-24/31 partial observations above were reproduced. Additionally, at 390×844 with reduced motion, the nudge appeared without background or chat-aside animations and the pause toggle was hidden. Pressing Esc with focus in the close button hid the bubble, returned focus to the launcher and recorded `dismissed`; after reload it stayed hidden in a further 6.3 s observation. Script: `scratch/feat005-qa-dismiss.cjs`. This is partial TC-05/15/18/21 evidence, not a full pass of those cases. Full timing, reduced-motion contrast, tab order, 30-day boundaries and live assistive-technology checks remain untested.

**Further R2 recovery and isolation checks (partial):**

- TC-22: At 390×844, a preload override made the `localStorage` getter throw `SecurityError`; the bubble appeared after scroll with no CDP `Runtime.exceptionThrown` observed. Once-per-document and manual cookie-block variants remain untested. TC-06: with JavaScript execution disabled, static hero text and four links (`/hardware`, `/software`, `/hardware`, `/software`) existed; the pause button computed `display:none`, the background had no `data-state`, and the nudge was hidden. Navigation, CLS and the 1440 width remain untested. Script: `scratch/feat005-qa-recovery.cjs`.
- TC-18: At 1440×900, manually seeded dismissed timestamps at 30 days minus one minute and 30 days plus one minute respectively suppressed and showed the nudge; a seeded engaged record at 31 days suppressed it. This checks policy branches, not the complete test of outcomes generated by the UI, new tabs and every boundary. TC-13: starting from the launcher, four Tab key events reached Dismiss, CCTV, software and server in that order. Screen-reader speech and complete focus checks remain untested. Script: `scratch/feat005-qa-policy.cjs`.
- TC-27: On the flag-on build, direct visits to `/`, `/software`, `/hardware`, `/contact` and `/404.html` had neither `.living-bg` nor `.pv-nudge` after hydration. The full isolation case, including flag-off browser visits, hash verification and builds, remains open. Script: `scratch/feat005-qa-routes.cjs`.
- **Pre-existing local observation:** Direct visits to `/software/`, `/hardware/` and `/contact/` showed the correct page title in the server response but the 404 title after hydration, reproduced on both R2 `:4188` and the pre-FEAT-005 A1 preview `:4186`. The cause was not determined; this is not attributed to FEAT-005. Clean URLs without trailing slashes rendered their expected titles. Scripts: `scratch/feat005-qa-routes-slash.cjs` and `scratch/feat005-qa-routes-baseline.cjs`.

**TC-02 trace run (QA, 2026-11-25): Passed for the sampled matrix.** R2 flag-on build (`index-CjTVAhoc.js`) re-served at `http://127.0.0.1:4188/homepage-preview` with `vite preview` after the earlier preview servers had stopped. Edge 158.0.4370.33 headless, **fresh profile per run**, origin storage cleared, no network throttling, motion allowed. Load, 1 s, optional keyboard pause (Enter, `aria-pressed` asserted), 2 s settle, then a 10 s CDP trace using the protocol categories. Preconditions were asserted before each trace: hydrated, three `living-drift-*` animations `running` (or `paused`), and `scrollY = 0` after the trace.

| Run | rAF | TimerInstall / TimerFire | Layout | RunTask > 50 ms | Max RunTask |
| --- | --- | --- | --- | --- | --- |
| 1440×900, CPU 1×, active / paused | 0 / 0 | 0/1 / 0/1 | 0 / 0 | 0 / 0 | 20.7 / 16.7 ms |
| 1440×900, CPU 4×, active / paused | 0 / 0 | 0/1 / 0/1 | 0 / 0 | 0 / 0 | 19.2 / 15.9 ms |
| 390×844 DPR 2, CPU 1×, active / paused | 0 / 0 | 0/1 / 0/1 | 0 / 0 | 0 / 0 | 21.3 / 8.7 ms |
| 390×844 DPR 2, CPU 4×, active / paused | 0 / 0 | 0/1 / 0/1 | 0 / 0 | 0 / 0 | 19.9 / 16.0 ms |

The single `TimerFire` in every run maps to the nudge hook's one-shot `setTimeout(() => setPhase('pending'))`. That is allowed by QA-Q1, and it was not re-armed. Active and paused traces do not differ in JS, timer or layout work. Evidence: `docs/qa/feat-005-stage6/tc02-trace.cjs`, `tc02/tc02-results.json` and eight `tc02/*.trace.json` files.

- **Harness note, not a defect:** In a first run, `focus()` on the pause toggle (below the fold at 390×844) smooth-scrolled the page to 487 px. The nudge then appeared legitimately after that scroll, with 5 Layouts and its 20 s and 1.9 s one-shot timers. Repro: `scratch/feat005-tc02-repro.cjs`. The harness now uses `preventScroll` and asserts `scrollY = 0`. Those runs were discarded.
- **Unattributed observation:** In that discarded first matrix, the 390×844 CPU 4× **active** run (unaffected by the focus scroll) recorded one 75.4 ms RunTask. Its trace was not kept and the task was not attributed. It did not recur in the clean matrix. Treat it as an open low-end risk until a repeat sample (for example, 5 runs at CPU 4×) is taken.
  - **Repeat sample (same day):** 5 further runs of 390×844 DPR 2, CPU 4×, active, fresh profile each (`TC02_REPEAT=5`). Every run had rAF 0, TimerInstall/TimerFire 0/1, Layout 0 and no RunTask > 50 ms; the longest task was 19.4, 22.0, 23.3, 24.3 and 27.6 ms. The 75.4 ms task did not recur in 6 clean runs of that configuration. Its cause stays unattributed, and this sample cannot rule out a rare spike. Evidence: `tc02-repeat/tc02-results.json` and `tc02-repeat/*.trace.json`.
- **Limits:** Headless Edge on one desktop machine, not Chrome stable on real devices. The hidden-tab (P-08) and manual DevTools review were not run.

**TC-08 load comparison (QA, 2026-11-25): Passed, local measurement only.** The test followed "How to measure AC-08". Builds:
- Pre-change: A1 flag-on copy `%TEMP%\saurik-f005-before-on-20261125`, served at `:4186`.
- Post-change: R2 `%TEMP%\saurik-f005-after-on-r2-20261125`, served at `:4188`.

Before measuring, the script asserted that each server's `/homepage-preview` HTML is byte-identical to the copy on disk. Settings:
- Edge 158 headless with a **new profile for each run**, interleaved pre/post for 5 runs each.
- 390×844, DPR 2, mobile and touch emulation.
- Cache disabled; 150 ms latency; 180,000 B/s (decimal 180 KB/s) down and up; CPU 1× (no throttling).
- Storage cleared; observed until load + 5 s.

| Measure | Pre-change (runs 1–5) | Post-change (runs 1–5) | Rule | Result |
| --- | --- | --- | --- | --- |
| LCP, ms | 1040, 1096, 1072, 1056, 1132 | 1180, 1120, 1176, 1060, 1104 | — | — |
| Median LCP | 1072 ms | 1120 ms | Δ ≤ 100 ms | **+48 ms, pass** |
| LCP element | `H1#preview-hero-title` in `section.hero`, all 5 | Same, all 5 | Hero text in all 10 | **Pass** |
| CLS (max session window, no recent input) | 0.000759 each | 0.000759 each | Post ≤ 0.01 every run | **Pass** |
| Requests per run | 12 each | 12 each | No new request types | **Pass**: the 12 normalised URLs are identical and none were added or removed |
| Route JS + CSS, gzip −9 | 166,058 B | 169,866 B | Added ≤ 6,144 B | **+3,808 B, pass** (Brotli −11 +3,408 B; raw +15,070 B) |

Byte table (gzip −9 / Brotli −11), pre → post:
- `assets/index-*.js`: 142,637 / 117,353 → 145,164 / 119,645.
- `assets/index-*.css`: 17,402 / 14,359 → 17,410 / 14,379.
- `homepage-preview/preview.css`: 4,771 / 4,132 → 6,044 / 5,228.
- `site-metrics.js`: unchanged at 1,248 / 1,026.

Both builds also request Google Fonts CSS and two `fonts.gstatic.com` files.

- **`package.json` rule, alternative evidence:** P-02 did not keep a copy of `package.json`. The working `package.json` was last modified on 2026-11-24, before the pre-change build was made on 2026-11-25. `package-lock.json` was last modified on 2026-09-13. The only difference from Git `HEAD` is the `test` script line, which adds `verify_homepage_preview.cjs`. `dependencies` and `devDependencies` therefore did not change between the two builds. This is a timestamp and diff check, not a comparison with a saved copy.
- **Limits:** Localhost with emulated throttling in headless Edge, not Chrome stable, real devices or field data. The +48 ms median difference is within run-to-run spread: pre-change runs ranged over 92 ms and post-change runs over 120 ms.
- Evidence: `docs/qa/feat-005-stage6/tc08-load.cjs` and `tc08/tc08-results.json`, which holds all 10 raw runs, LCP candidates, shift entries, the per-request list with encoded bytes, and the byte table. The earlier `performance-sample.*` evidence is superseded for TC-08.

**Earlier partial recommendation (superseded below):** "incomplete / no release sign-off". It was written before the full stage 6 run.

### Stage 6 full run and R3 fix retest (2026-11-26)

**Who ran it:** three `qa-reviewer` subagents (groups A, B and C) and one `ui-ux-designer` subagent (Stage 5), each separate from the developer. The lead session applied the fixes and ran the R3 retest. The retest was run by the lead, so it is **self-review**.

**Environment:**
- R2 build (`index-CjTVAhoc.js`) at `:4188`.
- Chrome stable 158.0.8127.88 over CDP, with a fresh profile per run.
- Local only; not a deployment or a real device.

Detailed results:
- `docs/qa/feat-005-stage6/results-group{A,B,C}.md`
- `docs/qa/feat-005-stage5/stage5-results.md`

| TC | Verdict (automated) | Manual part, still Untested (needs owner) |
| --- | --- | --- |
| TC-01 | Passed | — |
| TC-02 | Passed (sampled matrix, 13 traces including CPU 4× repeats) | Manual DevTools review |
| TC-03 | Passed (lowest text ratio 5.22:1, four phases, five widths) | — |
| TC-04 | Passed (off-screen pause within 123 ms; hidden tab, headed) | Manual tab switch |
| TC-05 | Passed | — |
| TC-06 | Passed | Manual JavaScript-disabled check |
| TC-07 | Passed | Manual keyboard pass |
| TC-07b | Not applicable (option A) | — |
| TC-08 | Passed, local (median LCP +48 ms, CLS 0.00076, same 12 requests, +3,808 B gzip) | — |
| TC-09 | Passed | Manual print preview |
| TC-10 | Passed (R2 and R3) | — |
| TC-11 | Passed | — |
| TC-12 | Passed | — |
| TC-13 | Passed | NVDA + Chrome, TalkBack |
| TC-14 | Passed, local harness (10 of 10) | One manual pass |
| TC-15 | Passed | — |
| TC-16 | Passed | — |
| TC-17 | Passed (R2 and R3) | — |
| TC-18 | Passed | — |
| TC-19 | Passed | — |
| TC-20 | Passed | Manual tab switch |
| TC-21 | Passed | Screen reader |
| TC-22 | Passed | Browser "block site data" setting |
| TC-23 | Untested: deferred later phase (preview only) | — |
| TC-24 | Passed, mocked | — |
| TC-25 | Passed | — |
| TC-26 | Passed | — |
| TC-27 | Failed on R2 (DEF-F005-C01); **Passed on R3** | — |
| TC-28 | Passed (DEF08 checks rewritten from the FEAT-003 `task.md`; the originals were not kept) | — |
| TC-29 | Passed | Manual tab switch |
| TC-30 | Passed | — |
| TC-31 | Passed | Manual visual review |

**Defects found and fixed (R3):**
- **DES-F005-01 (High, Stage 5 blocker).**
  - Problem: at 360 and 390 the nudge bubble could cover the pause control, which hid it while it had keyboard focus (WCAG 2.2 2.4.11).
  - Fix: `.living-bg-toggle` added to the nudge's avoid list in `src/hooks/useAssistantNudge.js`.
- **DEF-F005-C01 (Low).**
  - Problem: the flag-off CSS gained an unused `.\!visible` rule, because Tailwind scanned `!visible` in `LivingBackground.jsx`.
  - Fix: the state was renamed to `tabVisible`.
- **DES-F005-02 and DES-F005-03.** The missing close hover/active style and the missing pause-control `:active` and pressed+hover styles were added in `HomepagePreview.css`, using the mockup values.

**R3 retest (self-review):**
- **Builds and tests:**
  - Flag-on R3 build copied to `%TEMP%\saurik-f005-after-on-r3-20261126` (`index-Bp96oOqo.js`) and served at `:4189`.
  - `npm.cmd test` exit 0. Flag-on and flag-off `npm.cmd run build` both exit 0.
  - `dist/` is left flag-off.
- **TC-27 / NFR-07:** the flag-off `dist/` is **byte-identical** (`diff -rq`) to the pre-change flag-off copy `%TEMP%\saurik-f005-before-off-20261125`.
- **Clearance sweep at all five widths:** no pill~nudge intersection. The minimum gap is 67.7 px at 360 and 71.6 px at 390.
  - The bubble now first shows at scrollY 664 (360) and 472 (390), which is a little later than on R2.
  - The only remaining hits are launcher~card at 360 (DES-F005-05 below).
- **TC-10 and TC-17:** re-run on R3, both pass. The TC-17 harness scroll was raised to 700/500 px at 360/390, to clear the new deferral point.
- **States check:** close hover `#f1f5f9`, active `#e2e8f0`; pill active `#edf3fd`, pressed+hover `#1d3a57`.
- **Not re-run on R3:** the other TCs ran on R2. The R3 change is limited to the avoid list, CSS state rules and one variable rename.
- Evidence: `docs/qa/feat-005-r3-retest/` (copied scripts and results; the R2 evidence is unchanged).

**Not FEAT-005 (pre-existing, verified on the A1 build):**
- **DES-F005-05:** at 360×640, both launchers overlap the lower division card from scrollY 56. This is identical on the A1 pre-change build (`docs/qa/feat-005-r3-retest/a1-compare/launcher-card-results.json`). It belongs to FEAT-003 follow-up.
- **Focus after a chat reply:** it moves to `body` after a reply; same on A1.
- **Trailing slash:** URLs with a trailing slash hydrate to the 404 title.

**Owner decisions or observations:**
- **DES-F005-04:** the suggestion border, send icon and avatar style differ from the mockup. Accept them, or require changes.
- **O-B1:** a band of about 65 px at narrow widths where the bubble would fit but is deferred, because of the approved size estimate.

**QA recommendation (stage 6): ready for Gate C as a preview-only release, with conditions.**
- No open FEAT-005 defect, and every automated TC passes; TC-23 is deferred.
- **Conditions:**
  - The manual checks marked above (screen readers, real devices, manual tab, print and cookie-block passes) are still Untested.
  - All performance results are local and emulated.
  - The R3 retest is self-review.
- Gate C is the owner's decision.

**Role:** QA Reviewer, stage 3, 2026-11-25. **Source:** `spec.md` (AC-01 to AC-28, FR, NFR) and the Gate A answers in T-01 only. No design, plan or implementation documents were read. **Status of every TC: Not run** (the build has not started). Stage 6 records Passed, Failed, Blocked or Untested against each TC with evidence.

**Gate A answers applied:** Q1 preview only (so AC-23 is later phase). Q2 no metrics on the preview (AC-26 uses the "no request" branch). Q3 option A, the pause toggle (AC-07 applies; AC-07b is not applicable). Q4 message "Hi! Ask me about CCTV, computers, servers or software.", suggestions "Do you install CCTV at home?", "Do you build custom software?" and "Can you service my server?", tap **sends**, no AMC. Q5 first eligible at 6 s after load once scrolled, auto-hide after 20 s, at most once per browser per 30 days, never after the chat is opened.

### Shared preconditions

- **P-01 · Build under test.** Every TC runs on the **built** application: a `HOMEPAGE_PREVIEW=true` build served by `npm.cmd run preview`, at `/homepage-preview`, unless the TC names the flag-off build. Mockups, prototypes and source reading never count as a pass. Record the build time, served port and the `dist/` asset hashes in the evidence.
- **P-02 · Pre-change baseline, taken after FEAT-003 A1 lands (not now).** Before the FEAT-005 build starts, and only after T-02 confirms A1 has landed:
  1. Build flag-off from the A1 tree. Run `node docs/qa/feat-003-a1-baseline/hash-main.cjs dist a1-flag-off > docs/qa/feat-005-baseline/baseline-flag-off.json`.
  2. Build flag-on from the same tree. Capture `baseline-flag-on.json` the same way.
  3. Copy the flag-on `dist/` outside the repo (scratch) as the **pre-change preview build** for TC-02, TC-08 and TC-28. Copy `package.json` and `package-lock.json` alongside it.
  4. Record full SHA-256 values, the extraction rule (first `<main` to last `</main>`, UTF-8) and sizes in **bytes** (QA Lesson 005).
  5. Coordinate with the developer: QA must not run builds while the developer owns `dist/`. Capture the baseline in an agreed window, or have the developer produce the A1 builds and QA hash them.
- **P-03 · Browser harness.** Chrome (latest stable) over CDP, with a fresh profile per run. At the start of every script, reset and log `Network.setBlockedURLs([])`, network conditions, emulated media (`prefers-reduced-motion`, `forced-colors`, `print`), touch emulation and CPU throttling (QA Lesson 004). Send Enter with `text: '\r'` and assert the control's state changed after every key event.
- **P-04 · Fresh state.** Clear `localStorage` and `sessionStorage` for the origin before load (spec definition).
- **P-05 · Widths.** 360×640, 390×844, 768×1024, 1024×768 and 1440×900. "Each spec width" means all five. "Intersects" means rectangles overlap by more than 1 px.
- **P-06 · Chat API in local testing.** `vite preview` does not serve `api/` (the local API middleware is attached to the dev server only). TCs that need `/api/chat` (TC-14, TC-24) use one of these, and the result is labelled accordingly:
  - **Local harness:** CDP `Fetch` interception forwards `/api/chat` to the repository's `api/chat.js` handler running in a local Node process with no LLM keys. Fixed `publicFaq.js` answers do not need a provider (spec F-4).
  - **Mocked:** CDP `Fetch.fulfillRequest` returns HTTP 500, or the network is set offline (TC-24 only).
  - **Live:** not tested. A deployed environment is out of QA's authority.
- **P-07 · Storage key.** The nudge storage key name and value format come from the Gate B technical design. QA reads the key name from that document at stage 6 so that it can edit timestamps (TC-18). QA does not derive expected behaviour from it.
- **P-08 · Hidden tab.** Use headed Chrome. Open a second tab and activate it with `Target.activateTarget`, then assert `document.visibilityState === 'hidden'` on the preview tab before recording any hidden-tab result. Repeat manually once by switching tabs.
- **P-09 · Storage blocked.** Inject with `Page.addScriptToEvaluateOnNewDocument` a script that makes the `window.localStorage` getter throw `SecurityError`. Confirm it throws before the result is recorded. Repeat manually once using Chrome's "Block all cookies / site data" setting for the origin.
- **P-10 · Evidence location.** `docs/qa/feat-005-stage6/` (screenshots, trace JSON, measurement JSON and the scripts that produced them). Results go in this file under a stage 6 heading.

### How to measure AC-02 (performance trace)

1. Post-change flag-on build. Motion allowed, fresh state, no throttling. Run at 1440×900 and at 390×844 (2× density). Repeat once with 4× CPU throttling as a low-end check.
2. Load `/homepage-preview`, wait for hydration, and stay at `scrollY = 0`. The launcher stays hidden there, so the nudge cannot fire and the trace isolates the background. Wait 2 s to settle.
3. Record a 10 s trace: either the DevTools Performance panel (save the JSON), or CDP `Tracing.start` with categories `devtools.timeline`, `disabled-by-default-devtools.timeline`, `disabled-by-default-devtools.timeline.frame`, `v8.execute` and `toplevel`.
4. In the trace, count:
   - `FireAnimationFrame` / `RequestAnimationFrame` events. Expected: **0** from FEAT-005 code.
   - `TimerInstall` / `TimerFire` with a stack frame in the FEAT-005 chunk. Expected: none recurring (no `setInterval`, and no re-armed `setTimeout` loop). See ambiguity QA-Q1 about the nudge's one-shot timers.
   - `Layout` events. Expected: **0 recurring**. Any Layout must be one-off and explained (for example, a font swap).
   - `RunTask` > 50 ms. Expected: **0** attributable to the background.
5. Control trace: repeat with the pause toggle active. Use the difference to attribute any residual work to the background.
6. Record the counts per run, the trace file names and the Chrome version.

### How to measure AC-08 (load performance, median of 5 runs)

1. **Builds:** pre-change = the A1 flag-on build copied in P-02. Post-change = the FEAT-005 flag-on build. Serve each with `vite preview --outDir <dir>` on separate ports.
2. **Conditions (same as FEAT-003 TC-04):** fresh Chrome profile, 390×844, 2× density, mobile emulation, `Network.setCacheDisabled(true)`, `emulateNetworkConditions` with 150 ms latency and 180 KB/s down and up, and no CPU throttling (record the setting).
3. **Run order:** interleave the builds (pre, post, pre, post …) for 5 runs each, to cancel drift. Use a new fresh-state browser context per run.
4. **Per run, capture:**
   - LCP: the last buffered `largest-contentful-paint` entry before the first input. Record `startTime`, the element tag, a text snippet, and whether the element is inside the hero.
   - CLS: the maximum session-window sum of `layout-shift` entries with `hadRecentInput === false`, observed until load + 5 s.
   - Requests: every `Network.requestWillBeSent` URL (excluding `data:`). Normalise hashed asset names to their type.
   - Bytes: each JS and CSS response loaded by the route.
5. **Pass rules:**
   - The LCP element is a hero text element in **all 10** runs.
   - median(post LCP) − median(pre LCP) ≤ **100 ms**.
   - CLS ≤ **0.01** in every post-change run.
   - The post-change request list has no requests that are not in the pre-change list (same count by type).
   - `package.json` `dependencies` and `devDependencies` are identical to the P-02 copy.
   - Added compressed JS + CSS ≤ **6 KB**: the sum of gzip −9 sizes of the JS and CSS the route loads, post minus pre. Brotli −11 is also reported. See ambiguity QA-Q2.
6. Record all 10 raw runs, the medians and the script in `docs/qa/feat-005-stage6/`. Label the result **local** (localhost with emulated throttling), not field data.

### US-01 Living background

**TC-01 → AC-01 · Background layer structure and hit testing.** Automated (CDP script) plus a screenshot.
- **Pre:** P-01, P-03, P-04. Motion allowed. Widths 1440×900 and 390×844 (also run 360, 768 and 1024 for hit tests).
- **Steps:**
  1. Load the page, wait for hydration, and locate the background layer behind the hero.
  2. Read `aria-hidden`, computed `pointer-events`, and the number of colour-field children.
  3. For each animation from `layer.getAnimations({subtree: true})`, read `playState`, `effect.getTiming().duration` and `iterations`, and the properties in `effect.getKeyframes()`.
  4. Run `elementFromPoint` at the centre of each hero link, action and card.
  5. Compare the stacking (z-order) of the layer with the hero text.
- **Expected:**
  - `aria-hidden="true"`, `pointer-events: none`, and 2 or 3 colour fields.
  - At least one animation, all "running", each 20,000–40,000 ms with `iterations: Infinity`.
  - The keyframes contain only `transform`, `opacity` or both (plus `offset`/`easing`/`composite`).
  - Every hit test returns the link or card itself (or a descendant), never the layer.
  - The layer never sits above text or controls.
- **Evidence:** a JSON dump of the attributes, animations and keyframes, the hit-test table per width, and a screenshot at each width.

**TC-02 → AC-02, NFR-02 · No per-frame JS, no recurring layout, no long tasks.** Automated trace plus manual review of the trace.
- **Pre:** TC-01 passes, and the hero is in view.
- **Steps:** Follow "How to measure AC-02".
- **Expected:**
  - 0 rAF callbacks and 0 recurring timers from FEAT-005 code.
  - 0 recurring Layout events after the 2 s settle.
  - 0 long tasks (> 50 ms) attributable to the background.
- **Evidence:** the trace JSON files, the count table per run, and the Chrome version.

**TC-03 → AC-03, NFR-03 · Contrast at four animation frames.** Automated (CDP plus `pngjs` pixel sampling).
- **Pre:** Motion allowed. Each spec width, at `scrollY = 0`.
- **Steps:**
  1. For each phase p in {0, 0.25, 0.5, 0.75}, pause every layer animation and set `currentTime = p × duration`.
  2. Hide hero text with `color: transparent` and capture a screenshot. This samples the composited backdrop only.
  3. For each hero text element (eyebrow, H1, intro, card text, link labels), take the bounding box. Find the backdrop pixel that gives the **worst** contrast against the element's computed text colour.
  4. Focus each hero link with the keyboard. Sample the backdrop adjacent to the outline and compute outline contrast.
  5. Restore the animations.
- **Expected:**
  - Normal text ≥ 4.5:1. Large text, including the H1 if it is ≥ 24 px, or ≥ 18.66 px and bold, ≥ 3:1.
  - Every hero link focus outline ≥ 3:1 at every phase and width.
- **Evidence:** a table of element × phase × width with the worst ratio, and four screenshots at 390 and 1440.

**TC-04 → AC-04, FR-03 · Pause off-screen and in a hidden tab.** Automated.
- **Pre:** Motion allowed, the background running, at 390×844 and 1440×900.
- **Steps:**
  - (a) Scroll until the hero's bottom is ≤ 0. Poll `playState` every 100 ms for 1.5 s.
  - (b) Scroll back to 0 and poll.
  - (c) Hide the tab (P-08) and read `playState` from the preview tab. Show the tab again and read it.
  - (d, edge) Scroll so the hero is only partly visible (bottom at 10 px).
- **Expected:**
  - (a) All animations are "paused" within 1,000 ms.
  - (b) All are "running".
  - (c) All are "paused" while hidden and "running" after the tab is shown.
  - (d) They stay "running", because the hero is not *fully* outside the viewport.
- **Evidence:** a `playState` timeline log with timestamps, and the observed `visibilityState` value.

**TC-05 → AC-05, FR-04 · Reduced motion.** Automated plus a screenshot.
- **Pre:** Emulate `prefers-reduced-motion: reduce` before navigation. Fresh state. Each spec width.
- **Steps:**
  1. Load the page and sample `layer.getAnimations({subtree:true}).length` every 500 ms for 10 s.
  2. Take screenshots at 0 s and 10 s and diff the pixels of the layer area.
  3. Look for the pause control.
  4. Run the TC-03 contrast checks on the static frame.
- **Expected:**
  - The animation count is 0 at every sample, and the screenshots are identical apart from the nudge region.
  - A static composition is visible (the layer is present with colour fields).
  - The pause control is absent, or `display: none`, and has no tab stop.
  - Contrast meets the TC-03 thresholds.
- **Evidence:** the sample log, the two screenshots with the diff result, and the contrast table.

**TC-06 → AC-06, FR-04 · JavaScript disabled or blocked.** Automated plus a manual check.
- **Pre:** Widths 360×640 and 1440×900. Run 1: `Network.setBlockedURLs(['*/assets/*.js'])`. Run 2: `Emulation.setScriptExecutionDisabled(true)`.
- **Steps:**
  1. Load the page and screenshot it.
  2. In run 1, read `document.getAnimations()` through `Runtime.evaluate`. In both runs, take screenshots 3 s apart and diff the layer area.
  3. Read CLS from a `PerformanceObserver` injected through `addScriptToEvaluateOnNewDocument` (run 1).
  4. Click both hero actions and both cards, each from a fresh load, and record the destination URL.
  5. Confirm the SSR HTML contains the hero text (`curl` the page).
- **Expected:**
  - The hero is fully readable over a static background or the plain canvas.
  - No background animation (0 animations, and the screenshots are identical).
  - All four links navigate to their `href` (the full-page navigation works without JS).
  - CLS ≤ 0.01.
  - No pause control is offered that cannot work (see QA-Q6).
- **Evidence:** screenshots, the destination URL list, the CLS value, and a `curl` excerpt.

**TC-07 → AC-07, FR-05 · Pause control (Q3 option A).** Automated plus a manual keyboard pass.
- **Pre:** Motion allowed. Fresh state. Each spec width.
- **Steps:**
  1. From the top of the page, Tab until the "Pause background animation" control has focus. Record the number of Tab presses and whether the focus ring is visible.
  2. Read the control's rect, `aria-pressed` and accessible name.
  3. Press Enter. Check `aria-pressed` and every layer animation's `playState`.
  4. Reload and check again.
  5. Press Space to resume. Check the state, then reload.
  6. Scroll to 200 px (launchers revealed) and to the page end, checking at each point that the control does not intersect anything.
- **Expected:**
  - The control is visible, at least 44×44 px, with a focus indicator of at least 3:1.
  - Its accessible name includes "Pause background animation". `aria-pressed` changes from false to true and back.
  - After activation all animations are "paused", and they stay paused after reload. Space resumes them, and the resumed state also persists across reload.
  - The control never intersects the hero actions, the hero cards or either floating launcher, whether the launchers are hidden or revealed, at any width.
- **Evidence:** the state log per step, the rect table per width, and focus screenshots at 360 and 1440.

**TC-07b → AC-07b · Settle after 5 s (Q3 option B).** **Not applicable.** The owner chose option A at Gate A. QA will record it as N/A at stage 6.

**TC-08 → AC-08, NFR-01 · Load performance against the A1 baseline.** Automated.
- **Pre:** P-02 has been completed on the **landed A1 build**, so the pre-change build exists. The post-change build exists.
- **Steps:** Follow "How to measure AC-08".
- **Expected:** Every pass rule in that section holds.
- **Evidence:** the raw runs JSON, the medians table, the request diff, the `package.json` diff and the byte table.

**TC-09 → AC-09, FR-04 · Forced colours and print.** Automated plus a manual print preview.
- **Pre:** 390×844 and 1440×900.
- **Steps:**
  1. Emulate `forced-colors: active` and load the page. Read the layer's computed `display`, or confirm it is absent. Screenshot.
  2. Clear that emulation, emulate `print`, and repeat.
  3. Manually open Chrome's print preview once at 1440.
  4. Under both modes, also check the pause control.
- **Expected:**
  - Under forced colours, the layer is `display: none` or absent, and the hero text uses system colours (CanvasText) with readable focus.
  - Under print, the layer is `display: none` or absent, no colour fields print, and the text prints legibly.
  - Under both modes, the pause control is not shown (see QA-Q6).
- **Evidence:** computed values and screenshots, plus a print preview screenshot.

### US-02 Assistant nudge (expected path)

**TC-10 → AC-10, FR-06, FR-08 · Bubble appears after 6 s and scroll.** Automated.
- **Pre:** Fresh state, motion allowed, each spec width.
- **Steps:**
  1. Navigate, and record `document.activeElement` (expected: body).
  2. At 1.5 s, `scrollTo(0, 200)`.
  3. Use a `MutationObserver` to timestamp the bubble's appearance with `performance.now()`.
  4. Record, at 100 ms intervals, each FR-06 condition: elapsed time ≥ 6 s, launcher revealed (opacity 1), tab visible, chat and WhatsApp closed, no focused text field, and the bubble's (projected) rect clear of the hero actions and cards.
  5. When the bubble appears, record its rect and the launcher rect, its text, the controls and their names, whether the chat dialog is open, and `document.activeElement`.
- **Expected:**
  - Appearance time ≥ 6,000 ms, and ≤ 1,000 ms after the moment all conditions first hold. At a width where 200 px of scroll does not clear the hero actions or cards, the bubble defers, and the TC continues scrolling in 100 px steps until it does (see QA-Q4).
  - The bubble is attached to the launcher (adjacent, per the Gate B geometry).
  - The message is exactly "Hi! Ask me about CCTV, computers, servers or software.", with a close button and exactly the three approved suggestions in the approved order.
  - The chat dialog is closed, and `activeElement` is unchanged.
- **Evidence:** the timeline log, rects, a screenshot per width, and the text dump.

**TC-11 → AC-11 · No bubble while the visitor stays at the top.** Automated.
- **Pre:** Fresh state, motion allowed, 390×844 and 1440×900.
- **Steps:** Load and stay at `scrollY = 0` for 20 s. Then `scrollTo(0, 200)` and timestamp.
- **Expected:**
  - No bubble during the 20 s, and the launcher computes `opacity: 0`.
  - After the scroll, the bubble appears within 1,000 ms, provided the hero-clear condition holds at that width (otherwise apply the TC-10 deferral rule).
- **Evidence:** the timeline log and screenshots at 19 s and after the scroll.

**TC-12 → AC-12, FR-07 · Pulse limited to 3 cycles, all motion done in 5 s, no flashing.** Automated.
- **Pre:** TC-10 conditions, 390×844 and 1440×900.
- **Steps:**
  1. From the moment the bubble appears, poll `document.getAnimations()` filtered to targets inside the chat `aside` every 100 ms for 6 s.
  2. For the pulse animation, read `iterations`, `duration`, and keyframe `opacity`, `background` and `box-shadow` colours.
- **Expected:**
  - Pulse `iterations` ≤ 3.
  - The aside's animation list is empty at the bubble time + 5,000 ms (and stays empty).
  - Fewer than 3 luminance changes in any 1 s window. A pulse cycle counts as one flash (an increase and a decrease), so a cycle of 3 per second or more fails. The ring area is also checked against the WCAG small-area exemption and recorded.
- **Evidence:** the animation log and the computed flash-rate value.

**TC-13 → AC-13, FR-12 · Polite status, no focus theft, tab order.** Automated (accessibility tree) plus manual screen reader checks (NVDA with Chrome, and TalkBack or VoiceOver on one mobile device if available).
- **Pre:** TC-10 conditions, 1440×900 and 390×844.
- **Steps:**
  1. Before the bubble appears, put focus on a hero link and record it.
  2. When the bubble appears, read the bubble subtree's roles: `role="status"` or `aria-live="polite"` on the text container, and no `alert`, `dialog` or `aria-modal`.
  3. Count the live-region text mutations over 20 s.
  4. Confirm focus is unchanged.
  5. Focus the AI launcher and press Tab repeatedly, recording the focus order. Compare it to the visual order (the controls' y and then x coordinates).
  6. Manual: listen with NVDA.
- **Expected:**
  - A polite live region, with exactly one content insertion (announced once by NVDA). No alert, dialog or modal semantics.
  - Focus stays where it was.
  - From the launcher, Tab reaches the bubble's controls next, in visual order, before any later page content.
- **Evidence:** an accessibility-tree dump, the mutation count, the focus sequence, and an NVDA speech-viewer log or transcript.

**TC-14 → AC-14, FR-09, FR-14 · Selecting a suggestion opens chat and sends it.** Automated (local harness, P-06) plus one manual pass.
- **Pre:** The bubble is visible. Fresh state for each sub-run. 390×844 and 1440×900. A `getUserMedia` / `SpeechRecognition.start` / `speechSynthesis.speak` spy is injected with `addScriptToEvaluateOnNewDocument`.
- **Steps:**
  - Run A: click the first suggestion with the mouse.
  - Run B: in a fresh state, Tab to the first suggestion and press Enter. Run C: the same with Space.
  - Also run the second and third suggestions once each (mouse).
  - After each run, record:
    - whether the dialog is open and which tab is active;
    - whether the bubble is present;
    - the first visitor message text;
    - the reply text;
    - the request log (any `/api/tts`);
    - `speechSynthesis.speaking` sampled for 5 s;
    - the spy counts;
    - any permission prompt (`Browser.grantPermissions` not set, plus a `navigator.permissions.query({name:'microphone'})` state before and after).
- **Expected:**
  - The dialog opens on the **Chat** tab, not Voice.
  - The bubble is removed.
  - The first visitor message equals the suggestion text, and it was sent (not just pre-filled).
  - The reply equals the matching `publicFaq.js` answer text.
  - 0 `/api/tts` requests. `speaking` is false throughout. Speech and microphone spy counts are 0, and the permission state is unchanged ("prompt").
  - The stored outcome is "engaged" (verified by TC-18).
- **Evidence:** the transcript screenshot, the request log, the spy log, and the harness label "local harness".

**TC-15 → AC-15, FR-10 · Dismiss with the close button and Esc.** Automated.
- **Pre:** The bubble is visible. 390×844 and 1440×900. Fresh state per sub-case.
- **Steps:**
  - (a) Tab to the close button and activate it. Repeat once with the mouse.
  - (b) With focus on a hero link outside the bubble, press Esc.
  - (c) With focus on a suggestion inside the bubble, press Esc.
  - (d, edge) With the bubble visible, open the WhatsApp popover (which per FR-11 hides the bubble), press Esc, and observe.
  - After each case, record whether the bubble is present, whether the chat is open, the pulse animations, `document.activeElement`, and the close button's rect and accessible name.
- **Expected:**
  - The bubble is removed, the chat stays closed, and there are no pulse animations.
  - The close button is ≥ 44×44 and named "Dismiss assistant suggestion" (or the wording approved at Gate B).
  - In (a) and (c), focus is on the AI launcher. In (b), focus is unchanged.
  - In (d), Esc closes the popover first.
- **Evidence:** the state log per case.

**TC-16 → AC-16, FR-11 · Auto-hide after 20 s, paused by hover or focus.** Automated.
- **Pre:** The bubble is visible, at 1440×900 (mouse) and 390×844 (keyboard focus variant).
- **Steps:**
  - (a) No interaction. Timestamp when the bubble is removed.
  - (b) Fresh state. Move the pointer over the bubble at +5 s and hold it to +30 s, then move it away and timestamp the removal.
  - (c) The same as (b), using focus inside the bubble from +5 s to +30 s, then Tab out of the bubble.
- **Expected:**
  - (a) Removed at 20 s ± 1 s.
  - (b) and (c) Still visible at +30 s, then removed 20 s ± 1 s after the pointer or focus leaves (the timer **restarts**; see QA-Q9).
  - The outcome is recorded as "shown".
- **Evidence:** the timeline log.

**TC-17 → AC-17, FR-11, FR-16 · Geometry, contrast, targets and scroll hiding.** Automated.
- **Pre:** The bubble is visible, at each spec width.
- **Steps:**
  1. While the bubble is visible, scroll in 50 px steps. At each step record the bubble rect, `innerWidth`/`innerHeight`, `scrollWidth`, the hero action and card rects, and the WhatsApp launcher rect.
  2. Compute text contrast of the bubble text and suggestion labels against their computed backgrounds.
  3. Measure suggestion and close-button heights.
  4. (a) From the position where the bubble appeared, scroll up to `scrollY = 48`. (b) In a fresh run, scroll down by `innerHeight + 1` px from the position where it appeared.
- **Expected:**
  - The bubble is fully inside the viewport. `scrollWidth === innerWidth`.
  - No intersection with the hero actions, hero cards or the WhatsApp launcher at any step.
  - Text contrast ≥ 4.5:1, and every suggestion button ≥ 44 px tall.
  - (a) The bubble hides at `scrollY ≤ 48`. (b) It hides after more than one viewport height past where it appeared.
- **Evidence:** the geometry log per width, and screenshots at 360 and 1440.

### US-03 Nudge restraint and recovery

**TC-18 → AC-18, FR-13 · Once per 30 days, never after engagement.** Automated.
- **Pre:** Storage key name from P-07. 1440×900.
- **Steps:** For each outcome in {dismissed, auto-hidden, engaged}:
  1. Produce the outcome through the UI (not by writing storage).
  2. Read and record the stored value and check that it holds no identifier (see TC-30).
  3. Reload and trigger the conditions.
  4. Open a new tab and trigger the conditions.
  5. Edit the stored timestamp to now − 1 day and trigger.
  6. Edit it to now − 29 days 23 h and trigger.
  7. Edit it to now − 30 days − 1 min and trigger.
- **Expected:**
  - Steps 3 to 6: no bubble.
  - Step 7: the bubble appears again for "dismissed" and "auto-hidden", and does **not** appear for "engaged".
- **Evidence:** the stored value at each step and the outcome table.

**TC-19 → AC-19, FR-13 · Opening the chat first suppresses the nudge.** Automated.
- **Pre:** Fresh state, 390×844 and 1440×900.
- **Steps:**
  1. At 2 s, reveal the launcher (scroll 200 px) and open the chat from the launcher. Close it.
  2. Scroll up and down continuously for 30 s.
  3. Reload and repeat the trigger conditions for 30 s.
  4. Variant: open the chat by focusing the hidden launcher with Tab at `scrollY = 0`.
- **Expected:** No bubble on this visit or after the reload. The stored outcome is "engaged".
- **Evidence:** the timeline log and the stored value.

**TC-20 → AC-20, FR-06, FR-11 · Conflicting overlays, hidden tab and route change.** Automated.
- **Pre:** Fresh state, 390×844 and 1440×900.
- **Steps:**
  - (a) At 2 s, scroll 200 px. At 5 s, open the WhatsApp popover. Keep it open until 12 s, then close it.
  - (b) At 2 s, scroll 200 px. At 5.5 s, hide the tab (P-08). Show it again at 15 s.
  - (c) At 2 s, use an in-app link to go to `/software` (client-side navigation). Wait 30 s there and scroll.
  - (d) Wait for the bubble, then open the WhatsApp popover.
  - In every case, poll every 100 ms whether both the bubble and the popover are visible.
- **Expected:**
  - (a) No bubble while the popover is open. The bubble appears within 1 s after it closes.
  - (b) No bubble while hidden. It appears after the tab is shown, once FR-06 holds (and within 1 s of that).
  - (c) No bubble on `/software`.
  - (d) The bubble hides, and the outcome is "shown".
  - The bubble and the popover are never visible at the same time.
- **Evidence:** the poll logs.

**TC-21 → AC-21, FR-07 · Nudge under reduced motion.** Automated.
- **Pre:** Emulate `prefers-reduced-motion: reduce`. Fresh state. 390×844 and 1440×900.
- **Steps:**
  1. Trigger the bubble.
  2. Poll the aside's `getAnimations()` every 100 ms from load to the bubble time + 6 s.
  3. Read the bubble's computed `transition-duration` and `animation-name`.
  4. Re-run the TC-13, TC-14 (run A) and TC-15 (a, b, c) steps.
- **Expected:**
  - The animation list is empty at every sample. No pulse. No transition (0 s, or the bubble is fully opaque on its first frame).
  - TC-13 to TC-15 expectations hold.
- **Evidence:** the poll log and the sub-TC results.

**TC-22 → AC-22, FR-13 · Storage blocked.** Automated plus one manual run.
- **Pre:** P-09, at 390×844.
- **Steps:**
  1. Load, trigger the bubble, and let it auto-hide.
  2. Keep scrolling between 200 px and 0 and back for 60 s.
  3. Collect console messages and `Runtime.exceptionThrown`.
  4. Open the chat and send a quick question (local harness).
  5. Reload once.
- **Expected:**
  - The bubble appears at most once per page load (it may appear again after the reload).
  - 0 uncaught exceptions. The page and the chat work.
- **Evidence:** the console log, the bubble-appearance count, and the confirmation that storage throws.

**TC-23 → AC-23, FR-17 · Site-wide suppression on `/contact` and during form focus.** **Untested: deferred later phase** (Q1 option A, preview only). Not executed in FEAT-005. Stage 6 instead confirms there is no nudge on `/contact` (covered by TC-27).

**TC-24 → AC-24 · Chat API failure after a suggestion.** Automated (mocked, P-06).
- **Pre:** The bubble is visible, at 390×844.
- **Steps:**
  - Run A: fulfil `/api/chat` with HTTP 500 and select suggestion 1.
  - Run B: set the network offline (after page load) and select suggestion 2.
  - Read the dialog text, the transcript, the links and the console. Then close the dialog and use the hero links.
- **Expected:**
  - The existing failure message is shown, with a working WhatsApp link (`wa.me`) and a `/contact` link.
  - No text claims the question was answered, sent or received by the team.
  - The suggestion text stays visible as the visitor message in the transcript.
  - No uncaught errors, and the page stays usable.
- **Evidence:** dialog screenshots, the text dump, and the label "mocked".

### US-04 Truthful copy and isolation

**TC-25 → AC-25, FR-08, NFR-05 · Copy source and truthfulness.** Automated (`npm.cmd test` suite) plus an independent QA check.
- **Pre:** Source tree and the built preview.
- **Steps:**
  1. Confirm that `npm.cmd test` includes a FEAT-005 check that fails when the copy rules break. Temporarily mutate a copy string in a scratch copy, never in the repo, to prove that it fails.
  2. Independently, confirm that every bubble string is exported from a module under `src/data/` and is not a JSX literal (search the component sources for the message and suggestion strings).
  3. Compare each suggestion to the `general` titles in `api/_lib/publicFaq.js`, exactly.
  4. Scan the rendered bubble text (built preview) and the data module for "24/7", "instant", "within", "guarantee", "%", "AMC" and emoji (Unicode `\p{Extended_Pictographic}`).
  5. Compare the rendered text to the Gate A copy.
- **Expected:** All the checks hold, and the rendered text equals the Gate A copy exactly.
- **Evidence:** the test output, the grep results, and the comparison table.

**TC-26 → AC-26, NFR-06 · No metrics from the preview (Q2 option A).** Automated.
- **Pre:** `localStorage['site-metrics'] = 'yes'` before load, with GPC and DNT unset. 1440×900. Local harness for chat.
- **Steps:**
  1. Run the full flow: the bubble is shown, suggestion 1 is selected, and the answer is delivered.
  2. Log every request.
  3. Repeat with GPC (`navigator.globalPrivacyControl` true, injected).
- **Expected:**
  - 0 requests to `/api/metrics`, and no `sendBeacon` calls to it, in both runs.
  - `window.siteMetrics` calls, if any, produce no network traffic.
- **Evidence:** the request log.

**TC-27 → AC-27, FR-15, NFR-07 · Isolation from other routes and the default build.** Automated.
- **Pre:** P-02 baselines exist. The post-change flag-off and flag-on builds exist (built by the developer or in an agreed QA window).
- **Steps:**
  1. In both builds, load `/`, `/software`, `/hardware`, `/contact` and `/404` at 390 and 1440. Look for the background layer, the pause control and the bubble. On each page, wait 10 s after scrolling 200 px.
  2. Hash `<main>` on `/` with `hash-main.cjs` in both builds and compare it to the P-02 baseline.
  3. Check that the flag-off `dist/` has no `homepage-preview` output and no FEAT-005 CSS or JS markers.
  4. Run `npm.cmd test` and `npm.cmd run build` and record the exit codes and the pre-rendered route count.
  5. Run a zero-JS check: `curl` each pre-rendered route and check for the expected `<h1>` and `<main>` content.
- **Expected:**
  - No layer and no nudge on the five routes.
  - The `/` `<main>` SHA-256 equals the P-02 value.
  - The flag-off build has no preview output.
  - Both commands exit 0, and the default build pre-renders 17 routes.
  - The SSR HTML contains the content.
- **Evidence:** the hash JSON diff, the command output excerpts, and the route table.

**TC-28 → AC-28 · FEAT-003 DEF-08 regression.** Automated (re-run the FEAT-003 DEF08 scripts).
- **Pre:** The bubble is not visible: either the stored outcome makes it ineligible, or the run stays at `scrollY = 0`. Run the reveal tests after setting the stored state to "dismissed, now". Each spec width.
- **Steps:** Re-run DEF08-TC-01 to TC-09 as written in `docs/homepage-redesign/task.md`.
- **Expected:**
  - All pass.
  - While the bubble *is* visible, DEF08-TC-05 (one focusable element per `aside`) and DEF08-TC-08 (no animations 3 s after the reveal) are superseded by TC-12 and TC-13, and are recorded as "superseded while visible", not failed.
- **Evidence:** the DEF08 result table per width.

### Additional edge and negative cases (mapped to FRs)

**TC-29 → FR-03, FR-05 · A visitor's pause wins over off-screen resume.** Automated.
- **Steps:**
  1. Pause the background with the toggle.
  2. Scroll the hero out of view and back.
  3. Hide the tab and show it again.
- **Expected:** The animations stay "paused" throughout. Off-screen or visibility logic never resumes a visitor-paused background.

**TC-30 → NFR-06, A-2 · Stored nudge state holds no personal data.** Automated.
- **Steps:** After each outcome in TC-18, dump all `localStorage` and `sessionStorage` keys added by FEAT-005, and check the cookies.
- **Expected:**
  - One key, holding only a timestamp and an outcome.
  - No identifier, UUID, user agent, IP, name or free text.
  - No new cookies.
  - FEAT-005 does not create or alter the `metrics-browser` or `metrics-tab` keys.

**TC-31 → FR-06, FR-14 · Negative constraints across the whole nudge flow.** Automated plus a manual review.
- **Steps:** At 390×844, run TC-10, then TC-15 (a), then a fresh-state TC-14 Run A. Throughout, log:
  - whether the chat opened without a click (auto-open);
  - every `audio` / `HTMLMediaElement.play` call;
  - every `speechSynthesis.speak`, `SpeechRecognition.start` and `getUserMedia` call;
  - modal or dialog elements created before the visitor acted;
  - the luminance flash rate of the whole page (a screenshot sequence at 10 fps for 5 s from the bubble's appearance).
- **Expected:**
  - None of these occur before an explicit visitor action.
  - The flash rate is below 3 per second.
  - The copy contains no "sent" or "received" claims.

### Coverage matrix

| AC | TC | Type | Notes |
| --- | --- | --- | --- |
| AC-01 | TC-01 | Auto | |
| AC-02 | TC-02 | Auto trace + manual review | See QA-Q1 |
| AC-03 | TC-03 | Auto | |
| AC-04 | TC-04, TC-29 | Auto | Hidden tab per P-08 |
| AC-05 | TC-05 | Auto | |
| AC-06 | TC-06 | Auto + manual | See QA-Q6 |
| AC-07 | TC-07, TC-29 | Auto + manual keyboard | Q3 option A |
| AC-07b | TC-07b | N/A | Q3 option B not chosen |
| AC-08 | TC-08 | Auto | Needs the P-02 A1 baseline; see QA-Q2 and QA-Q3 |
| AC-09 | TC-09 | Auto + manual print preview | |
| AC-10 | TC-10 | Auto | See QA-Q4 |
| AC-11 | TC-11 | Auto | |
| AC-12 | TC-12, TC-31 | Auto | |
| AC-13 | TC-13 | Auto + manual screen reader | See QA-Q5 |
| AC-14 | TC-14, TC-31 | Auto (local harness) + manual | See QA-Q7 |
| AC-15 | TC-15 | Auto | Final name at Gate B |
| AC-16 | TC-16 | Auto | See QA-Q9 |
| AC-17 | TC-17 | Auto | See QA-Q10 |
| AC-18 | TC-18, TC-30 | Auto | Key from P-07 |
| AC-19 | TC-19 | Auto | |
| AC-20 | TC-20 | Auto | See QA-Q11 |
| AC-21 | TC-21 | Auto | |
| AC-22 | TC-22 | Auto + manual | |
| AC-23 | TC-23 | Untested (deferred) | Later phase, FR-17 |
| AC-24 | TC-24 | Auto (mocked) | |
| AC-25 | TC-25 | Auto (`npm.cmd test`) + QA check | |
| AC-26 | TC-26 | Auto | Q2 option A |
| AC-27 | TC-27 | Auto | Needs the P-02 baseline |
| AC-28 | TC-28 | Auto (DEF08 re-run) | |

### Ambiguous or hard-to-test ACs (QA questions for the planner and architect, non-blocking unless stated)

- **QA-Q1 (AC-02).** AC-02 says "no timers from FEAT-005 code". However, the nudge legitimately needs one-shot timers (the 6 s delay and the 20 s auto-hide, FR-06 and FR-11). QA will read AC-02 as: no rAF, no `setInterval`, and no re-armed timer loops, with one-shot nudge timers allowed. The TC-02 trace is taken at `scrollY = 0`, where the nudge cannot fire. Please confirm this reading.
- **QA-Q2 (AC-08).** "Added compressed CSS and JS ≤ 6 KB" names no algorithm and no unit base. QA will use gzip −9, with 6 KB = 6,144 bytes, and also report Brotli. Please confirm, or state otherwise.
- **QA-Q3 (AC-08, precondition risk).** AC-08 requires the LCP element to be hero text in every run, but the baseline is the A1 build, which adds hero cards. If the A1 baseline LCP is not a text element, AC-08 cannot pass for reasons unrelated to FEAT-005. QA will record the baseline LCP element in P-02 and escalate to the planner if it is not text.
- **QA-Q4 (AC-10).** At narrow widths, a 200 px scroll may not move the hero actions or cards out of the bubble's area. FR-06 then requires deferral. AC-10's "within 1 s" is therefore measured from when **all** FR-06 conditions hold, not from the scroll. The Gate B geometry decides whether 200 px is enough at 360 and 390.
- **QA-Q5 (AC-13).** "Visual order" of the bubble controls is not defined (close button before or after the suggestions). QA will take the order from the Gate B design and check that DOM order matches what is shown on screen.
- **QA-Q6 (AC-06, AC-09).** The spec does not say whether the pause control appears when JS is off, in forced colours or in print. When JS is off, an unusable control would be misleading. QA expects it to be absent or inert-and-hidden in all three conditions. The architect or designer should confirm.
- **QA-Q7 (AC-14, AC-24, AC-26).** The served built app (`vite preview`) does not serve `/api/chat`, so a "grounded reply on the built app" can only be verified through a local harness or on a deployment. QA will label TC-14 and TC-26 results "local harness" and TC-24 "mocked". Live verification needs an authorized deployment and is out of QA scope.
- **QA-Q8 (AC-18).** "Older than the re-show window" is taken as strictly greater than 30 × 24 h from the stored time. QA tests both sides of the boundary (29 d 23 h, and 30 d + 1 min).
- **QA-Q9 (AC-16).** "The timer restarts" is read as a full new 20 s period after hover or focus ends, not as resuming the remaining time.
- **QA-Q10 (AC-17).** "More than one viewport height past the position where it appeared" is read as downward travel greater than `innerHeight`. Upward travel is covered by the `scrollY ≤ 48` rule.
- **QA-Q11 (AC-20c).** "Per page load": if the visitor goes from the preview to `/software` and back with client-side navigation before 6 s, the spec does not say whether the nudge may still fire on returning. QA will record the observed behaviour as an observation, not a failure, unless the architect specifies it.
- **AC-23** is untestable in this release by design (later phase).
- **AC-07b** is not applicable (Q3 option A).
- **AC-13** "announced once" requires a manual screen-reader check. The automated proxy is a single live-region insertion.

## Stage 4 build tasks (Solution Architect, 2026-11-25; sub-tasks of T-07)

**Source:** [technical-design.md](technical-design.md) (LS-n) and [plan.md](plan.md) (step n). **Status:** proposed for Gate B. Do not start until T-02 and T-05 are checked. Land T-14 to T-16 (Commit A, background) and T-17 to T-22 (Commit B, nudge) as separate commits, so either can be reverted alone (LS-16).

- [ ] **T-11 · Developer · Baselines (plan step 0).** Build both modes and hash **copies** of `dist/` with `docs/qa/feat-003-a1-baseline/hash-main.cjs`. Record gzip −9 and Brotli −11 sizes of `preview.css` and `assets/*.js`, and the bundle names. Hand the flag-on copy to QA for the P-02 LCP baseline. Covers AC-08 and AC-27 (baseline).
- [ ] **T-12 · Developer · Copy module (step 1, LS-9).** `src/data/livingSiteContent.js` with the Gate A message and suggestions verbatim and the Gate B names. Covers AC-25 and FR-08.
- [ ] **T-13 · Developer · Policy module (step 2, LS-5 to LS-7).** `src/hooks/assistantNudgePolicy.js`: timings, storage keys `assistant-nudge` and `living-background`, record parse and serialize, `isNudgeAllowed` (strictly > 30 days; `engaged` never), safe storage, `isTextField`, `rectsIntersect`. Side-effect-free top level. Covers AC-18, AC-19 and AC-22.
- [ ] **T-14 · Developer · Background component and hero wiring (steps 3 and 4, LS-4).** `src/components/LivingBackground.jsx` (stage, `aria-hidden` layer, toggle with `aria-pressed`, IntersectionObserver, `visibilitychange`, remembered pause, `data-state` only after mount). In `HomepagePreview.jsx`, wrap the hero section and add `data-nudge-avoid` to `.actions` and `ul.division-cards`. Covers AC-01, AC-04, AC-05, AC-06 and AC-07, plus FR-01 to FR-05.
- [ ] **T-15 · Developer · Background CSS (step 5, LS-4).** A delimited block before `/* DEF-08`: transform-only `infinite alternate` drift, 20–40 s, under `no-preference`; paused rule; no-JS, reduced-motion, forced-colors and print hide rules; no `filter`, `will-change` or blend modes. Tints and placement from `design.md`. Covers AC-01 to AC-03, AC-05, AC-07 and AC-09.
- [ ] **T-16 · Developer · Background tests (step 6, LS-11 items 5 to 9 and 11).** Rescope the A1 `infinite` and keyframes-containment assertions as approved in G-3. Add the CSS contract, the static-markup checks and the `living-bg` bundle containment. Covers AC-25 and AC-27.
- [ ] **T-17 · Developer · WhatsApp popover store (step 7).** Module-level store in `PreviewFloatingControls.jsx`, published by `CompactWhatsAppCTA`. Covers AC-20a and AC-20d.
- [ ] **T-18 · Developer · Nudge hook (step 8, LS-5 and LS-7).** `src/hooks/useAssistantNudge.js`: the CHECK → WAITING → PENDING → VISIBLE → terminal states, one-shot timers only, listeners only in PENDING and VISIBLE, Esc, hover and focus timer restart, hide triggers, engaged-on-open, and the real-rect veto. Covers AC-10, AC-11 and AC-15 to AC-22.
- [ ] **T-19 · Developer · Bubble and launcher integration (steps 9 and 10, LS-8).** `src/components/AssistantNudge.jsx` with a persistent empty `role="status"` paragraph. Controls are rendered only when visible, and DOM order matches the design. `CompactChatLauncher` takes `onNudgeQuestion`, sets `data-nudge-pulse` and renders the bubble after the launcher button. Covers AC-12 to AC-15 and AC-28.
- [ ] **T-20 · Developer · ChatWidget hook-up (step 11, LS-10).** Add the inline `onNudgeQuestion` inside the existing compact branch only: Chat tab, open, deferred `sendToAssistant(question, 'text')`. No other `ChatWidget` change. Covers AC-14, AC-24, AC-26 and FR-14.
- [ ] **T-21 · Developer · Nudge CSS (step 12, LS-8).** After the DEF-08 popover rules: the visually hidden and visible states, ≥44 px controls, `pv-fab-pulse 600ms ease-out 3`, and the entrance under `no-preference`. No `infinite`. Covers AC-12, AC-17 and AC-21.
- [ ] **T-22 · Developer · Nudge tests (step 13, LS-11 items 1 to 4, 7 and 10).** Copy oracle, `publicAnswer` grounding oracle, claims scan, policy unit checks, `pv-nudge` bundle containment, and the static `aside` checks. Covers AC-18, AC-22, AC-25 and AC-27.
- [ ] **T-23 · Developer · Build and verify (step 14).** Run `npm.cmd run build` and `npm.cmd test` in both modes, each exiting 0, with 17 routes when the flag is off. Run the after-change hash diff (only the preview entries may differ) and the size delta (≤ 6,144 bytes gzip −9, LS-12). Do a browser smoke check with no hydration warning. Leave `dist/` flag-off and put the flag-on copy at `%TEMP%\saurik-f005-build`. List anything untested. Covers AC-08 (size) and AC-27.
- [ ] **T-24 · Developer · Living docs (step 15).** Update `architecture.md`, `change_log.md` and `testing.md` with verified results only.

### Architect answers to QA questions (for stage 6; QA still derives expected results from `spec.md`)

- **QA-Q1:** Confirmed. One-shot nudge timers are allowed. The background uses no timers or rAF. Nudge listeners exist only after the launcher is revealed, so nothing from FEAT-005 runs at `scrollY = 0` except the single 6 s timeout (LS-4, LS-5).
- **QA-Q2:** Confirmed: gzip −9, 6 KB = 6,144 bytes, JS + CSS together. Also report Brotli −11 (LS-12).
- **QA-Q4:** Confirmed. "Within 1 s" counts from when all FR-06 conditions hold, including the bubble-zone check (LS-7). The designer's geometry decides the first qualifying scroll depth at 360 and 390.
- **QA-Q5:** Order inside the bubble comes from the designer's `design.md`. DOM order must match it (LS-8).
- **QA-Q6:** Confirmed. The pause control is not displayed with JS off, under reduced motion, in forced colours or in print (LS-4 behaviour matrix).
- **QA-Q8:** Confirmed: re-show only when `now − at` is strictly greater than 30 × 24 h. Exactly 30 days is still suppressed.
- **QA-Q9:** Confirmed: a full new 20 s period after hover or focus leaves.
- **QA-Q10:** Confirmed for the auto-hide distance rule. The design also hides the bubble if, while visible, it would intersect the hero actions, the hero cards or the WhatsApp launcher (AC-17), which can happen when scrolling up.
- **QA-Q11:** Specified: "once per page load" means once per document. On a client-side return to the preview, the nudge may appear if it has not been shown in this document, at least 6 s have passed since navigation start, and the policy allows it. It never appears on a non-preview route.
- **P-07:** The storage keys are `assistant-nudge` (JSON `{"v":1,"at":<epoch ms>,"outcome":"shown"|"dismissed"|"engaged"}`) and `living-background` (`"paused"` or absent). See LS-6.

### Plan-change log

None yet. When QA reports a plan or design gap, the architect revises `plan.md` or `technical-design.md` and records the change here.
