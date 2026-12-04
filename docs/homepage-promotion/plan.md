# FEAT-007 — Implementation plan

- **Status:** Proposed for owner review at **Gate B** (T-06). Do not start until T-06 is checked and QA's test cases (T-07) are in `task.md`.
- **Role:** Solution Architect. **Date:** 2026-12-04.
- **Design:** [technical-design.md](technical-design.md). Section references are PR-x. **ADR:** ADR-008 in [decisions.md](../decisions.md).
- **Rules:**
  - Do the steps in order.
  - Run each step's check before starting the next.
  - Apply the anti-thrashing rule: at most 2 attempts at a failing check, then stop and report.
  - Do not edit `AGENTS.md`.
  - Do not commit, push or deploy without the owner's authorization. That includes `git add` for AC-09 (OD-4).
  - Docs edits under FR-13 need owner approval (step 15).
- **Expected test state:** `npm.cmd test` is red from step 6 until step 12 (the old suite describes the old tree). `npm.cmd run build` must pass at every step that names it.

| # | Step | Files | Verification |
| --- | --- | --- | --- |
| 0 | **Baselines (T-08), before any edit.** Confirm no other build is running. Run `npm.cmd run build` on the unchanged tree. Copy the **complete** `dist/` to `%TEMP%\saurik-feat007-before\dist`. Copy `public/sitemap.xml` and `public/robots.txt` beside it. Record `git rev-parse HEAD`, and note that the baseline is the working tree. Hash `<main>` and the full HTML of every route with the A1-8 script, saved in the scratchpad (PR-6). Record 5 pre-change `/` LCP and CLS runs (PR-7), or leave the timing to QA's interleaved run on the retained copy. | none in repo; results go in T-08 | Build exits 0 with 17 routes. The `dist` copy has 17 route HTML files plus `track/` and `arthos/`. The hash JSON and file count are recorded in T-08. |
| 1 | **Assets.** Copy `docs/homepage-redesign/InterVariable-latin.woff2` and `Inter-OFL.txt` to `public/fonts/`. Move the four files from `docs/homepage-lower/assests/web/` to `media/closing-band/` (same names). | `public/fonts/*`, `media/closing-band/*` | Font ≤ 120 KB, starts with `wOF2`. The four media SHA-256 values equal the pinned values in the current `verify_homepage_preview.cjs` (`verifyClosingVideo` MEDIA). |
| 2 | **Data modules.** (a) Rename `src/data/homepagePreviewContent.js` → `homepageContent.js`. Rename the exports `HOMEPAGE_PREVIEW_*` → `HOMEPAGE_*`. Add `HOMEPAGE_HERO.intentLine = { hardware: 'IT infrastructure in Tripura.', software: 'Software and AI across India.' }`. Joining them with a space must equal P-03. Update the header comment. (b) `homepageLowerContent.js`: add `CLOSING_VIDEO_ENABLED = false`, `CLOSING_VIDEO_REGISTER_ENTRIES` and `hasClosingVideo()` (PR-2.3). Set `termsConfirmed: true` and update the provenance (GV-4, 2026-12-04). Change `permittedUse` and the comments so they no longer say "preview". (c) `livingSiteContent.js`: add `HOMEPAGE_STORAGE_NOTICE`, which is P-20, or the OD-3 variant when `hasClosingVideo()`. (d) New `src/data/navigationContent.js` with P-16, P-17 and P-18 (PR-2.8). | `src/data/homepageContent.js`, `homepageLowerContent.js`, `livingSiteContent.js`, `navigationContent.js` | Each module imports under `node` (a quick `import()` smoke test). `HOMEPAGE_LOWER_IMAGE_REGISTER` has no VID ids. `hasClosingVideo()` is `false`. |
| 3 | **Config.** Create `src/config/homepageMedia.js` with `HOMEPAGE_FONT_URL = '/fonts/InterVariable-latin.woff2'` and `CLOSING_MEDIA` (source directory `media/closing-band`, URL base `/media/closing-band`, four names, 1280 × 400). Delete `src/config/homepagePreview.js` and `src/config/homepagePreviewPath.js`. | `src/config/*` | Run the step-6 build check after step 6. |
| 4 | **Homepage components.** (a) Rename `HomepagePreview.jsx` → `Homepage.jsx`. Rename class `homepage-opening`, `data-homepage`, and ids `home-hero-title` and `home-reasons-title`. Build the H1 exactly per design.md 2.1 (see "Design notes" DN-1 below): an intent span holding the `hero-title__hw` and `hero-title__sw` sentence spans, then the display span, with literal `{' '}` spaces between them. Delete the stylesheet `<link>`. Point the font preload at `HOMEPAGE_FONT_URL`. Import from `homepageContent.js`. (b) Rename `HomepagePreview.css` → `Homepage.css`. Rename the class. Set `@font-face` to `url("/fonts/InterVariable-latin.woff2")`. Add the design.md 2.2 rules (DN-2) verbatim. Leave the existing `h1` rules on `h1` (do not move them to `.hero-title__display`). Update the DEF-08 and preview comments. (c) `ClosingBandVideo.jsx`: take media names and URLs from `homepageMedia.js`. (d) `HomepageLower.jsx`: `const media = hasClosingVideo();`. When `media` is false, render no `.closing-media`, `picture`, `img`, overlay or toggle (DN-3). The existing `media && …` guards already do this, so verify it and do not add a hidden poster. (e) Rename `PreviewFloatingControls.jsx` → `HomeFloatingControls.jsx`. `isHomepagePreviewPath` becomes `isHomePath`, true only for `/`. `useCompactFloatingControls` uses it. (f) `src/main.jsx`: `import './components/Homepage.css';` after `./index.css`. | `src/components/Homepage.jsx`, `Homepage.css`, `ClosingBandVideo.jsx`, `HomepageLower.jsx`, `HomeFloatingControls.jsx`, `AssistantNudge.jsx` / `LivingBackground.jsx` (imports and comments only), `src/main.jsx` | Run the step-6 build check after step 6. |
| 5 | **Archive and page.** Move the current `src/pages/Home.jsx` to `archive/homepage-v1/Home.jsx` and add `archive/homepage-v1/README.md` (PR-2.6 content). Write the new thin `src/pages/Home.jsx`, which renders `<Homepage />` in the `space-y-20 pb-4 sm:space-y-28` wrapper. | `archive/homepage-v1/*`, `src/pages/Home.jsx` | No `src/` file imports `archive/`. |
| 6 | **Shell, routing, build.** `Footer.jsx` and `WhatsAppCTA.jsx`: `const compactControls = useCompactFloatingControls();` (no build flag). `ChatWidget.jsx`: `isHomePath(location.pathname)`, import from `HomeFloatingControls`. `App.jsx` and `entry-server.jsx`: remove the preview import and route. `vite.config.js`: remove the import and `define`, and add `previewCleanUrls()` (`configurePreviewServer`, PR-2.4). Delete `scripts/homepage-preview-config.js`. `scripts/prerender.js`: remove the preview flag, branch, metadata and aliases. Load `/src/data/homepageLowerContent.js` and `/src/config/homepageMedia.js`. If `hasClosingVideo()`, copy `media/closing-band/<4 names>` to `dist/media/closing-band/` (a missing file throws). `public/site-metrics.js`: delete line 8. | `src/components/Footer.jsx`, `WhatsAppCTA.jsx`, `ChatWidget.jsx`, `src/App.jsx`, `src/entry-server.jsx`, `vite.config.js`, `scripts/prerender.js`, `scripts/homepage-preview-config.js` (deleted), `public/site-metrics.js` | `npm.cmd run build` exits 0 with 17 routes. `dist/index.html` has one `<h1`, `homepage-opening`, the compact asides, and no `homepage-preview`. `dist/software/index.html` has the legacy asides. No `dist/media/` or `closing-band*` files. `grep -rniE "homepage[-_]?preview" src scripts public index.html vite.config.js` returns nothing. |
| 7 | **Local 404 check.** `npm.cmd run preview`, then request `/homepage-preview`, `/homepage-preview/`, `/hardware`, `/track` and `/`. | — | `/homepage-preview` and `/homepage-preview/`: status 404 with the `404.html` body and `noindex,follow`. `/hardware`: 200 with the hardware HTML. `/`: 200. |
| 8 | **Part B metadata.** `PageMetadata.jsx`: apply the B-1, B-4, B-7 and B-8 values (P-01/02, P-10 to P-15b, P-19a/b). Remove the preview import and branch. Add `twitter:title` and `twitter:description` updates. `public/arthos/index.html`: title, og and twitter title = P-19a + " \| SAURIK IT", descriptions = P-19b (**only if OD-1 is approved**). | `src/components/PageMetadata.jsx`, `public/arthos/index.html` | Build. Read the heads of `dist/hardware`, `services/*`, `ai-chatbot` and `arthos`. `node test/verify_arthos_spec.cjs` passes. |
| 9 | **Static head.** `index.html`: set the title, description, og and twitter defaults to the `/` values (B-2). Replace the JSON-LD with the PR-2.7 block (B-3). Leave everything else byte-identical. | `index.html` | Build. `JSON.parse` of the JSON-LD in `dist/index.html` and `dist/contact/index.html` succeeds, and both are identical. |
| 10 | **Header and footer.** `Header.jsx`: lines 227 and 383 read from `SERVICE_NAV_COPY`. `<h2 id="menu-title">` becomes `<p id="menu-title" className="font-heading text-xl font-semibold text-ink-primary tracking-[-0.02em]">` (DN-4). `Footer.jsx:98` reads `footerLabel`. | `src/components/Header.jsx`, `Footer.jsx` | Build. No `<h[1-6]` before `<main` on any route. P-16, P-17 and P-18 are present. |
| 11 | **Privacy.** Render `HOMEPAGE_STORAGE_NOTICE` as one `<p>`, the **last child of `section#website-privacy`** ("Your choices on this website"), after the analytics checkbox `label` (DN-5). | `src/pages/Privacy.jsx` | Build. `dist/privacy/index.html` contains P-20 verbatim inside `#website-privacy`, after the checkbox label. |
| 12 | **Tests (FR-12, PR-9).** Create `test/verify_homepage.cjs` from `verify_homepage_preview.cjs` per PR-9 items 1 to 10, then delete the old file. Update `test/verify_seo_prerender.cjs` per PR-9. In `package.json`, replace `verify_homepage_preview.cjs` with `verify_homepage.cjs` in `test`. | `test/verify_homepage.cjs`, `test/verify_homepage_preview.cjs` (deleted), `test/verify_seo_prerender.cjs`, `package.json` | `node test/verify_homepage.cjs` and `node test/verify_seo_prerender.cjs` pass on the step-11 build. |
| 13 | **Full verification (T-11).** Run `npm.cmd run build`, then `npm.cmd test`. Repeat the step-6 grep. List `dist/`. Run a second build with `HOMEPAGE_PREVIEW=true` and compare file hashes with the default build (must be identical). Copy `dist/` to `%TEMP%\saurik-feat007-after\dist`, hash it, and diff it against the step-0 baseline (PR-6). Classify every hunk. Search `scripts/` and `vite.config.js` for `docs/` paths. | — | Both commands exit 0. All 13 scripted suites and `node --test` pass, with 17 routes. Every `<main>` hash except `/` and `/privacy` matches. Every other hunk falls in an NFR-03 category. Exit codes and counts are recorded in T-11. |
| 14 | **Switch dry run (not shipped).** Temporarily set `CLOSING_VIDEO_ENABLED = true`, then build and test. Confirm that `dist/media/closing-band/` holds exactly the 4 pinned files, `/` passes the V1 static checks, and `/privacy` shows the variant. **Revert to `false`**, then rebuild and retest. | `src/data/homepageLowerContent.js` (reverted) | Both states are green. The final tree has `false`. This proves the one-line enable. |
| 15 | **Docs (FR-13, only with owner approval, OD-6).** `CLAUDE.md`: remove the preview build command and the `/homepage-preview` routing note, and describe `media/closing-band` and `public/fonts`. `architecture.md`: homepage topology. `testing.md`: suite name. Do not edit `AGENTS.md`. | `CLAUDE.md`, `architecture.md`, `testing.md` | Run `npm.cmd test` again if any test reads these files. |
| 16 | **Handoff.** Fill T-09, T-10 and T-11 in `task.md` with evidence: commands, exit codes, suite list, route count, hash diff summary, and the step-14 result. Leave AC-09 git tracking as "Blocked until owner authorizes `git add`/commit" unless OD-4 is approved. | `docs/homepage-promotion/task.md` | — |

