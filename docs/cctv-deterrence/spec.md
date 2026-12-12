# Hardware page uplift: one site, with CCTV that people notice

**FEAT-008 · Business intent and product specification · Gate A approved 11 December 2026 · Drafted 9 December 2026**

**Gate A · 11 December 2026:** The owner approved every recommendation for D-1 to D-17 in section 9 ("approve all recommendations"). Where section 9 offers an alternative, the recommended option applies. D-17 remains an owner action before Gate B: the four CCTV stills stay concept assets until their provenance is supplied.

**Owner-approved visual direction · 11 December 2026:** Carry forward the Apple-inspired composition and the [glass animation preview](apple-glass-animation-preview.html) as the visual reference for the CCTV section. Use the homepage's self-hosted Inter Variable typography, its type hierarchy and light canvas/navy/hardware-blue palette. Preserve the spacious layout, prominent scene and focused headline. Both the business/home and with/without CCTV switches use a translucent glass treatment with a smoothly sliding selection. The comparison switch uses legible light text over darker glass and dark text on the selected lighter pill. A brief, subtle scene transition accompanies a change. Respect reduced-motion preferences and provide a legible fallback without backdrop blur. Exact values in the preview are design references for the designer and architect to validate, not proof of contrast, responsive behaviour or production readiness.

This approval covers the visual and motion direction only. The preview's illustrative images and draft copy do not represent approved final assets or wording. The choice of before/after or cinematic treatment, the full feature specification, Gate A and subsequent owner gates remain open. If a final treatment omits a switch, the glass direction applies to whichever of these switches is present.

**Surface:** the whole `/hardware` page (`src/pages/Hardware.jsx`, `src/components/CCTVSelector.jsx`, `src/data/hardwareData.js`). The CCTV section at `/hardware#cctv` is the centrepiece. **Audience:** householders and business owners in Tripura seeking CCTV installation, and businesses and individuals seeking computer sales and service or on-premise server installation and service. **Decision owner:** SAURIK IT. The visual direction above is approved; the remainder of this document is draft. Both CCTV concepts remain candidates. Customer comprehension, enquiries and conversion have yet to be tested.

**Revision note.** The first draft of FEAT-008 covered only the CCTV section. On 9 December 2026 the owner asked: *"I need to uplift my IT hardware page. It should be strictly inline with the theme font color of the home page. Utilise docs/cctv-deterrence/spec.md to start working on the SDD roadmap of uplifting."* This revision widens the scope to the whole page and keeps the CCTV requirements and criteria with their original IDs (FR-01 to FR-04, NFR-01 to NFR-02, AC-01 to AC-07). New items continue the numbering.

## 1. The business intent

**Page goal: one site.** A visitor who moves from the homepage at `/` to `/hardware` should feel they are still on the same website. Today the homepage uses a self-hosted Inter Variable typeface, a quieter navy ink, sentence-case section labels and tinted hardware actions. The hardware page uses Outfit headings, a different navy, uppercase pill badges and solid blue buttons. The page should adopt the homepage's typography, colours, focus style, grid, buttons and cards, without losing any service, link or enquiry route it offers today.

**Centrepiece: CCTV that people notice.** The owner wants a visitor to grasp one idea: **someone approaching a premises may notice a visible camera and think twice.** The shop entrance and the home gate are everyday places where the visitor can picture that moment. The business opportunity is to connect it immediately to a service SAURIK IT can discuss and quote for that visitor's own premises.

Today the CCTV section asks people to choose their requirement and then explains coverage, recording and cabling. Those details help someone planning a purchase. Earlier in the journey, a shopkeeper or homeowner needs to recognise a reason to care, know who can help locally and know where a tap will take them.

| Status | What the SDD team should carry forward |
| --- | --- |
| Owner direction | Uplift the whole hardware page so it is strictly in line with the homepage's theme font and colours. Show visible CCTV as a possible deterrent. Explore A, a visual comparison, and B, a cinematic moment of hesitation. Keep homes and businesses in scope. |
| Confirmed service facts | On-site infrastructure service is offered in Tripura (`ON_SITE_SUPPORT.regions`). CCTV and intercom installation and AMC are owner-confirmed offerings with no published AMC terms (`HARDWARE_CONFIRMED_OFFERINGS`). Servers are installation and service only. The hardware page links to separate residential and commercial CCTV enquiry topics and the detailed CCTV installation guide. Equipment and work included are specified in the quotation. |
| Creative hypotheses | A may make the physical change easier to see. B may make the reason for it easier to remember. Neither has been shown to improve enquiries. Visual parity is assumed to raise confidence that the visitor is still dealing with the same company. That is not measured. |
| Proposed for approval | The page structure in section 4, the theme-parity contract in section 5, the shared CCTV wording and controls, visible-camera state first in A, a pause as B's final beat, and mobile concept evaluation before any live experiment. |

**Success at Gate C** is a built page that passes every criterion in section 8. It must keep every inbound anchor and enquiry topic working and add no unverified claim. Enquiry or conversion uplift is not a release criterion because nothing measures it today (section 9).

## 2. Verified facts, assumptions and decisions

### 2.1 Verified in the repository on 9 December 2026

