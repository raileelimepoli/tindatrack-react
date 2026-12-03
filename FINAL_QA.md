# PR #4 - Final QA and polish

## Baseline evidence

Tested baseline: `891452b948ebd43baf548cd25a52ba191ef8111d` (PR #3 merge).

December 3, 2026: Windows CMD results supplied by the student reported 40/40 Node tests, zero lint warnings/errors and a successful Vite 8.4.1 build. Grok Bot independently reported a successful anonymous cloud clone, npm ci, 40/40 tests, lint/build and real headless Chromium testing in an isolated Linux workspace. Its supplied report, raw result matrix, scripts and screenshots were reviewed. The browser results are tester-reported evidence rather than a claim that every scenario was independently rerun here.

| Result | Count |
| --- | ---: |
| PASS | 148 |
| FAIL | 9 |
| BLOCKED | 0 |
| NOT RUN | 6 |
| Total | 163 |

The nine failing test IDs correspond to three low-severity UI issues. No Critical, High or Medium defects were reported. All 70 measured Simple View page/width/theme combinations (320, 375, 768, 1024 and 1440 CSS px; seven views; light/dark) showed no document-level horizontal overflow. Functional totals, duplicate transaction counts, storage recovery and the production preview smoke test passed in the reported scope.

## Focused corrections

| Finding | Correction |
| --- | --- |
| DEF-01: receipt dismissed on second pointer click after checkout (UX-01, UX-01-M, UX-01-R) | A new checkout receipt cannot be dismissed by clicking its backdrop. Done, Close dialog, Escape and Sales History remain available. Historical receipts and unrelated forms keep ordinary backdrop dismissal. A mobile second click can also land on a receipt action, so repeated pointer clicks (click detail greater than 1) are intercepted in capture phase for new receipts only. Ordinary single clicks and keyboard controls remain available. No timers or changes to checkout arithmetic. |
| DEF-02: focus falls to BODY after checkout receipt closes (KB-08 and three reruns) | Modal restores the original trigger when connected and enabled; when focus cannot return, the new receipt supplies the stable POS search as fallback. History receipts supply the workspace main as fallback. Navigation still focuses the new page. |
| DEF-03: POS catalog buttons have identical accessible names (KB-07, KB-07-R) | Include the product name after each visible action label, including the disabled Out of stock and All stock in cart states. Visible button wording remains unchanged. |

The duplicate barcode and duplicate customer display-name observations are not defects against the approved scope. SKU uniqueness and stable IDs remain unchanged; no new business validation rules are introduced.

## Verification limits and final acceptance

The baseline browser report did not run the dashboard-after-credit-payment scenario, formal contrast audit, full responsive matrix in Full View, assistive technology/screen reader testing, Firefox/WebKit testing or concurrent multi-tab testing. This is a single-tab demo, and no full accessibility-conformance or cross-browser claim is made.

The independent post-patch report below supplies the requested regression, Full View, contrast and dashboard-after-credit-payment coverage. Screen-reader, Firefox/WebKit and multi-tab verification remain outside the executed scope. Automated contrast scans also contain incomplete items that require manual review.

The three changed React files introduce no new dependencies or persisted schema changes. QA scripts, screenshots, and test-runner dependencies are kept outside the application repository.

## Patch preparation verification

A reconstructed checkout of the pinned source was tested in a separate Linux workspace with Node 24.22.3. Existing locked dependencies installed successfully. All 40 Node tests passed, Oxlint reported no diagnostics and Vite production build passed. The focused headless Chromium regression pass verified:

- Desktop (1440 px) and mobile (375 px) rapid double-click records exactly one sale, deducts stock once and leaves the receipt open, even when the second click overlaps a receipt control.
- A new receipt ignores backdrop clicks; Done, Escape and Close dialog restore usable focus. Keyboard Sales History navigation focuses the workspace main.
- Reopened historical receipts and ordinary Add Product dialogs still dismiss on the backdrop and restore focus to their trigger.
- All ten seeded catalog actions have distinct product-specific accessible names, including disabled Instant Noodles.

This focused pass is not the full post-patch independent QA. The student subsequently supplied Windows post-patch results: 40/40 Node tests, zero lint diagnostics, successful Vite build (461 ms) and no whitespace errors (only LF/CRLF conversion warnings). The student also reported completing the seven focused manual browser checks. The student's later Windows results after the payment-focus correction reported 40/40 tests, zero lint warnings/errors, successful build (467 ms) and no whitespace errors. Gemini approved the three corrected React files and documentation through static review.

## Independent review follow-up (payment focus)

Gemini's static review found one additional low-severity focus issue: after a full credit settlement, the Record payment trigger becomes disabled, so focus can fall to BODY. This was not one of Grok Bot's three baseline defects. The issue was reproduced in four fresh Chromium contexts (twice each at 1440 and 375 CSS px). The payment modal now receives the same stable workspace-main fallback ref used by historical receipts. No business rules or stored records were changed.

The follow-up passed 12 focused Chromium cases: full payment, partial payment and Escape cancellation twice at each width. Full payment leaves a zero balance, disables Record payment and focuses workspace-main. Partial payment leaves the correct remaining balance and restores focus to the payment button; cancellation restores that button as well. All 40 Node tests, lint and production build passed after the one-line change in the preparation environment. The Windows checks and Grok Bot retest were subsequently completed as recorded below.

## Independent post-patch regression (December 3, 2026)

Grok Bot tested exact commit `109d514e07188072561fd24f9bc4d0c3b2f24c08` in a fresh anonymous clone on Debian 13, Node 24.22.1, npm 11.21.1 and headless Chromium 141 (Playwright 1.56.1). Its supplied report, raw matrices and logs were reviewed. npm ci, all 40 Node tests, lint, production build and six production-preview smoke checks passed. The tester reported no browser console warnings/errors or uncaught page errors and a clean working tree.

| Suite | PASS | FAIL | BLOCKED | NOT RUN | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Original baseline (891452b) | 148 | 9 | 0 | 6 | 163 |
| Same IDs after patch (109d514) | 157 | 0 | 0 | 6 | 163 |
| Additional post-patch checks (109d514) | 124 | 8 | 0 | 0 | 132 |

All nine baseline failures passed after the patch; no prior passing IDs regressed. The additional suite includes 40/40 focused DEF-01 through DEF-04 checks, three successful dashboard-after-credit-payment checks, 70/70 Full View responsive checks and 18 automated axe scans (11 pass, seven fail). A separate fresh production-preview contrast reproduction also failed. These eight failed checks describe one pre-existing low-severity contrast issue, not eight distinct bugs. Three of the six historical NOT RUN IDs received separate new-test coverage; the historical denominator is retained for comparison. The remaining untested areas are screen readers, other browser engines and multi-tab behavior. Automated accessibility testing is not a claim of full WCAG conformance.

## Contrast follow-up (DEF-NEW-01)

The expanded automated axe audit detected dark-mode accent text on soft green backgrounds at 4.209:1, below the 4.5:1 criterion used for normal text. The shared colors were unchanged from the baseline. Affected components include active navigation, Owner and stock/credit status badges and landing pills. Seven dark pages failed the audit; the independent production-preview reproduction confirmed the same issue.

In a reconstructed build, the contrast issue was reproduced using computed browser colors on all seven views at desktop 1440 px and mobile 375 px. The only application-source change is the shared dark accent theme token in `src/index.css`: `#75b596` to `#85c4a5`, leaving the soft background `#30473c` and light theme unchanged. The measured ratio improved from 4.209:1 to 4.988:1. All 14 page/width combinations passed the focused computed-color check (46 visible matching elements). The 40 Node tests, lint and production build passed again; the receipt/keyboard/catalog regression checks passed again, as did all 12 repeated full-payment, partial-payment and Escape-cancellation focus checks at the two widths. No dependencies, layouts, persisted data or business rules changed.

These focused contrast results are preparation-environment evidence, not an independent full axe retest. The subsequent independent targeted retest and Windows recheck are recorded below. The historical counts for 109d514 remain unchanged.

## Final targeted retest and acceptance (December 3, 2026)

The student supplied Windows CMD evidence for the contrast correction: 40/40 Node tests, zero lint warnings/errors, successful Vite production build (502 ms) and no whitespace errors. The corrected CSS and JS asset names were `index-B_tD_fbh.css` and `index-4AS8YIBm.js`.

Grok Bot independently fetched and tested `eceae73f428391ccf81d53d921c21f36bd947ab4` on Debian 13, Node 24.22.1, npm 11.21.1 and Playwright 1.56.1 headless Chromium. The supplied target report, raw result logs, measurement evidence and diff were reviewed. Only `src/index.css` and `FINAL_QA.md` changed from 109d514. npm ci, 40/40 Node tests, lint and production build passed. The build generated the same CSS and JS asset names as Windows. No dependencies or tracked files were modified by the tester.

| Targeted check | Outcome |
| --- | --- |
| axe scans of seven pages and two modals in both themes | 18/18 with zero detected violations |
| Previously failing dark pages | 7/7 now pass |
| Dark accent on soft background, desktop/mobile | 4.988:1 (previously 4.209:1) |
| Dark primary button contrast | 6.08:1 (previously 5.13:1) |
| Warning and danger status badge contrast | 8.215:1 and 8.189:1, respectively |
| Light-theme measurements | Unchanged; nine axe scans with zero detected violations |
| Production-preview navigation and 375 px overflow | Passed |
| Browser console warnings/errors and uncaught page errors | None reported |

The raw retest logs retain automation-script errors: the initial warning/danger color parser treated OKLCH values as RGB; the corrected canvas-sRGB measurements passed. The first sale attempt used an incorrect selector for the GCash select control. Subsequent sale attempts assumed that the untouched demo seed was already stored in localStorage. Source inspection confirms that a fresh session loads seeds in memory and saves only on explicit user actions. The supplied receipt and final persisted state show the correct ₱18 GCash sale and three total records (two seed records and one new sale). In a separate reconstructed production-preview test at 1440 px and 375 px, the two initial sales were counted from the UI, the initial absence of a storage record was confirmed, one discounted GCash sale was recorded, the receipt dismissed and all three sales retained after reload; both checks passed with no console errors. No application defect was confirmed by these failed script assertions.

The independent targeted retest verdict is READY TO MERGE WITH DOCUMENTED LIMITATIONS. DEF-NEW-01 is closed in the tested application revision. The previously verified DEF-01 through DEF-04 remain closed. Historical comprehensive test counts are not replaced or combined with targeted checks. There are no unresolved confirmed defects in the executed scope.

Remaining limitations: Chromium only, no screen-reader or other-browser-engine verification, no concurrent multi-tab testing and 48 axe incomplete contrast-node observations across both themes that require manual evaluation (not detected violations). This is not a full WCAG conformance claim. The standard merge and fresh-clone verification are release steps; this documentation-only closure does not change application source or dependencies.
