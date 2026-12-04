# FEAT-005 — Living background and AI assistant nudge: technical design

- **Status** · Proposed for Gate B (not approved). Stage 2, Solution Architect, 2026-11-25.
- **Input** · [spec.md](spec.md), approved at Gate A on 2026-11-25 with the recommended answers to Q1–Q5 (see [task.md](task.md) T-01).
- **Related** · [plan.md](plan.md) · [task.md](task.md) · Designer's `design.md` and mockup (in progress, in this folder) · [ADR-006](../decisions.md#adr-006--preview-scoped-ambient-motion-and-assistant-nudge) · [FEAT-003 technical design, DEF-08 and Amendment A1](../homepage-redesign/technical-design.md) (read-only dependency)
- **Visual source** · Mockups, tint opacities, bubble geometry and the pause-control placement come from the designer's `design.md`. This document fixes the file layout, markup, state, storage, build and test contract. Where they conflict, the trade-off is recorded in LS-13 and the owner decides at Gate B.

## LS-1 Context verified in the repository (2026-11-25)

| Fact | Where | Consequence for FEAT-005 |
| --- | --- | --- |
| A1 has landed in source: `HomepagePreview.jsx` renders `section.hero.wrap` (intro + `DivisionPanel`) and `section.story.wrap`, from `src/data/homepagePreviewContent.js`. A1 T-17 to T-24 are checked; designer (T-25) and QA (T-26) checks are still open. | `docs/homepage-redesign/task.md` | FEAT-005 layers onto this structure. The build starts after A1 stage 6 settles (T-02). |
| `.homepage-preview-opening` is full width (Home wraps it in a plain `space-y-*` div). The hero itself is `.wrap`-width. | `src/pages/Home.jsx`, `HomepagePreview.css` | A full-bleed background needs a full-width wrapper around the hero, not a child of `.hero`. |
| `preview.css` is a raw copy of `HomepagePreview.css`, loaded by a `<link>` only on `/homepage-preview`. | `scripts/prerender.js` line 60 | New CSS goes in the same file: no new request (NFR-01). |
| `CompactChatLauncher` renders the chat `aside` on the preview only, behind the compile-time `__HOMEPAGE_PREVIEW_ENABLED__` guard in `ChatWidget.jsx`. The flag-off bundle contains no `pv-fab` code (asserted in `test/verify_homepage_preview.cjs`). | `ChatWidget.jsx`, `PreviewFloatingControls.jsx` | All nudge code must hang off that branch so the flag-off bundle stays free of it. |
| `ChatWidget` owns `isOpen`, `activeMobileTab`, `status` and `sendToAssistant(text, 'text')`. Text turns never call TTS; `/api/tts` is only reached through voice turns or `startListening()` warmup. The input focus effect runs when `isOpen && activeMobileTab === 'chat'`. | `ChatWidget.jsx`, `useVoiceAgent.js` lines 246–271 | A suggestion can reuse `sendToAssistant` with `source: 'text'` and cannot trigger audio or the microphone (FR-14). |
| `publicAnswer()` returns a fixed answer when the first and only user message equals an entry title (case-, whitespace- and trailing-punctuation-insensitive), scope `general` or the page mode. On the preview, `mode` is `undefined`, so only `general` entries match. `api/chat.js` checks it before any provider. | `api/_lib/publicFaq.js`, `api/chat.js` line 45 | The three approved suggestions get grounded answers without an LLM, provided the suggestion is the visitor's first message. The nudge is only shown when the chat has never been opened, so that holds. |
| `public/site-metrics.js` returns disabled on `/homepage-preview` before any storage or network access. `window.siteMetrics?.record(...)` calls in `ChatWidget` are therefore no-ops on the preview. | `public/site-metrics.js` line 8 | Q2 (no analytics on the preview) needs no code. AC-26 holds by the existing guard. |
| Existing browser storage keys: `site-metrics`, `metrics-browser` (localStorage), `metrics-tab` (sessionStorage). The Privacy page describes only the analytics identifier. | `site-metrics.js`, `src/pages/Privacy.jsx` | FEAT-005 adds two functional keys with no identifier (LS-6). No Privacy change is needed while this is preview-only; see owner question G-4 for rollout. |
| The preview test asserts: no `infinite` anywhere in the preview CSS (line 317) or in the DEF-08 slice that starts at `/* DEF-08` (line 118); every `@keyframes` except `pv-fab-pulse` sits in the **first** `prefers-reduced-motion: no-preference` block, which must not contain `opacity:`; each closed preview `aside` has exactly one `<button`/`<a` in static HTML; `HomepagePreview.jsx` contains no `tabIndex`. | `test/verify_homepage_preview.cjs` | The endless drift (Q3) is a deliberate, owner-approved change to two A1/DEF-08 assertions. They are rescoped, not deleted (LS-11). Background CSS goes **before** the `/* DEF-08` marker. |

## LS-2 Options and decision

### Background technique

| Option | Trade-off | Decision |
| --- | --- | --- |
| A. CSS only: 3 absolutely positioned elements with pre-blurred radial gradients, animated with `transform` keyframes, paused with `animation-play-state` | Compositor-only, no per-frame JS, no dependency, works with no JS (static frame). Large layers cost GPU memory, bounded by size caps and off-screen pausing. | **Chosen** (spec A-1) |
| B. Canvas 2D or WebGL noise field | Richer motion. Needs a rAF loop (fails NFR-02), more JS (fails the 6 KB budget), and a no-JS fallback anyway. | Rejected |
| C. Animated `filter: blur()` or animated `background-position` / gradient stops | Repaints every frame on the main thread. Fails AC-02. | Rejected |
| D. Animated SVG (`<animate>` / SMIL) | Not reliably compositor-driven; `getAnimations()` does not report SMIL, so AC-01 cannot be checked. | Rejected |

