# FEAT-007 — Task checklist (single checklist)

- **Spec:** [spec.md](spec.md) — **Gate A approved 2026-12-04 (defaults; GV-4 confirmed). See T-02.**
- **Pipeline:** CLAUDE.md feature delivery pipeline, complex tier (three owner gates).
- **Rule:** No stage after T-02 starts until the owner approves Gate A in chat. Nothing in this feature deploys anything.

## Stage 1 — Spec

- [x] **T-01 · Product Planner.** Wrote `spec.md` (FR-01 to FR-14, B-1 to B-8, NFR-01 to NFR-08, AC-01 to AC-27, copy table P-01 to P-20, owner questions Q1 to Q13). Done 2026-12-04. Pre-flight read: `agent-memory/product-lessons.md`, `agent-memory/shared-lessons.md`.
- [x] **T-02 · Owner (Gate A). Approved 2026-12-04 in chat:** "I have Gemini terms confirmed. Start building as provided by the agent recommendation." All Q1 to Q13 take the planner's recommended defaults and copy rows P-01 to P-20 are approved as drafted, with one change from the owner's new fact: **GV-4 is confirmed** (the owner confirmed the Gemini account's commercial-use terms), so `termsConfirmed` may become `true`. Q3 therefore narrows: the closing video ships only once the remaining preconditions are met (owner's by-eye TC-V1-08, the four web media files tracked in the repo, O-9 decided); until then it stays withdrawn via the register switch. Confirms D-1 (T-09 = promote) and D-2. Does not authorize deployment. Original task: Answer Q1 to Q13 (spec section 11) and approve the copy table rows to ship (section 8).
- [x] **T-03 · Coordinator (after T-02). Done 2026-12-04:** Q4 recorded as notes under FEAT-003 T-09 and T-27, FEAT-006 T-10 and V1 T-V1-20 (left unchecked; they close with FEAT-007 Gate C); GV-4 confirmation noted under T-V1-20. Q12 default (separate follow-up) means `docs/requirements.md` is not edited here. Original task: Record the owner's Q4 answer in the earlier features' checklists (FEAT-003 T-09/T-27, FEAT-006 T-10, V1 T-V1-20) and, on the owner's word for Q12, update `docs/requirements.md` (planner).

## Stage 2 — Technical solution (after Gate A)

- [x] **T-04 · Solution Architect. Done 2026-12-04:** [technical-design.md](technical-design.md) (PR-1 to PR-13), [plan.md](plan.md) (17 steps, 0 to 16), and ADR-008 (proposed) appended to `docs/decisions.md`. ADR-008 supersedes ADR-005 and amends ADR-006 and ADR-007 addendum V1.
  - **Asset location (FR-06):** the font goes to `public/fonts/`. The media goes to `media/closing-band/`, copied only when the `CLOSING_VIDEO_ENABLED` switch is true (`false` at launch).
  - **Test migration (FR-12):** PR-9. **T-08 baseline method:** PR-6 and PR-7.
  - **Owner decisions for Gate B:** OD-1 to OD-6 (PR-13).
  - **Pre-flight read:** `agent-memory/architect-lessons.md` and `agent-memory/shared-lessons.md`.
  - **Original task:** `technical-design.md`, `plan.md`, ADR superseding ADR-005 and amending ADR-006 / ADR-007 addendum V1 (FR-14); asset location (FR-06); test migration plan (FR-12); baseline method for T-08.
- [x] **T-05 · UI/UX Designer.** H1 treatment per Q1 at 360/390/768/1024/1440 (Inter loaded and blocked, 360 × 640 fold check); header P-16/P-17, footer P-18, privacy P-20 placement; S-6 without video (if Q3 default). **Done 2026-12-04:** [design.md](design.md), [mockup.html](mockup.html), and screenshots `mockup-*.png`. The `h1` gets an intent line above the unchanged display line: P-03 as two coloured sentences, 15/16/18 px, always 2 lines. The display line keeps 39/41.73/46/48.33/67.97 px with 3/3/4/3/3 lines. At 360×640, action 2 ends at 527.5 px in both font states. The numbers were measured on the built preview with the treatment injected, and they match the mockup exactly. For the architect: the intent span needs two inner sentence spans, and the menu-title `p` needs `tracking-[-0.02em]` (design.md 2.1 and 6.1). Pre-flight read: design-lessons, shared-lessons. Proposed for Gate B; not approved.
- [x] **T-06 · Owner (Gate B). Approved 2026-12-04 in chat ("approve Gate B")**, accepting all coordinator-presented recommendations: design (H1 Q1-A treatment, S-6 without video, P-20 placement) and plan; OD-1 edit `public/arthos/index.html` head; OD-2 the `CLOSING_VIDEO_ENABLED` switch satisfies FR-07/AC-11; OD-3 privacy video wording pre-approved; OD-4 stage (git add) the font and media files, no commit without owner request; OD-5 accept ~10 KB extra CSS site-wide; OD-6 FR-13 doc edits approved. ADR-008 accepted. Does not authorize deployment.

## Stage 3 — Test cases (before build)

- [x] **T-07 · QA Reviewer. Done 2026-12-04:** 30 test cases (TC-01 to TC-30) covering AC-01 to AC-27, the AC-04 regression map (101 prior criteria: 65 carried over, 11 superseded, 25 not applicable) and 14 QA questions, in "Test cases (QA, written before build)" below. Written from `spec.md` and the T-02 Gate A answers only; prior specs were read only to build the regression map. Every TC is "Not run". Pre-flight read: `agent-memory/qa-lessons.md`, `agent-memory/shared-lessons.md`. Original task: Write TC-XX → AC-01 to AC-27 from `spec.md` only, plus the AC-04 regression map (every FEAT-003, FEAT-005, FEAT-006 criterion marked carried over / superseded / not applicable, with reasons). Add here before T-09 starts.

## Test cases (QA, written before build)

**Role:** QA Reviewer, stage 3, 2026-12-04. **Source:** `spec.md` (AC-01 to AC-27, FR, B, NFR, sections 5, 8 and 10) and the T-02 Gate A answers only. No technical design, plan or implementation was read. The FEAT-003, FEAT-005 and FEAT-006 specs were read only for the AC-04 regression map. **Status of every TC and every carried-over row: Not run.** Stage 6 (T-13) records Passed, Failed, Blocked or Untested with evidence, and labels each result local, mocked or live.

**Gate A answers applied:** Q1 = A (one `h1`: P-03 then P-04). Q2 = P-01 to P-20 as drafted. Q3 = video withdrawn at launch: VID-01/VID-02 removed from the register (GV-4 is confirmed, but the other preconditions are open), so AC-11 applies and the FEAT-006 V1 criteria are not run. Q5 = archive. Q6 = retire the flag, route and aliases. Q7 = add P-20 (without the video clause). Q8 = no new events. Q9 = remove `availableLanguage`. Q10 = `/track` unchanged. Q11 = include B-6 to B-8. Q12 = body copy deferred. Q13 = no deployment.

### Common preconditions and harness rules

- **CP-1 Build.** Default production build (`npm.cmd run build` with `HOMEPAGE_PREVIEW` unset), served by `npm.cmd run preview` on 127.0.0.1. Record the git commit and `git status --porcelain` at build time, plus the `dist/` file list.
- **CP-2 Baselines.** T-08 artefacts: full SHA-256 of `<main>` (first `<main` to last `</main>`, UTF-8 bytes) and of the full HTML for every default route; pre-change `/` LCP and CLS; copies of `public/sitemap.xml` and `public/robots.txt`. QA re-extracts with its own script stored next to its results (qa-lessons 005). A preserved copy of the pre-change `dist/` is needed for TC-14 and TC-15 (QA-Q6).
- **CP-3 Harness.** Headless Chrome over CDP on QA's own port range, 9600-9699, with a busy-port check and a check that the browser reports the binary that was launched (qa-lessons 007). Each script logs and resets its blocked URLs, network conditions, emulated media and touch emulation at the start; removes its init scripts at the end; and goes to `about:blank` before clearing storage (qa-lessons 004, 006). Key events send Enter with `text: '\r'`, and the script asserts that the focused control's state changed.
- **CP-4 State.** A fresh profile per scenario unless stated. Each load asserts that `localStorage` is empty when the scenario requires it.
- **CP-5 Sizes and browsers.** 360×640, 390×844, 768×1024, 1024×768 and 1440×900, at DPR 1 unless stated. Chrome is the primary, automated browser. Edge spot checks are manual where noted. Firefox and Safari are recorded as Untested unless they are available.
- **CP-6 Safety.** No enquiry, email or WhatsApp message is ever sent; drafts are intercepted. Nothing is deployed. Only test values are entered in forms, never personal data.

### Part A — promoted homepage

