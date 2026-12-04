# FEAT-005 — Implementation plan

- **Status** · Proposed for Gate B (not approved). Solution Architect, 2026-11-25.
- **Design** · [technical-design.md](technical-design.md) (section references are LS-n) and the designer's `design.md` and mockup in this folder.
- **Checklist** · [task.md](task.md), tasks T-11 to T-24. QA's TC-01 to TC-31 in the same file are the acceptance oracle.
- **Scope** · `/homepage-preview` in flag-on builds only. `/` and every other route stay unchanged (FR-15).

## Preconditions (do not start step 1 until all hold)

1. Gate B is approved (T-05), including owner answers G-1 to G-5 (LS-18).
2. FEAT-003 A1 has settled on the preview: T-25 (designer) and T-26 (QA) closed, or the coordinator confirms in T-02 that no further A1 edits to `HomepagePreview.*`, `PreviewFloatingControls.jsx` or `test/verify_homepage_preview.cjs` are pending.
3. The designer's `design.md` supplies: field count, sizes, tints with maximum alpha, keyframe extents and durations; the pause-toggle placement and visible label at the five widths; bubble width formula, gap, maximum height (font blocked), internal order (close before or after the suggestions), colours and entrance timing.
4. No other session is building in this checkout (A1 lesson: concurrent builds rewrote `dist/`).

## Ordered steps

| # | Step | Files | Done when |
| --- | --- | --- | --- |
| 0 | **Baselines.** Build flag-off, copy `dist/` to `%TEMP%\saurik-f005-before-off`; build flag-on, copy to `…-before-on`. Hash both with `docs/qa/feat-003-a1-baseline/hash-main.cjs`. Record gzip −9 and Brotli −11 sizes of `preview.css` and every `assets/*.js`, plus the bundle filenames. Hand the flag-on copy to QA for the AC-08 LCP baseline (QA P-02). | none (temp copies) | Values recorded in T-11 |
| 1 | **Copy module.** Create `ASSISTANT_NUDGE_COPY` and `LIVING_BACKGROUND_COPY` with the Gate A strings and the Gate B names (LS-9). No imports. | `src/data/livingSiteContent.js` | `node -e "import('./src/data/livingSiteContent.js')"` succeeds |
| 2 | **Policy module.** Constants (delay, auto-hide, window, pulse cycles and cleanup ms, storage keys, bubble zone values from the design), `parseNudgeRecord`, `serializeNudgeRecord`, `isNudgeAllowed(record, now)`, `safeStorage()`, `readKey`/`writeKey`/`removeKey` (all `try/catch`), `isTextField(el)`, `rectsIntersect(a, b)` (> 1 px in both axes). Side-effect-free top level (LS-3). | `src/hooks/assistantNudgePolicy.js` | Importable by `node`; LS-11 item 4 cases pass |
| **Commit A: living background** |||
| 3 | **Background component.** `LivingHeroStage({ children })` renders the stage, the `aria-hidden` layer with the designer's field spans, `children`, then the toggle button (Lucide icon `aria-hidden`, label from step 1). `useLivingBackground`: mount effect (storage read, visibility, `ready`), IntersectionObserver on the stage (`threshold: 0`, guarded), `visibilitychange` listener, toggle handler with storage write. Sets `data-state` on the layer only after mount. No rAF, timers or scroll listeners (LS-4). | `src/components/LivingBackground.jsx` | Server render has no `data-state`; no hydration warning |
| 4 | **Wire into the hero.** Wrap `<section className="hero wrap">…</section>` in `<LivingHeroStage>`. Add `data-nudge-avoid` to the `.actions` div and to `ul.division-cards` in `DivisionPanel`. Add no string literals and no `tabIndex`. | `src/components/HomepagePreview.jsx` | A1 static checks still pass |
| 5 | **Background CSS.** Insert the delimited block (`/* FEAT-005 living background … */` … `/* end FEAT-005 living background */`) after the A1 `.story` and breakpoint rules and **before** `/* DEF-08`. Include: stage and layer rules, fields, bottom fade, toggle (≥44×44, focus ring ≥3:1, designer placement), the no-JS hide rule, the `no-preference` block with `infinite alternate` drift (20–40 s, transform only, no negative delays) and the paused rule, the reduced-motion toggle hide, and the `forced-colors` and `print` `display: none` rules. No `filter`, `backdrop-filter`, `mix-blend-mode` or `will-change`. Do not touch A1 or DEF-08 rules. | `src/components/HomepagePreview.css` | LS-11 item 5 passes |
| 6 | **Background tests.** Rescope the A1 `infinite` assertion (line ~317) to the CSS without the FEAT-005 block. Generalize the keyframes-containment check (lines ~319–331) to "inside any `prefers-reduced-motion: no-preference` block", keeping the `opacity:` ban on the first (A1) block. Add LS-11 items 5, 7 (`living-bg` and `hero-stage` parts), 8, 9 and 11. | `test/verify_homepage_preview.cjs` | `npm.cmd test` passes in both flag states |
| **Commit B: assistant nudge** |||
| 7 | **WhatsApp popover store.** A module-level plain object `{ open: false, listeners: [] }` with `subscribeWhatsAppPopover`, `getWhatsAppPopoverOpen` and an internal setter. In `CompactWhatsAppCTA`, an effect publishes `isOpen` and resets to false on unmount. Consumers use `useSyncExternalStore(subscribe, get, () => false)`. | `src/components/PreviewFloatingControls.jsx` | No behaviour change to DEF-08 (DEF08-TC-09) |
| 8 | **Nudge hook.** `useAssistantNudge({ revealed, isOpen, launcherRef, bubbleRef })` implementing LS-5 and LS-7: module memory, CHECK on mount and before show, the 6 s `performance.now()`-relative one-shot timer, PENDING listeners (scroll and resize rAF-coalesced, `visibilitychange`, `focusin`/`focusout`, WhatsApp store) added only in PENDING and VISIBLE, an inert and hidden pre-paint measurement candidate, VISIBLE entry writes and `appearScrollY` only after the real-rectangle veto passes, the 20 s timer with full restart after hover or focus ends, Esc listener in VISIBLE only, hide triggers, and the engaged-on-open effect. Return the phase and handlers needed for the candidate and visible states. Clean up everything on unmount. | `src/hooks/useAssistantNudge.js` | Logic reviewed against LS-5; unit-testable parts are in step 2; rejected candidates never announce, receive focus or write storage |
| 9 | **Bubble component.** `AssistantNudge({ phase, onSelect, onDismiss, handlers, bubbleRef })`: always renders `div.pv-nudge[data-state]` and the `role="status"` paragraph (empty unless visible). Renders the suggestions `ul` and the close button only when visible, in the designer's DOM order. Lucide `X` is `aria-hidden`. All text from step 1 (LS-8). | `src/components/AssistantNudge.jsx` | Static `aside` still has exactly one `<button`/`<a` |
| 10 | **Launcher integration.** `CompactChatLauncher` gains `onNudgeQuestion`, calls the hook, sets `data-nudge-pulse={pulse ? 'true' : undefined}` on the `aside`, and renders `<AssistantNudge>` after the launcher button. On select, the hook writes `engaged` and then calls `onNudgeQuestion(text)`. | `src/components/PreviewFloatingControls.jsx` | Launcher markup otherwise unchanged |
| 11 | **ChatWidget hook-up.** Inside the existing compact branch only, pass the inline `onNudgeQuestion` from LS-10 (`status` guard, `setActiveMobileTab('chat')`, `setIsOpen(true)`, deferred `sendToAssistant(question, 'text')`). Add nothing outside that JSX branch. | `src/components/ChatWidget.jsx` | `git diff` shows changes only inside the compact branch |
| 12 | **Nudge CSS.** After the DEF-08 popover rules and before the DEF-08 `prefers-reduced-motion: reduce` and `print` rules: `.pv-nudge` hidden (visually hidden) and visible (absolute, above the launcher, designer width, gap, colours, ≥44 px controls, focus ring `var(--fab-focus)`), the 3-cycle pulse rule placed after the reveal-pulse rule, and the entrance transition inside `prefers-reduced-motion: no-preference`. No `infinite`. | `src/components/HomepagePreview.css` | Existing DEF-08 CSS assertions still pass |
| 13 | **Nudge tests.** Add LS-11 items 1–4, 7 (`pv-nudge` and message parts) and 10. | `test/verify_homepage_preview.cjs` | `npm.cmd test` passes in both flag states |
| **Verification and docs** |||
| 14 | **Build and verify both modes.** `npm.cmd run build` and `npm.cmd test`, each exit 0, flag off (17 routes, no preview output) and flag on (17 + `/homepage-preview`). Copy to `…-after-off` and `…-after-on`, hash, and diff against step 0 (LS-11 procedure). Compute the size delta (LS-12). Smoke-check in a browser with no hydration warning: drift runs and pauses on scroll and tab hide, toggle persists, the nudge appears after 6 s once scrolled, a suggestion opens the chat and shows the fixed answer through a local `/api/chat` harness or records "not run". Leave `dist/` flag-off and copy the flag-on build to `%TEMP%\saurik-f005-build` for stages 5 and 6. | none | Evidence in T-23, with untested items listed |
| 15 | **Living docs.** Update `architecture.md` (preview paragraph: the background, the nudge, the two storage keys, the new modules), `change_log.md` and `testing.md` with verified results only. | as named | T-24 checked |

