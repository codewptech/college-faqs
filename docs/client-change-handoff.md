# First refactor and client changes

Branch: `task/client-changes-first-refactor`, based on `5232079`.

## Sources and acceptance limits

All five PowerPoint decks in `/home/inusky/Downloads` were extracted and rendered to PDF. All 42 slides were visually inspected, including screenshots, arrows and annotations. The user subsequently approved the local `correct_logo.png`; its original bytes are included at `public/brand/college-faqs-mark.png`. The presentation overlay was not used as artwork.

On 18 November 2026, located and read `/home/inusky/Downloads/College-FAQs-Client-Change-Specification.md` in full (prepared 12 November; SHA-256 `2f828eb6f50cc4fd30c1c600eeca851d86ea65927559c71697767065ad4efd62`). The earlier missing-specification limitation is resolved. Reconciled its official CF-01–CF-23 register and all 42 slide references against the current working-tree diff, presentation screenshots/annotations and actual layout evidence. Snapshot line numbers were checked against current files; the register below uses current ownership/anchors. No applicable `AGENTS.md` was found. Existing task-branch changes were preserved.

On 19 November the owner supplied/approved the remaining About image, WhatsApp contact, unified About figures and Predictor follow-up sentence. These later approvals supersede the earlier missing-input notes and conflicting figure requests. No independent repository audit is included.

## Implementation

### Shared components

- `AppBrand.vue` replaces duplicated header/footer branding. The approved 108×126 symbol retains its proportions beside the existing name and tagline. A wordmark presentation suppresses separate lettering; image failures retain a usable text presentation.
- Shared navigation says **About Us**, preserving `/about`. The header is sticky; desktop navigation moves left with wider item spacing. Article navigation, heading anchors and focus scroll margins account for the header.
- `WhatsAppLink.vue` displays the approved **+91 99341 14786** with the requested icon in desktop and mobile navigation, linking to `https://wa.me/919934114786`. Its compact two-line label preserves navigation spacing. Pointer/keyboard activation is checked without opening an external conversation; mobile activation closes the menu.
- Footer uses the shared logo, current-year copyright for Octans Edu Services Pvt Ltd, and right-grouped copyright/legal links on desktop. Developer credit remains.
- `MbaSubpageHero.vue` has an explicit compact variant used only by Predictor and Mentor, paired with compact form-section spacing. Other section spacing remains unchanged.
- `FormDisclosure.vue` exposes independent intro/legal visibility and an intro slot. Its defaults preserve other enquiry forms.

### Home

The eyebrow above the hero was removed. The heading, three semantic bullets, three program descriptions, support heading, aim wording and applications description match the requests. Both side paragraphs were removed. Program images use 16:9 frames with reduced card padding, equal heights and aligned CTAs. Existing illustrations and destinations remain.

### About Us

Content changes live in `app/data/content/about.ts`, with lowercase `collegefaqs.com`, exact requested introductory paragraphs and updated statistics. Sidebar labels still derive from headings. Principles and education-journey services use scoped 2×2 grids at suitable widths and one column on narrow screens. Their complete descriptions fit together at the requested desktop sizes. Statistics and unrelated editorial grids retain their existing layout.

The earlier 768px screenshot exposed `collegefaqs.com` breaking before its final letter in the narrow hero text column. The 18 November correction keeps this hero stacked until the existing desktop breakpoint; desktop proportions remain. A browser text-range assertion now verifies the brand word stays on one line at all four review sizes. The prior tablet screenshot is retained as before-evidence.

The approved `https://assets.collegefaqs.com/about-us/hero-image.png` replaces the placeholder with its actual 1448×1086 proportions, responsive width and automatic height. The image is decorative alongside the complete text. The introduction, institution body claim and both corresponding statistics now consistently say `1,000+`, superseding the earlier conflicting figure requests. Other counts and editorial timestamps are unchanged.

### MBA

