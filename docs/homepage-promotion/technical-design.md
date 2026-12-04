# FEAT-007 — Technical design: homepage promotion and site-wide SEO fixes

- **Status:** Proposed for owner review at **Gate B** (T-06). Nothing here is approved for build until T-06 is checked.
- **Role:** Solution Architect (stage 2). **Date:** 2026-12-04.
- **Input:** [spec.md](spec.md), with Gate A approved on 2026-12-04 (T-02): Q1 to Q13 take the defaults, P-01 to P-20 are approved, and GV-4 is confirmed. QA questions are in [task.md](task.md) under "QA questions". The designer's mockups are in `design.md` (parallel work).
- **Skills:** `role-solution-architect`, `architect-context-assessment`, `solution-design`, `architecture-tradeoff-analysis`, `website-security-architecture`, `architecture-decision-records`, `implementation-planning`, `maintainable-code` principles. Pre-flight: `agent-memory/architect-lessons.md` (lessons 003 and 004 applied) and `agent-memory/shared-lessons.md`.
- **ADR:** [ADR-008](../decisions.md) (proposed). It supersedes ADR-005 and amends ADR-006 and ADR-007 addendum V1.
- **Plan:** [plan.md](plan.md). **Checklist:** [task.md](task.md).

---

## PR-1 Context assessment (verified 2026-12-04 in the working tree)

| Fact | Evidence |
| --- | --- |
| `/` renders `src/pages/Home.jsx`. `<Home preview />` renders `HomepagePreview` only when `__HOMEPAGE_PREVIEW_ENABLED__` is true. | `src/App.jsx:90-91`, `src/entry-server.jsx:66-67`, `src/pages/Home.jsx:87` |
| The prerender script uses the **Vite dev server's SSR loader** (`createServer` + `ssrLoadModule`), not an SSR build. As a result, any Vite asset import (`?url`, hashed `new URL(...)`) gives a dev path in prerendered HTML and a hashed path on the client. URLs that appear in SSR markup must be **stable, unhashed paths**. | `scripts/prerender.js:43-52` |
| The preview stylesheet (`HomepagePreview.css`, 751 lines, 49,985 bytes, 9,952 bytes gzip) is not imported by Vite. It is copied to `dist/homepage-preview/preview.css` and linked from inside `<main>`. Its `@font-face` uses `url("./InterVariable-latin.woff2")`. | `HomepagePreview.jsx:63-64`, CSS lines 1-7 |
| All CSS rules are scoped to `.homepage-preview-opening`, `.pv-*` or feature-specific class prefixes. The one exception is a `:root` block that declares only `--fab-*` custom properties. No bare element, `html`, `body` or `*` selector exists at the top level. | grep of selector lines, CSS line 542 |
| The current global CSS bundle is 109,788 bytes (17,515 bytes gzip). | `dist/assets/index-*.css` from the last local build |
| The font subset `InterVariable-latin.woff2` is 64,356 bytes. It and `Inter-OFL.txt` are in `docs/homepage-redesign/`, which is untracked. The four closing media files (3.16 MB) are in `docs/homepage-lower/assests/web/`, also untracked. | `ls`, git status |
| DEF-08 compact controls switch on `__HOMEPAGE_PREVIEW_ENABLED__ && pathname === '/homepage-preview'` in `Footer.jsx`, `WhatsAppCTA.jsx` and `ChatWidget.jsx`. | grep |
| `PageMetadata` updates `og:title` and `og:description` on navigation, but **not `twitter:title` or `twitter:description`**. As a result, AC-20 ("after client-side navigation") would fail today. | `PageMetadata.jsx:80-110` |
| `/arthos/` and `/track/` are **static files** in `public/`. Vercel serves them by rewrite. Their built `<head>` does **not** come from `PAGE_METADATA`, which applies only after client-side navigation into the SPA route. | `vercel.json`, `public/arthos/index.html:6-27` |
| `vercel.json` has `cleanUrls: true` and no catch-all SPA rewrite. Locally, `vite preview` falls back to `index.html` (200) for unknown and extensionless paths. That is why the preview build wrote `.html` aliases. | `vercel.json`, `prerender.js:125-128` |
| The mobile menu is a native `<dialog aria-labelledby="menu-title">` whose title is an `h2`. No other heading is in `Header.jsx`. | `Header.jsx:312-314` |
| Only `src/pages/Home.jsx` contains these strings: "Software, Field-Team Tools and IT Services in Tripura", "Direct founder engineering", "Tripura & Northeast deployment", "Rubber & Bamboo Processing", "Hardware & Regional Support" and `home-heading`. "Explore Saurik Track", "Spoofing", "Tamper" and "Engineered for" also appear in other routes. | grep over `src/` and `public/` |
| Browser storage on the site: `living-background` and `assistant-nudge` (FEAT-005), and `closing-band-video` (V1, written only by its toggle). Metrics use `site-metrics` (the consent choice, set from `/privacy`), plus `metrics-browser` and session `metrics-tab`, only after opt-in. The chat widget stores nothing. | grep of `localStorage` and `sessionStorage` |

---

## PR-2 Options and decisions

### PR-2.1 How the homepage stylesheet reaches `/` (FR-06, R-2)