## Validation map

| AC | Covered by step | Automated in `npm.cmd test` | Browser (QA) |
| --- | --- | --- | --- |
| AC-01, AC-02, AC-04, AC-07 | 3, 5 | CSS contract (5) | Yes |
| AC-03, AC-08 | 5 (designer tints), 14 (sizes) | No | Yes |
| AC-05, AC-06, AC-09 | 3, 5 | Static `data-state` absence and media rules | Yes |
| AC-10 to AC-17, AC-20, AC-21 | 8–12 | Static markup only | Yes |
| AC-18, AC-19, AC-22 | 2, 8 | Policy unit checks | Yes |
| AC-23 | Later phase (FR-17) | n/a | n/a |
| AC-24 | 11 | No | Mocked (QA-Q7) |
| AC-25 | 1, 9, 13 | Yes | Copy visual check |
| AC-26 | No code (existing metrics guard) | Existing metrics test | Yes |
| AC-27 | 6, 13, 14 | Bundle containment and route HTML | Hash procedure |
| AC-28 | 10, 12 | Existing DEF-08 static checks | DEF08-TC re-run |

## Dependencies

- No new npm packages. Uses React 18 (`useSyncExternalStore`, `useLayoutEffect`), Lucide (`Pause` or `Play` per the design, and `X`), IntersectionObserver, and `performance.now()`.
- Developer starts only after T-02 and T-05 are checked.

## Rollback

See LS-16. Commits A and B are independently revertible. After a revert, re-run step 14.

## Plan-change log

None yet. When QA reports a plan or design gap, the architect revises this plan or the technical design and records the change here and in [task.md](task.md).
