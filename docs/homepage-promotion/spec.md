# FEAT-007 — Homepage promotion and site-wide SEO fixes

- **Status:** **Draft for owner review (Gate A).** Nothing in this spec is approved. Do not start architecture, design, test cases or build until the owner approves it in chat and task T-02 is checked.
- **Role:** Product Planner (stage 1). **Date:** 2026-12-04.
- **Skills used:** `role-product-planner`, `po-discovery`, `deliver-prd`, `deliver-user-stories`, `po-decision-management`, `seo-content-and-audit` (Write mode, section 8).
- **Inputs:** owner brief (chat, 2026-12-04); [SEO audit 2026-12-04](../audits/seo-audit-2026-12-04.md); [FEAT-003 spec](../homepage-redesign/spec.md) and [task](../homepage-redesign/task.md); [FEAT-005 spec](../living-site/spec.md); [FEAT-006 spec](../homepage-lower/spec.md) and [task](../homepage-lower/task.md) (Gate C and V1 release sections); [decisions](../decisions.md) ADR-005 to ADR-007 + addendum V1; `design.md`; CLAUDE.md content and claims constraints.
- **Checklist:** [task.md](task.md) (single checklist for this feature).

---

## 1. Owner brief and decision record

The owner wants to "uplift the main page". After reading the SEO audit, the owner said: "start on point 1 and then point 2".

- **Part A (point 1):** Promote the redesigned homepage now on the build-gated `/homepage-preview` (FEAT-003 A1 hero and "Why businesses choose", FEAT-005 living background and assistant nudge, FEAT-006 lower sections S-1 to S-6 including Amendment V1 closing video) to the real `/` route, and fix its SEO on the way (SEO-08).
- **Part B (point 2):** Fix the remaining audit findings SEO-01 to SEO-07 that still apply after Part A, in shared metadata, the static head and JSON-LD, the header, and other routes' metadata.

**Decision recorded by this spec (to be confirmed at Gate A):**

| ID | Decision | Date | Basis | What it does not cover |
| --- | --- | --- | --- | --- |
| D-1 | FEAT-003 T-09 ("retain, promote or experiment") is answered **promote**. | 2026-12-04 | Owner: "start on point 1" | **Production deployment.** Deployment needs a separate, explicit owner authorization after Gate C (T-15). This pipeline deploys nothing. |
| D-2 | FEAT-005 Gate C ("preview-only for now; public rollout decided later", 2026-11-26) is superseded for `/` by D-1. | 2026-12-04 | Same | The site-wide nudge (FEAT-005 FR-17) stays deferred. |

Open gates from earlier features are **not** approved by this spec. Section 12 lists them as gate preconditions.

---

## 2. Goal and success

- **Visitor goal:** A first-time visitor, including one arriving from search, sees within the first screen that SAURIK IT installs IT infrastructure in Tripura and builds software and AI for businesses across India, and can choose either path.
- **Business goal:** Replace the current `/` (product-led, with unverified claims and geographic overreach) with the reviewed, company-first homepage, and make site-wide search metadata truthful to the division geography (FEAT-006 Q9: infrastructure Tripura only; software India-wide and worldwide, remote).
- **Success at Gate C (local built site):**
  1. The built `/` is the promoted design, crawlable without JavaScript, with a title, description and H1 that name both divisions and the true geography.
  2. No route's metadata, the static head, JSON-LD or header states Northeast India / Assam coverage, "CCTV networks", or ties software to Tripura only.
  3. Every other route's `<main>` is byte-identical to its pre-change baseline (except `/privacy` if Q7 is accepted).
  4. Performance, accessibility and truthfulness budgets in section 6 pass.
- **After any deployment (directional only, no target):** compare consenting sessions' `page_view` on `/`, `cta_clicked`, `chat_opened` and `first_question_sent` over equal periods before and after. Opt-in metrics have no banner, so samples are small. No ranking or traffic claim is made or measured by this feature.

---

## 3. Audience and journeys

**Audiences:** home owners and businesses in Tripura needing CCTV, intercom, computers, servers or AMC; businesses across India (and worldwide) needing custom software, data analytics or AI automation; search engines and social previews.

**Expected paths**

1. *Search visitor, infrastructure (Tripura):* sees a result titled "IT Infrastructure in Tripura, Software & AI Across India | SAURIK IT" → lands on `/` → H1 confirms Tripura infrastructure → "IT Infrastructure & Support" or the S-2 CCTV "For my home" link → `/hardware` or `/contact?topic=cctv_residential`.
2. *Search visitor, software (India):* same result → "Software & AI" → `/software`, or S-2 "Discuss a software project" → `/contact?topic=custom_apps`.
3. *Visitor sharing the page:* og/twitter cards show the new title and description and the existing `og-image.png`.
4. *Returning visitor with stored preferences:* a paused living background or paused closing video stays paused (ADR-006 Decision 2).

**Failure and recovery paths:** see section 10.

---

## 4. Taxonomy of truth

### 4.1 Verified in the repository (2026-12-04)