The hero copy and Mentor CTA match the requests; the supporting note and duplicate quick-action section were removed. A single six-tool dataset retains all destinations. Discount Coupons is renamed, icons are larger and consistent, and every card has the same dark hover/focus treatment with readable text and arrows.

`MbaApplicationGuidance.vue` adds six static illustrated items, in the requested order, with one CTA to `/programs/mba/start-your-application`. Interpretation: the section sits after the tools and before the existing decision panel. Slides 5–6 establish its content without a stronger alternative placement. These are noninteractive items with local vector illustrations, following the site design rather than PPT annotation styling. Decision heading and final point match the requested copy.

### Predictor

The introductory description remains as requested. The form explanation retains the required-fields note and now says exactly **“Our team will review your details and message you personally.”**, replacing the earlier report-generation promise. This is copy only: legal links remain immediately before submit actions, and submission still saves an enquiry without any new report/delivery automation. Compact spacing exposes labeled controls in the initial 1366×768 viewport.

The dropdown defect was reproduced with real native events. Before the fix, a trusted `input` event contained `cat` (or `marketing`), but the following trusted `change` event contained an empty value. The form's input-validation handler assigned reactive errors before Vue's select `v-model` processed `change`, rerendering the select with its previous value. The Predictor row handler had the same behavior.

The focused fix defers select error clearing to `change` in `useFormPreview.ts` and the Predictor row handler. Text/number inputs continue clearing on input. No validation rules, API values, persistence mappings, schema or submission behavior were changed.

Native keyboard regression coverage checks both selects at 1366px and 390px, validation, unrelated fields, adding/removing stable exam rows, the five-exam limit, Other fields and persisted synthetic details. Pointer-only selection was separately verified on 12 November with actual X11 mouse clicks on the browser-owned menu options: XAT and Finance persisted through an unrelated input. That dated pointer evidence is retained; current regression runs use real native keyboard events in both widths. Headless CDP option clicks were not treated as evidence of pointer selection. See `client-change-evidence/pointer-selection-events.json` and `predictor-pointer-selection.png`.

### Mentor

Compact layout exposes labeled controls initially at 1366×768. **Request a callback** is retained with the requested sentence. Existing explanatory/disclosure content is below the Request callback button, with one required-fields note above controls. The MBA label reads **MBA / PGDM**, preserving value `mba`.

## Slide checklist

Every slide is mapped once to the official specification. Statuses incorporate the owner's 19 November approvals where those supersede earlier copy or missing inputs. Completed describes implementation, not a production deployment or independent audit. MBA slides 5–6 share one explicitly interpreted section requirement.