**TC-01 → AC-01, FR-01, NFR-05 · Built `/` content, order and retired strings.** Automated (Node parse of `dist/index.html`).
- **Preconditions:** CP-1.
- **Steps:** 1. Extract `<main>` from `dist/index.html` and decode entities; assert there is exactly one `<main>`. 2. Assert that `<main>` contains the C-02 intro (equal to its `src/data/` value), the hero action `a[href="/hardware"]` "IT Infrastructure & Support", the hero action `a[href="/software"]` "Software & AI", both card links, the three strip items, and the `h2` "Why businesses choose SAURIK IT". 3. Assert that the ids `who-we-work-with-heading`, `service-paths-heading`, `how-we-work-heading`, `example-heading`, `about-saurik-it-heading` and `start-enquiry-heading` exist once each and in that order (strictly increasing offsets). 4. Search the raw and decoded `<main>` for the seven retired strings in AC-01, including "Tripura &amp; Northeast deployment" both raw and decoded.
- **Expected:** All present, in order, and none of the retired strings found.
- **Sizes:** not applicable (HTML). **Evidence:** script log and the `<main>` hash of `dist/index.html`.

**TC-02 → AC-02, FR-02 · One `h1` with intent line and display line.** Automated, plus a manual visual check.
- **Preconditions:** CP-1, Gate B display-line values (T-05).
- **Steps:** 1. At each CP-5 size, after hydration, count `h1` elements. 2. Normalise the whitespace of `textContent` and check the start and end strings. 3. Read the `h1` accessible name from the CDP accessibility tree. 4. For the display line, read the computed `font-size`, `line-height`, `font-weight` and `letter-spacing`, and the rendered platform font (`CSS.getPlatformFontsForNode`, qa-lessons 003). 5. Repeat steps 1 and 2 on the built HTML.
- **Expected:** One `h1` in both the built HTML and the hydrated DOM. The text starts with "IT infrastructure in Tripura. Software and AI across India." and ends with "Infrastructure that runs. Software that thinks.". The accessible name keeps a separator between "India." and "Infrastructure", so the two lines do not run together. The display line matches the Gate B values at each size (QA-Q7 tolerance) and renders in Inter Variable.
- **Sizes:** all five. **Evidence:** a per-size table of computed values, platform fonts, and screenshots at 360 and 1440.

**TC-03 → AC-03, AC-01, NFR-05, section 10 · Works with JavaScript disabled.** Automated (CDP `Emulation.setScriptExecutionDisabled`), plus a manual click-through in Edge.
- **Preconditions:** CP-1, JS disabled before navigation.
- **Steps:** 1. Load `/` at 360×640 and at 1440×900. 2. For each AC-01 item, assert that it is rendered: a non-zero box, opacity 1, `visibility` visible, and not clipped. 3. Collect the hrefs of the two hero actions, the two cards, every S-2 link (items and panel actions) and the S-6 "Discuss your requirement" link. 4. Click each link with a mouse event while JS stays disabled. Record the final `pathname + search + hash`, and check that the target id exists for hash links.
- **Expected:** All copy is visible. Every link reaches its href with `?topic=` kept (for example `/contact?topic=cctv_residential`). No section is hidden or offset in a way that needs JS.
- **Sizes:** 360, 1440. **Evidence:** an href → final-URL table at each size.

**TC-04 → AC-04 · Regression map execution.** Automated re-runs plus manual items, as listed per row in the regression map below.
- **Preconditions:** CP-1 to CP-4. The FEAT-003, FEAT-005 and FEAT-006 stage 6 scripts in `docs/qa/feat-00x-*`.
- **Steps:** 1. For each "Carried over" row, re-run that feature's stage 6 TC on `/` with the default build. Change only the URL, the build and the baseline references, and read each script's header for the environment it needs (qa-lessons 006). 2. Before logging a failure as a regression, run the same check on the pre-change preview build, if it is available. 3. Confirm each "Superseded" row is covered by the named FEAT-007 TC.
- **Expected:** Every carried-over row passes. Only preview mechanics and the FEAT-003 AC-09 exact H1 text are superseded or not applicable (AC-04).
- **Sizes:** as in each prior TC. **Evidence:** a stage 6 result column added to the map.

**TC-05 → AC-05, FR-03, B-2 · `/` head before and after hydration.** Automated.
- **Preconditions:** CP-1.
- **Steps:** 1. From the `dist/index.html` head, read `<title>`, the meta description, `og:title`, `og:description`, `og:url`, `og:image`, `twitter:title`, `twitter:description`, `twitter:url`, the canonical and robots, and count each tag. 2. Load `/`, wait for hydration plus 2 s, and read the same values from `document.head`. 3. Navigate on the client from `/` to `/software` through the header, back to `/` with the logo link, then forward and back with browser history, and re-read the values each time. 4. Record console errors and hydration warnings on `/`. 5. Request `/og-image.png` and check that it returns 200 `image/png`.
- **Expected:** In every state, there is exactly one of each tag. The title is "IT Infrastructure in Tripura, Software & AI Across India | SAURIK IT". The three descriptions equal P-02. `og:title` and `twitter:title` equal the title. The canonical, `og:url` and `twitter:url` are `https://www.saurikit.in/`. Robots is `index,follow`. `og:image` is `https://www.saurikit.in/og-image.png`. Neither "Homepage Design Preview" nor `noindex` appears. There are no hydration errors on `/`.
- **Sizes:** 1440, with a 390 spot check. Chrome, plus an Edge spot check. **Evidence:** a value table per state and the console log.

**TC-06 → AC-06, B-3 · JSON-LD content.** Automated (Node).
- **Preconditions:** CP-1.
- **Steps:** 1. Parse every `script[type="application/ld+json"]` in `dist/index.html` and expand any `@graph`. 2. Import `src/data/companyData.js` and derive the expected name, email, E.164 telephone and location. 3. Assert the `Organization` node (`@id` ending `#organization`): name, url, logo, email, telephone `+919862087157`, and exactly one `contactPoint` (customer service, telephone, email, `areaServed` "IN"). 4. Assert the `LocalBusiness` node (`@id` ending `#localbusiness`): it references the Organization `@id`; it has name, url, telephone and email; its `address` has only `addressLocality` "Agartala", `addressRegion` "Tripura" and `addressCountry` "IN" (plus `@type`); and its `areaServed` names Tripura only (QA-Q13). 5. Assert that the `WebSite` node equals the pre-change node. 6. Walk every key at any depth for the banned keys, including `availableLanguage`, and every string value for /northeast|assam/i. 7. After hydration, confirm the JSON-LD is not duplicated in `document`.
- **Expected:** As in AC-06. All checks pass.
- **Sizes:** not applicable. **Evidence:** the parsed JSON and the assertion log.

**TC-07 → AC-07, FR-08, NFR-06, section 10 · Consent-based metrics on `/`.** Automated (CDP network capture, including beacons). *Local:* `vite preview` does not serve `/api/metrics`, so QA verifies that the request is issued and what its payload contains, not that it is delivered.
- **Preconditions:** CP-1, CP-4.
- **Steps:** (a) No opt-in. Load `/`, scroll to the end, open and close the chat, and wait 10 s. (b) Opt in through the `/privacy` control (the UI, not a storage write). Then open `/` both by link and by direct load. (c1) Opt in with `navigator.globalPrivacyControl = true` (init script). (c2) Opt in with `navigator.doNotTrack = '1'`. (d) Recovery: opted in, with `/api/metrics` forced to return 500 and then to fail at the network level. (e) Static checks: run `grep -n "homepage-preview" public/site-metrics.js`, and run `git diff` of `api/metrics.js` against the pre-change commit.
- **Expected:** In (a), (c1) and (c2), no request to `/api/metrics`. In (b), a `page_view` for `/` is sent; its payload has no identifier or personal data; and every other event sent is already on the `api/metrics.js` allow-list. In (d), the page, nudge and chat keep working and no uncaught error appears. In (e), there is no match and no diff.
- **Sizes:** 1440 and 390. **Evidence:** the request log per scenario.

**TC-08 → AC-08, FR-05, FR-11 · Preview retired.** Automated.
- **Preconditions:** CP-1.
- **Steps:** 1. List `dist/` recursively and assert that there is no `homepage-preview/`, `homepage-preview.html`, `hardware.html` or `software.html`. 2. Count the prerendered route HTML files and match them to the 17 CLAUDE.md routes. 3. Run `grep -rn "HOMEPAGE_PREVIEW\|homepage-preview"` over `src/`, `scripts/`, `public/`, `index.html` and `vite.config.js`. 4. Request `/homepage-preview`, `/homepage-preview/` and `/homepage-preview.html`. Record the HTTP status and the served HTML robots and canonical (local server behaviour, QA-Q3). Then, in the browser after hydration, check the custom 404 content, `noindex,follow` in `document.head`, and the links back to services. 5. Rebuild with `HOMEPAGE_PREVIEW=true` set and compare every `dist/` file hash with the default build (the flag must now be inert).
- **Expected:** As in AC-08. Exactly 17 routes. The grep finds nothing. The build with the variable set is byte-identical to the default build.
- **Sizes:** 390 and 1440 for step 4. **Evidence:** the listing, grep output, a status/robots table and a hash comparison.