- **F-1.** `/` renders `src/pages/Home.jsx` with `preview=false`; `/homepage-preview` renders `<Home preview />`, which shows only `HomepagePreview` (which includes `HomepageLower`). Routes are defined in `src/App.jsx:90-91` and `src/entry-server.jsx:66-67`.
- **F-2.** The preview is gated by `HOMEPAGE_PREVIEW=true` (`scripts/homepage-preview-config.js`), which throws on Vercel production builds. Preview metadata (`noindex,follow`, canonical `/`) is in `src/config/homepagePreview.js`.
- **F-3.** `scripts/prerender.js` copies `src/components/HomepagePreview.css` (as `preview.css`), `InterVariable-latin.woff2` and `Inter-OFL.txt` from `docs/homepage-redesign/`, and the four closing-band media files from `docs/homepage-lower/assests/web/`, into `dist/homepage-preview/` only when the flag is on. With the flag on it also writes `.html` clean-URL aliases for `/homepage-preview`, `/hardware` and `/software`.
- **F-4.** The four web media files in `docs/homepage-lower/assests/web/` are untracked in git (FEAT-006 T-V1-11: "V4 not done").
- **F-5.** The closing video register entries VID-01/VID-02 carry `termsConfirmed: false`. Removing both entries withdraws the media (FEAT-006 LH-V1-14).
- **F-6.** `public/site-metrics.js` returns early on `/homepage-preview`; otherwise it is opt-in and disabled under GPC/DNT. `api/metrics.js` has a fixed event allow-list.
- **F-7.** The DEF-08 compact floating controls, assistant nudge and footer end-space are scoped to the preview path (`src/components/PreviewFloatingControls.jsx`, `Footer.jsx`, `WhatsAppCTA.jsx`, `ChatWidget.jsx`) and tree-shaken from the default build.
- **F-8.** `PAGE_METADATA` (`src/components/PageMetadata.jsx`) and `index.html` contain: `/` "…CCTV networks… across Tripura and Northeast India"; `/hardware` "…across Tripura and Northeast India"; `/services/website-development` title "…in Tripura" and description "…Tripura & Northeast India"; `/services/custom-software` title "…in Tripura" and description "…Tripura and Northeast India"; `/ai-chatbot` title "…in Tripura" and "24/7" in the description; `/arthos` and `/arthos/` "Offline & Cloud Invoicing" / "Cloud editions" (Arthos Cloud is planned per CLAUDE.md and the Arthos page, "Arthos Cloud · planned").
- **F-9.** `index.html` JSON-LD has `Organization` + `WebSite` only, `contactPoint.areaServed: "IN"` and `availableLanguage: ["English","Hindi","Bengali"]`. No published language list exists in `src/data/`. The JSON-LD is static, so it ships on every route.
- **F-10.** `Header.jsx:227` (desktop services menu) says "Custom websites, portals & local SEO for Tripura & Northeast India."; `Header.jsx:383` (mobile menu) says "Tripura & Northeast India". `Header.jsx:314` renders an `h2` "Navigation" in the mobile menu. `Footer.jsx:98` says "Website Development & Design (Tripura)".
- **F-11.** Verified facts available in `src/data/companyData.js`: `COMPANY_INFO` (legal name, `contact@saurikit.in`, `+91 98620 87157`), `ON_SITE_SUPPORT.regions: ['Tripura']`, `COMPANY_LOCATION` (Agartala, Tripura; FEAT-006 Q9a), `SOFTWARE_DELIVERY` (remote; India and worldwide; FEAT-006 Q9), `SUPPORT_COMMITMENT` (48 working hours, resolution, all customers; FEAT-003 A1 Gate A).
- **F-12.** `public/sitemap.xml` lists 18 URLs including `/`; it excludes the preview. The default build prerenders 17 routes.
- **F-13.** Saurik Track anti-spoofing/tamper claims and the published languages are not in `src/data/` or any gate decision. A Track 30-day trial appears in the assistant grounding `src/data/chatContext.js` (lines 148-149, 302) but in no gate decision. These remain owner questions (Q10, Q9).
- **F-14.** The FEAT-003 task file still shows A1 T-16, T-25 (DEF-09 recheck), T-26 (QA stage 6) and T-27 (A1 Gate C) unchecked, although screenshots exist in `docs/qa/feat-003-a1-stage6/`. FEAT-006 T-10 and V1 T-V1-20 (Gate C) are unchecked. TC-V1-08 is "Passed (pending owner confirmation)".

### 4.2 Assumptions (reversible; architect may revise at Gate B)

- **A-1.** The promoted `/` keeps the preview's shell behaviour (compact floating controls, nudge, footer end-space) on `/` only; every other route keeps today's controls.
- **A-2.** `/homepage-preview` was never served in production (F-2), so retiring it needs no redirect.
- **A-3.** Search intent terms are assumed intent; no keyword volume data was supplied.
- **A-4.** The baseline for performance is the current default-build `/` (`Home.jsx`) measured just before any `src/` edit.

### 4.3 Decisions made in this spec (planner; owner confirms at Gate A)

- **PD-1.** Retired `Home.jsx` copy is **not fixed**: Part A removes it from the build, which closes SEO-03, SEO-06 and the `Home.jsx` parts of SEO-01, SEO-04 and SEO-07. If the owner chooses "retain" or rejects Part A, those findings reopen.
- **PD-2.** The homepage does not compete with `/hardware` or `/services/cctv-installation` for "CCTV installation Agartala"; it targets the combined two-division intent (SEO skill 3.2).
- **PD-3.** Shipping copy uses only rows marked **Approved** after Gate A.

---

## 5. Scope

### 5.1 Part A — promote the homepage (in scope)

- `/` renders the FEAT-003 A1 + FEAT-005 + FEAT-006 homepage (hero, cards, strip, "Why businesses choose SAURIK IT", S-1 to S-6), with the SEO-08 H1 treatment chosen at Q1.
- `/` metadata: title, description, og/twitter, canonical self, `index,follow` (section 8).
- Retire the current homepage implementation, the `HOMEPAGE_PREVIEW` flag, the `/homepage-preview` route and the `.html` aliases (Q5, Q6 defaults).
- Production-safe asset delivery for the stylesheet, Inter Variable subset and (only if Q3 ships the video) the closing media, from git-tracked files.
- Closing video: shipped **withdrawn** by default (Q3).
- Normal consent-based metrics on `/`.
- Privacy page functional-storage note (Q7 default).

### 5.2 Part B — remaining SEO findings (in scope)