| Deck      | Slide | Official issue | Request                                                 | Status / evidence                                                                                         |
| --------- | ----: | -------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Home      |     1 | CF-01          | Correct header logo                                     | completed; approved local symbol                                                                          |
| Home      |     2 | CF-01          | Logo replacement reference                              | completed; approved local symbol; overlay excluded                                                        |
| Home      |     3 | CF-02          | WhatsApp, navigation position/spacing, sticky header    | completed; approved number visible in both menus and exact WhatsApp destination configured                |
| Home      |     4 | CF-04          | Remove hero eyebrow                                     | completed                                                                                                 |
| Home      |     5 | CF-04          | Hero heading                                            | completed                                                                                                 |
| Home      |     6 | CF-04          | Hero bullets                                            | completed                                                                                                 |
| Home      |     7 | CF-05          | Remove programs side paragraph                          | completed                                                                                                 |
| Home      |     8 | CF-05          | MBA description                                         | completed                                                                                                 |
| Home      |     9 | CF-05          | Engineering description                                 | completed                                                                                                 |
| Home      |    10 | CF-05          | Study Abroad description                                | completed                                                                                                 |
| Home      |    11 | CF-05          | Review program-card proportions with sticky header      | completed                                                                                                 |
| Home      |    12 | CF-06          | Support heading                                         | completed                                                                                                 |
| Home      |    13 | CF-06          | “Our aim is to”                                         | completed                                                                                                 |
| Home      |    14 | CF-06          | Applications description including discount coupons     | completed                                                                                                 |
| Home      |    15 | CF-06          | Remove resources side paragraph                         | completed                                                                                                 |
| Home      |    16 | CF-01          | Shared footer logo                                      | completed                                                                                                 |
| Home      |    17 | CF-03          | Copyright owner and right-grouped legal links           | completed                                                                                                 |
| About     |     1 | CF-07          | Shared About Us navigation label                        | completed                                                                                                 |
| About     |     2 | CF-08          | Replace hero illustration                               | completed; approved image integrated with natural proportions; desktop/mobile loading verified            |
| About     |     3 | CF-09          | Lowercase brand in introduction                         | completed                                                                                                 |
| About     |     4 | CF-10          | Exact introductory paragraphs                           | completed; latest approval standardizes students/institutions to `1,000+`                                 |
| About     |     5 | CF-09          | Lowercase heading and corresponding sidebar label       | completed                                                                                                 |
| About     |     6 | CF-11          | Four principles together                                | completed; scoped 2×2 layout                                                                              |
| About     |     7 | CF-11          | Four education-journey services in 2×2                  | completed                                                                                                 |
| About     |     8 | CF-10          | Institutions 500+; students 1,500+                      | completed; earlier figures superseded by approved `1,000+` for both                                       |
| MBA       |     1 | CF-12          | Hero heading                                            | completed                                                                                                 |
| MBA       |     2 | CF-12          | Hero description and remove note                        | completed                                                                                                 |
| MBA       |     3 | CF-13          | Remove duplicate quick actions                          | completed                                                                                                 |
| MBA       |     4 | CF-14          | Discount Coupons, icons, consistent dark hover/focus    | completed                                                                                                 |
| MBA       |     5 | CF-15          | Introduce proposed next section                         | completed; static SVG items/existing-route CTA; placement and artwork interpretation recorded             |
| MBA       |     6 | CF-15          | Six static illustrated items and single application CTA | completed; static SVG items/existing-route CTA; placement and artwork interpretation recorded             |
| MBA       |     7 | CF-16          | Decision heading                                        | completed                                                                                                 |
| MBA       |     8 | CF-16          | Final decision point                                    | completed                                                                                                 |
| Predictor |     1 | CF-18          | Introductory description                                | completed; description retained; personal follow-up wording approved                                      |
| Predictor |     2 | CF-17          | Compact hero/form transition                            | completed                                                                                                 |
| Predictor |     3 | CF-18          | Top form explanation                                    | completed; approved personal-review/message sentence replaces earlier promise; enquiry behavior unchanged |
| Predictor |     4 | CF-19          | Legal links before submit                               | completed                                                                                                 |
| Predictor |     5 | CF-20          | Native exam/specialization dropdowns                    | completed; reproduced and fixed; native behavior verified                                                 |
| Mentor    |     1 | CF-21          | Capitalize Mentor in MBA CTA                            | completed                                                                                                 |
| Mentor    |     2 | CF-17          | Compact form layout and initially visible controls      | completed                                                                                                 |
| Mentor    |     3 | CF-22          | Requested intro and explanatory content below button    | completed                                                                                                 |
| Mentor    |     4 | CF-23          | MBA / PGDM display label                                | completed; internal `mba` preserved                                                                       |

## CF-01–CF-23 reconciliation (updated 19 November 2026)

**23 completed; 0 pending external input; 0 unresolved implementation issues identified in this scoped review.** The four previously pending issues are resolved by the owner's 19 November approvals. “Completed” does not certify deployed services, production changes or independent verification of owner-supplied business claims.