**TC-09 → AC-09, FR-06, R-3 · Production-safe, tracked assets.** Automated.
- **Preconditions:** CP-1. The asset locations recorded in the ADR (read at stage 6).
- **Steps:** 1. Load `/` at 1440×900 and at 390×844 with the cache disabled. Scroll to the end and wait 5 s. List every request with its status. 2. Search `dist/index.html` and `dist/assets/*` for `/homepage-preview/`. 3. Run `git ls-files --error-unmatch` and `git status --porcelain` on every source file the build copies or bundles for `/` (stylesheet, font subset, licence). 4. Confirm the default build copies nothing from `docs/`: check `scripts/` and `vite.config.js` for `docs/` paths, and compare the build log file list. 5. If FEAT-007 is committed, clone it into the scratchpad, build there, and compare the hash of `dist/index.html` and the asset list (QA-Q5).
- **Expected:** No `/homepage-preview/` reference or request. Every request returns 200. Every source file is tracked and none is untracked. Nothing is copied from `docs/`. The clean clone builds identically (or is recorded as Blocked if the work is not committed).
- **Evidence:** the request table and git output.

**TC-10 → AC-10, FR-04 · Old homepage archived.** Automated, plus a manual read of the README.
- **Steps:** 1. Find the previous homepage implementation under `archive/`. 2. Read the README for its origin (the original path and feature) and its retirement date. 3. Search `src/` for imports from `archive/` or of the old module name. 4. Search all `dist/` files (HTML, JS, CSS) for the retired homepage's unique strings, computed as in QA-Q4, and search `dist/index.html` for the full AC-01 list.
- **Expected:** As in AC-10. **Evidence:** the path, README excerpt and grep output.

**TC-11 → AC-11, FR-07 · Closing video withdrawn.** Automated.
- **Steps:** 1. In a fresh profile at 1440×900, load `/`, scroll to S-6 and wait 10 s. 2. Check for no request matching /closing-band/i, `document.querySelectorAll('video').length === 0`, and no "Pause background video" node in the DOM or the accessibility tree. 3. Check that the S-6 label, heading, body and "Discuss your requirement" link are visible; that the band's computed background is the gradient; and that text and focus contrast on the band are at least 4.5:1 and 3:1. 4. Repeat at 390×844 and 768×1024, and with JS disabled at 1440 (no poster `img`). 5. Run `find dist -iname "*closing-band*"` and search `dist/assets` for "closing-band" references. 6. Read the image register in `src/data/` for VID-01 and VID-02.
- **Expected:** As in AC-11. There are no register entries (QA-Q12), no file, no request, no `video` and no control.
- **Evidence:** the request log, DOM counts, a screenshot of S-6 and the register excerpt.

**TC-12 → AC-12, FR-10, NFR-06 · Privacy note and storage keys.** Automated, plus manual.
- **Steps:** 1. Load `/privacy` hydrated and read `dist/privacy/` HTML without JS. Find P-20 by exact match after whitespace normalisation, and record the apostrophe and quote forms. 2. In a fresh profile, without opting in to metrics or opening the chat, load `/` and activate "Pause background animation". Scroll until the nudge shows, dismiss it, and reload. 3. List every `localStorage` and `sessionStorage` key and value and every cookie. 4. Search all captured request bodies and URLs for those values.
- **Expected:** P-20 appears verbatim, without the video clause. The keys written are only `living-background` and `assistant-nudge` (QA-Q2 for other site keys). Their values are only those allowed by ADR-006 Decision 2 (read at stage 6), with no identifier, UUID or free text. No value is sent.
- **Sizes:** 390 and 1440. **Evidence:** the storage dump and the P-20 match.

**TC-13 → AC-13, NFR-03 · `<main>` and full-HTML isolation of other routes.** Automated.
- **Preconditions:** CP-2.
- **Steps:** 1. For every default route HTML except `/` and `/privacy` (including any emitted 404 file), hash `<main>` and compare it with the baseline. 2. For `/privacy`, diff `<main>` and confirm the only change is the P-20 paragraph. 3. Run a full-HTML diff per route, after replacing hashed asset names with a placeholder. Classify every hunk as metadata (B-4, B-7 and B-8 routes only), JSON-LD (B-3), header strings or heading change (B-5), footer label (B-6), or bundle names.
- **Expected:** Every hash matches. Every hunk falls into an allowed category. Any other hunk is a failure, for example a font `<link>` change (QA-Q10), a new preload, or floating-control markup.
- **Evidence:** per-route JSON in `docs/qa/feat-007-stage6/`.

**TC-14 → AC-13, FR-09, NFR-03 (FEAT-005 AC-27 route clause) · Homepage-only shell behaviour.** Automated.
- **Preconditions:** CP-1, plus the pre-change build for comparison.
- **Steps:** 1. At 390 and 1440, on `/software`, `/hardware`, `/contact`, `/privacy` and an unknown path, scroll, wait 30 s, and record the following: background layer present, nudge present, floating-control markup, sizes, labels, `getAnimations()`, and footer end padding. 2. Compare the results with the same routes on the pre-change build. 3. On `/`, confirm the compact controls, nudge eligibility and footer end-space. 4. Navigate on the client from `/` to `/software` and back, and check that no homepage-only element or bubble remains on `/software`.
- **Expected:** The other routes match the pre-change build (apart from the Part B strings), and the homepage-only behaviour appears on `/` only.
- **Evidence:** a comparison table per route.

**TC-15 → AC-14, NFR-01, NFR-08 · Performance against the current `/`.** Automated (local measurement).
- **Preconditions:** The pre-change and post-change default builds, served one after the other on the same machine in the same session (QA-Q6).
- **Steps:** 1. In Chrome at 390×844, DPR 2, with 150 ms latency, 180 KB/s down, the cache disabled and no CPU throttling, run 5 measurements of each build, alternating builds. 2. With a `PerformanceObserver`, record the LCP element (tag and text start) and time, and CLS (excluding input) until load plus 5 s, without scrolling. 3. Record the bytes transferred before scrolling and every request origin. 4. Compare the `package.json` dependencies with the pre-change commit.
- **Expected:** In every post-change run, the LCP element is the `h1` or the hero intro. The post-change median LCP is no more than the pre-change median plus 100 ms. CLS is at most 0.01 in every post-change run. There are no new third-party origins and no new dependencies. Bytes are reported for both builds.
- **Evidence:** a run table and medians.

**TC-16 → AC-15, NFR-02 · Accessibility and responsive behaviour with Inter loaded.** Automated, plus a manual keyboard pass (and an NVDA spot check if available).
- **Steps (at each size):** 1. List the headings in DOM order: one `h1`, and no level skipped. 2. Tab from the top of the page to the end. For each focus stop inside `<main>` and on the floating controls, check that the order follows reading order, that the `:focus-visible` ring is visible with at least 3:1 contrast, and that the element is at least 44 px tall (QA-Q8). 3. Check that `scrollWidth − innerWidth = 0` at the top, the middle and the end, and with the nudge visible. 4. Check that text contrast is at least 4.5:1 (3:1 for large text), including over the living background. 5. At rest, at load and with each action scrolled to mid-viewport, check that the floating controls and the nudge do not intersect the hero actions or the S-6 action. 6. At 360×640, check that both hero action boxes lie fully within the initial viewport.
- **Expected:** As in AC-15 and NFR-02.
- **Sizes:** all five. Chrome, plus an Edge keyboard spot check. **Evidence:** a per-size table and the 360×640 screenshot.

**TC-17 → AC-15, NFR-02, section 10 · Web font blocked.** Automated.
- **Steps:** 1. With `Network.setBlockedURLs(['*InterVariable*'])` logged and asserted, repeat TC-16 steps 1, 3 and 6 at all five sizes and confirm that the rendered platform font is the fallback. 2. At 360×640, under Slow 3G with the font blocked, check that the hero actions are in view at DOMContentLoaded and again 20 s later.
- **Expected:** Both hero actions are fully in view at 360×640. One `h1`. No overflow. Readable text.
- **Evidence:** screenshots and the platform-font log.

**TC-18 → AC-16, FR-11 · Sitemap and robots unchanged.** Automated.
- **Steps:** 1. Compare the SHA-256 of `public/sitemap.xml`, `public/robots.txt` and `dist/sitemap.xml` (and, for information, `dist/robots.txt`) with the T-08 copies. 2. Count the `<loc>` entries.
- **Expected:** The files are byte-identical. There are 18 `<loc>` entries, including `https://www.saurikit.in/`, and none for the preview.

