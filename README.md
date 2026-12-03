# TindaTrack - Connected Store-Owner Edition

**WEBPROG Activity 6 | Railee Lime A. Policarpio**

A responsive React and Tailwind CSS rebuild of our TindaTrack USERDES prototype for sari-sari stores and small retailers. The demo connects inventory, point of sale, customer credit and transaction history using shared React state.

## Run locally

Requirements: Git, Node.js 22.12+ (a supported LTS release is recommended) and npm. Node 24 and Node 26 were used during baseline verification.

```bash
git clone https://github.com/raileelimepoli/tindatrack-react.git
cd tindatrack-react
npm ci
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173/) and select **Explore demo**.

## Features

- Dashboard with store statistics, stock alerts, recent sales and top products.
- Inventory search and filters, add/edit product details and stock-in records.
- Point of Sale with cart quantity validation, discounts, simulated Cash, GCash and Credit sales and receipts.
- Customer credit balances, partial/full payments, due dates and completed borrowing cycles.
- Searchable sales and stock-in history with historical transaction snapshots.
- Responsive desktop/mobile navigation, light/dark themes and Simple/Full View.
- Browser-local persistence, recovery warnings and Reset Demo Data (which preserves display preferences).

## Technology and code structure

React 19, Vite 8, Tailwind CSS 4 and JavaScript ES modules. No router, backend, component library or external payment integration.

| Location | Responsibility |
| --- | --- |
| `src/App.jsx` | Shared store, cart, preferences, navigation and event handlers |
| `src/pages/` | Landing, Dashboard, Inventory, POS, Customer Credit, Sales History and Settings |
| `src/components/` | Reusable UI, native dialog, navigation, forms, receipts and product cards |
| `src/data/seedData.js` | Synthetic sample records |
| `src/utils/` | Validation, immutable business operations, storage, currency/date formatting and product artwork |
| `src/index.css` | Tailwind design tokens and shared styles |
| `tests/` | Node business-helper and connected-workflow tests |

The app validates whole-number quantities and converts peso amounts to integer centavos when calculating totals. Philippine calendar dates are used for daily statistics and credit due dates. The shared `Modal` component uses native `showModal()` and handles Escape and focus restoration. After checkout, the receipt requires an explicit dismissal to avoid accidental closing.

## Verification

```bash
npm test
npm run lint
npm run build
npm run preview
```

The Node suite contains 40 tests. The preview command serves the built application (normally http://localhost:4173/). See [FINAL_QA.md](FINAL_QA.md) for baseline findings, fixes and the scope of verification; helper tests alone do not prove browser behavior.

## Demo limitations and data

- This is a single-tab academic demo, not a live business system. There is no real authentication, server database, multi-user synchronization or transfer of money.
- Only enter fictional product/customer data. Business records and display preferences use separate localStorage keys: `tindatrack_webprog_react_v1` and `tindatrack_webprog_react_prefs_v1`.
- SKU is the optional unique product code. Barcode values and customer display names may repeat; products and customers have independent stable IDs.
- Reset Demo Data replaces sample business records. Unsaved in-memory changes may be lost on reload if storage is unavailable.

## Design reference and credits

This student implementation adapts the original [TindaTrack USERDES group prototype](https://github.com/RaileePolicarpio/tindatrack-usability-prototype-revised/tree/3f3f27543b4fedb3d281010ff627df8310571f68) and the earlier WEBPROG Activity 4 Bootstrap owner-workflow adaptation. It retains the green palette, responsive navigation and progressive disclosure while rebuilding the approved store-owner scope in React. Inventory uses a reusable card layout instead of duplicating a desktop table and mobile cards.

The original group's work is the design reference, not a claim of sole authorship. This repository uses locally generated SVG/emoji product illustrations and a simple storefront icon rather than redistributing the group's original nine SVG assets. Emoji appearance may vary by operating system.

Development milestones are visible in the repository's pull requests and commit history.