| Option | `/` first paint | Client navigation to `/` (logo click) | Other routes | Fits the SSR constraint | Verdict |
| --- | --- | --- | --- | --- | --- |
| **A. Bundle it with the global CSS** (import in `src/main.jsx`) | One render-blocking CSS file in `<head>`. There is no extra round trip, so it can be faster than the preview's in-body link. | Styles are already loaded, so there is no unstyled flash. | Adds about 10 KB gzip of render-blocking CSS. The rules are scoped, so they do not apply. The `<head>` change is the CSS hash only. | Yes. `main.jsx` is client-only, so SSR never loads the CSS. | **Chosen** |
| B. A stable public file `/home/home.css` linked inside `<main>` of `/` | Second stylesheet request (+1 RTT at 150 ms) | **Unstyled flash** until the link loads. This is common, because the logo links to `/`. | No change | Yes | Rejected (flash on the most common internal navigation) |
| C. Vite `?url` import or a lazy route chunk | — | — | — | **No.** Prerender uses the dev SSR loader, so URLs differ between server and client. `renderToString` cannot resolve `lazy`. | Rejected |

**Decision PR-D1:** Rename the file to `src/components/Homepage.css`. Import it in `src/main.jsx` immediately after `./index.css`, so the cascade order matches today's (Tailwind first, homepage rules after). Remove the in-body `<link rel="stylesheet">`. A **scoping guard** test (PR-9) keeps every rule scoped, now that the file is global. The cost on other routes is about 10 KB gzip of extra render-blocking CSS. QA reports it as a measurement (report only). That is recorded as trade-off T-1 for Gate B.

### PR-2.2 Font

**Decision PR-D2:** Copy `docs/homepage-redesign/InterVariable-latin.woff2` and `Inter-OFL.txt` to **`public/fonts/`** (git-tracked). The full master `InterVariable.woff2` stays in `docs/` and never ships.

- `@font-face` uses `url("/fonts/InterVariable-latin.woff2")`. This is an absolute public URL, so Vite keeps it unchanged.
- The preload `<link rel="preload" href="/fonts/InterVariable-latin.woff2" as="font" type="font/woff2" crossorigin="">` stays inside the `/` markup (`Homepage.jsx`). As a result, no route's `<head>` changes (QA-Q10).
- The font file is emitted on every build, but it is fetched only where the family is used, which is `/`.
- It is unhashed, so Vercel revalidates it by ETag. If the font file ever changes, rename it.
- The Google Fonts `<link>` in `index.html` stays unchanged (O-4 is deferred). Changing it would alter every route's `<head>`, which NFR-03 forbids.

### PR-2.3 Closing video media location and switch (FR-06, FR-07, ADR-007 addendum V1 Decision 3)

| Option | Withdrawn state is AC-11-clean (no `closing-band*` in `dist/`) | Enabling later | Verdict |
| --- | --- | --- | --- |
| `public/media/` | **No.** Vite always copies `public/`, so 3.1 MB would ship and AC-11 would fail. | One line | Rejected |
| Leave the files untracked in `docs/` | Yes | Needs committing the files and re-adding a copy step and two register entries. That is several files, and the build copies from `docs/` (FR-06). | Rejected |
| **Tracked at `media/closing-band/` (repo root, outside `public/`). Prerender copies them to `dist/media/closing-band/` only when the register has VID-01 and VID-02. A single boolean controls whether those entries are in the register.** | Yes | **One line:** `CLOSING_VIDEO_ENABLED = false` → `true` | **Chosen** |

**Decision PR-D3:**

- **Source:** `media/closing-band/` (moved from `docs/homepage-lower/assests/web/`). The file names do not change.
- **Served URL:** `/media/closing-band/<file>`. The same URL works under `npm.cmd run dev`, because Vite serves files under the project root.
- **Switch:** In `src/data/homepageLowerContent.js`:

  ```js
  // FEAT-007 / ADR-008: owner-reviewed switch. true adds VID-01 and VID-02 to the register, ships the S-6 video
  // and poster, and extends the privacy notice. Preconditions: TC-V1-08 by eye, O-9 decided, media tracked.
  export const CLOSING_VIDEO_ENABLED = false;
  export const CLOSING_VIDEO_REGISTER_ENTRIES = [ aiGeneratedMedia({ id: 'VID-01', medium: 'video' }),
                                                  aiGeneratedMedia({ id: 'VID-02', medium: 'poster' }) ];
  export const HOMEPAGE_LOWER_IMAGE_REGISTER = [ ...artwork, ...(CLOSING_VIDEO_ENABLED ? CLOSING_VIDEO_REGISTER_ENTRIES : []) ];
  export const hasClosingVideo = (register = HOMEPAGE_LOWER_IMAGE_REGISTER) =>
    ['VID-01', 'VID-02'].every((id) => register.some((entry) => entry.id === id));
  ```

  `hasClosingVideo()` is the **single predicate** used by `HomepageLower.jsx` (render), `scripts/prerender.js` (copy), `livingSiteContent.js` (privacy wording) and the test suite. All four therefore agree.
- **Register update for GV-4:** `aiGeneratedMedia` sets `termsConfirmed: true`. The provenance text records "account terms confirmed by the owner on 2026-12-04 (GV-4)". `permittedUse` becomes "Decorative background, S-6, homepage".
- **Withdrawal at launch (QA-Q12, AC-11):** The **exported register** (`HOMEPAGE_LOWER_IMAGE_REGISTER`) contains **no VID-01 or VID-02 entry**. This is the register that ADR-007 Decision 2 makes the single source for the component and the tests, and AC-11 checks it. The entry definitions stay in source under `CLOSING_VIDEO_REGISTER_ENTRIES`, so re-enabling is one reviewed line. This implements FR-07 ("VID-01 and VID-02 removed from the image register") through the switch the brief asked for. If the owner reads FR-07 as "the entry definitions must be deleted from source", the alternative is to delete `CLOSING_VIDEO_REGISTER_ENTRIES`. Re-enabling then means re-adding two data lines (owner decision OD-2).
- **Build stays green in both states:**
  - Disabled: prerender does not touch `media/`, so the build passes even if the folder is absent.
  - Enabled: `fs.copyFileSync` throws on a missing file, so the build fails loudly.
  - Tests in either state: if the source files exist, they must match the pinned SHA-256 values (the reviewed set, GV-5).
