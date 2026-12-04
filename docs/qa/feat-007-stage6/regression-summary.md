# FEAT-007 Stage 6 carried-over regression review

TC-04 → AC-04 and TC-30. QA reviewed the saved runs against the approved [regression map](../../homepage-promotion/task.md#31-ac-04-regression-map). The browser evidence is from local Chrome 158 on the built default homepage at `127.0.0.1:4290`. Stage 5 measurements supplement the coverage where stated. No production system was tested. TC-04 is incomplete.

## FEAT-003 A1 opening

| Carried-over AC | Outcome | Evidence |
| --- | --- | --- |
| 01, 10–13 | Passed | Both actions and both division cards, accessible names, keyboard sequence and destinations, visible strip and Why section verified. Mouse and Enter navigation sampled at 390 and 1440. [Opening browser run](regress/f006/run-r2-tc29-f003.log) |
| 04, 08 | Passed for tested layouts | Zero overflow, tab order, 44 px targets and font fallback. At 768 the two-column layout is intentional. The old test applied the mobile layout expectation below 1024 and also failed on the FEAT-006 baseline. [Opening browser run](regress/f006/run-r2-tc29-f003.log), [Stage 5](../../homepage-promotion/task.md#stage-5-design-check-t-12-uiux-designer-2026-12-04) |
| 14, 15, 19, 21 | Passed for the carried-over scope | Homepage suite and static checks cover the opening copy and facts, removal of Track from the main body, and copy data sources. FEAT-007 AC-17 sets a stricter same-sentence rule for lower content. [Static checks](static-checks-results.json), [Suite](npm-test.log) |
| 16, 18 | Passed | Opening visible with JS off and reduced motion at 360 and 1440. Edge alignment, canvas and Inter verified at five widths. [Opening browser run](regress/f006/run-r2-tc29-f003.log) |
| 17 | Blocked on clearance confirmation | Both initial actions fit at 360×640. A scroll sample shows a floating launcher intersecting the Software & AI card box at 360×640, scrollY 200, with the nudge suppressed. The saved probe measures link boxes, so it cannot tell whether the launcher covers card text as prohibited by AC-17. Confirm with text-range rectangles and hit testing on the promoted build and the FEAT-006 preview baseline. [Opening browser run](regress/f006/run-r2-tc29-f003.log) |

The exact H1 equality assertion belongs to the superseded part of FEAT-003 AC-09. The new intent line is expected under FEAT-007 AC-02, and the original brand line and intro remain present.

## FEAT-005 background and assistant nudge

| Carried-over AC | Outcome | Evidence |
| --- | --- | --- |
| 01, 04–07 | Passed in saved runs | Layer structure and pointer behavior, off-screen and hidden-tab pausing, reduced motion, JS-off reading and navigation, pause control and persistence. [Group A logs](regress/f005/groupA/) |
| 02 | Blocked | Current-build trace did not complete. Historical FEAT-005 traces are insufficient for this build. [Trace rerun log](regress/resume/f005/groupA/rerun-tc02-trace.log) |
| 03 | Partially verified | Stage 5 sampled the homepage intent and display contrast. The full FEAT-005 animated-layer text and focus contrast sweep remains open. Reduced-motion samples passed. [Stage 5 contrast](../feat-007-stage5/contrast.json), [Reduced motion](regress/f005/groupA/run-tc05-reduced-motion.log) |
| 09 | Passed in emulation | Forced-colours and print media switch off background and pause UI. Physical print was untested. [Media-mode check](regress/f005/groupA/run-tc09-forced-print.log) |
| 10, 11 | Passed with documented mobile deferral | Timing and top-of-page restraint passed. The separate 390×844 scroll probe recorded the bubble at 520 px after a 215 px eligibility band. [Timing](regress/f005/groupB/run-tc10.log), [Deferral](regress/f005/groupB/run-tc10-deferral.log), [Top restraint](regress/f005/groupB/run-tc11.log) |
| 12 | Blocked | Fixed-depth run could not open a bubble. Pulse observation confirms some animation on reveal and its duration in specific states. It does not cover all AC-12 timing and flashing assertions. [Run](regress/f005/groupB/run-tc12.log), [Observation](regress/f005/groupC/run-obs-reveal-pulse.log) |
| 13 | Passed in DOM and Chrome accessibility tree | Polite status, single insertion, no focus theft, visual and tab order sampled. Spoken screen-reader output remains untested. [Accessibility evidence](regress/f005/groupC/run-tc13.log) |
| 14 | Blocked | Relocated test could not load the FAQ data. Retake with adjusted path reached Chrome and timed out on CDP `Page.enable`. Mocked chat and keyboard verification remain open. [Original run](regress/f005/groupC/run-tc14.log), [Retake](regress/resume/f005/groupC/retake-tc14.log) |
| 15–17 | Blocked | Saved fixed-depth runs did not reach the bubble. Timing logs confirm eligibility at deeper scroll on narrow screens. Repeat with a visible qualifying bubble, then run dismiss/Escape, expiry/hover/focus, and geometry/contrast cases. [Group B logs](regress/f005/groupB/) |
| 18 | Passed in saved browser sessions | 30-day suppression and permanent engagement suppression, with a visible new-tab control proving that lack of a record allows a bubble. [Suppression](regress/f005/groupC/run-tc18.log), [Control](regress/f005/groupC/run-tc18-newtab-control.log) |
| 19 | Partially verified | Mouse and keyboard chat-first suppression passed at 390, and mouse passed at 1440. The saved 1440 keyboard result is missing. [Chat-first run](regress/f005/groupC/run-tc19.log) |
| 20 | Partially verified | Desktop overlap exclusions, tab switching and clearing on client navigation passed. Mobile cases a, b and d did not surface a bubble at the scripted depth. Verify the same transitions at a qualifying depth. [Overlay run](regress/f005/groupB/run-tc20.log) |
| 21 | Blocked | Relocated script's FAQ path was invalid. The retake produced no complete result. [Original run](regress/f005/groupB/run-tc21.log), [Retake](regress/resume/f005/groupB/retake-tc21.log) |
| 22 | Partially verified | The blocked-local and blocked-local-plus-session runs each showed at most one nudge per load and no uncaught page errors. The moved API harness imported from the wrong root, so successful chat completion under blocked storage remains open. [Blocked storage run](regress/f005/groupC/run-tc22.log) |
| 24 | Passed with mocked failures | The completed rerun exercised HTTP 500 and an aborted network request. The selected question stayed in the transcript, recovery linked to the contact page and WhatsApp, no success claim appeared, and navigation stayed usable. [Failure recovery run](regress/f005/groupC/run-tc24.log) |
| 25 | Passed for source and built copy | Content stays in data, and static verification covers the approved questions and claims. Completion of suggestion flow on selection belongs to AC-14. [Suite](npm-test.log) |
| 28 | Partially verified | At 360, 390, 768 and 1024, checks other than the bubble-visible condition passed where applicable. The fixed-depth test did not surface the bubble, and the harness exhausted its CDP port range before 1440. [DEF-08 rerun](regress/f005/groupC/run-tc28.log) |

The mobile failures in AC-12, AC-15–17 and AC-20 require a retest that asserts eligibility before waiting for the bubble. They establish that the previous launch positions did not work on this build. They do not establish broken interactions after reveal. QA lesson 006 documents the same precondition issue in FEAT-006.

## FEAT-006 lower homepage

| Carried-over AC | Outcome | Evidence |
| --- | --- | --- |
| 01–06, 11–16, 18–19 | Passed under FEAT-006 scope | Six-section structure, exact section content, claims, topics and labels at five widths. FEAT-006 AC-16 scopes the Tripura condition to its enclosing group, panel or sentence. FEAT-007 AC-17 tests each sentence. [Content assertions](regress/f006/run-s1-assert.log), [Links](regress/f006/run-s3-links.log) |
| 07–10 | Passed locally | Mouse and Enter navigate to anchored detail routes, preselect contact topics, and open a residential draft with company left empty. [Links](regress/f006/run-s3-links.log) |
| 17 | Passed for the promoted data sources | Current homepage suite verifies that the lower JSX uses data and checks the approved exports. [Suite](npm-test.log) |
| 20 | Passed using the corrected QA padding check | Five-width alignment, canvas and font checks passed. The older padding check treats the trailing visual whitespace inside the S-2 cards as section padding. Computed top and bottom padding are 52/72/88 px. Current cmap has no missing code point. [Layout](regress/f006/run-r2-tc20-24.log), [Character coverage](regress/f006/run-r2-tc32-cmap.log) |
| 21–23 | Passed for tested layouts and modes | Reading order, focus, target sizes, visible contrasts, main heading hierarchy, 16-action clearance and JS-off, reduced-motion and blocked-font content. [Accessibility](regress/f006/run-s4-a11y.log), [Targets](regress/f006/run-tc21-hitarea.log), [Motion and fallback](regress/f006/run-s5-motion.log) |
| 24 | Passed with previously accepted shell behavior | One 200 ms transform-only rise, no replay and low CLS in the corrected check. Hash and restored scroll can animate on arrival because the unchanged shell smooth-scrolls from the top. FEAT-006 Stage 6 records this Gate B interpretation. [Current check](regress/f006/run-r2-tc20-24.log), [Gate B interpretation](../../homepage-lower/task.md#stage-6-qa-verification-built) |
| 25, 26 | Passed for lower media | Original inline visuals retain their register, size and names. Zero lower image requests in both network settings and S-6 has no video or poster. The old test's all-origin checks include the shell's pre-existing Google Fonts requests. AC-26 applies to images. [Media and network](regress/f006/run-s6-misc.log), [Content assertions](regress/f006/run-s1-assert.log) |
| 29 | Partially verified | No hero action or card intersection in saved samples where a nudge did appear. Some narrow samples never surfaced it. Remaining FEAT-003 and FEAT-005 reruns above keep this aggregate criterion open. [Nudge samples](regress/f006/run-r2-tc22.log) |

The older preview-only noindex and consent metrics expectations are superseded for the promoted `/`. FEAT-006 Amendment V1 playback cases are inapplicable while the closing video is withdrawn. FEAT-007 TC-11 verifies video absence.

## Release recommendation

Hold TC-04 open for the 360 px card-text confirmation and the missing assistant reruns. The saved build evidence supports the lower homepage, hero navigation, background controls and mocked failure recovery. The local CDP FAQ retake timed out even after the module path was corrected. The separate Python Chrome launch did not expose its fresh debug endpoint. No product code changes were made in this review.
