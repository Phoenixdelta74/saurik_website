# FEAT-006 — Homepage lower-section uplift (story-led lower page)

**Audience artwork amendment (owner request):** The S-1 home, business and software cards use the three generated fictional illustrations selected by the owner. This supersedes the SVG-only and no-people requirements for those three cards. The software card retains the “Example interface” caption and the section identifies the artwork as fictional. Mobile shows each illustration in its landscape aspect ratio. The remaining sections retain their existing artwork.

**Status:** **Approved at Gate A (2026-11-26); Draft copy slots D-26 to D-40 and D-43 confirmed unchanged at Gate B (2026-11-26, task.md T-05).** Revision 2 applies all of the owner's Gate A answers (Q1 to Q11, Q9a). Copy slots D-01 to D-25 from revision 1 are approved, except D-25, which is unused because Q6 A was chosen. Slots D-26 to D-43 are new in this revision, except D-41, which is approved through Q9a. They stay **Draft** until the owner confirms them with the mockups at Gate B.
**Amendment V1 (S-6 background video):** Approved at Gate A on 2026-11-26 (recommended options; VQ-7 as recorded in task.md T-V1-01). See the section at the end of this file. It changes nothing above until approved.
**Role:** Product Planner, 2026-11-26 (revision 1 and revision 2 on the same day)
**Related documents:** [Task checklist](task.md) · [FEAT-003 spec and Amendment A1](../homepage-redesign/spec.md) (read-only dependency) · [FEAT-003 A1 design](../homepage-redesign/a1-design.md) · [FEAT-005 spec](../living-site/spec.md) (read-only dependency) · [design.md](../../design.md) · SEO rules: `.agents/skills/seo-content-and-audit/SKILL.md` (Write mode)

## Owner brief (2026-11-26)

> "We have changed the design of the landing page above, now we need to uplift the other side as well. PO should help me in designing it and creating it."

Scope: **"Rest of the homepage"**. This means everything below the hero, the division cards and "Why businesses choose SAURIK IT" on the homepage preview.

Direction given at Gate A: the lower page should **"speak like a story as the page goes"**, like Stripe. Imagery and sections should help customers relate to what they are getting into, rather than present a list of cards.

## Gate A decisions (owner, 2026-11-26)

| Q | Decision | Effect on this spec |
| --- | --- | --- |
| Q1 | **B.** Keep a rewritten "Who we work with" section. It describes the types of customer served by each offering (homes, shops and offices, growing businesses needing software). It must not imply industry experience, client lists or outcomes that are not recorded. | New section S-1. FR-03, AC-03. |
| Q2 | **A.** Services → How we work → Example → About → Closing, plus the Q1 section. | Story order S-1 to S-6. The Q1 section goes first; the rationale is in section 5.1. |
| Q3 | **A.** Verified content only. The 48-working-hour commitment appears once, in the opening only. | AC-15 |
| Q4 | **B now, C later.** Use illustration and product-UI style visuals now. The owner's real installation and project photos replace or supplement them as they become available. A licence or consent record is kept for each image. | Section 5.2, FR-19, AC-25, AC-26. No stock photography. |
| Q5 | **A.** Products stay off the homepage body. | FR-14, AC-15 |
| Q6 | **A.** Per-service enquiry links with the topic pre-selected, plus one closing button. | FR-11, AC-11. D-25 (WhatsApp button) is unused. |
| Q7 | **B.** One brief rise as each section scrolls in. It respects `prefers-reduced-motion`, keeps content visible without JavaScript and causes no layout shift. | FR-16, AC-23, AC-24 |
| Q7 note | **Site-wide animation is out of scope.** It is a follow-up feature, to be decided after the homepage preview is approved. It would cover marketing pages only, not forms, `/contact` or legal pages. | Section 6 |
| Q8 | **A.** Preview only, behind `HOMEPAGE_PREVIEW`. It goes live only when the owner is comfortable. | A-1, FR-18, AC-27 |
| Q9 | Infrastructure (CCTV, intercom, computers, servers, AMC and on-site work) is offered in **Tripura only**. Software & AI is offered **nationally (India) and globally, delivered remotely**. | F-13, FR-12, AC-03, AC-04, AC-06, AC-14, AC-16 |
| Q9a | **Yes.** Show "Based in Agartala, Tripura" in the About section, recorded in `companyData.js`. | D-41, FR-10, FR-12, AC-14 |
| Q10 | **Approved.** D-01 to D-25 approved. AMC = "annual maintenance contract". "Technology, Deliberately." is approved as a heading. Copy slots added in revision 2 are Draft until Gate B. | Section 5.3 |
| Q11 | **No homepage FAQ.** | Section 6 |

## 1. Goal

- **Visitor goal.** After the opening, the lower page tells a short story that visitors can see themselves in:
  1. Who this is for.
  2. What SAURIK IT does.
  3. How an engagement goes.
  4. What the visitor ends up with.
  5. Who is accountable.
  6. How to start.

  By the end, visitors know which service fits them and have an enquiry link with their topic already selected.
- **Business goal.** Finish the company-first homepage that FEAT-003 A1 started. Today the preview's lower half is the old, product-led homepage under a new top. It uses a different typeface and coverage wording the owner has since corrected. Replace the list of cards with a story that matches the new opening.
- **Success at owner review (preview phase).** In the built preview, the owner can confirm that:
  1. The lower half reads as one story, in the approved order.
  2. It looks like the same page as the opening.
  3. Every confirmed offering is one click away, either as its detail section or as a pre-selected enquiry.
  4. Every visible claim is supportable, including image content and captions, and geography follows Q9.
  5. The page ends with one clear invitation to describe a requirement.
- **After any rollout.** Compare service-link clicks and contact-page visits from the homepage over equal periods before and after, using the existing opt-in metrics. Set no numeric target until a baseline exists.

## 2. Audience and journeys

| Visitor | Need | Expected journey (preview) |
| --- | --- | --- |
| Home owner in Tripura wanting CCTV | Know SAURIK IT installs CCTV at homes, and enquire without a company name | In S-1, reads the "Homes in Tripura" group. In S-2, selects **For my home** on "CCTV and intercom installation". `/contact` opens with CCTV and residential pre-selected, and the company field is optional. |
| Shop, office or business owner in Tripura | Find CCTV, computers, servers or maintenance cover, with on-site work | Recognises the "Shops, offices and businesses in Tripura" group in S-1. Opens `/hardware#computers` or `/hardware#servers`, or requests a quote with the topic pre-selected. |
| Business anywhere in India or abroad needing software or AI | Confirm SAURIK IT works with them remotely, then find the right capability | Sees "Businesses across India and worldwide" in S-1, and "Delivered remotely…" on the Software & AI panel. Opens a `/software#<id>` section or **Discuss a software project**. Nothing on the page limits software to Tripura. |
| Visitor outside Tripura wanting infrastructure | Learn quickly that on-site work is Tripura only | Every infrastructure and on-site statement names Tripura. The software route stays open to them. |
| Visitor evaluating the company | Judge accountability and process | Reads S-3, S-4 and S-5, then opens `/about`. |
| Visitor ready to enquire | Start an enquiry without searching | In S-6, selects **Discuss your requirement** to open `/contact`. The page explains that it prepares a draft, which the visitor sends themselves. |
| Keyboard, screen-reader, reduced-motion or no-JavaScript visitor | Use every section | Headings are in order, focus is always visible, and all content is in the pre-rendered HTML and visible without motion. |

Failure and recovery journeys are in section 10.

## 3. Taxonomy of truth

### Verified facts (inspected in the repository on 2026-11-26)

- **F-1. Shared sections.** `src/pages/Home.jsx` renders `<HomepagePreview />` in place of the original hero and `#wedge-track` when the preview is enabled. Everything from `#service-paths` down is **shared JSX** between `/` and `/homepage-preview`.
- **F-2. Mismatched styles.** The opening uses `HomepagePreview.css` (scoped `.homepage-preview-opening`, Inter Variable, its own colour tokens, `.wrap` grid). The shared lower sections use Tailwind and the global base layer, which sets **Outfit** on `h1` to `h6`.
- **F-3. Hardcoded copy.** `servicePaths`, `regionalSectors`, the example, the company intro and the closing band are hardcoded in `Home.jsx`. Only `ProcessTimeline` reads data (`DELIVERY_PROCESS`).
- **F-4. Coverage wording.** The shared lower sections say "across Tripura and Northeast India" and "Engineered for Tripura and Northeast commercial workflows". `ON_SITE_SUPPORT.regions = ['Tripura']`. `chatContext.js` line 151 still says "Tripura and nearby Northeast areas".
- **F-5. Offerings.**
  - `HARDWARE_CATEGORIES`: CCTV (business and home routes), computers, and on-premise server installation and service (no hosting or rental).
  - `HARDWARE_CONFIRMED_OFFERINGS`: `amc` (`publishedTerms: null`) and `cctvIntercomInstallation`.
  - `/hardware` does not describe AMC or intercom.
  - `SOFTWARE_CAPABILITIES`: six capabilities in priority order. The agentic AI subtitle includes "scoped permissions and human review".