| Issue | Specification requirement and slides                   | Status    | Current implementation / evidence / remaining action                                                                                                                                                                                                                                                                                                                                                                                     |
| ----- | ------------------------------------------------------ | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CF-01 | Shared logo; Home 1, 2, 16                             | completed | `app/components/layout/AppBrand.vue` and `app/data/brandAssets.ts:2` use the approved local 108×126 symbol in header/footer with natural proportions, accessible home links and fallback text. Owner approval of `correct_logo.png` supersedes the specification's earlier pending-R2 assumption. Matching source/integrated SHA-256 is recorded below.                                                                                  |
| CF-02 | Sticky/spaced navigation and WhatsApp; Home 3          | completed | Sticky header and centered/wider desktop navigation retained, with coordinated heading/focus margins and article-rail offsets. `app/data/brandAssets.ts:9` configures approved `919934114786` and visible `+91 99341 14786`. `WhatsAppLink.vue` renders icon/number in both menus. Native pointer/keyboard activation, focus, mobile close and no overflow checked, including the 1024px desktop breakpoint.                             |
| CF-03 | Footer owner/alignment; Home 17                        | completed | `app/components/layout/AppFooter.vue:83` preserves © and current year with Octans wording; `app/assets/scss/components/_footer.scss:151` groups copyright/legal links right on desktop and wraps on mobile. Developer credit retained; footer screenshots confirm.                                                                                                                                                                       |
| CF-04 | Home hero; Home 4–6                                    | completed | `app/pages/index.vue:109` has exact heading and three semantic list items; only the requested hero eyebrow was removed. Existing CTAs/illustration retained. Four viewport captures inspected.                                                                                                                                                                                                                                           |
| CF-05 | Home program descriptions/proportions; Home 7–11       | completed | `app/pages/index.vue:23` contains all three exact descriptions and no side introduction; `app/components/home/ProgramCard.vue:56` uses 16:9 media, readable padding, equal-height cards and aligned CTAs. Desktop captures verify alignment.                                                                                                                                                                                             |
| CF-06 | Home support/resources; Home 12–15                     | completed | `app/pages/index.vue:91` and `app/pages/index.vue:177` apply coupon wording, exact support heading and “Our aim”; resources side paragraph removed. Remaining copy/destinations retained.                                                                                                                                                                                                                                                |
| CF-07 | About Us menu label; About 1                           | completed | `app/data/navigation.ts:13` drives desktop/mobile/footer label “About Us”, retaining `/about`.                                                                                                                                                                                                                                                                                                                                           |
| CF-08 | About hero picture; About 2                            | completed | `app/pages/about.vue:149` uses approved `https://assets.collegefaqs.com/about-us/hero-image.png` with actual 1448×1086 dimensions, empty decorative alt and responsive natural proportions. Live asset HTTP 200/image/png and real browser decoding/display checked on mobile/tablet/desktop.                                                                                                                                            |
| CF-09 | Lowercase About brand/headings/sidebar; About 3, 5     | completed | `app/data/content/about.ts:51`, `app/data/content/about.ts:56`, `app/data/content/about.ts:58`, `app/data/content/about.ts:93` and `app/data/content/about.ts:168` use `collegefaqs.com`. Sidebar labels derive from the same data. Reconciliation corrected the tablet hero's split brand word by deferring two columns to the desktop breakpoint.                                                                                      |
| CF-10 | About introduction/counts; About 4, 8                  | completed | Owner resolved both wording decisions on 19 November: `1,000+` students and institutions throughout About. `app/data/content/about.ts:59`, `app/data/content/about.ts:115`, `app/data/content/about.ts:175` and `app/data/content/about.ts:187` consistently use that figure. Earlier differing requests are superseded; unrelated counts/timestamps remain. Browser regression checks all four occurrences and both labeled statistics. |
| CF-11 | Two About four-card grids; About 6, 7                  | completed | `app/pages/about.vue:250`, `app/pages/about.vue:311` and scoped `about-four-grid` at `app/pages/about.vue:545` provide one column on narrow screens and 2×2 at suitable widths. All four complete descriptions fit at both tested desktop sizes. Statistics/generic editorial grids unchanged.                                                                                                                                           |
| CF-12 | MBA hero; MBA 1, 2                                     | completed | `app/pages/programs/mba/index.vue:80` has exact heading/lead; complete “Explore first…” note and unused note styling removed.                                                                                                                                                                                                                                                                                                            |
| CF-13 | One MBA tool section/dataset; MBA 3                    | completed | `app/pages/programs/mba/index.vue:12` defines sole `admissionTools` array. Duplicate quick-action markup, data dependency and breakpoint styles removed; six destinations retained.                                                                                                                                                                                                                                                      |
| CF-14 | MBA labels/icons/states; MBA 4                         | completed | “Discount Coupons”, larger consistent vector icons including Updates/GDPI, uniform resting cards and readable dark hover/focus in `app/components/mba/MbaToolCard.vue` and `app/components/mba/MbaIcon.vue`. Six-card pointer/focus checks and screenshots verify behavior.                                                                                                                                                              |
| CF-15 | Static six-item guidance; MBA 5, 6                     | completed | `app/components/mba/MbaApplicationGuidance.vue` supplies exact heading/support/items/order and one CTA. At `app/pages/programs/mba/index.vue:139`, after tools/before decision panel, linking to existing `/programs/mba/start-your-application`. Placement and site SVG artwork are explicit implementation interpretations; final individual image assets were not supplied. No wizard/new route introduced.                           |
| CF-16 | MBA decision copy; MBA 7, 8                            | completed | Exact ranking/recommendation heading and placement-quality point in `app/pages/programs/mba/index.vue:145` and `app/pages/programs/mba/index.vue:60`.                                                                                                                                                                                                                                                                                    |
| CF-17 | Compact Predictor/Mentor; Predictor 2, Mentor 2        | completed | Opt-in `MbaSubpageHero.vue` compact prop, `_mba-subpages.scss` modifiers and both page templates reduce adjacent padding. Actual labeled inputs fit initially below header at 1366×768. Other hero callers do not opt in; global section spacing preserved.                                                                                                                                                                              |
| CF-18 | Predictor intro/submission explanation; Predictor 1, 3 | completed | Hero description retained. At `app/pages/programs/mba/college-predictor.vue:139`, the required-fields note is followed by exact approved sentence “Our team will review your details and message you personally.” Copy only; success still confirms saved enquiry, five-exam/score rules and non-calculation notice remain. No report engine, messaging integration or backend change.                                                   |
| CF-19 | Predictor legal links before actions; Predictor 4      | completed | `app/pages/programs/mba/college-predictor.vue:577` places existing legal links immediately before actions. `FormDisclosure.vue` defaults preserve other forms; screenshots verify order.                                                                                                                                                                                                                                                 |
| CF-20 | Native dropdown reset; Predictor 5                     | completed | Confirmed event-order defect repaired in `app/composables/useFormPreview.ts:34` and `app/pages/programs/mba/college-predictor.vue:75`. Dedicated section below records cause, trusted evidence and keyboard/pointer coverage. Native regression now runs at 1366px and 390px, including validation, row changes and persisted synthetic values.                                                                                          |
| CF-21 | Mentor CTA capitalization; Mentor 1                    | completed | Identified MBA hero CTA in `app/pages/programs/mba/index.vue:89` reads “Talk to a Mentor”. No paragraph text-transform used.                                                                                                                                                                                                                                                                                                             |
| CF-22 | Mentor intro/disclosure; Mentor 3                      | completed | `app/pages/programs/mba/talk-to-mentor.vue:40` retains heading, applies exact sentence, and moves explanatory/disclosure block below button at `app/pages/programs/mba/talk-to-mentor.vue:212`. Required-fields note, labels and errors retained.                                                                                                                                                                                        |
| CF-23 | Mentor label/internal value; Mentor 4                  | completed | `app/pages/programs/mba/talk-to-mentor.vue:170` displays “MBA / PGDM” with `value="mba"`. Synthetic per-form submission/persistence coverage checks the same accepted value.                                                                                                                                                                                                                                                             |