**TC-19 → AC-17, NFR-04 · Truthfulness of `/`.** Automated, plus a manual read.
- **Steps:** 1. Extract and decode the `<head>` and `<main>` of `dist/index.html`. Search case-insensitively for the AC-17 terms, using the scope in QA-Q1. 2. Split the text into sentences and confirm that every "on-site" sentence also contains "Tripura". 3. Count "48 working hours" and confirm it appears exactly once. 4. Check `\p{Extended_Pictographic}` returns 0 matches. 5. Repeat the checks on the hydrated `<main>` text and the accessible names. 6. Read the whole page manually for fabricated metrics, testimonials, logos, certifications, partnerships, hosting, rental or cloud claims, software tied to Tripura, and Arthos Cloud described as anything other than planned.
- **Expected:** As in AC-17 and NFR-04. **Evidence:** the match log and manual notes.

**TC-20 → AC-18, FR-12 · Test and build gate.** Automated, plus review of the test files.
- **Steps:** 1. Run `npm.cmd test` and record the exit code and every suite with its result. 2. Run `npm.cmd run build` and record the exit code and the prerendered route count. 3. Read the SEO test and its successor homepage test. Confirm they assert the AC-05 values, the AC-06 JSON-LD values and banned keys, the AC-20 per-route values, copy from `src/data/`, the register without VID entries, and the absence of preview artefacts. 4. Do a mutation proof in a scratchpad copy of the repository: change one P-01 character, and separately add `availableLanguage`. The suite must fail in each case.
- **Expected:** Both commands exit 0, 17 routes are prerendered, and every mutation is caught.

**TC-21 → AC-19, FR-01 · Living background, nudge and paused preference on `/`.** Automated.
- **Steps:** 1. In a fresh profile with motion allowed, at 1440 and 390, load `/`, scroll 200 px within 3 s and observe for 30 s. Record the background `playState`, when the nudge appears (no earlier than 6 s and after the scroll) and when it auto-hides (20 s ± 1 s). 2. Activate the pause control and reload. Check that `living-background` is stored as paused and that no animation runs over 10 s. 3. Unpause, reload, and check that the animations run.
- **Expected:** The behaviour matches FEAT-005 (the full set runs under TC-04), and the paused state persists.

### Part B — site-wide SEO fixes

**TC-22 → AC-20, B-4, B-7, B-8 · Other routes' metadata.** Automated.
- **Steps:** 1. For `/hardware`, `/services/website-development`, `/services/custom-software`, `/ai-chatbot`, and `/arthos` and `/arthos/`, read the title, description, og:title and og:description, and twitter:title and twitter:description from the built HTML. 2. Repeat on a direct load after hydration. 3. Repeat after client-side navigation from `/` through the header menus, the footer and the products links. 4. Check that the `/hardware` title is unchanged against the baseline.
- **Expected:** In all three states the values equal P-10, P-11 and P-12, P-13 and P-14, P-15 and P-15b, and P-19a and P-19b, with " | SAURIK IT" on titles, and there is one of each tag.
- **Sizes:** 1440 and 390. **Evidence:** a route × state table.

**TC-23 → AC-21 · Site-wide head search.** Automated.
- **Steps:** 1. Search the `<head>` of every `dist/**/*.html` case-insensitively for "Northeast", "Assam", "CCTV networks", "Cloud editions" and "24/7". 2. Run the same search on `PAGE_METADATA` in `src/components/PageMetadata.jsx` and on the source `index.html`. 3. Check that no title of `/software`, `/services/website-development`, `/services/custom-software` or `/ai-chatbot` matches `/in Tripura( \| SAURIK IT)?$/i`.
- **Expected:** No match.

**TC-24 → AC-22, B-5 · Header Website Development line.** Automated, plus a manual check.
- **Steps:** 1. At 1440×900 on `/`, `/software` and `/contact`, open the Services menu with a pointer and with the keyboard, and read the Website Development description. 2. At 390×844, and at 1024 with the compact menu (QA-Q11), open the mobile menu on the same routes and read the line. 3. Search the built JS for "Tripura & Northeast India".
- **Expected:** The desktop line equals P-16 and the mobile line equals P-17. "Northeast" appears nowhere.

**TC-25 → AC-23, B-5 · Header heading order and menu name.** Automated.
- **Steps:** 1. For every prerendered route, list `h1`–`h6` in document order and check that no heading inside the site `<header>` comes before the first `h1`. On `/`, check that the first heading is the `h1`. 2. Hydrated at 390, open the mobile menu. List the headings inside the header, read the menu's role and accessible name from the accessibility tree, and check that Esc closes the menu and returns focus. 3. At 1440, open each desktop menu and list the headings inside it.
- **Expected:** No header heading comes before the `h1`, and the open menu has the accessible name "Navigation" (QA-Q14).

**TC-26 → AC-24, B-6 · Footer label.** Automated.
- **Steps:** On `/`, `/software`, `/privacy` and an unknown path, at 390 and 1440, in the built HTML and hydrated, read the footer link text and href and activate the link.
- **Expected:** The text is exactly "Website Development & Design", with no "(Tripura)", and the link opens `/services/website-development`.

**TC-27 → AC-25, B-2 · Source `index.html` defaults.** Automated.
- **Steps:** Compare the source `index.html` title, description, `og:*` and `twitter:*` with the AC-05 expected values and with `dist/index.html`.
- **Expected:** They are equal.

**TC-28 → AC-26, NFR-04 · Descriptions match the page bodies.** Manual, with automated text extraction.
- **Steps:** For P-02 (`/`), P-10 (`/hardware`), P-12, P-14, P-15b (`/ai-chatbot`) and P-19b (`/arthos/`), split each description into claims (service, geography, delivery mode, product status). For each claim, quote the matching text in that route's prerendered `<main>` with its location, or cite the recorded owner fact (FEAT-006 Q9, FEAT-003 A1 Q3 and Q5, CLAUDE.md Arthos grounding).
- **Expected:** Every claim has evidence. The known P-12 "across India" versus body "wider Northeast region" mismatch passes on owner fact Q9 and is recorded as an observation (Q12 follow-up). **Evidence:** a claim → evidence → verdict table.

**TC-29 → AC-27, B-3 · JSON-LD is the same on every route.** Automated.
- **Steps:** 1. Parse the JSON-LD on `/software`, `/hardware` and `/contact`; for information, also on every other route. 2. Deep-compare each with `/` and run the TC-06 assertions on it. 3. After client-side navigation, check that no duplicate JSON-LD is added.
- **Expected:** The JSON-LD is identical and passes the TC-06 assertions.

**TC-30 → AC-03, AC-04 (FEAT-006 AC-08 and AC-11), section 10, CLAUDE.md enquiry rule · Truthful enquiry paths from `/`.** Automated, plus manual.
- **Steps:** 1. From `/`, activate "For my home". Check that `/contact?topic=cctv_residential` opens with CCTV and residential selected. Leave the company field empty, enter test values only, and prepare the email draft and the WhatsApp message with `mailto:` navigation and `window.open` intercepted, so nothing is sent. 2. Read the status text and its live region. 3. Repeat with "Discuss a software project" (`custom_apps`) and with the S-6 "Discuss your requirement" link (bare `/contact`).
- **Expected:** Each topic is preselected, the company field is optional for residential, and the status says a draft was opened or prepared. Nothing says the enquiry was sent or received. **Sizes:** 390 and 1440.

### AC → TC traceability

| AC | TC | Type | Notes |
| --- | --- | --- | --- |
| AC-01 | TC-01, TC-03 | Auto | |
| AC-02 | TC-02 | Auto + manual visual | QA-Q7 |
| AC-03 | TC-03, TC-30 | Auto + manual (Edge) | |
| AC-04 | TC-04 (+ regression map), TC-30 | Auto re-runs + manual | qa-lessons 006 |
| AC-05 | TC-05 | Auto | |
| AC-06 | TC-06 | Auto | QA-Q13 |
| AC-07 | TC-07 | Auto | Local: request issued, not delivered |
| AC-08 | TC-08 | Auto | QA-Q3 |
| AC-09 | TC-09 | Auto | QA-Q5 |
| AC-10 | TC-10 | Auto + manual | QA-Q4 |
| AC-11 | TC-11 | Auto | QA-Q12 |
| AC-12 | TC-12 | Auto + manual | QA-Q2 |
| AC-13 | TC-13, TC-14 | Auto | Needs T-08 and the pre-change build. QA-Q10 |
| AC-14 | TC-15 | Auto (local) | QA-Q6 |
| AC-15 | TC-16, TC-17 | Auto + manual keyboard | QA-Q8 |
| AC-16 | TC-18 | Auto | |
| AC-17 | TC-19 | Auto + manual | QA-Q1 |
| AC-18 | TC-20 | `npm.cmd test` + mutation proof | Scratch copy only |
| AC-19 | TC-21 | Auto | |
| AC-20 | TC-22 | Auto | |
| AC-21 | TC-23 | Auto | |
| AC-22 | TC-24 | Auto + manual | QA-Q11 |
| AC-23 | TC-25 | Auto | QA-Q14 |
| AC-24 | TC-26 | Auto | |
| AC-25 | TC-27 | Auto | |
| AC-26 | TC-28 | Manual | |
| AC-27 | TC-29 | Auto | |

