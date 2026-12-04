# FEAT-006 — Homepage lower-section story: technical design

- **Status** · **Approved at Gate B (2026-11-26), G-1 to G-8 as recommended (task.md T-05).** Previously proposed for Gate B. Stage 2, Solution Architect, 2026-11-26.
- **Input** · [spec.md](spec.md), approved at Gate A on 2026-11-26, including the owner's later decisions the same day: **D-42 accepted** (it replaces D-18 in S-4) and **HA-03 removal confirmed**.
- **Related** · [plan.md](plan.md) · [task.md](task.md) (single checklist; build tasks T-11 to T-24 are listed in plan.md for the coordinator to merge) · designer's `design.md` and `mockup.html` in this folder (in progress, not read by this document) · [ADR-007](../decisions.md#adr-007--progressive-enhancement-scroll-motion-and-registered-inline-illustrations) · [ADR-005](../decisions.md#adr-005--pre-rendered-homepage-design-preview) · [ADR-006](../decisions.md#adr-006--preview-scoped-ambient-motion-and-assistant-nudge) · FEAT-003 [technical design](../homepage-redesign/technical-design.md) and FEAT-005 [technical design](../living-site/technical-design.md) (read-only dependencies)
- **Division of labour** · The designer owns the layout per section, spacing, colours, illustration artwork, alt text and captions (D-43), the rise distance and duration within the spec limits, and the hover and focus visuals. This document fixes the file layout, markup contract, data contract, motion mechanism, image pipeline, build isolation, tests and rollback. Assumptions made about the design are listed in LH-18; conflicts go to the owner at Gate B (LH-19).

## LH-1 Context verified in the repository (2026-11-26)

| Fact | Where | Consequence for FEAT-006 |
| --- | --- | --- |
| In preview mode, `Home` renders `<HomepagePreview />` in place of the original hero and `#wedge-track` only. Everything from `#service-paths` to the closing band is shared JSX, rendered for both `/` and `/homepage-preview`. | `src/pages/Home.jsx` lines 94–95 and 269–473 | The preview must stop rendering the shared sections, and the `/` branch must render exactly as today (LH-2 option A). |
| The shared service cards in preview mode use `orderedServicePaths` (Hardware first) and `PreviewServiceImage` (HA-02, HA-03). On `/`, `showPreview` is false, so neither changes the `/` output. | `Home.jsx` lines 87–91, 308 | Both become dead once the preview owns its lower page and are removed. `/` keeps `servicePaths` in its current order. |
| `HomepagePreview` renders `div.homepage-preview-opening` containing the font preload, the `preview.css` link, the FEAT-005 `LivingHeroStage` around `section.hero.wrap`, and `section.story.wrap` ("Why businesses choose SAURIK IT"). All preview CSS is scoped under `.homepage-preview-opening`. | `src/components/HomepagePreview.jsx`, `HomepagePreview.css` | The lower sections render **inside** that root, after `section.story`, so they inherit the Inter Variable stack, the colour tokens, `.wrap` and the focus ring with no new stylesheet or request. |
| `HOMEPAGE_PREVIEW_ENABLED` is the compile-time constant `__HOMEPAGE_PREVIEW_ENABLED__`. The flag-off bundle already omits all preview code (asserted for "Infrastructure that runs", `pv-fab`, `living-bg`, `pv-nudge`). | `src/config/homepagePreview.js`, `test/verify_homepage_preview.cjs` lines 114, 287, 397 | New modules must be reachable only through `HomepagePreview` and have side-effect-free top levels (FEAT-005 LS-3 rule). |
| `prerender.js` copies `HomepagePreview.css` to `dist/homepage-preview/preview.css` and copies the six HA-02/HA-03 WebP files to `dist/homepage-preview-media/`, both only when the flag is on. | `scripts/prerender.js` lines 53–68 | Removing HA-02/HA-03 removes the media copy loop and the `SERVICE_IMAGES` config. The route list and the flag-off path are not touched. |
| `useAssistantNudge` treats every `[data-nudge-avoid]` element in the document, the background toggle and the WhatsApp launcher as areas the bubble must not cover. | `src/hooks/useAssistantNudge.js` line 11 | A lower-section action can join the avoid list by adding the attribute, with no FEAT-005 code change (LH-9). |
| `App.jsx` `ScrollToTop` scrolls to the hash target on navigation, or to the top. | `src/App.jsx` lines 28–42 | `/hardware#cctv` and `/software#<id>` links work through React Router `Link` with no new code (AC-07). |
| `Contact.jsx` accepts `cctv_residential`, `cctv_commercial`, `hardware_quote`, `custom_apps` and `not_sure` (among others). | `src/pages/Contact.jsx` lines 40–91 | Every planned lower-section topic already exists (FR-07). |
| Approved copy D-05 and D-06 differ from the data titles: "Computer sales and service" against `HARDWARE_CATEGORIES[computers].title` "Computer Sales & Services"; D-06 line "On-premise installation, configuration and servicing." against the subtitle "On-premise server installation, configuration, and servicing". | `src/data/hardwareData.js` lines 31–41 | AC-17 item 2 ("titles are read from `HARDWARE_CATEGORIES`") cannot hold literally for D-05 and D-06 without changing approved copy or `/hardware`. LH-5 keys them to the data instead; owner question G-1. |
| The preview test asserts things FEAT-006 changes by design: the HA-02/HA-03 images, figcaptions and media files (lines 69–93, 50); the "opening" slice ends at `id="service-paths"` (line 403); the O-3 guard allows only three data files to use the A1 facts (line 352). It also bans the string `figcaption` in the preview CSS (line 361), bans `infinite` outside the FEAT-005 block (line 370), and requires every `@keyframes` to be in an approved place (lines 385–388). | `test/verify_homepage_preview.cjs` | LH-11 lists the exact rescoping. The design avoids the CSS bans: captions are styled by class, and the rise uses no CSS keyframes. |
| `companyData.js` has no location or software-geography export. "Agartala" appears in the original `/` hero copy and on legal pages only. | `src/data/companyData.js` | Two new exports (LH-5). They are unused by every existing page, so no existing route's output changes. |

## LH-2 Options and decisions

### Where the preview's lower page comes from (spec A-2, R-1)

| Option | Trade-off | Decision |
| --- | --- | --- |
| A. `Home` renders the shared sections only when the preview is off. The preview's lower page is a new component rendered by `HomepagePreview` inside its scoped root. | One JSX boundary moves in `Home.jsx`. The `/` branch renders exactly the same elements. All lower markup is preview-only and tree-shaken from flag-off builds. | **Chosen** |
| B. Keep shared sections and branch per section on `showPreview` | Every shared section gains preview conditionals, and `/` code becomes harder to read. High risk of an accidental `/` change. | Rejected |
| C. Restyle the shared sections for both routes | Changes `/` (violates FR-18, AC-27). | Rejected by spec |

### Copy and facts (FR-12, FR-13)

A new data module, `src/data/homepageLowerContent.js`, holds every lower-section string. It derives offerings, steps and facts from existing exports. Two new fact exports go into `companyData.js`. A separate module (rather than extending `homepagePreviewContent.js`) keeps FEAT-003 and FEAT-006 independently revertible.

### Motion technique (FR-16, Q7 B)

| Option | Trade-off | Decision |
| --- | --- | --- |
| A. Web Animations API: on first intersection after load, call `element.animate([{ transform: translateY(Npx) }, { transform: 'none' }], { duration, easing })` with the default `fill: 'none'` | No start state exists in HTML, CSS, attributes or React state, so a script error, a missing `IntersectionObserver`, no JS or reduced motion all leave the final state. No CSS keyframes, so no conflict with the existing keyframes assertions. The animation removes itself when done, so `getAnimations()` empties (AC-24 item 4). Trigger must be at the viewport edge (threshold 0). A later trigger would show content at rest and then visibly jump down. | **Chosen** |
| B. JS adds a "pending" attribute (offset) to off-screen sections, then removes it on intersection with a CSS transition | Allows a later trigger point. A script failure after arming leaves sections offset by up to 24 px. Adds an attribute-driven start state that must be proven absent in no-JS HTML. | Rejected (weaker failure path) |
| C. CSS scroll-driven animations (`animation-timeline: view()`) | No JS, but replays on every scroll (fails "plays once", AC-24 item 2), limited browser support, and needs CSS keyframes. | Rejected |

### Illustrations (Q4 B, FR-19, NFR-08)

| Option | Trade-off | Decision |
| --- | --- | --- |
| A. Inline SVG React components, rendered in the static HTML | No image request, so nothing is fetched before scroll (AC-26 item 1). Space is reserved from first paint (no CLS). Colours follow CSS custom properties and division accents. No broken-image state. Cost: a few KB in the preview HTML and preview JS bundle. Flag-off bundles are unaffected. | **Chosen** |
| B. SVG or raster files with `<img loading="lazy">` copied by `prerender.js` | Native lazy loading fetches images within about 1,250 px (fast connections) to 2,500 px (slow) of the viewport. Under the FEAT-005 TC-08 throttling, S-1 and S-2 would be fetched at load, failing AC-26 item 1. An IntersectionObserver loader would leave no-JS visitors without images. | Rejected for type B. **Kept as the contract for type C photos later** (LH-8) |
| C. CSS-only illustrations (gradients and borders) | Hard to make recognisable scenes. Fine for the S-4 diagram connectors. | Allowed inside a section's layout, at the designer's choice |

## LH-3 Component and file layout

| File | Status | Responsibility |
| --- | --- | --- |
| `src/data/companyData.js` | Edit (append only) | Add `COMPANY_LOCATION` and `SOFTWARE_DELIVERY` (LH-5). No existing export changes. |
| `src/data/homepageLowerContent.js` | **New** | All lower-section copy, links, accessible names, captions, alt text and the image register (LH-5, LH-8). Imports only `companyData.js`, `hardwareData.js` and `softwareData.js`, so `node` can load it in tests. |
| `src/components/HomepageLower.jsx` | **New** | `HomepageLower`: the six sections S-1 to S-6 in story order, wrapped in `<div className="lower" data-homepage-lower>`. Calls `useSectionRise`. No string literals. |
| `src/components/HomepageLowerIllustrations.jsx` | **New** (separate commit) | One component per register id (`IL-01` to `IL-06`), exported as a map. Inline SVG with no text (LH-8). |
| `src/hooks/sectionRisePolicy.js` | **New** | Pure constants and `canRise(win)` (LH-7). No React, no DOM access at module level. Importable by `node`. |
| `src/hooks/useSectionRise.js` | **New** | The IntersectionObserver plus Web Animations effect (LH-7). |
| `src/components/HomepagePreview.jsx` | Edit | Render `<HomepageLower />` after `section.story`. Remove `PreviewServiceImage` and the `HOMEPAGE_PREVIEW_MEDIA`, `SERVICE_IMAGES` and `SERVICE_IMAGE_WIDTHS` imports. No other change. |
| `src/pages/Home.jsx` | Edit | Move the end of the `!showPreview` fragment from after `#wedge-track` to after the closing enquiry section. Delete `orderedServicePaths` (use `servicePaths`), the `showPreview && <PreviewServiceImage …/>` line and the `PreviewServiceImage` import. The `/` branch JSX is otherwise unchanged, character for character. |
| `src/config/homepagePreview.js` | Edit | Remove `HOMEPAGE_PREVIEW_MEDIA`, `SERVICE_IMAGE_WIDTHS` and `SERVICE_IMAGES` (HA-02/HA-03 removed, owner-confirmed). |
| `scripts/prerender.js` | Edit (flag-on block only) | Remove the media directory creation and the WebP copy loop. The route list, the flag-off path, metadata and clean-URL aliases are unchanged. |
| `src/components/HomepagePreview.css` | Edit | One delimited block, `/* FEAT-006 lower sections (preview only). */` … `/* end FEAT-006 lower sections */`, placed after `/* end FEAT-005 living background */` and before `/* DEF-08` (LH-6). |
| `test/verify_homepage_preview.cjs` | Edit | LH-11. No new suite, so the 13-suite count and `package.json` stay unchanged. |
| `architecture.md`, `change_log.md`, `testing.md` | Edit after build | Verified facts only. |

**Not changed:** `App.jsx`, `entry-server.jsx`, the prerender route list, `PageMetadata.jsx`, `public/site-metrics.js`, `api/*`, `package.json`, `ProcessTimeline.jsx`, `ChatWidget.jsx`, `PreviewFloatingControls.jsx`, `LivingBackground.jsx`, the FEAT-005 hooks, `homepagePreviewContent.js`, `chatContext.js`, and every non-preview page. There is no new route, endpoint, dependency, request, font or build flag.

