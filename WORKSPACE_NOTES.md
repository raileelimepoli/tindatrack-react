# Store workspace checkpoint (PR #2)

The interface is a new React/Tailwind implementation based on the USERDES landing, dashboard and inventory screenshots and the approved Activity 6 scope. No original group-owned artwork or source files are bundled in this patch. The PR #1 helpers, seed data and tests remain unchanged.

## Implemented

- Landing page with a live sample-data preview and direct Explore demo action.
- Desktop sidebar, sticky top bar, mobile bottom navigation and modal navigation menu.
- Simple/Full dashboard, recent sales and gross Top Products summaries, Needs Attention with a filtered inventory link.
- Searchable inventory, category/status filters, Simple/Full product cards, add/edit product dialog and shared store state.
- Dark/light and Simple/Full preferences, browser persistence and confirmation before resetting demo data. Recovery notices are separate from write-failure warnings.
- Native dialog Escape/cancel handling, focus restoration, labeled controls, reduced-motion support and responsive layouts.

POS, credit, detailed sales history and stock-in actions currently open clearly labeled checkpoint placeholders. They do not execute transactions. PR #3 connects those workflows. No backend or real payment integration exists.

## Local verification

Run `npm test`, `npm run lint`, `npm run build`, and `npm run dev`. The foundation suite should still report 34 passing tests. Verify the following in the actual browser; the revised patch requires local browser regression testing.

1. Explore demo; confirm 10 catalog products and sample stats. Full dashboard reveals Recent Sales and Top Products; Simple hides them. View all opens the Needs Attention filter (five products in the seed).
2. Search by name/SKU/barcode; change category and status; test empty results and Clear filters. The out-of-stock item remains visible. Switch Full inventory and verify additional fields; dashboard shares the preference.
3. Add a product, then edit its name and selling price. Verify the same product ID and unchanged quantity on edit. Blank names, invalid prices and duplicate SKUs show validation errors. Check keyboard Tab, Escape, Cancel and focus return.
4. Change light/dark mode and refresh. Explore again; product changes and preferences should persist. Open Settings and cancel then confirm Reset Demo Data; verify restored seed catalog and retained preferences.
5. At widths 320, 375, 768, 1024 and 1440 px verify no horizontal page overflow, navigation reachability and dialog scrolling. Verify menu/More closes on navigation and all focus indicators are visible.
6. POS, credit, stock-in and sales history should clearly state they are not yet implemented. Verify no change to stock or credit balances from opening these placeholders.
7. Optional storage recovery test using only the Activity 6 demo key: back up records first, simulate malformed JSON, reload, verify a recovery notice persists until dismissed. Do not clear other applications' localStorage keys.

This is an academic, browser-local single-tab demonstration. The public repository still needs final attribution review and permission confirmation before reusing any group-owned material. The current patch adds no dependencies.

## PR #2 QA corrections

- WS-01: Shared navigation links and title helper are in a plain JS module.
- WS-02/03: Business records and preferences are written only from explicit user actions through commitStore and commitPrefs. These handlers update the warning and data in the same React event. Failed writes retain in-memory state; the warning remains visible. Mounting and reloading do not overwrite malformed storage. Recovery warnings are separate for business records and preferences; dismissing a warning or successfully writing that specific record clears it. Reset preserves preferences and their warnings. Future transaction actions must use commitStore, not setStore directly, and guard duplicate submission. The single-tab synchronous event model is intentional.
- WS-04: Dynamic action labels no longer use contradictory aria-pressed states.
- WS-05: Native dialog guards showModal, closes on a backdrop pointer click, and retains Escape/focus restoration. A drag starting inside the dialog is not a backdrop dismissal.
- WS-06/07: Active credit uses amber; dark primary buttons use a lighter green with dark ink, the landing theme button is labeled on desktop and browser theme-color follows preferences.
- WS-08: Inventory intentionally keeps the reusable card layout across desktop and mobile as a React adaptation rather than copying the original desktop table. This design choice is subject to student review. Clear filters is disabled at default filters; More is highlighted for Settings/Sales History; form errors scroll into view. Landing copy about deferred transactions must be updated in PR #3.

Regression checks: Verify the 34 unchanged foundation tests, zero lint warnings and a clean build locally. Test 320/375px views and keyboard/dialog focus, backdrop click, no accidental dismissal when interacting inside, dark hover contrast and theme persistence. Test corrupted Activity 6 storage across two reloads before any edits (malformed data remains untouched), a successful reset, and failed writes without misleading success status. Never clear other applications' storage. No independent browser test of this correction patch has been performed.