Within option A, the drift is **transform-only** (translate, rotate, scale). Opacity stays static per field. That keeps the motion compositor-only, makes the contrast samples in AC-03 depend only on position, and avoids a second opacity exception in the A1 test. If the designer wants an opacity "breath", it is allowed by FR-02 and the test scope in LS-11 already permits it; record it in `design.md`.

### Nudge placement and coupling

| Option | Trade-off | Decision |
| --- | --- | --- |
| A. Bubble rendered **inside** the chat `aside` by `CompactChatLauncher`, after the launcher button. `ChatWidget` passes one callback, `onNudgeQuestion`, in the compact branch only. | Tab order follows the launcher (AC-13). `getAnimations()` scoped to the `aside` covers the pulse and bubble (AC-12). No change to non-preview code paths. | **Chosen** |
| B. A separate floating component mounted by `HomepagePreview` that talks to `ChatWidget` through a global event | Breaks the launcher → bubble tab order, puts the bubble outside the `aside`, and needs a global event bus for opening the chat. | Rejected |
| C. Pre-fill the input instead of sending | Q4 chose "send immediately". | Rejected by the owner |

## LS-3 Component and file layout

| File | Status | Responsibility |
| --- | --- | --- |
| `src/data/livingSiteContent.js` | **New** | All FEAT-005 copy (LS-9). Plain object literals, no imports, importable by `node`. |
| `src/hooks/assistantNudgePolicy.js` | **New** | Pure constants and functions: timings, storage key, record parse/serialize, re-show decision, safe storage access, rectangle intersection. No React, no DOM access at module level. Importable by `node` for tests. |
| `src/hooks/useAssistantNudge.js` | **New** | The nudge state machine (LS-5). Uses the policy module. |
| `src/components/AssistantNudge.jsx` | **New** | Bubble markup (live region, suggestions, close button). Rendered only by `CompactChatLauncher`. |
| `src/components/LivingBackground.jsx` | **New** | `LivingHeroStage`: the full-width stage, the decorative layer, the pause toggle, and the `useLivingBackground` pause logic. |
| `src/components/HomepagePreview.jsx` | Edit | Wrap the existing `<section className="hero wrap">` in `<LivingHeroStage>`. Add `data-nudge-avoid` to the `.actions` div and the `ul.division-cards`. No other change, no new string literals, no `tabIndex`. |
| `src/components/PreviewFloatingControls.jsx` | Edit | (1) A tiny module-level store for "WhatsApp popover open", written by `CompactWhatsAppCTA`. (2) `CompactChatLauncher` accepts `onNudgeQuestion`, calls `useAssistantNudge`, sets `data-nudge-pulse` on the `aside`, and renders `<AssistantNudge>` after the launcher button. |
| `src/components/ChatWidget.jsx` | Edit (compact branch only) | Pass `onNudgeQuestion` to `CompactChatLauncher` as an inline arrow inside the existing `compactLauncher ? … : …` branch. No new hooks, state or top-level code. |
| `src/components/HomepagePreview.css` | Edit | Living-background block **before** `/* DEF-08`; nudge block **after** the DEF-08 rules and before the DEF-08 reduced-motion and print rules. |
| `test/verify_homepage_preview.cjs` | Edit | LS-11. |
| `architecture.md`, `change_log.md`, `testing.md` | Edit after build | Verified facts only. |

Not changed: `App.jsx`, `entry-server.jsx`, `scripts/prerender.js`, `PageMetadata.jsx`, `public/site-metrics.js`, `api/*`, `src/config/*`, `package.json`, any non-preview page. No new route, endpoint, dependency, request or build flag.

**Tree-shaking rule.** Every new module is reachable only through `HomepagePreview.jsx` (rendered when `HOMEPAGE_PREVIEW_ENABLED && preview`) or through `CompactChatLauncher` (rendered when `__HOMEPAGE_PREVIEW_ENABLED__ && isHomepagePreviewPath(...)`). Module top levels must be side-effect free: no `window`, `document`, `localStorage` or `matchMedia` access, no constructor calls (`new Set()`, `new Map()`), only literals and function declarations. The existing `pulsedLaunchers = {}` pattern is the model. A test asserts the flag-off bundle contains none of the FEAT-005 marker strings (LS-11).

## LS-4 Living background

### Markup (server and first client render are identical)

```html
<div class="hero-stage" data-living-stage>
  <div class="living-bg" aria-hidden="true">            <!-- data-state added after mount: "running" | "paused" -->
    <span class="living-bg__field living-bg__field--a"></span>
    <span class="living-bg__field living-bg__field--b"></span>
    <span class="living-bg__field living-bg__field--c"></span>
  </div>
  <section class="hero wrap" aria-labelledby="preview-hero-title">… A1 hero, unchanged …</section>
  <button type="button" class="living-bg-toggle" aria-pressed="false">…icon + label from src/data…</button>
</div>
```

- The stage is the full-width containing block (`position: relative; isolation: isolate`). It sits inside `.homepage-preview-opening`, so `.homepage-preview-opening + #service-paths` and all A1 descendant selectors (`.homepage-preview-opening .hero …`) still match. The A1 test slices from `<section class="hero wrap"` to `<section class="story wrap"`, so the toggle falls inside the hero slice. It is a `<button>`, not an `<a>`, so the action and card counts are unaffected, and its label passes the AC-15 claims scan.
- `.living-bg`: `position: absolute; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; contain: strict`. The negative z-index inside the isolated stage puts it above the opening's canvas and below every hero element (FR-01). `overflow: hidden` and `contain: strict` clip the fields to the stage, so there is no horizontal overflow. The stage itself does **not** clip, so the division panel's shadow and focus rings are never cut.
- Fields: 2 or 3 (designer). Each is a circle or ellipse with `background: radial-gradient(closest-side, <tint at designer's max alpha>, transparent)`. No `filter`, no `mix-blend-mode`, no `backdrop-filter` (each would repaint or composite expensively). Size is capped, for example `width: min(70vw, 880px); aspect-ratio: 1`, to bound GPU memory (LS-12). No `will-change`: running animations promote the layer anyway, and paused fields can be demoted.
- A bottom fade: `.living-bg::after` is a static linear gradient from transparent to `var(--canvas)` over the lower part of the stage, so the background "stops where the hero ends, with a soft fade" (spec A). It is painted once and never animated.
- The resting composition is each field's base `transform` (the `0%` keyframe). No negative `animation-delay`: when animation starts after hydration, it starts from the resting frame, so there is no jump. Phase offset comes from different durations (for example 28 s, 34 s, 40 s), all with `ease-in-out` and `alternate`, so the loop seam is invisible.