- **F-1.** The homepage theme is defined in `src/components/Homepage.css` under `.homepage-opening`: `--ink #12283e`, `--muted #4d6071`, `--line #dce4e9`, `--blue #224c88`, `--teal #00655c`, `--canvas #f7f9f8`, `--surface #fff`. The lower sections add `--accent-hw #2456a6`, `--tint-hw #edf3fd`, and use the hardware chip border `#c5d5ed`, hover fill `#e0ebfc` and card border `#d8e4e8`.
- **F-2.** The homepage typeface is `"Inter Variable"` (`@font-face` in `Homepage.css`, file `/fonts/InterVariable-latin.woff2`, weights 100 to 900, `font-display: swap`). The stack is `"Inter Variable", "Segoe UI", system-ui, sans-serif`. ADR-008 Decision 3 preloads it only inside `/`'s `<main>`.
- **F-3.** The global base layer (`src/index.css`) sets `font-family: 'Outfit'`, colour `#102A43` and `letter-spacing: -0.02em` on `h1` to `h6`, and Google-hosted `'Inter'` on `body`. `index.html` loads Outfit and Inter from Google Fonts on every route. Tailwind's `font-heading` is Outfit.
- **F-4.** Tailwind tokens in `tailwind.config.js` differ from the homepage values: `ink.primary #102A43`, `ink.secondary #486174`, `accent.blue #2456A6`, `accent.teal #076E63`, `border.subtle #D6E1E5`. The global focus style is `2px solid #076E63`, offset 4 px. The homepage focus style is `3px solid var(--blue)`, offset 4 px.
- **F-5.** ADR-008 Decision 2 requires every rule in `Homepage.css` to stay scoped to homepage-only classes, and a test guards this. Reusing the homepage classes on `/hardware` therefore needs an architecture decision.
- **F-6.** `/hardware` sections today, in order: hero (no `id`), CCTV selector (`#cctv`), Computer Sales & Upgrades (`#computers`), Server Installation & Service (`#servers`), buying process (no `id`), FAQs (no `id`), closing quotation card (no `id`). Every section uses the `max-w-7xl px-4 sm:px-6 lg:px-8` container except the FAQs (`max-w-4xl`). That container has the same content box as the homepage `.wrap`.
- **F-7.** Inbound links that must keep working: the Footer links to `/hardware#cctv`, `#computers` and `#servers`. The homepage S-2 hardware panel links to the same three anchors through `HARDWARE_CATEGORIES` ids, and a missing id fails the build (`homepageLowerContent.js`). The Header links to `/hardware`.
- **F-8.** Enquiry links on `/hardware` today: `/contact?topic=hardware_quote` (hero, closing), `cctv_commercial`, `cctv_residential`, `hardware_computers`, `hardware_servers`, the guide `/services/cctv-installation`, and `COMPANY_INFO.whatsappLink`. `Contact.jsx` preselects each topic. The two CCTV topics also set the CCTV type.
- **F-9.** Current defects relevant to parity and SEO, from the source and the last built `dist/hardware/index.html`:
  - The heading levels skip: the CCTV block uses `h3` and `h4` under the `h1`, and the process steps use `h4` under an `h2`. The closing card heading is an `h3`.
  - `FAQAccordion` renders only the open answer, so three of four FAQ answers are absent from the pre-rendered HTML.
  - The computer and server scope lists and terms are hardcoded in JSX instead of `src/data/`.
  - The residential CCTV action uses the teal software button (`btn-primary`), while the commercial one uses the blue hardware button.
- **F-10.** The homepage tells visitors the hardware division covers "CCTV and intercom, server installation, computers and AMC" and links them to `/hardware`. `/hardware` mentions neither intercom nor AMC.
- **F-11.** `test/verify_seo_prerender.cjs` pins the `/hardware` title "CCTV, Computers & Server Infrastructure | SAURIK IT" and its canonical URL.
- **F-12.** Contrast ratios, computed with the WCAG formula on 9 December 2026: `#12283e` on `#f7f9f8` 14.20:1. `#4d6071` on `#f7f9f8` 6.15:1 and on `#fff` 6.51:1. `#224c88` on `#fff` 8.55:1, on `#f7f9f8` 8.08:1 and on `#edf3fd` 7.67:1. `#2456a6` on `#fff` 7.10:1 and on `#edf3fd` 6.37:1. `#fff` on `#12283e` 15.01:1. `--line #dce4e9` on `#f7f9f8` is 1.22:1, so it is decorative only and cannot be a control's only boundary.

### 2.2 Assumptions (reversible; the architect may revise at Gate B)

- **A-1.** "Strictly in line with the theme font colour of the home page" means the main content of `/hardware` uses the homepage's typeface, type roles, colour roles, focus style, grid, buttons and cards. The shared Header, Footer and floating controls are already common to both pages and stay as they are.
- **A-2.** Parity is judged against the homepage's lower sections (S-1 to S-6) for headings, labels, cards and actions, and against the homepage hero only for the page H1's display role.
- **A-3.** The four CCTV stills are AI-generated concept assets. Their generator and account terms are not recorded.

### 2.3 Decisions proposed by this spec (owner confirms at Gate A)

- **PD-1.** Keep the existing IDs. FR-01 to FR-04, NFR-01 to NFR-02 and AC-01 to AC-07 are unchanged in meaning. New items start at FR-05, NFR-03 and AC-08.
- **PD-2.** Where the homepage itself uses two blues, map them by role and do not pick one value for everything. Use `--blue #224c88` for text, link and action ink, and `#2456a6` for decorative accents such as top rules, icons and label bars (D-7).
- **PD-3.** The title, meta description and H1 stay unchanged (D-14). The CCTV section's H2 carries the local CCTV intent.

## 3. Customer language

### 3.1 CCTV section (unchanged from the first draft)

**Draft copy for both concepts.** Keep the same words, offer and enquiry destinations during comparison so that customer reactions can be interpreted. The copy names the local installation service, uses everyday language and makes room for uncertainty about how a person might behave.

| Placement | Proposed wording |
| --- | --- |
| Service heading | **CCTV installation for homes and businesses in Tripura** |
| Story headline | **A visible camera can make someone think twice.** |
| Invitation | Tell us which areas you'd like to cover. |
| Premises selector | For my business · For my home |
| A comparison controls | With visible CCTV · Without visible CCTV |
| Business action | Discuss CCTV for my business |
| Home action | Discuss CCTV for my home |
| Secondary link | Read the CCTV installation guide |
| Quotation note | Your quotation sets out the equipment and installation work included. |

Use a calm, matter-of-fact voice. Avoid promises of crime prevention, live human monitoring, emergency response, complete coverage, response times or a free site visit. Treat pictured premises as illustrative. At contact, describe an email draft or a prepared WhatsApp message that the visitor reviews and sends. Keep the company field optional for a home enquiry.

### 3.2 Page copy and metadata (SEO Write mode)

Primary intent for `/hardware`: CCTV installation in Tripura, with home CCTV, business CCTV, intercom, computer sales and service, server installation and AMC as supporting terms. This is an assumed intent. No keyword data was supplied. Every row is **Draft** until approved at Gate A. "Keep" means the existing text ships unchanged. Character counts were computed with Node on 9 December 2026.