**Docs assets.** The HA-02/HA-03 WebP sources in `docs/homepage-redesign/assets/` stay as the FEAT-003 record. They are simply no longer copied.

**Tree-shaking rule (from FEAT-005 LS-3).** `HomepageLower` and everything it imports is reachable only through `HomepagePreview`. Module top levels contain literals, imports and function declarations only: no `window`, `document` or `matchMedia` access, and no `new Set()`, `new Map()` or `new IntersectionObserver()`.

## LH-4 Markup contract (server render and first client render are identical)

```html
<div class="homepage-preview-opening" data-homepage-preview>
  … font preload, preview.css, hero stage, section.story.wrap (unchanged) …
  <div class="lower" data-homepage-lower>
    <section class="lower-section lower-audience" id="who-we-work-with" aria-labelledby="who-we-work-with-heading" data-lower-section="S-1">
      <div class="wrap" data-rise>
        <p class="lower-label">{D-26}</p>
        <h2 id="who-we-work-with-heading">{D-32}</h2>
        <p>{D-33}</p>
        <ul> <li><figure>{IL-01}</figure><h3>{D-34 title}</h3><p>{D-34 line}</p></li> ×3 </ul>
      </div>
    </section>
    <section … id="service-paths" aria-labelledby="service-paths-heading" data-lower-section="S-2"> … two panels … </section>
    <section … id="how-we-work" aria-labelledby="how-we-work-heading" data-lower-section="S-3"> … <ol> ×4 … </section>
    <section … id="example" aria-labelledby="example-heading" data-lower-section="S-4"> … </section>
    <section … id="about-saurik-it" aria-labelledby="about-saurik-it-heading" data-lower-section="S-5"> … </section>
    <section … id="start-enquiry" aria-labelledby="start-enquiry-heading" data-lower-section="S-6"> … </section>
  </div>
</div>
```

Rules:

1. **Order and headings (FR-01, AC-01).** Six `section` elements in the order S-1 to S-6, each with exactly one `h2` and `aria-labelledby` pointing to it. Titled items inside use `h3`. Story labels (D-26 to D-31) and the S-4 label (D-15) are `p` elements placed before the `h2`, never headings (AC-02). S-2 keeps `id="service-paths"` and `id="service-paths-heading"` (A-3). The other ids are new and are not used on `/`. The designer may rename them before the build; the test reads them from one constant list.
2. **Width (AC-20).** Each section's content sits in a `.wrap`, so every `h2` aligns with the `h1` and the logo. A full-bleed band (for example S-6) is the `section` background, with `.wrap` inside it.
3. **`data-rise`** marks the single element per section that the rise animates (normally the `.wrap`). It is a plain marker with no CSS rule attached, so it neither offsets nor hides anything without JS (AC-23 item 4).
4. **S-1 (FR-03, AC-03).** A `ul` of three groups, each `li` with an `h3` and one `p`, plus an optional illustration (LH-8). No `a` element, no digits.
5. **S-2 (FR-04 to FR-07, AC-04 to AC-07).** Two panels in DOM order: IT Infrastructure, then Software & AI. Each panel is a `div` with a visible text label (D-03, D-09), its coverage line (D-37, D-38), a `ul` of items (`h3` containing a `Link`, plus a line), and one panel action `Link`. The panel carries a modifier class (`lower-panel--hardware` or `--software`) that sets the accent to `#2456A6` or `#087F72`. The CCTV item has two extra links ("For my home", "For my business") with the D-39 `aria-label`s. The visible text is contained in each name (WCAG 2.5.3). All links use React Router `Link` with paths from data and no trailing slash before `#`.
6. **S-3 (FR-08, AC-12).** An `ol` of four `li`, one per `DELIVERY_PROCESS` entry, showing `step`, `name`, `description` and `output`. A new preview-only markup; `ProcessTimeline` (used by `/`) is not reused or changed.
7. **S-4 (FR-09, AC-13).** The D-15 label, `h2` (D-16), D-17 body and the three D-42 steps as an `ol` of label and text pairs ("Requirement", "Possible scope", "Agreed output"). The optional IL-06 diagram sits beside the steps. Diagram labels, if any, are HTML text from data, not SVG text.
8. **S-5 (FR-10, AC-14).** `h2` (D-19), one paragraph with D-20 then D-40, a separate `p` with D-41, and the `/about` link (D-21). Text-only (Q4: no type B visual in S-5).
9. **S-6 (FR-11, AC-11).** `h2` (D-22), D-23 body, and one `Link` to bare `/contact` (D-24), which carries `data-nudge-avoid` if the owner accepts G-4. No WhatsApp link anywhere in the lower page.
10. **Icons.** Lucide icons, if used, are `aria-hidden="true"` and imported in the component (as in `HomepagePreview.jsx`), never in the data module. No network, router, wifi or cable icons (the A1 rule).
11. **No `tabIndex`** anywhere in `HomepageLower.jsx`. Tab order follows DOM order, which follows reading order (AC-21 item 1).

## LH-5 Data contract

### New fact exports in `src/data/companyData.js` (FR-12, AC-17 items 3 and 4)

```js
// FEAT-006 (Q9a): owner-approved company location. Used only by the homepage preview for now.
export const COMPANY_LOCATION = {
  city: 'Agartala',
  region: 'Tripura',
  label: 'Agartala, Tripura',
  source: 'FEAT-006 Q9a',
};

// FEAT-006 (Q9): software and AI are delivered remotely, across India and worldwide.
// Infrastructure geography stays in ON_SITE_SUPPORT (Tripura only).
export const SOFTWARE_DELIVERY = {
  mode: 'remote',
  markets: ['India', 'worldwide'],
  source: 'FEAT-006 Q9',
};
```

- Both are appended after `ON_SITE_SUPPORT`. No existing export changes, so every existing route renders the same output.
- Like the A1 facts, they are guarded (O-3 pattern, LH-11): only `companyData.js` and `homepageLowerContent.js` may reference them until a rollout content audit (spec section 6, R-7) authorises wider use. This keeps `/`, other pages and `chatContext.js` unchanged by design.

### `src/data/homepageLowerContent.js`