### AC-04 regression map

Under "Status", "Carried over" means the row is re-run on `/` with the default build through TC-04, using that feature's stage 6 TC. Each "Superseded" row names the FEAT-007 criterion that replaces it. Stage 6 adds a result column, and every row is **Not run** until then.

**FEAT-003 (`docs/homepage-redesign/spec.md`), 21 rows: 14 carried over, 3 superseded, 4 not applicable**

| AC | Status | Reason |
| --- | --- | --- |
| AC-01 | Carried over | Both hero actions are visible at once and open their routes (A1 labels). |
| AC-02 | Not applicable | Already superseded inside FEAT-003 by A1 (the Track beats were removed). |
| AC-03 | Not applicable | Already superseded inside FEAT-003 by A1. Static and no-JS behaviour is covered by AC-16 and FEAT-007 AC-03. |
| AC-04 | Carried over | Mobile order, focus, touch targets and overflow (also FEAT-007 AC-15). |
| AC-05 | Not applicable | The Track story was removed by A1 Q13. |
| AC-06 | Superseded by FEAT-007 AC-08, AC-05 | The preview mode is retired. `/` is now the promoted page. |
| AC-07 | Not applicable | A historical mockup comparison, already complete. |
| AC-08 | Carried over | Web-font failure (also TC-17). |
| AC-09 | Superseded by FEAT-007 AC-02 (exact H1 text only) | AC-04 allows this. The rest of AC-09 is checked in TC-01: the C-02 paragraph and the absence of "Build what's next…" and "Custom software, practical AI…". |
| AC-10 | Carried over | Actions: order, destinations, equal size, blue and teal. |
| AC-11 | Carried over | Cards: links, accessible names, focus, tab order. |
| AC-12 | Carried over | The three-item strip. |
| AC-13 | Carried over | The "Why businesses choose" section before `#service-paths`. |
| AC-14 | Carried over | No Saurik Track in `<main>`. The header Products menu still links to `/track/`. |
| AC-15 | Carried over | Banned terms in the hero and the "Why" section. Now also covers the P-03 intent line. |
| AC-16 | Carried over | JS off and reduced motion. |
| AC-17 | Carried over | Keyboard, contrast, and the 360×640 fold with the font blocked. Highest risk because of the taller H1 (R-1). |
| AC-18 | Carried over | Left edges 16/16/24/32/112, the canvas `#f7f9f8`, Inter Variable. |
| AC-19 | Carried over (flag clause superseded by AC-08, AC-18) | The copy must still come from `src/data/`. "Flag on and off" no longer exists. |
| AC-20 | Superseded by FEAT-007 AC-13, AC-08, AC-05, AC-07, AC-16 | The preview hash baseline, flag isolation, noindex, canonical, sitemap and metrics exclusion are all preview mechanics. |
| AC-21 | Carried over (hash clause superseded by AC-13) | The `src/data/` facts (AMC, CCTV and intercom, on-site in Tripura only, 48 working hours) still drive C-05 and C-11. |

**FEAT-005 (`docs/living-site/spec.md`), 29 rows: 24 carried over, 3 superseded, 2 not applicable**

| AC | Status | Reason |
| --- | --- | --- |
| AC-01 to AC-06 | Carried over | The background layer, no rAF or long tasks, contrast over the background, pause off-screen and when the tab is hidden, reduced motion, JS off. All are body behaviour now on `/`. |
| AC-07 | Carried over | The pause toggle (Gate A Q3 option A) and its persistence. Also TC-21. |
| AC-07b | Not applicable | Q3 option B was not chosen in FEAT-005. |
| AC-08 | Superseded by FEAT-007 AC-14 | The performance baseline is now the current `/` (A-4). The 6 KB added budget was relative to the preview. Dependencies are covered by NFR-08 and TC-15. |
| AC-09 | Carried over | Forced colours and print. |
| AC-10 to AC-22 | Carried over | Nudge timing, restraint, live region, suggestions, dismissal, auto-hide, geometry, re-show window, chat-first suppression, WhatsApp interplay, route change from `/` (AC-20c), reduced motion, blocked storage. |
| AC-23 | Not applicable | Later phase. The site-wide nudge stays deferred (D-2, FR-17). |
| AC-24 | Carried over | Chat failure recovery. *Mocked:* `/api/chat` returns 500 or the network is offline. |
| AC-25 | Carried over | Bubble copy comes from `src/data/` and the suggestions equal `publicFaq.js`. |
| AC-26 | Superseded by FEAT-007 AC-07 | The preview metrics exclusion is retired. `/` uses normal consent metrics with no new events (Q8). |
| AC-27 | Superseded by FEAT-007 AC-13, AC-08, AC-18 (route clause carried over in TC-14) | The hash and flag clauses are preview mechanics. "No background or nudge on `/software`, `/hardware`, `/contact` or `/404`" is still required (FR-09). |
| AC-28 | Carried over | DEF08-TC-01 to TC-09 re-run on `/`, with the R-4 precedence kept. |

**FEAT-006 (`docs/homepage-lower/spec.md`), base AC-01 to AC-29, 29 rows: 27 carried over, 2 superseded**

| AC | Status | Reason |
| --- | --- | --- |
| AC-01 to AC-16 | Carried over | Section structure, labels, S-1 geography, the S-2 panels and links, topic preselection, the S-6 action and draft wording, S-3, S-4 and S-5 content, banned terms, on-site/Tripura and India/worldwide placement. All are body content, unchanged by FEAT-007 (section 5.3). |
| AC-17 | Carried over (flag clause superseded by AC-08, AC-18) | The copy-from-data check still applies. "Flag on and off" no longer exists. |
| AC-18 to AC-24 | Carried over | Server and AMC wording, removed old sections, Inter and edges, keyboard and contrast (including the S-6 gradient band), action clearance, no-JS, reduced motion, font blocked, the section rise. |
| AC-25 | Carried over (base wording, not V1.6) | The video is withdrawn, so item 6 is the base rule: S-5 and S-6 contain no visual unless it is type C. |
| AC-26 | Carried over (base wording) | Lazy images, own origin, size budgets. |
| AC-27 | Superseded by FEAT-007 AC-13, AC-08, AC-18 | Hash baselines, flag isolation, preview noindex and metrics exclusion are preview mechanics. |
| AC-28 | Superseded by FEAT-007 AC-14 | The performance baseline is now the current `/`. |
| AC-29 | Carried over | This regression map carries out the FEAT-003 and FEAT-005 re-runs and the "nudge never covers the hero" check. |

**FEAT-006 Amendment V1 (closing video), 22 rows: 3 superseded, 19 not applicable.** These apply only if the video ships (AC-04, FR-07). At Gate A the video stays withdrawn until TC-V1-08 by eye, the tracked media files and O-9 are settled. If the owner later ships it, all 22 rows become "Carried over" and are re-run on `/`, and FEAT-007 AC-11 becomes not applicable.

| AC | Status | Reason |
| --- | --- | --- |
| AC-V1-01 to AC-V1-04 | Not applicable | Playback, accessibility tree, video bytes and poster-only conditions need a shipped video. |
| AC-V1-05 | Superseded by FEAT-007 AC-11 | The pre-rendered S-6 must contain no `video` at all. AC-11 checks the stricter condition. |
| AC-V1-06 to AC-V1-18 | Not applicable | Reduced-motion switch, frame contrast, prominence, pause control, persistence, storage, visibility, nudge overlap, failure modes and slow loading all need a shipped video. S-6 contrast on the gradient is covered by FEAT-006 AC-21 item 5. |
| AC-V1-19 | Superseded by FEAT-007 AC-11, AC-13, AC-08, AC-18 | No `closing-band` file in `dist/` (AC-11). Hashes, flag and build are covered by the FEAT-007 equivalents. |
| AC-V1-20 | Superseded by FEAT-007 AC-11, AC-18 | The register must now have **no** VID entries, so the old "entries present" test must be inverted (FR-12). |
| AC-V1-21, AC-V1-22 | Not applicable | Performance with video, and a re-run of base criteria under V1.6 amendments, apply only if the video ships. The base re-run is covered by the FEAT-006 rows above. |

**Totals:** 101 rows: 65 carried over, 11 superseded, 25 not applicable.

### QA questions (ambiguous or hard to test)