| Slot | Element | Draft copy | Chars | Fact source | Status |
| --- | --- | --- | --- | --- | --- |
| P-01 | Title (before brand suffix) | Keep: CCTV, Computers & Server Infrastructure | 39 | `PAGE_METADATA['/hardware']`; pinned by `verify_seo_prerender.cjs` | Draft (keep) |
| P-02 | Meta description | Keep: Commercial and residential CCTV surveillance, business computer sales and servicing, and server installation and service in Tripura. | 132 | `PAGE_METADATA`; `ON_SITE_SUPPORT` | Draft (keep) |
| P-03 | H1 | Keep: Computer and CCTV sales. Server installation and service. | 57 | `HARDWARE_CATEGORIES` | Draft (keep, D-14) |
| P-04 | Hero intro | Keep the current sentence | — | Current `Hardware.jsx` | Draft (keep) |
| P-05 | Hero coverage line | Installed and serviced on-site in Tripura. | 42 | `ON_SITE_SUPPORT.regions`; homepage S-2 approved line | Draft (D-13) |
| P-06 | CCTV H2 | CCTV installation for homes and businesses in Tripura | 53 | Section 3.1; `ON_SITE_SUPPORT` | Draft |
| P-07 | CCTV story headline | A visible camera can make someone think twice. | 46 | Section 3.1; owner direction | Draft (D-1) |
| P-08 | Intercom line, in the CCTV section | Intercom installation can be included in the same enquiry. | 58 | `HARDWARE_CONFIRMED_OFFERINGS.cctvIntercomInstallation` | Draft (D-12) |
| P-09 | AMC line | AMC (annual maintenance contract): Maintenance for your equipment, with terms agreed in your quotation. | 68 (line) | `HARDWARE_CONFIRMED_OFFERINGS.amc` (`publishedTerms: null`); homepage S-2 approved line | Draft (D-12) |
| P-10 | Section labels replacing badges | Sentence-case labels, for example "Hardware & IT Support", "How it works", "Questions" | — | `.lower-label` pattern | Draft (D-8) |
| P-11 | Computers, servers, process, FAQ and closing headings | Keep the current wording; change only the heading level where section 7 requires it | — | Current `Hardware.jsx` | Draft (keep) |
| P-12 | CCTV image alt text | Describe the pictured entrance and whether a camera is visible, for example "Shop entrance with a visible CCTV camera above the door (illustration)" | — | Section 6 assets; ADR-007 Decision 2 register | Draft |

**SEO notes.**
- Not used: "security", "crime prevention", "24/7", "monitoring", "best", "trusted", "Northeast", "Assam", "networking", any number. These terms are either untrue, unverified or banned.
- Agartala is not added, because on-site service is stated as Tripura-wide (`ON_SITE_SUPPORT`).
- Cannibalisation risk: `/services/cctv-installation` targets "CCTV camera installation Agartala". `/hardware` stays the hub and links to the guide with descriptive anchor text (P-06, "Read the CCTV installation guide").
- If D-16 is approved, all FAQ answers become crawlable. No `FAQPage` structured data is proposed in this feature.

## 4. Page structure (proposal)

Proposed section order, hierarchy and preserved routes. The section patterns name the homepage section whose treatment is the reference. The designer may adjust the layout within the parity contract in section 5. Changing the order is owner decision D-10.

| # | Section | Anchor | Heading | Homepage reference pattern | Content source | Actions and destinations |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Hero | none | H1 (P-03) | Hero display type; `.lower-intro` body; `.action.hardware` buttons | P-03, P-04, P-05 | Request a quotation → `/contact?topic=hardware_quote`. WhatsApp equipment enquiry → `COMPANY_INFO.whatsappLink`. Optional in-page links to `#cctv`, `#computers`, `#servers` (D-10) |
| 2 | **CCTV (centrepiece)** | `#cctv` | H2 (P-06), story headline (P-07) | `.lower-label`, `.lower h2`, `.lower-panel`, `.lower-chip`, `.lower-action` | Section 3.1; concept A or B (section 6); then the existing per-premises planning detail (coverage, recording, installation) from `HARDWARE_CATEGORIES[cctv].routes`; intercom line P-08 (D-12) | Business → `/contact?topic=cctv_commercial`. Home → `/contact?topic=cctv_residential`. Guide → `/services/cctv-installation` |
| 3 | Computer sales and service | `#computers` | H2 (keep wording) | `.lower-panel` with hardware top rule; `.lower-item` list | `HARDWARE_CATEGORIES[computers]`; existing "terms to confirm" content | Request computer quotation → `/contact?topic=hardware_computers` |
| 4 | Server installation and service | `#servers` | H2 (keep wording) | As section 3 | `HARDWARE_CATEGORIES[servers]`; the service clarification (installation and service only; no public cloud hosting or server rental) stays visible | Request server installation service → `/contact?topic=hardware_servers` |
| 5 | AMC (if D-12 approves) | none (D-12) | H3 inside section 4 or a short row | `.lower-item` | P-09 | → `/contact?topic=hardware_quote` |
| 6 | How it works | none (optional `#process`) | H2 (keep wording); four H3 steps | S-3 `.lower-steps` timeline on a white band | `BUYING_PROCESS` | none |
| 7 | Questions | none (optional `#faqs`) | H2 (keep wording) | `.lower-head`; disclosure rows on `--line` rules | `HARDWARE_FAQS` (all four) | none |
| 8 | Closing | none | H2 (keep wording, promoted from H3) | S-6 dark band `.lower-section--dark` with `.lower-cta`, or a light `.lower-panel` (D-10) | Current closing text | Request itemized quotation → `/contact?topic=hardware_quote` |

Any new optional anchor adds to the page without replacing an existing anchor.

## 5. Theme-parity contract ("strictly in line")

The homepage is the source of truth. Values below are cited from `src/components/Homepage.css` and must not be redefined with new numbers. Where the hardware page today differs, the right-hand column says what the uplift requires. Conflicts are listed in 5.2 and need an owner or architect answer.

### 5.1 Parity table