| Audit ID | Still applies after Part A? | Treatment in FEAT-007 |
| --- | --- | --- |
| SEO-01 | Yes for `PageMetadata.jsx` `/`, `index.html`; `Home.jsx` lines retire (PD-1) | B-1, B-2 |
| SEO-02 | Yes (`PageMetadata.jsx`, `index.html` "CCTV networks") | B-1, B-2 |
| SEO-03 | No, `Home.jsx` retires (PD-1). Track claims stay off `/` (FEAT-003 A1 Q13) | Closed by Part A; Q10 for any later use |
| SEO-04 | Yes for the `/` title; `Home.jsx` H1 retires | B-1 |
| SEO-05 | Yes (`index.html` JSON-LD) | B-3 |
| SEO-06 | No, the promoted page reads copy from `src/data/` | Closed by Part A |
| SEO-07 | `Home.jsx` headings retire; the `Header.jsx` "Navigation" `h2` remains | B-5 |
| SEO-08 | Yes (promoted H1) | Part A, Q1 |
| Other routes (audit note) | `/hardware`, `/services/website-development`, `/services/custom-software`, `/ai-chatbot` title, `Header.jsx:227,383` | B-4, B-5 |
| Planner additions (Q11) | `Footer.jsx:98` "(Tripura)"; `/arthos` "Cloud editions"; `/ai-chatbot` "24/7" | B-6, B-7, B-8 (default: include) |

### 5.3 Out of scope / deferred

- **Production deployment** of anything (needs separate authorization, T-15).
- Page **body** copy on other routes that still says Northeast (`AiChatbot.jsx`, `services/CctvInstallation.jsx`, `services/CustomSoftware.jsx`, `services/WebsiteDevelopment.jsx`) and the assistant grounding `chatContext.js` ("on-site support in Tripura and nearby Northeast areas") — recommended follow-up feature (Q12). Kept out to preserve `<main>` isolation.
- `/track` metadata "Free 30-day trial" (Q10), Track body claims.
- Site-wide nudge (FEAT-005 FR-17), site-wide design system (FEAT-004), new metrics events (Q8).
- `public/sitemap.xml` and `public/robots.txt` content (unchanged).
- Real installation photos (FEAT-006 type C), A/B experiments, Search Console setup.
- Copy changes inside the promoted sections other than the H1 treatment (all other strings stay as approved in FEAT-003 A1 and FEAT-006).

---

## 6. Requirements

### 6.1 Functional — Part A

| ID | Priority | Requirement |
| --- | --- | --- |
| FR-01 | Must | `/` renders the promoted homepage: the FEAT-003 A1 hero (H1 per Q1, C-02 intro, two actions, two division cards, strip), "Why businesses choose SAURIK IT", and FEAT-006 S-1 to S-6 in their approved order, ids and copy, including the FEAT-005 living background and assistant nudge. All copy comes from `src/data/`. |
| FR-02 | Must | SEO-08: the H1 names the services and the geography per Q1. Default (Option A): one `h1` containing the intent line P-03 first and the approved display line "Infrastructure that runs. Software that thinks." second, styled as today's display line. Exactly one `h1` on the page. |
| FR-03 | Must | `/` metadata uses P-01 and P-02 for `<title>` (with brand suffix), meta description, `og:title`, `og:description`, `twitter:title`, `twitter:description`; canonical and `og:url`/`twitter:url` `https://www.saurikit.in/`; robots `index,follow`; `og:image` unchanged. Identical before and after hydration. |
| FR-04 | Must | The retired homepage is removed from the build. Default (Q5): the original `Home.jsx` implementation is moved to `archive/` with a short README (archive convention), is not imported by `src/`, and is not built. |
| FR-05 | Must | Default (Q6): remove the `HOMEPAGE_PREVIEW` flag, `/homepage-preview` route, preview metadata, preview prerender branch and the `.html` clean-URL aliases. `/homepage-preview` then renders the custom 404 (`noindex`). The preview-path exclusion in `public/site-metrics.js` is removed with the route. |
| FR-06 | Must | Every asset the built `/` needs (stylesheet, font subset and licence, and the closing media only if shipped) is git-tracked and served from a production path. The built `/` references no URL under `/homepage-preview/`, and the default build no longer copies files out of `docs/`. The architect picks the location and records it (ADR, see FR-14). |
| FR-07 | Must | Closing video (Q3 default): ship with VID-01 and VID-02 removed from the image register, so S-6 renders the plain gradient band with no video, poster or pause control, and no closing-band file is emitted to `dist/`. If the owner instead clears every Q3 precondition, the video ships under ADR-007 addendum V1 rules on `/` and all V1 acceptance criteria are re-run on `/`. |
| FR-08 | Must | `/` keeps the normal consent-based metrics: when the visitor has opted in (and no GPC/DNT), `page_view` and existing events are sent as on any route; otherwise nothing is sent. The `api/metrics.js` allow-list is unchanged (Q8). |
| FR-09 | Must | Shell behaviour scoped to the homepage (compact floating controls, nudge, footer end-space) applies on `/` only. Every other route keeps today's floating controls, footer and header behaviour, apart from the Part B strings. |
| FR-10 | Should | Default (Q7): `/privacy` gains one paragraph (P-20) describing the functional browser storage keys used on the homepage (`living-background`, `assistant-nudge`, and `closing-band-video` only if the video ships). |
| FR-11 | Must | The default build still prerenders 17 routes; `public/sitemap.xml` and `public/robots.txt` are unchanged. |
| FR-12 | Must | Automated checks move from preview to `/`: `test/verify_homepage_preview.cjs` (or its successor) asserts the promoted `/` copy-from-data rules, register rules and the absence of preview artefacts; `test/verify_seo_prerender.cjs` asserts the new `/` and Part B metadata and the JSON-LD rules. `npm.cmd test` and `npm.cmd run build` pass. |
| FR-13 | Should | Docs that describe the preview flag (CLAUDE.md "Homepage design preview build" command and route notes, `architecture.md`, `testing.md`) are updated by the developer **only with owner approval** of those edits; AGENTS.md is not edited. |
| FR-14 | Must | The architect records an ADR that supersedes ADR-005 for `/`, amends ADR-006 (public rollout of ambient motion and storage on `/`) and ADR-007 addendum V1 Decision 3 (media location if the video ships). |