- **Other changes the switch makes when enabled:**
  - The privacy paragraph gains the video clause (OD-3).
  - The test suite runs the V1 checks against `/`.
  - All AC-V1 criteria must be re-run on `/` (FR-07).

### PR-2.4 Retiring the preview (FR-05, AC-08)

Retire everything **and rename** files and identifiers, so that a case-insensitive search for `homepage[-_]?preview` and `HOMEPAGE_PREVIEW` over `src/`, `scripts/`, `public/`, `index.html` and `vite.config.js` returns nothing. A case-sensitive search alone would miss `HomepagePreview.jsx`.

| From | To |
| --- | --- |
| `src/components/HomepagePreview.jsx` | `src/components/Homepage.jsx` (default export `Homepage`) |
| `src/components/HomepagePreview.css` | `src/components/Homepage.css` |
| `src/components/PreviewFloatingControls.jsx` | `src/components/HomeFloatingControls.jsx`. `isHomepagePreviewPath` becomes `isHomePath`. |
| `src/data/homepagePreviewContent.js` | `src/data/homepageContent.js`. `HOMEPAGE_PREVIEW_{BRAND,HERO,DIVISION_CARDS,STRIP,SUPPORT_FALLBACK,REASONS}` become `HOMEPAGE_*`. |
| `src/config/homepagePreview.js`, `src/config/homepagePreviewPath.js` | Deleted. They are replaced by `src/config/homepageMedia.js` (font URL and closing media names and URLs). |
| `scripts/homepage-preview-config.js` | Deleted |
| CSS class `homepage-preview-opening`, attribute `data-homepage-preview` | `homepage-opening`, `data-homepage` |
| ids `preview-hero-title`, `preview-reasons-title` | `home-hero-title`, `home-reasons-title` |
| `vite.config.js` `define.__HOMEPAGE_PREVIEW_ENABLED__` and its import | Removed |
| `public/site-metrics.js` line 8 (preview exclusion) | Removed |
| `test/verify_homepage_preview.cjs` | `test/verify_homepage.cjs` (FR-12 "successor"). `package.json` is updated, and the suite count stays at 13. |

The `pv-` class prefix (`pv-fab`, `pv-nudge`) is **kept**. Neither search matches it, and about 40 selectors and test regexes depend on it. Renaming it would be churn without user value (trade-off T-4).

**How `/homepage-preview` resolves after retirement (QA-Q3):**

- **Vercel (production, by platform behaviour; not verified because no deployment is authorized):**
  - There is no catch-all rewrite, and `dist/homepage-preview*` will not exist.
  - Vercel therefore serves the output's `404.html` with **HTTP 404**. This is the prerendered `NotFound` page with `robots noindex,follow` and canonical `/404`.
  - `/homepage-preview.html` is also a 404, because the file is gone.
  - QA can confirm this only on an authorized preview deployment (T-15). Until then it stays an observation.
- **Local `vite preview`:**
  - Today it serves `dist/index.html` (200, `index,follow`) for any unmatched path. It also serves the homepage HTML for extensionless routes such as `/hardware`, which then re-renders on the client after a hydration mismatch.
  - FEAT-007 adds a small **preview-server-only plugin**, `previewCleanUrls()`, in `vite.config.js` (`configurePreviewServer`). It changes nothing in `dist/` and nothing in `npm run dev`. For GET and HEAD requests that are not `/api/*`, have no file extension, and accept HTML, it does the following:
    1. Serves `dist/<path>/index.html` with 200 if that file exists. `/` maps to `dist/index.html`. A trailing slash is stripped first.
    2. Otherwise, serves `dist/404.html` with **404**.
  - This mirrors Vercel `cleanUrls`. It makes AC-08 testable on the served HTML (status 404 and `noindex`), not only after hydration. It also replaces the old `.html` aliases for every route.
  - The extensionless `/track` and `/arthos` paths map to `dist/track/index.html` and `dist/arthos/index.html` by rule 1.

### PR-2.5 Shell scoping (FR-09, A-1)

`useCompactFloatingControls()` becomes `isHomePath(useLocation().pathname)`, where `isHomePath` normalises trailing slashes and is true only for `/`.

- `Footer.jsx` and `WhatsAppCTA.jsx` call the hook **unconditionally**. This also removes the conditional-hook pattern.
- `ChatWidget.jsx` uses `isHomePath(location.pathname)`.
- On every other route, SSR and hydration render today's legacy markup. As a result, those routes' HTML outside `<main>` is unchanged, apart from Part B (PR-9 asserts this for all 16 other prerendered routes).
- The compact-control JS now ships in the global bundle (a few KB). That is accepted (T-2).

### PR-2.6 Page composition and archive (FR-01, FR-02, FR-04)

- **`src/pages/Home.jsx` (new, thin):** `<div className="space-y-20 pb-4 sm:space-y-28"><Homepage /></div>`. This keeps the wrapper classes the preview was reviewed with, so the carried-over visual criteria stay valid. There is no `preview` prop.
- **Old implementation:**
  - Moves to `archive/homepage-v1/Home.jsx`, with `archive/homepage-v1/README.md`. The README records the origin (`src/pages/Home.jsx`, the pre-FEAT-007 homepage), the retirement date, FEAT-007 D-1/Q5, "not built, not routed; relative imports are intentionally broken", and the restore procedure (a `git revert` of the FEAT-007 commit).
  - `archive/` is outside Tailwind's `content` globs and outside any import graph.
  - `ProcessTimeline.jsx` loses its only importer. It stays in place, because it is a listed shared component, and is tree-shaken.