### CSS contract

```css
/* FEAT-005 living background (preview only). Infinite drift is approved by the owner (Q3) with a pause control. */
.homepage-preview-opening .hero-stage { position: relative; isolation: isolate; }
.homepage-preview-opening .living-bg { position: absolute; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; contain: strict; }
/* field base transforms, sizes and tints from design.md */
.homepage-preview-opening .living-bg-toggle { /* geometry from design.md; ≥44×44; position: absolute within the stage */ }
.homepage-preview-opening .living-bg:not([data-state]) ~ .living-bg-toggle { display: none; }      /* no JS: no control */
@media (prefers-reduced-motion: no-preference) {
  .homepage-preview-opening .living-bg[data-state] .living-bg__field--a { animation: living-drift-a 34s ease-in-out infinite alternate; }
  /* --b, --c similarly, durations 20–40 s */
  .homepage-preview-opening .living-bg[data-state="paused"] .living-bg__field { animation-play-state: paused; }
  @keyframes living-drift-a { from { transform: <base>; } to { transform: <base + translate/rotate/scale>; } }
}
@media (prefers-reduced-motion: reduce) { .homepage-preview-opening .living-bg-toggle { display: none; } }
@media (forced-colors: active) { .homepage-preview-opening :is(.living-bg, .living-bg-toggle) { display: none; } }
@media print { .homepage-preview-opening :is(.living-bg, .living-bg-toggle) { display: none; } }
/* end FEAT-005 living background */
```

- The block sits between the A1 rules and `/* DEF-08`, delimited by the two comment markers above so the test can scope the `infinite` exception exactly.
- `infinite` may appear only on `animation:` declarations that target `.living-bg__field` inside this block.
- The toggle is absolutely positioned inside the stage, so mounting state changes never shift layout (CLS). Its exact placement is the designer's. Constraint: it must not intersect the hero actions, the division cards or either floating launcher at any spec width (AC-07). If that needs extra bottom padding on the hero at ≤760 px (padding today is 39 px, the toggle is ≥44 px), that is a preview-only layout change and is acceptable. Record it in `design.md`.

### Pause logic (`useLivingBackground`, inside `LivingBackground.jsx`)

State: `ready` (false on server and first render), `userPaused`, `inView` (default true), `tabVisible` (default true).

```
dataState = !ready ? undefined : (userPaused || !inView || !tabVisible) ? 'paused' : 'running'
```

1. **Mount effect:** read `localStorage['living-background'] === 'paused'` through the safe accessor, read `document.visibilityState`, then `setReady(true)`. This runs after hydration, so server and client markup match.
2. **IntersectionObserver** on the stage, `threshold: 0`. `isIntersecting === false` means the hero is fully outside the viewport, so the state becomes `paused` (FR-03, AC-04a/b). IO callbacks are asynchronous and arrive within a frame or two, well inside AC-04's 1 s. If `IntersectionObserver` is missing, `inView` stays true.
3. **`visibilitychange`** listener on `document` sets `tabVisible` (AC-04c). Browsers already throttle hidden tabs, but the explicit pause makes `playState` observable as "paused".
4. **Toggle:** `aria-pressed={userPaused}`. The accessible name is constant, "Pause background animation", from `src/data`; the pressed state carries the toggle meaning (AC-07, `aria-pressed`). On click: flip `userPaused` and write `'paused'` or remove the key. Storage failure keeps the in-memory state for this page.
5. No rAF, no timers, no scroll listener. Attribute writes happen only on these events (NFR-02, AC-02).
6. Reduced motion needs no JS check: every animation rule is inside `prefers-reduced-motion: no-preference`, so `getAnimations()` on the layer is empty (AC-05) and the toggle is hidden. A live change of the OS preference is handled by CSS.

`animation-play-state: paused` keeps `currentTime`, so resuming continues from where it stopped, with no jump.

### Behaviour matrix

| Condition | Layer | Animations | Toggle |
| --- | --- | --- | --- |
| No JS, or JS blocked or failed | Static resting composition | None (no `data-state`) | Hidden (`:not([data-state]) ~`) |
| Hydrated, motion allowed, hero in view, tab visible, not paused | Drifting | Running, 20–40 s, infinite | Shown, `aria-pressed="false"` |
| Hero fully off-screen, or tab hidden | Frozen at current frame | Paused | Unchanged |
| Visitor paused (now or in a previous visit) | Frozen | Paused | `aria-pressed="true"` |
| `prefers-reduced-motion: reduce` | Static resting composition | None | Hidden |
| `forced-colors: active` | `display: none` | None | Hidden |
| Print | `display: none` | None | Hidden |
| `localStorage` blocked | Normal | Normal | Works for this page only; not remembered |

This answers QA-Q6: the pause control is not displayed with JS off, in forced colours, in print, or under reduced motion.

## LS-5 Assistant nudge: state machine

`useAssistantNudge({ revealed, isOpen, launcherRef, bubbleRef })` lives only inside `CompactChatLauncher`. `revealed` comes from the existing `useFloatingControlReveal('chat', isOpen)`, so the nudge shares the DEF-08 reveal rule (`scrollY > 48`, non-scrollable page, open, or focus).

