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

## Verification limits and pending final acceptance

The baseline browser report did not run the dashboard-after-credit-payment scenario, formal contrast audit, full responsive matrix in Full View, assistive technology/screen reader testing, Firefox/WebKit testing or concurrent multi-tab testing. This is a single-tab demo, and no full accessibility-conformance or cross-browser claim is made.

The patch must receive focused independent runtime regression testing and static review before final acceptance. In particular, verify new-receipt dismissal/focus, historical receipt focus/backdrop behavior, regular modal backdrop/drag behavior, unique POS labels (including disabled states), all business tests and production preview. Run a Full View responsive spot check, contrast check and dashboard-after-credit-payment check during final QA where practical. Record actual post-patch results and the final tested commit separately from the baseline.

The three changed React files introduce no new dependencies or persisted schema changes. QA scripts, screenshots, and test-runner dependencies are kept outside the application repository.

## Patch preparation verification

A reconstructed checkout of the pinned source was tested in a separate Linux workspace with Node 24.22.3. Existing locked dependencies installed successfully. All 40 Node tests passed, Oxlint reported no diagnostics and Vite production build passed. The focused headless Chromium regression pass verified:

- Desktop (1440 px) and mobile (375 px) rapid double-click records exactly one sale, deducts stock once and leaves the receipt open, even when the second click overlaps a receipt control.
- A new receipt ignores backdrop clicks; Done, Escape and Close dialog restore usable focus. Keyboard Sales History navigation focuses the workspace main.
- Reopened historical receipts and ordinary Add Product dialogs still dismiss on the backdrop and restore focus to their trigger.
- All ten seeded catalog actions have distinct product-specific accessible names, including disabled Instant Noodles.

This focused pass is not the full post-patch independent QA. The student subsequently supplied Windows post-patch results: 40/40 Node tests, zero lint diagnostics, successful Vite build (461 ms) and no whitespace errors (only LF/CRLF conversion warnings). The student also reported completing the seven focused manual browser checks. Grok Bot's independent regression report remains pending.

## Independent review follow-up (payment focus)

Gemini's static review found one additional low-severity focus issue: after a full credit settlement, the Record payment trigger becomes disabled, so focus can fall to BODY. This was not one of Grok Bot's three baseline defects. The issue was reproduced in four fresh Chromium contexts (twice each at 1440 and 375 CSS px). The payment modal now receives the same stable workspace-main fallback ref used by historical receipts. No business rules or stored records were changed.

The follow-up passed 12 focused Chromium cases: full payment, partial payment and Escape cancellation twice at each width. Full payment leaves a zero balance, disables Record payment and focuses workspace-main. Partial payment leaves the correct remaining balance and restores focus to the payment button; cancellation restores that button as well. All 40 Node tests, lint and production build passed after the one-line change in the preparation environment. Repeat the Windows checks and include these payment cases in Grok Bot's independent retest.