| Property | Homepage source of truth | `/hardware` today | Requirement for `/hardware` main content |
| --- | --- | --- | --- |
| Font family | `"Inter Variable", "Segoe UI", system-ui, sans-serif` (`.homepage-opening`); file `/fonts/InterVariable-latin.woff2` | Body: Google `Inter`. Headings: `Outfit` (base layer, `font-heading`) | Every element in `<main>` computes to the homepage stack. No element in `<main>` computes to Outfit |
| Body text | `400 1rem/1.55`, colour `--ink` | 16 px, `#102A43`, line-height 1.6 | Homepage values |
| Display H1 | `h1` weight 480, line-height 1.04, letter-spacing −0.046em; sizes `clamp(46px, 4.72vw, 70px)` (hero) or `clamp(36px, 4.3vw, 60px)` (`.lower-about h2`) | `font-extrabold`, Outfit, `tracking-tight` | Weight, line-height and tracking as homepage. Size uses one of the two existing homepage clamps (architect or designer chooses; no new clamp) |
| Section H2 | `.lower h2`: `clamp(27px, 3vw, 37px)`, weight 595, line-height 1.16, letter-spacing −0.038em | `font-bold` or `font-extrabold`, Outfit | Homepage values. Dark band H2 may use `clamp(28px, 3.4vw, 44px)` as in S-6 |
| H3 and card titles | Weight 650; letter-spacing −0.015em to −0.02em; 16 to 19 px (`.lower-item h3`, `.lower-scene h3`, `.lower-step h3`, `.lower-panel__label`) | `font-bold`, Outfit, some uppercase 12 px | Homepage values. No uppercase headings |
| Section label | `.lower-label`: 14 px, weight 600, `--muted`, with a 22 × 3 px accent bar | Uppercase pill badges (`badge-hardware`), "Hardware Division • 02" | Sentence-case label in the homepage pattern (D-8). The bar colour is a design choice within `--accent-hw` |
| Intro and secondary text | `.lower-intro`: `--muted`, `clamp(16px, 1.25vw, 18px)`, line-height 1.56, max 62ch | `ink-secondary #486174`, 12 to 14 px | `--muted #4d6071`. Body copy no smaller than 14 px. Captions no smaller than 13 px, as on the homepage |
| Ink | `--ink #12283e` | `#102A43` | `#12283e` |
| Muted | `--muted #4d6071` | `#486174` | `#4d6071` |
| Hairlines | `--line #dce4e9`; card border `#d8e4e8` | `border.subtle #D6E1E5` | Homepage values |
| Canvas and surface | `--canvas #f7f9f8`, `--surface #fff` | Same values via Tailwind | Unchanged |
| Hardware text and action ink | `--blue #224c88` | `accent.blue #2456A6` | `#224c88` (PD-2, D-7) |
| Hardware decorative accent | `--accent-hw #2456a6` (panel top rule, icons, label bar) | `#2456A6` | `#2456a6` |
| Hardware tint | `--tint-hw #edf3fd`; chip border `#c5d5ed`; hover `#e0ebfc` | `accent.blue-light #EBF2FC` | Homepage values |
| Software colour | `--teal #00655c` (text), `--accent-sw #087f72` | Teal home-CCTV button (`btn-primary`) | No software colour on hardware actions. Teal appears only where software is referenced |
| Focus | `:focus-visible { outline: 3px solid var(--blue); outline-offset: 4px }`; dark band `#9fd9cf` | `2px solid #076E63`; FAQ uses a teal ring | Homepage values on every focusable element in `<main>` |
| Grid | `.wrap`: `min(100% − 32px, 1248px)` / `− 48px, 1232px` at ≥640 px / `− 64px, 1216px` at ≥1024 px | `max-w-7xl px-4 sm:px-6 lg:px-8` (same content box); FAQs `max-w-4xl` | Every section's content box aligns to the homepage grid. A narrower reading measure may sit inside it, aligned to the grid's left edge |
| Section rhythm | `.lower-section` `padding-block: 88px`; rule sections use a top border `--line`; band sections use `--surface` with `border-block` `--line` | `space-y-20 sm:space-y-24` | Homepage rhythm and band/rule pattern. Breakpoint reductions follow the homepage media queries |
| Primary actions | `.lower-action`: min-height 48 px, radius 8 px, 1 px `#c5d5ed` border, `#edf3fd` fill, `#224c88` text, 14 px weight 650; hover `#e0ebfc`. Hero `.action.hardware`: min-height 50 px, 13 px weight 650 | Solid `btn-hardware` (white on `#2456A6`, `font-medium`) | Homepage tinted pattern (D-9). Dark band uses `.lower-cta` (white, 52 px) |
| Chips and premises toggle | `.lower-chip`: 44 px pill, `#c5d5ed` border, white fill, `#224c88` text | Segmented control with solid blue selected state | Homepage chip pattern for general controls. The CCTV premises and comparison switches use the owner-approved glass treatment above; their selected state remains distinguishable beyond colour and is exposed to assistive technology. |
| Cards and panels | `.lower-panel`: 1 px `#d8e4e8`, 4 px top `#2456a6`, radius 16 px, `--surface`, shadow `0 6px 16px #16385912, 0 1px 3px #1638590d`, padding 28 px | `content-card` (radius 14 px, `#D6E1E5`, top 4 px blue) | Homepage panel values. Inner nodes use the homepage 12 px radius; media frames use 14 px |
| Interaction motion | 150 ms ease-out colour and border transitions, only under `prefers-reduced-motion: no-preference` | 200 ms `transition-all`, `active:scale` | Homepage values for general controls (D-11 for scroll motion). **CCTV switch exception:** owner-approved sliding glass selection and subtle scene transition as referenced above; reduced motion disables the movement. |

### 5.2 Conflicts that need an answer (not resolved silently)

| ID | Conflict | Who answers | Proposed answer |
| --- | --- | --- | --- |
| C-1 | The global base layer sets Outfit on `h1` to `h6`, and `index.html` loads Outfit and Google Inter on every route. The homepage overrides these only inside `.homepage-opening`. | Owner (D-8); architect for mechanism | Override on `/hardware` main content only. Site-wide retirement of Outfit stays with FEAT-004. |
| C-2 | Two blues: Tailwind `accent.blue #2456A6` is used for text and solid fills on `/hardware`. The homepage uses `#224c88` for ink and `#2456a6` for decoration. | Owner (D-7) | Role mapping (PD-2). Do not change the Tailwind token site-wide in this feature. |
| C-3 | Tailwind ink, muted and border values differ slightly from the homepage values (F-4). | Owner (D-7) | Use the homepage values on this page. |
| C-4 | The global focus style (2 px teal) differs from the homepage style (3 px `--blue`). | Owner (D-7) | Use the homepage style on this page. |
| C-5 | ADR-008 Decision 2 keeps `Homepage.css` scoped to homepage-only classes, and a test enforces it. | Architect (Gate B, probably a new ADR) | The architect chooses the mechanism: a shared theme scope, page-scoped styles, or token changes. The test guard must stay meaningful, and no homepage rule may change. |
| C-6 | The font preload exists only on `/` (ADR-008 Decision 3). Without a preload `/hardware` may flash the fallback font on first visit. | Architect | Decide whether `/hardware` gets a preload without changing other routes' `<head>`, or accept `swap` with fallback metrics. |
| C-7 | `FAQAccordion`, `Header`, `Footer` and the floating controls are shared with other routes. | Architect | Restyle the FAQs on `/hardware` without changing them on `/software` or `/ai-chatbot` (NFR-07). |
| C-8 | Concept B needs motion media. Existing rules cover CSS ambient motion (ADR-006), scroll rise (ADR-007) and a gated decorative video (ADR-007 addendum V1). None covers a story sequence that carries meaning. | Architect (after D-2) | Only if B is carried into the build. |

## 6. Visitor flows

### 6.1 Page journey