Shape (the names are binding; the strings shown are the spec's slot ids):

```js
import { COMPANY_INFO, COMPANY_LOCATION, DELIVERY_PROCESS, ON_SITE_SUPPORT, SOFTWARE_DELIVERY } from './companyData.js';
import { HARDWARE_CATEGORIES, HARDWARE_CONFIRMED_OFFERINGS } from './hardwareData.js';
import { SOFTWARE_CAPABILITIES } from './softwareData.js';

export const HOMEPAGE_LOWER_SECTIONS = ['S-1', …, 'S-6'];   // with id, headingId, label (D-26..D-31) per section
export const HOMEPAGE_LOWER_AUDIENCE = { heading /*D-32*/, intro /*D-33*/, groups: [{ id, title, line, illustration: 'IL-01' }, …] };
export const HOMEPAGE_LOWER_SERVICES = {
  heading /*D-01*/, intro /*D-02*/,
  hardware: { label /*D-03*/, coverage /*D-37*/, items: [...], action: { label /*D-08*/, to: '/contact?topic=hardware_quote' }, illustration: 'IL-04' },
  software: { label /*D-09*/, coverage /*D-38*/, items: [...], action: { label /*D-11*/, to: '/contact?topic=custom_apps' }, illustration: 'IL-05' },
};
export const HOMEPAGE_LOWER_PROCESS = { heading /*D-12*/, intro /*D-13*/, steps: DELIVERY_PROCESS };
export const HOMEPAGE_LOWER_EXAMPLE = { notice /*D-15*/, heading /*D-16*/, body /*D-17*/, steps: [/* D-42 */], illustration: 'IL-06' };
export const HOMEPAGE_LOWER_ABOUT = { heading /*D-19*/, body /*D-20 + D-40*/, location /*D-41*/, link: { label /*D-21*/, to: '/about' } };
export const HOMEPAGE_LOWER_CLOSING = { heading /*D-22*/, body /*D-23*/, action: { label /*D-24*/, to: '/contact' } };
export const HOMEPAGE_LOWER_IMAGE_REGISTER = [/* LH-8 */];
```

Derivation rules (FR-13, AC-17):

| Value | Built from | Notes |
| --- | --- | --- |
| Brand and legal name | `COMPANY_INFO.shortName`, `COMPANY_INFO.name` | "SAURIK IT" never typed in the module, as in A1. |
| Every "Tripura" in an infrastructure statement | `ON_SITE_SUPPORT.regions[0]` | D-34, D-35, D-37 and the D-20 "On-site…" sentence. |
| D-36, D-38, D-40 geography | `SOFTWARE_DELIVERY.markets` and `.mode` | For example ``Delivered ${SOFTWARE_DELIVERY.mode}ly for businesses across ${markets[0]} and ${markets[1]}.``. The developer may prefer a small `joinMarkets()` helper; the rendered text must equal the confirmed slot. |
| D-41 | `` `Based in ${COMPANY_LOCATION.label}.` `` | Equals "Based in Agartala, Tripura." (AC-14 item 3). |
| D-04 title | `` `${cctvIntercomInstallation.name} ${cctvIntercomInstallation.service}` `` | "CCTV and intercom installation". |
| D-07 title | `` `${amc.name} (annual maintenance contract)` `` | States no terms (`amc.publishedTerms` is `null`; AC-18). |
| D-04, D-05, D-06 detail links | `` `/hardware#${category.id}` `` from `HARDWARE_CATEGORIES` found by id (`cctv`, `computers`, `servers`) | The module throws at import if a category id is missing, so a renamed anchor fails `npm.cmd test` (spec section 10). |
| D-05 and D-06 titles and lines | Approved copy, stored as literals beside the `categoryId` they describe | See G-1. The test asserts each item's `categoryId` exists in `HARDWARE_CATEGORIES` and that the text equals the approved oracle. |
| D-10 items | `SOFTWARE_CAPABILITIES.map(({ id, title, subtitle }) => ({ id, title, line: subtitle, to: `/software#${id}` }))` | Verbatim, in data order (AC-06). |
| D-14 steps | `DELIVERY_PROCESS` (step, name, description, output) | Verbatim (AC-12). |
| D-39 names | Strings in the module | "CCTV and intercom for my home: start an enquiry", and so on. |
| Contact topics | String constants in the module | The test checks each against `Contact.jsx` (LH-11). |

The A1 pattern applies: copy sentences stay readable in the module, and only fact tokens and the brand are interpolated. Draft slots (D-26 to D-40, D-43) are entered as the Gate B–confirmed text. If the owner edits a slot at Gate B, only this module and the test oracle change.

## LH-6 Styles

- One delimited block in `HomepagePreview.css`, after `/* end FEAT-005 living background */` and before `/* DEF-08`. Everything is scoped under `.homepage-preview-opening .lower …`. Values come from the designer's `design.md`.
- It reuses the root tokens (`--ink`, `--muted`, `--line`, `--canvas`, `--blue`, `--teal`), the `.wrap` widths and the existing `:focus-visible` ring. Division accents are `#2456a6` and `#087f72`, matching the A1 cards. The opening's `--blue` (`#224c88`) and `--teal` (`#00655c`) are darker text-safe variants that the designer may use for link text.
- Headings inherit Inter Variable through the existing `:is(h1, h2, h3)` rule. No Outfit (AC-20).
- **Must not appear in the block:** the word `figcaption` (style captions with `.lower-caption`; existing assertion, line 361), `infinite`, `@keyframes`, `filter`, `backdrop-filter`, `mix-blend-mode`, `will-change`, `opacity` transitions on sections, and `content-visibility` (it would defeat the reserved-space and CLS rules).
- Hover and focus transitions (150–220 ms, colours and borders only) go inside a `@media (prefers-reduced-motion: no-preference)` block **within** the FEAT-006 block. The existing test's "first no-preference block" is the A1 block and stays first.
- Links are at least 44 px tall (AC-21 item 2), using `min-height` and `display: inline-flex` or padding.
- `@media (forced-colors: active)`: illustrations use `currentColor` strokes or are hidden (`display: none`) if they rely on fills. The designer chooses; text and links must keep system colours.
- `@media print`: illustrations hidden. Text prints.
- **Dead rule, kept on purpose.** `.homepage-preview-opening + #service-paths { margin-top: 0; }` (DEF-05) no longer matches anything in the preview, because `#service-paths` moves inside the opening root. It is asserted by the existing test, harmless, and left in place. It is removed in the rollout clean-up (G-5).

## LH-7 Scroll-in rise (FR-16, NFR-09, AC-23, AC-24)

### `src/hooks/sectionRisePolicy.js`

```js
export const RISE_DISTANCE_PX = 16;      // designer's value; hard cap 24 (spec)
export const RISE_DURATION_MS = 200;     // designer's value; hard cap 220 (spec)
export const RISE_EASING = 'cubic-bezier(0.2, 0, 0, 1)';  // designer's value
export const RISE_MAX_DISTANCE_PX = 24;
export const RISE_MAX_DURATION_MS = 220;
export function canRise(win) {
  return Boolean(win && 'IntersectionObserver' in win && typeof win.Element?.prototype?.animate === 'function'
    && typeof win.matchMedia === 'function' && !win.matchMedia('(prefers-reduced-motion: reduce)').matches);
}
export const riseKeyframes = (distance) => [{ transform: `translateY(${distance}px)` }, { transform: 'none' }];
```

### `useSectionRise(rootRef)` (called once in `HomepageLower`)

1. `useEffect` only (never runs on the server). If `!canRise(window)`, return: nothing is ever offset.
2. Collect `rootRef.current.querySelectorAll('[data-rise]')`. Create one `IntersectionObserver` with `threshold: 0` and no root margin, and observe each target.
3. The **first** callback for a target records its state at load. If it is intersecting, `unobserve` it: it never animates (AC-24 item 3). Otherwise mark it armed. A local `Set` created inside the effect tracks which targets have reported.
4. A later callback with `isIntersecting` for an armed target: `unobserve` it first (plays once, AC-24 item 2). Re-check `matchMedia('(prefers-reduced-motion: reduce)')` (a live OS change is honoured). Then call `target.animate(riseKeyframes(RISE_DISTANCE_PX), { duration: RISE_DURATION_MS, easing: RISE_EASING })`. Use no `fill`, so nothing persists after the animation, and `getAnimations()` is empty about 200 ms later (AC-24 item 4).
5. Cleanup: `observer.disconnect()`. Cancel any running animation on unmount.
6. No rAF, no timers, no scroll listeners, and no React state. The server HTML equals the first client render, so there is no hydration risk.

Why this meets the spec:

- **Opacity stays 1.** Only `transform` is in the keyframes (AC-24 item 1).
- **No CLS.** Transforms do not count as layout shifts, and nothing changes layout boxes (AC-24 item 5).
- **No JS, IO missing, script error, reduced motion.** No start state was ever applied, so content stays in place at full opacity (AC-23, spec section 10).
- **Trigger at the edge.** The animation starts when a section's first pixel enters, so the 16–24 px start offset is applied while the section is essentially still below the fold. The visitor sees it rise in, never a jump. A later trigger point is not possible with this mechanism (G-3).

**Interaction notes.**

- A hash navigation or keyboard focus that scrolls an armed section into view plays the rise once. The focus ring moves with it for about 200 ms. This is acceptable.
- `ScrollToTop` resets the scroll to the top on navigation. A mid-page reload therefore usually starts at the top, and any section that is in view at load is still excluded by rule 3.
- Living background (FEAT-005): an independent observer on the hero stage. The two do not share state, timing or elements.

## LH-8 Illustrations, image pipeline and register

### Type B (now): inline SVG components

- `HomepageLowerIllustrations.jsx` exports `ILLUSTRATIONS = { 'IL-01': HomeEntrance, … }`. Each component returns one `<svg>` with `viewBox`, `width` and `height` attributes (reserved space; CSS `width: 100%; height: auto`), `class="lower-illustration"` and `data-illustration="IL-0n"`.
- **Content rules** (enforced by tests on the built HTML):
  - No `<text>`, `<title>`, `<desc>`, `<image>`, `<foreignObject>`, `<script>`, `<a>`, `<style>`, `href`, `xlink:href` or `on*=` attributes.
  - No `id` attributes, so there is no duplicate-id risk. Use no `<defs>` or gradient ids; use flat fills and strokes with `currentColor` or `var(--…)`.
  - Any wording appears as HTML from the data module (FR-13, AC-15, NFR-07).
- **Accessibility.**
  - Decorative (register `alt: ''`): `aria-hidden="true" focusable="false"`.
  - Meaningful: `role="img" aria-label={alt}` from the register.
  - "Example interface" (IL-05) has an HTML `<figcaption class="lower-caption">` with the caption from the register. The S-4 diagram sits under the D-15 label (spec section 5.2 item 3).
- **Endorsement rules** (spec section 5.2 item 2) apply to the artwork. These are reviewed by the designer and QA, not tested automatically: no people, brands, logos, identifiable premises, racks or cabling as the subject, cloud imagery, or product screens. No glyph-like shapes that read as numbers or results in IL-05.
- **Rendering.** `HomepageLower` renders a `figure` only when **both** a register entry and a component exist for the id. A missing or unregistered illustration renders nothing, and the section stays complete (FR-19, spec section 10).
- **Budget (NFR-08 interpreted for inline SVG; G-2).** Each serialized `<svg>…</svg>` in the built HTML is at most 30,720 bytes. All lower-section SVG markup together is at most 61,440 bytes (well inside the spec's 400 KB, kept tight because it travels in the HTML and JS). There are no requests, so AC-26 items 1 and 2 hold by construction.

### Planned set (the designer may reduce it; any id can ship later)

| Id | Section | Subject (spec section 5.2) | Default alt (designer finalises, D-43) |
| --- | --- | --- | --- |
| IL-01 | S-1 group 1 | Home entrance with a camera and an intercom panel | Decorative (`""`), because the `h3` and line already say it. The designer may give it a description. |
| IL-02 | S-1 group 2 | Shop or office desk with a computer | Decorative |
| IL-03 | S-1 group 3 | Browser or app window | Decorative |
| IL-04 | S-2 infrastructure panel | Line illustration: camera, intercom unit, server | "Illustration of a CCTV camera, an intercom unit and a server" |
| IL-05 | S-2 software panel | Generic dashboard or workflow UI, with no text, names or numbers | Caption "Example interface" plus a short alt |
| IL-06 | S-4 | Schematic: cameras → recorder or server → permission-aware dashboard | Decorative if the steps carry the meaning, or a short description |

### Register: `HOMEPAGE_LOWER_IMAGE_REGISTER` (single source; AC-25 item 1)

```js
{ id: 'IL-04', type: 'B', section: 'S-2', source: 'Original artwork, inline SVG in HomepageLowerIllustrations.jsx',
  author: 'SAURIK IT', licence: 'Original, SAURIK IT', consentRecord: null, date: '2026-11-xx',
  permittedUse: 'SAURIK IT website', alt: '…', caption: null, width: 480, height: 320 }
```

- Type B: `licence: 'Original, SAURIK IT'` and `consentRecord: null`.
- Type C additionally needs: `consentRecord` (an opaque reference to an owner-held record, never names or personal data in the repository), `premisesPermission: true`, `peopleConsent: true | 'none shown'`, `redactionChecked: true` (faces, number plates, screens and location metadata), and `authenticCaptionApproved: boolean` (spec section 5.2 item 3).
- The register is data, so the component and the tests use the same entries, and a human reads it in one place. No separate Markdown register is kept, to avoid drift. The design document may mirror it for review.

### Type C (later; contract only, not built now)

When the owner supplies a consented photo, a follow-up task:

1. Adds AVIF or WebP files at 480, 800 and 1200 px under `docs/homepage-lower/assets/`.
2. Re-adds a flag-on-only copy step in `prerender.js` to `/homepage-preview-media/`.
3. Renders `<img loading="lazy" decoding="async" width height srcset sizes>` from a register entry of type C.
4. Extends the tests to files: size ≤ 120 KB at 390 px DPR 2, total ≤ 400 KB, RIFF/WEBP or AVIF signature.

Native lazy loading will fetch near-fold photos at load. Placing photos at least 2,500 px below the fold, or accepting that, is decided with the photos (noted in R-5).

## LH-9 Interplay with FEAT-003 and FEAT-005

| Concern | Design |
| --- | --- |
| Hero, division cards, strip, "Why" section (FEAT-003) | Untouched. `HomepageLower` is a new sibling after `section.story`. The A1 test regions (hero slice, `why` slice) are re-bounded at `data-homepage-lower` (LH-11). |
| Living background (FEAT-005) | Confined to the hero stage, with its bottom fade into `--canvas`. The lower sections sit on the plain canvas or their own bands. They share no CSS, observer or state. |
| Nudge avoid list | The bubble already avoids every `[data-nudge-avoid]`. **Recommended (G-4):** add `data-nudge-avoid` to the S-6 primary action only. Adding it to the S-2 link lists would make the bubble defer on most phone scroll positions. FEAT-005's rules (expire after 20 s or after scrolling one viewport height) already keep the bubble short-lived over other body content (FEAT-005 G-2). |
| Floating launchers (DEF-08, AC-22) | They are fixed 52 px controls in the bottom corners. A lower action scrolled to mid-viewport sits at least 200 px above them at 360×640. The footer clearance rule is unchanged. QA verifies AC-22 on the build. |
| Nudge measurement versus the rise | A rise changes an avoid element's rectangle for about 200 ms. The nudge rechecks on scroll and before showing, so a stale rectangle can at most defer it by one check. No code change. |
| `getAnimations()` scopes | Rise animations live on `[data-rise]` elements inside `section`s. FEAT-005 checks scope to `.living-bg` and the chat `aside`, so they do not see them. |

## LH-10 Build and route contract (FR-17, FR-18, AC-27)

- **No route change.** `/homepage-preview` remains build-gated (ADR-005), `noindex,follow`, canonical `/`, excluded from the sitemap and from metrics. `HOMEPAGE_PREVIEW_METADATA`, `site-metrics.js` and `PageMetadata.jsx` are untouched.
- **Static HTML.** All six sections, illustrations and links are in the pre-rendered `dist/homepage-preview/index.html` and its clean-URL alias, and are readable with JS off (FR-17).
- **Flag off.** The output must contain no `data-homepage-lower`, no `lower-section`, no `homepage-preview-media` directory and no lower copy in any `dist/assets/*.js`. The 17 routes render with `<main>` SHA-256 equal to the pre-change baseline (LH-12).
- **Flag on.** Every default route's `<main>` equals the pre-change flag-on value. Only `homepage-preview/index.html` and `homepage-preview.html` change. `dist/homepage-preview-media/` is no longer emitted. `/hardware` and `/software` aliases are unchanged.

## LH-11 Automated tests (extend `test/verify_homepage_preview.cjs`; FR-20, AC-17)

Add a delimited `// FEAT-006` section and make these narrow, deliberate changes to existing assertions. Each change follows from an owner decision (HA-02/HA-03 removal; the lower page moving into the preview root).

### Rescoped existing assertions

| Line (today) | Today | Change |
| --- | --- | --- |
| 13, 50, 69–93 | HA-02 before HA-03 in `#service-paths`; two "Illustrative image" figcaptions; six WebP files in `homepage-preview-media`, lazy and RIFF/WEBP | Replace with: `homepage-preview-media` does **not** exist in either flag state; `ha-02-network-rack`, `ha-03-software-workflow`, `data-homepage-asset` and "Illustrative image" appear in neither the preview HTML nor any bundle. |
| 73 | `href="/hardware"` before `href="/software"` in the `#service-paths` slice | In the `#service-paths` section: the first `href="/hardware#` precedes the first `href="/software#`, and the infrastructure panel precedes the software panel. |
| 74–76 | Preview includes `/hardware`, `/software`, `/contact?topic=hardware_quote`, `/contact?topic=custom_apps` | Unchanged (the hero and S-2 still provide them). |
| 352 (O-3 guard) | Only `companyData.js`, `hardwareData.js` and `homepagePreviewContent.js` may reference the A1 facts | Add `homepageLowerContent.js` to the allowed set, and add `COMPANY_LOCATION` and `SOFTWARE_DELIVERY` to the guarded names. |
| 403 | `opening` = from `class="homepage-preview-opening"` to `id="service-paths"` | End the slice at `data-homepage-lower` instead. The hero, `why`, claims and "48 working hours exactly once" checks then cover the opening only, as intended. |
| 38 (DEF-05) | `.homepage-preview-opening + #service-paths { margin-top: 0; }` present | Unchanged (dead rule kept; G-5). |

### New checks, both flag states (data and source)

1. **Facts (AC-17 items 3 and 4).** `COMPANY_LOCATION.label === 'Agartala, Tripura'` and `source === 'FEAT-006 Q9a'`. `SOFTWARE_DELIVERY.markets` deep-equals `['India', 'worldwide']`, `mode === 'remote'` and `source === 'FEAT-006 Q9'`. `ON_SITE_SUPPORT.regions` is still `['Tripura']`.
2. **Copy oracle (FR-13, AC-17 item 1).** The test holds the Gate B–confirmed text for D-01 to D-24, D-26 to D-42 (with D-42 as the S-4 steps) and the register alt texts and captions. It `deepEqual`s the module exports against them. For each string and its HTML-escaped form, it asserts the string is absent from `HomepageLower.jsx`, `HomepageLowerIllustrations.jsx` and `HomepagePreview.jsx`. It also asserts `HomepageLower.jsx` contains no JSX text node with letters (regex `>[^<>{}]*[A-Za-z][^<>{}]*<` on the source, excluding comments) and no `SAURIK IT`.
3. **Derivation (AC-17 item 2).**
   - The software items deep-equal `SOFTWARE_CAPABILITIES.map(…)` in order, with `/software#<id>` links.
   - `HOMEPAGE_LOWER_PROCESS.steps === DELIVERY_PROCESS` (same reference).
   - The infrastructure items are exactly four, with `categoryId`s `cctv`, `computers`, `servers` existing in `HARDWARE_CATEGORIES` and an AMC item keyed to `HARDWARE_CONFIRMED_OFFERINGS.amc`. The D-04 title includes `cctvIntercomInstallation.name`, and the D-07 title starts with `amc.name`.
4. **Topics (FR-07, AC-10).** Every `to` that starts with `/contact?topic=` uses a topic found as `value="<topic>"` or as a key in `Contact.jsx`. Exactly one bare `/contact` action exists, in the closing section.
5. **Claims (AC-15, AC-16, AC-18, AC-03, AC-14).** On all exported strings:
   - The AC-15 banned list (case-insensitive, including "network" now that D-42 is accepted).
   - No `%`, no `\d\+`, no emoji.
   - The A1 "on-site sentence names Tripura" rule.
   - Software items, software coverage, D-36 and D-40 never contain "Tripura" or "on-site".
   - S-1 strings contain no digits.
   - The server item contains no "sale", "hosting", "rental" or "cloud".
   - The AMC item contains no digit and none of "year", "month", "visit", "response", "hour".
6. **Image register (FR-19, FR-20, AC-25 item 1).**
   - Each entry has non-empty `id`, `type ∈ {B, C}`, `section`, `source`, `author`, `licence`, `date` (ISO), `permittedUse`, `alt` (string, may be empty), and positive `width` and `height`.
   - Type B has `licence === 'Original, SAURIK IT'`.
   - Type C requires `consentRecord`, `premisesPermission === true` and `redactionChecked === true`.
   - Every `ILLUSTRATIONS` key has a register entry. Type C entries are not allowed in S-4.
   - `HomepageLowerIllustrations.jsx` source contains none of `<text`, `<title`, `<image`, `foreignObject`, `<script`, `href=`, ` id=`.
7. **Motion policy (FR-16).** Import `sectionRisePolicy.js`:
   - `RISE_DISTANCE_PX` is between 1 and 24, and `RISE_DURATION_MS` is between 1 and 220.
   - `riseKeyframes(d)` has only `transform` keys and ends at `'none'`.
   - `canRise` is false for `undefined`, for a window stub without `IntersectionObserver`, and for a stub whose `matchMedia('(prefers-reduced-motion: reduce)').matches` is true. It is true for a complete stub.
   - Source check on `useSectionRise.js`: it contains `.animate(`, no `fill:`, no `opacity`, no `requestAnimationFrame` and no `setInterval`.
8. **CSS contract.**
   - The FEAT-006 block exists between its two markers, after the FEAT-005 end marker and before `/* DEF-08`.
   - The block contains none of `infinite`, `@keyframes`, `figcaption`, `filter:`, `mix-blend-mode`, `will-change` or `content-visibility`.
   - There is no CSS rule for `[data-rise]` anywhere in the preview CSS (no start state in CSS).
   - The block contains the two accents `#2456a6` and `#087f72`.
9. **Bundle containment (FR-18).** The lower `h2` D-32 text and the string `data-homepage-lower` occur in the joined `dist/assets/*.js` only when the flag is on. `/` and `/software` HTML contain no `data-homepage-lower`, `lower-section` or `data-illustration`.

### New checks, flag on (static preview HTML)

10. **Structure (AC-01, AC-02, AC-04).**
    - Within the `data-homepage-lower` region there are exactly six `<section`s, in the id order of the constant list, each with exactly one `<h2`.
    - The `h2` texts, in order, equal D-32, D-01, D-12, D-16, D-19, D-22.
    - Each section's story label `p.lower-label` precedes its `h2` and equals D-26 to D-31.
    - The document has exactly one `<h1`, and the first `<footer` comes after the region.
11. **S-1 (AC-03).** No `<a` and no digit in the S-1 text. Three `h3`s. The AC-03 item 5 terms are absent.
12. **Links (AC-05, AC-06, AC-07, AC-11).**
    - The infrastructure panel's `href`s equal the AC-05 list in order. The software panel's `href`s equal `/software#<id>` in data order, then `/contact?topic=custom_apps`.
    - No `href` contains `/#`, and none ends with `/` before `#`.
    - The D-39 `aria-label`s are present.
    - No `wa.me`, `/track`, `/arthos` or `/ai-chatbot` link appears.
    - Exactly one `href="/contact"` exists, and it is in S-6.
13. **S-3, S-4, S-5 (AC-12 to AC-14).**
    - S-3 has one `<ol` with four `<li`, whose text includes each step's number, name, description and output.
    - S-4 text includes D-15, D-17 and the three D-42 texts, and no "network".
    - S-5 text includes "SAURIK IT Private Limited", D-20, D-40 and "Based in Agartala, Tripura.", plus `href="/about"`.
14. **Rendered claims (AC-15, AC-16).** Apply check 5 to the visible text plus `aria-label`, `alt` and `title` values of the lower region. "48 working hours" does not appear in the region.
15. **Illustrations (AC-25 items 1–3 and 6, AC-26 item 3).**
    - Every `data-illustration` id has a register entry, and its section matches the enclosing `data-lower-section`.
    - Each `<svg` has `viewBox`, `width` and `height`, and either `aria-hidden="true"` (register alt `''`) or `role="img"` with `aria-label` equal to the register alt.
    - Each serialized `<svg>…</svg>` is ≤ 30,720 bytes, and the total is ≤ 61,440 bytes.
    - The banned SVG elements are absent.
    - No `<img` exists in the lower region (until type C).
    - S-5 and S-6 contain no `data-illustration`.
    - IL-05's figure has a `figcaption` equal to the register caption ("Example interface").
16. **No start state (AC-23 item 4).** The lower region's static HTML has no `style="` attribute on any `section` or `[data-rise]` element, and no `data-rise="` value.

### Not automated (QA stage 6 on the built preview, per QA's TC-XX)

These need a browser on the built output:

- Computed fonts, colours and left edges (AC-20)
- Focus, contrast, overflow and target size (AC-21)
- Launcher overlap (AC-22)
- No-JS, reduced-motion and font-blocked runs (AC-23)
- Rise timing, replay, `getAnimations()` and CLS (AC-24)
- Network log (AC-26 items 1–2)
- LCP runs (AC-28)
- The FEAT-003 and FEAT-005 re-runs (AC-29)
- Destination scrolling (AC-07)
- Contact pre-selection (AC-08, AC-09)

Hardcoded hashes stay out of `npm.cmd test`, as in A1-7.

## LH-12 Baselines (record before any `src/` edit; task T-02 and plan step 0)

1. Confirm that no other session is building in this checkout. Concurrent builds rewrote `dist/` during A1 (architect lesson 003).
2. Build flag off (`npm.cmd run build`) and copy `dist/` to `%TEMP%\saurik-f006-before-off`. Build flag on (`$env:HOMEPAGE_PREVIEW='true'; npm.cmd run build`) and copy to `%TEMP%\saurik-f006-before-on`. Then remove the variable and rebuild flag off, so `dist/` is left in default mode.
3. Run `node docs/qa/feat-003-a1-baseline/hash-main.cjs <copy> <label> > docs/qa/feat-006-baseline/baseline-flag-{off,on}.json` for both copies. The convention is SHA-256 over the UTF-8 outer `<main` … `</main>` slice (first `<main` to last `</main>`), plus the whole-file hash.
4. Record:
   - The `/` `<main>` value. Compare it with `docs/qa/feat-005-baseline/after-r2-flag-off.json`; any difference means something changed after FEAT-005 and must be explained before FEAT-006 starts.
   - The bundle filenames.
   - gzip −9 and Brotli −11 sizes of `preview.css`, each `assets/*.js` and `homepage-preview/index.html`.
5. Run `npm.cmd test` in both modes on the baseline builds and record pass or fail. This is the FEAT-003 and FEAT-005 regression baseline.
6. Hand the flag-on copy to QA for the AC-28 LCP baseline (5 runs, FEAT-005 TC-08 conditions).

**After the build**, repeat 2–4 into `…-after-off` and `…-after-on`.

- **Required:** every `mainSha256` other than the two preview HTML files is identical to the matching baseline in both modes, and the flag-off copy has no preview output.
- **Expected and acceptable:** the flag-off bundle filenames and whole-file hashes may change, because `Home.jsx` changes even in the flag-off branch structure. Record this as an observation; the `<main>` hashes are the contract (AC-27 item 1).

## LH-13 Performance budget

| Item | Limit | Notes |
| --- | --- | --- |
| LCP | Median of 5 ≤ pre-change median + 100 ms; the LCP element is hero text | AC-28. All lower content is below the fold at every spec width; the developer confirms at 1440×900. |
| CLS | ≤ 0.01 | Inline SVG reserves space from first paint. The rise is transform-only. |
| Added transfer (flag on, gzip −9) | Target ≤ 20 KB across `preview.css`, preview HTML and all JS | An observation, not a gate. Removing the two lazy WebP images also saves their bytes. |
| Requests | No new requests; the six WebP requests are removed | |
| Dependencies | None | `package.json` diff is empty (AC-28 item 4). |
| Main thread | No rAF, intervals or scroll listeners from FEAT-006 | One IntersectionObserver, at most six short WAAPI animations per page load. |

## LH-14 Failure behaviour

| Condition | Result |
| --- | --- |
| JS disabled, bundle blocked or hydration fails | The static HTML is final: all sections, illustrations and links are present and in place. No rise. |
| `IntersectionObserver` or `Element.animate` missing | `canRise` is false. No start state was applied, so nothing moves. |
| Script error mid-scroll | The current animation (if any) finishes or stops. No section is left offset, because no persistent start state exists. |
| Reduced motion (set at load or changed live) | No animation is created. `getAnimations()` stays empty. |
| `preview.css` blocked | Unstyled but readable semantic HTML. The SVGs keep their `width` and `height` attributes, so they stay bounded. |
| Font blocked | The system fallback stack. Layout is designed to the designer's font-blocked checks (AC-23 item 5). |
| Illustration missing or unregistered | No figure renders. The section is complete. |
| A data value removed (for example a category id renamed) | `homepageLowerContent.js` throws at import, so `npm.cmd test` and the build fail loudly. There is no empty item at runtime (spec section 10). |
| Contact topic renamed | The LH-11 item 4 check fails. |
| Flag off or misspelled | No preview route and no FEAT-006 code. `/` is unchanged. |

## LH-15 Security, privacy and claims

There is no new endpoint, secret, provider call, storage key, network request or third-party origin. Links are internal React Router paths. The register stores no personal data: type C consent is an opaque reference to an owner-held record. The copy is limited to verified facts, Q9 geography and Gate B–confirmed slots, and the claims scan in `npm.cmd test` enforces the AC-15 list on both data and rendered output. Metrics stay off on the preview (the existing guard).

## LH-16 Rollback

- **Withdraw the review:** unset `HOMEPAGE_PREVIEW` and rebuild. `/` is unaffected in every case.
- **Revert by commit** (plan.md commit groups):
  - **Commit D (motion):** delete the two hook files and the `useSectionRise` call. The sections stay static.
  - **Commit C (illustrations):** delete `HomepageLowerIllustrations.jsx` and the register entries. The figures disappear, and the sections stay complete.
  - **Commit B (lower page):** restores the shared sections in preview mode, the HA-02/HA-03 config, the prerender copy and the old assertions.
  - **Commit A (data):** removes the new exports. This must be reverted last, or together with B.
- After any rollback, rebuild both modes and compare `<main>` hashes with the LH-12 baselines.
- No visitor-side residue (no storage).

## LH-17 Risks

| Id | Risk | Mitigation |
| --- | --- | --- |
| R-A1 | The `Home.jsx` edit accidentally changes `/` (for example by moving whitespace inside JSX text or reordering cards). | Move only the fragment boundary. Delete only preview-only lines. The LH-12 `<main>` hash comparison is required, and the existing test asserts Software before Hardware on `/`. |
| R-A2 | AC-17 item 2 and the approved D-05 and D-06 copy disagree with the data titles. | G-1. The approved copy is keyed to data ids and tested. |
| R-A3 | Inline SVGs grow the preview HTML and JS. | 30 KB per SVG and 60 KB total caps are tested. The transfer target is ≤ 20 KB gzip. |
| R-A4 | A rise triggered at the viewport edge may be barely noticed on fast scrolls. | This is intended subtlety (Q7 B). G-3 records the trade-off against a riskier pending-state mechanism. |
| R-A5 | Test rescoping could hide a real regression. | Only the assertions named in LH-11 change, each tied to an owner decision. Every other FEAT-003 and FEAT-005 assertion is untouched and must pass. |
| R-A6 | Northeast wording remains on `/` and in `chatContext.js` (spec R-7), while the preview now states Tripura only. | Out of scope. A rollout content audit is required (spec section 6). The new facts are guarded from other files until then. |
| R-A7 | FEAT-003 (T-27) or FEAT-005 edits land in `HomepagePreview.jsx`, the CSS or the test during the build. | Plan precondition. The FEAT-006 CSS and test sections are delimited for merge safety. |
| R-A8 | The designer's mockup uses SVG `<text>` labels or more than six illustrations. | LH-8 rules. The developer moves labels into HTML from data. Extra artwork needs register entries and stays within the caps. |
| R-A9 | Type C photos later re-introduce native lazy loading near the fold (AC-26 item 1). | Decided when photos arrive (LH-8). |

## LH-18 Assumptions about the design (for the designer; settle at Gate B)

1. Each section's content fits in one `.wrap` and one `[data-rise]` element. Full-bleed bands are section backgrounds.
2. Illustrations are inline SVG with no text and no ids, at most six, each ≤ 30 KB serialized. Captions and diagram labels are HTML.
3. The rise distance is ≤ 24 px (default 16) and the duration ≤ 220 ms (default 200), starting at the viewport edge. The designer may choose different values within the caps. A later trigger is not supported (G-3).
4. Hover and focus effects animate colour, border and shadow only. No opacity or transform animation on links beyond the arrow nudge pattern already used by A1, which is allowed inside a no-preference block.
5. The S-6 action is the only lower element added to the nudge avoid list (G-4).
6. Section ids as in LH-4, unless the designer renames them before the build.

## LH-19 ADR

[ADR-007](../decisions.md#adr-007--progressive-enhancement-scroll-motion-and-registered-inline-illustrations) records two decisions that set precedent for the planned site-wide animation follow-up and for future imagery:

1. Scroll-in motion is a Web Animations enhancement with no start state in HTML or CSS.
2. Type B imagery is inline SVG governed by an in-code register; type C photos use self-hosted lazy rasters with consent records.

ADR-005 and ADR-006 are unchanged.

## LH-20 Owner questions for Gate B

- **G-1 · AC-17 item 2 versus approved copy.** D-05 "Computer sales and service" and D-06's line differ from the `HARDWARE_CATEGORIES` titles and subtitles used on `/hardware`. **Recommended:** keep the approved D-copy in `homepageLowerContent.js`, keyed to the category id, with a test that the id exists and the text equals the approved oracle. Treat AC-17 item 2 as "keyed to the data" for those two items. *Alternative:* render the data titles verbatim ("Computer Sales & Services", "Server Installation & Service"), which changes approved copy.
- **G-2 · Inline SVG and AC-25 and AC-26.** **Recommended:** accept inline SVG for type B. AC-26 items 1–2 are met because there are no image requests. "Each SVG file ≤ 30 KB" applies to each serialized `<svg>` element, and the total is capped at 60 KB. AC-25 item 2 "reserved dimensions" is met by `width`, `height` and `viewBox`. AC-25 item 8 (images blocked) does not apply to inline SVG.
- **G-3 · Rise trigger point.** **Recommended:** the Web Animations rise starting as a section's first pixel enters the viewport. It is robust, because content can never be left offset. *Alternative:* a later trigger (for example 15 % visible) needs a JS-applied pending offset, which could leave sections displaced by up to 24 px if a script fails.
- **G-4 · Nudge and the closing action.** **Recommended:** add `data-nudge-avoid` to the S-6 "Discuss your requirement" action only, so the assistant bubble never covers the page's one closing invitation. The S-2 link lists stay coverable for at most 20 s (FEAT-005 G-2).
- **G-5 · Test and rule clean-up.** Approve:
  - Replacing the HA-02/HA-03 and media-directory assertions.
  - Ending the A1 "opening" test slice at `data-homepage-lower`.
  - Extending the O-3 guard to the new module and the new exports.

  Keep the now-dead DEF-05 `+ #service-paths` rule and its assertion until the rollout clean-up. **Recommended:** approve all.
- **G-6 · Media pipeline.** **Recommended:** remove `SERVICE_IMAGES` and the WebP copy step now (HA-02 and HA-03 are gone), and re-introduce a raster pipeline only when consented type C photos arrive (LH-8).
- **G-7 · New fact exports.** Approve the names `COMPANY_LOCATION` and `SOFTWARE_DELIVERY` in `companyData.js`, guarded from other pages and `chatContext.js` until a rollout content and SEO audit. **Recommended:** approve.
- **G-8 · Software panel action (spec A-5).** **Recommended:** keep `/contact?topic=custom_apps`, unless the designer's mockup proposes `not_sure` with a reason.

---

# LH-V1 — Amendment V1: S-6 background video (Approved at Gate B, 2026-11-27)

- **Status** · **Approved at Gate B (2026-11-27), GV-1 to GV-8 as recommended (task.md T-V1-04).** Solution Architect, 2026-11-26 (task.md T-V1-02, architect part). Nothing here changes the approved LH-1 to LH-20 until the owner approves it.
- **Input** · spec.md "Amendment V1", approved at Gate A on 2026-11-26 with all recommended options (VQ-1 A to VQ-9 A, except VQ-7 as recorded in task.md T-V1-01: the visible Gemini watermark must not appear in any shipped frame or poster).
- **Division of labour** · The designer owns the overlay gradient, the poster fit and seam (VR-9), the control's look and placement, and the contrast evidence (design.md, in parallel). This section fixes the build gating, file location, markup, loader, state machine, storage, register, tests, budget and rollback. Design assumptions are listed in LH-V1-12.
- **Plan-change (Gate B, DQ-V1-1..3), 2026-11-27, Solution Architect.** The owner approved the designer's DQ-V1-1 A, DQ-V1-2 A and DQ-V1-3 A with Gate B (task.md T-V1-04). Edited here: LH-V1-4 rule 6, LH-V1-6 items 4 and 8, LH-V1-8 (overlay, fit, visibility rule), LH-V1-9 checks 6 and 8, LH-V1-11 and LH-V1-12. The only behaviour change: **once the video's first `playing` event has fired, the video stays visible on its current frame whenever it is paused** (by the control, off-screen or on a hidden tab). The poster shows only before the first `playing`, after `failed` or `off` (video unmounted), and in the GV-3 `ready` state (no video loaded). GV-3 is unchanged. DQ-V1-2 A and DQ-V1-3 A match what LH-V1-12 already assumed; the designer's values are now named. No change to gating, files, storage, register, budget or rollback.

## LH-V1-1 Verified facts (2026-11-26, read-only checks by the architect)

| Fact | How verified | Consequence |
| --- | --- | --- |
| The four web files are 1280×400. MP4: `ftyp` at byte 4, `moov` at 36, `mdat` at 6,560 (faststart), handler types `vide` and `mdir` only (no `soun`, so no audio). WebM: EBML header, codec `V_VP9`, no `A_OPUS`/`A_VORBIS`/`A_AAC`, PixelWidth 1280, PixelHeight 400. WebP: `RIFF…WEBP`, `VP8 ` chunk. JPEG: SOI, SOF 1280×400. | Node byte probe of `docs/homepage-lower/assests/web/` (scratch script, not committed) | The no-audio, faststart and dimension rules can be checked statically in `npm.cmd test` (LH-V1-9). |
| Sizes: WebM 1,541,767 B; MP4 1,582,885 B; WebP poster 13,848 B; JPEG poster 24,257 B. | Same probe | Both videos fit the 1,600,000 B cap and both posters fit 30 KB (VQ-6 A). |
| SHA-256 values of the four web files and of the source original (`3627de6d…d29d422056f9`, 7,850,893 B) were computed. The full values are in LH-V1-9 item 2 and GV-2. | Same probe | Pinning the shipped hashes makes any re-encode a deliberate, reviewed change (VQ-7 guard, GV-5). |
| Embedded printable metadata is encoder tags only (`Lavf63.1.102`, `Lavc63.1.102 libx264` / `libvpx-vp9`). No title, comment, account, location or Gemini text. | Same probe | Nothing personal or provenance-revealing ships inside the files. |
| None of the files is git-ignored, and all are untracked today. | `git check-ignore` | Committing the source original is an explicit choice (GV-2). |
| `prerender.js` already copies `preview.css`, the font and its licence into `dist/homepage-preview/` only when the flag is on. The FEAT-006 test asserts `dist/homepage-preview-media/` exists in **neither** flag state (G-6). | `scripts/prerender.js` (flag-on block); test line 50 | Ship the media in the existing gated directory; no new directory and no change to the G-6 assertion (LH-V1-2). |
| `/homepage-preview` assets are served only by `vite preview` of a flag-on build. `preview.css` is not served by `npm.cmd run dev` either. | `prerender.js`, `HomepagePreview.jsx` | The video is reviewable on the built preview only, which matches the existing review path. |
| `LowerSection` wraps all section children in `.wrap[data-rise]`, and the rise animates that element's `transform`. | `HomepageLower.jsx` | Anything positioned inside `.wrap` gets a new containing block during the rise. The media layer and the control sit **outside** `.wrap` (LH-V1-4). |
| The nudge avoids every `[data-nudge-avoid]` element found at check time. The static test asserts exactly one `data-nudge-avoid` in the lower region. | `useAssistantNudge.js` line 11; test line 821 | A client-only control with `data-nudge-avoid` joins the avoid list without a FEAT-005 change, and the static count stays 1 (VQ-9 A). |
| `readKey`, `writeKey` and `removeKey` in `assistantNudgePolicy.js` wrap every storage access in `try/catch`; `BACKGROUND_KEY` is `living-background`. | `src/hooks/assistantNudgePolicy.js` | Reuse them for the new key (ADR-006 Decision 2; FR-V1-07, AC-V1-12). |
| The flag-off containment defect in T-23 came from top-level `Object.fromEntries(LIST.map(…))` in a component module. | task.md T-23 | Every V1 module has literal-only top levels; all lookups run at render or effect time (LH-V1-3). |

## LH-V1-2 Options and decisions

### Where the media ships from (FR-V1-12, AC-V1-19, FR-18, VR-6)

| Option | Trade-off | Decision |
| --- | --- | --- |
| A. `prerender.js` copies the four files from `docs/homepage-lower/assests/web/` into `dist/homepage-preview/` inside the existing `if (previewEnabled)` block, next to `preview.css` and the font. URLs: `/homepage-preview/closing-band-…`. | Reuses the gated directory and the font precedent. No change to the G-6 "no `homepage-preview-media`" assertion. Flag-off builds never execute the copy. A missing file throws, so the flag-on build fails loudly. | **Chosen** |
| B. Re-introduce `dist/homepage-preview-media/` (the retired SERVICE_IMAGES path) | Same gating, but reverses the G-6 assertion and the LH-10 "no longer emitted" contract. | Rejected |
| C. Put the files in `public/` | `public/` ships in every build, including flag-off (V-F11). Breaks AC-V1-19 item 1 and FR-18. | Rejected by spec |
| D. Import the files from JS so Vite emits hashed assets | Vite emits an imported asset for whichever build references it, so the JS bundle would become the gate. A tree-shaking slip (as in T-23) would leak about 3 MB into flag-off `dist/assets/`. | Rejected (weaker gate) |

The source folder keeps the owner's name `assests` (renaming it is churn with no benefit). The source directory path lives only in `prerender.js`, never in a client module.

### How the video loads and starts (FR-V1-03 to FR-V1-05)

| Option | Trade-off | Decision |
| --- | --- | --- |
| A. No `<video>` in the server HTML. After hydration, a hook checks eligibility, then renders `<video>` with two `<source>` children only when the band's top is within one viewport height below the viewport. `play()` is called from JS. | Pre-rendered HTML cannot fetch video by construction (AC-V1-05). No hydration mismatch, because the video appears only after a state change. Poster-only visitors never get a `<video>` element at all. | **Chosen** |
| B. Server-render `<video preload="none" poster>` without sources; add sources later | The `poster` attribute is fetched eagerly, `preload="none"` is only a hint, and the element would be in the no-JS DOM. | Rejected |
| C. Native `loading="lazy"` on video | Not supported for `<video>`. | Not available |

**Source selection.** `<source src=…webm type='video/webm; codecs="vp9"'>` first, then `<source src=…mp4 type="video/mp4">` (FR-V1-01). Browsers without VP9 skip the WebM without fetching it, so a normal page view fetches exactly one file (V-A1, AC-V1-03 item 2). **Known failure-path exception:** if the WebM is fetched and then fails to decode, the browser falls through to the MP4, so two files can be requested on that failure path only. Accepted; it cannot occur under AC-V1-03's normal conditions.

**Poster.** A `<picture>` with a WebP `<source>` and a JPEG `<img loading="lazy" decoding="async" alt="" width="1280" height="400">`, server-rendered inside the `aria-hidden` media layer (AC-V1-05 item 2). Lazy loading keeps it off the initial request list on normal connections; it is 14 KB (WebP) or 24 KB (JPEG). A CSS `background-image` was rejected, because CSS backgrounds on rendered elements are fetched at load regardless of position.

## LH-V1-3 Files

| File | Status | Responsibility |
| --- | --- | --- |
| `src/config/homepagePreview.js` | Edit (append one literal export) | `HOMEPAGE_PREVIEW_CLOSING_MEDIA = { webm, mp4, posterWebp, posterJpg, width: 1280, height: 400 }`: file names only, no source path. Literal object, no calls; unused in flag-off builds, so tree-shaken. |
| `scripts/prerender.js` | Edit (flag-on block only) | After the font copy, copy the four names from `preview.HOMEPAGE_PREVIEW_CLOSING_MEDIA` from `path.join(rootDir, 'docs', 'homepage-lower', 'assests', 'web')` into `previewDirectory` with `copyFileSync`. No size logic here (the test owns the budget). The route list and the flag-off path are untouched. |
| `src/data/homepageLowerContent.js` | Edit (append) | `HOMEPAGE_LOWER_CLOSING_VIDEO = { pauseLabel: 'Pause background video' }` (D-44; plain literal). Two register entries `VID-01` (video) and `VID-02` (poster) inside the existing `HOMEPAGE_LOWER_IMAGE_REGISTER` IIFE (LH-V1-7). `HOMEPAGE_LOWER_CLOSING` is **not** changed, so the D-22 to D-24 oracle is untouched. |
| `src/hooks/closingVideoPolicy.js` | **New** | Pure constants and functions, importable by `node` (LH-V1-5). No `window`/`document` at module level. |
| `src/hooks/useClosingVideo.js` | **New** | The loader and playback state machine (LH-V1-6). |
| `src/components/ClosingBandVideo.jsx` | **New** | `ClosingBackdrop` (media layer and overlay) and `ClosingVideoToggle` (the control). Presentational; state comes from the hook. No string literals. |
| `src/components/HomepageLower.jsx` | Edit | `LowerSection` gains optional `backdrop` and `after` props rendered before and after `.wrap`. `Closing` calls `useClosingVideo()` and passes `<ClosingBackdrop/>` and `<ClosingVideoToggle/>`. The media renders only when the `VID-01` and `VID-02` register entries exist (render-time `find`, FR-19 pattern), which doubles as the withdrawal switch. |
| `src/components/HomepagePreview.css` | Edit | A delimited `/* FEAT-006 V1 closing video (preview only). */ … /* end FEAT-006 V1 closing video */` block placed **inside** the FEAT-006 block, immediately before `/* end FEAT-006 lower sections */`, so the existing FEAT-006 CSS bans apply to it (LH-V1-8). |
| `test/verify_homepage_preview.cjs` | Edit | LH-V1-9. No new suite; the 13-suite count and `package.json` stay unchanged. |
| `docs/homepage-lower/assests/web/*` (4 files) | Commit | The build input (about 3.16 MB). The 7.85 MB original is GV-2. |
| `architecture.md`, `change_log.md`, `testing.md` | Edit after build | Verified facts only. |

**Not changed:** `App.jsx`, `entry-server.jsx`, the prerender route list, `PageMetadata.jsx`, `public/`, `public/site-metrics.js`, `vite.config.js`, `api/*`, `package.json`, `LivingBackground.jsx`, `useAssistantNudge.js`, `assistantNudgePolicy.js`, `useSectionRise.js`, `homepagePreviewContent.js`, `chatContext.js` and every non-preview page. No new route, endpoint, dependency, origin, font or build flag.

**Tree-shaking rule (LH-3, reinforced by T-23).** The three new modules are reachable only through `HomepageLower`. Their top levels hold imports, literals and function declarations only: no `.map`, `.find`, `Object.fromEntries`, spread of imported data, `new Set/Map/IntersectionObserver`, or `window`/`document`/`matchMedia` access. The register lookups for `VID-01`/`VID-02` run inside `Closing` at render time.

## LH-V1-4 Markup contract

Server render and first client render (identical; nothing video-related depends on the client):

```html
<section class="lower-section lower-section--dark lower-closing" id="start-enquiry" … data-lower-section="S-6">
  <div class="closing-media" aria-hidden="true" data-closing-media>
    <picture>
      <source type="image/webp" srcset="/homepage-preview/closing-band-poster-1280x400.webp">
      <img class="closing-media__poster" src="/homepage-preview/closing-band-poster-1280x400.jpg"
           alt="" width="1280" height="400" loading="lazy" decoding="async">
    </picture>
    <span class="closing-media__overlay"></span>
  </div>
  <div class="wrap" data-rise="">… label, h2, body, a.lower-cta[data-nudge-avoid] (unchanged) …</div>
</section>
```

After hydration, when the hook reaches `attached` (LH-V1-6), the client adds inside `.closing-media`, before the overlay:

```html
<video class="closing-media__video" muted loop playsinline preload="auto" disablepictureinpicture tabindex="-1">
  <source src="/homepage-preview/closing-band-1280x400.webm" type='video/webm; codecs="vp9"'>
  <source src="/homepage-preview/closing-band-1280x400.mp4" type="video/mp4">
</video>
```

and, after the `.wrap` (so it is the next Tab stop after the S-6 button, AC-V1-09 item 1), in the `ready` and `attached` states:

```html
<button type="button" class="closing-video-toggle" aria-pressed="false" data-nudge-avoid>
  <svg aria-hidden="true">…Lucide Pause or Play…</svg>{D-44}
</button>
```

Rules:

1. **No `<video>`, video `<source>`, `autoplay`, `controls` or `poster` attribute** in the pre-rendered HTML (FR-V1-05, AC-V1-05). The component source has no `autoPlay` and no `controls`.
2. **`muted`.** React does not reliably reflect the `muted` prop as an attribute. The video's ref callback sets `muted = true`, `defaultMuted = true` and `setAttribute('muted', '')` before any `play()` (AC-V1-01 item 2, autoplay policies).
3. **Not focusable, not announced.** The media layer is `aria-hidden="true"`; the video carries `tabindex="-1"`, no `title`, no `<track>`, no `aria-label`; the poster `img` has `alt=""` (FR-V1-02, AC-V1-02).
4. **Pointer input.** `.closing-media` and everything in it are `pointer-events: none` (FR-V1-09, AC-V1-01 item 4).
5. **Layering.** `.closing-media` is `position: absolute; inset: 0; z-index: 0`. `.lower-closing > .wrap` gets `position: relative; z-index: 1`. The section's existing `#12283e` colour and right-edge glow stay underneath (V-A3). No layout box changes size when the video attaches, plays, fails or is removed (NFR-V1-03, AC-V1-18).
6. **Visibility switch (amended at Gate B, DQ-V1-1 A).** The video stays `visibility: hidden` until its **first** `playing` event sets `data-state="started"` on `.closing-media`. Until then the poster (or the gradient) shows. After that, `data-state="started"` stays set for as long as this `<video>` element is mounted: a pause by the control, off-screen or on a hidden tab, or a later `play()` rejection, leaves the video visible on its current frame and never swaps back to the poster. `data-state` is removed only when the video unmounts (`failed`, `off` or unmount), and the poster shows again. In the GV-3 `ready` state no video exists, so the poster shows. The switch is instant; no opacity fade.
7. **The control** exists only in the `ready` and `attached` states, outside `.wrap` (so the rise transform never re-parents it), `position: absolute` within the section, with `data-nudge-avoid` (VQ-9 A). Its name is `HOMEPAGE_LOWER_CLOSING_VIDEO.pauseLabel` with `aria-pressed` (VQ-5 A, FEAT-005 pattern). It is a native `button`, so Enter and Space work with no extra code.
8. **No new `id`** attributes, and no `tabIndex` other than the video's `-1`.

## LH-V1-5 Policy module: `src/hooks/closingVideoPolicy.js`

```js
export const CLOSING_VIDEO_KEY = 'closing-band-video';         // ADR-006 Decision 2 naming; value 'paused' only
export const CLOSING_VIDEO_MIN_WIDTH_PX = 768;                 // VQ-3 A
export const CLOSING_VIDEO_ATTACH_MARGIN = '0px 0px 100% 0px'; // one viewport height below the viewport (FR-V1-03)
export const CLOSING_VIDEO_WEBM_TYPE = 'video/webm; codecs="vp9"';
export const CLOSING_VIDEO_MP4_TYPE = 'video/mp4';

// True only if every FR-V1-04 condition is clear. Evaluated after hydration and again just before attaching.
export function canPlayClosingVideo(win) {
  if (!win || typeof win.matchMedia !== 'function' || !('IntersectionObserver' in win)) return false;
  if (win.navigator?.connection?.saveData === true) return false;
  const mq = (query) => win.matchMedia(query).matches;
  return mq(`(min-width: ${CLOSING_VIDEO_MIN_WIDTH_PX}px)`)
    && !mq('(prefers-reduced-motion: reduce)')
    && !mq('(forced-colors: active)');
}
// At least one source is playable; canPlayType is passed in so node tests can stub it.
export function hasPlayableSource(canPlayType) {
  return typeof canPlayType === 'function' && Boolean(canPlayType(CLOSING_VIDEO_WEBM_TYPE) || canPlayType(CLOSING_VIDEO_MP4_TYPE));
}
// VQ-4 A: start paused if this control or the FEAT-005 living background was paused.
export function startsPaused(read, backgroundKey) {
  return read(CLOSING_VIDEO_KEY) === 'paused' || read(backgroundKey) === 'paused';
}
```

`BACKGROUND_KEY` is passed in from `assistantNudgePolicy.js` by the hook, so the policy module imports nothing.

## LH-V1-6 Loader and playback: `useClosingVideo()`

State: `stage` ∈ `idle | off | armed | ready | attached | failed`, plus `paused` (visitor choice), `blocked` (autoplay refused), `inView`, `tabVisible` and `started` (the mounted video has fired `playing` at least once; DQ-V1-1 A). The server and first client render use `idle`.

1. **Mount (effect only).** If `!canPlayClosingVideo(window)`, or no source type is playable (`hasPlayableSource` with a throwaway `video` element's `canPlayType`), go to `off`. That is permanent for the page view: no video and no control. Otherwise read `startsPaused(readKey, BACKGROUND_KEY)` into `paused` and go to `armed`.
2. **Attach trigger.** One IntersectionObserver on `.closing-media` with `rootMargin: CLOSING_VIDEO_ATTACH_MARGIN` and `threshold: 0`. On the first intersecting entry, disconnect it and re-check `canPlayClosingVideo(window)` (go to `off` if it now fails). Then:
   - if `paused`, go to `ready`: the control shows with `aria-pressed="true"`, and **no video file is requested** (GV-3);
   - otherwise go to `attached` and render the `<video>` with its sources.
3. **In view and tab visibility.** A second IntersectionObserver (`threshold: 0`, no margin) on `.closing-media` sets `inView`. A `visibilitychange` listener sets `tabVisible`.
4. **Playback effect (in `attached`).** `shouldPlay = !paused && !blocked && inView && tabVisible`.
   - If `shouldPlay` and the element is paused, call `video.play()`. On rejection, set `blocked = true`: the control shows `aria-pressed="true"`, and nothing is stored.
   - If not `shouldPlay`, call `video.pause()`.
   - Pausing off-screen or on a hidden tab happens in the observer or listener callback (AC-V1-13, well under 1 s).
   - No pause path changes `started`, so a paused video stays visible on its frame (rule 6).
5. **Toggle.**
   - Pause: `paused = true` and `writeKey(CLOSING_VIDEO_KEY, 'paused')`.
   - Play: `paused = false`, `blocked = false` and `removeKey(CLOSING_VIDEO_KEY)`. From `ready`, go to `attached` (the first video request). If `play()` is rejected after a Play press, go to `failed`.
   - Storage failures return `false` silently, and the in-memory state still works (AC-V1-12).
   - `aria-pressed` is `paused || blocked`.
6. **Errors.** An `error` listener on the **last** `<source>` (all sources exhausted) and on the `video` element moves to `failed`: the video unmounts and the control is removed. The poster or gradient stays. No exception escapes, and no uncaught error appears in the console (FR-V1-10, AC-V1-15, AC-V1-17).
7. **Reduced motion and forced colours, live.** `change` listeners on `matchMedia('(prefers-reduced-motion: reduce)')` and `matchMedia('(forced-colors: active)')`. When either matches, the video pauses and the stage moves to `off` (video unmounted, control removed) in the same task (AC-V1-06). Motion does not restart if the setting is turned off again during the page view, which is the simplest safe behaviour. The CSS rules in LH-V1-8 hide the layer immediately as a backup.
8. **`playing` event (amended at Gate B, DQ-V1-1 A).** A `playing` listener on the video sets `started = true` once; it is never set back to `false` while the same element is mounted. There is **no** `pause` listener for visibility. `started` resets to `false` whenever the video unmounts (`failed`, `off`, cleanup), so a later re-attach (for example Play from `ready`) starts hidden again until its own first `playing`. `started` drives `data-state="started"` on `.closing-media` (LH-V1-4 rule 6); when `started` is false the attribute is absent.
9. **Cleanup on unmount** (route change): disconnect both observers, remove the listeners, call `video.pause()`, remove the sources and call `video.load()`, so the download stops.
10. **None of these:** rAF, intervals, timeouts, scroll listeners or analytics calls. The rise hook and the FEAT-005 hooks are not touched and share no state.

**Known trade-off (VQ-4 A).** The new key holds only `"paused"` (FR-V1-07). A paused living background therefore keeps the video paused on every load, even if the visitor pressed Play on the video in an earlier visit. Un-pausing the hero background clears it. Proposed as accepted (GV-6).

## LH-V1-7 Register entries (FR-V1-11, VQ-2 A, VQ-7, VR-8)

Two entries appended to `HOMEPAGE_LOWER_IMAGE_REGISTER`, inside the existing pure IIFE. They are built by a small `aiGeneratedMedia(entry)` helper beside `originalArtwork`:

```js
{ id: 'VID-01', type: 'B', medium: 'video', section: 'S-6',
  source: 'AI-generated (Google Gemini), abstract, no people',                 // D-45
  author: 'Owner, generated with Google Gemini', generator: 'Google Gemini',
  licence: 'Owner-supplied AI-generated media; provenance recorded',
  provenance: 'Generated 2026-11-26; visible watermark cropped out, as the owner directed at Gate A (VQ-7); account terms not yet confirmed by the owner (VR-8); SynthID retained; 1280x400 seamless loop, darkened, desaturated, light blur, audio removed',
  termsConfirmed: false,                                                        // VR-8, GV-4
  consentRecord: null, date: '2026-11-26', permittedUse: 'Decorative background, S-6, homepage preview',
  alt: '', caption: null, width: 1280, height: 400 },
{ id: 'VID-02', medium: 'poster', /* same provenance fields */ }
```

- The wording avoids every AC-15 banned term, including "network", "fibre" and "cable".
- No account identity, email or other personal data is recorded.
- Type B keeps its meaning: "not a real installation photo". The `licence === 'Original, SAURIK IT'` rule now applies only to type B entries **without** a `generator` (LH-V1-9 rescoping).

## LH-V1-8 Styles

Inside the new delimited V1 block (itself inside the FEAT-006 block):

- `.lower-closing > .wrap { position: relative; z-index: 1; }`. This is not a `[data-rise]` selector and sets no start state.
- `.closing-media { position: absolute; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }`.
- Poster and video: `position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 100% 50%` at every width (design.md V1-2 and V1-6). The `picture` element needs no style.
- `.closing-media__video { visibility: hidden; }` and `.closing-media[data-state="started"] .closing-media__video { visibility: visible; }` (DQ-V1-1 A). There is no rule that hides the video when it is paused.
- `.closing-media__overlay`: CSS gradients only, `position: absolute; inset: 0`, with the values in design.md V1-3 as approved (DQ-V1-2 A). At ≥1024 px: the two glow radials at 0.22 over `linear-gradient(90deg, rgb(21 47 71 / .84) 0%, rgb(21 47 71 / .84) 62%, rgb(24 51 77 / .76) 74%, rgb(24 51 77 / .76) 100%)`. At ≤1023 px (`@media (max-width: 1023px)`): the same radials over a flat `rgb(21 47 71 / .84)` layer. Copy the V1-3 block verbatim; do not tune alphas without re-running the design.md V1-4 contrast method.
- **Poster below 768 px (DQ-V1-3 A).** The poster stays visible under the overlay at every width, including 360 and 390. There is no rule that hides `.closing-media` or the poster below 768 px; only the video and the control are absent there (the JS never attaches them).
- `.closing-video-toggle`:
  - `position: absolute`
  - `min-height: 44px`, and at least 44 px wide
  - a visible `:focus-visible` ring at ≥ 3:1 on the band
  - colours per the designer
- Hover and focus transitions go inside a `@media (prefers-reduced-motion: no-preference)` block within the V1 block.
- `@media (prefers-reduced-motion: reduce)`: `.closing-media__video, .closing-video-toggle { display: none; }`. This backs up the JS, which already never attaches.
- `@media (forced-colors: active)`: `.closing-media, .closing-video-toggle { display: none; }` (AC-V1-04 e).
- `@media print`: hide the same two.
- **Banned in the block** (inherited from the FEAT-006 checks): `infinite`, `@keyframes`, `figcaption`, `filter:` (including `backdrop-filter`), `mix-blend-mode`, `will-change` and `content-visibility`. The blur and darkening are already in the files, so no CSS filter is needed.

## LH-V1-9 Automated tests (`test/verify_homepage_preview.cjs`, delimited `// FEAT-006 V1` section)

### Rescoped existing assertions (VR-11)

| Today | Change |
| --- | --- |
| Item 15: `No raster images in the lower sections` (no `<img` in the whole region) | No `<img` in S-1 to S-5. S-6 has exactly one `<img`, inside `[data-closing-media]`, with `alt=""`, `loading="lazy"`, `decoding="async"`, `width="1280"`, `height="400"` and a `src` ending in the poster JPEG. It is preceded by `<source type="image/webp" srcset="…poster…webp">`. |
| Item 15: `No visuals in S-5 or S-6` (`data-illustration`) | Unchanged (still true). Add: S-5 has no `<img`, `<picture` or `<video`. |
| Item 6, register: ids `deepEqual` IL-01 to IL-06; `illustrationKeys` equal all register ids; type B requires `licence === 'Original, SAURIK IT'` | Ids `deepEqual` `[IL-01 … IL-06, VID-01, VID-02]`. `illustrationKeys` equal the `IL-` entries only. The original-licence rule applies to type B entries without `generator`. `ILLUSTRATION_SECTIONS` gains `VID-01: 'S-6'` and `VID-02: 'S-6'`. |
| Copy oracle | `D.alts` gains `'VID-01': ''` and `'VID-02': ''`. Add D-44 as `closingVideo: { pauseLabel }`, deep-equal to `HOMEPAGE_LOWER_CLOSING_VIDEO`. The oracle-string filter `^(IL|S)-\d+$` becomes `^(IL|S|VID)-\d+$`. The JSX-literal check also covers `ClosingBandVideo.jsx`. |
| Item 9, bundle markers | Add `closing-band`, `Google Gemini`, `closing-video-toggle` and D-44. Each must be present only when the flag is on. |

These stay **unchanged**: the G-6 assertion (`homepage-preview-media` absent in both states), the static count of one `data-nudge-avoid`, and the count of six `data-rise` targets.

### New checks

1. **Flag off (FR-V1-12, AC-V1-19 item 1).** Walk all of `dist/`. No file name contains `closing-band`, and no HTML, JS or CSS file contains `closing-band`.
2. **Flag on, shipped files.** The test holds the four file names with their pinned hashes as its oracle. `src/config/homepagePreview.js` reads the Vite `define` global and cannot be imported by `node`, so the test checks that the config source contains each name. `dist/homepage-preview/` must contain exactly those four `closing-band` files. Check each file:
   - **Size:** each video ≤ 1,600,000 B (NFR-V1-01); each poster ≤ 30,720 B.
   - **Signature:** WebM `1a45dfa3`; MP4 `ftyp` at byte 4; WebP `RIFF…WEBP`; JPEG `ffd8ff`.
   - **MP4 faststart:** `moov` comes before `mdat`.
   - **No audio:** the MP4 `hdlr` types exclude `soun`, and the WebM contains no `A_OPUS`, `A_VORBIS` or `A_AAC`.
   - **SHA-256 pinned to the reviewed files (GV-5):**
     - WebM `788a93351b2f7b42fd1d81711b005a91a86827d0716bc9ac7d90ad7d8a32ec65`
     - MP4 `f05b384a227032f9c685c225abab5dca76bdb1b67f2b0f72ae35e5a1b60b8bb4`
     - WebP `efaac764e231093239825dede9c5728072382eec9d21044ea971d864c62993bd`
     - JPEG `0c781d4103c4207255d2c9e1c631c7fb149f3f63f3b4a389b031ed6838f94fae`
3. **Static preview HTML (FR-V1-05, AC-V1-05).**
   - None of these appear anywhere in the preview HTML: `<video`, `autoplay`, `<source` with `type="video/`, `poster=`, `closing-video-toggle`.
   - `[data-closing-media]` has `aria-hidden="true"` and comes before the `.wrap`.
   - The AC-11 label, `h2`, body and button checks are unchanged.
4. **Component source (FR-V1-01, FR-V1-02, FR-V1-06, FR-V1-13).**
   - `ClosingBandVideo.jsx` contains `muted`, `loop`, `playsInline`, `aria-hidden="true"`, `aria-pressed`, `data-nudge-avoid` and `type="button"`.
   - The WebM `<source` comes before the MP4 `<source`.
   - It contains no `autoPlay`, `controls`, `<track` or `title=`.
   - Its label comes from `HOMEPAGE_LOWER_CLOSING_VIDEO`.
5. **Policy (node import of `closingVideoPolicy.js`).**
   - Constants: `CLOSING_VIDEO_KEY === 'closing-band-video'`, `CLOSING_VIDEO_MIN_WIDTH_PX === 768`, and the attach margin.
   - `canPlayClosingVideo` is false for `undefined`, without `IntersectionObserver`, with `saveData: true`, under reduced motion, under forced colours, and below 768 px. It is true for a complete stub.
   - `hasPlayableSource` returns false when both types give `''`, and true when either gives `'maybe'`.
   - `startsPaused` is true when either key reads `'paused'`, and false for a reader that returns `null`, as `readKey` does when storage throws.
   - The policy source contains no `window.` or `document.`.
6. **Hook source (`useClosingVideo.js`).**
   - It contains `rootMargin`, `visibilitychange`, `.play(` with a rejection handler, and `writeKey(`/`removeKey(` with `CLOSING_VIDEO_KEY`.
   - The hook and `ClosingBandVideo.jsx` sources, read together, contain `'playing'` (or `onPlaying`) and `started`, and contain neither `addEventListener('pause'` nor `onPause` (DQ-V1-1 A). Calls to `video.pause()` are expected and are not matched by this check.
   - It contains none of `requestAnimationFrame`, `setInterval`, `setTimeout`, `addEventListener('scroll'`, direct `localStorage` access, or `fetch(`.
7. **Register (AC-V1-20).** `VID-01` and `VID-02` each have:
   - every FR-V1-11 field non-empty
   - `type === 'B'` and `section === 'S-6'`
   - a `source` containing "AI-generated" and "Google Gemini", and `generator === 'Google Gemini'`
   - `alt === ''`, `width` 1280 and `height` 400
   - a boolean `termsConfirmed`

   Their text must also pass the AC-15 claims scan (no "network").
8. **CSS.**
   - The V1 block sits inside the FEAT-006 block, before its end marker.
   - It has the forced-colours, reduced-motion and print rules from LH-V1-8.
   - `.closing-video-toggle` has `min-height: 44px`, and `.closing-media` has `pointer-events: none`.
   - The video's visible rule keys on `[data-state="started"]`; the block contains no `data-state="playing"` selector (DQ-V1-1 A).
   - The existing FEAT-006 bans cover the block.

### Not automated (QA stage 6, TC-V1-XX on the built preview)

- AC-V1-01: playback, audio and hit-testing.
- AC-V1-02: accessibility tree.
- AC-V1-03: network log.
- AC-V1-04: each poster-only condition.
- AC-V1-06.
- AC-V1-07 and AC-V1-08: per-frame contrast and button prominence.
- AC-V1-09 to AC-V1-18: keyboard, storage, off-screen pause, nudge, failures and slow network.
- AC-V1-21: LCP and CLS.
- AC-V1-22: the base re-run.

Hash and LCP numbers for routes stay out of `npm.cmd test`, as before.

## LH-V1-10 Budget and performance (NFR-V1-01, NFR-V1-03)

| Item | Limit | How held |
| --- | --- | --- |
| Video per page view | One file, ≤ 1,600,000 B; zero under any FR-V1-04 condition | One `<video>` with typed sources; attached only after `canPlayClosingVideo`; file sizes tested (LH-V1-9 item 2) |
| Poster | ≤ 30 KB (WebP 13,848 B; JPEG 24,257 B) | Tested; lazy `img` |
| Initial load | No video bytes; poster deferred by native lazy loading | No `<video>` in the server HTML |
| Code | Counts toward the ~20 KB gzip lower-page target | The developer records the flag-on gzip delta (expected under 2 KB; an estimate, not measured) |
| LCP | Hero text; median within +100 ms of the base | Nothing in S-6 can be an LCP candidate on a load from the top (V-A2); QA measures it (AC-V1-21) |
| CLS | ≤ 0.01 | Absolute media layer; no box size changes; a `visibility` switch only |
| Requests and origins | Same origin only; no new dependency | `/homepage-preview/…` paths; empty `package.json` diff |
| Main thread | Two observers, two listeners, browser-driven decode | No per-frame JS |

## LH-V1-11 Failure behaviour

| Condition | Result |
| --- | --- |
| JS off, bundle blocked or hydration fails | Lazy poster over the band, with the overlay; no `<video>` and no control (AC-V1-04 f) |
| Narrow, Save-Data, reduced motion, forced colours, no `IntersectionObserver`, or no playable type | Stage `off`: no video request, no control. Forced colours also hides the poster (CSS). |
| Visitor paused earlier (either key) | Stage `ready`: poster plus a pressed control; no video request until Play |
| Video blocked or decode error | `failed`: poster or gradient, control removed, no uncaught error |
| `play()` rejected before the first `playing` | Poster stays; the control shows pressed (`blocked`); Play retries; a second rejection goes to `failed` |
| `play()` rejected after the video has played (for example on resume) | The video stays visible on its current frame (DQ-V1-1 A); the control shows pressed; same retry rule |
| Paused by the control, off-screen or on a hidden tab, after the first `playing` | The video stays visible on its current frame; no swap to the poster (DQ-V1-1 A) |
| Poster blocked | Overlay over the existing gradient band; text unchanged (AC-V1-16) |
| Storage blocked | Works for the page view; nothing remembered (AC-V1-12) |
| Slow network | Poster until `playing`; no height change (AC-V1-18) |
| A media file missing at build time | The flag-on build fails loudly at the copy; flag-off is unaffected |
| Register entry removed | No media layer and no control render; S-6 returns to the Gate B design |
| Flag off | No copy, no V1 code in the bundle, no V1 markup |

## LH-V1-12 Design assumptions (settled at Gate B, 2026-11-27, against design.md "Amendment V1 design")

1. **Placement.** Confirmed. The control sits outside `.wrap`, absolutely positioned at the top right of the band, right edge on the `.wrap` right edge (design.md V1-8: top 24 px at ≥1024, 16 px at 768 to 1023, with the `right: max(…)` values given there). It must not overlap the S-6 text or button at 768, 1024 or 1440 px, or the floating launchers when S-6 is mid-viewport (AC-V1-09 item 5). Its DOM position (after `.wrap`) and Tab order stay.
2. **Look.** Confirmed: a pill with a visible D-44 label, a Lucide Pause/Play icon and pressed styling on `[aria-pressed="true"]`, with the fills, borders and focus ring in design.md V1-8 (VQ-5 A).
3. **Overlay (DQ-V1-2 A).** CSS gradients only, in a `.closing-media__overlay` element, present whenever the media layer shows, including over the poster and over the bare gradient when the poster is blocked. Values: design.md V1-3, 0.84 on the text side and 0.76 on the right side at ≥1024 px, and a flat 0.84 at ≤1023 px (LH-V1-8). Ink-compensated colours `rgb(21 47 71)` and `rgb(24 51 77)`.
4. **Fit and seam (VR-9).** `object-fit: cover; object-position: 100% 50%` at every width (design.md V1-6). The seam is handled by the ink-compensated overlay (design.md V1-5); no `mask-image` is needed. No `filter` or blend mode.
5. **Poster below 768 px (DQ-V1-3 A).** Confirmed: phones (360, 390) get the lazy poster under the flat 0.84 overlay, at the same cover fit. No CSS hides it below 768 px.
6. **No fade.** Confirmed. The switch from poster to video is instant on the first `playing`. **Pause (DQ-V1-1 A):** after the first `playing`, a paused video stays visible on its current frame (LH-V1-4 rule 6, LH-V1-6 item 8).
7. **The S-6 rise is unchanged.** It applies only to `.wrap`; the media layer and the control do not rise.

## LH-V1-13 ADR

The [ADR-007 addendum V1](../decisions.md#adr-007--progressive-enhancement-scroll-motion-and-registered-inline-illustrations) (Proposed for Gate B) records three precedents:

1. Decorative video is its own class of ambient motion. It follows the ADR-006 Decision 1 safeguards, but starts from JS rather than CSS.
2. Owner-supplied AI-generated media is registered as type B, with its generator and provenance.
3. Preview-only media ships through the gated `dist/homepage-preview/` copy step, never through `public/`.

## LH-V1-14 Rollback

- **Withdraw the review:** unset `HOMEPAGE_PREVIEW` and rebuild. `/` is unaffected in every case.
- **Withdraw the video only** (V1.11, VQ-7 or VR-8):
  1. Remove the `VID-01` and `VID-02` register entries. The media layer and the control stop rendering.
  2. Remove the four names from the config and the copy lines from `prerender.js`, so the files stop shipping.
- **Revert by commit** (the plan.md Amendment V1 groups):
  - V1-C (UI) can be reverted alone.
  - V1-B (data and policy) only together with or after V1-C.
  - V1-A (gating) last, or together with V1-B and V1-C.
- **Visitor-side residue:** at most the `closing-band-video = "paused"` key, which is harmless if left behind.
- After any rollback, rebuild both modes and compare the `<main>` hashes with the V1 step 0 baselines.

## LH-V1-15 Security and privacy

- No new endpoint, secret, provider call, analytics event or third-party origin.
- One functional storage key, holding `"paused"` only, accessed through the `try/catch` accessors (ADR-006 Decision 2).
- The files carry encoder tags only (LH-V1-1).
- The register holds no account identity or personal data.
- Before any public rollout, the owner's ADR-006 decision on mentioning functional keys on the Privacy page must also cover `closing-band-video`.

## LH-V1-16 Owner questions for Gate B (each with a recommended option)

- **GV-1 · Media location.** **Recommended:** copy into `dist/homepage-preview/`, beside `preview.css` and the font, in flag-on builds only. *Alternative:* re-create `dist/homepage-preview-media/`, which reverses the G-6 assertion.
- **GV-2 · What goes into the repository (VR-10).** **Recommended:** commit only the four web files (about 3.16 MB) under `docs/homepage-lower/assests/web/`. Keep the 7.85 MB original outside git, held by the owner. Its size and SHA-256 (`3627de6d138c30ba369605224a512b83cea00ad3af9733dd0d79d29d422056f9`) are recorded here as the provenance link. *Alternative:* commit the original as an in-repo provenance record.
- **GV-3 · Visitors who paused earlier.** **Recommended:** if the stored choice (either key) is "paused", show the pressed control over the poster and download **no** video until the visitor presses Play. *Alternative:* load the video paused on its first frame, which costs about 1.5 MB for a visitor who asked for less motion.
- **GV-4 · Account terms (VR-8).** **Recommended:** allow the local preview build now, with `termsConfirmed: false` in the register. The owner's confirmation of the Gemini account terms becomes a Gate C precondition for any public rollout. *Alternative:* block the V1 build until the terms are confirmed.
- **GV-5 · Pinning the reviewed files.** **Recommended:** `npm.cmd test` pins the SHA-256 of the four shipped files, so any re-encode needs a fresh watermark check (VQ-7) and a deliberate hash update. *Alternative:* check sizes and signatures only.
- **GV-6 · VQ-4 A side effect.** Because the key holds only `"paused"`, a paused living background keeps the video paused on later loads, even after the visitor pressed Play on the video. **Recommended:** accept; un-pausing the hero background clears it. *Alternative:* store `"playing"` as an explicit override, which changes FR-V1-07 and AC-V1-10 item 5.
- **GV-7 · Build sequencing.** **Recommended:** start the V1 build only after base FEAT-006 T-08 and T-09 have reported. If either produces fixes, take the V1 step 0 baselines after them, so base and V1 defects stay attributable. *Alternative:* build in parallel, with base QA running on the retained `%TEMP%\saurik-f006-build` copy, and re-baseline later.
- **GV-8 · How the 1,600,000 B budget is measured (QA-V1-Q3).** With the cache disabled, a looping video may re-request byte ranges on each loop. The MP4 is 1,582,885 B, so even a small re-fetch would break a literal whole-page-view reading. The design cannot prevent a browser's re-fetch; only a smaller file or a one-time play could. **Recommended:** read NFR-V1-01 as "one file, and no more than 1,600,000 B transferred up to the end of the first full loop". Record later loop bytes as an observation, and also measure once with the cache enabled (the normal visitor case). *Alternative:* keep the literal reading and, if it fails, ask the coordinator for the lighter VQ-6 B encode.

## LH-V1-17 Answers to QA's V1 questions (for QA; the design does not change the TCs)

- **QA-V1-Q2:** the key is `closing-band-video`, and its only value is `"paused"` (LH-V1-5).
- **QA-V1-Q3:** see GV-8.
- **QA-V1-Q4:** eligibility, including the 768 px width, is evaluated after hydration and again just before attaching. After attaching, a resize or rotation does not detach the video; it scales with the band. 767 px and narrower is poster-only.
- **QA-V1-Q5:**
  - When reduced motion turns off again, motion is not restarted during the page view.
  - Forced colours turned on mid-session stop the video in the same way as reduced motion (stage `off`), and CSS hides the layer immediately.
  - Save-Data is not tracked after load.
- **QA-V1-Q6:** a paused `living-background` wins, so the next load starts paused (GV-6).
- **QA-V1-Q8:** the register says the account terms are **not yet confirmed** and has `termsConfirmed: false` (LH-V1-7). It claims only the watermark crop the owner directed.