## CF-20 reproduction, cause, fix and regression coverage

The 12 November investigation reproduced a real native selection reset in the current-checkout Predictor; it was not attributed to production assets or guessed cache/hydration behavior. With the fieldset mounted/enabled, selecting via trusted keyboard input produced:

| Control                  | Native `input` value | Following native `change` value before fix |
| ------------------------ | -------------------- | ------------------------------------------ |
| Entrance exam            | `cat`                | empty string                               |
| Preferred specialization | `marketing`          | empty string                               |

The select first updates its DOM value and emits `input`. Both the delegated form handler and the Predictor exam-row handler cleared validation by assigning a new reactive error object. Vue could flush that rerender before the native `change` event, while the select's `v-model` still held the previous value. The select was patched back to the previous value; `change` then committed that reset value. The existing synthetic `.value` + synchronous `input`/`change` tests masked this event/microtask ordering, explaining why the older 23-test baseline passed.

The focused repair in `app/composables/useFormPreview.ts:34` and `app/pages/programs/mba/college-predictor.vue:76` ignores select `input` for error-clearing purposes and lets select `change` update the model before clearing errors. Text and numeric controls retain their existing input-time error clearing. Fieldset availability gating and all validation/submission contracts remain.

Current executable regression coverage is `tests/client-changes.test.mjs:40` with `selectWithKeyboard` in `tests/helpers/interaction.mjs`. It runs at 1366×768 and 390×844 and uses CDP native key input (Home, arrows and Tab), asserting all recorded select events are trusted. It never assigns select values programmatically. Both runs verify:

