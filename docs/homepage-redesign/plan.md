# FEAT-003 — Homepage implementation plan

- **Status** · The refined design has been reviewed and preview implementation is authorized.
- **Related documents** · [Specification](spec.md) · [Technical design](technical-design.md) · [Task checklist](task.md) · [Asset handoff](asset-handoff.md)

| Phase | Deliverable | Exit condition |
| --- | --- | --- |
| 1. Refine the design | Compare the first and refined desktop and mobile mockups at matching widths. Show revised typography, palette, and the three motion frames. | The owner records approval or changes to the opening, copy, and visual story. |
| 2. Establish the static preview | Define the build flag, register the route in both routers and SSG, and configure matching metadata. Add the focused build-output check. | In an enabled build, `/homepage-preview` loads on a direct visit. In an ordinary build, the route and preview HTML are absent. The existing homepage remains at `/` in both. |
| 3. Implement the approved experience | Add the scoped React and CSS variant with the three links, original artwork, local font, and motion. Exclude review traffic from existing metrics. | The approved content and links are present in the initial HTML. Hydration enables motion without replacing the resting layout. |
| 4. Verify the build and preview | Run the release commands and browser matrix in [task.md](task.md). Compare screenshots and initial render performance under the same conditions. | All eight spec criteria have evidence. A clean flag-off rebuild withdraws the preview and the original still works. |
| 5. Review rollout options | Present the original and opt-in preview for a decision. | Public rollout or live experiment proceeds only with explicit authorization and verified rollback. |

## Build and verification sequence

1. Establish a clean flag-off baseline with `npm.cmd run build`, followed by `npm.cmd test`. The existing SEO suite reads `dist/`, so build before testing.
2. Set the process flag `HOMEPAGE_PREVIEW=true` for the opt-in build and run `npm.cmd run build`. Run `node test/verify_homepage_preview.cjs` against that build, then serve it locally using `npm.cmd run preview`. Compare `/` and `/homepage-preview`.
3. Run the browser and accessibility checks on the built preview. Save screenshots, route and metadata checks, and before/after performance measurements with the QA results. Treat any hydration mismatch or unusable fallback as a blocker.
4. Remove the setting and rebuild clean. Run the focused static check in flag-off mode and rerun `npm.cmd test`. Verify the preview is unavailable and the original remains usable. Leave the local build output in the flag-off state.
5. On implementation, update `architecture.md`, `design.md`, `change_log.md`, and the applicable testing and developer notes. Confirm the proposed decision in the ADR when the implementation validates it.

The opt-in route provides a design comparison. For a later live A/B test, agree on assignment, consent-aware measurement, and rollback first. Compare service-path clicks and confirmed enquiries when they are observable, using the current homepage as the baseline. Opening a contact draft counts only as an intent signal.

The lower service-card image pair is a follow-up to the opening work. Implement HA-02 and HA-03 together in the opt-in build after the preview is established. Use the supplied WebPs and include the asset verification in both build states. [Asset handoff](asset-handoff.md)

---

## Amendment A1 — Implementation plan (company-first content swap)