```
            ┌──────────── isOpen becomes true (any state) ─────────────┐
            │                                                           ▼
 mount ─► CHECK ──policy blocks──► SUPPRESSED (terminal)            ENGAGED (terminal, write "engaged")
            │ allowed
            ▼
         WAITING ── t ≥ 6000 ms since navigation start ──► PENDING ── all conditions hold ──► VISIBLE
                                                             ▲   │                          │
                                                             └───┘ re-check on events       ├─ close / Esc ──────────► DISMISSED (terminal, write "dismissed")
                                                                                            ├─ suggestion selected ──► ENGAGED
                                                                                            └─ auto-hide trigger ────► EXPIRED (terminal; record stays "shown")
```

**Module-level memory** (in `useAssistantNudge.js`, a plain object literal): `{ shownThisDocument: false, engagedThisDocument: false }`. It survives client-side route changes and resets on a full page load.

**CHECK** (on mount and again immediately before measuring a candidate, to cover a second tab that showed it meanwhile):

- Suppressed if `shownThisDocument` or `engagedThisDocument` is true.
- Otherwise read the stored record. Suppressed if `outcome === 'engaged'`, or if `0 ≤ now − at ≤ 30 × 24 h`. Eligible if there is no record, the record is malformed, `now − at > 30 × 24 h` (strictly greater; QA-Q8), or `at` is more than 24 h in the future (clock-skew guard, treated as malformed).
- Storage unreadable: eligible, and `shownThisDocument` alone limits it to once per page load (AC-22).

**WAITING:** one `setTimeout(max(0, 6000 − performance.now()))`. `performance.now()` is measured from navigation start, so the bubble can never appear before 6.0 s (AC-10), and a client-side return to the preview after 6 s goes straight to PENDING (QA-Q11: the nudge may fire on return if it has not been shown in this document and the policy allows).

**PENDING** shows the bubble within 1 s once **all** of these hold (FR-06):

1. `revealed` is true (the launcher is visible; DEF-08).
2. `document.visibilityState === 'visible'`.
3. `isOpen` is false (the chat dialog is closed).
4. The WhatsApp popover is closed (store from `PreviewFloatingControls`).
5. `document.activeElement` is not a text field: `input` (other than button, checkbox, radio, range and submit types), `textarea`, `select`, or `[contenteditable]`.
6. The bubble zone does not intersect any `[data-nudge-avoid]` element or the WhatsApp launcher by more than 1 px (LS-7).

Re-evaluation is event-driven while PENDING: `scroll` and `resize` (passive, coalesced to one rAF), `visibilitychange`, `focusin`/`focusout`, the WhatsApp store, and changes to `revealed` and `isOpen`. These listeners exist only in PENDING and VISIBLE, and they only **read** layout and set React state on a transition. They never write styles per frame (NFR-02). At `scrollY = 0` the launcher is hidden, so nothing fires during the AC-02 trace (QA-Q1).

**Pre-paint measurement:** After the estimated zone and CHECK pass, render a temporary candidate in the bubble's final layout with `visibility: hidden`, `aria-hidden="true"` and `inert`, leaving the persistent live region empty. A layout effect measures its real rectangle and rechecks eligibility, viewport containment and the avoid list. If it intersects or is outside the viewport, remove the candidate, update the estimate and return to PENDING. If it fits, transition to VISIBLE before paint; only then may the visible content and live-region message be rendered and the entry effects below run. This is an internal measurement phase, not a showing: do not write storage, set `shownThisDocument`, start the pulse or timer, expose focusable controls, or announce during measurement. If eligibility changes while measuring, discard the candidate. This ordering resolves the potential conflict between the real-rectangle veto and VISIBLE entry effects.

**VISIBLE:**

- On entry: set `shownThisDocument`, write `{ v: 1, at: now, outcome: 'shown' }`, record `appearScrollY = scrollY`, start the pulse (LS-8), start a 20 s one-shot auto-hide timer, and insert the message into the live region (LS-8).
- Pointer inside the bubble (`pointerenter`) or focus inside it (`focusin`): clear the timer. On `pointerleave` or `focusout` (when neither remains): start a **full new** 20 s timer (QA-Q9).
- Auto-hide triggers, each going to EXPIRED: the 20 s timer; `revealed` becomes false (back to `scrollY ≤ 48`); `scrollY − appearScrollY > innerHeight` (downward only; QA-Q10); the WhatsApp popover opens (AC-20d); a text field gains focus; the bubble's real rectangle now intersects a `[data-nudge-avoid]` element or the WhatsApp launcher (AC-17); the tab becomes hidden. If focus was inside the bubble when it hides, move focus to the launcher.
- Close button, or Esc anywhere while VISIBLE → DISMISSED. Write `outcome: 'dismissed'` (keeping `at`). If focus was inside the bubble, focus the launcher (AC-15 a, c). If focus was elsewhere, leave it (AC-15 b). The Esc listener is attached only in VISIBLE. Because the bubble is never visible with the chat dialog or the WhatsApp popover open, their own Esc handlers never compete (FR-10).
- Suggestion selected → ENGAGED: write `outcome: 'engaged'`, then call `onNudgeQuestion(text)` (LS-10).

**ENGAGED from any state:** whenever `isOpen` becomes true (launcher click, keyboard, or a suggestion), set `engagedThisDocument` and write `outcome: 'engaged'` with `at: now`. The bubble never appears again in this browser (AC-19, Q5 "never after chat opened").

**Unmount** (route change away from the preview): clear every timer and listener. No state is written (AC-20c).

All timers are one-shot `setTimeout`s: the 6 s delay, the 20 s auto-hide, and the pulse cleanup. There is no `setInterval` and no re-armed loop (QA-Q1).

## LS-6 Storage policy