- **F-6. Networking.** `docs/requirements.md` says networking is "capable, not yet delivered — do not advertise on the homepage". Preview image HA-02 is a network rack. The approved revision-1 example step D-18 says "Review the existing camera and network setup" (this refers to the customer's existing setup and is not offered as a service).
- **F-7. Deep links.**
  - `/hardware` anchors: `#cctv`, `#computers`, `#servers`.
  - `/software` anchors: `#data-analytics`, `#generative-ai`, `#agentic-ai`, `#custom-apps`, `#web-design`, `#mobile-apps`.
  - `Contact.jsx` accepts topics including `cctv_residential`, `cctv_commercial`, `hardware_quote` and `custom_apps`.
  - There is no contact topic for AMC or intercom.
- **F-8. Opening claims.** "Why businesses choose SAURIK IT" shows the 48-working-hour commitment and "on-site in Tripura" (FEAT-003 C-11, AC-15).
- **F-9. Saurik Track.** It is removed from the preview body (A1 Q13). FEAT-003 AC-14 forbids "Saurik Track" and `/track/` links in the preview `<main>`.
- **F-10. Isolation.** FEAT-003 AC-20 and FEAT-005 AC-27 require `<main>` on `/` to match a recorded SHA-256 baseline, and the flag-off build to emit no preview output.
- **F-11. Release status.** FEAT-003 T-09 and T-27 are open. The FEAT-005 Gate C decision was preview-only.
- **F-12. Location.** "Agartala" appears in the original `/` hero and on the legal pages, but not in `companyData.js`. It is now owner-approved for the homepage (Q9a) and must be added to the data.
- **F-13. Geography.** Q9 (owner, 2026-11-26): infrastructure is Tripura only, and Software & AI covers India and worldwide, delivered remotely. The software half is **not yet recorded in `src/data/`**. `ON_SITE_SUPPORT` covers only the infrastructure half.
- **F-14. Existing images.**
  - HA-02 (`ha-02-network-rack`) and HA-03 (`ha-03-software-workflow`) are raster images served from `/homepage-preview-media`.
  - HA-03's alt text is "Desktop monitor showing an example invoice form". The scene resembles an invoicing product.
  - Neither image is an illustration or product-UI visual of the Q4 B kind.
- **F-15. Design guidance in design.md.**
  - "Alternating text and meaningful examples rather than identical cards".
  - Motion of about 150–220 ms.
  - "An honest text layout rather than stock portraits implying employees".
  - Real installation photos where available.

### Assumptions (low risk, reversible; the architect or designer may revise at Gate B)

- **A-1. Preview only.** All work stays behind `HOMEPAGE_PREVIEW` on `/homepage-preview`. `/` and every other route stay byte-identical.
- **A-2. Own markup.** The preview gets its own lower-section markup or a preview-only branch. Nothing shared with `/` changes what `/` renders.
- **A-3. Section ids.** S-2 keeps `id="service-paths"` and `id="service-paths-heading"`.
- **A-4. AMC link.** AMC links to `/contact?topic=hardware_quote`. New contact topics are out of scope.
- **A-5. Software action.** The software panel action keeps `/contact?topic=custom_apps`. The designer may propose `not_sure` at Gate B.
- **A-6. Shell unchanged.** The footer, header, WhatsApp control, AI launcher and FEAT-005 nudge stay as built.
- **A-7. Character set.** All copy uses characters in the Inter Variable latin subset, including the em dash.
- **A-8. No links in S-1.** S-1 sets the scene, and S-2 directly below carries the actions.
- **A-9. Search intent.** The homepage's primary search intent (SEO skill section 3.2) is "IT infrastructure services in Agartala / Tripura plus custom software & AI (India-wide)". The preview is `noindex`, so the metadata for `/` does not change in FEAT-006.
- **A-10. Images removed.** HA-02 and HA-03 are removed from the preview's lower page.
  - HA-02 implies networking.
  - HA-03 is a raster screenshot, not a Q4 B illustration or UI visual, and it resembles an invoicing product (Q5 A).
  - A generic designer-made "Example interface" visual replaces HA-03.
  - The owner can overrule this at Gate B.

### Remaining owner touchpoints

- **Gate B:** the design and plan, plus copy slots D-26 to D-43 (except D-41), which are reviewed with the mockups.
- **Owner decision (2026-11-26):** D-42 **accepted**. It replaces D-18 in S-4. HA-03 removal **confirmed** by the owner.

## 4. Current-state inventory below the hero

| # | Section | Live `/` | Preview | Issues | Fate |
| --- | --- | --- | --- | --- | --- |
| — | "Why businesses choose SAURIK IT" | No | Yes | None (FEAT-003 scope) | Unchanged |
| 1 | Supporting Service Paths (`#service-paths`), with images HA-02 and HA-03 | Yes | Yes | Product-led; Northeast wording; omits intercom and AMC; HA-02 implies networking; Outfit headings | Replace with **S-2**. Remove HA-02 and HA-03 (A-10). |
| 2 | Regional Operational Focus (four sectors) | Yes | Yes | Unrecorded sector experience; Northeast wording; Saurik Track use cases | Drop. Replaced by **S-1** "Who we work with" (Q1 B). |
| 3 | How work progresses | Yes | Yes | Style only | **S-3** |
| 4 | Illustrative example | Yes | Yes | Hardcoded; "network setup" wording | **S-4** |
| 5 | About SAURIK IT | Yes | Yes | Thin; no geography | **S-5**, with Q9 and Q9a facts |
| 6 | Closing enquiry band | Yes | Yes | Style only | **S-6** |

## 5. The lower page as a story (preview only)

### 5.1 Story arc and lineup

The page follows one arc: **your situation → what we do → how it goes → what you end up with → who is accountable → talk to us**.

- Each section has a short visible story label (an eyebrow) above its heading, so the sequence reads as one continuing story.
- The layout changes from section to section: scene groups, two service panels with visuals, an ordered timeline, a single diagrammed example, an editorial text block and a dark closing band. A single card grid is not repeated throughout.

| Beat | Section | Story label (Draft) | Rev. 1 id | Why here |
| --- | --- | --- | --- | --- |
| 1. Your situation | **S-1 Who we work with** | Who it's for (D-26) | new | **Placement rationale:** a story starts with the reader. Placed right after the opening's "why", S-1 lets each visitor recognise their own situation and its geography (infrastructure in Tripura; software across India and worldwide) before seeing the service detail. Each S-1 group maps onto an S-2 panel, so S-1 sets S-2 up without repeating its links. *Considered:* placing it after S-2. Rejected, because visitors would meet the geography split only after choosing a service. |
| 2. What we do | **S-2 Find the service you need** (`#service-paths`) | What we do (D-27) | L-1 | Q2 A |
| 3. How it goes | **S-3 How we work** | How it goes (D-28) | L-2 | Q2 A |
| 4. What you end up with | **S-4 Illustrative example** | What you end up with (D-29) | L-3 | Q2 A. The example's "Agreed output" step is the story's payoff. |
| 5. Who is accountable | **S-5 About SAURIK IT** | Who we are (D-30) | L-4 | Q2 A |
| 6. Talk to us | **S-6 Closing enquiry** | Talk to us (D-31) | L-5 | Q2 A |

### 5.2 Imagery (Q4: B now, C later)

**Now (type B):** designer-made, self-hosted illustrations and generic product-UI visuals. They are not photo-realistic, so nothing can be mistaken for a real SAURIK IT installation, client or staff member.

**Later (type C):** the owner's real installation and project photos replace or supplement a type B visual section by section, once consent is recorded.

**Not used:** stock photography (type A). Introducing it later would need a new owner decision.

| Section | Now: type B | Later: type C (when supplied with consent) |
| --- | --- | --- |
| S-1 Who we work with | Three simple scene illustrations: a home entrance with a camera and intercom panel; a shop or office desk with a computer; a browser or app window | Real home and business installation photos in Tripura |
| S-2 What we do | Infrastructure panel: line illustration of a camera, an intercom unit and a server. Software panel: a generic dashboard or workflow UI captioned "Example interface", with no client names and no numbers that read as results | Real installation or server-work photos (infrastructure panel) |
| S-3 How it goes | No image. The numbered four-stage timeline is the visual. | Optional real site-survey photo |
| S-4 What you end up with | A schematic diagram, labelled illustrative: cameras → recorder or server → permission-aware dashboard. **Never a photo**, because a photo would make a hypothetical example look like real work. | Not used unless a real, approved project replaces the example (a new Q3 decision) |
| S-5 Who we are | Text-only editorial layout | A real team or office photo, with the consent of everyone shown |
| S-6 Talk to us | No image (dark band) | Not needed |

**Constraints for every image** (FR-19, NFR-08, AC-25, AC-26):

1. **Register before use.** Every visual has an image-register entry recorded before it ships:
   - id
   - type (B or C)
   - source and author
   - licence or consent record
   - date
   - permitted use
   - section

   Type B is recorded as "original, SAURIK IT". Type C also records premises-owner permission and the consent of any person shown, plus confirmation that faces, number plates, screens with personal data, and location metadata have been removed or blurred. Commissioning external illustrators or photographers is a purchase and needs separate owner authorisation.
2. **No implied endorsement.**
   - No recognisable people shown as customers or staff, and no readable third-party brands or logos.
   - No identifiable premises in type B.
   - No network racks or cabling as the subject.
   - No cloud or hosting imagery for servers.
   - No Saurik Track, Arthos or chatbot screens.
   - Text inside a visual counts as copy and follows AC-15.
3. **Captions.**
   - Type B UI visuals carry the caption "Example interface".
   - The S-4 diagram sits under the illustrative label.
   - Type C images may carry "SAURIK IT installation, Tripura" only when the register records owner confirmation and consent.
4. **Alt text.**
   - Describe what the image shows in plain words, for example "Illustration of a home entrance with a CCTV camera and an intercom panel".
   - No keyword stuffing and no claims.
   - Use `alt=""` for purely decorative visuals.
5. **Performance.**
   - Self-hosted, with no new third-party origin.
   - Reserved dimensions and lazy loading.
   - Rasters (type C) use AVIF or WebP with a `srcset` at 480, 800 and 1200 px.
   - Size limits:

     | Asset | Limit |
     | --- | --- |
     | Each raster at 390 px, DPR 2 | 120 KB or less |
     | Each SVG | 30 KB or less |
     | All lower-section images at 390 px | 400 KB or less |

   - The LCP element stays a hero text element.

### 5.3 Copy table (SEO Write mode)

- **Slot ids.** Approved slots keep their revision-1 ids (D-01 to D-25). New slots are numbered D-26 to D-43 and stay **Draft** until Gate B, except D-41 (approved through Q9a).
- **Character counts.** "Chars" uses interpolated values ("SAURIK IT", "SAURIK IT Private Limited").
- **Intent codes.** "Infra" means infrastructure services in Tripura. "Software" means custom software and AI across India and worldwide. "Nav" and "trust" carry no search intent.

#### S-1 Who we work with

| Slot | Element | Copy | Chars | Primary intent | Fact source | Status |
| --- | --- | --- | --- | --- | --- | --- |
| D-26 | Story label | Who it's for | 12 | nav | Story framing | Approved (Gate B) |
| D-32 | H2 | Who we work with. | 17 | nav | Q1 B (the owner's section name) | Approved (Gate B) |
| D-33 | Intro | Whether you are protecting a home, running a shop or office, or building software for a growing business, here is where SAURIK IT fits. | 135 | infra + software | Q1 B; `COMPANY_INFO.shortName` | Approved (Gate B) |
| D-34 | H3 + line | **Homes in Tripura.** CCTV and intercom for your home, installed on-site in Tripura. You do not need a company name to enquire. | 17 + 105 | infra (home CCTV) | `cctvIntercomInstallation`; CCTV home route; `ON_SITE_SUPPORT`; CLAUDE.md (company name is optional for residential CCTV); Q9 | Approved, with Tripura wording amended for FEAT-007 AC-17 |
| D-35 | H3 + line | **Shops, offices and businesses in Tripura.** CCTV and intercom installation, computer sales and service, server installation and service, and AMC, on-site in Tripura. | 41 + 121 | infra (business) | `HARDWARE_CATEGORIES`; `HARDWARE_CONFIRMED_OFFERINGS`; `ON_SITE_SUPPORT`; Q9 | Approved, with Tripura wording amended for FEAT-007 AC-17 |
| D-36 | H3 + line | **Businesses across India and worldwide.** Software and AI, from data analytics and workflow automation to web and mobile apps, delivered remotely. | 37 + 104 | software | `SOFTWARE_CAPABILITIES`; Q9 | Approved (Gate B) |
#### S-2 Find the service you need (`#service-paths`)

| Slot | Element | Copy | Chars | Primary intent | Fact source | Status |
| --- | --- | --- | --- | --- | --- | --- |
| D-27 | Story label | What we do | 10 | nav | Story framing | Approved (Gate B) |
| D-01 | H2 | Find the service you need. | 26 | nav | — | **Approved** |
| D-02 | Intro | Choose a service to see how it works, or start an enquiry with your topic already selected. Scope, pricing and support terms are confirmed in your quotation. | 157 | nav | `WORKING_PRINCIPLES`, `BUYING_PROCESS` | **Approved** |
| D-03 | Panel label | IT Infrastructure | 17 | infra | FEAT-003 C-05 | **Approved** |
| D-37 | Panel coverage line | Installed and serviced on-site in Tripura. | 42 | infra | `ON_SITE_SUPPORT`; Q9 | Approved (Gate B) |
| D-04 | H3 + line + links | **CCTV and intercom installation.** For homes and businesses. The title links to `/hardware#cctv`. "For my home" links to `/contact?topic=cctv_residential` and "For my business" to `/contact?topic=cctv_commercial`. | 30 + 25 | infra (CCTV) | `cctvIntercomInstallation`; CCTV routes | **Approved** |
| D-39 | Accessible names for the D-04 links | "CCTV and intercom for my home: start an enquiry" / "CCTV and intercom for my business: start an enquiry" | 47 / 51 | — | NFR-02 | Approved (Gate B) |
| D-05 | H3 + line | **Computer sales and service.** Requirements, upgrades, diagnostics and setup. Links to `/hardware#computers`. | 26 + 46 | infra | `HARDWARE_CATEGORIES[computers]` | **Approved** |
| D-06 | H3 + line | **Server installation and service.** On-premise installation, configuration and servicing. Links to `/hardware#servers`. | 31 + 53 | infra | `HARDWARE_CATEGORIES[servers]` | **Approved** |
| D-07 | H3 + line | **AMC (annual maintenance contract).** Maintenance for your equipment, with terms agreed in your quotation. Links to `/contact?topic=hardware_quote`. | 33 + 68 | infra | `amc` (`publishedTerms: null`); Q10 (expansion confirmed) | **Approved** |
| D-08 | Panel action | Request a hardware quote. Links to `/contact?topic=hardware_quote`. | 24 | infra | Existing topic | **Approved** |
| D-09 | Panel label | Software & AI | 13 | software | FEAT-003 C-06 | **Approved** |
| D-38 | Panel coverage line | Delivered remotely for businesses across India and worldwide. | 61 | software | Q9 | Approved (Gate B) |
| D-10 | H3 + line ×6 | `SOFTWARE_CAPABILITIES[i].title` and `.subtitle`, in data order. Each links to `/software#<id>`. | data | software | `SOFTWARE_CAPABILITIES` | **Approved** |
| D-11 | Panel action | Discuss a software project. Links to `/contact?topic=custom_apps`. | 26 | software | Existing topic (A-5) | **Approved** |

#### S-3 How we work

| Slot | Element | Copy | Chars | Primary intent | Fact source | Status |
| --- | --- | --- | --- | --- | --- | --- |
| D-28 | Story label | How it goes | 11 | nav | Story framing | Approved (Gate B) |
| D-12 | H2 | From requirement to agreed handover. | 36 | trust | — | **Approved** |
| D-13 | Intro | The detail varies by engagement, but every conversation follows four stages, so responsibilities and outputs are clear. | 119 | trust | `DELIVERY_PROCESS` | **Approved** |
| D-14 | Ordered steps | 01 Understand, 02 Plan, 03 Deliver, 04 Support, each with its `description` and `output` | data | trust | `DELIVERY_PROCESS` | **Approved** |

#### S-4 Illustrative example

| Slot | Element | Copy | Chars | Primary intent | Fact source | Status |
| --- | --- | --- | --- | --- | --- | --- |
| D-29 | Story label | What you end up with | 20 | nav | Story framing | Approved (Gate B) |
| D-15 | Label | Illustrative example — not a client case study | 46 | — | Current label | **Approved** |
| D-16 | H2 | One requirement can involve both infrastructure and software. | 61 | infra + software | — | **Approved** |
| D-17 | Body | This hypothetical example shows the kind of scope we could discuss. It does not describe completed work or measured outcomes. | 125 | — | — | **Approved** |
| D-18 | Steps (Requirement / Possible scope / Agreed output) | "A multi-site operator wants to review security incidents and equipment status in one workflow." / "Review the existing camera and network setup, then define a permission-aware dashboard for event records and follow-up tasks." / "The quotation would identify selected equipment, software functions, access roles, delivery stages, and support terms." | 94 / 125 / 118 | — | Current copy | **Approved** |
| D-42 | *Replaces D-18* (owner accepted 2026-11-26) | "A business with several premises in Tripura wants to review security incidents and equipment status in one place." / "Review the existing cameras and recording equipment, then define a permission-aware dashboard for event records and follow-up tasks." / third step unchanged | 113 / 132 | — | Q9 (keeps the infrastructure part inside Tripura); F-6 (removes "network") | Approved (owner accepted D-42 on 2026-11-26; it replaces D-18). |

#### S-5 About SAURIK IT

| Slot | Element | Copy | Chars | Primary intent | Fact source | Status |
| --- | --- | --- | --- | --- | --- | --- |
| D-30 | Story label | Who we are | 10 | nav | Story framing | Approved (Gate B) |
| D-19 | H2 | Technology, Deliberately. | 25 | trust | `COMPANY_INFO.tagline`; Q10 | **Approved** |
| D-20 | Body | SAURIK IT Private Limited works across IT infrastructure and software. We start with your requirement, then agree the scope and terms with you before work begins. On-site support is available in Tripura. | 203 | infra + software | `COMPANY_INFO.name`; `WORKING_PRINCIPLES.scoping`; `ON_SITE_SUPPORT` | **Approved** |
| D-40 | Body, added sentence (Q9) | Software and AI projects are delivered remotely for businesses across India and worldwide. | 90 | software | Q9; new software-geography data (FR-12) | Approved (Gate B) |
| D-41 | Location line | Based in Agartala, Tripura. | 27 | infra (local) | Q9a; new `companyData.js` value (FR-12) | **Approved (Q9a)** |
| D-21 | Link | About SAURIK IT. Links to `/about`. | 15 | nav | — | **Approved** |

#### S-6 Closing enquiry

| Slot | Element | Copy | Chars | Primary intent | Fact source | Status |
| --- | --- | --- | --- | --- | --- | --- |
| D-31 | Story label | Talk to us | 10 | nav | Story framing | Approved (Gate B) |
| D-22 | H2 | Tell us what you need to install, build or service. | 51 | infra + software | — | **Approved** |
| D-23 | Body | Describe your requirement on the contact page. It prepares an email draft or a WhatsApp message with your topic included, and you send it yourself. | 147 | — | Smart Enquiry System (CLAUDE.md) | **Approved** |
| D-24 | Primary action | Discuss your requirement. Links to `/contact`. | 24 | nav | design.md | **Approved** |
| D-25 | Secondary WhatsApp action | — | — | — | — | **Unused** (Q6 A) |

#### Images

| Slot | Element | Copy | Chars | Primary intent | Fact source | Status |
| --- | --- | --- | --- | --- | --- | --- |
| D-43 | Alt text and captions for each type B visual | Written by the designer with the mockups, following section 5.2 items 3 and 4 | — | — | Image register | Approved (Gate B): the design.md section 8.2 text |

### 5.4 SEO notes

- **Terms deliberately not used in the new copy.** Copy written in revision 2 does not use:
  - "Northeast" or "Assam"
  - "networking" as an offering
  - "hosting", "rental" or "cloud"
  - "best", "leading", "trusted by", "24/7" or "guaranteed"
  - forecast-accuracy claims
  - counts or percentages
  - "on-site" outside Tripura

  Software copy never says "Tripura" (Q9).
- **"Network" in approved copy.** The approved D-18 contains "network setup". It refers to the customer's existing setup, not an offered service. D-42 offers wording without it.
- **"Agartala".** It is approved (Q9a) and appears once, in S-5. That is a legitimate local signal for infrastructure intent.
- **Cannibalisation.** The homepage summarises and links to the pages that own each intent (`/hardware#…`, `/software#…`). It does not compete with `/services/cctv-installation` for "CCTV installation Agartala".
- **Anchor text.** Detail links use service names. The repeated "For my home" and "For my business" links get distinct accessible names (D-39).
- **Metadata.** The preview stays `noindex` with a canonical of `/`. The `/` title and description do not change in FEAT-006. Before any rollout, review `PAGE_METADATA['/']` against the Q9 split as a follow-up.
- **Headings.** The page keeps one `h1` (in the opening) and six descriptive `h2`s. Story labels are not headings.

## 6. Scope

### In scope (flag-on preview build only)

- Replace preview inventory rows 1–6 with S-1 to S-6, in story order, with story labels and varied section layouts.
- Restyle the lower sections in the opening's visual language: Inter Variable, the preview colour tokens, `.wrap`, division accents with text labels, and the FEAT-003 focus ring.
- Move all lower-section strings into `src/data/`.
- Add the Q9 software-geography data and the Q9a location (Agartala, Tripura) to `src/data/`. The location goes in `companyData.js`.
- Remove Northeast, networking-as-offering and product wording, the sector section, and images HA-02 and HA-03 (A-10).
- Add one brief rise per section on scroll-in (Q7 B), as progressive enhancement.
- Use type B visuals made by the designer (SVG or CSS illustrations and generic UI visuals) in the sections listed in section 5.2. Integrate owner-supplied type C photos whenever they arrive with consent records.
- Keep an image register for every visual.
- Make sure every section works without JavaScript, with reduced motion, with the font blocked, and when images fail to load.

### Out of scope or deferred

- **Pages outside the preview.** The live `/` and every other route stay unchanged until the owner authorises a rollout (FEAT-003 T-09).
- **Other features' parts of the homepage.** The hero, division cards, strip and "Why businesses choose SAURIK IT" (FEAT-003). The living background and nudge (FEAT-005).
- **Site-wide scroll animation.** This is a follow-up feature, to be decided after the homepage preview is approved. It would cover marketing pages only, not forms, `/contact` or legal pages.
- **Homepage FAQ** (Q11: no). **Products row** (Q5 A). **Stock photography** (Q4).
- **Shared chrome.** Header, footer, WhatsApp control and AI launcher.
- **Other pages' content.** `/hardware`, `/software`, `/about` and `/contact`, including AMC and intercom on `/hardware` and new contact topics.
- **Northeast wording elsewhere.** Correcting it on `/`, in `chatContext.js` and on other pages, plus a Q9 review of the `/` metadata. Both need a separate content and SEO audit before rollout.
- **Purchased imagery.** Commissioning illustrators or photographers, or buying stock licences, needs separate authorisation.
- **Release and measurement.** New analytics events, A/B setup, production rollout and deployment.
- **FEAT-004** (site-wide design system).

## 7. Functional requirements

| ID | Priority | Requirement |
| --- | --- | --- |
| FR-01 | Must | On flag-on `/homepage-preview`, render S-1 to S-6 in story order, after "Why businesses choose SAURIK IT" and before the footer. Each section has exactly one `h2`, and titled items inside it use `h3`. |
| FR-02 | Must | Each section shows its story label (D-26 to D-31, as confirmed at Gate B) as visible non-heading text before its `h2`. Sections do not all share one card-grid layout; Gate B sets the layout of each. |
| FR-03 | Must | S-1 shows three audience groups (D-34, D-35, D-36), each titled with an `h3`. The two infrastructure groups name Tripura. The software group names India, worldwide and remote delivery. S-1 names no client, industry or sector. It contains no numbers, does not say SAURIK IT has worked with anyone, and has no links. |
| FR-04 | Must | S-2 keeps `id="service-paths"` and `id="service-paths-heading"`. It has two panels: IT Infrastructure first, then Software & AI. Each panel has its text label, its accent (`#2456A6` and `#087F72` respectively) and its coverage line (D-37 and D-38 respectively). |
| FR-05 | Must | The infrastructure panel lists exactly D-04 to D-07. The CCTV item has separate links for home and business enquiries. The server item says installation and service only. The AMC item states no terms and links to an enquiry. |
| FR-06 | Must | The software panel lists the six `SOFTWARE_CAPABILITIES` in data order, with their text taken from the data, each linking to `/software#<id>`. |
| FR-07 | Must | Every `/contact?topic=` link uses a topic id that `Contact.jsx` already accepts. |
| FR-08 | Must | S-3 renders the four `DELIVERY_PROCESS` steps as an ordered list. Each step shows its number, name, description and output. |
| FR-09 | Must | S-4 shows the D-15 label above its `h2`, the D-17 body, and the D-18 steps (D-42 replaces D-18; owner accepted 2026-11-26). Any S-4 visual is a diagram or illustration, never a photo. |
| FR-10 | Must | S-5 renders the D-19 heading, the D-20 and D-40 body, the D-41 location and the `/about` link. The legal name comes from `COMPANY_INFO.name`, the Tripura facts from `ON_SITE_SUPPORT` and the location value, and the software geography from the FR-12 export. |
| FR-11 | Must | S-6 renders D-22 to D-24, with one action that links to `/contact`. The lower sections contain no WhatsApp link (Q6 A). |
| FR-12 | Must | **Geography data and rules (Q9, Q9a).** Add to `src/data/`: (a) the company location "Agartala, Tripura" in `companyData.js`, with source "FEAT-006 Q9a"; (b) the software geography (India and worldwide, delivered remotely), with source "FEAT-006 Q9". The architect names the exports. In the lower sections, "on-site" appears only in infrastructure statements that also name Tripura. Software statements never name Tripura, never say "on-site", and never imply offices or a presence outside Tripura. |
| FR-13 | Must | Every lower-section string comes from `src/data/`: labels, headings, intros, lines, link text, accessible names, captions and alt text. Offerings, process steps and company facts are derived from the existing exports, not retyped. |
| FR-14 | Must | The lower sections contain no Saurik Track, Arthos or AI chatbot product names, and no `/track`, `/arthos` or `/ai-chatbot` links. |
| FR-15 | Must | The Regional Operational Focus section is absent from the preview. |
| FR-16 | Must | **Motion (Q7 B).** When a section enters the viewport after the page has loaded, it rises once. Only `transform` animates: an offset of at most 24 px, for at most 220 ms. Opacity stays at 1. Sections already in view at load do not animate. Only JavaScript applies the offset start state, and only after it confirms that motion is allowed and that `IntersectionObserver` is available. Nothing animates under `prefers-reduced-motion: reduce`. The motion causes no layout shift. |
| FR-17 | Must | All sections are in the pre-rendered HTML and can be read and navigated without JavaScript. |
| FR-18 | Must | `/` and every other route are unchanged. The flag-off build emits no preview output. The preview's `noindex`, its canonical of `/`, its sitemap exclusion and its metrics exclusion are unchanged. |
| FR-19 | Must | **Imagery (Q4).** Only type B visuals now, and type C photos once consent is recorded. Every visual has a register entry before it ships and follows the caption, alt-text, endorsement and performance rules in section 5.2. HA-02 and HA-03 are not used. Any section stays complete if its visual is missing. |
| FR-20 | Should | Extend `npm.cmd test` to cover FR-07, FR-12, FR-13, FR-14, the AC-15 banned list, and the required fields of the image register. |

## 8. Non-functional requirements

| ID | Requirement |
| --- | --- |
| NFR-01 Visual continuity | Use the Inter Variable font stack and the preview colour tokens: ink `#12283e`, muted `#4d6071`, line `#dce4e9`, canvas `#f7f9f8`. Use the `.wrap` widths and the FEAT-003 focus ring. Do not use Outfit. Section spacing follows design.md (80–96 px on desktop, 48–56 px on mobile) unless the designer changes it at Gate B. |
| NFR-02 Accessibility | Meet WCAG 2.2 AA. One `h1` and no skipped heading levels. Visible focus. Touch targets of at least 44 px. Contrast of at least 4.5:1 for normal text, and 3:1 for large text and accents. Tab order follows reading order. No horizontal overflow at 360, 390, 768, 1024 or 1440 px. The division is shown in text as well as colour. Links that repeat the same visible text have distinct accessible names. |
| NFR-03 Performance | The LCP element stays hero text. Median LCP is at most 100 ms above the pre-change baseline under the FEAT-005 TC-08 conditions. CLS is 0.01 or less. No new npm dependency and no new third-party origin. |
| NFR-04 Resilience | With JavaScript off, reduced motion on, the font blocked or images failing, everything stays readable and every link still works. |
| NFR-05 Truthfulness | No fabricated metrics, clients, logos, testimonials, certifications, badges, warranties or response times. The 48-hour commitment appears only in the opening. No infrastructure coverage beyond Tripura. Software is not restricted to Tripura. No offices outside Tripura. No networking, hosting or rental offered. No promise of forecast accuracy. Agentic AI copy shows scoped permissions and human review. Enquiry copy says a draft is prepared. Images and captions follow the same rules. |
| NFR-06 Isolation | `npm.cmd test` and `npm.cmd run build` exit with code 0. The default build pre-renders 17 routes. The FEAT-003 and FEAT-005 criteria still pass. |
| NFR-07 Font subset | All copy uses characters in `InterVariable-latin.woff2`. |
| NFR-08 Images | Images are self-hosted, with reserved dimensions and lazy loading. Each raster is at most 120 KB at 390 px and DPR 2. Each SVG is at most 30 KB. All lower-section images together are at most 400 KB at 390 px. The licence or consent is recorded before use. |
| NFR-09 Motion | Motion lasts about 150–220 ms (design.md) and plays once per section per page load. It never controls whether content is visible, and it never plays under reduced motion. |

## 9. Acceptance criteria

**Test conditions.** Test on the locally served **flag-on production build** at `/homepage-preview` at 360×640, 390×844, 768×1024, 1024×768 and 1440×900, unless an AC says otherwise.

**Terms.**
- **Lower sections:** everything inside `<main>` after "Why businesses choose SAURIK IT".
- **Text oracles:** Approved slots are the expected text. Draft slots are the expected text until the owner confirms or edits them at Gate B; QA then updates its test cases to the confirmed text.

### US-01 Read the lower page as one story

**As a** visitor scrolling past the opening, **I want** the page to continue as one story about my situation, **so that** I can see what I would be getting into.

| AC | Given | When | Then |
| --- | --- | --- | --- |
| AC-01 | The preview is loaded | The lower sections are inspected | Exactly six sections. The `h2` texts in DOM order are D-32, D-01, D-12, D-16, D-19 and D-22. Each section has exactly one `h2`, and the footer follows the last section. |
| AC-02 | The preview is loaded | The story labels are inspected | The D-26 to D-31 labels are visible, in order. Each label comes before its section's `h2` in the DOM and is not an `h1`–`h6` element. |
| AC-03 | The preview is loaded | S-1 is inspected | 1. S-1 has three `h3` groups showing the D-34, D-35 and D-36 titles and lines.<br>2. Groups 1 and 2 contain "Tripura".<br>3. Group 3 contains "India", "worldwide" and "remotely", and contains neither "Tripura" nor "on-site".<br>4. S-1 contains no `a` element and no digit.<br>5. S-1 contains none of: "clients", "customers include", "worked with", "trusted", "rubber", "bamboo", "tea", "pharma", "healthcare", "FMCG". |

### US-02 Find a specific service

**As a** visitor who knows what I need, **I want** to see each service by name, **so that** I can open its details or start an enquiry.

| AC | Given | When | Then |
| --- | --- | --- | --- |
| AC-04 | The preview is loaded | `#service-paths` is inspected | 1. It contains `#service-paths-heading` with the text "Find the service you need.".<br>2. Its two panels appear in DOM order: first "IT Infrastructure", then "Software & AI", both as visible text.<br>3. The accents compute to `#2456A6` and `#087F72`.<br>4. The panels show the D-37 and D-38 coverage lines. |
| AC-05 | The preview is loaded | The infrastructure panel is inspected | 1. It lists exactly four items, with the D-04 to D-07 titles and lines.<br>2. The item links resolve to `/hardware#cctv`, `/contact?topic=cctv_residential`, `/contact?topic=cctv_commercial`, `/hardware#computers`, `/hardware#servers` and `/contact?topic=hardware_quote`.<br>3. The panel action "Request a hardware quote" links to `/contact?topic=hardware_quote`. |
| AC-06 | The preview is loaded | The software panel is inspected | 1. It lists six items whose titles and subtitles equal `SOFTWARE_CAPABILITIES[i].title` and `.subtitle`, in data order.<br>2. Each item links to `/software#<id>`.<br>3. The agentic AI item contains "scoped permissions" and "human review".<br>4. The action "Discuss a software project" links to `/contact?topic=custom_apps`, or to the destination chosen at Gate B.<br>5. The panel contains neither "Tripura" nor "on-site". |
| AC-07 | The preview is loaded | Each S-2 detail link is activated, once with a mouse and once with Enter | The destination page opens, and the element with the linked id exists and is scrolled into view. No link has a trailing slash before the `#`. |

### US-03 Start a pre-selected enquiry

**As a** visitor who is ready to ask about a service, **I want** the contact page to open with my topic already selected, **so that** I can start my enquiry without choosing it again.

| AC | Given | When | Then |
| --- | --- | --- | --- |
| AC-08 | The preview is loaded | "For my home" is activated | `/contact?topic=cctv_residential` opens with CCTV and residential selected. A draft can be prepared with the company field left empty. |
| AC-09 | The preview is loaded | "For my business" is activated | `/contact?topic=cctv_commercial` opens with CCTV and commercial selected. |
| AC-10 | The source tree and the built preview are available | Every lower-section `href` that starts with `/contact?topic=` is collected | Every topic value is one that `Contact.jsx` accepts, and opening each link pre-selects that topic. |
| AC-11 | The preview is loaded | The S-6 action is activated, once with a mouse and once with Enter | 1. `/contact` opens.<br>2. S-6 is the only lower section with an action that links to bare `/contact`.<br>3. The S-6 body says the contact page prepares a draft that the visitor sends.<br>4. The lower sections contain no `wa.me` link.<br>5. The lower sections contain none of: "enquiry sent", "enquiry received", "message sent", "we will respond within", "we'll get back". |

### US-04 Understand how the work goes, what I get and who is accountable

**As a** visitor evaluating SAURIK IT, **I want** to see how an engagement runs, what it produces and who is behind it, **so that** I can decide whether to enquire.

| AC | Given | When | Then |
| --- | --- | --- | --- |
| AC-12 | The preview is loaded | S-3 is inspected | It contains an `ol` with four `li`. Each `li` shows the step number, name, description and output of its `DELIVERY_PROCESS` entry, and the text matches the data. |
| AC-13 | The preview is loaded | S-4 is inspected | 1. The D-15 label is visible above the `h2`.<br>2. The D-17 body is shown.<br>3. The three steps match D-42 (owner accepted 2026-11-26).<br>4. S-4 contains no client name, logo, quote or number.<br>5. Any S-4 visual is SVG or CSS, or is registered as type B; none is a raster photo. |
| AC-14 | The preview is loaded | S-5 is inspected | 1. The `h2` is "Technology, Deliberately.".<br>2. The text contains "SAURIK IT Private Limited", D-20 and D-40.<br>3. The text "Based in Agartala, Tripura." is visible and equals the `companyData.js` value.<br>4. The sentence that contains "On-site" also contains "Tripura".<br>5. The D-40 sentence contains "India", "worldwide" and "remotely".<br>6. A link to `/about` opens the About page. |

### US-05 Truthful, consistent claims

**As a** visitor deciding whether to trust SAURIK IT, **I want** every claim on the page to be true and consistent, **so that** I am not misled about coverage, services or results.

| AC | Given | When | Then |
| --- | --- | --- | --- |
| AC-15 | The built preview HTML and the hydrated page | The lower sections' visible text, `alt` text, captions and accessible names are searched case-insensitively | 1. None of these terms appear: "Northeast", "North-East", "Assam", "networking", "networks", "structured cabling", "hosting", "rental", "cloud", "24/7", "guarantee", "accuracy", "accurate", "testimonial", "certified", "authorised", "authorized", "trusted by", "happy clients", "our clients", "years of experience", "best", "leading", "branch", "our office", "Saurik Track", "Arthos", "AI Chatbot", "48 working hours".<br>2. No "%" sign appears, and no digit is immediately followed by "+".<br>3. There is no `a[href*="/track"]`, `a[href*="/arthos"]` or `a[href*="/ai-chatbot"]`.<br>4. There is no emoji.<br>5. "Network" does not appear anywhere in the lower sections (D-42 replaces D-18; owner accepted 2026-11-26). |
| AC-16 | The built preview | Every lower-section text node containing "on-site", "Tripura", "India" or "worldwide" is collected with its nearest group, panel or sentence | 1. "On-site" appears only in S-1 groups 1–2, the infrastructure panel, or the S-5 D-20 sentence, and in each case the same group, panel or sentence also contains "Tripura".<br>2. "India" and "worldwide" appear only in S-1 group 3, the software panel, or the D-40 sentence.<br>3. No software item, line or action contains "Tripura" or "on-site". |
| AC-17 | The source tree | `npm.cmd test` runs | An automated check confirms that:<br>1. Every lower-section string (FR-13) comes from `src/data/` and none is a JSX literal.<br>2. Item titles are read from `HARDWARE_CATEGORIES`, `HARDWARE_CONFIRMED_OFFERINGS` and `SOFTWARE_CAPABILITIES`, and steps from `DELIVERY_PROCESS`.<br>3. The location export exists with "Agartala" and source "FEAT-006 Q9a".<br>4. The software-geography export exists with source "FEAT-006 Q9".<br>The check passes with the flag on and with it off. |
| AC-18 | The preview is loaded | The server and AMC items are inspected | 1. The server item says "installation" and "service" or "servicing", and does not say "sale", "hosting", "rental" or "cloud".<br>2. The AMC item reads "AMC (annual maintenance contract)".<br>3. The AMC item states no duration, price, visit count, response time or coverage term. |
| AC-19 | The preview is loaded | The preview `<main>` is searched | None of these appear: "Regional Operational Focus", "Rubber & Bamboo", "Tea & Agro-Horticulture", "FMCG & Wholesale", "Healthcare & Pharma". |

### US-06 Looks like one page, moves gently, works for everyone

**As a** visitor on any device, input method or setting, **I want** the lower page to match the opening and stay usable, **so that** I can read and act on every section.

| AC | Given | When | Then |
| --- | --- | --- | --- |
| AC-20 | The preview, at each width | The computed styles of every lower `h2` and `h3`, a story label and a body paragraph are read | 1. `font-family` starts with "Inter Variable" (no Outfit).<br>2. The page background is `#f7f9f8`.<br>3. The left edge of every lower `h2` equals the left edge of the `h1` and the header logo: 16, 16, 24, 32 and 112 px at the five widths, in order. |
| AC-21 | The preview, at each width | The visitor tabs and scrolls through the lower sections | 1. Tab order follows reading order.<br>2. Every link has a visible focus ring with at least 3:1 contrast, and a target at least 44 px tall.<br>3. `scrollWidth − innerWidth` is 0.<br>4. There is exactly one `h1` and no skipped heading level.<br>5. Text contrast is at least 4.5:1 (3:1 for large text), including on the S-6 dark band, in captions, and next to visuals.<br>6. The D-04 links expose the D-39 accessible names. |
| AC-22 | The preview, at each width, with each lower-section action scrolled to the middle of the viewport | The action's bounding box is compared with the floating WhatsApp control and the AI launcher | The action intersects neither. |
| AC-23 | JavaScript disabled, `prefers-reduced-motion: reduce` emulated, or `InterVariable-latin.woff2` blocked | The preview is loaded at 360 and 1440 px and scrolled to the end | 1. From first paint, every lower section is at full opacity with `transform: none`.<br>2. All links work.<br>3. Under reduced motion, `document.getAnimations()` on the lower sections stays empty.<br>4. With JavaScript disabled, the pre-rendered HTML has no class or inline style that offsets or hides a lower section.<br>5. With the font blocked, the text stays readable and nothing overflows. |
| AC-24 | Motion allowed and JavaScript on, page loaded at the top | The visitor scrolls through each section | 1. Each section that enters the viewport after load plays one animation that changes only `transform`: offset of 24 px or less, duration of 220 ms or less, opacity staying at 1.<br>2. Scrolling back and forth does not replay it.<br>3. Sections in view at load (for example after a reload mid-page) do not animate.<br>4. `getAnimations()` for a section is empty 1 s after it enters.<br>5. CLS over the full scroll is 0.01 or less. |
| AC-25 | The preview is loaded | Each lower-section image and inline SVG illustration is checked against the image register | 1. Each has a register entry with: id, type (B or C), source, author, licence or consent record, date, permitted use and section.<br>2. Each has `width` and `height` or a reserved aspect ratio. Rasters also use `loading="lazy"` and `decoding="async"`.<br>3. Each has descriptive `alt`, or `alt=""` if decorative.<br>4. Type B UI visuals show the caption "Example interface".<br>5. Type C images are captioned as authentic only if the register records owner confirmation and consent.<br>6. S-5 and S-6 contain no visual unless it is type C. S-4 contains no raster photo.<br>7. `ha-02-network-rack` and `ha-03-software-workflow` are not requested.<br>8. When images are blocked, the reserved space remains and CLS stays at 0.01 or less. |
| AC-26 | The preview at 390×844, DPR 2, cache disabled | The network log is read on load and again after scrolling to the end | 1. No lower-section image is requested before the visitor scrolls.<br>2. Every image is served from the site's own origin.<br>3. Each raster is 120 KB or less, each SVG file is 30 KB or less, and all lower-section images together are 400 KB or less. |

### US-07 Isolation and performance

**As** the site owner, **I want** this preview work to leave the live site untouched and keep the page fast, **so that** I can review it safely before deciding on a release.

| AC | Given | When | Then |
| --- | --- | --- | --- |
| AC-27 | Pre-change and post-change builds, with the flag on and with it off | `<main>` on `/` and on every other default route is hashed | 1. Every SHA-256 matches the baseline recorded before the change.<br>2. The flag-off `dist/` contains no preview output.<br>3. The preview's `noindex`, canonical, sitemap exclusion and metrics exclusion are unchanged.<br>4. `npm.cmd test` and `npm.cmd run build` exit with code 0, and the default build pre-renders 17 routes. |
| AC-28 | Pre-change and post-change preview builds | Each is measured 5 times under the FEAT-005 TC-08 conditions | 1. In every run, the LCP element is hero text.<br>2. The post-change median LCP is no more than 100 ms above the pre-change median.<br>3. CLS is 0.01 or less in every run.<br>4. The dependencies in `package.json` are unchanged.<br>5. No new third-party origin is requested. |
| AC-29 | The post-change preview build | The FEAT-003 AC-09 to AC-21 checks and the body-related FEAT-005 test cases are re-run | They still pass, in particular FEAT-003 AC-14, AC-15 and AC-18. The FEAT-005 nudge never covers the hero actions or cards. |

**Total: 29 acceptance criteria (AC-01 to AC-29).** The D-42 variant is resolved: the owner accepted D-42 on 2026-11-26, so AC-13 and AC-15 use D-42. The Draft text oracles are updated once Gate B confirms the copy.

**Changes from revision 1:**

| Revision 1 | Revision 2 |
| --- | --- |
| AC-01 | AC-01 |
| AC-02 to AC-05 | AC-04 to AC-07 |
| AC-06 to AC-09 | AC-08 to AC-11 |
| AC-10 | Folded into AC-11 (Q6 A) |
| AC-11 to AC-13 | AC-12 to AC-14 |
| AC-14 | AC-15 |
| AC-15 to AC-17 | AC-17 to AC-19 |
| AC-18 to AC-21 | AC-20 to AC-23 |
| AC-22 | AC-24 (now Q7 B) |
| AC-23 | AC-25 (now Q4 B/C) |
| AC-24 to AC-26 | AC-27 to AC-29 |
| — | New: AC-02, AC-03, AC-16, AC-26 |

## 10. Failure and recovery paths

- **JavaScript fails or is disabled.** The pre-rendered HTML is the final state. It contains no motion start state (AC-23).
- **`IntersectionObserver` is missing, or a script errors mid-scroll.** Sections stay in their final state, because the start offset is applied only after the support check passes (FR-16).
- **Reduced motion or a failed font load.** Nothing animates, and the fallback font stays readable (AC-23).
- **An image fails, is withheld, or has no register entry.** The reserved space and alt text keep the layout stable. An image without a register entry does not ship, and the section is complete without it (AC-25).
- **A real photo arrives without consent.** It is not used, and the type B visual stays.
- **A visitor outside Tripura wants infrastructure.** The page states the Tripura-only coverage plainly. They can still enquire, and no promise is made.
- **A stale contact topic or a renamed anchor.** Caught by AC-10 and AC-07.
- **A claim is withdrawn later.** The copy comes from `src/data/`, so the AC-17 check fails if a required value is missing. The page never shows an empty item.
- **The floating controls overlap a call to action.** Caught by AC-22.

## 11. Risks

| ID | Risk | Mitigation |
| --- | --- | --- |
| R-1 | The lower sections are shared JSX with `/`. | A-2, AC-27 |
| R-2 | S-1 and S-2 could feel repetitive. | S-1 is about the visitor and has no links. S-2 is about the services and carries all the links. Each gets a distinct layout (FR-02). |
| R-3 | AMC and intercom are not described on `/hardware`. | AMC links straight to a quote. A follow-up change to `/hardware` is recommended. |
| R-4 | The page has little proof without real projects. | Use the story structure and the verified process. Type C photos are the next step. No fabricated proof. |
| R-5 | Type B illustrations take design effort, and their quality may vary. | Keep a simple line style with the division accents, show them in the Gate B mockups, and ship any section without a visual if its visual is not ready. |
| R-6 | Six sections and about 14 links make a long mobile scroll and tab order. | S-1 has no links, link names are clear (AC-21), and S-1 and S-3 stay compact on mobile. |
| R-7 | Northeast wording remains on `/` and in `chatContext.js`, and the `/` metadata predates Q9. | A content and SEO audit before rollout (out of scope here). |
| R-8 | FEAT-003 and FEAT-005 are still open in the same files. | AC-29, T-02 |
| R-9 | Scroll motion could hide content or shift the layout. | FR-16, AC-23, AC-24 |
| R-10 | The approved D-18 example uses "multi-site operator" and "network setup". Read alongside Q9, it could suggest infrastructure work outside Tripura or networking as an offering. | Closed 2026-11-26: owner accepted D-42. |
| R-11 | Removing HA-03 (A-10) is a planner inference from Q4 B and Q5 A, not an explicit owner instruction. | Closed 2026-11-26: owner confirmed removing HA-03. |

## Gate B handoff

- **Solution Architect (stage 2, lead).** Write `technical-design.md`, `plan.md` and the build tasks in `task.md`, plus an ADR-005 addendum if needed. Cover:
  - Preview-only lower sections that leave `/` unchanged (A-2, R-1).
  - The data module layout, including the location export in `companyData.js` and the software-geography export (FR-12, FR-13).
  - The progressive-enhancement motion approach (FR-16).
  - Where the image register lives and the automated checks for it (FR-19, FR-20).
  - Pre-change baselines (T-02).
- **UI/UX Designer (stage 2).** Produce mockups at 360, 390, 768, 1024 and 1440 px for S-1 to S-6 as a story. Cover:
  - Varied layouts and story labels.
  - The type B visuals listed in section 5.2, with alt text and captions (D-43) and register entries.
  - S-2 link grouping.
  - Contrast on the dark band.
  - Focus and hover states.
  - The scroll-in rise and its reduced-motion state.

  Present Draft copy slots D-26 to D-40, D-42 and D-43 (D-41 is already approved) in context for owner confirmation.
- **Owner at Gate B.** Approve the design and plan, confirm the Draft copy slots, (D-42 accepted and HA-03 removal confirmed on 2026-11-26).
- **QA (stage 3).** Write TC-XX for AC-01 to AC-29 from this spec alone, before the build starts, and update the text oracles once Gate B confirms the copy.
- **Developer (stage 4).** Start only after Gate B and T-02.

---

## Amendment V1 — S-6 background video (Approved at Gate A, 2026-11-26)

**Status:** **Draft for owner review (Gate A).** Nothing in this amendment is approved. Until the owner approves it, the base spec above (revision 2, Gates A and B) stays the contract, including section 5.2 ("S-6: no image") and AC-25 item 6.
**Role:** Product Planner, 2026-11-26.
**Owner brief (2026-11-26):** "In this banner can we add a background video?" The owner supplied a video and approved drafting this amendment ("yes do that").
**Applies to:** the S-6 "Talk to us" closing band on flag-on `/homepage-preview` only.

### V1.1 Goal

- **Visitor goal.** The closing band feels alive and finished without making the closing invitation harder to read, slower to load or harder to use. The **Discuss your requirement** button stays the visual focus of the band.
- **Business goal.** Give the last beat of the story ("Talk to us") the distinctive ending the owner asked for, using an owner-supplied asset, at no cost to accessibility, truthfulness or page performance.
- **Success at owner review (preview).** In the built preview, the owner can confirm that:
  1. The video plays behind S-6 at tablet and desktop widths, and the text and button stay easy to read at every moment of the loop.
  2. Phones, data-saver and reduced-motion visitors get a still image (or the current gradient) and download no video.
  3. A visitor can pause the video, and the choice is remembered.
  4. Nothing else on `/homepage-preview`, and nothing on `/` or any other route, changes.

### V1.2 Taxonomy of truth

**Verified facts**

| ID | Fact | How verified |
| --- | --- | --- |
| V-F1 | Source file `docs/homepage-lower/assests/gemini_generated_video_9056f30e.mp4` (7,850,893 B). The folder name `assests` is as the owner created it. | Coordinator; size re-checked by the planner, 2026-11-26 |
| V-F2 | The source is AI-generated with Google Gemini: an abstract, glowing, fibre-optic-style strand network on a dark background, with no people, premises, brands or text. Original: 10 s, 1280×720, 24 fps, with an audio track and a visible Gemini sparkle watermark at the bottom right. An invisible SynthID watermark remains in all derived files. | Coordinator. The planner viewed the JPEG poster and agrees with the content description. Stream properties were not re-checked by the planner (no `ffprobe` available). |
| V-F3 | Web files in `docs/homepage-lower/assests/web/`: `closing-band-1280x400.webm` (1,541,767 B, VP9) and `closing-band-1280x400.mp4` (1,582,885 B, H.264, faststart). Both are a 19.92 s seamless ping-pong loop with no audio, cropped to 1280×400 (removing the visible watermark), darkened about 5%, saturation 0.85, light blur. Posters: `closing-band-poster-1280x400.webp` (13,848 B) and `.jpg` (24,257 B). | Coordinator; all four sizes re-checked by the planner |
| V-F4 | Mid-loop the strands brighten and reach toward the left of the frame, where the S-6 label, `h2` and body sit (design.md 4.6). In the poster, the bright cluster is at the right edge, behind where the button sits at ≥1024 px. | Coordinator; poster viewed by the planner |
| V-F5 | The poster's background is near-black, not the band's ink `#12283e`. | Planner, visual inspection (not measured) |
| V-F6 | The files are **not** in `public/` yet. The coordinator will not copy them until the build stage. | Coordinator |
| V-F7 | The current lower page adds about 12.2 KB gzip against its 20 KB budget. The video needs a separate budget. | Coordinator |
| V-F8 | Base rules this touches: section 5.2 says S-6 has "No image (dark band)"; AC-25 item 6 allows no S-6 visual unless type C; section 5.2 item 2 bans "network racks or cabling as the subject"; type B is defined as designer-made and registered as "original, SAURIK IT"; FR-16 and NFR-09 allow one brief rise per section only; the Gate A Q7 note puts site-wide animation out of scope; CLAUDE.md says "Keep animation brief". | spec.md, CLAUDE.md |
| V-F9 | FEAT-005 precedent: the owner approved an endless background drift on the preview hero **with** a visible, keyboard-operable "Pause background animation" toggle (`aria-pressed`), remembered in this browser (`localStorage` key `living-background`), paused off-screen and when the tab is hidden, and hidden under reduced motion, forced colours and print. | `docs/living-site/spec.md` FR-03, FR-05, AC-07; `docs/living-site/design.md`; `docs/living-site/technical-design.md` |
| V-F10 | Gate B G-4: only the S-6 action carries `data-nudge-avoid`. The FEAT-005 nudge already avoids every `[data-nudge-avoid]` element, its own background toggle and the WhatsApp launcher. | task.md T-05; technical-design.md (verified-facts table) |
| V-F11 | Files in `public/` are copied into **every** build, including flag-off, but FR-18 and AC-27 item 2 require the flag-off `dist/` to contain no preview output. | Vite convention; FR-18, AC-27 |

**Assumptions** (the architect or designer may revise; reversible)

- **V-A1.** Only one file is fetched per page view: the WebM where VP9 is supported, otherwise the MP4.
- **V-A2.** The band is not an LCP candidate on a normal load from the top, because it is far below the fold at every spec width.
- **V-A3.** The existing `#12283e` band and right-edge glow stay underneath the video, so the no-video state looks as it does today.
- **V-A4.** Abstract, decorative, text-free motion carries no information, so it needs no captions, transcript or alt text. It still needs a pause control under WCAG 2.2.2, because it moves for more than 5 s.

**Decisions needed:** VQ-1 to VQ-9 (section V1.9).

### V1.3 Scope

**In scope (flag-on preview build only)**

- A muted, looping, decorative background video behind the S-6 content, using the V-F3 files.
- Deferred loading: no video bytes until the band nears the viewport.
- A still poster for small screens, Save-Data, reduced motion and failures; the current gradient band when the poster is also unavailable.
- A dark left-side overlay that keeps every S-6 text element and control readable at every frame.
- A visible pause/play control, remembered in this browser, following the FEAT-005 pattern.
- Pausing when the band is off-screen or the tab is hidden.
- Image-register entries for the video and poster, with AI provenance.
- Build gating, so the files ship only in the flag-on build.
- Automated checks for the new requirements.

**Out of scope or deferred**

- Video anywhere else on the preview, on `/` or on any other route.
- Site-wide motion (still deferred, Gate A Q7 note).
- Sound, captions, transcripts or a visible description.
- Any change to S-6 copy (D-22 to D-24) or the button destination.
- New third-party origins, video CDNs, player libraries or npm dependencies.
- Commissioning or buying video (needs separate authorisation).
- New analytics events.
- Re-encoding or re-cropping (coordinator-owned; only if VQ-6 or VQ-8 needs it).

### V1.4 Functional requirements

| ID | Priority | Requirement |
| --- | --- | --- |
| FR-V1-01 | Must | On flag-on `/homepage-preview`, S-6 may show a background video behind its content using the V-F3 files: one `<video>` element, WebM source first and MP4 second, `muted`, `loop`, `playsinline`, no `controls`, no audio track. |
| FR-V1-02 | Must | **Decorative only.** The video and poster are hidden from assistive technology (`aria-hidden="true"`; poster `alt=""` if it is an `img`), are not focusable, and have no caption, `<track>`, title or visible label. Nothing describes them as SAURIK IT work, a client installation or a service. |
| FR-V1-03 | Must | **Deferred loading.** No video file is requested at initial load. The video source is attached only after JavaScript confirms that no FR-V1-04 condition applies and that the band's top edge is within one viewport height below the bottom of the viewport (or the band is in view). |
| FR-V1-04 | Must | **Poster-only conditions.** No video file is ever requested, and the band shows the poster or the gradient, when any of these is true at load: viewport width below the VQ-3 threshold (recommended: below 768 CSS px); `navigator.connection.saveData` is true; `prefers-reduced-motion: reduce`; `forced-colors: active` (the poster is also hidden and the plain band shows); JavaScript is off; `IntersectionObserver` is unavailable. If reduced motion becomes active while the video plays, it pauses and the poster shows. |
| FR-V1-05 | Must | **No-JS and pre-render.** The pre-rendered HTML contains no `<video>` with a `src`, a `<source>` or `autoplay`. Playback starts only from JavaScript, because the pause control needs JavaScript. Without JavaScript, the band shows the lazy-loaded poster or the current gradient, and the S-6 text and button work as today. |
| FR-V1-06 | Must | **Pause/play control.** When, and only when, the video is present, S-6 shows a control with: the VQ-5 accessible name (recommended D-44 "Pause background video", with `aria-pressed="true"` when paused, as in FEAT-005); a target of at least 44×44 px; Enter and Space activation; a visible focus ring. It pauses or resumes the video. It comes after the S-6 button in Tab order. At every spec width where it shows, it does not overlap the S-6 text, the button, the WhatsApp control or the AI launcher. |
| FR-V1-07 | Must | **Remembered choice.** The pause choice is stored in this browser using the VQ-4 option (recommended: its own `localStorage` key holding only `"paused"`; the video also starts paused if the FEAT-005 `living-background` value is `"paused"`). No identifier or personal data is stored. If storage is blocked, the control still works for the current page view and no error is thrown. |
| FR-V1-08 | Must | **Auto-pause.** The video pauses when the band is fully outside the viewport or the tab is hidden, and resumes when it returns, unless the visitor paused it. |
| FR-V1-09 | Must | **Overlay and focus of attention.** A dark overlay on the text side keeps every S-6 text element and control at the NFR-V1-02 contrast at every frame. The button stays the most prominent element of the band. The video and overlay sit behind the content and never receive pointer input. |
| FR-V1-10 | Must | **Failure recovery.** If the video fails to load or decode, or `play()` is rejected (for example in a power-saving mode), the poster or gradient stays, nothing shifts, no uncaught error is thrown, and the control is either hidden or shows the paused state so the visitor can press Play. |
| FR-V1-11 | Must | **Register.** The image register (`src/data/homepageLowerContent.js`, P-11) gets entries for the video and the poster before they ship, with: id; type per VQ-2 (recommended "B"); source (D-45 "AI-generated (Google Gemini), abstract, no people"); author ("Owner, generated with Google Gemini"); licence and provenance (generation date, the owner's VQ-7 confirmation, SynthID present, visible watermark cropped, the V-F3 processing); date; permitted use ("decorative background, S-6, homepage preview"); section ("S-6"). |
| FR-V1-12 | Must | **Isolation.** The video and poster are emitted only in the flag-on build, under a preview media path the architect chooses (not ungated `public/`, see V-F11). `/` and every other route, the flag-off `dist/`, the preview's `noindex`, canonical, sitemap and metrics exclusions, and all other sections stay unchanged. |
| FR-V1-13 | Must | **Copy from data.** The control's accessible names and any visible label come from `src/data/` (FR-13). |
| FR-V1-14 | Should | Extend `npm.cmd test` to check: the register entries and their fields; no `src`, `<source>` or `autoplay` on the video in pre-rendered HTML; `muted`, `loop`, `playsinline` and `aria-hidden` in the component; the control name from data; and no `closing-band` file in the flag-off `dist/`. |

### V1.5 Non-functional requirements

| ID | Requirement |
| --- | --- |
| NFR-V1-01 Video budget (separate from NFR-08) | Per page view: at most **one** video file, at most **1,600,000 B** transferred, and at most **30 KB** of poster. Zero video bytes under any FR-V1-04 condition. The video and poster do not count toward NFR-08 (400 KB images) or the ~20 KB gzip lower-page code budget; the control's code does count toward the code budget. The cap is VQ-6. |
| NFR-V1-02 Contrast at every frame | Measured against the composited band (video plus overlay) at every sampled frame of one full 19.92 s loop: label, `h2` and body text at least 4.5:1 (applied to the `h2` too, for margin); the button's white fill against the band around it at least 3:1; button text on its fill at least 4.5:1; the S-6 focus ring at least 3:1; the pause control's icon and outline at least 3:1, and any visible label text at least 4.5:1. |
| NFR-V1-03 Performance | LCP stays hero text. Median LCP is within 100 ms of the base FEAT-006 build (AC-28 conditions). CLS is 0.01 or less over load and full scroll, including when the video attaches, starts, fails or pauses. No new npm dependency or third-party origin. |
| NFR-V1-04 Motion | Slow motion with no flashes (WCAG 2.3.1). It plays only while visible, never under reduced motion, and can be paused (WCAG 2.2.2). The S-6 section rise (FR-16) is unchanged. |
| NFR-V1-05 Truthfulness | No visible or accessible text describes or captions the video. The video must not read as an offer of networking or cabling (section 5.2 item 2, F-6); see VR-1 and VQ-8. |
| NFR-V1-06 Privacy | Only the pause preference is stored. No metrics events are added, and the preview's metrics exclusion holds. |
| NFR-V1-07 Resilience | With JavaScript off, reduced motion, Save-Data, forced colours, a blocked font, a blocked video file or a blocked poster, S-6 stays readable, complete and operable, with no layout shift. |

### V1.6 Changes to the base spec (apply only if this amendment is approved)

| Base item | Change |
| --- | --- |
| Section 5.2 table, row S-6 | "No image (dark band)" becomes "Decorative background video (Amendment V1), with a poster; dark band underneath". |
| Section 5.2, type B definition and item 1 | Type B also covers AI-generated abstract media when the register records the generator and provenance (VQ-2). |
| Section 5.2 item 2 (no network racks or cabling as the subject) | Per VQ-8: if the owner accepts the imagery as abstract light, record the exception here. |
| FR-16, NFR-09 (motion) | Add: "except the S-6 background video, governed by Amendment V1" (VQ-1). |
| AC-25 item 6 | Becomes: "S-5 contains no visual unless it is type C. S-6 contains only the Amendment V1 video and poster." AC-25 items 2 and 3 apply to the poster (if it is an `img`, `alt=""`), not to the `aria-hidden` video. |
| AC-26 | The video and poster are measured by AC-V1-03 instead of AC-26 items 1 and 3. |
| AC-21 item 5 | S-6 contrast is verified at every frame by AC-V1-07. |
| AC-22 | The pause control joins the overlap check (AC-V1-09 item 5). |
| Gate B G-4 | Per VQ-9: add `data-nudge-avoid` to the pause control as well. |

### V1.7 Acceptance criteria

**Test conditions.** As in section 9: the locally served flag-on production build at `/homepage-preview`, at 360×640, 390×844, 768×1024, 1024×768 and 1440×900, fresh state (`localStorage` and `sessionStorage` cleared), cache disabled, unless an AC says otherwise.

**Terms.**
- **Video-eligible:** width at or above the VQ-3 threshold (recommended 768 px), motion allowed, Save-Data off, forced colours off, JavaScript on.
- **Video file:** any request whose path contains `closing-band-1280x400.webm` or `closing-band-1280x400.mp4`.
- **Poster:** any request whose path contains `closing-band-poster-1280x400`.

#### US-V1 See a calm closing band with a background video

**As a** visitor reaching the end of the story, **I want** the closing band to feel alive without getting in the way, **so that** I notice the invitation and can still read and act on it.

| AC | Given | When | Then |
| --- | --- | --- | --- |
| AC-V1-01 | Video-eligible, at 768, 1024 and 1440 px | The page loads at the top and the visitor scrolls until S-6 is fully in view | 1. Within 3 s of S-6 entering the viewport (unthrottled local server), the S-6 `video` has `paused === false` and an advancing `currentTime`.<br>2. It has `muted`, `loop` and `playsinline`, no `controls`, and `aria-hidden="true"`, and Tab never reaches it.<br>3. The media has no audio track (`audioTracks.length === 0` where supported, otherwise `webkitAudioDecodedByteCount === 0` after 3 s of playback).<br>4. `elementFromPoint` at the centre of the button returns the button or a descendant, and at the centre of the `h2` returns the `h2` or a descendant. |
| AC-V1-02 | Video-eligible, at 768 and 1440 px, video playing | The accessibility tree of S-6 is read | It contains the story label, the `h2`, the body, the "Discuss your requirement" link and the pause control, and no video, poster or caption node. |
| AC-V1-03 | Video-eligible, at 768×1024 and 1440×900 | The network log is read at load (no scroll), then after scrolling to the end | 1. At load, no video file is requested.<br>2. After scrolling, exactly one video file is requested (WebM or MP4, not both), from the site's own origin.<br>3. Transferred video bytes are 1,600,000 B or less, and the poster is 30 KB or less.<br>4. No request goes to a new third-party origin. |
| AC-V1-04 | Each poster-only condition at load, tested separately: (a) 360×640; (b) 390×844; (c) 1440×900 with `navigator.connection.saveData` emulated as true; (d) 1440×900 with `prefers-reduced-motion: reduce`; (e) 1440×900 with `forced-colors: active`; (f) 1440×900 with JavaScript disabled | The page is scrolled to the end and left for 10 s | 1. No video file is requested.<br>2. In (a) to (d) and (f), S-6 shows the poster or the current dark gradient band. In (e), the band shows in system colours with no poster or video visible.<br>3. No pause control is visible or in the accessibility tree.<br>4. All S-6 text is visible, and the button opens `/contact`. |
| AC-V1-05 | The pre-rendered HTML of `/homepage-preview` (no JavaScript) | S-6 is inspected | 1. It contains no `video` with `src`, a `source` child or `autoplay`.<br>2. Any poster is an `img` with `loading="lazy"`, `alt=""` and reserved dimensions, or a CSS background.<br>3. The S-6 label, `h2`, body and button are present and unchanged (AC-11). |
| AC-V1-06 | Video-eligible, at 1440×900, video playing | `prefers-reduced-motion: reduce` is switched on by emulation | Within 1 s the video is paused or removed, the poster or gradient shows, the pause control is hidden, and no layout shift occurs. |

#### US-V2 Keep the text readable and the button the focus

**As a** visitor at the closing band, **I want** the text and button to stay clear whatever the video is showing, **so that** I can read the invitation and act on it.

| AC | Given | When | Then |
| --- | --- | --- | --- |
| AC-V1-07 | Video-eligible, at 768, 1024 and 1440 px | S-6 text and controls are set to `visibility: hidden`, and the band is screenshotted at every 0.5 s of one full loop (40 samples, seeking `currentTime` from 0 to 19.5 s). For each text element's box, and a 4 px ring around the button, focus ring and control, the lightest background pixel is taken. | 1. Label, `h2` and body colours against that pixel are at least 4.5:1 in every sample.<br>2. The button's white fill against the lightest adjacent pixel is at least 3:1, and the button text on its fill at least 4.5:1.<br>3. The S-6 focus-ring colour is at least 3:1.<br>4. The pause control's icon and outline are at least 3:1, and any visible label text at least 4.5:1.<br>5. The same checks pass on the poster alone and on the gradient alone. |
| AC-V1-08 | Video-eligible, at 1024 and 1440 px | The designer reviews S-6 over one full loop (stage 5) | The designer records, with a screenshot at the brightest sampled frame, that the button stays the most prominent element in the band. This is a judgement criterion that the owner confirms at Gate C. |

#### US-V3 Stop the motion and have it stay stopped

**As a** visitor who finds motion distracting, **I want** to pause the video and have it stay paused, **so that** I can read in peace on later visits.

| AC | Given | When | Then |
| --- | --- | --- | --- |
| AC-V1-09 | Video-eligible, at 768, 1024 and 1440 px, S-6 in view | The visitor tabs to the pause control | 1. It is reached immediately after the S-6 button.<br>2. It shows a visible focus ring with at least 3:1 contrast.<br>3. Its target is at least 44×44 px.<br>4. Its accessible name is the VQ-5 text (recommended "Pause background video"), with `aria-pressed="false"`.<br>5. With S-6 scrolled to the middle of the viewport, its box intersects none of: the S-6 text elements, the S-6 button, the floating WhatsApp control or the AI launcher. |
| AC-V1-10 | As AC-V1-09 | The visitor presses Enter; reloads and scrolls back to S-6; then presses Space; then reloads again | 1. After Enter: `video.paused === true` within 500 ms, and `aria-pressed="true"`.<br>2. After the first reload: the video does not play when S-6 is in view, and the control shows `aria-pressed="true"`.<br>3. After Space: the video plays and `aria-pressed="false"`.<br>4. After the second reload: the video plays when S-6 enters view.<br>5. Storage holds only the VQ-4 key, with the value `"paused"` or no value. No other new key appears. |
| AC-V1-11 | Applies only if VQ-4 option A is approved. Video-eligible, fresh state, then `localStorage['living-background'] = 'paused'` | The page loads and S-6 is scrolled into view | The video does not play, and the control shows `aria-pressed="true"`. |
| AC-V1-12 | `localStorage` access throws (storage blocked), video-eligible | The visitor pauses and then resumes the video, then reloads | The control works on that page view, no uncaught error appears in the console, and after reload the video plays (nothing remembered). |
| AC-V1-13 | Video-eligible, video playing, at 1440×900 | (a) The visitor scrolls until S-6 is fully outside the viewport. (b) They scroll back. (c) The tab is hidden and then shown. | (a) Within 1 s, `video.paused === true`. (b) It plays again unless the visitor paused it. (c) It is paused while hidden and plays after being shown, unless the visitor paused it. |
| AC-V1-14 | Applies only if VQ-9 is approved. Video-eligible, at 768 and 1440 px, FEAT-005 nudge conditions met | The nudge bubble shows while S-6 is in view | The bubble intersects neither the S-6 button nor the pause control. |

#### US-V4 Recover cleanly when the video cannot play

**As a** visitor whose device or network cannot play the video, **I want** the band to look complete anyway, **so that** I never see a broken or jumping section.

| AC | Given | When | Then |
| --- | --- | --- | --- |
| AC-V1-15 | Video-eligible, at 1440×900, video-file requests blocked | S-6 is scrolled into view and observed for 10 s | 1. The poster or gradient band shows.<br>2. No uncaught error appears in the console.<br>3. The pause control is hidden, or shows `aria-pressed="true"`.<br>4. CLS over the scroll is 0.01 or less. |
| AC-V1-16 | Video-eligible, at 1440×900, poster and video-file requests blocked | S-6 is scrolled into view | The current dark gradient band shows, AC-V1-07 item 5 holds on it, and the text and button work. |
| AC-V1-17 | Video-eligible, at 1440×900, `HTMLMediaElement.prototype.play` stubbed to return a rejected promise | S-6 is scrolled into view | AC-V1-15 items 1 to 4 hold. |
| AC-V1-18 | Video-eligible, at 1024×768, "Slow 3G" throttling | S-6 is scrolled into view while the video is still loading | Until playback starts, the poster or gradient shows. When playback starts, the band's height does not change and CLS stays at 0.01 or less. |

#### US-V5 Isolation, provenance and performance

**As** the site owner, **I want** the video to stay inside the preview, with its origin on record and no cost to page speed, **so that** I can review it safely.

| AC | Given | When | Then |
| --- | --- | --- | --- |
| AC-V1-19 | Flag-off and flag-on builds after the change | `dist/` is listed, and `<main>` on `/` and every default route is hashed | 1. The flag-off `dist/` contains no file whose name contains `closing-band`.<br>2. Every hash matches the FEAT-006 baseline (AC-27 item 1).<br>3. `npm.cmd test` and `npm.cmd run build` exit with code 0, and the default build pre-renders 17 routes.<br>4. The preview's `noindex`, canonical, sitemap and metrics exclusions are unchanged. |
| AC-V1-20 | The source tree | `npm.cmd test` runs | An automated check confirms: register entries for the video and the poster, with every FR-V1-11 field non-empty, the VQ-2 type, and a source containing "AI-generated" and "Google Gemini"; and the control's accessible names come from `src/data/`. |
| AC-V1-21 | The base FEAT-006 and post-change flag-on builds | Each is measured 5 times under the AC-28 conditions, loading at the top | 1. The LCP element is hero text in every run.<br>2. The post-change median LCP is no more than 100 ms above the base median.<br>3. CLS is 0.01 or less in every run, including a run that scrolls to S-6 and waits for playback.<br>4. `package.json` dependencies are unchanged. |
| AC-V1-22 | The post-change flag-on build | AC-01 to AC-29 are re-run, with AC-21, AC-22, AC-25 and AC-26 as amended in V1.6 | They still pass, in particular AC-11 (S-6 copy and destination unchanged), AC-15 (banned terms, including in the new accessible names) and AC-24 (S-6 rise unchanged). |

**Total for Amendment V1: 22 acceptance criteria (AC-V1-01 to AC-V1-22).** AC-V1-11 and AC-V1-14 depend on VQ-4 and VQ-9. The 768 px figures in AC-V1-01, AC-V1-03, AC-V1-04 and AC-V1-09 follow the VQ-3 recommendation and move with the owner's answer.

### V1.8 Copy (SEO Write mode)

The video has no SEO role: it is decorative, `aria-hidden`, and has no text, caption or alt, and the preview is `noindex`. The only new strings are the control name and the register source.

| Slot | Element | Copy | Chars | Primary intent | Fact source | Status |
| --- | --- | --- | --- | --- | --- | --- |
| D-44 | Pause control accessible name (and visible label, if the designer shows one) | Pause background video | 22 | — (control) | FEAT-005 "Pause background animation" pattern; WCAG 2.2.2 | Approved (Gate A, 2026-11-26: VQ-5 and VQ-2 recommended) |
| D-45 | Register source (not shown on the page) | AI-generated (Google Gemini), abstract, no people | 49 | — | V-F2 | Approved (Gate A, 2026-11-26: VQ-5 and VQ-2 recommended) |

Neither string uses an AC-15 banned term. "Network" must not appear in D-44 or in any visible or accessible text (AC-15 item 5). Keep it out of the register's provenance wording as well, so the AC-15 test stays simple.

### V1.9 Owner questions (each with a recommended option)

- **VQ-1 · Conflict with the motion rules** (CLAUDE.md "Keep animation brief"; Gate A Q7: one brief rise per section, site-wide animation out of scope).
  - **A (recommended):** approve a **scoped exception for the S-6 background video only**, on the FEAT-005 terms: pause control, remembered choice, off-screen pause, poster under reduced motion. Record it in FR-16 and NFR-09 (V1.6). Q7's deferral of site-wide animation stands, and CLAUDE.md is not changed.
  - B: no continuous motion. Use the still poster only (no video bytes, no control). Lowest risk, but loses the effect.
  - C: play the loop once (about 20 s), then stop on a still frame, still with a pause control. It moves for more than 5 s anyway, so it gains little over A.
- **VQ-2 · Image type.** Type B was defined as designer-made and "original, SAURIK IT".
  - **A (recommended):** register the video as **type B** with source "AI-generated (Google Gemini), abstract, no people" (D-45), author "Owner, generated with Google Gemini", and the generation date, processing and SynthID noted. It is never presented as real footage.
  - B: add a separate "B-AI" type to section 5.2 with its own rules.
- **VQ-3 · Where the video plays.**
  - **A (recommended):** at **768 px and wider**; the poster only below 768 px, so 360 and 390 px phones never download about 1.5 MB.
  - B: 1024 px and wider only (tablets get the poster too).
  - C: every width, except under Save-Data and reduced motion.
- **VQ-4 · How the pause choice is remembered.**
  - **A (recommended):** its own key, holding only `"paused"`. The video **also starts paused if the visitor has paused the FEAT-005 living background**, so one "less motion" choice is honoured across the preview without changing FEAT-005.
  - B: one shared key, so pausing either pauses both. This changes FEAT-005 behaviour and its tests.
  - C: fully independent keys.
- **VQ-5 · Control wording and look.**
  - **A (recommended):** accessible name D-44 "Pause background video" with `aria-pressed`, a Lucide pause/play icon, styled like the FEAT-005 pill adapted for the dark band. The designer places it away from the floating launchers (for example top right of the band).
  - B: an icon-only control with the same accessible name.
- **VQ-6 · Video budget.**
  - **A (recommended):** **1,600,000 B per page view** (one file), poster 30 KB or less. The prepared files already fit.
  - B: ask the coordinator for a lighter encode (for example 800 KB or less, by lowering the bitrate or shortening the loop) and cap at 800 KB.
- **VQ-7 · Rights and the cropped watermark.** The visible Gemini watermark was removed by cropping; SynthID remains. Please confirm that the video was generated on an account whose terms allow use on a commercial website, and that you are content with removing the visible watermark by cropping.
  - **A (recommended):** confirm both, and record the generation date and account type (not the account identity) in the register.
  - B: if unsure, use the still poster only (VQ-1 B) until checked, or use an uncropped encode that keeps the watermark.
  - This is a business decision. The planner gives no legal view.
- **VQ-8 · Could the imagery imply networking?** Section 5.2 item 2 bans network racks or cabling as the subject, and networking is "capable, not yet delivered — do not advertise" (F-6). The strands look like glowing fibre-optic cables.
  - **A (recommended):** accept it as **abstract light**, given the blur, darkening, lack of caption and text, and no networking copy anywhere. Record the exception in section 5.2.
  - B: ask the coordinator to soften it further (stronger blur or lower saturation) so it reads as light trails, then re-check contrast.
  - C: choose a different abstract video.
- **VQ-9 · Nudge avoid list (Gate B G-4).** Today only the S-6 button carries `data-nudge-avoid`. FEAT-005 already keeps the bubble off its own background toggle.
  - **A (recommended):** also add `data-nudge-avoid` to the new pause control, so the assistant bubble never covers a motion control. AC-V1-14 then applies.
  - B: leave G-4 as it is; the bubble may cover the control for up to 20 s.

### V1.10 Risks

| ID | Risk | Mitigation |
| --- | --- | --- |
| VR-1 | Fibre-optic-looking strands may read as a networking or cabling offer (F-6, section 5.2 item 2). | VQ-8; no caption or text; `aria-hidden`; AC-15 unchanged. |
| VR-2 | Mid-loop brightening toward the left lowers text contrast (V-F4). | Left-side overlay (FR-V1-09); per-frame sampling (AC-V1-07). |
| VR-3 | The bright cluster sits behind the button at ≥1024 px and may compete with it. | Overlay and positioning by the designer; AC-V1-07 item 2; AC-V1-08. |
| VR-4 | Continuous motion conflicts with "Keep animation brief" and Q7, and may distract from the invitation. | VQ-1 scoped exception; pause control; reduced-motion poster; off-screen pause. |
| VR-5 | About 1.5 MB download on metered connections. | Attach only near view; poster only below 768 px and under Save-Data; one file only (NFR-V1-01). |
| VR-6 | Files placed in plain `public/` would ship in the flag-off build (V-F11) and break AC-27 item 2. | FR-V1-12; the architect gates the files to the flag-on build; AC-V1-19. |
| VR-7 | Autoplay can be blocked (power-saving modes, some browsers). | FR-V1-10; AC-V1-15, AC-V1-17. |
| VR-8 | Rights and watermark terms for AI-generated media are unconfirmed (VQ-7). | Owner confirmation recorded in the register before shipping. |
| VR-9 | The poster's near-black background differs from the band's `#12283e` (V-F5), so a seam may show where the media meets the band. | The designer sets the fit, overlay and edge blending; checked at stage 5. |
| VR-10 | The binaries (about 3.2 MB for the web set, plus the 7.85 MB source) add weight to the repository. | Commit only the web set the build needs. The owner and coordinator decide whether the source stays in the repository as the provenance record. |
| VR-11 | Existing tests encode "S-6 has no visual" (AC-25 item 6) and will fail. | V1.6 changes; the architect lists the test rescoping. |

### V1.11 Failure and recovery paths

- **JavaScript off or failing:** lazy poster or gradient; no video and no control (AC-V1-04 f, AC-V1-05).
- **Reduced motion, Save-Data, small screen or forced colours:** no video bytes; poster or plain band (AC-V1-04).
- **Video blocked, decode error or autoplay rejected:** poster or gradient stays; no shift and no uncaught error (AC-V1-15, AC-V1-17).
- **Poster also blocked:** the gradient band, as today (AC-V1-16).
- **Storage blocked:** the control works for the page view only (AC-V1-12).
- **Slow network:** poster until playback; no height change (AC-V1-18).
- **The owner withdraws the video, or VQ-7 is not confirmed:** remove the register entries and files. S-6 returns to the Gate B design with no other change.

### V1.12 Handoff after Gate A (if approved)

- **Solution Architect:** a technical-design addendum covering flag-gated file emission (VR-6), the load trigger, poster-only detection, pause state and storage key, off-screen pause, register fields, test rescoping (VR-11) and budget measurement. Update `plan.md` and add build tasks to `task.md`.
- **UI/UX Designer:** S-6 states at 768, 1024 and 1440 px (video) and 360 and 390 px (poster), the overlay gradient, control placement and states, and contrast evidence at the brightest frame.
- **QA:** write TC-V1-XX for AC-V1-01 to AC-V1-22 from this amendment before the build, and update TC-21, TC-22, TC-25 and TC-26 per V1.6.
- **Coordinator:** copy the files into the gated build location only at build time (V-F6).