### 6.2 Functional — Part B

| ID | Priority | Requirement |
| --- | --- | --- |
| B-1 | Must | `PAGE_METADATA['/']` = P-01 / P-02 (SEO-01, -02, -04). |
| B-2 | Must | `index.html` static `<title>`, description, og:* and twitter:* defaults equal the `/` values (P-01, P-02), so the shell matches `/` before any script runs. |
| B-3 | Must | JSON-LD (SEO-05), using only verified fields from `src/data/companyData.js` (values must equal the data file, test-asserted): **Organization** (`@id` `#organization`): name = `COMPANY_INFO.legalName`, url, logo, email, telephone `+919862087157`, one `contactPoint` (customer service, telephone, email, `areaServed: "IN"`). **LocalBusiness** (`@id` `#localbusiness`, linked to the Organization by `@id`): name, url, telephone, email, `address` with only `addressLocality: Agartala`, `addressRegion: Tripura`, `addressCountry: IN` (`COMPANY_LOCATION`), `areaServed` Tripura (`ON_SITE_SUPPORT`). **WebSite** unchanged. Remove `availableLanguage` unless Q9 confirms languages. Never include `aggregateRating`, `review`, `award`, `openingHours*`, `priceRange`, `geo`, `streetAddress`, `postalCode`, `sameAs`, or any "Northeast"/"Assam" value. |
| B-4 | Must | Other routes' metadata per the copy table: `/hardware` description (P-10), `/services/website-development` title and description (P-11, P-12), `/services/custom-software` title and description (P-13, P-14), `/ai-chatbot` title (P-15). Titles unchanged elsewhere. |
| B-5 | Must | `Header.jsx`: desktop Website Development line = P-16, mobile line = P-17 (SEO note in section 8). SEO-07: the mobile menu's "Navigation" label is no longer a heading element; the menu dialog keeps the accessible name "Navigation". Header strings come from `src/data/` (Should). |
| B-6 | Should (Q11) | `Footer.jsx` Website Development link label = P-18. |
| B-7 | Should (Q11) | `/arthos` and `/arthos/` title and description = P-19a/P-19b (removes "Cloud editions" and "100% offline"). |
| B-8 | Should (Q11) | `/ai-chatbot` description = P-15b (removes "24/7"). |

### 6.3 Non-functional

| ID | Requirement |
| --- | --- |
| NFR-01 Performance | Measured as FEAT-003 TC-04 / FEAT-005 AC-08: Chrome, 390 px, DPR 2, 150 ms latency, 180 KB/s down, cache disabled, 5 runs each on the pre-change `/` (A-4) and the post-change `/`. LCP element is hero text (the `h1` or intro paragraph) in every post-change run. Post-change median LCP ≤ pre-change median + 100 ms. CLS ≤ 0.01 in every post-change run. No new third-party origin. No video bytes before S-6 nears the viewport (if shipped). QA also reports total bytes transferred before scrolling, pre vs post (report only). |
| NFR-02 Accessibility | WCAG 2.2 AA at 360, 390, 768, 1024 and 1440 px: one `h1`, no skipped heading levels, visible focus, targets ≥ 44 px, contrast 4.5:1 (3:1 large text and meaningful non-text), no horizontal overflow, reduced motion respected, floating controls never cover hero actions or the S-6 action. At 360 × 640 both hero actions are fully in the initial viewport, with Inter loaded and with the web font blocked. |
| NFR-03 Isolation | `<main>` on every default route other than `/` (and `/privacy` if Q7) is byte-identical (SHA-256) to the pre-change baseline. Outside `<main>`, other routes differ only by: the approved metadata (B-4, B-7, B-8), the JSON-LD (B-3), the header strings and heading change (B-5), the footer label (B-6), and hashed bundle file names. |
| NFR-04 Truthfulness | No fabricated metrics, testimonials, logos, certifications, partnerships, response times other than the approved 48-working-hour commitment, or outcomes. Infrastructure coverage is Tripura only; software is never tied to Tripura only; no "networking"/"networks" as an offering; no server hosting/rental/cloud; Arthos Cloud only as planned. |
| NFR-05 Crawlability | All `/` copy and links are in `dist/index.html` without JavaScript. |
| NFR-06 Privacy | Storage keys hold no identifier or personal data and are never sent (ADR-006). Metrics behaviour under no consent/GPC/DNT is unchanged. |
| NFR-07 Reversibility | Rolling back is a code revert; no data migration. Withdrawing the video or any claim is a data-only change. |
| NFR-08 Dependencies | No new npm dependency. |

---

## 7. Acceptance criteria

Test every criterion on the locally served **default production build** (`npm.cmd run build`, then `npm.cmd run preview`) unless stated. "Built HTML" means the file in `dist/`. Criteria marked with a question number apply with that question's Gate A answer; the default answer is assumed in the text.

### Part A — promoted homepage

