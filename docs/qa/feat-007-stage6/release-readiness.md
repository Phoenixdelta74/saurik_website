# FEAT-007 Stage 6 release readiness

**Recommendation: Hold Gate C and return the homepage promotion for iteration.**

Claude stopped during Stage 6. This review continued from the saved browser evidence, a fresh default build, and independent direct and regression reviews. The target is the local `codex/homepage-ab-preview` working tree based on `2fb163d`. The reference build is the pre-promotion working-tree snapshot recorded under T-08.

## Build and verification

- `npm.cmd test` exited 0 across 14 suites. The onboarding suite used its static fallback because the local Python environment lacked Pydantic. The runtime onboarding path remains unverified.
- `npm.cmd run build` exited 0 and prerendered 17 static routes. All 42 emitted files matched the saved Stage 6 manifest byte for byte. The build emitted the Vite large-chunk warning and a Rollup warning about a comment resembling a purity annotation.
- Saved browser runs cover the five target widths, JavaScript-off content and links, SEO and structured data, the retired preview route, responsive navigation, and contact drafts intercepted locally. [Direct acceptance cases](direct-cases.md) and [carried-over regressions](regression-summary.md) list each outcome and its evidence.
- The comparison is local. Production routing and metrics delivery, screen reader speech, real devices, Firefox, and Safari remain unverified.

## Findings for Gate C

| ID | Case | Finding | Route |
| --- | --- | --- | --- |
| DEF-007-02 | TC-15 / AC-14 | Open after two focused attempts. The retained homepage logo optimization lowered median LCP to 1,260 ms against a paired 988 ms baseline. The 272 ms gap still exceeds the 100 ms limit. | Architecture to review an evidence-backed critical-path redesign. |
| DEF-007-01 | TC-19 / AC-17 | Fixed. The owner approved adding “in Tripura” to both on-site sentences. The amended D-34 and D-35 text is checked in the data and built HTML. | Closed after local retest. |
| QA-007-01 | TC-07 / AC-07 | No-consent, GPC and DNT suppression passed. A focused run confirmed exactly one intercepted homepage view after opt-in on both viewport sizes, for both route navigation and direct load. The case prohibits identifiers, while the existing opted-in contract uses random browser and tab IDs. | Product and QA to clarify the assertion against the approved analytics contract. |
| QA-007-02 | TC-09 / AC-09 | Font and media files are staged. Other required source and test files are untracked, so a clean checkout cannot reproduce the build yet. | Git tracking and clean-checkout verification after authorization. |

The remaining direct and carried-over cases are listed in the linked reports. Gate C remains open.

## Mobile performance

TC-15 ran five alternating local samples of each build in headless Chrome at 390 × 844, DPR 2, 150 ms latency and 180,000 bytes/s down and up. Each run used a fresh profile with cache disabled, no CPU throttling and no scrolling. The harness checked both served HTML files against their respective build snapshots before sampling. [Raw results](tc15-results.json)

| Metric | Before promotion | Promoted homepage |
| --- | --- | --- |
| LCP sample times | 968, 980, 948, 956, 924 ms | 1,324, 1,368, 1,420, 1,324, 1,296 ms |
| Median LCP | 956 ms | 1,324 ms |
| CLS in each run | 0.0254 | 0.0008 |
| Bytes transferred before scroll in each run | 503,265 | 591,804 |

The promoted build met the 0.01 CLS limit and Chrome reported a descendant of the hero H1 as the LCP element every time. Both builds requested the same two external origins for Google Fonts. The package dependencies are identical. The transferred-byte increase was 88,539 bytes in each run. The promoted build adds a local Inter font request and ships larger JS and CSS. The measurements establish the regression. Its cause still needs a controlled trace or comparison.

The initial sandboxed harness exited without samples, and a bounded diagnostic rerun identified a CDP `Page.enable` timeout. The escalated headless run completed the required sample.

## Owner-approved remediation and retest

The diagnostic isolated one request at a time against the original promoted build. Its single-sample LCP was 1,348 ms with all requests, 1,272 ms with the local Inter request blocked, 1,248 ms with the entry module blocked, and 1,076 ms with the original PNG logo blocked. Blocking requests was diagnostic only. [Diagnostic samples and network timing](tc15-diagnostic.json)

| Candidate | Paired median baseline | Candidate median | Gap | Status |
| --- | ---: | ---: | ---: | --- |
| Homepage-only 192 px lossless WebP logo | 988 ms | 1,260 ms | +272 ms | Retained for the transfer reduction. TC-15 failed. |
| Optimized logo plus lower font and module request priorities | 1,064 ms | 1,392 ms | +328 ms | Reverted the font and module hints. TC-15 failed. |

The retained logo reduced median bytes transferred before scrolling from 591,804 in the original promoted build to 408,064. The post-change LCP element was inside the hero H1 and CLS was 0.0008 in every retained run. The five-width browser spot check covered logo decoding and dimensions, visible Tripura copy, heading font stack, overflow, and initial hero actions on the 360 px viewport. Nineteen non-home HTML files matched the prior promoted build after bundle hash normalization.

[Retained benchmark](logo-retest/tc15-results.json) · [Priority trial benchmark](priority-retest/tc15-results.json) · [Five-width check](logo-retest/layout-results.json)
