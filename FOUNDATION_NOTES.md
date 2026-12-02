# TindaTrack foundation checkpoint

This patch adds the business foundation for the WEBPROG Activity 6 React rebuild. The existing React counter remains temporarily in place. The new helpers are not yet connected to the interface.

## Files and tests

- `src/data/seedData.js`: fresh sample catalog, customer ledgers and transaction records. No preloaded phone numbers or addresses.
- `src/utils/formatters.js`: strict decimal parsing, whole-number quantities, integer-centavo calculations and Philippine calendar dates.
- `src/utils/productArt.js`: controlled emoji illustrations generated as inline SVG data URLs.
- `src/utils/store.js`: immutable operations, historical snapshots, derived statistics, storage validation and isolated preferences.
- `tests/store.test.js`: Node built-in test runner; run `node --test tests/store.test.js`.
- `index.html` and `public/favicon.svg`: TindaTrack page title and original simple storefront icon.

## Independent QA revision

FND-02 through FND-05 are addressed: stable transaction IDs (including settled history snapshots), a non-throwing cart preview contract, chronological seed sales, and consistent SKU/ledger validation. The test suite now includes 34 tests. Invalid calendar dates display `Not set`, and aggregate demo monetary limits protect derived totals. FND-01 requires removal of unused scaffold assets in the local repository; this archive does not delete files. Remaining dark/semantic tokens are deferred to workspace styling.

## Integration contract

Business mutations return `{ ok: true, nextStore, ... }` or `{ ok: false, error }`. Pass unique IDs (e.g. `crypto.randomUUID()`) and ISO timestamps from event handlers, not during render or inside state updater functions. Payment IDs must remain stable across a retried operation. A successful checkout must clear the cart, and the UI must block duplicate checkout/payment submissions. The helpers check duplicate operation IDs, but cannot prevent an interface from creating multiple distinct IDs for the same click.

For live cart previews, `getCartTotals(cart, products, discount)` returns `{ ok: true, items, subtotal, discount, total }` or `{ ok: false, error }`. It does not throw on invalid draft input. Keep raw form input separate; an empty or incomplete discount can be displayed as a validation state (or previewed as zero only for an empty optional field), and checkout must validate the submitted value. Checkout does not copy the preview result flag into the sale. Seed sales are oldest first; sort by timestamp for recent sales displays, since the system clock may change.

`loadStore()` returns `{ store, warning }`; `loadPreferences()` returns `{ prefs, warning }`. In App, use lazy initialization and surface recovery/storage warnings. Persist changes in a minimal effect, checking the return value of `saveStore()` and `savePreferences()`. Keep initial load/recovery warnings separate from subsequent save warnings so a successful write cannot silently erase a recovery notice. A reset should call `createSeedData()` and clear transient checkout/form state without writing to other applications' keys or resetting preferences. This is a single-tab, browser-local demo, not transactional multi-user storage. No real payment is processed.

The store uses peso decimals in record fields and centavos during calculations. Demo limits: 1,000,000 units per product, 1,000,000 pesos per unit and bounded safe integer totals. The same monetary cap applies to aggregate gross sales, outstanding credit and active cycle totals to avoid derived calculation failures. Negative/over-subtotal discounts are rejected; a zero-total sale cannot use credit. Stock-in records the received unit cost and updates the catalog's most recent buying cost. The product editing form does not change stock. Top Products shows gross product sales before order discounts.

Original design reference: TindaTrack USERDES group prototype (commit `3f3f27543b4fedb3d281010ff627df8310571f68`), with the earlier WEBPROG Activity 4 adaptation as the owner-workflow reference. Source: https://github.com/RaileePolicarpio/tindatrack-usability-prototype-revised

The helper coverage is not proof of React UI functionality. Local Vite build/lint, independent source review and connected browser testing are separate checkpoints.