| ID | Given | When | Then |
| --- | --- | --- | --- |
| AC-01 | The default build exists | `dist/index.html` `<main>` is read | It contains the C-02 intro, both hero actions, both division cards, the strip, the `h2` "Why businesses choose SAURIK IT", and the section headings with ids `who-we-work-with-heading`, `service-paths-heading`, `how-we-work-heading`, `example-heading`, `about-saurik-it-heading`, `start-enquiry-heading` in that order. It contains none of: "Software, Field-Team Tools and IT Services in Tripura", "Explore Saurik Track", "Direct founder engineering", "Spoofing", "Tamper", "Engineered for", "Tripura &amp; Northeast deployment". |
| AC-02 | `/` is loaded (Q1 = A) | The headings are inspected | There is exactly one `h1`. Its text starts with "IT infrastructure in Tripura. Software and AI across India." and ends with "Infrastructure that runs. Software that thinks." The display line keeps its current rendered size at each spec width (designer's Gate B values). |
| AC-03 | JavaScript is disabled | `/` loads at 360 and 1440 px | All copy in AC-01 is visible, and the two hero actions, two cards, every S-2 link and the S-6 "Discuss your requirement" link navigate to their destinations, keeping `?topic=` values (e.g. `/contact?topic=cctv_residential`). |
| AC-04 | QA's regression map in `task.md` lists every acceptance criterion of FEAT-003 (AC-01, AC-04, AC-06, AC-08, AC-09 to AC-21), FEAT-005 (AC-01 to AC-28) and FEAT-006 (AC-01 to AC-29, and AC-V1-01 to AC-V1-22 only if the video ships), each marked "carried over", "superseded by FEAT-007 AC-XX" or "not applicable", with a reason | Each carried-over criterion is re-run on `/` instead of `/homepage-preview` | Every carried-over criterion passes. Only preview-mechanics criteria (preview metadata, noindex, metrics exclusion, flag isolation, `<main>` hash baselines, preview file locations) and FEAT-003 AC-09's exact H1 text may be marked superseded or not applicable. |
| AC-05 | The default build exists and `/` is also opened in a browser | The built `<head>` and the hydrated `document.head` are read | Both have `<title>` = "IT Infrastructure in Tripura, Software & AI Across India \| SAURIK IT"; meta description, `og:description` and `twitter:description` = P-02; `og:title` and `twitter:title` = the title; canonical, `og:url` and `twitter:url` = `https://www.saurikit.in/`; robots `index,follow`; `og:image` = `https://www.saurikit.in/og-image.png`. Neither contains "Homepage Design Preview" or `noindex`. |
| AC-06 | The default build exists | The JSON-LD in `dist/index.html` is parsed | It parses as JSON. It has an `Organization` with name "SAURIK IT Private Limited", email `contact@saurikit.in`, telephone `+919862087157`, and a `contactPoint` with `areaServed` "IN"; a `LocalBusiness` with `address.addressLocality` "Agartala", `addressRegion` "Tripura", `addressCountry` "IN", and `areaServed` naming Tripura only; and the existing `WebSite` node. It contains none of the keys `aggregateRating`, `review`, `award`, `openingHours`, `openingHoursSpecification`, `priceRange`, `geo`, `streetAddress`, `postalCode`, `sameAs`, `availableLanguage` (unless Q9 confirms languages), and no value containing "Northeast" or "Assam". The phone and email equal `src/data/companyData.js` (automated check). |
| AC-07 | `/` is loaded in a fresh profile | (a) no opt-in; (b) opted in via the Privacy page; (c) opted in with GPC or DNT set | (a) and (c): no request to `/api/metrics`. (b): a `page_view` for `/` is sent, as on other routes. `public/site-metrics.js` contains no `homepage-preview` reference (Q6 = retire). `api/metrics.js` allow-list is unchanged. |
| AC-08 | Q6 = retire. The default build exists, and the source tree is searched | `dist/` is listed, `/homepage-preview` is requested, and `src/`, `scripts/`, `public/`, `index.html`, `vite.config.js` are grepped | There is no `dist/homepage-preview/`, no `dist/homepage-preview.html`, `dist/hardware.html` or `dist/software.html`. `/homepage-preview` shows the custom 404 page with robots `noindex,follow`. The grep finds no `HOMEPAGE_PREVIEW` or `homepage-preview` reference. Exactly 17 routes are prerendered. |
| AC-09 | The default build is served | `/` is loaded and the network log and built HTML are read | No requested URL or HTML reference contains `/homepage-preview/`. Every request from `/` returns 200 (no 404). `git ls-files` lists every source file the build copies or bundles for `/` (stylesheet, font, licence, and media if shipped); `git status --porcelain` shows none of them as untracked. |
| AC-10 | Q5 = archive | The repository is inspected | The previous homepage implementation exists under `archive/` with a README stating its origin and retirement date; no file in `src/` imports it; the build output contains none of its unique strings (AC-01 list). |
| AC-11 | Q3 = withdraw (default) | `/` is loaded at 1440 × 900 and scrolled to S-6, and `dist/` is listed | No request for any `closing-band*` file; no `<video>` element; no "Pause background video" control; S-6 shows its heading, body and action on the gradient band. `dist/` contains no `closing-band*` file. The image register contains no VID-01 or VID-02 entry. |
| AC-12 | Q7 = add note | `/privacy` is loaded, and the homepage is used with the background and (if shipped) video paused | `/privacy` shows paragraph P-20 verbatim. `localStorage` holds only keys named in P-20, each with values allowed by ADR-006 Decision 2 (no identifier or free text). |
| AC-13 | Pre-change baselines recorded before any `src/` edit (T-08), and the post-change default build | `<main>` on every default route except `/` (and `/privacy` if Q7) is hashed, and each route's full prerendered HTML is diffed against its baseline | Every `<main>` SHA-256 matches its baseline. Each full-HTML diff contains only the changes allowed by NFR-03; the QA report lists each diff hunk by category. |
| AC-14 | Pre- and post-change default builds | Each `/` is measured 5 times under NFR-01 conditions | In every post-change run the LCP element is the `h1` or the hero intro paragraph. Post-change median LCP ≤ pre-change median + 100 ms. CLS ≤ 0.01 in every post-change run. No request to a new third-party origin. Bytes transferred before scrolling are reported for both builds. |
| AC-15 | `/` at 360, 390, 768, 1024 and 1440 px, with Inter loaded and with `*InterVariable*` blocked | A tester tabs through the page and scrolls to the end | Exactly one `h1` and no skipped heading levels; every interactive element inside `<main>` and every floating control shows visible focus and is ≥ 44 px tall; `scrollWidth − innerWidth` = 0; text contrast ≥ 4.5:1 (3:1 large); floating controls never cover the hero actions or the S-6 action at rest; at 360 × 640 both hero actions are fully inside the initial viewport in both font states. |
| AC-16 | The default build exists | `public/sitemap.xml`, `public/robots.txt` and `dist/sitemap.xml` are compared with the pre-change files | All are byte-identical to the pre-change versions; the sitemap has 18 `<loc>` entries including `https://www.saurikit.in/`. |
| AC-17 | The default build exists | The `<head>` and `<main>` of `dist/index.html` are searched case-insensitively | They contain none of: "Northeast", "Assam", "24/7", "guarantee", "best", "leading", "#1", "trusted by", "hosting", "rental", "networking", "networks", "Spoofing", "Tamper". Every "on-site" occurrence is in the same sentence as "Tripura". "48 working hours" appears exactly once. No emoji. |
| AC-18 | The changed source tree | `npm.cmd test` and `npm.cmd run build` run | Both exit 0; all scripted suites and the `node --test` tests pass; 17 routes are prerendered; the SEO checks assert AC-05, AC-06 and AC-20 values. |
| AC-19 | `/` is loaded with JavaScript on, motion allowed | The page is used for 30 s and a stored "paused" background preference is set and the page reloaded | The living background and nudge behave as in FEAT-005 (carried over via AC-04), and the paused preference persists after reload with no animation running. |

### Part B — site-wide SEO fixes

| ID | Given | When | Then |
| --- | --- | --- | --- |
| AC-20 | The default build exists | The built `<head>` of `/hardware`, `/services/website-development`, `/services/custom-software`, `/ai-chatbot` (and `/arthos/` if Q11) is read, and each route is also reached by client-side navigation from `/` | `<title>`, meta description, og:title/description and twitter:title/description equal the approved P-10 to P-15b (and P-19a/b) values, with the brand suffix on titles, in both the built HTML and after client-side navigation. |
| AC-21 | The default build exists | The `<head>` of every file under `dist/` and `PAGE_METADATA` are searched case-insensitively | No match for "Northeast", "Assam", "CCTV networks", "Cloud editions" (Q11), or "24/7" (Q11). No title of `/software`, `/services/website-development`, `/services/custom-software` or `/ai-chatbot` ends with "in Tripura". |
| AC-22 | Any route at 1440 px (desktop menu) and at 390 px (mobile menu) | The Services menu is opened | The Website Development description reads P-16 (desktop) and P-17 (mobile); neither contains "Northeast". |
| AC-23 | Any route's prerendered HTML, and the mobile menu opened at 390 px | Heading elements are listed in document order, and the menu dialog's accessible name is read | No heading element inside the site header (including its menus) precedes the page's `h1`; on `/` the first heading in document order is the `h1`. The open menu dialog has the accessible name "Navigation". |
| AC-24 | Q11 = include | The footer is read on any route | The website development link reads P-18 and still links to `/services/website-development`. |
| AC-25 | The default build exists | `dist/index.html` (the `/` file) and the source `index.html` are compared on title, description, og:* and twitter:* | Source `index.html` defaults equal the `/` values in AC-05. |
| AC-26 | Each new or changed description (P-02, P-10, P-12, P-14, P-15b, P-19b) | QA compares each claim in it with the visible body of its route | Every claim (service, geography, delivery mode, product status) is present in that route's body or is a recorded owner fact; QA records the evidence per row. |
| AC-27 | The JSON-LD is global (static head) | The JSON-LD of three other routes (`/software`, `/hardware`, `/contact`) is parsed | It is identical to the `/` JSON-LD and satisfies AC-06. |

---

## 8. SEO copy table (Write mode, skill section 3.4)

All rows are **Draft** until approved at Gate A. Character counts exclude the " | SAURIK IT" suffix unless noted; counts were computed with Node on 2026-12-04.

| Slot | Element | Draft copy | Chars | Primary intent (assumed) | Fact source | Status |
| --- | --- | --- | --- | --- | --- | --- |
| P-01 | `/` title | IT Infrastructure in Tripura, Software & AI Across India | 56 (68 with suffix) | IT infrastructure Tripura + software & AI India | `ON_SITE_SUPPORT.regions`, `SOFTWARE_DELIVERY.markets` | Draft |
| P-02 | `/` meta, og, twitter description | CCTV, intercom and server installation on-site in Tripura, and custom software and AI for businesses across India. Talk to SAURIK IT in Agartala. | 145 | same | `HARDWARE_CONFIRMED_OFFERINGS` (CCTV and intercom), `hardwareData.js` servers (installation and service), `ON_SITE_SUPPORT`, `SOFTWARE_DELIVERY`, `COMPANY_LOCATION`; body C-02, S-1, S-5 | Draft |
| P-03 | `/` H1 intent line (Q1 = A) | IT infrastructure in Tripura. Software and AI across India. | 59 | same | as P-01 | Draft |
| P-04 | `/` H1 display line | Infrastructure that runs. Software that thinks. | 47 | brand line | FEAT-003 A1 C-01 (approved 2026-11-25) | Approved (existing); position changes with Q1 |
| P-05 | `/` og:title, twitter:title | IT Infrastructure in Tripura, Software & AI Across India \| SAURIK IT | 68 | — | P-01 | Draft |
| P-06 | `/` JSON-LD | Per B-3 | — | local business (Tripura) + organisation | `companyData.js` (`COMPANY_INFO`, `COMPANY_LOCATION`, `ON_SITE_SUPPORT`) | Draft |
| P-10 | `/hardware` description | Commercial and residential CCTV surveillance, business computer sales and servicing, and server installation and service in Tripura. | 132 | CCTV installation Tripura | `hardwareData.js` categories; `ON_SITE_SUPPORT` | Draft |
| P-11 | `/services/website-development` title | Website Development & Design for Businesses in India | 52 | business website development (India) | `SOFTWARE_DELIVERY` | Draft |
| P-12 | `/services/website-development` description | Mobile-first business websites, catalogues and portals, designed around your requirement and delivered remotely for businesses across India. | 140 | same | current description; `SOFTWARE_DELIVERY` | Draft |
| P-13 | `/services/custom-software` title | Custom Software Development Company in India | 44 | custom software development company | `SOFTWARE_DELIVERY` | Draft |
| P-14 | `/services/custom-software` description | Custom web applications, operational portals, inventory tracking and workflow automation, built around your workflow and delivered remotely across India. | 153 | same | current description; `DELIVERY_PROCESS` step 01; `SOFTWARE_DELIVERY` | Draft |
| P-15 | `/ai-chatbot` title | AI Chatbot for Business Websites in India | 41 | AI chatbot for business websites | `SOFTWARE_DELIVERY` | Draft |
| P-15b | `/ai-chatbot` description (Q11) | AI assistant trained only on your approved business content. It answers customer questions with source citations, captures leads and hands off to WhatsApp. | 155 | same | current description minus "24/7"; `AiChatbot.jsx` "source citations" | Draft |
| P-16 | Header desktop, Website Development line | Custom websites, portals & local SEO for businesses across India. | 65 | — | `SOFTWARE_DELIVERY` | Draft |
| P-17 | Header mobile, Website Development line | Delivered across India | 22 | — | `SOFTWARE_DELIVERY` | Draft |
| P-18 | Footer link label (Q11) | Website Development & Design | 28 | — | — | Draft |
| P-19a | `/arthos`, `/arthos/` title (Q11) | Arthos Invoice Studio — Local-First GST Invoicing | 49 | offline GST invoicing software | CLAUDE.md Arthos grounding | Draft |
| P-19b | `/arthos`, `/arthos/` description (Q11) | GST-aware invoicing, collections tracking and price history for small businesses, with your data stored locally on your computer. Arthos Cloud is planned. | 154 | same | CLAUDE.md Arthos grounding; `Arthos.jsx` "Arthos Cloud · planned" | Draft |
| P-20 | `/privacy` paragraph (Q7) | On our homepage, your browser may store small settings on your device: whether you paused the moving background and when the assistant invitation was last shown. They contain no personal data, are never sent to us, and you can clear them in your browser settings. | — | — | ADR-006 Decision 2; FEAT-005 keys. If the video ships, add "the background video" to the list. | Draft |

**SEO notes**

- **Not used, and why:** "Northeast", "Assam" (infrastructure is Tripura only, Q9); "CCTV networks", "networking" (not advertised, A1 Q3); "best", "leading", "trusted", "24/7", "fast" (banned or unverifiable); "worldwide" in titles (true for software, but India is the clearer primary intent; "India and worldwide" stays in the S-1 body); "Saurik Track" on `/` (A1 Q13); "free trial" for Track (Q10).
- **Cannibalisation:** `/` targets the combined two-division intent and links to `/hardware` and `/services/cctv-installation` rather than competing for "CCTV installation Agartala". `/software` and `/services/custom-software` both touch custom software; P-13 takes "custom software development company", and `/software`'s title is unchanged.
- **Description vs body:** P-12 says "across India" while the `/services/website-development` body still says "the wider Northeast region" (body fix deferred, Q12). P-12 is truthful under Q9; the mismatch closes with the follow-up.
- **JSON-LD:** `LocalBusiness` without a street address is valid schema but unlikely to earn a local rich result; adding a street address needs owner verification.
- **P-03 length:** the intent line adds height above the fold; the designer confirms at Gate B that both actions stay in the 360 × 640 viewport (AC-15).

---

## 9. Risks

| ID | Risk | Mitigation |
| --- | --- | --- |
| R-1 | The intent line pushes the hero actions below the fold at 360 × 640. | Designer sizes it at Gate B; AC-15; Q1 option B as fallback. |
| R-2 | The promoted page's extra stylesheet and font slow LCP versus today's `/`. | NFR-01 budget measured against a fresh baseline (T-08); the architect may inline or merge CSS. |
| R-3 | Untracked media or files copied from `docs/` break a clean checkout build. | FR-06, AC-09; video withdrawn by default (FR-07). |
| R-4 | Shared shell edits (header, footer, floating controls) leak into other routes. | NFR-03, AC-13 full-HTML diffs. |
| R-5 | Publishing the AI-generated video before account-terms confirmation. | Q3 default: withdraw; register stays truthful (`termsConfirmed: false`). |
| R-6 | Prior features' open gates and unverified items get treated as approved by promotion. | Section 12 preconditions; AC-04 regression map. |
| R-7 | Other pages' bodies keep Northeast overreach after metadata is fixed. | Q12 follow-up; flagged in observations. |
| R-8 | Removing the preview flag loses the side-by-side review tool. | Q6 option B keeps a generic flag if wanted. |

---

## 10. Failure and recovery paths

- **JavaScript fails or is off:** the prerendered `/` is complete and every link works (AC-03).
- **Web font blocked:** system fallback; actions stay above the fold at 360 × 640 (AC-15).
- **Reduced motion, forced colours, Save-Data:** no ambient motion; static band (carried-over FEAT-005/006 criteria, AC-04).
- **Storage blocked:** preferences fall back to in-memory state with no error (ADR-006).
- **Metrics endpoint fails or no consent:** page unaffected; nothing sent without consent (AC-07).
- **Contact path:** all homepage enquiry links go to `/contact` (with topic), which prepares a draft and never claims an enquiry was sent.
- **Claim withdrawn later** (48-hour commitment, AMC, video): change `src/data/` or the register only.
- **Rollback after any later deployment:** revert the FEAT-007 commit; no data migration.
- **Old preview URL visited:** custom 404 with links back to services (AC-08).

---

## 11. Owner questions (answer at Gate A; recommended default in bold)

1. **Q1 — H1 treatment (SEO-08).** A: one `h1` = intent line P-03 + display line P-04. B: keep P-04 as the `h1` and add P-03 as a non-heading line above it (weaker SEO). C: replace the H1 with P-03 only. **Default: A.**
2. **Q2 — Copy.** Approve or edit P-01 to P-20 in section 8. **Default: approve as drafted.**
3. **Q3 — Closing video (FEAT-006 V1).** It may ship only if all hold: you confirm the Gemini account's commercial-use terms (GV-4, then `termsConfirmed: true`); you confirm TC-V1-08 by eye; the four web files are committed; you decide the O-9 JS-off poster residual (recommended: accept as Low if shipping); you accept roughly 1.5 MB per desktop visit that reaches S-6. **Default: ship withdrawn via the register switch (FR-07, AC-11); revisit later.**
4. **Q4 — Earlier gates.** FEAT-003 T-27 (A1 Gate C; T-16/T-25/T-26 also show unchecked), FEAT-006 T-10 and V1 T-V1-20 are open. **Default: record them as "released via FEAT-007, subject to FEAT-007 Gate C", with FEAT-007 stage 6 re-running their criteria on `/` (AC-04); V1 recorded per Q3.** The coordinator updates those task files after your answer.
5. **Q5 — Old `Home.jsx`.** **Default: move to `archive/` with a README**; alternative: delete (git history keeps it).
6. **Q6 — Preview flag, route and `.html` aliases.** **Default: retire all; `/homepage-preview` becomes a 404.** Alternative B: keep a generic, empty preview flag for future reviews.
7. **Q7 — Privacy page.** ADR-006 requires your decision before public rollout. **Default: add P-20 to `/privacy`** (only intended `<main>` change on another route).
8. **Q8 — Metrics.** **Default: no new events; `api/metrics.js` unchanged; directional before/after comparison only.**
9. **Q9 — Published languages.** Which spoken languages may appear in JSON-LD? **Default: remove `availableLanguage`.**
10. **Q10 — Saurik Track claims** (anti-spoofing, tamper-resistant manifests, 30-day trial). Not used on `/`. **Default: leave `/track` metadata unchanged in FEAT-007; verify in a later Track change.**
11. **Q11 — Part B additions beyond the audit** (footer "(Tripura)", `/arthos` "Cloud editions", `/ai-chatbot` "24/7"). **Default: include (B-6 to B-8).**
12. **Q12 — Northeast wording in other page bodies and `chatContext.js`** (including "on-site support in Tripura and nearby Northeast areas"), and the `docs/requirements.md` audience line ("Tripura, Assam, and Northeast India"). **Default: separate follow-up feature right after FEAT-007, prioritising `chatContext.js`;** the planner may update `docs/requirements.md` on your word.
13. **Q13 — Deployment.** **Default: no deployment from this pipeline; you authorize it separately after Gate C (T-15).**

---

## 12. Gate preconditions

**Gate A (spec):** owner answers Q1 to Q13 and approves the copy table rows to ship.

**Gate B (design + plan):** ADR per FR-14; designer mockups of the H1 at 5 widths including 360 × 640 font-blocked; asset location (FR-06); T-08 baseline method; plan for the test migration (FR-12).

**Gate C (release decision):** all AC pass on the built site or are waived by the owner; AC-04 regression map complete; Q3 preconditions met if the video ships, otherwise AC-11 passes; earlier-gate closures recorded per Q4.

**Production deployment (separate, T-15):** owner authorization in chat after Gate C; files needed by the build are committed (AC-09); nothing is deployed by any pipeline stage.

---

## 13. Observations outside this scope

- **O-1 (High, follow-up):** `src/data/chatContext.js:151` grounds the assistant with "scheduled on-site support in Tripura and nearby Northeast areas", contradicting Q5/Q9. Lines 228 and 300 also tie software to Northeast. (Q12.)
- **O-2:** Page bodies with Northeast wording: `AiChatbot.jsx` (100, 125, 227, 311, 580, 583), `services/CctvInstallation.jsx:129` (infrastructure — High), `services/CustomSoftware.jsx:126`, `services/WebsiteDevelopment.jsx` (66, 97, 128, 139, 177). (Q12.)
- **O-3:** `docs/requirements.md` lists networking under hardware (marked "capable, not yet delivered") and the audience as "Tripura, Assam, and Northeast India". (Q12.)
- **O-4:** `index.html` loads Google Fonts (Outfit, Inter) on every route while the promoted `/` self-hosts Inter Variable; the architect may consider this for NFR-01, without changing other routes (NFR-03).
- **O-5:** `docs/requirements.md` has no feature list, so no FEAT-007 entry was added there.

---

## 14. Handoff after Gate A

- **Solution Architect (+ UI/UX Designer):** `technical-design.md`, ADR (FR-14), `plan.md`; designer delivers the H1 states and header/footer/privacy string placements at 360/390/768/1024/1440.
- **QA:** test cases TC-XX → AC-01 to AC-27 and the AC-04 regression map, written from this spec only, in `task.md` before the build.
- **Developer:** T-08 baselines before any `src/` edit; then build per plan.