- **QA-Q1 (AC-17, TC-19), for the planner.** A raw case-insensitive search of `<head>` and `<main>` will produce false matches. Tailwind classes such as `leading-tight` match "leading". Colour values such as `#1…` match "#1". Words such as "networks" can appear inside URLs. QA proposes this scope: decoded text nodes, the `content`, `alt`, `title` and `aria-label` attribute values, and JSON-LD string values. CSS, class names, URLs and asset names would be excluded. "best", "leading" and "#1" would be matched as whole words. Please confirm.
  - *Architect answer (2026-12-04):* Agreed. Searched: decoded text nodes, `<title>`, the `content`/`alt`/`title`/`aria-label` values and JSON-LD strings. Excluded: `class`/`style`, CSS, hex colours, `href`/`src`, `id`/`data-*` and asset names. Whole-word matching for best, leading and #1. See technical-design PR-10. The planner may still confirm the wording.
- **QA-Q2 (AC-12), for the planner and architect.** Other site keys (the metrics consent choice, and any chat or session keys) can also be in `localStorage`. QA proposes scoping "only keys named in P-20" to a fresh profile that has not opted in to metrics or opened the chat, and listing any other key for information. Please confirm.
  - *Architect answer:* Agreed. At launch, `/` can set only `living-background` (`"paused"`) and `assistant-nudge` (JSON `{v, at, outcome}`). `closing-band-video` is possible only when the video switch is on. `site-metrics`, `metrics-browser` and session `metrics-tab` come from metrics opt-in, not from `/`. The chat stores nothing. See PR-2.10.
- **QA-Q3 (AC-08), for the architect.** Locally, `vite preview` serves the homepage HTML (200, `index,follow`) for unknown clean URLs (qa-lessons 004). So `/homepage-preview` only becomes a `noindex` 404 after hydration. Please state how production serves unknown paths (status and HTML). QA will judge AC-08 on the hydrated DOM and record the served HTML as an observation.
  - *Architect answer:* Vercel: there is no catch-all rewrite, so the platform serves `dist/404.html` with **HTTP 404** (noindex, canonical `/404`). This follows platform behaviour and is not verified, because no deployment is authorized. Locally, plan step 6 adds a `vite preview`-only plugin, `previewCleanUrls()`. It serves `dist/<path>/index.html` when that file exists, and otherwise `dist/404.html` with **404**. AC-08 can then be judged on the served HTML. See PR-2.4.
- **QA-Q4 (AC-10), for the planner.** Some strings in the AC-01 list (for example "Explore Saurik Track", "Tamper" or "Spoofing") may legitimately appear in other routes' bundles. QA proposes that "unique strings" means the AC-01 strings found only in the retired implementation in the pre-change `src/`. `dist/index.html` is checked against the full list.
  - *Architect answer:* Agreed. The unique strings, verified 2026-12-04, are: "Software, Field-Team Tools and IT Services in Tripura", "Direct founder engineering", "Tripura & Northeast deployment" (search both `&` and `&amp;`), "Rubber & Bamboo Processing", "Hardware & Regional Support" and `home-heading`. Search them in all `dist/` HTML, JS and CSS. The rest of the AC-01 list is checked only in `dist/index.html`. See PR-10.
- **QA-Q5 (AC-09).** Stage 6 may run before anything is committed. Does tracked-but-uncommitted count as a pass? QA proposes this: `git ls-files` must list each file for AC-09 to pass, and a clean-clone build is extra evidence, recorded as Blocked until committed.
  - *Architect note:* Agreed. Tracking the font and media needs owner approval (OD-4). Until then, AC-09's git part is Blocked.
- **QA-Q6 (AC-14, AC-13, TC-14), for the developer.** T-08 should keep a copy of the pre-change `dist/` and its commit id, not just the numbers, so that QA can measure both builds alternately in one session. Upload throughput and CPU throttling are not specified. QA will leave both unthrottled, as in FEAT-005 TC-08.
  - *Architect answer:* Yes. T-08 copies the complete pre-change `dist/` to `%TEMP%saurik-feat007-beforedist`, records the commit id plus a working-tree note, and keeps it until Gate C. Upload and CPU are unthrottled. See PR-6 and PR-7.
- **QA-Q7 (AC-02), for the designer.** "Current rendered size" needs a tolerance. QA proposes font-size ±0.5 px, with the same weight and line-height. The markup must also keep a separator between the two lines in the `h1` accessible name.
- **QA-Q8 (AC-15).** Does "every interactive element inside `<main>` ≥ 44 px tall" include inline links within paragraphs? QA will apply it to every element and log any shortfall as a defect for the designer to decide.
- **QA-Q9 (AC-07, limitation).** `/api/metrics` is not served locally. The live delivery of `page_view` to PostHog stays Untested unless the owner authorizes a live check.
- **QA-Q10 (AC-13, NFR-03, O-4), for the architect.** If the font loading in `index.html` changes, the `<head>` of every route changes, which NFR-03 does not allow. Please confirm that there is no such change, or amend NFR-03 at Gate B.
  - *Architect answer:* Confirmed: the font loading in `index.html` does not change. The Google Fonts links stay. The Inter preload stays inside `/`'s `<main>`, and the homepage CSS joins the global bundle, which changes only the hashed name. NFR-03 needs no amendment.
- **QA-Q11 (AC-22), for the designer.** At 1024 the header uses the compact menu (CLAUDE.md, below `xl`). QA expects P-17 there. Please confirm.
- **QA-Q12 (AC-11, T-02), for the planner.** GV-4 is confirmed, so `termsConfirmed` may become `true`, but AC-11 requires the register to have **no** VID-01/VID-02 entries. Please confirm that the entries are removed at launch, rather than kept with the video suppressed some other way.
  - *Architect answer:* Launch withdrawal uses the switch `CLOSING_VIDEO_ENABLED = false`, and the **exported** `HOMEPAGE_LOWER_IMAGE_REGISTER` contains no VID-01 or VID-02 entry. That is the register the component and tests use (ADR-007 D2), which matches FR-07 and AC-11. TC-11 should assert on the exported register. The definitions stay in source (`CLOSING_VIDEO_REGISTER_ENTRIES`), so re-enabling is one line. The owner confirms at Gate B (OD-2), or chooses to delete the definitions as well.
- **QA-Q13 (AC-06), for the architect.** The format of LocalBusiness `areaServed` is not specified (a string, or a `Place` or `AdministrativeArea` object). QA will accept either if the only name is "Tripura".
  - *Architect answer:* `areaServed` is `{ "@type": "AdministrativeArea", "name": "Tripura" }`. See PR-2.7.
- **QA-Q14 (AC-23), for the architect.** If the mobile menu is not a `role="dialog"`, QA will check the accessible name "Navigation" on the menu container or landmark that is exposed. Please confirm which element carries the name.
  - *Architect answer:* The native `<dialog id="mobile-navigation" aria-labelledby="menu-title">` (implicit role dialog) carries the name. `#menu-title` changes from `h2` to `p`, and the name stays "Navigation". See PR-2.8.

## Stage 4 — Build