- Exam and specialization values survive invalid submission, unrelated contact edits and subsequent rerenders.
- Missing score-or-percentile focuses an accessible error; a score of zero is accepted. The existing browser test also checks percentile 101 rejection and zero acceptance.
- One through five exam rows work; the add button remains disabled at five; removing a middle stable row preserves/reindexes the remaining values.
- Other exam and specialization fields are required when selected and their supplied details reach persistence.
- A real HTTP 201 precedes confirmation, and a separate Prisma read verifies saved synthetic exam values, Other text and specialization. Failed application-script requests and uncaught exceptions are checked.

Refreshed desktop/mobile success screenshots and event traces are linked in the evidence index. Historical pointer evidence records trusted `input` and `change` values both staying `xat` / `finance` after real mouse selection. Neither local results nor the specification establish the deployed revision, assets, report-fulfillment process or live database state.

## Verification

Node 24.22.1 is installed outside the default PATH. PostgreSQL 18 binaries were downloaded/extracted into `/tmp`, without changing dependencies or installing a system service. The established runner creates its own cluster and random database, uses only synthetic data, and shuts down/deletes that owned cluster. Loopback execution needs sandbox escalation in this environment.

Commands:

```sh
export PATH=/home/inusky/.nvm/versions/node/v24.22.1/bin:$PATH
PG_BIN=/tmp/college-approved-updates/postgres/usr/lib/postgresql/18/bin npm run test:all
npm run check:all
git diff --check
```

Historical baseline (12 November): untouched `5232079` was archived into `/tmp/college-original-baseline`; `npm run test:all` passed 23/23 tests. The initial `npm run check:all` passed schema validation, pinned Vue typechecking and production build. Early test attempts were blocked by missing PATH/PostgreSQL and sandbox loopback restrictions; these prerequisites were resolved. An intermediate run overlapped source edits and is not acceptance evidence. These historical results are not substituted for the current rerun.

Latest required checks ran in order on 19 November, after the four approved updates and their browser regression coverage. The earlier 18 November 28/28 result is retained in [historical tests](client-change-evidence/application-tests-2026-11-18.txt) and [historical checks](client-change-evidence/checks-2026-11-18.txt), not substituted for this rerun:

