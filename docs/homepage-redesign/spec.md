# FEAT-003 — SAURIK IT homepage opening

**Status:** Draft for owner review  
**Amendment A1 (2026-11-25):** Company-first content swap for the preview. **Gate A approved by the owner on 2026-11-25.** See [Amendment A1](#amendment-a1--company-first-content-swap-2026-11-25).  
**Role:** Product Planner  
**Related documents:** [Technical design](technical-design.md) · [Implementation plan](plan.md) · [Task checklist](task.md) · [PRD template](../templates/prd-template.md)

## Goal

Help a first-time visitor understand what SAURIK IT offers and choose a service path within the first screen. The owner liked the first mockup’s direction and asked for a more premium finish. The next design should preserve the clear service choice while improving typography, visual composition, and the way the motion tells the Saurik Track story.

## Audience and journeys

| Visitor | What they need | Expected journey |
| --- | --- | --- |
| Business owner or IT lead | Find help with CCTV, computers, or on-premise infrastructure | Read the opening, recognize the infrastructure path, and select **Explore IT Infrastructure**. |
| Business owner or operations lead | Find help building software or improving a workflow | Read the opening, recognize the software path, and select **Explore Software & AI**. |
| Visitor evaluating SAURIK IT | See a concrete example of what the company builds | Read or watch the field check-in story and follow the Saurik Track link when relevant. |

## Confirmed direction and open decisions

- **Confirmed by the owner** — The opening should feel forward-looking, include motion, offer two clear service paths, and combine Stripe’s level of polish with Superlist’s product storytelling. Saurik Track is the proposed subject for the opening story, consistent with its existing homepage role.
- **Proposed for review** — Keep a light canvas, give both buttons equal prominence, localize the color around the product visual, and try a single, lighter-weight display typeface. Final typeface, palette, line breaks, and motion timing will be decided from the next desktop and mobile mockups.
- **Open release decision** — Compare the concept with the existing homepage in an opt-in preview after design approval. The owner can then choose whether to retain the original, launch the variant, or run a live A/B test.

## Verified typography and color references

Measured in desktop Chrome at 1440 CSS pixels. The font names below come from the rendered hero text and the values from computed page styles. These are reference measurements for the inspected homepages and locale.

| Reference | Typeface and hierarchy | Observed color |
| --- | --- | --- |
| Stripe India | **Söhne Variable** (`sohne-var`) on the hero, 48 px at weight 300, 55.2 px line height, −0.96 px letter spacing. A major section heading used 56 px at weight 300. | Hero ink `#061B31`, white surface `#FFFFFF`, supporting text `#64748D`, and Contact Sales violet `#533AFD`. [Stripe India](https://stripe.com/in) · [Klim Type Foundry](https://klim.co.nz/in-use/stripe/) |
| Superlist | **Haffer XH Bold** on the hero, 68 px at weight 700, 69.36 px line height, −3 px letter spacing. Story headings use **Haffer XH SemiBold**, 48 px at weight 600. **Inter** appears in supporting controls. | Warm canvas `#FFFDF9`, hero ink `#181825`, and a warm red-to-coral Display P3 gradient on the main action. [Superlist homepage](https://www.superlist.com/) · [Displaay Type Foundry](https://displaay.net/typeface/haffer) |

The first mockup specified Inter in its font stack without loading it, used the browser’s default bold heading weight, and applied `-0.065em` tracking. It also spread the cool gradient across the entire hero. The visual proposal is to test **Inter Variable** at weight 450–500 for the hero, tracking around `-0.04em`, and stronger story headings around 600. Use a near-white canvas, deep navy copy, blue and teal service cues, and one localized band of color behind the product story. These settings are starting points to evaluate on desktop and mobile. Inter is available under the SIL Open Font License. [Inter project and license](https://github.com/rsms/inter/blob/master/LICENSE.txt)

## Scope

- **In scope** — The first screen, its two service routes, original 2D motion with a static resting state, and one short Saurik Track story directly below. Design review includes side-by-side desktop and mobile comparisons with the first mockup.
- **Deferred** — Destination-page redesigns, changes to products or enquiry handling, production release, and live experiment setup.

## Opening screen

**Draft headline:** Build what’s next for your business.  
**Draft supporting copy:** Custom software, practical AI, and the IT infrastructure to run it.

| Action | Destination | What visitors can explore |
| --- | --- | --- |
| Explore IT Infrastructure | `/hardware` | CCTV, business computers, and server installation and service |
| Explore Software & AI | `/software` | Custom applications, analytics, AI, and automation |

## Functional requirements

| ID | Requirement |
| --- | --- |
| FR-01 | Give both actions equal prominence in the preview. Use blue for Infrastructure and teal for Software & AI. The labels must identify the destinations independently of color. |
| FR-02 | Pair copy and actions with the visual on desktop. Put the copy and actions before the visual on mobile. Make the links usable from first render. |
| FR-03 | Show three sequential beats in the 2D composition: the office and field team connect, a field worker checks in, and Saurik Track shows the recorded visit. Use illustrative data. Play once and hold the final frame. |
| FR-04 | Continue the story below the hero with the check-in, office update, and manager review. Link to `/track/`. |
| FR-05 | Provide an opt-in comparison preview. Visitors opening the standard homepage see the existing experience until an authorized rollout. |
| FR-06 | Present the refined layout beside the first mockup at the same desktop and mobile widths. The revision must show enough space for the headline, clear action hierarchy, and a visual focal point that draws attention to the product story. |

## Non-functional requirements

- Target WCAG 2.2 AA. Verify keyboard focus, text contrast, and at least 44 px practical touch targets. Check 360, 390, 768, 1024, and 1440 px.
- Keep the opening copy and service links available in static HTML. A failed font load, unavailable animation, disabled JavaScript, or reduced-motion preference must leave a readable visual and a usable path forward. Compare first render and layout stability with the current homepage using the same test conditions.
- Use original SAURIK IT artwork and fonts with suitable web licensing. Treat the illustrated visit as an example. Describe servers as on-premise installation or service, and ground service claims in verified offerings.

## Success and acceptance

During design review, success means the owner can identify both service paths at a glance, describe the three story beats, and confirm that the revised typography and composition feel more premium than the first mockup. For an authorized live test, compare service-path clicks and confirmed enquiries where measurable. Establish a baseline before setting a target.

| ID | Given | When | Then |
| --- | --- | --- | --- |
| AC-01 | A visitor opens the variant | The opening renders | The headline and both clearly labelled actions are visible immediately, and each link opens the expected route. |
| AC-02 | Motion is allowed | The visual enters | The three beats play once, settle on a readable frame, and leave both links usable throughout. |
| AC-03 | Reduced motion is enabled, animation fails, or JavaScript is disabled on the rendered variant | The opening renders | The story remains understandable in a static frame, and the HTML links remain usable. |
| AC-04 | A visitor uses a narrow viewport or keyboard navigation | They scroll and move focus through the opening | The two actions precede the visual on mobile, have visible focus and practical touch targets, and the page has no horizontal overflow. |
| AC-05 | A visitor continues past the opening | The Saurik Track story appears | The check-in, office update, and review steps are understandable, and the product link opens `/track/`. |
| AC-06 | The preview is enabled for review | A visitor opens the standard homepage or leaves preview mode | The existing homepage is served as the default. |
| AC-07 | The first and refined mockups are available at matched widths | The owner compares the desktop and mobile versions | The owner can see the typography, spacing, and color changes and records approval or requested changes in T-03. |
| AC-08 | The proposed web font fails to load | A visitor opens the variant | The fallback font keeps the heading readable and both service actions visible and usable. |

## Design handoff

T-03 remains the approval milestone. The designer should deliver matched desktop and mobile comparisons, the settled typography and palette, and an updated storyboard if the visual sequence changes. The task checklist maps AC-07 and AC-08 to owner review and blocked-font verification. Keep the current mockup as the comparison reference. Build the opt-in preview after design approval.

---

## Amendment A1 — Company-first content swap (2026-11-25)

**Status:** **Approved at Gate A (T-14) by the owner on 2026-11-25.** The owner answered Q1 to Q13 and the three A1.10 confirmations, and approved the A1.4 copy table. Architecture, design (Gate B) and test cases may start.  
**Role:** Product Planner  
**Applies to:** The build-gated preview at `/homepage-preview` only. The sections above remain the record of the approved FEAT-003 direction. Where they conflict with this amendment, the amendment governs the preview.

### A1.1 Why

The owner said a homepage should be about the company, and leading with one product makes SAURIK IT look like a single-product company. The current preview opens with a Saurik Track scene and follows it with "Follow a field visit from check-in to review." This amendment replaces that product-led content with company-level content. The colours, layout, tokens, motion behaviour, and accessibility behaviour stay as built and verified in QA round 2.

### A1.2 Goal and success

- **Visitor goal:** Within the first screen, a first-time visitor understands that SAURIK IT covers both IT infrastructure and software and AI, and can choose either path.
- **Business goal:** Present SAURIK IT as a two-division technology company, not a single-product company.
- **Success at owner review:** In the built preview, the owner can confirm four things:
  - The opening is about the company.
  - Both divisions have equal weight.
  - Saurik Track no longer frames the homepage.
  - Every visible claim is one the company can support.

  Live measurement remains part of T-09 and needs a baseline first, as in the original spec.

### A1.3 Facts, owner answers, assumptions, and decisions

**Verified in the repository** (2026-11-25)

- `src/components/HomepagePreview.jsx` hardcodes the preview hero and story copy: the H1, supporting copy, button labels, and `trackSteps`. The service cards below the preview come from the `servicePaths` array in `src/pages/Home.jsx`. Neither source is in `src/data/`.
- In the preview, `Home.jsx` replaces both the original hero and the `#wedge-track` Saurik Track section. After this swap, the preview `<main>` no longer mentions Saurik Track, but the header Products menu still links to `/track/`.
- `src/data/hardwareData.js` lists three hardware categories: CCTV sales and services, computer sales and services, and server installation and service. The server entry states, "Public cloud hosting and server rental are not advertised as services." AMC, intercom, a response commitment, and on-site coverage are absent from `src/data/`. Networking appears only as a CCTV planning constraint.
- `design.md` line 17 excludes networking and AMC "unless separately confirmed". Line 150 says, "Do not promise a response time until the company agrees to it." `docs/requirements.md` lists "Local Networking & Structured Cabling" under hardware.
- `src/data/companyData.js` says, "Availability and service location are confirmed for each enquiry." It also says support is "included only as described in the accepted quotation or contract".
- `COMPANY_INFO.shortName` is `SAURIK IT`.

**Owner answers** (2026-11-25, relayed by the coordinator; to be confirmed with the copy table at Gate A)

| Q | Answer | Effect on this spec |
| --- | --- | --- |
| Q1 | The H1 is "Infrastructure that runs. Software that thinks." | C-01 approved |
| Q2 | Support is provided as agreed in a quotation, not as ongoing managed IT. | Copy must not imply managed IT operations. The chosen H1 does not. |
| Q3 | SAURIK IT can do networking but has not yet delivered networking projects. It has worked extensively on CCTV and intercom installations. | The infrastructure card leads with proven work. The homepage omits networking for now (A1.10 item 3). |
| Q4 | AMC is a confirmed offering. The owner gave no standard terms. | Copy may say "AMC" but must not state terms. The fact goes into `src/data/` (FR-16). |
| Q5 | On-site support is available, currently in Tripura only. | Copy may say "on-site in Tripura". It must not imply Northeast or wider coverage. |
| Q6 | Soften "the one technology partner your business needs". | C-02 uses "one partner for your infrastructure and software". |
| Q7 | The hero cards link to `/hardware` and `/software`, with one short line each. | FR-09 and AC-11 changed. Accessible names differ from the buttons. |
| Q8 | "One team · One point of contact · End-to-end support" is approved as written. | C-07 approved |
| Q9 | Use "fewer handoffs between suppliers". | C-09 updated |
| Q10 | "Not a template" is also true for website work. | C-10 approved |
| Q11 | Brand casing is "SAURIK IT". | All slots use "SAURIK IT" |
| Q12 | "Our SLA is 48 Hrs upon query." Confirmed at Gate A: **resolution** within **48 working hours** of the query, for **all customers**. | C-11 (main) approved with resolution wording. |
| Q13 | Option A: remove Saurik Track from the homepage body. It stays reachable through the header Products menu. | AC-14 is final under option A. |

**Assumptions**

- "Why businesses choose SAURIK IT" takes the position and layout of the current story section, directly below the hero and above `#service-paths`.
- The hero cards may reuse the existing one-time entrance motion pattern. A static resting state is required.
- Sections from `#service-paths` downward are not part of this swap.

**Decisions in this amendment**

- New acceptance criteria continue the FEAT-003 sequence from AC-09. AC-02, AC-03, and AC-05 are superseded for the preview (A1.8).
- The brief's emoji (blue and green circles) are not used. Each card uses a Lucide icon, a visible text label, and the existing division accent: blue `#2456A6` for IT Infrastructure and teal `#087F72` for Software & AI.
- All new copy and the new verified facts live in `src/data/`. The architect chooses the files.
- The build ships only rows whose "Status" reads "Approved" after Gate A.

### A1.4 Copy table

"Approved text" shows the text to build once the owner confirms Gate A. Under "Status", **Approved** means the owner approved the exact text. **Proposed** means the planner drafted it from the owner's answers, and it needs the owner's final confirmation. **Conditional** means it depends on an open confirmation in A1.10.

| Slot | Approved text | Status | Basis and claims check |
| --- | --- | --- | --- |
| C-01 H1 | Infrastructure that runs. Software that thinks. | Approved (Q1) | This was the brief's alternative headline. It does not say SAURIK IT runs the customer's IT, so it is consistent with Q2. "Software that thinks" describes the AI offer. The agentic AI human-review rule is met on `/software`. |
| C-02 Supporting copy | From CCTV, intercom and server installation to custom software and practical AI, SAURIK IT is one partner for your infrastructure and software. | Approved (Gate A) | It replaces "networks" with proven work (Q3) and uses bounded wording (Q6). It leaves out on-site support, which is in C-11 with its Tripura limit. |
| C-03 First action | IT Infrastructure & Support → `/hardware` | Approved (brief) | The destination is unchanged. "Support" matches the `design.md` name "Hardware & IT Support". |
| C-04 Second action | Software & AI → `/software` | Approved (brief) | The destination is unchanged. |
| C-05 First card | Label: IT Infrastructure. Line: CCTV and intercom, server installation, computers and AMC. | Approved (Gate A) | It leads with proven CCTV and intercom work (Q3). "Server installation" avoids any suggestion of hosting or rental. "Computers" replaces the vague "devices". "AMC" is named without terms (Q4). On-site support moves to C-11 to keep this line short (Q7). The card links to `/hardware`. |
| C-06 Second card | Label: Software & AI. Line: Custom apps, automation and AI that fits how you work. | Approved (brief, Q7) | `softwareData.js` supports this, and it is already one line. The card links to `/software`. |
| C-07 Strip | One team · One point of contact · End-to-end support | Approved (Q8) | The owner stands behind it. Support scope is still defined per quotation (Q2). Nearby copy must not expand on it. |
| C-08 Section heading | Why businesses choose SAURIK IT | Approved (Q11) | It contains no metric. |
| C-09 First reason | **One partner, full stack.** Hardware to software, with fewer handoffs between suppliers. | Approved (Gate A) | It keeps the brief's title and uses the owner's chosen clause. The earlier outcome guarantee ("nothing falls between vendors") is removed. |
| C-10 Second reason | **Built for your business.** We start from your workflow, not a template. | Approved (Q10) | It is supported by `DELIVERY_PROCESS` step 01 and covers website work too (Q10). |
| C-11 Third reason | **Support that shows up.** Issues resolved within 48 working hours of your query, and on-site in Tripura when needed. | Approved (Gate A, A1.10 item 1) | Owner confirmed: resolution, all customers, working hours. The commitment (meaning: resolution; scope: all customers; unit: working hours) must be added to `src/data/` (FR-16). "On-site in Tripura" follows Q5. |
| C-11 fallback | **Support that shows up.** On-site in Tripura when needed, with support terms agreed in your quotation. | Not used | Retained only as the withdrawal text if the owner later withdraws the 48-hour commitment. |

### A1.5 Scope

**In scope (preview route only, flag-on build)**

- Replace the preview H1, supporting copy, and action labels (C-01 to C-04).
- Replace the Saurik Track hero scene and its caption with two stacked, linked division cards and a strip beneath them (C-05 to C-07).
- Replace the "Follow a field visit…" story section with "Why businesses choose SAURIK IT" (C-08 to C-11).
- Remove Saurik Track from the preview `<main>` (Q13, option A).
- Move all new copy and the new verified facts into `src/data/` (FR-13, FR-16).

**Out of scope or deferred**

- `/` stays unchanged until T-09 and separate rollout authorization.
- Colours, tokens, typography (the Inter Variable subset), grid and wrap widths, breakpoints, and floating-control behaviour (DEF-08) stay as built.
- The `#service-paths` cards and everything below them are out of scope. See O-1.
- Adding AMC, intercom, the 48-hour commitment, or Tripura on-site coverage to `/hardware`, `/contact` topics, or the chat assistant context (`chatContext.js`) is out of scope unless the owner asks. See O-3.
- Networking copy anywhere on the homepage is deferred (A1.10 item 3).
- Destination pages, the contact form, products, the header, and the footer are out of scope.
- Production release, deployment, and live experiments are deferred.

### A1.6 Functional requirements

| ID | Requirement |
| --- | --- |
| FR-07 | Replace the preview's left hero column headline and supporting copy with C-01 and C-02. The page has exactly one `h1`. |
| FR-08 | Show two equally prominent hero actions, in this order: "IT Infrastructure & Support" → `/hardware` (blue) and "Software & AI" → `/software` (teal). Use the existing action styles. Each label identifies its destination without relying on colour. |
| FR-09 | Replace the Saurik Track scene in the right column with two stacked cards in the same order as the actions. Each whole card is one link with no nested interactive elements: card 1 (IT Infrastructure, blue accent) goes to `/hardware` and card 2 (Software & AI, teal accent) goes to `/software`. Each card shows a Lucide icon (decorative, `aria-hidden`), a visible label, and one line of text (C-05, C-06). Do not use emoji. By default, use `Monitor` for hardware and `Code2` for software. Do not use a networking icon. |
| FR-09a | Keep card links distinguishable from the action buttons for assistive technology. Each card's accessible name is its label plus its line, for example "IT Infrastructure: CCTV and intercom, server installation, computers and AMC". This differs from the button names "IT Infrastructure & Support" and "Software & AI". Keep the default tab order: action 1, action 2, card 1, card 2. Each card has a visible focus ring and a hover state, and is at least 44 px tall. The cards create two extra tab stops for the same destinations. The designer and architect may propose an alternative at Gate B, such as removing the cards from the tab order. They must record the trade-off, and the alternative must still satisfy AC-11 and WCAG 2.2 AA. |
| FR-10 | Beneath the cards, show C-07 as a list of three items, with visual separators. |
| FR-11 | Directly below the hero, show the C-08 heading as an `h2` and the three reasons. Each reason has an `h3` title (the bold part of C-09 to C-11) and one sentence. Use the current story section's layout and an unordered list. |
| FR-12 | Remove the following from the preview: "Follow a field visit from check-in to review.", the Track scene, the "Illustrative Saurik Track workflow." caption, the three Track steps, and the "Explore Saurik Track" link. Saurik Track remains in the header Products menu. |
| FR-13 | Store every string added by this amendment in a module under `src/data/` and import it into the preview component. This covers C-01 to C-11 and the card labels and accessible names. Do not hardcode these strings in JSX. Brand naming uses `COMPANY_INFO.shortName`. |
| FR-14 | Include all hero and "Why businesses choose" section content in the pre-rendered `/homepage-preview` HTML. Any card entrance motion plays once after hydration, settles on the static layout, and never hides content, actions, or card links. Disable it under `prefers-reduced-motion`. |
| FR-15 | Leave `/` and the flag-off build unchanged. Preview metadata (`noindex`, canonical `/`), sitemap exclusion, and metrics exclusion keep their current behaviour. |
| FR-16 | Before the preview uses them, record the owner-confirmed facts in `src/data/` as the single source of truth: AMC is offered (no terms stated); CCTV and intercom installation are offered; on-site support is available in Tripura only; and, once A1.10 item 1 is confirmed, the response commitment with its exact meaning and scope. Derive the C-02, C-05, and C-11 copy from these facts or keep it next to them. Adding these facts must not change the rendered output of `/hardware` or any other existing route. Use new exports or fields that existing pages do not render, unless the owner separately asks to update those pages. |

### A1.7 Non-functional requirements

- **Layout and tokens:** Keep the two-column hero above the current breakpoint and the single column below it. Also keep the T-12 `.wrap` widths and left-edge alignment, the `#f7f9f8` canvas, the Inter Variable subset, and the blue and teal accents. The linked cards must not push either action out of the initial 360 × 640 viewport.
- **Accessibility:** WCAG 2.2 AA, which includes:
  - Logical heading order (`h1`, `h2`, `h3`)
  - Visible focus on all four hero links
  - Touch targets of at least 44 px
  - Contrast of at least 4.5:1 for normal text, and 3:1 for large text and for non-text accents that carry meaning
  - No horizontal overflow at 360, 390, 768, 1024, or 1440 px
- **Resilience:** The page remains readable and usable with JavaScript disabled, reduced motion enabled, or the web font blocked. AC-08 still applies.
- **Font subset:** New copy uses only characters in `InterVariable-latin.woff2`. The middle dot (·) is Latin-1 and is covered.
- **Claims:** Every rendered claim traces to `src/data/` or to an owner decision recorded at Gate A. Copy does not imply on-site coverage outside Tripura, networking delivery, managed IT operations, AMC terms, server hosting or rental, or any response commitment other than the confirmed one.

### A1.8 Acceptance criteria

Unless stated otherwise, test every criterion on the locally served, flag-on production build at `/homepage-preview`. "Approved text" means the A1.4 text after Gate A. For C-11, it means either the main row or the fallback, whichever Gate A selects.

**Original criteria on the preview:** AC-01, AC-04, AC-06, and AC-08 still apply. AC-01 now uses the C-03 and C-04 labels and covers the two action buttons only. AC-02 (three Track beats), AC-03 (the Track story in a static frame), and AC-05 (the Track story and `/track/` link) are superseded by AC-11, AC-13, AC-14, and AC-16. AC-07 is complete and historical.

| ID | Given | When | Then |
| --- | --- | --- | --- |
| AC-09 | The preview is loaded | The hero renders | The page has exactly one `h1`. Its text is "Infrastructure that runs. Software that thinks." (C-01), and the paragraph below matches C-02. The preview `<main>` no longer contains "Build what’s next for your business." or "Custom software, practical AI, and the IT infrastructure to run it." |
| AC-10 | The preview is loaded | A visitor inspects the hero action buttons and activates each with a mouse and with Enter | The hero has exactly two action buttons (excluding the cards). In DOM order, they are "IT Infrastructure & Support" (`/hardware`) and "Software & AI" (`/software`). Each opens its destination. At every spec width, their rendered widths and heights are equal within 1 px. The first uses the blue action style and the second uses the teal style. |
| AC-11 | The preview is loaded | A visitor inspects the hero cards and activates each with a mouse and with Enter | There are two stacked card links, IT Infrastructure first and Software & AI second. They sit in the right column on wide screens and after the actions on narrow screens. Card 1 links to `/hardware` and card 2 to `/software`, and each opens its destination. Each card shows its label, its one-line C-05 or C-06 text, an `svg` icon with `aria-hidden="true"`, and its division accent (`#2456A6` or `#087F72`). Each card contains no nested interactive elements, has a visible focus ring, and is at least 44 px tall. Each card's computed accessible name contains its label and its line, and does not equal either action button's name. Unless Gate B records an approved alternative, the tab order is action 1, action 2, card 1, card 2. |
| AC-12 | The preview is loaded | The area below the cards renders | The strip shows exactly "One team", "One point of contact", and "End-to-end support" as a list of three items. |
| AC-13 | The preview is loaded | A visitor scrolls past the hero | The next section starts with an `h2` reading "Why businesses choose SAURIK IT". It contains three items. Each has an `h3` with the bold text of C-09, C-10, or C-11 and a sentence matching that slot's approved text. The section appears before `#service-paths`. |
| AC-14 | The preview is loaded | The text and DOM of the preview `<main>` are inspected | None of these appear: "Follow a field visit", "Illustrative Saurik Track workflow", "Field check-in", "Visit activity", "Saurik Track", any `/track/` link, or the `[data-preview-scene]` Track scene. The header Products menu still contains a working link to `/track/`. |
| AC-15 | The built preview HTML and the hydrated page are available | The text of the hero and the "Why businesses choose" section is searched case-insensitively. The `#service-paths` section and the sections below it are excluded (O-1). | That text contains none of: "fast response", "24/7", "within 24", "24 hours", "managed IT", "networking", "networks", "Northeast", "Assam", "hosting", "rental", "guarantee", or "nothing falls between". Every occurrence of "on-site" in the hero and the "Why businesses choose" section is in the same sentence as "Tripura". The text "48 working hours" appears exactly once, in C-11, and that commitment is defined in `src/data/` (AC-21). "48 hours" without "working" does not appear. There is no emoji. |
| AC-16 | JavaScript is disabled, or `prefers-reduced-motion: reduce` is set | The preview loads | The H1, supporting copy, both action buttons, both card links, the strip, and the "Why businesses choose" section are visible without animation, and all four links navigate correctly. When motion is allowed, any card entrance plays once and settles, and the actions and cards remain visible and usable throughout. |
| AC-17 | The preview is open at 360, 390, 768, 1024, and 1440 px | A visitor uses the keyboard and a pointer to tab through and scroll the hero and "Why businesses choose" section | All of the following hold:<br>• On narrow viewports, the actions come before the cards.<br>• All four hero links show visible focus and are at least 44 px tall.<br>• `scrollWidth − innerWidth` is 0.<br>• No heading level is skipped.<br>• Text contrast is at least 4.5:1, or 3:1 for large text.<br>• Floating controls do not cover the actions or card text.<br>• At 360 × 640, both action buttons are fully inside the initial viewport, even with the web font blocked. |
| AC-18 | The preview is measured at the spec widths | The left edges of the `h1`, the "Why businesses choose" `h2`, the header logo link, and `#service-paths-heading` are compared | The edges match each other and T-12: 16, 16, 24, 32, and 112 px at 360, 390, 768, 1024, and 1440 px. The canvas remains `#f7f9f8`, and headings render in Inter Variable. |
| AC-19 | The source tree has been changed | `test/verify_homepage_preview.cjs` or an equivalent automated check runs in `npm.cmd test` | Each approved C-01 to C-11 string and each card accessible name is defined in a module under `src/data/` and is not a string literal in `src/components/HomepagePreview.jsx`. The check passes with the flag on and off. |
| AC-20 | Flag-off and flag-on builds exist | `/` is built and its `<main>` HTML is hashed | In both builds, the SHA-256 hash of `<main>` on `/` matches the baseline recorded immediately before this change. The latest recorded baseline is in T-12: `64ebc693…895321`, 33,704 bytes. The flag-off build emits no preview output. Preview `noindex`, canonical, sitemap exclusion, and metrics exclusion still behave as in TC-06. |
| AC-21 | The source tree and both builds exist after the change | `src/data/` and the built `/hardware` page are inspected | `src/data/` defines these as data values: AMC as an offering (with no terms), CCTV and intercom installation, on-site support limited to Tripura, and the 48-working-hour resolution commitment for all customers. The preview's C-05 and C-11 copy uses these values. The SHA-256 hash of `<main>` on `/hardware`, and of every other existing route, matches the baseline recorded immediately before this change. |

### A1.9 Failure and recovery paths

- **Font fails to load:** The system fallback keeps the H1, both actions, and both card labels readable (AC-08 and AC-17).
- **JavaScript or animation fails:** The pre-rendered static layout is the final state, and all four links work without hydration (AC-16).
- **Approved copy is long:** If C-02 or a card line wraps enough to push the actions below 360 × 640, the designer flags it at Gate B rather than shrinking the type below the current scale. Card lines must stay on one line at 1024 px and wider. Below that, they may wrap to two lines.
- **Response commitment withdrawn later:** Switch C-11 to the fallback text in `src/data/`; `48 working hours` must then not appear.
- **A claim is withdrawn later:** Because copy and facts live in `src/data/`, withdrawing a claim changes data only and does not affect the layout.

### A1.10 Gate A confirmations (resolved 2026-11-25)

**Owner answers:** (1) Resolution, all customers, working hours. (2) C-02, C-05 and C-09 approved as written. (3) Yes: networking stays off the homepage, and `docs/requirements.md` will mark it "capable, not yet delivered" in a follow-up docs change.

Original questions, kept for the record:

1. **The 48-hour SLA:** "48 Hrs upon query" can be read several ways. Confirm three points:
   - Does it mean a first response within 48 hours or a resolution within 48 hours?
   - Does it apply to all customers, or only to AMC and contract customers?
   - Are the 48 hours calendar hours or working hours?

   C-11 (main) promises a response to every customer. If that is not right, the planner will reword it, or the build will use the C-11 fallback.
2. **Proposed copy:** Approve or edit the three "Proposed" rows: C-02 (supporting copy), C-05 (infrastructure card line), and C-09 (first reason).
3. **Networking:** The recommendation is to leave networking out of homepage copy until a networking project has been delivered. Confirm this. Also confirm whether "Local Networking & Structured Cabling" in `docs/requirements.md` should be marked "capable, not yet delivered" in a follow-up docs change.

### A1.11 Observations outside this scope

- **O-1:** `/` and the preview share the `#service-paths` cards and the sections below them. That copy says "Hardware & Regional Support … across Tripura and Northeast India" and "regional IT infrastructure installations across Tripura". The original `/` hero also says "Tripura & Northeast deployment". Q5 limits on-site coverage to Tripura, so the Northeast wording needs a separate content audit and fix. That wording also appears in the preview below the swapped sections.
- **O-2:** The hardware service card links to `/contact?topic=hardware_quote`. `Contact.jsx` supports that topic, and this amendment does not change it.
- **O-3:** `/hardware`, the contact topics, and the assistant grounding (`chatContext.js`) do not mention AMC, intercom, the response commitment, or Tripura-only on-site coverage. After this swap, the homepage would name offerings that `/hardware` does not describe. Adding them to those places is a separate change once the owner asks for it.

### A1.12 Handoff after Gate A

After the owner confirms the A1.4 table and the A1.10 items, the stages continue as follows:

- **Architect:** Updates `technical-design.md`, `plan.md`, and `task.md`. Scope covers the data modules for the copy and FR-16 facts, removal of the Track scene CSS, the card link pattern and focus order (FR-09a), and any motion.
- **Designer:** Updates the hero (linked cards and strip) and the "Why businesses choose" mockups for Gate B.
- **QA:** Writes test cases TC-XX for AC-09 to AC-21 in `task.md` from this amendment alone, before the build starts.