- [x] **T-08 · Developer (step 0, before any `src/` edit). Done 2026-12-04.** Record baselines: SHA-256 of `<main>` and full prerendered HTML for every default route; pre-change `/` LCP/CLS (5 runs, NFR-01); copies of `public/sitemap.xml` and `public/robots.txt`.
  - **Build:** no other build running (only unrelated MCP node processes). `HOMEPAGE_PREVIEW` unset. `npm.cmd run build` exit 0, 17 routes (the repo `dist/` had held a flag-on build; this rebuild replaced it).
  - **Copy:** `%TEMP%\saurik-feat007-before\` holds `dist\` (40 files, 20 HTML: 17 routes plus `track/`, `arthos/` and the Google verification file), `sitemap.xml` (SHA-256 `c90448e1…bb1f06d9`), `robots.txt` (`783209ee…7cf8fa5b5`), `build.log`, `HEAD.txt` (`2fb163d9…`), `git-status.txt` and `NOTE.txt`. **The baseline is the working tree at that HEAD with uncommitted changes, not HEAD.** Keep it until Gate C.
  - **Hashes:** `hashes.json` beside it, made by `hash-main.cjs` (the A1-8 script, extended with a full-HTML hash). Pre-change `/` `<main>` = `64ebc693…895321`, 33,704 characters, as recorded for FEAT-003.
  - **LCP/CLS:** `lcp\pre-lcp-results.json` and `lcp\f007-pre-lcp.cjs` (the FEAT-005 TC-08 harness, pre build only, headless Edge 158, 390×844 DPR 2, 150 ms, 180 KB/s, cache off, CPU 1). 5 runs: LCP 900, 860, 932, 900, 868 ms (median 900). LCP element: the hero `p` ("Headquartered in Agartala, SAU…"). CLS 0.0254 in every run. Origins: local, fonts.googleapis.com, fonts.gstatic.com. This is the developer's sample; TC-15 still needs QA's interleaved pre/post run.
- [x] **T-09 · Developer. Done 2026-12-04.** Part A (FR-01 to FR-14) per `plan.md`.
  - [x] T-09a: plan step 1 (assets to `public/fonts/` and `media/closing-band/`). FR-06. Font 64,356 B, starts `wOF2`; `Inter-OFL.txt` copied. The four media files were moved (not copied) from `docs/homepage-lower/assests/web/`; all four SHA-256 values equal the pins.
  - [x] T-09b: steps 2 to 5 (data, config, component renames, H1 split, CSS import, archive). FR-01, FR-02, FR-04, FR-07. AC-01, AC-02, AC-10, AC-11. `homepageContent.js` (`HOMEPAGE_*`, `intentLine`), the switch and `hasClosingVideo()` in `homepageLowerContent.js` (`termsConfirmed: true`, GV-4 provenance), `HOMEPAGE_STORAGE_NOTICE`, `navigationContent.js`, `src/config/homepageMedia.js`; `Homepage.jsx` / `Homepage.css` / `HomeFloatingControls.jsx`; `main.jsx` imports the CSS; `archive/homepage-v1/` with README; thin `Home.jsx`. Node import smoke test: `hasClosingVideo()` false, register IL-01 to IL-06 only. Built `h1` equals the DN-1 markup byte for byte.
  - [x] T-09c: step 6 (shell scoping, preview retirement, `previewCleanUrls`, prerender media switch, metrics line). FR-05, FR-06, FR-08, FR-09. AC-07, AC-08, AC-09. Build exit 0, 17 routes; one `<h1`; compact asides and `pv-fab-footer` on `/` only; no `dist/media`, no preview output; step-6 grep returns nothing. AC-09's git part: font and media staged (`git add`, OD-4). **Other new tracked-to-be sources (`Homepage.jsx`, `Homepage.css`, data modules, tests) are still untracked; nothing is committed.**
  - [x] T-09d: step 7 (local 404 check). AC-08. `vite preview` on 127.0.0.1:4188: `/homepage-preview`, `/homepage-preview/`, `/homepage-preview.html`, `/hardware.html` and `/nope` → 404 with the `404.html` body (`noindex,follow`, canonical `/404`); `/`, `/hardware`, `/track`, `/arthos/` → 200 with their own HTML. Server stopped.
  - [x] T-09e: step 11 (privacy P-20). FR-10. AC-12. `dist/privacy/index.html` ends `#website-privacy` with `</label><p>`P-20`</p></section>`.
  - [x] T-09f: step 12 (test migration). FR-12. AC-18. `test/verify_homepage.cjs` replaces `verify_homepage_preview.cjs` (deleted); `package.json` updated; `test/verify_seo_prerender.cjs` gains sections 5 to 5g and 9 (PR-9). Both pass on the build. Mutation checks: an appended `body {}` rule fails the scoping guard; `availableLanguage` added to `index.html` fails the SEO suite.
  - [x] T-09g: step 14 (switch dry run, reverted to `false`). FR-07. With `true`: build exit 0, `dist/media/closing-band/` holds exactly the 4 files with the pinned SHA-256 values, `/` has the media layer, `/privacy` shows the OD-3 variant, `npm.cmd test` exit 0 ("closing video on"). Reverted to `false`: rebuild exit 0 and `npm.cmd test` exit 0 ("closing video off"); every `dist/` file hash equals the post-change copy.
- [x] **T-10 · Developer. Done 2026-12-04.** Part B (B-1 to B-8, per Gate A answers).
  - [x] T-10a: step 8 (`PageMetadata` values and twitter tags, plus the `/arthos/` static head if OD-1). B-1, B-4, B-7, B-8. AC-05, AC-20, AC-21. `node test/verify_arthos_spec.cjs` passes.
  - [x] T-10b: step 9 (`index.html` defaults and JSON-LD). B-2, B-3. AC-06, AC-25, AC-27. JSON-LD (Organization, LocalBusiness, WebSite) parses and is identical on all 17 templated routes and in the source.
  - [x] T-10c: step 10 (header P-16/P-17, menu title `p`, footer P-18). B-5, B-6. AC-22, AC-23, AC-24. No `<h[1-6]` before `<main` on any route; `<p id="menu-title">` on all 17 templated routes.
- [x] **T-11 · Developer. Done 2026-12-04.** `npm.cmd test` and `npm.cmd run build` evidence (exit codes, suite results, 17 routes); docs updates under FR-13 only with owner approval. Plan steps 13 (full verification and isolation diff vs T-08, AC-13, AC-16, AC-18), 15 (docs, OD-6) and 16 (handoff).
  - **Build** (`HOMEPAGE_PREVIEW` unset): exit 0, 17 routes. CSS `index-DZ1ZG2yO.css` 147.84 kB (24.39 kB gzip; baseline 109.79 / 17.51 kB, so +6.9 kB gzip, within OD-5). JS `index-DMltQR5J.js` 562.70 kB (152.22 kB gzip; baseline 533.29 / 140.19 kB). The large-bundle warning is pre-existing.
  - **Tests:** `npm.cmd test` exit 0. All 13 scripted suites passed (`verify_track_spec_v3`, `verify_track_e2e`, `verify_arthos_spec`, `verify_voice_assistant`, `verify_chatbot`, `verify_use_case_analytics`, `verify_seo_prerender`, `verify_homepage`, `verify_backend_engine`, `verify_onboard_cli`, `verify_recursive_learning`, `verify_tts_latency`, `verify_tts_runtime`), plus `node --test test/visitor-assistant.test.js` 3/3. Re-run after the docs edits: exit 0.
  - **Flag inert:** a build with `HOMEPAGE_PREVIEW=true` is byte-identical to the default build (42 files, SHA-256 per file).
  - **Isolation (PR-6):** `%TEMP%\saurik-feat007-after\` holds the post-change `dist\`, `hashes.json`, `all-files.sha256`, `hunks.json` and `classify.cjs`. `<main>` changed only on `/` (`dab02048…`, 39,927 chars) and `/privacy` (`7c6cf833…`); the other 18 HTML files match the baseline `<main>`. `track/` and the Google file are byte-identical after bundle-name normalisation. Every other full-HTML hunk is metadata (B-4, B-7, B-8 routes and `/`), JSON-LD, header P-16/P-17 or the menu-title `p`, footer P-18, a bundle name, or (on `/` only) the FR-09 compact launchers, nudge and footer. `dist/` adds only `fonts/`. Step-6 grep and the `docs/` search of `scripts/` and `vite.config.js` return nothing.
  - **Smoke check** (developer, not QA evidence): headless Edge 158 on `vite preview`, `/` at 390×844 and 1440×900. One `h1`; display line 41.73 / 67.97 px, weight 480, Inter Variable loaded; intent 15 / 18 px, weight 620, `rgb(34,76,136)` and `rgb(0,101,92)`; overflow 0; no `video`, no media layer; compact launchers present; no console errors or failed requests. Screenshots and JSON are in the after folder. Server stopped.
  - **Docs (FR-13, OD-6):** `CLAUDE.md`, `architecture.md` and `testing.md` updated. The suite count stays 13 and the route count 17, so those CLAUDE.md numbers are unchanged. `AGENTS.md` not edited.
  - **Not done here:** commit, push, deploy (no authorization). AC-09's git part stays blocked for the untracked source files.

## Stage 5 — Design check (built output)

- [x] **T-12 · UI/UX Designer. Done 2026-12-04: pass, no design defects.** Fidelity check of the built `/` and changed header/footer/privacy at 360/390/768/1024/1440. Details in "Stage 5 design check" below.

### Stage 5 design check (T-12, UI/UX Designer, 2026-12-04)

**Method.** Headless Edge over CDP at device pixel ratio 1, on `npx vite preview` of the repo `dist/` (default build, port 4211). References: the FEAT-006 Gate B preview build kept at `%TEMP%\saurik-f006v1-before-on` (`/homepage-preview`, pre-V1, port 4213) and the T-08 pre-change `dist` (`%TEMP%\saurik-feat007-before\dist`, port 4212). No source, `dist/` or rebuild changes. All servers were stopped. Evidence, scripts and JSON are in `docs/qa/feat-007-stage5/`.

**Results (all local, built output).**
- **H1 (DN-1, DN-2, design.md section 3).** Exactly one `h1`. Intent line: 15/15/16/16/18 px at 360/390/768/1024/1440, weight 620, line height 1.4, tracking -0.01em, margin 12 px (≤760) or 16 px. Each sentence is on one line, so the intent line has 2 lines. Hardware sentence `rgb(34,76,136)` (#224c88), software sentence `rgb(0,101,92)` (#00655c). The display line matches the FEAT-006 reference exactly at every width: 39 / 41.73 / 46 / 48.33 / 67.97 px, weight 480, 3/3/4/3/3 lines, same box, tracking and colour `#12283e`. The `h1` grows 54 / 54 / 60.8 / 60.7 / 66.3 px, and action 2 ends at 527.5 / 536 / 678.2 / 637.6 / 663.2. These values equal design.md section 3 to 0.1 px. Rendered fonts (`CSS.getPlatformFontsForNode`) are Inter Variable when loaded. With `*.woff2` blocked they are Segoe UI, and Segoe UI Semibold for the intent line. Geometry is identical in both fonts and under reduced motion. At 360×640, both hero actions are fully inside the viewport and not covered by any fixed control in either font state. Horizontal overflow is 0 everywhere (`hero-*.json`, `hero-*.png`).
- **Rest of `/` vs FEAT-006.** Every element in the rest of the hero, the division panel, the "Why" section and S-1 to S-6 was compared one by one: geometry relative to its section and 17 computed properties. There are 0 differences at all five widths, with Inter and with fonts blocked (`lower-diff-*.json`). Apart from the FEAT-007 H1 block and the V1 rules (inactive while the video is off), `Homepage.css` differs from the reference `preview.css` only in comments and the font URL.
- **S-6 (DN-3).** No `video`, `picture`, `img`, `.closing-media` or toggle at any width. Band heights are 391.6 / 391.6 / 350.6 / 350.8 / 378.4 px, and the button is 328 / 358 / 258.6 / 258.6 / 258.6 × 52. Sampled contrast (text hidden, every pixel checked): label ≥ 9.51, `h2` ≥ 13.99, body ≥ 8.87, button text 15.01. Hover is `rgb(232,243,240)`. Pressed (real held mouse button) is `rgb(220,239,233)` with `translateY(1px)`. Both match the reference.
- **Hero contrast** (5 frames, 7 s apart, moving background): hardware ≥ 7.25, software ≥ 5.82, display ≥ 11.13 (`contrast.json`).
- **Focus.** Hero actions and division card: 3 px `#224c88` ring, offset 4/3 px, `:focus-visible` from Tab. These are identical to the reference (`focus-*.png`, `modes.json`).
- **Forced colours.** Both intent sentences use `CanvasText`, and there is no overflow (`forced-*.png`).
- **Reduced motion.** 0 running animations (3 living-background drifts with motion allowed).
- **Header and footer.** The P-17 sub-line "Delivered across India" is 1 line, and the link is 53.6 px tall at 360 to 1024. P-16 is 2 lines at 1440 (3 before), and the item is 90.6 px tall. The menu title is now a `p`: Outfit 20/28, weight 600, tracking -0.4 px, `rgb(16,42,67)`, text 96.4 px wide, the same as the old `h2`. `aria-labelledby="menu-title"` is kept. Footer P-18 is 1 line at all widths, 209.5 px wide. At 1024 the footer is 20 px shorter because the old label wrapped there; this is expected (design.md 6.2).
- **/privacy (DN-5).** P-20 is the last child of `#website-privacy`, after the checkbox `label`. It has the same type and colour as its sibling paragraphs (14 px below `sm`, 16 px from `sm` up, `rgb(72,97,116)`), with a 12 px gap.
- **/software and /hardware.** Compared with T-08: header, `main` and footer are identical at all five widths, except the P-18 footer label (`pages-diff.log`). These routes do not request Inter Variable.
- **Client-side navigation `/software` → `/`.** No unstyled frames: the homepage styles apply from the first frame (at most 62 ms after the click), cold and warm. With an emulated slow network (400 ms latency, ~1.6 Mbps), the fallback font shows for about 1.1 s before Inter swaps in (`font-display: swap`). This causes 0 px layout change: the `h1` height, action bottom and width stay constant (`spa-throttled.json`, `spa-slow-*.png`).