| Command                                                                                    | Actual result                                                                                                      |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `PG_BIN=/tmp/college-approved-updates/postgres/usr/lib/postgresql/18/bin npm run test:all` | Exit 0; 29/29 tests passed; 0 failed, 0 skipped; 67.730 seconds                                                    |
| `npm run check:all`                                                                        | Exit 0; Prisma schema validation, pinned Vue typechecking and production build passed; build reported 18.1 seconds |
| `git diff --check`                                                                         | Exit 0; no whitespace errors                                                                                       |

The 29-test count includes eight per-form persistence subtests. Browser checks exercise all eight enquiry forms, real saved submissions, invalid/pending/failed flows, zero/101-percentile boundaries, Other values, native dropdown selection at desktop and mobile widths, five-exam limit, row removal, mobile menus, desktop dropdowns, Escape/focus restoration, article anchors, hover/focus colors, static guidance items and overflow. The new approved-input regression checks all four About `1,000+` occurrences, both labeled statistics, hero source/proportions, exact form copy and trusted pointer/keyboard activation of the approved WhatsApp link at 390, 768, 1024, 1366 and 1440px. It prevents external navigation without sending a message. Both form pages expose actual labeled inputs initially at 1366×768: Predictor starts at y=551.531 and Mentor at y=590.219, below the header.

Visual layout checks passed for all five affected pages at 390×844, 768×1024, 1366×768 and 1440×900, with fresh 19 November screenshots. Desktop About groups fit all four complete descriptions together. Program CTAs align. The About tablet heading fits without splitting the brand: [before](client-change-evidence/about-768x1024-before-reconciliation.png), [after](client-change-evidence/about-768x1024.png). Tool hover/focus captures occur while the tested state is active. Additional hero-image, About-statistics and WhatsApp captures document the approved updates. The public image returned HTTP 200, `image/png`, 1,606,299 bytes, with decoded dimensions 1448×1086; SHA-256 `3f68404b3bb775c78168ed6a8dbc4e8eca6862bd3237340974f90ad6e520cfa0`. Live browser checks verify that asset loads without cropping/distortion at all four review sizes. See the [evidence index](client-change-evidence/README.md), [test output](client-change-evidence/application-tests.txt), [check output](client-change-evidence/checks.txt), and [measurements](client-change-evidence/viewport-measurements.json).

Test-support refactoring tracks script requests by their document loader so previous-page prefetches do not falsely block a new navigation. Pointer helpers wait for stable positions and verify enabled targets are uncovered, preserving intentional pointer-inactive disabled buttons in the no-JavaScript tests. These checks retain the established `test:all` / `check:all` structure.

### Affected files

| Area                                        | Files                                                                                                                                                                                                                                                                      |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Branding/navigation/footer                  | `app/data/brandAssets.ts`, `app/data/navigation.ts`, `app/components/layout/{AppBrand,AppHeader,AppFooter}.vue`, `app/components/navigation/{MobileNavigation,WhatsAppLink}.vue`, `app/assets/scss/components/_{header,footer}.scss`, `public/brand/college-faqs-mark.png` |
| Form layout/disclosure and native selection | `app/components/mba/MbaSubpageHero.vue`, `app/components/ui/FormDisclosure.vue`, `app/assets/scss/components/_mba-subpages.scss`, `app/composables/useFormPreview.ts`, `app/pages/programs/mba/{college-predictor,talk-to-mentor}.vue`                                     |
| Sticky article offsets                      | `app/assets/scss/base/_base.scss`, `app/components/content/ContentOnThisPage.vue`                                                                                                                                                                                          |
| Home/About/MBA content and presentation     | `app/pages/index.vue`, `app/components/home/ProgramCard.vue`, `app/pages/about.vue`, `app/data/content/about.ts`, `app/pages/programs/mba/index.vue`, `app/components/mba/{MbaApplicationGuidance,MbaIcon,MbaToolCard}.vue`                                                |
| Verification and handoff                    | `tests/browser.test.mjs`, `tests/client-changes.test.mjs`, `tests/helpers/{cdp,interaction}.mjs`, `README.md` branding description, this handoff and `docs/client-change-evidence/`                                                                                        |