| Key (localStorage) | Value | Written when | Read when |
| --- | --- | --- | --- |
| `assistant-nudge` | JSON `{"v":1,"at":<epoch ms>,"outcome":"shown"\|"dismissed"\|"engaged"}` | Bubble shown; dismissed; chat opened or suggestion selected | Nudge CHECK (mount and pre-show) |
| `living-background` | `"paused"`, or the key is absent | Toggle activated | Background mount |

- No identifier, no personal data, no free text, no URL, no question text. The values cannot single out a visitor beyond "this browser saw or paused this". They are functional preferences, not analytics, and are never sent anywhere. GPC, DNT and the metrics consent do not affect them, and they do not affect metrics (NFR-06).
- Every access goes through `safeStorage()` in the policy module: `try { return window.localStorage; } catch { return null; }`, and every `getItem`/`setItem`/`removeItem` call is wrapped in `try/catch`. Failures are silent and never logged (AC-22: no console errors).
- Key names follow the existing unprefixed, kebab-case convention (`site-metrics`, `metrics-browser`). QA reads them from this table (QA P-07).
- `sessionStorage` is not used. Once-per-page-load uses module memory (LS-5).
- Privacy page: no change while preview-only. Before any public rollout (FR-17), the owner should decide whether to mention these functional preferences (G-4).

## LS-7 Bubble zone and geometry checks

- **Avoid list.** `HomepagePreview.jsx` marks the hero `.actions` div and the `ul.division-cards` with `data-nudge-avoid`. The WhatsApp launcher (`.pv-fab--whatsapp .pv-fab-launcher`) is always on the list. Using an explicit attribute, not A1 class names, keeps the contract stable if A1 classes change.
- **Before the first show** the bubble is not rendered, so its size is unknown. The hook uses a **zone estimate** anchored to the launcher: `left = launcher.left`, `bottom = launcher.top − gap`, `width = min(NUDGE_MAX_WIDTH, innerWidth − 2 × offset)`, `height = NUDGE_MAX_HEIGHT`. `gap`, `NUDGE_MAX_WIDTH` and `NUDGE_MAX_HEIGHT` are the designer's values (the largest bubble height across the five widths, with the font blocked, plus a margin). They are exported once from `assistantNudgePolicy.js`, and the CSS uses the same width formula.
- **Before showing**, the inert, hidden measurement candidate described in LS-5 provides the real rectangle. If it intersects an avoid element, discard it before paint and raise the estimate to the measured height for this document. Only a passing candidate enters VISIBLE and performs its entry effects. While VISIBLE, the same real-rect check runs on scroll and resize and hides the bubble (EXPIRED) on intersection.
- `rectsIntersect(a, b)` is true when the overlap is greater than 1 px in both axes (spec definition of "intersects").
- At 360 and 390 the hero cards usually sit in the lower-left zone after a 200 px scroll, so the bubble will defer until the visitor scrolls further (QA-Q4). The designer's geometry decides at which scroll depth it first fits. This is expected behaviour, not a defect.

## LS-8 Bubble markup, live region and motion

```html
<aside aria-label="SAURIK IT Voice and Chat Advisor" class="pv-fab pv-fab--chat" data-revealed="…" data-pulse="…" data-nudge-pulse="true|absent">
  <button class="pv-fab-launcher" …>…</button>                      <!-- unchanged -->
  <div class="pv-nudge" data-state="hidden|visible">                  <!-- always rendered, including SSR -->
    <p class="pv-nudge__message" role="status"></p>                   <!-- empty until VISIBLE, then the approved message -->
    <!-- only while VISIBLE: -->
    <ul class="pv-nudge__suggestions" aria-label="{suggestionsLabel}"><li><button type="button">{suggestion}</button></li>×3</ul>
    <button type="button" class="pv-nudge__close" aria-label="{dismissLabel}"><X aria-hidden="true"/></button>
  </div>
</aside>
```