- **Status** · Proposed for Gate B. Build starts only after the owner approves Gate B and QA has written TC-XX for AC-09 to AC-21 in [task.md](task.md).
- **Inputs** · [Spec Amendment A1](spec.md#amendment-a1--company-first-content-swap-2026-11-25), [technical design A1](technical-design.md#amendment-a1--company-first-content-swap-2026-11-25), and [A1 design](a1-design.md) (designer, for visuals).
- **Scope** · `/homepage-preview` in flag-on builds. No change to `/`, to any other route's `<main>`, or to the route, metadata, sitemap, or metrics contracts.

| Step | Task | Files | Exit condition |
| --- | --- | --- | --- |
| 0 | Gate B and QA test cases | — | The owner approves the design, the plan, and the FR-09a option. QA's TC-XX exist in `task.md`. |
| 1 | Record baselines (T-17) | None (hashes saved in `%TEMP%`, evidence in `task.md`) | Flag-off and flag-on `dist/` copies are hashed with the A1-8 script. The `/` value is compared with T-12. Bundle filenames are recorded, and the flag-off bundle is checked for the current preview copy. |
| 2 | Add the FR-16 facts (T-18) | `src/data/companyData.js`, `src/data/hardwareData.js` | `SUPPORT_COMMITMENT`, `ON_SITE_SUPPORT`, and `HARDWARE_CONFIRMED_OFFERINGS` are added as new exports only. Existing exports are byte-unchanged. |
| 3 | Add the copy module (T-19) | `src/data/homepagePreviewContent.js` (new) | It exports `HOMEPAGE_PREVIEW_HERO`, `_DIVISION_CARDS`, `_STRIP`, `_REASONS`, and `_SUPPORT_FALLBACK` per A1-2. It imports only the two data modules, so `node` can import it. |
| 4 | Rewrite the preview component (T-20) | `src/components/HomepagePreview.jsx` | `TrackScene`, the story section, and the `/track/` link are removed. The hero, cards, strip, and reasons are rendered from data, with the icon map in the component, `data-motion` set after mount, and no string literals for approved copy. |
| 5 | Update the styles (T-21) | `src/components/HomepagePreview.css` | Track scene and `product-link` CSS is removed. The list reset covers `ul`. Card, strip, and motion rules follow [A1 design](a1-design.md), with `#2456a6` and `#087f72` accents and motion only under `prefers-reduced-motion: no-preference`. `.wrap`, the breakpoints, and DEF-08 are untouched. |
| 6 | Extend the automated check (T-22) | `test/verify_homepage_preview.cjs` | Stale Track and old-label assertions are replaced. The A1-7 checks are added for AC-09 to AC-15, AC-19, and AC-21 data, plus the O-3 guard. |
| 7 | Build, test, and compare (T-23) | — | Both modes pass `npm.cmd run build` and `npm.cmd test`. The A1-8 diff shows only preview entries changed. The subset-coverage check passes. Results and anything not checked are recorded in `task.md`. |
| 8 | Update the living docs (T-24) | `architecture.md`, `change_log.md`, `testing.md` | The new data module and fact exports are listed. The test coverage is noted. No claims beyond what was verified. |
| 9 | Design check and QA verification (T-25, T-26) | `task.md` | Stage 5 fidelity check at the five widths. Stage 6 TCs pass on the built flag-on preview. Defects are routed back by source. |
| 10 | Owner review (T-27) | — | Gate C for A1. T-09 stays the release decision. |

### Ordering rules

- **Step 1 comes before any edit** to `src/`. If another session is building in this checkout, wait. Hash only copies of `dist/`.
- **Steps 2 to 6 go in one change set.** The test oracle and the data must agree. Otherwise `npm.cmd test` fails in between, which is expected.
- **Leave `dist/` in the flag-off state** at the end, as in earlier rounds. Copy the flag-on build to `%TEMP%\saurik-a1-build` for the designer and QA, and verify it with `diff -r` against what was tested.
- **Anti-thrashing.** Make at most two attempts per failing build or test. Then stop and report.

### Dependencies and risks

| Item | Mitigation |
| --- | --- |
| [A1 design](a1-design.md) is not yet final | Steps 2 to 4 and 6 do not depend on visuals. Step 5 waits for the approved design. |
| Concurrent builds overwrite `dist/` mid-run (seen on 2026-11-25 and in T-13) | Check timestamps, hash copies, and re-run any test that overlapped another build. |
| A new import shifts Rollup's module order and renames the flag-off bundle | `<main>` hashes are the requirement. A bundle rename is recorded as an observation (A1-8 step 6). |
| Card line wraps at 1024 px or wider with the fallback font | Designer and QA check this. The fix is CSS only, with no change to approved copy (A1.9). |
| `Code2` is a deprecated alias in Lucide | It is present in the installed version. If it is removed on upgrade, `CodeXml` is the same glyph. |

### Rollback

Revert steps 2 to 6. Rebuild both modes and compare against the step 1 baselines. To withdraw the review, unset `HOMEPAGE_PREVIEW` and rebuild. To withdraw only the 48-hour commitment, set `SUPPORT_COMMITMENT.active` to `false` and update the test oracle.