- **H1 (Q1 = A, FR-02, AC-02):**
  - Data: `HOMEPAGE_HERO.intentLine` = P-03 and `HOMEPAGE_HERO.title` = P-04 (unchanged).
  - Markup contract (sizes are from the designer's `design.md`):

    ```html
    <h1 id="home-hero-title"><span class="hero-title__intent"><span class="hero-title__hw">IT infrastructure in Tripura.</span> <span class="hero-title__sw">Software and AI across India.</span></span> <span class="hero-title__display">Infrastructure that runs. Software that thinks.</span></h1>
    ```

  - This markup was refined by the designer in design.md 2.1. The data is `HOMEPAGE_HERO.intentLine = { hardware, software }`. Joining the two with a space equals P-03, and a test asserts it.
  - The spans are block-level. Literal spaces between them keep the accessible name readable (QA-Q7).
  - Per design.md 2.2, the existing `h1` rules **stay on `h1`**. The intent span overrides size, weight (620), line height and tracking. The sentence spans use `--blue` `#224c88` and `--teal` `#00655c`.
  - **R-1 is resolved.** The designer measured both actions inside 360 × 640 with Inter loaded and blocked (design.md section 3). Q1 option B is not needed.
- **LCP note for QA (AC-14):** With block spans, Chrome may report the span as the LCP element. Count an LCP element whose `closest('h1')` is the hero `h1` as "the `h1`".

### PR-2.7 Metadata, JSON-LD and the static head (FR-03, B-1 to B-8)

- **`PAGE_METADATA`** (stays in `PageMetadata.jsx`, the existing convention):
  - `/` = [P-01, P-02].
  - `/hardware` description = P-10.
  - `/services/website-development` = [P-11, P-12].
  - `/services/custom-software` = [P-13, P-14].
  - `/ai-chatbot` = [P-15, P-15b].
  - `/arthos` and `/arthos/` = [P-19a, P-19b].
  - All other entries are byte-unchanged.
- **`PageMetadata` effect:**
  - Delete the preview branch.
  - **Add** `meta('twitter:title', document.title)` and `meta('twitter:description', description)`, so client-side navigation matches the built head (AC-20).
  - Nothing else changes.
- **Prerender:** Delete the preview branch, the `preview` module load and the aliases. The metadata path for real routes is unchanged.
- **`/arthos/` static head (spec gap, OD-1):**
  - The built `/arthos/` is `public/arthos/index.html`. To satisfy AC-20 for `/arthos/` in both built HTML and client navigation, set its `<title>`, `og:title` and `twitter:title` to "Arthos Invoice Studio — Local-First GST Invoicing | SAURIK IT", the same string `PageMetadata` produces.
  - Set its `description`, `og:description` and `twitter:description` to P-19b.
  - Nothing else in that file changes. `verify_arthos_spec.cjs` asserts no title, so it stays green.
- **`index.html` defaults (B-2, AC-25):**
  - `<title>`, `og:title` and `twitter:title` = "IT Infrastructure in Tripura, Software &amp; AI Across India | SAURIK IT".
  - `description`, `og:description` and `twitter:description` = P-02.
  - The canonical, robots, `og:image`, font links and metrics script are unchanged.
  - Tests compare **entity-decoded** values. Prerender inserts raw `&`, as it does for existing titles.
- **JSON-LD (B-3, AC-06, AC-27, QA-Q13):**
  - It stays **static in `index.html`**, so it is global and identical on every templated route, as today.
  - The values are asserted against `src/data/companyData.js` by the test: name = `COMPANY_INFO.legalName`, telephone = `'+91' + COMPANY_INFO.phone`, email = `COMPANY_INFO.email`, locality and region = `COMPANY_LOCATION.city` and `.region`, and areaServed = `ON_SITE_SUPPORT.regions`.
  - Generating it in prerender was rejected. It would add build logic, and dev and built heads would then differ.

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.saurikit.in/#organization",
      "name": "SAURIK IT Private Limited",
      "url": "https://www.saurikit.in/",
      "logo": { "@type": "ImageObject", "url": "https://www.saurikit.in/logo.png" },
      "email": "contact@saurikit.in",
      "telephone": "+919862087157",
      "contactPoint": {
        "@type": "ContactPoint",
        "contactType": "customer service",
        "telephone": "+919862087157",
        "email": "contact@saurikit.in",
        "areaServed": "IN"
      }
    },
    {
      "@type": "LocalBusiness",
      "@id": "https://www.saurikit.in/#localbusiness",
      "name": "SAURIK IT Private Limited",
      "url": "https://www.saurikit.in/",
      "telephone": "+919862087157",
      "email": "contact@saurikit.in",
      "parentOrganization": { "@id": "https://www.saurikit.in/#organization" },
      "address": { "@type": "PostalAddress", "addressLocality": "Agartala", "addressRegion": "Tripura", "addressCountry": "IN" },
      "areaServed": { "@type": "AdministrativeArea", "name": "Tripura" }
    },
    {
      "@type": "WebSite",
      "@id": "https://www.saurikit.in/#website",
      "url": "https://www.saurikit.in/",
      "name": "SAURIK IT",
      "publisher": { "@id": "https://www.saurikit.in/#organization" }
    }
  ]
}
```

`availableLanguage` is removed (Q9). The `WebSite` node is byte-equivalent to today's.

### PR-2.8 Header, footer, privacy (B-5, B-6, FR-10)

- **New `src/data/navigationContent.js`:** `SERVICE_NAV_COPY.websiteDevelopment = { desktopLine: P-16, mobileLine: P-17, footerLabel: P-18 }`. `Header.jsx` (lines 227 and 383) and `Footer.jsx:98` import it.
- **Mobile menu title (QA-Q14):**
  - `<h2 id="menu-title" …>` becomes `<p id="menu-title" className="font-heading text-xl font-semibold text-ink-primary tracking-[-0.02em]">`. The `tracking-[-0.02em]` class comes from design.md 6.1: it restores the base `h2` letter spacing.
  - `font-heading` keeps today's Outfit look, which the base layer currently gives `h2`.
  - The name-bearing element is the native **`<dialog id="mobile-navigation" aria-labelledby="menu-title">`** (implicit role `dialog`). Its accessible name stays "Navigation".
- **Privacy:**
  - `src/data/livingSiteContent.js` exports `HOMEPAGE_STORAGE_NOTICE`. When `hasClosingVideo()` is false, it is P-20 verbatim. When true, it is the video variant (OD-3).
  - `src/pages/Privacy.jsx` renders it as one `<p>`, the last child of `section#website-privacy` ("Your choices on this website"), after the analytics checkbox `label` (design.md 6.3).
  - This is the only intended `<main>` change on another route.