## Design notes from the designer (T-05, [design.md](design.md)), binding for steps 4, 10 and 11

**DN-1 H1 markup (design.md 2.1).**

- Use one `h1`. The intent line (P-03) sits above the display line (P-04), which is unchanged:

  ```html
  <h1 id="home-hero-title"><span class="hero-title__intent"><span class="hero-title__hw">IT infrastructure in Tripura.</span> <span class="hero-title__sw">Software and AI across India.</span></span> <span class="hero-title__display">Infrastructure that runs. Software that thinks.</span></h1>
  ```

- Take the sentences from `HOMEPAGE_HERO.intentLine.hardware`, `HOMEPAGE_HERO.intentLine.software` and `HOMEPAGE_HERO.title`.
- Put a literal space (`{' '}`) between each pair of spans.
- `h1.textContent` must equal "IT infrastructure in Tripura. Software and AI across India. Infrastructure that runs. Software that thinks."
- Heading order stays `h1` > `h2` > `h3` × 3.

**DN-2 H1 CSS (design.md 2.2).**

- Add these rules, under `.homepage-opening`:
  - Intent span: `display: block`, `margin-bottom: 16px`, `font-size: clamp(16px, 1.25vw, 18px)`, **weight 620**, `line-height: 1.4`, `letter-spacing: -.01em`.
  - At ≤ 760 px: `margin-bottom: 12px`, `font-size: 15px`.
  - `.hero-title__hw`, `.hero-title__sw` and `.hero-title__display`: `display: block`.
  - `.hero-title__hw`: `color: var(--blue)` (**#224c88**, hardware).
  - `.hero-title__sw`: `color: var(--teal)` (**#00655c**, software).
  - Under `forced-colors: active`, both sentence spans: `CanvasText`.
- Leave the existing `h1` rules on `h1`, unchanged: size, weight 480, line height 1.04, tracking -.046em, `max-width` 11.5em, balance, and the ≤ 760 clamp. The display span inherits them.
- AC-02 reference sizes for the display line: 39 / 41.73 / 46 / 48.33 / 67.97 px at 360 / 390 / 768 / 1024 / 1440. Weight is 480 and line height is 1.04 × size.
- The designer measured both hero actions inside 360 × 640 with Inter loaded and blocked. Risk R-1 and trade-off T-6 are therefore resolved, and Q1 option B is not needed.

**DN-3 S-6 with the video off (design.md 5).**

- Render **no** media elements: no `.closing-media`, `picture`, `img`, overlay or toggle, and no hidden poster.
- Do not reserve space for the control.
- Keep `.lower-closing > .wrap { position: relative; z-index: 1 }`.
- The band is the FEAT-006 Gate B ink band with blue and teal glows. It has no new artwork.

**DN-4 Mobile menu title (design.md 6.1).**

- Use `<p id="menu-title" className="font-heading text-xl font-semibold text-ink-primary tracking-[-0.02em]">Navigation</p>`.
- `tracking-[-0.02em]` restores the letter spacing the base layer gave the `h2`. Without it the title is 4 px wider.
- The dialog keeps `aria-labelledby="menu-title"`.

**DN-5 Privacy placement (design.md 6.3).**

- P-20 is the last child of `section#website-privacy` ("Your choices on this website"), after the analytics checkbox `label`.
- If OD-3 is approved, the same element carries the video variant.

**DN-6 Stage 5 (T-12).** On the built `/`, re-measure design.md section 3, check the computed font family, sample the S-6 contrast, and take screenshots in forced colours and with reduced motion.

## After Gate B (architect or coordinator)

- Once T-06 is approved, change ADR-008 to Accepted. Mark ADR-005 "Superseded by ADR-008". Add "Amended by ADR-008" to ADR-006 and ADR-007 addendum V1.

## Later, outside FEAT-007: enabling the closing video

- **Preconditions:**
  - The owner confirms TC-V1-08 by eye.
  - O-9 is decided.
  - `media/closing-band/*` is committed.
  - OD-3 is approved, or the variant copy is approved at that time.
- **Change:** set `CLOSING_VIDEO_ENABLED = true` in `src/data/homepageLowerContent.js`.
- **Verification:** `npm.cmd run build` and `npm.cmd test` (the suite switches to the V1 branch), then QA re-runs AC-V1-01 to AC-V1-22 on `/` (FR-07).
- **Rollback:** set the switch back to `false`.