```mermaid
flowchart TD
  H["Homepage / · S-2 hardware panel"] -->|"/hardware#cctv, #computers, #servers"| P
  F["Footer links · same anchors"] --> P
  N["Header · Hardware & IT Support"] --> P["/hardware · hero"]
  P --> C["#cctv · CCTV story and premises choice"]
  P --> K["#computers"]
  P --> S["#servers"]
  P --> Q["How it works · Questions · Closing"]
  P -->|Request a quotation| T0["/contact?topic=hardware_quote"]
  P -->|WhatsApp| W["wa.me draft prepared · visitor sends"]
  C --> CC["/contact?topic=cctv_commercial or cctv_residential"]
  K --> TK["/contact?topic=hardware_computers"]
  S --> TS["/contact?topic=hardware_servers"]
  Q --> T0
  CC --> D["Contact page · email draft or WhatsApp message prepared · visitor reviews and sends"]
  TK --> D
  TS --> D
  T0 --> D
```

### 6.2 Failure and recovery paths

| Situation | Expected behaviour |
| --- | --- |
| JavaScript is off or fails | All sections, headings, CCTV message, premises-specific planning text for the default premises, and every link render from the pre-rendered HTML. Links work as plain navigation. |
| The font file fails or is slow | Text renders in the fallback stack (`"Segoe UI", system-ui`) and stays legible. No text is hidden while the font loads. |
| CCTV imagery or motion fails | The service heading, story headline, premises choice, enquiry action, guide link and quotation note remain (AC-07). |
| Unknown or stale anchor (for example `/hardware#amc` before D-12) | The page loads at the top. There is no error. |
| Contact handoff | The contact page prepares a draft only. It never says an enquiry was sent or received. |
| Visitor leaves the CCTV flow mid-way | Changing premises or comparison state needs no confirmation, and the back button returns to the previous page, not to an earlier toggle state. |

### 6.3 CCTV · A · Show the difference

Both CCTV diagrams start at the hardware CCTV section. Business is the proposed initial selection, consistent with the current selector. Switching to home changes the scene, enquiry label and topic together. A visitor ready to enquire can use the primary action immediately. The guide is available in every state.

A visitor sees a familiar entrance with a visible camera. Comparing the same entrance without it makes the physical difference tangible. Match the crop, light, subjects and background across the pair. Give the scene the available width on a phone. Check the home camera remains discernible in the small crop.

```mermaid
flowchart TD
  E["Enter /hardware#cctv · service and hook"] --> S{"For my business or for my home?"}
  S -->|Business| B["Shop · with visible CCTV"]
  S -->|Home| H["Gate · with visible CCTV"]
  B <-->|Compare| BN["Same shop · without visible CCTV"]
  H <-->|Compare| HN["Same gate · without visible CCTV"]
  B --> BC["Discuss CCTV for my business"]
  BN --> BC
  H --> HC["Discuss CCTV for my home"]
  HN --> HC
  BC --> BR["/contact?topic=cctv_commercial"]
  HC --> HR["/contact?topic=cctv_residential"]
  E -.-> G["Guide available throughout · /services/cctv-installation"]
```

| Concept assets for review | Without visible CCTV | With visible CCTV |
| --- | --- | --- |
| Shop | [Shop before](assets/shop-before.png) | [Shop after](assets/shop-after.png) |
| Home | [Home before](assets/home-before.png) | [Home after](assets/home-after.png) |

These four generated stills establish the settings. Small background differences and the home camera's size warrant review before using the pairs for a reveal. Before any still ships, it needs an image-register entry with provenance under ADR-007 Decision 2 and addendum V1 Decision 2 (D-17).

### 6.4 CCTV · B · The moment someone notices

A person approaches the shop entrance or home gate. Their eyes lift toward a visible camera and they pause. Keep the person's intent open. End on the glance and pause as the proposed creative treatment. The same moment must also read in a still. Two initial keyframes were proposed, one per setting. The storyboard and motion assets remain to be produced and reviewed.

```mermaid
flowchart TD
  E["Enter /hardware#cctv · service and hook"] --> S{"For my business or for my home?"}
  S -->|Business| B["Shop entrance · enquiry action available"]
  S -->|Home| H["Home gate · enquiry action available"]
  B --> BS["Shop scene · approach, glance, pause or equivalent still"]
  H --> HS["Home scene · approach, glance, pause or equivalent still"]
  B --> BC["Discuss CCTV for my business"]
  BS --> BC
  H --> HC["Discuss CCTV for my home"]
  HS --> HC
  BC --> BR["/contact?topic=cctv_commercial"]
  HC --> HR["/contact?topic=cctv_residential"]
  E -.-> G["Guide available throughout · /services/cctv-installation"]
```

## 7. Scope and requirements

### 7.1 In scope

- The whole `/hardware` main content: every section in section 4, its order and heading hierarchy, its visual treatment under the parity contract, and its copy as listed in section 3.
- The CCTV centrepiece: concept A or B as decided at D-2, the two premises states, the route into the existing enquiry journey and the guide link.
- Moving the business copy that `/hardware` renders into `src/data/` where it is hardcoded today (CLAUDE.md single source of truth). The wording does not change except as listed in section 3.2.
- Preserving every anchor, enquiry topic, external link and metadata value listed in F-7, F-8 and F-11.

### 7.2 Out of scope (deferred)

- Every other route, including `/`, `/software`, `/services/cctv-installation`, `/contact` and the legal pages. Their appearance must not change (NFR-07).
- Site-wide rollout of the homepage theme, Tailwind token changes, and retiring Outfit or the Google Fonts request in `index.html`. These belong to FEAT-004 (`docs/design/design-system-proposal.md`, a non-binding proposal).
- Header, Footer, WhatsApp control, chat widget and their behaviour.
- Contact form redesign and any change to contact topics or draft wording.
- CCTV area selection, equipment recommendations, camera placement plans, pricing and multi-step questionnaires.
- Live A/B assignment, experiment telemetry and any new analytics event. These need a separately approved experiment plan.
- New photography of real installations, testimonials, client logos, AMC terms, response times and warranties.
- Production deployment. That needs separate owner authorisation after Gate C.

### 7.3 Functional requirements

