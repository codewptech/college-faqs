# Visual and behavioral evidence

Refreshed on **19 November 2026** from `task/client-changes-first-refactor` with synthetic data at device scale factor 1 and normal zoom. Images show browser viewports, without compositing or PPT graphics. All initial viewports, layout-detail images, tool states and native-keyboard captures below are fresh from the 29-test rerun or supplemental local-build review. Footer/disclosure, approved hero-image/statistics and configured WhatsApp captures are fresh from that build review. Exceptions are the explicitly dated historical baseline, pointer-only selection and About-before evidence.

The application suite checks the corresponding layout measurements and behavior; see [current test results](application-tests.txt), [runner cleanup result](application-test-result.json), and [viewport measurements](viewport-measurements.json). It passed 29/29 tests, with zero failures/skips, using isolated local PostgreSQL and no production application/database access. The [required checks output](checks.txt) records successful schema validation, pinned Vue typechecking and production build, run after `test:all`. The [built review](built-review.json) confirms real loading/display of the owner-approved public hero asset at all four widths, unified About figures, exact Predictor copy, visible approved WhatsApp links, loaded header/footer logo dimensions, disclosure order, zero uncaught errors and zero hydration warnings during local review. No WhatsApp message was sent; this does not verify deployed application services.

## Approved updates

| Viewport | Loaded About hero                     | About figures                         | WhatsApp contact                          |
| -------- | ------------------------------------- | ------------------------------------- | ----------------------------------------- |
| 390×844  | [View](about-hero-image-390x844.png)  | [View](about-statistics-390x844.png)  | [Open mobile menu](whatsapp-390x844.png)  |
| 768×1024 | [View](about-hero-image-768x1024.png) | [View](about-statistics-768x1024.png) | [Open mobile menu](whatsapp-768x1024.png) |
| 1366×768 | [View](about-hero-image-1366x768.png) | [View](about-statistics-1366x768.png) | [Desktop](whatsapp-1366x768.png)          |
| 1440×900 | [View](about-hero-image-1440x900.png) | [View](about-statistics-1440x900.png) | [Desktop](whatsapp-1440x900.png)          |

- [WhatsApp fits at the 1024px desktop breakpoint](whatsapp-1024x768.png), also covered by trusted pointer/keyboard activation and focus assertions.
- Predictor initial-view screenshots below show the exact approved personal-review/message sentence; full native selection and persistence coverage remains.
- The image's actual 1448×1086 proportions remain 4:3 at every size. The public URL returned HTTP 200/image/png. Mobile hero-image captures scroll to the image because the stacked introductory text comes first.
- About statistics wrap vertically on narrow screens; browser assertions verify both labeled figures and all four `1,000+` occurrences, even when not simultaneously visible in a viewport.

## Initial viewports

| Viewport | Home                      | About Us                   | MBA                      | Predictor                      | Mentor                      |
| -------- | ------------------------- | -------------------------- | ------------------------ | ------------------------------ | --------------------------- |
| 390×844  | [View](home-390x844.png)  | [View](about-390x844.png)  | [View](mba-390x844.png)  | [View](predictor-390x844.png)  | [View](mentor-390x844.png)  |
| 768×1024 | [View](home-768x1024.png) | [View](about-768x1024.png) | [View](mba-768x1024.png) | [View](predictor-768x1024.png) | [View](mentor-768x1024.png) |
| 1366×768 | [View](home-1366x768.png) | [View](about-1366x768.png) | [View](mba-1366x768.png) | [View](predictor-1366x768.png) | [View](mentor-1366x768.png) |
| 1440×900 | [View](home-1440x900.png) | [View](about-1440x900.png) | [View](mba-1440x900.png) | [View](predictor-1440x900.png) | [View](mentor-1440x900.png) |

## Layout details

- [Home program cards and aligned CTAs, 1366×768](home-programs-1366x768.png)
- [Four complete principles together, 1366×768](about-principles-title-1366x768.png)
- [Four services in 2×2, 1366×768](about-support-title-1366x768.png)
- [Static MBA guidance, 390×844](mba-guidance-390x844.png)
- [Static MBA guidance, 768×1024](mba-guidance-768x1024.png)
- [Static MBA guidance, 1366×768](mba-guidance-1366x768.png)
- [Static MBA guidance, 1440×900](mba-guidance-1440x900.png)
- [MBA keyboard focus while the card is focused](mba-tool-keyboard-focus.png)
- [MBA pointer hover while the card is hovered](mba-tool-pointer-hover.png)
- [Predictor legal links before submit](college-predictor-disclosure.png)
- [Mentor disclosure below the callback button](talk-to-mentor-disclosure.png)
- [Desktop footer](footer-1366x768.png)
- [Mobile footer wrapping](footer-390x844.png)
- About tablet brand-word correction: [12 November before](about-768x1024-before-reconciliation.png) / [current after](about-768x1024.png). The hero remains stacked until the desktop breakpoint; the brand fits on one line. A text-range regression assertion checks this at all four widths.

## Native selection

- **12 November, retained historical pointer evidence:** [actual pointer selection in headed Chrome](predictor-pointer-selection.png), with [trusted input/change events](pointer-selection-events.json). A temporary X11 display and OS mouse clicks select XAT and Finance; selections survive an unrelated input. The OS-pointer check was not rerun on 19 November.
- **19 November, desktop:** [native keyboard selection, validation and persisted submission](predictor-native-selection-success.png), with [trusted selection events](native-selection-events.json).
- **19 November, mobile:** [native keyboard selection, validation and persisted submission at 390×844](predictor-native-selection-success-390.png), with [trusted selection events](native-selection-events-390.json).

Each current native-keyboard run completes a real HTTP 201 and independent database-confirmed synthetic enquiry, including Other values, a zero score, five-row limit, unrelated edits, validation and middle-row removal. See the [CF-20 cause and repair](../client-change-handoff.md#cf-20-reproduction-cause-fix-and-regression-coverage).

The select values were not assigned programmatically in these native selection checks. Existing text/number form fixtures use synthetic input data.

## Historical evidence

[Untouched HEAD test output](baseline-tests.txt) records 23 passing tests. Its existing development hydration warning also appears after these changes; it is documented separately from the corrected dropdown event-order defect. Historical [27-test implementation results](application-tests-2026-11-12.txt) and [check output](checks-2026-11-12.txt) are preserved for comparison, not claimed as current passes.

The [18 November tests](application-tests-2026-11-18.txt), [checks](checks-2026-11-18.txt) and [built review](built-review-2026-11-18.json) retain the 28-test reconciliation evidence from before the four pending details were approved. They do not describe the currently configured contact/image/copy.

For exact current commands, official CF-01–CF-23 / all-42-slide statuses, pending inputs and scope boundaries, see the [handoff](../client-change-handoff.md).