### PR-2.9 Metrics (FR-08, AC-07)

- Delete the `/homepage-preview` early return in `public/site-metrics.js`.
- `/` is already in its `pages` set, and the opt-in, GPC and DNT logic is unchanged. `api/metrics.js` is untouched.

### PR-2.10 Storage keys the new `/` may set (AC-12, QA-Q2)

| Key | Set by | Value | When |
| --- | --- | --- | --- |
| `living-background` | `LivingBackground.jsx` | `"paused"` (removed on resume) | The visitor pauses the background |
| `assistant-nudge` | `useAssistantNudge` | JSON `{ v: 1, at: <epoch ms>, outcome: "shown"\|"dismissed"\|"engaged" }` | The nudge is shown or acted on |
| `closing-band-video` | `useClosingVideo` | `"paused"` | **Never at launch.** The toggle is not rendered while the switch is off. |

Not set by `/`-specific code: `site-metrics` (the consent choice, written only from `/privacy`), and `metrics-browser` / session `metrics-tab` (only after opt-in). The QA scoping in QA-Q2 (a fresh profile, no opt-in, chat not opened) is correct. Under it, exactly the first two keys can appear.

---

## PR-3 Build and route contract (after FEAT-007)

| Item | Contract |
| --- | --- |
| Prerendered routes | Exactly the 17 in `scripts/prerender.js` (unchanged list). No preview route and no `.html` aliases. |
| `dist/` additions | `dist/fonts/InterVariable-latin.woff2` and `dist/fonts/Inter-OFL.txt` (from `public/`). `dist/media/closing-band/*` **only if** `hasClosingVideo()`. |
| `dist/` removals | `dist/homepage-preview/`, `dist/homepage-preview.html`, `dist/hardware.html`, `dist/software.html` (they were never present in default builds) |
| Global CSS | `dist/assets/index-<hash>.css` = Tailwind + `Homepage.css`. It contains no `homepage-preview` and has `url(/fonts/InterVariable-latin.woff2)`. |
| `/` HTML | Promoted markup in `<main>`. One font preload inside `<main>`. No `<link rel="stylesheet">` inside `<main>`. Compact controls and the `pv-fab-footer` footer outside `<main>`. |
| Other routes' HTML | `<main>` is byte-identical to the T-08 baseline (except `/privacy`). Outside `<main>`, only the NFR-03 categories differ. |
| Files the build reads from `docs/` | None |
| `HOMEPAGE_PREVIEW` env var | Inert. With it set, the build output is identical (TC-08 step 5). |

---

## PR-4 Failure behaviour