The development-suite hydration warning from `FormAvailability` also occurs in the untouched 12 November baseline. The application recovers, enables controls and completes real submissions. This warning is distinct from the reproduced select-value reset; no unrelated hydration rewrite was included. Supplemental review of the 19 November local production build observed zero hydration warnings and zero uncaught errors while checking the live approved hero at all four widths, About statistics, exact Predictor copy, both disclosure placements, footer wrapping, loaded header/footer logo dimensions and visible configured WhatsApp links. See [built review results](client-change-evidence/built-review.json). This was local application review plus read-only retrieval of the approved public asset, not production application/database access.

## Approved inputs resolved (19 November)

| Input / decision                      | Owner-approved detail                                               | Current treatment                                                                                                                       |
| ------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| About hero picture (CF-08)            | `https://assets.collegefaqs.com/about-us/hero-image.png`            | Integrated and verified; responsive 4:3 image, no crop/distortion.                                                                      |
| WhatsApp business destination (CF-02) | Display `+91 99341 14786`; destination `https://wa.me/919934114786` | Visible in both shared menus, with icon and accessible keyboard behavior. No message sent or external conversation opened during tests. |
| Students/institutions wording (CF-10) | `1,000+` for both, everywhere on About                              | Introduction, institution body text and both statistics agree. The `500+`, `1,500+` and `1000 +` variants are removed from the page.    |
| Predictor delivery wording (CF-18)    | “Our team will review your details and message you personally.”     | Exact sentence on the form after the required-fields note. Copy change only; persistence/API/enquiry behavior unchanged.                |

No external inputs remain for these four approved updates. This does not claim deployment, actual WhatsApp account ownership beyond the owner's supplied destination, or implementation of message/report fulfillment.

### Final logo: supplied and integrated (CF-01 completed)

The owner explicitly approved using local `~/Downloads/correct_logo.png` during the first implementation. It is the 108×126 symbol, not the complete horizontal wordmark overlaid in the PPTs. Visual inspection and SHA-256 comparison on 18 November confirm that `public/brand/college-faqs-mark.png` is byte-identical:

`7eb06c85445b74b76aaa12c1df0878bcc0b1d6ff96570cf42ad58de41d26a526`

`app/data/brandAssets.ts` points to that local asset; both header and footer render it through `AppBrand.vue`. The symbol keeps its proportions with separate brand lettering/tagline, which this asset does not contain. A future full wordmark can use the existing wordmark mode. The earlier planned R2 URL is not an outstanding input for this owner-approved local asset; R2/production availability was not inspected.

### Recorded interpretations, not additional routes or business rules

- CF-15 uses a same-page static section after the six tools and before the decision panel, linking only to existing `/programs/mba/start-your-application`. Slide 5 is a transition to slide 6. Six site-SVG illustrations with separate accessible text implement the fixed visual items; any later client-supplied individual imagery is an asset substitution, not a wizard requirement.
- Footer copyright/legal links form a right-aligned desktop group with wrapping on smaller screens. Developer credit is retained.
- Mentor retains “Request a callback”, with the supplied sentence below it and old explanatory/disclosure content below the button.

The specification is fully mapped, with the later approvals incorporated. No pending external input or unresolved implementation defect remains within this authorized scope. Independent audit and production acceptance are separate tasks.

## Scope preservation

No production application or live Neon access, real student data, deployment, push or merge. The explicitly approved public image was fetched read-only for validation. No changes to dependency manifests, lockfile, typechecking tools, CI/CD, schema, supplied migrations, submission endpoints, field names, accepted API values, persistence mappings, legal-page content or editorial timestamps. The complete repository audit remains deferred.