**Defects: none.**

**Observations (no action requested in FEAT-007):**
- **O-1.** The menu-title `p` font stack is `Outfit, system-ui, sans-serif`; the old `h2` had `-apple-system` as well. It renders the same while Outfit loads.
- **O-2.** On a slow network, the font swap at first client-side visit is visible, but it causes no layout shift.
- **O-3.** These forced-colours issues predate FEAT-007 and come from unchanged FEAT-003 and FEAT-006 CSS: the division-card arrow icons keep their accent colours on black, and the S-6 button shows no button boundary. They are for the designer's backlog.

**Not verified:** real devices, Firefox and Safari, 200% zoom, and screen-reader speech.

## Stage 6 — Verification (built output)

- [ ] **T-13 · QA Reviewer.** Run all TCs and the regression map on the built default build; log DEF-XX routed by source; retest fixes; release recommendation.
  - **2026-12-04 continuation.** The fresh build prerendered 17 routes and all 14 automated suites passed, with the onboarding suite using its static fallback. The 42 emitted files matched the prior Stage 6 manifest. Local acceptance and regression results are filed in the [Stage 6 report](../qa/feat-007-stage6/release-readiness.md).
  - **Recommendation: iterate before release.** T-13 remains open for defect resolution and retest, incomplete browser cases, and Git and clean-checkout verification. The report names the owner decisions and separates measured failures from test-harness limits.
  - **TC-15 failed.** Promoted mobile median LCP was 1,324 ms versus 956 ms before promotion, exceeding the allowed increase by 268 ms. Each promoted run met the CLS limit. [Ten alternating samples](../qa/feat-007-stage6/tc15-results.json)
  - **Owner-approved retest.** TC-19 passed after adding “in Tripura” to both affected audience sentences. TC-15 remains open after a homepage-only logo optimization (1,260 ms vs 988 ms paired baseline) and a reverted font and module priority trial (1,392 ms vs 1,064 ms). [Remediation evidence](../qa/feat-007-stage6/release-readiness.md#owner-approved-remediation-and-retest)

## Gate C and release

- [ ] **T-14 · Owner (Gate C).** Release, iterate or experiment decision.
- [ ] **T-15 · Owner.** Separate, explicit production deployment authorization (not part of this pipeline).
- [ ] **T-16 · All roles.** Post-flight `team-learning`: record evidence-based lessons only.
  - QA recorded the missing-output CDP failure and the verified recovery in [QA lesson 008](../../agent-memory/qa-lessons.md#lesson-008-fail-browser-checks-that-exit-without-samples).

## Plan-change log

- 2026-12-04 · Architect · Initial plan (T-04). Added the `previewCleanUrls()` local 404 and clean-URL plugin (QA-Q3), the `twitter:title`/`twitter:description` client updates (AC-20 gap), and the `/arthos/` static head edit pending OD-1.
- 2026-12-04 · Architect · Added the designer's T-05 notes to `plan.md` as DN-1 to DN-6, and aligned the technical design (PR-2.6, PR-2.8, PR-8 T-6, PR-9, R-1):
  - H1: two sentence spans in the intent line (#224c88 and #00655c, weight 620). The `h1` rules stay on `h1`.
  - Mobile menu title: a `p` with `tracking-[-0.02em]`.
  - S-6: no media DOM when the video is off.
  - Privacy: P-20 is the last child of `#website-privacy`, after the analytics checkbox.
  - R-1 is resolved by the designer's 360 × 640 measurements.
- 2026-12-04 · Developer · Deviations during T-09 to T-11:
  - Step 8's `PageMetadata.jsx` edit was made before the step-6 build check, because `PageMetadata.jsx` imported the deleted `src/config/homepagePreview.js` and the build could not pass without it.
  - `previewCleanUrls()` also returns the 404 page for a missing `*.html` path (for example `/homepage-preview.html`), which Vite otherwise answers with the SPA fallback (200, homepage). This matches Vercel, where the file does not exist. Existing `.html` files are still served by Vite.
  - The site JSON-LD checks read only the `<head>` block. `/ai-chatbot` has its own page JSON-LD inside `<main>`, which is out of scope for B-3.
  - The O-3 guard in the suite forbids naming the fact exports outside the data modules, so the `navigationContent.js` comment describes them in words.
  - The successor suite checks the closing-video register definitions on `CLOSING_VIDEO_REGISTER_ENTRIES`, and the S-6 and `/privacy` output for the switch state.
- 2026-12-04 · Developer · Items for QA and the owner:
  - **TC-24 step 3** expects "Northeast" nowhere in the built JS. The header string is gone, but the bundle still holds body copy on `/ai-chatbot` and the three service pages (for example "Web Engineering • Agartala, Tripura & Northeast India"). That body copy is deferred under Q12 and protected by NFR-03, so it was not changed.
  - **TC-11 step 5** searches `dist/assets` for "closing-band". No file and no request exist, but the JS bundle still contains the media file names (`CLOSING_MEDIA`) and the `closing-band-video` storage key, because the definitions stay in source (OD-2).
  - **AC-09 git part:** only the font and media are staged (OD-4). The new source files (`Homepage.jsx`, `Homepage.css`, `HomeFloatingControls.jsx`, the data modules and `test/verify_homepage.cjs`) are untracked until the owner authorizes `git add` or a commit.