| ID | Priority | Requirement |
| --- | --- | --- |
| FR-01 | Must | Present the local service, qualified deterrence message and both premises choices together at entry. |
| FR-02 | Must if A | In A, allow either audience to switch reversibly between the two labelled views. |
| FR-03 | Must if B | In B, convey the glance and hesitation in both settings. Provide an equivalent still and immediate enquiry access. |
| FR-04 | Must | Keep the enquiry destination in sync with the active premises. Provide the guide and quotation note in both concepts. |
| FR-05 | Must | Typography parity: render all main content in the homepage font stack and type roles in section 5.1 (display H1, section H2, H3, label, intro, body). |
| FR-06 | Must | Colour parity: apply the homepage colour roles in section 5.1 to ink, muted text, hairlines, canvas, surfaces, hardware ink, hardware accent and tints. |
| FR-07 | Must | Control parity: use the homepage action, chip, card and focus treatments in section 5.1 for every link, button and toggle in main content. |
| FR-08 | Must | Structure: render the sections in the order approved at D-10, with exactly one H1 and heading levels that do not skip. |
| FR-09 | Must | Anchors: keep `id="cctv"`, `id="computers"` and `id="servers"` on their sections, so that direct, Footer and homepage links land on the matching section with its heading visible below the sticky header. |
| FR-10 | Must | Destinations: keep every enquiry destination in section 4, with its topic query string, the guide link and the WhatsApp link from `COMPANY_INFO`. |
| FR-11 | Must | Content preservation: keep the computer scope and terms-to-confirm content, the server scope, the service clarification, the maintenance checks, the four `BUYING_PROCESS` steps and the four `HARDWARE_FAQS`. Source the rendered business copy from `src/data/`. |
| FR-12 | Must | No new claims: the page adds no metric, count, testimonial, logo, certification, partnership, warranty promise, response time, coverage outside Tripura, hosting or rental offer, networking offer or crime-prevention outcome. |
| FR-13 | Must | Contact wording: no copy on `/hardware` says an enquiry was sent or received. WhatsApp and contact actions describe starting, preparing or discussing an enquiry. |
| FR-14 | Should (D-12) | Intercom and AMC: if approved, show P-08 in the CCTV section and P-09 with a link to `/contact?topic=hardware_quote`, with no AMC terms. |
| FR-15 | Should (D-16) | FAQ crawlability: if approved, all four FAQ questions and answers are present in the pre-rendered HTML, and the disclosure stays operable. |
| FR-16 | Must | Division labelling: identify hardware content by a text label as well as colour, and use no software colour on hardware actions. |

### 7.4 Non-functional requirements

| ID | Requirement |
| --- | --- |
| NFR-01 | Use semantic headings, keyboard-operable controls, visible focus, announced selected states and practical touch targets of at least 44 px. |
| NFR-02 | Preserve legible text and operable links at 360, 390, 768, 1024 and 1440 px. With reduced motion, offer a still. With failed media, retain the text, controls and links. |
| NFR-03 | Responsive: at 360, 390, 768, 1024 and 1440 px, no horizontal scrolling, no clipped or overlapping text, and floating controls never permanently cover a section's primary action. |
| NFR-04 | Motion: under `prefers-reduced-motion: reduce` no decorative or entrance motion runs. No content depends on an animation, script or observer to become visible. Any motion pattern follows the ADR selected at D-11. |
| NFR-05 | Contrast (WCAG 2.2 AA): normal text at least 4.5:1, large text at least 3:1, and control boundaries, selected states and focus indicators at least 3:1 against adjacent colours. |
| NFR-06 | Crawlability: `/hardware` stays pre-rendered. Its static HTML contains the H1, every section heading, the CCTV service heading and story headline, the anchors and every enquiry link, with no JavaScript. Title, description and canonical are unchanged unless approved. The default build still pre-renders 17 routes. |
| NFR-07 | Isolation: other routes do not change visually or in markup, and the existing homepage test suite still passes. |
| NFR-08 | Loading: no new third-party font or script request. Imagery reserves its space before loading and below-the-fold media does not block first render. |

## 8. Built-site acceptance criteria for QA

All criteria belong to **FEAT-008**. Test against the locally served default production build (`npm.cmd run build`, then `npm.cmd run preview`) unless stated. Run shared CCTV criteria on each built variant under review. Run A-only and B-only criteria on their respective builds. Criteria marked with a decision apply with that decision's Gate A answer. Customer research and built-site QA answer different questions.

### 8.1 CCTV section (unchanged from the first draft)

| ID | Given | When | Then |
| --- | --- | --- | --- |
| AC-01 · FR-01 | A visitor opens the hardware CCTV section | The initial state renders | The service, Tripura, qualified deterrence headline, both premises choices and business enquiry action are visible in the section before any media interaction. |
| AC-02 · FR-02 | A is active for either premises | The visitor switches to the view without CCTV and back | The correct matched scene remains recognisable, the camera disappears and reappears, the selected label updates, and the premises-specific enquiry action works in each state. |
| AC-03 · FR-03 | B is active for either premises | The visitor views the storyboarded sequence or chooses to enquire immediately | The sequence depicts the person noticing the camera and pausing. The visitor can reach the relevant contact page before playback finishes. |
| AC-04 · FR-04 | Either variant is open | The visitor switches premises and follows the primary action | Business opens the commercial route and home opens the residential route shown above, each with the matching CCTV type preselected. The home journey accepts an empty company field. |
| AC-05 · FR-04 | The visitor chooses to learn more or prepares an enquiry | They use the guide or the contact flow | The guide opens the specified service page. The quotation note is available in the section. Contact feedback describes preparing a draft or opening WhatsApp and leaves sending to the visitor. |
| AC-06 · NFR-01/02 | A visitor uses keyboard only or a supported viewport | They change premises, operate available comparison controls and follow either link | Focus is visible in logical order, selected states are exposed to assistive technology, targets meet the stated minimum and controls remain readable and reachable without horizontal scrolling. |
| AC-07 · NFR-02 | Reduced motion is set or media requests fail | The visitor opens either premises state | Reduced-motion users receive a still for B. If imagery fails, the service, story message, active premises, enquiry action and guide remain accessible. |

### 8.2 Whole page