| Condition | Result |
| --- | --- |
| JS off or hydration fails | The prerendered `/` is complete. Links navigate natively. No motion starts. There is no video at launch. |
| Global CSS fails to load | The whole site is unstyled, as today. There is no new failure mode. |
| Font blocked | Falls back to `"Segoe UI", system-ui`. Both hero actions stay in 360 × 640 (designer's Gate B values, AC-15). |
| Storage blocked | `readKey` and `writeKey` return null or false, and state stays in memory (ADR-006). |
| Video enabled but a media file is missing at build | Prerender throws, and the build fails (by design). |
| Video enabled and a file fails at runtime | V1 poster fallback (ADR-007 addendum V1). |
| `/homepage-preview` requested | 404 page: HTTP 404 locally (`previewCleanUrls`) and on Vercel (platform 404 page). Head has `noindex,follow`. |
| Metrics endpoint down or no consent | Nothing is sent, and the page is unaffected. |

---

## PR-5 Security and privacy review

- No new endpoint, credential, third-party origin or npm dependency (NFR-08). The font is self-hosted. `api/` is untouched.
- The JSON-LD publishes only fields already public on the site (the phone and email in the footer, and the city). It has no street address, `geo` or `sameAs`.
- Storage follows ADR-006 Decision 2: no identifier, and never sent. The new `/privacy` paragraph discloses it.
- Removing the metrics exclusion means `/` behaves like other routes. With no opt-in, or with GPC or DNT set, no metrics request is sent.

---

## PR-6 Isolation strategy (NFR-03, AC-13)

1. **Baseline first (T-08), before any `src/` edit:**
   1. Confirm no other build is running.
   2. Run `npm.cmd run build` on the unchanged tree.
   3. Copy the complete `dist/` to `%TEMP%\saurik-feat007-before\dist`.
   4. Record `git rev-parse HEAD` plus a note that the baseline is the working tree, not `HEAD` (Lesson 003).
   5. Copy `public/sitemap.xml` and `public/robots.txt` beside it.
   6. Keep the folder until Gate C (QA-Q6).
2. **Hash `<main>`** with the A1-8 script ([homepage-redesign technical-design A1-8](../homepage-redesign/technical-design.md)). It takes SHA-256 over the UTF-8 bytes of the outer slice from `<main` through `</main>`. Save the script in the scratchpad. Developer and QA use the same convention.
3. **Full-HTML diff:**
   1. Normalise only `/assets/index-[A-Za-z0-9_-]+\.(js|css)` to `/assets/index-HASH.$1`.
   2. Diff each route's file, before against after.
   3. Allowed hunks (NFR-03):
      - `<title>`, description, og and twitter tags for B-4, B-7 and B-8 routes
      - JSON-LD (every route)
      - header lines P-16 and P-17, and the `h2` → `p` change (every route)
      - footer label P-18 (every route)
      - the bundle-name normalisation
   4. For `/` and `/privacy`, `<main>` is also expected to differ.
   5. Any other hunk is a defect, for example a `<head>` font change, a new preload in `<head>`, or `pv-fab` markup on a non-home route.
4. **Structural guarantees:**
   - Nothing changes inside other pages' components.
   - The shell switches only on `pathname === '/'`.
   - The homepage CSS is scoped (guard test).
   - `index.html` changes only in its title, description, og, twitter and JSON-LD.

---

## PR-7 Performance budget method (NFR-01, AC-14)

- **Pre-change server:** `npx vite preview --outDir %TEMP%\saurik-feat007-before\dist --port 4186`. `vite` is already a devDependency.
- **Post-change server:** the new build on port 4188.
- **Harness:** Reuse the FEAT-005 TC-08 CDP harness (Edge or Chrome headless over CDP). See `docs/living-site/task.md` TC-08 and `docs/qa/feat-005-stage6/`. Settings:
  - 390 × 844, DPR 2, mobile emulation, cache disabled
  - 150 ms latency, 180 KiB/s down
  - upload and CPU unthrottled (QA-Q6)
  - origin storage cleared before each run
  - five **interleaved** pre/post pairs in one session
- **Recorded per run:** LCP time and element (`closest('h1')` counts as `h1`, PR-2.6), CLS, request origins, and bytes transferred before any scroll.
- **Pass criteria:**
  - post median LCP ≤ pre median + 100 ms
  - CLS ≤ 0.01 in every post run
  - no new origin (Google Fonts is pre-existing)
- **Report only:** the global CSS transfer size before and after, on `/` and on `/software` (trade-off T-1).

---

## PR-8 Trade-offs recorded for Gate B

| ID | Trade-off | Why accepted | Mitigation |
| --- | --- | --- | --- |
| T-1 | Homepage CSS is in the global bundle (about +10 KB gzip of render-blocking CSS on every route). | It avoids an unstyled flash on logo navigation, removes a request on `/`, and works with the SSR constraint. | Scoping guard. QA reports the size. A later CSS split can come with FEAT-004. |
| T-2 | Compact-control code ships in the global JS bundle. | It is small, and the runtime path check is simple and testable. | HTML assertions on all other routes |
| T-3 | Font and closing media are unhashed public paths. | The prerender SSR constraint (PR-1) requires stable URLs. | Rename the file on any change. ETag revalidation. |
| T-4 | The `pv-` prefix is kept. | Renaming it is churn. AC-08 does not match it. | Optional rename with FEAT-004 |
| T-5 | `/arthos/` static head edited (B-7) | AC-20 requires the built head to match | Only title and description tags change (OD-1) |
| T-6 | Designer–technical conflict: the P-03 intent line adds height above the fold (R-1). | Approved SEO treatment Q1 = A | **Resolved by design.md section 3:** the intent line is 15–18 px, and both actions fit 360 × 640 in both font states. |

---

## PR-9 Test migration (FR-12)

### `test/verify_homepage.cjs` (successor; `verify_homepage_preview.cjs` is deleted, and `package.json` is updated)

The approved copy stays hardcoded as the **oracle** (the existing A1 and FEAT-006 pattern). Tests never derive expected copy from the data modules they check.

1. **Remove flag logic:**
   - Drop `previewEnabled`, `previewFile` and the `.html` alias checks.
   - Every `if (previewEnabled)` block runs **unconditionally against `dist/index.html`**.
   - Delete every "ships only in preview-enabled bundles" assertion, and every `/`-keeps-original assertion (`home-heading`, "Software before Hardware", "`/` keeps its original opening").
2. **Retirement (AC-08, AC-10):**
   - No `dist/homepage-preview*`, `dist/hardware.html` or `dist/software.html`.
   - A recursive case-insensitive search for `/homepage[-_]?preview/` and `HOMEPAGE_PREVIEW` over `src/`, `scripts/`, `public/`, `index.html` and `vite.config.js` finds nothing.
   - `archive/homepage-v1/README.md` exists. No `src/` file imports from `archive/`.
   - The retired sentinels (PR-10 Q4) are absent from every `dist/` HTML, JS and CSS file.
3. **Assets (FR-06, AC-09):**
   - `public/fonts/InterVariable-latin.woff2` exists, is ≤ 120 KB and starts with `wOF2`. `Inter-OFL.txt` is present. `dist/fonts/InterVariable.woff2` is absent.
   - The source CSS contains `url("/fonts/InterVariable-latin.woff2")`.
   - `dist/index.html` contains the preload tag exactly once, inside `<main>`, and no `<link rel="stylesheet"` inside `<main>`.
   - The built `dist/assets/index-*.css` contains `homepage-opening` and `/fonts/InterVariable-latin.woff2`.
   - No `dist/` text file contains `/homepage-preview/`.
   - `scripts/` and `vite.config.js` contain no `docs/` path.
4. **CSS scoping guard (new):**
   - Strip comments.
   - For every selector outside `@keyframes` and `@font-face`, each comma-separated complex selector must start with `.homepage-opening`, `.pv-`, `:root`, or a class prefix on an explicit allow-list taken from the file (`.lower`, `.closing-`, `.living-`, `.hero-stage`, …).
   - `:root` may declare only `--fab-*` properties.
   - Bare `html`, `body`, `*` and element selectors fail.
5. **Existing DEF-02, -05, -06, -07, DEF-08, FEAT-005 and FEAT-006 CSS-text assertions:** Keep them, with only the class name renamed `homepage-preview-opening` → `homepage-opening` and the source path updated (Lesson 004: rescope, do not weaken).
6. **H1 (AC-02, AC-23):**
   - Exactly one `<h1` in `dist/index.html`.
   - `textOf(h1)` === P-03 + " " + P-04.
   - `intentLine.hardware + " " + intentLine.software` === P-03.
   - `.hero-title__hw` precedes `.hero-title__sw`.
   - The first `<h[1-6]` in the document is that `h1`.
7. **Shell (FR-09):**
   - `/` has the compact asides and the `pv-fab-footer` footer, under the existing DEF-08 markup assertions.
   - **Every other prerendered route** (the 16 in the `routes` list) has the legacy asides and footer, and no `pv-fab`, `living-bg`, `pv-nudge` or `data-homepage-lower`.
8. **Metrics (AC-07):**
   - Delete the `/homepage-preview` cases.
   - Add `/` with no consent → `[]`, `/` with consent → `['page_view','cta_clicked']`, and `/` with consent plus `navigator.globalPrivacyControl = true` → `[]` (and the same with `doNotTrack: '1'`).
   - `site-metrics.js` contains no `homepage-preview`.
9. **Closing video (AC-11 and V1), branching on `hasClosingVideo()`:**
   - **Always:**
     - `CLOSING_VIDEO_ENABLED` is a boolean literal.
     - `CLOSING_VIDEO_REGISTER_ENTRIES` have `termsConfirmed === true`.
     - If the `media/closing-band/*` files exist, they match the pinned SHA-256 values.
     - `scripts/prerender.js` reads `media/closing-band`, never `docs/`.
   - **Off (launch):**
     - The exported register has no VID-01 or VID-02.
     - No `dist/` file name contains `closing-band`.
     - `dist/index.html` has no `<video`, `data-closing-media`, `closing-media`, `closing-video-toggle` or "Pause background video", and S-6 has no `<picture` or `<img` (design.md 5).
     - The S-6 heading, body and action are present.
     - `dist/privacy/index.html` contains P-20 verbatim.
   - **On:** The existing V1 checks 2 to 8, with paths `dist/media/closing-band/` and URLs `/media/closing-band/…`. Every file must be present.
10. **Data oracle checks (A1, FEAT-005, FEAT-006):** These carry over with the new module and export names.

### `test/verify_seo_prerender.cjs`

The file becomes async (`(async () => { … })()`), so it can import `src/data/companyData.js`.

- **Section 5** (the `Home.jsx` positioning checks) is **replaced** by `/` head checks (AC-05):
  - title, description, og, twitter, canonical, `og:url`, `twitter:url`, robots `index,follow`, `og:image`
  - no "Homepage Design Preview" or `noindex`
  - the whole `/` document still links to the three service pages (through the header and footer)
- **New sections:**
  - **AC-25:** Source `index.html` defaults, entity-decoded, equal the AC-05 values.
  - **AC-06 and AC-27:** Parse the JSON-LD of `/`, `/software`, `/hardware` and `/contact`. They are identical. Check the node contents and values against `companyData`, a recursive banned-key walk, and no `/northeast|assam/i` value.
  - **AC-20:** Built heads of `/hardware`, `/services/website-development`, `/services/custom-software`, `/ai-chatbot` and `/arthos/` equal the P-values (oracle hardcoded).
  - **AC-21:** The `<head>` of every `dist/**/*.html` file, and the `PageMetadata.jsx` source, have no "Northeast", "Assam", "CCTV networks", "Cloud editions" or "24/7". The named titles do not end with "in Tripura".
  - **AC-22 and AC-24:** The P-16, P-17 and P-18 strings appear in the built HTML of `/` and `/software`. No "Northeast" before `<main`.
  - **AC-23:** For every prerendered route, the text before `<main` contains no `<h[1-6]`, and contains `<p id="menu-title"` with the `aria-labelledby="menu-title"` dialog.
  - **AC-16 (static part):** `dist/sitemap.xml` and `dist/robots.txt` equal `public/` byte for byte, and the sitemap has 18 `<loc>` entries. The comparison against the pre-change copies is QA's (T-08 copy).
  - **AC-18 (count):** `scripts/prerender.js`'s `routes` array has 17 entries, and each entry's `dist` file exists.

`npm.cmd test` is expected to be **red between plan steps 6 and 12**, while the source and the old suite disagree. It must be fully green at step 13.

---

## PR-10 Answers to QA questions in the architect's area

- **QA-Q3 (AC-08):** See PR-2.4. Vercel serves platform `404.html` with HTTP 404 (by platform behaviour, not verified, because no deployment is authorized). Locally, the new `previewCleanUrls()` preview-server plugin serves `dist/404.html` with **404**, so AC-08 can be judged on the served HTML, as well as after hydration.
- **QA-Q6 (AC-14, AC-13):** Yes. T-08 keeps a complete pre-change `dist/` copy plus the commit id and working-tree note, kept until Gate C (PR-6 step 1). Upload and CPU are unthrottled (PR-7).
- **QA-Q12 (AC-11):** The video is withdrawn at launch by the **switch** `CLOSING_VIDEO_ENABLED = false`. The **exported** `HOMEPAGE_LOWER_IMAGE_REGISTER` then contains no VID-01 or VID-02 entry, which is the register the component and tests consume. That matches FR-07 and AC-11 ("the image register contains no VID-01 or VID-02 entry"). TC-11 should assert on the exported register. The definitions stay in `CLOSING_VIDEO_REGISTER_ENTRIES`, so re-enabling is one line. Deleting them from source too is the alternative, if the owner chooses it at Gate B (OD-2).
- **QA-Q1 (AC-17), scope agreed from the architecture side:**
  - **Searched:** decoded text nodes of `<head>` and `<main>`; the `content`, `alt`, `title` and `aria-label` attribute values; `<title>`; and JSON-LD string values.
  - **Excluded:** `class` and `style` values, CSS, hex colours, `href` and `src` URLs, `id` and `data-*` values, and asset names.
  - **Matching:** "best", "leading" and "#1" are matched as whole words (`/(^|[^\w#])#1(?!\d)/` for "#1"). The others are matched as case-insensitive substrings of the searched text.
- **QA-Q4 (AC-10), "unique retired-homepage strings":** These are the strings that, in the pre-change tree, occur in `src/pages/Home.jsx` and in no other file under `src/` or `public/`. Verified 2026-12-04:
  - "Software, Field-Team Tools and IT Services in Tripura"
  - "Direct founder engineering"
  - "Tripura & Northeast deployment" (search both `&` and `&amp;`)
  - "Rubber & Bamboo Processing"
  - "Hardware & Regional Support"
  - `home-heading`

  These six are searched in every `dist/` HTML, JS and CSS file. "Explore Saurik Track", "Spoofing", "Tamper" and "Engineered for" also occur on other routes (`Software.jsx`, `trackData.js`, `TrackFooter.jsx`, `AiChatbot.jsx`, `CustomSoftware.jsx`). They are checked only in `dist/index.html`, as the full AC-01 list.
- **QA-Q2 (AC-12):** See PR-2.10. `/` may set only `living-background` and `assistant-nudge` at launch. `closing-band-video` is possible only when the video is enabled. QA's fresh-profile scoping is correct.
- **QA-Q10 (NFR-03):** Font loading in `index.html` does **not** change. The Google Fonts links stay. The font preload stays inside `/`'s `<main>`. The only `<head>` changes on every route are the title, description, og and twitter tags (where approved), the JSON-LD, and the CSS and JS bundle hash names. NFR-03 needs no amendment.
- **QA-Q13 (AC-06):** `areaServed` is `{ "@type": "AdministrativeArea", "name": "Tripura" }`.
- **QA-Q14 (AC-23):** The native `<dialog id="mobile-navigation" aria-labelledby="menu-title">` carries the name. `#menu-title` becomes a `<p>`, and the name stays "Navigation".

---

## PR-11 Rollback

- **Before any deployment:** Revert the FEAT-007 commit, or restore the working tree. There is no data migration (NFR-07).
- **Video:** Set `CLOSING_VIDEO_ENABLED = false` (the launch state).
- **A claim:** Edit `src/data/` only.
- **Full homepage rollback:** Restore `archive/homepage-v1/Home.jsx` to `src/pages/Home.jsx` by reverting the commit. Do not hand-restore the file, because the old metadata and tests would also need restoring.

## PR-12 Risks

| ID | Risk | Mitigation |
| --- | --- | --- |
| R-1 | The H1 intent line pushes the actions below the fold at 360 × 640. | Resolved at design (design.md section 3). AC-15 re-checks it on the built page. |
| R-2 | Global CSS leaks onto other routes. | Scoping guard test. QA visual spot-check of other routes at 1440 and 390. |
| R-3 | Rename misses a reference, so the build breaks or the grep fails. | Plan step 13 grep. Build and test after the rename steps. |
| R-4 | Concurrent builds overwrite `dist/` during baseline capture. | Work on copies only (Lesson 003). Confirm idle. |
| R-5 | The media is tracked (3.16 MB) but not yet reviewed for release. | Off by switch. SHA-256 pinned to the reviewed set. Owner's preconditions are listed in ADR-008. |
| R-6 | `previewCleanUrls` diverges from Vercel behaviour. | It is limited to `vite preview`. Production stays unverified until an authorized preview deployment. |

## PR-13 Owner decisions needed at Gate B

- **OD-1:** Approve editing the `public/arthos/index.html` head (title, og:title and twitter:title = P-19a + " | SAURIK IT"; descriptions = P-19b), so the hard-loaded and client-navigated `/arthos/` match (AC-20). The alternative is to accept the existing truthful static head and mark that part of AC-20 not applicable.
- **OD-2:** Confirm that launch withdrawal through the switch (the exported register has no VID entries, and the definitions are kept in source) satisfies FR-07 and AC-11.
- **OD-3:** Pre-approve the P-20 video variant, so that enabling the video stays a one-line change: "On our homepage, your browser may store small settings on your device: whether you paused the moving background or the background video, and when the assistant invitation was last shown. They contain no personal data, are never sent to us, and you can clear them in your browser settings." Without pre-approval, enabling also needs a copy approval.
- **OD-4:** Approve tracking `public/fonts/*` and `media/closing-band/*` (3.16 MB) in the FEAT-007 commit. AC-09 needs at least `git add`, and the commit itself needs the owner's authorization.
- **OD-5:** Accept trade-off T-1 (homepage CSS in the global bundle).
- **OD-6:** FR-13 documentation edits (`CLAUDE.md` preview command and routing notes, `architecture.md`, `testing.md`) are made by the developer only with the owner's approval at Gate B or later.
