# PR #3 - Store Transactions

This checkpoint connects the approved business helpers to the React workspace. It is a single-tab, browser-local academic demo, not an actual payment system. No dependencies or PR #1 helpers were changed. Customer editing is name-only to avoid collecting personal contact details.

## Implementation

- `SalesPos.jsx`: searchable category-filtered catalog, unavailable stock remains visible, quantity controls and direct input, discount validation, simulated Cash/GCash/Credit sale. The cart lives in App so navigation does not discard it. Valid quantities are whole numbers; invalid input drafts are kept separately and block checkout. Checkout clears the cart and opens a receipt; a ref prevents immediate repeat submission. Stock changes only through sale/restock/reset. Stock-in increases availability, and a previously excessive quantity draft is reconciled if it becomes valid.
- `TransactionForms.jsx`: stock-in form, customer name form and partial/full credit payment form. The existing native dialog is reused. Stock-in records quantity, buying cost and optional source. All transaction mutations use `commitStore()` with error handling.
- `CustomerCredit.jsx`: active/overdue/paid statuses, current cycle entries and archived completed cycles. New credit purchases on a settled customer start a new cycle with a due date calculated by the foundation.
- `Receipt.jsx`: stored line-item snapshot, method, customer, subtotal, discount and total. Receipts do not imply real payment. Storage write failures are shown in the receipt as well as the workspace.
- `SalesHistory.jsx`: newest-first sales and stock-in records, search and filters. Historical records retain names and prices from the original transaction.
- `Landing.jsx`: updated feature descriptions. Reset clears the transient cart and business records but retains preferences.
- `tests/transactions.test.js`: three chained business-helper tests; these are not browser/UI tests.

## Local QA checklist

Start from Reset Demo Data if you have no records you need to keep. The seeded demo has 10 products, Coffee qty 5 at PHP 8, Instant Noodles qty 0 at PHP 15, Ana balance PHP 450, Mang Jun balance PHP 180 and Lea balance PHP 0.

1. POS: search Coffee, add 2, discount 1.50. Expected total PHP 14.50. Invalid quantity (blank, fractional, negative, above stock) and discounts (negative, excessive, >2 decimals) must disable checkout. Record Cash, verify receipt, Coffee qty 3 and sales count +1. Test quick repeated clicks/Enter; only one sale must be recorded. Verify GCash uses the simulated method without increasing customer credit.
2. Stock-in: from Inventory, select Instant Noodles and receive 5 at PHP 12. Verify qty 5, cost PHP 12 and history total PHP 60. Buy 1 and check remaining qty 4. Test invalid quantity/cost and cancel. Verify the zero-stock item remains visible and can be restocked.
3. Credit: buy 2 Banana Chips (PHP 50) for Lea, verify active balance PHP 50 and a due date 14 days from the sale. Record PHP 20, verify PHP 30 remaining. Record full PHP 30, verify Paid status and a completed cycle of PHP 50. Borrow again and verify a new active cycle with history preserved. Reject missing customer, zero-total Credit and overpayments.
4. Add a fictional customer and edit its name. Record a credit sale and verify the customer name on the existing receipt is preserved after renaming. Verify transaction history search and date/method filters. Rename a product or edit its price and verify older receipts retain their recorded name/price.
5. Navigate between views with a cart in progress, verify it remains until cleared, reset or completed. Reload and verify recorded sales, stock and credit persist; the transient cart is deliberately not persisted. Reset returns to seed data, clears the cart and retains preferences.
6. Verify POS at 320, 375, 768, 1024 and 1440 px; Review cart shortcut, labels, scroll clearance, dark mode and dialog keyboard/focus behavior. Test receipt close, opening history, and no horizontal overflow. Check the browser console for errors.
7. Verify storage failure/recovery with only the Activity 6 keys during final QA, after backing up sample records. Never clear another app's data.

## Verification scope

The 34 original foundation tests plus 3 chained tests passed using Node 22.16.0 in the packaging environment. Actual Windows Vite build, Oxlint and rendered browser tests remain pending. Independent QA must inspect the implementation and actual local test evidence before committing. The preexisting WORKSPACE_NOTES.md records historical PR #2 scope, including placeholders that this checkpoint replaces.


## PR #3 independent QA correction patch

- TX-01: use ordinary `w-20 shrink-0` on the cart quantity field. The deprecated leading important modifier is still supported in Tailwind v4; this is a cleanup, not proof of a rendering defect. Utilities override the component-layer width.
- TX-02: duplicate checkout lock hits return an ignored result; the POS does not display an error for an already completed sale.
- TX-03: transaction forms use a shared submission guard with a ref. The operation ID is assigned once on the first submit event and reused after validation failures. A successful submission remains locked until the form unmounts, including an in-memory success after a storage write failure. App passes the form ID to the existing helpers, keeping customer identity on edit. No side effects inside render or state updater functions.
- TX-04: the disabled credit checkout explains missing customer or zero net total.
- TX-05: cost preview checks the same unit and resulting-stock limits as the stock-in helper.
- TX-06: record-specific accessible names, source-type history search, consistent Sales History heading, muted search icon and keyed transaction forms.
- Three further Node tests exercise duplicate operation IDs on committed state and stock-in boundaries. They do not simulate mounted forms, pointer events or keyboard submissions.

Focused browser checks: rapid double-click/Enter on checkout, stock-in, customer creation and credit payment; retry invalid forms with corrected values; verify exactly one record per successful submit and no misleading receipt-close error. Check quantity field at 320/375/768/1440 px, credit validation messages, stock-in cost preview at invalid limits, history source search and accessible button names. Final visual, keyboard and storage-failure checks remain outstanding.