| ID | Given | When | Then |
| --- | --- | --- | --- |
| AC-08 · FR-05 | `/hardware` is open at 1440 px with the font loaded | QA reads the computed styles of the H1, every H2 and H3, a body paragraph, a label, a link and a button in `<main>` | Each computes to a font family whose first entry is `"Inter Variable"`, and no element in `<main>` computes to Outfit. The H1 has weight 480, line-height 1.04 and letter-spacing −0.046em. Section H2s have weight 595, line-height 1.16 and letter-spacing −0.038em. H3s have weight 650. Body text has weight 400 and line-height 1.55. |
| AC-09 · FR-06 | `/hardware` is open | QA reads computed colours in `<main>` | Headings and body text are `rgb(18, 40, 62)`, secondary text `rgb(77, 96, 113)`, hairline rules `rgb(220, 228, 233)` or card borders `rgb(216, 228, 232)`, the page background `rgb(247, 249, 248)` and cards `rgb(255, 255, 255)`. Hardware link and action text is `rgb(34, 76, 136)`, and hardware top rules and icons are `rgb(36, 86, 166)`. No element in `<main>` uses `#102A43`, `#486174` or `#D6E1E5` (D-7). |
| AC-10 · FR-07 | A keyboard user is on `/hardware` | They tab through every focusable element in `<main>` | Each shows a 3 px solid `rgb(34, 76, 136)` outline offset 4 px, or a `rgb(159, 217, 207)` outline on the dark band if D-10 selects it. The order follows the visual order, and no element is skipped or trapped. |
| AC-11 · FR-05/06/07 | `/` and `/hardware` are open side by side at the same width (1440 px, then 390 px) | QA compares the homepage S-2 H2 with a `/hardware` section H2, the homepage S-2 "Request a hardware quote" action with a `/hardware` section action, a homepage S-2 panel with a `/hardware` card, and a homepage chip with the premises toggle | Font family, size, weight, letter-spacing, line-height, text colour, fill, border colour and width, radius, minimum height and shadow match between each pair. |
| AC-12 · FR-08 | The built `dist/hardware/index.html` and the live page | QA lists the headings and section order | The sections appear in the order approved at D-10. There is exactly one `h1`. No heading level is skipped: every `h3` follows an `h2`, and there is no `h4` without an `h3`. |
| AC-13 · FR-09 | A visitor at 390 px and at 1440 px | They open `/hardware#cctv`, `/hardware#computers` and `/hardware#servers` directly, and through the Footer links and the homepage S-2 links | Each lands on the matching section, and the section heading is fully visible below the sticky header. |
| AC-14 · FR-10 | `/hardware` is open | QA follows each action | The destinations match section 4 exactly, including the `topic` values. Each contact link opens `/contact` with the matching topic preselected. The WhatsApp link opens the `COMPANY_INFO.whatsappLink` URL in a new tab with `rel="noopener noreferrer"`. The guide opens `/services/cctv-installation`. |
| AC-15 · FR-11/12/13 | The built `dist/hardware/index.html` and the source data | QA audits the text | Every item listed in FR-11 is present. The server clarification states installation and service only, with no public cloud hosting or server rental. Warranty and condition are described as stated in the quotation. A case-insensitive search finds no "24/7", "guarantee", "best", "leading", "trusted", "certified", "Northeast", "Assam", "networking", "sent" or "received" in an enquiry context, and no number that is not in `src/data/` or a step number. Every visible sentence matches `src/data/` or an approved row in section 3. |
| AC-16 · FR-14 (D-12) | D-12 approves intercom and AMC | QA opens the CCTV section and the AMC row | P-08 appears in the CCTV section. P-09 appears with no price, duration, response time or other term, and its link opens `/contact?topic=hardware_quote` with "General Hardware Quotation" preselected. |
| AC-17 · FR-15 (D-16) | D-16 approves FAQ crawlability | QA inspects `dist/hardware/index.html` and then operates each question with Enter and Space | All four questions and all four answers are in the static HTML. Each question is a button whose `aria-expanded` reflects its state, and collapsed answers are hidden from view and from assistive technology. |
| AC-18 · NFR-03 | A viewport of 360, 390, 768, 1024 and 1440 px | QA scrolls the full page and scrolls to each section's primary action | `document.documentElement.scrollWidth` does not exceed the viewport width. No text is clipped or overlaps. Each primary action can be scrolled into a position where it is fully visible and not covered by the WhatsApp or chat controls. |
| AC-19 · NFR-04 | `prefers-reduced-motion: reduce` is set, and separately JavaScript is disabled | QA loads `/hardware` and scrolls to the end | With reduced motion, `document.getAnimations()` returns no running animation after load and after scrolling, and no transition plays on hover. With JavaScript disabled, every section and link is visible and readable. |
| AC-20 · NFR-05 | `/hardware` is open at 390 px and 1440 px, in each premises state | QA runs an automated contrast scan of `<main>` and checks focus and selected states by hand | The scan reports no contrast violation. Focus outlines, the selected premises state and action borders reach at least 3:1 against adjacent colours, or the control is identified by text and fill instead. |
| AC-21 · NFR-06 | The default production build | QA runs `npm.cmd test` and `npm.cmd run build` and inspects `dist/hardware/index.html` without JavaScript | Both commands exit with code 0 and 17 routes are pre-rendered. The file contains the H1, every section heading, the CCTV service heading and story headline, `id="cctv"`, `id="computers"`, `id="servers"` and every enquiry `href`. The title, description and canonical equal the values in F-11 and P-02 unless the owner approved new rows. |
| AC-22 · NFR-07 | Builds before and after FEAT-008 | QA compares `/`, `/software`, `/services/cctv-installation` and `/contact` at 390 px and 1440 px, and runs the existing homepage suite | The four routes show no visual difference, and the homepage suite passes unchanged. |
| AC-23 · NFR-08 | `/hardware` is loaded with a cold cache | QA records network requests and watches the first render | No new third-party font or script request appears, compared with the build before FEAT-008. Each CCTV image has reserved dimensions, so text does not move when it loads. |
| AC-24 · FR-16 | `/hardware` is viewed in greyscale or forced colours | QA reviews the section labels, premises toggle and actions | Hardware content is identified by a text label. The premises selection is identifiable without colour. No hardware action uses a teal fill or teal text. |

## 9. Evaluation and owner decisions

**Concept review first.** Show comparable mobile mockups to householders and business owners in Tripura. Alternate presentation order and avoid explaining the intention first. Ask "What did you notice first?", "What do you think this section is saying?" and "If you wanted this for your own place, what would you tap?" Record spontaneous mention of the camera, possible deterrence, installation service and intended next action. Rework the crop if the camera disappears at mobile size. Rework the story if viewers infer a guarantee or remember the scene but cannot identify the service. If both communicate equally well, A is the lower-production choice. The owner runs this review. Agents send no external messages.

**Optional live comparison.** Keep placement, copy, audience defaults and destinations constant. Compare the share of eligible, measured visitors exposed to each variant who reach the matching CCTV contact route. Define exposure, repeat-visit handling, baseline traffic, sample size and decision rule before launch. Current metrics group links by pathname. A generic contact click cannot identify the CCTV topic and variant. Any new measurement must respect existing opt-in, DNT and GPC settings and exclude personal enquiry details. Treat draft preparation as a separate signal. Neither signal establishes receipt of an enquiry or an effect on crime.

### Gate A decisions (answer in one pass; recommendation in bold)