- The live region (`role="status"`, implicit `aria-live="polite"`) is present and empty from the first render, so inserting the message is announced once and reliably (AC-13). Only the message is inside it; the buttons are outside, so the announcement is the one sentence. The text is not re-rendered while visible, so pausing or restarting the timer never re-announces it. On hide, the text is removed (removals are not announced).
- No `role="alert"`, `role="dialog"`, `aria-modal` or focus move on show (FR-12, AC-13).
- DOM order is the tab order: launcher, then the bubble controls. The order within the bubble (close before or after the suggestions) is the designer's, and DOM order must match the visual order (QA-Q5). The draft above puts the close button last. If the designer places it top-right and wants it first, move it before the `ul`.
- Hidden state: `.pv-nudge[data-state="hidden"]` uses the visually-hidden pattern (`position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap`). It contains only the empty paragraph, so it has no visible footprint and no focusable element. The static HTML still has exactly one `<button`/`<a` per `aside` (existing DEF-08 test).
- Visible state: `position: absolute; left: 0; bottom: calc(100% + gap)` relative to the fixed `aside`, with the designer's width formula. The `aside` box stays 52×52, so the DEF-08 geometry checks are unaffected. Each suggestion button and the close button are at least 44 px tall (AC-15, AC-17).
- **Pulse:** on entry to VISIBLE, unless `prefers-reduced-motion: reduce` matches, set `data-nudge-pulse="true"` on the `aside` and clear it after 1,900 ms with a one-shot timer. CSS: `.pv-fab--chat[data-nudge-pulse="true"] .pv-fab-circle::after { border: 2px solid #22d3ee; animation: pv-fab-pulse 600ms ease-out 3; }`. This reuses the DEF-08 keyframes, and is placed after the reveal-pulse rule so it wins if both coincide (AC-11). 3 × 600 ms = 1.8 s, at most 1.67 luminance changes per second (WCAG 2.3.1). The existing reduced-motion rule (`.pv-fab-circle::after { animation: none !important }`) already covers it.
- **Entrance:** opacity and `translateY` transition of 150–200 ms (the designer's value), inside `prefers-reduced-motion: no-preference` only. Use `@starting-style` or a one-frame `data-state` step. If the designer prefers keyframes, they must sit in a no-preference block (LS-11). Everything ends within 5 s of appearance (FR-07, AC-12).
- Print: the whole `aside` is already `display: none` (DEF-08). Forced colours: the bubble uses a real border so its outline survives (designer to confirm).

## LS-9 Copy in `src/data/livingSiteContent.js`

```js
export const ASSISTANT_NUDGE_COPY = {
  message: 'Hi! Ask me about CCTV, computers, servers or software.',
  suggestions: ['Do you install CCTV at home?', 'Do you build custom software?', 'Can you service my server?'],
  suggestionsLabel: 'Suggested questions',          // proposed; final at Gate B
  dismissLabel: 'Dismiss assistant suggestion',     // spec AC-15 proposal; final at Gate B
};
export const LIVING_BACKGROUND_COPY = {
  pauseLabel: 'Pause background animation',         // constant accessible name; state via aria-pressed
};
```

- The message and suggestions are the Gate A approved strings verbatim (T-01). No AMC (Q4).
- Each suggestion equals a `general` title in `api/_lib/publicFaq.js`, so `publicAnswer([{ role: 'user', content: s }])` returns the fixed answer (tested in LS-11).
- If the designer wants visible toggle text that differs from the accessible name (for example "Pause motion"), the visible text must be contained in the name (WCAG 2.5.3) and must also live in this module.
- JSX in the four touched or new components holds no copy literals (AC-25).

## LS-10 Opening the chat and sending a suggestion

In `ChatWidget.jsx`, inside the existing compact branch only:

```jsx
<CompactChatLauncher
  isOpen={isOpen}
  onToggle={() => setIsOpen((prev) => !prev)}
  buttonRef={toggleButtonRef}
  onNudgeQuestion={(question) => {
    if (status === 'sending') return;
    setActiveMobileTab('chat');
    setIsOpen(true);
    // Send after the open commit, so the existing focus effect has moved focus into the dialog first.
    window.setTimeout(() => sendToAssistant(question, 'text'), 0);
  }}
/>
```

- **Chat tab, not Voice** (FR-09): `setActiveMobileTab('chat')` before opening. On ≥768 px both panes show anyway.
- **Sends immediately** (Q4). `source: 'text'` means `shouldSpeak` is false: no `speak()`, no `/api/tts`, and no `startListening()`, so no microphone prompt and no warmup ping (FR-14, AC-14). `mode` is `undefined` on the preview, which matches the `general` scope.
- **Grounded answer:** the nudge is only offered when the chat has never been opened in this document, so `messages` holds only the welcome message and the suggestion is the single user message `publicAnswer` requires.
- **Failure path** (AC-24): if `/api/chat` fails, the existing `FALLBACK_MESSAGE` with the WhatsApp and contact-page links appears, and the suggestion stays in the transcript as the visitor's message. Nothing claims the question was sent to the team.
- **Metrics:** `chat_opened` and `first_question_sent` calls run but `site-metrics.js` is disabled on the preview, so nothing is sent (AC-26, Q2). No new events.
- **Focus:** the bubble unmounts when the chat opens. The existing effect focuses the chat input in the open commit, before the deferred send. When the send disables the input, focus behaves exactly as it does today after typing a message or choosing a quick topic (a pre-existing pattern; R-6 below). The dialog's Tab trap still contains focus, and closing the dialog returns focus to the launcher (existing `handleClose`).
- **Isolation:** the arrow function lives inside the dead branch of the flag-off build, so it is removed with `CompactChatLauncher`. No hook, state or top-level code is added to `ChatWidget`, and the default launcher, modal and every other route are unchanged (FR-15).

## LS-11 Test strategy

### Automated, in `npm.cmd test` (extend `test/verify_homepage_preview.cjs`; no new suite, so the suite count and `package.json` stay unchanged)

**Both flag states**

1. **Copy oracle (AC-25).** Import `livingSiteContent.js` and `deepEqual` it against the approved strings held in the test. For each string and its HTML-escaped form, assert it is not in `AssistantNudge.jsx`, `LivingBackground.jsx`, `PreviewFloatingControls.jsx`, `HomepagePreview.jsx` or `ChatWidget.jsx`.
2. **Grounding (AC-25, F-4).** Import `api/_lib/publicFaq.js`. For each suggestion, `publicAnswer([{ role: 'user', content: s }], undefined)` returns a non-empty string (general scope). Hold the three expected answers in the test as an oracle so a change to `publicFaq.js` fails loudly.
3. **Claims scan (AC-25).** Every exported string in `livingSiteContent.js` contains none of `24/7`, `instant`, `within`, `guarantee`, `%`, `AMC` (case-insensitive, whole word where relevant), and no `\p{Extended_Pictographic}`.
4. **Policy unit checks.** Import `assistantNudgePolicy.js`:
   - Constants: delay 6,000 ms, auto-hide 20,000 ms, window 30 × 24 × 3,600,000 ms, pulse cycles 3, storage keys `assistant-nudge` and `living-background`.
   - `isNudgeAllowed`: null → true; `engaged` at any age → false; `shown` and `dismissed` at 29 d 23 h → false; at 30 d + 1 min → true; exactly 30 d → false (strictly greater); malformed JSON, missing fields or `at` more than 24 h in the future → true.
   - A storage stub whose `getItem` and `setItem` throw: read returns null, write returns false, and nothing throws.
   - `rectsIntersect`: a 1 px overlap is false and a 2 px overlap is true.
5. **CSS contract.**
   - The living-background block exists between its two markers and sits before `/* DEF-08`.
   - Inside it, every `infinite` is on an `animation:` declaration whose selector contains `.living-bg__field`, inside `prefers-reduced-motion: no-preference`, with a duration between 20 s and 40 s.
   - Every `@keyframes` in that block changes only `transform` (or `opacity`, if the designer adds it).
   - The block contains `animation-play-state: paused` under `[data-state="paused"]`, the `:not([data-state]) ~ .living-bg-toggle` hide rule, and `display: none` for `.living-bg` under both `forced-colors: active` and `print`.
   - No `filter`, `backdrop-filter`, `mix-blend-mode` or `will-change` in the block.
   - The nudge pulse rule is `pv-fab-pulse 600ms ease-out 3`.
6. **Rescoped A1 and DEF-08 assertions** (deliberate, owner-approved via Q3):
   - Line 317, "no `infinite` anywhere": applies to the preview CSS **with the FEAT-005 living-background block removed**.
   - Line 118 (DEF-08 slice): unchanged. It still passes because the block sits before `/* DEF-08`.
   - Lines 327–331: every `@keyframes` other than `pv-fab-pulse` must sit inside **a** `prefers-reduced-motion: no-preference` block (any, not only the first). The "no `opacity:`" check stays scoped to the **first** (A1) block.
7. **Bundle containment (FR-15, AC-27).** Join all `dist/assets/*.js`. Each of `living-bg`, `pv-nudge` and the nudge message string is present only when the flag is on. `/` and `/software` HTML contain no `living-bg`, `hero-stage` or `pv-nudge`. This extends the existing `pv-fab` check.

**Flag on, static preview HTML**

8. The opening contains exactly one `.living-bg` with `aria-hidden="true"` and 2–3 `.living-bg__field` spans, positioned before `<section class="hero wrap"`. There is no `data-state` in static HTML, so the no-JS frame is static.
9. One `button.living-bg-toggle` with `aria-pressed="false"`, and its text or name from the oracle.
10. The chat `aside` contains `<div class="pv-nudge" data-state="hidden">` with an empty `role="status"` paragraph. It still has exactly one `<button`/`<a` (existing check), and no suggestion text appears in static HTML.
11. `data-nudge-avoid` is on the `.actions` div and the `ul.division-cards`.
12. The existing A1 checks for AC-09 to AC-15 still pass unchanged. The hero slice still has two actions and two cards, and the claims scan covers the toggle label.

### Not automated (QA stage 6 on the built preview, per QA's TC-01 to TC-31)

Running animations and `playState` (AC-01, AC-04, AC-07), traces (AC-02), contrast frames (AC-03), reduced motion, no-JS, forced colours and print (AC-05, AC-06, AC-09), LCP (AC-08), every nudge timing, focus, geometry and screen-reader check (AC-10 to AC-22), `/api/chat` behaviour (AC-14, AC-24: local harness or mocked; QA-Q7), and the DEF-08 re-run (AC-28). These need a browser on the built output. Hardcoded hashes stay out of `npm.cmd test`, as in A1-7.

### Hash and isolation procedure (AC-27)

Reuse `docs/qa/feat-003-a1-baseline/hash-main.cjs` (the A1-8 convention: SHA-256 of the UTF-8 outer `<main` … `</main>` slice) on **copies** of `dist/`, in both modes, before and after the change.

- **Required:** every entry other than the two preview HTML files is identical in both modes, `/` equals the pre-change value, and the flag-off copy has no preview output.
- **Stretch:** the flag-off `dist/` is byte-identical. A bundle filename change caused by module ordering is recorded as an observation, as in A1 T-23.

## LS-12 Performance budget and measurement

| Budget | Limit | How measured (developer records it; QA re-measures) |
| --- | --- | --- |
| Added transfer | ≤ 6,144 bytes, gzip −9 (QA-Q2 confirmed), JS + CSS together | Pre/post flag-on builds: gzip −9 of `dist/homepage-preview/preview.css`, plus the sum of gzip −9 of every `dist/assets/*.js` loaded by the preview. Report Brotli −11 too. Expected: about 1–1.5 KB CSS and 2–3 KB JS. |
| New requests | 0 | Same HAR comparison as QA's AC-08 runs. CSS is in `preview.css`, JS in the existing bundle, and there are no images or fonts. |
| Dependencies | 0 new | `package.json` diff is empty. |
| LCP | Median of 5 ≤ pre-change median + 100 ms; the LCP element is hero text | QA's AC-08 method (390 px, 2×, 150 ms, 180 KB/s). The fields are empty spans with gradients, so they are not LCP candidates. |
| CLS | ≤ 0.01 | The layer and toggle are absolutely positioned. The bubble is fixed-position. Nothing in the flow changes after hydration. |
| Main thread | No rAF, no intervals, no recurring Layout after 2 s idle | AC-02 trace at `scrollY = 0`. The nudge listeners only exist once the launcher is revealed. |
| GPU memory | Observation, not a gate | DevTools Layers panel at 1440×900 @2× and 390×844 @3×: record the composited-layer memory estimate of the fields while running and while paused. If a field exceeds about 16 MB, the designer reduces its size cap. |

## LS-13 DEF-08 precedence rule (R-4, AC-28) and design trade-offs

**Precedence rule.** The FEAT-003 DEF-08 acceptance checks DEF08-TC-01 to TC-10 apply **unchanged whenever the nudge is not VISIBLE**: before it shows, after it hides, and on every visit where policy suppresses it. While the nudge is VISIBLE, and for animation checks until 5 s after it appeared, the FEAT-005 criteria take precedence in exactly these respects:

| DEF-08 check | While the nudge is VISIBLE | Governing FEAT-005 criterion |
| --- | --- | --- |
| DEF08-TC-05: one focusable control per closed `aside` | The chat `aside` holds the launcher plus 3 suggestions and 1 close button. | AC-13, AC-15 |
| DEF08-TC-08: `getAnimations()` in the `aside`s empty 3 s after reveal | The nudge pulse (≤3 cycles) and entrance transition may run, and must end within 5 s of the bubble appearing. | AC-12, AC-21 |
| DEF-08 principle: "floating controls never hide content" | The bubble may cover body content other than the hero actions, the hero cards and the WhatsApp launcher, for at most 20 s. It is dismissible with Esc or the close button and hides on scroll. | AC-17, FR-11 (see G-2) |

Everything else in DEF-08 still holds while the bubble is visible: the launcher is 52×52 at the DEF-08 offsets (the bubble is absolutely positioned and does not resize the `aside`), focus ring, hidden at `scrollY ≤ 48` (the bubble hides with it), print hidden, and the WhatsApp popover never coexists with the bubble. FEAT-003 documents are not edited. This table is the record the spec asks for.

**Trade-offs with design** (to settle against `design.md` at Gate B):

- **Toggle placement vs mobile hero padding.** The ≤760 px hero bottom padding (39 px) is less than the 44 px toggle. Either the designer adds padding on the preview, or the toggle sits in the stage's top area. Both are preview-only.
- **Bubble height estimate.** The pre-show zone uses the designer's maximum height. A generous value defers the bubble longer on small screens. A tight value risks a measured re-defer (handled silently by LS-7). The designer supplies the measured maximum with the font blocked.
- **Opacity breath.** Transform-only is the default. Opacity animation is allowed if the designer needs it, but contrast must be sampled at the opacity extremes.
- **Division panel already has a gradient.** The ambient fields sit behind it, so the panel reads as a lighter island. The designer decides whether the panel's own gradient should soften.

## LS-14 Failure behaviour

| Condition | Result |
| --- | --- |
| JS disabled, `/assets/*.js` blocked or hydration fails | Static fields (or none, if the designer prefers no resting tint), no toggle, no nudge. Hero links navigate natively. The empty live region is harmless. |
| `preview.css` blocked | The layer spans are empty and unstyled (zero size), and the toggle shows as a plain button that works after hydration. The A1 fallback applies to the rest of the opening. |
| Reduced motion | Static frame and no toggle. The nudge appears with no transition or pulse. |
| `localStorage` throws | The background is not remembered. The nudge shows at most once per page load. No console errors. |
| `IntersectionObserver` missing | The background runs while the tab is visible. The toggle and reduced motion still apply. |
| `/api/chat` 500, offline or LLM missing | The suggestions hit `publicFaq` before any provider. If the endpoint itself fails, the existing fallback message appears (AC-24). |
| WhatsApp popover, chat dialog or text-field focus at trigger time | The nudge waits (PENDING) or hides (EXPIRED). The two overlays are never visible together. |
| Route change before the trigger | Unmount clears timers. Nothing is written and no bubble appears on the new route. |
| Two tabs open | The pre-show CHECK re-reads storage. A narrow race could show it in both tabs once; this is accepted. |
| Flag off or misspelled | No preview route and no FEAT-005 code in the bundle. `/` is unchanged. |

## LS-15 Security, privacy and claims

There is no new endpoint, secret, provider call or network request. The suggestion uses the existing `/api/chat` contract with a fixed public string. Storage holds no identifier or personal data (LS-6). Metrics on the preview remain off (Q2). The copy is limited to grounded offerings, and the claims scan in `npm.cmd test` enforces the banned list. The nudge cannot start audio, speech recognition or the microphone, because it only calls the text path.

## LS-16 Rollback

- **Withdraw the review:** unset `HOMEPAGE_PREVIEW` and rebuild. `/` is unaffected in every case.
- **Remove one feature:** the developer lands the background and the nudge as **separate commits** (plan steps 3–5 and 6–9). Reverting either one restores the other's previous state. The background revert touches `LivingBackground.jsx`, the `HomepagePreview.jsx` wrapper, its CSS block and its tests. The nudge revert touches `AssistantNudge.jsx`, `useAssistantNudge.js`, `assistantNudgePolicy.js`, the `PreviewFloatingControls.jsx` and `ChatWidget.jsx` hunks, its CSS block and its tests. `livingSiteContent.js` goes with whichever commit is reverted last.
- **Visitor-side residue:** the two localStorage keys are inert without the code. No cleanup is needed.
- After any rollback, rebuild both modes and re-run the LS-11 hash procedure against the pre-change copies.

## LS-17 ADR

[ADR-006](../decisions.md#adr-006--preview-scoped-ambient-motion-and-assistant-nudge) records the two decisions that set precedent for a later site-wide rollout (FR-17): continuous ambient motion is allowed only as compositor-only CSS with a remembered pause control and off-screen pausing; and UI state may persist in `localStorage` only as identifier-free functional keys behind a safe accessor. ADR-005 (build-gated preview route) is unchanged.

## LS-18 Owner questions for Gate B

- **G-1 · Precedence rule.** Approve the LS-13 DEF-08 precedence table as the R-4 record.
- **G-2 · Coverage while visible.** For up to 20 s, the visible bubble may cover body content other than the hero actions, the hero cards and the WhatsApp launcher, for example a "Why" reason or a service card. Accept this (recommended: it is dismissible, auto-hides and defers away from the hero), or require that it also avoid all text, which would make it show far less often on phones.
- **G-3 · Test rescoping.** Approve narrowing the A1 "no `infinite` anywhere in preview CSS" assertion so it excludes the delimited FEAT-005 background block (the consequence of Q3), and generalizing the "keyframes in the first no-preference block" check to "in a no-preference block".
- **G-4 · Privacy wording at rollout.** No change for the preview. Before any public rollout, decide whether the Privacy page should mention the two functional browser preferences (they hold no identifier and are not analytics).
- **G-5 · Accessible names.** Confirm "Dismiss assistant suggestion", "Suggested questions" and "Pause background animation" (constant name with `aria-pressed`), or provide alternatives.