1. **D-1 · CCTV copy.** Approve or revise the qualified headline and the shared wording in section 3.1. **Approve as drafted.**
2. **D-2 · Treatment to carry forward.** Options: A only, B only, or both into concept review. **Both into mobile concept review; A is the build candidate unless the review clearly favours B.** B needs storyboard and motion assets and an architecture decision (C-8).
3. **D-3 · A default state.** **The installed, visible-camera state shows first.**
4. **D-4 · B ending.** **End on the glance and pause, with no outcome shown.**
5. **D-5 · Concept-review scope.** **Approve the review in section 9, owner-run, before Gate B closes.** Alternatively, skip it and decide on the mockups alone.
6. **D-6 · Live experiment.** **Defer.** No assignment or telemetry in this feature.
7. **D-7 · Token conflicts (C-2, C-3, C-4).** **Use the homepage values on `/hardware` with the PD-2 blue role mapping and the homepage focus style. Do not change Tailwind tokens site-wide.** Alternative: change the tokens site-wide now, which pulls FEAT-004 into this feature.
8. **D-8 · Outfit and badge styles on this page.** **Retire Outfit, uppercase pill badges and "Hardware Division • 0X" numbering in `/hardware` main content and use sentence-case homepage labels.** Header, Footer and other pages are unchanged.
9. **D-9 · Button treatment.** **Replace solid blue `btn-hardware` and `btn-secondary` in `<main>` with the homepage tinted action, chip and closing-CTA patterns.**
10. **D-10 · Section order and closing style.** **Approve the order in section 4, with CCTV directly after the hero, in-page links to the three anchors in the hero, the existing planning detail kept below the CCTV story, and a closing band in the homepage S-6 dark style.** Alternative: a light closing panel.
11. **D-11 · Motion.** **Reuse ADR-007 Decision 1 scroll-in rise for sections below the fold. No ADR-006 ambient background, no ADR-009 hero settle, and no homepage nudge or compact floating controls, which stay `/`-only.** Alternative: no scroll motion at all.
12. **D-12 · Intercom and AMC.** The homepage advertises both and links to `/hardware`, but the page mentions neither. **Add P-08 and P-09, with no AMC terms and no new anchor.** Alternative: leave them out and accept the mismatch.
13. **D-13 · On-site line.** **Add "Installed and serviced on-site in Tripura." (P-05) to the hero.**
14. **D-14 · Title, description and H1.** **Keep all three unchanged.** The CCTV H2 carries the local intent. Alternative: approve new rows now, which also changes the pinned SEO test.
15. **D-15 · Default premises.** **Business first, as today**, with home one tap away.
16. **D-16 · FAQ crawlability.** **Render all four answers in the static HTML on `/hardware` only**, without changing the FAQs on other pages.
17. **D-17 · Image provenance.** **Supply the generator name, the account-terms confirmation and the watermark decision for the four CCTV stills before Gate B.** Until then they are concept assets only and do not ship.

**Outcome:** All seventeen recommendations approved by the owner on 11 December 2026.

After Gate A, architecture and design produce the technical design (with an ADR for C-5 and, if needed, C-6 and C-8), mockups at 360, 390, 768, 1024 and 1440 px, the plan and the single task checklist. After Gate B, QA derives test cases from these ACs before the build. Built-site review and Gate C precede any release decision. Deployment needs separate owner authorisation.

## 10. Risks and open questions

| ID | Risk or question | Mitigation or owner |
| --- | --- | --- |
| R-1 | Restyling inside `Homepage.css` could change the homepage, which is already released. | NFR-07 and AC-22. The architect chooses a mechanism under C-5. |
| R-2 | The global base layer and the Google Fonts request still load Outfit on `/hardware`, even when unused, so the page pays for both typefaces. | Accept for this feature. Removal belongs to FEAT-004. |
| R-3 | Without a preload, first visits may show a visible font swap (C-6). | Architect decision with fallback metrics. Checked at the design review. |
| R-4 | "Strictly in line" could be read to include the Header and Footer, which differ in type from the homepage main content. | A-1. Confirm at Gate A if the owner meant the whole shell. That would be site-wide (FEAT-004). |
| R-5 | The CCTV stills are AI-generated and have small background differences between pairs. | D-17 and the section 6.3 review. Label them as illustrations in their alt text. |
| R-6 | No measurement can show whether the uplift or the CCTV story changes enquiries. | Section 9. Any experiment is a separate approved plan. |
| R-7 | `/hardware` and `/services/cctv-installation` overlap on CCTV search intent. | Section 3.2 SEO notes. Revisit in a future SEO audit. |
| Q-1 | Should the residential CCTV journey keep a softer visual distinction from business, now that teal is removed (F-9)? | Designer proposes; owner sees it at Gate B. |
| Q-2 | Is there an approved list of intercom types or brands? | None is recorded. P-08 stays generic until one is supplied. |

## Sources for downstream teams

- Homepage theme source of truth: `src/components/Homepage.css` (`.homepage-opening` tokens; FEAT-006 lower sections S-1 to S-6), [homepage lower-sections spec](../homepage-lower/spec.md) and [design](../homepage-lower/design.md), [homepage promotion spec](../homepage-promotion/spec.md) and [design](../homepage-promotion/design.md), and ADR-005 to ADR-009 in [decisions](../decisions.md).
- Non-binding reference: [design-system proposal](../design/design-system-proposal.md) (FEAT-004). It is not approved, and its focus ring and H1 range conflict with the released homepage.
- Global styles in conflict: `src/index.css` (base layer, `btn-*`, `badge-*`, `content-card`, global focus), `tailwind.config.js` and `index.html` (Google Fonts).
- Content and destinations: `src/data/hardwareData.js` (`HARDWARE_CATEGORIES`, `BUYING_PROCESS`, `HARDWARE_FAQS`, `HARDWARE_CONFIRMED_OFFERINGS`), `src/data/companyData.js` (`COMPANY_INFO`, `ON_SITE_SUPPORT`), `src/data/homepageLowerContent.js` (inbound anchors), `src/components/Footer.jsx`, `src/components/PageMetadata.jsx`, the [CCTV selector](../../src/components/CCTVSelector.jsx) and the [contact page](../../src/pages/Contact.jsx).
- Local service geography and the residential journey are recorded in the [approved homepage business decisions](../homepage-lower/spec.md).
- The current [consent-based metrics implementation](../../public/site-metrics.js) informs the experiment limitation.
- The [College of Policing evidence review](https://www.college.police.uk/research/crime-reduction-toolkit/cctv) describes effects that vary by context. It supports caution with outcome claims and supplies no conversion or site-specific deterrence estimate.
- [Ring business security](https://ring.com/business-security-systems) and [CP PLUS retail](https://cpplusworld.com/retail) informed the use of recognisable premises. [Axis site planning](https://help.axis.com/en-us/axis-site-designer) informed the distinction between an illustrative scene and an actual site plan.
