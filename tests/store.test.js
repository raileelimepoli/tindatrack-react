import test from 'node:test'
import assert from 'node:assert/strict'
import { createSeedData } from '../src/data/seedData.js'
import { addLocalDays, localDateISO, toCentavos, fromCentavos, formatMoney, formatDate } from '../src/utils/formatters.js'
import { productImage } from '../src/utils/productArt.js'
import { STORAGE_KEY, PREFS_KEY, saveProduct, applyStockIn, sanitizeCart, getCartTotals, processCheckout, recordCreditPayment, saveCustomer, getDashboardStats, getCustomerStatus, getProductStatus, getTopProducts, isValidStore, loadStore, saveStore, loadPreferences, savePreferences } from '../src/utils/store.js'

const date = '2026-12-02T16:01:00.000Z' // Dec 3 in the Philippines
const today = '2026-12-03'
const seed = () => createSeedData(date)
const checkout = (store, options = {}) => processCheckout(store, { id: 'S-test', date, cart: [{ productId: 'p1', qty: 2 }], payment: 'Cash', ...options })
const payment = (store, amount, id = 'PAY-test', customerId = 'c1') => recordCreditPayment(store, { id, date, customerId, amount })
const productForm = { id: 'p-new', name: 'Sample snack', category: 'Food', sku: 'NEW-01', unit: 'pack', cost: '6.25', price: '15.75', qty: '3', reorder: '1' }
const fakeStorage = () => {
  const values = new Map()
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
}

function success(result) { assert.equal(result.ok, true, result.error); assert.equal(isValidStore(result.nextStore), true); return result.nextStore }

test('seed has 10 products, one out of stock and the expected KPIs', () => {
  const s = seed()
  assert.equal(isValidStore(s), true)
  assert.deepEqual(getDashboardStats(s, today), { products: 10, lowStock: 4, outOfStock: 1, todaySales: 36, transactionCount: 1, outstandingCredit: 630, customersOwing: 2 })
  assert.equal(getProductStatus(s.products.find(p => p.id === 'p6')), 'Out of Stock')
})
test('Philippine calendar date crosses UTC midnight correctly', () => {
  assert.equal(localDateISO(date), today)
  assert.equal(addLocalDays('2026-12-31', 1), '2027-01-01')
  assert.equal(addLocalDays(today, 14), '2026-12-17')
})
test('centavo conversion is exact and rejects invalid decimal input', () => {
  assert.equal(fromCentavos(toCentavos('15.75') * 3), 47.25)
  for (const value of ['', '-1', '1.001', '1e3', Infinity, null]) assert.throws(() => toCentavos(value))
})
test('add product is immutable and assigns category artwork', () => {
  const s = seed(); const snapshot = JSON.stringify(s)
  const r = saveProduct(s, productForm); const next = success(r)
  assert.equal(r.product.image, 'chocolate'); assert.equal(next.products.length, 11)
  assert.equal(JSON.stringify(s), snapshot)
})
test('product form rejects duplicates, zero price, fractional stock and blanks', () => {
  for (const fields of [{ sku: ' bev-001 ' }, { price: 0 }, { qty: 1.5 }, { name: ' ' }, { cost: -1 }, { category: 'invalid' }, { price: '1.001' }]) assert.equal(saveProduct(seed(), { ...productForm, ...fields }).ok, false)
})
test('edit keeps ID, existing stock and artwork when category is unchanged', () => {
  const s = seed(); const p = s.products[0]
  const r = saveProduct(s, { ...p, productId: p.id, name: 'Renamed coffee', qty: 99 })
  success(r); assert.equal(r.product.qty, 5); assert.equal(r.product.image, 'coffee')
  assert.equal(r.product.id, p.id)
})
test('category changes update the artwork and unknown artwork uses fallback', () => {
  const s = seed(); const p = s.products[0]
  const r = saveProduct(s, { ...p, productId: p.id, category: 'School Supplies' })
  success(r); assert.equal(r.product.image, 'yellowpad')
  assert.equal(productImage('toString'), productImage('generic'))
})
test('stock-in recovers zero-stock product and records purchase snapshot', () => {
  const s = seed(); const r = applyStockIn(s, { productId: 'p6', id: 'ST-test', date, qty: 5, unitCost: '12.25', sourceName: 'Demo supplier' })
  const next = success(r); assert.equal(r.product.qty, 5); assert.equal(r.stockIn.totalCost, 61.25); assert.equal(next.stockIns.length, 1)
  assert.equal(s.products.find(p => p.id === 'p6').qty, 0)
  assert.equal(checkout(next, { cart: [{ productId: 'p6', qty: 1 }] }).ok, true)
})
test('stock-in rejects invalid quantities and overflow', () => {
  for (const qty of [0, -1, 1.5, 1000000]) assert.equal(applyStockIn(seed(), { id: 'ST-test', date, productId: 'p1', qty }).ok, false)
})
test('cart sanitizer drops unavailable items and merges/clamps quantities', () => {
  assert.deepEqual(sanitizeCart([{ productId: 'p1', qty: 3 }, { productId: 'p1', qty: 9 }, { productId: 'p6', qty: 1 }, { productId: 'missing', qty: 1 }], seed().products), [{ productId: 'p1', qty: 5 }])
})
test('cash checkout updates stock, sales and KPIs without mutating input', () => {
  const s = seed(); const snapshot = JSON.stringify(s); const next = success(checkout(s))
  assert.equal(next.products[0].qty, 3); assert.equal(next.sales.at(-1).total, 16); assert.equal(getDashboardStats(next, today).todaySales, 52)
  assert.equal(JSON.stringify(s), snapshot); assert.equal(checkout(next).ok, false)
})
test('checkout rejects empty, duplicate, excessive and unavailable cart items', () => {
  for (const cart of [[], [{ productId: 'p1', qty: 6 }], [{ productId: 'p1', qty: 1 }, { productId: 'p1', qty: 1 }], [{ productId: 'p6', qty: 1 }], [{ productId: 'p1', qty: 1.5 }]]) assert.equal(checkout(seed(), { cart }).ok, false)
})
test('discount is validated and gross product sales differ from net sale', () => {
  const s = seed(); const next = success(checkout(s, { discount: '1.25' }))
  assert.equal(next.sales.at(-1).total, 14.75)
  assert.equal(getTopProducts(next).find(p => p.productId === 'p1').revenue, 32)
  for (const discount of [-1, 17, '1.001']) assert.equal(checkout(s, { discount }).ok, false)
})
test('receipt snapshots survive catalog rename and price change', () => {
  const s = success(checkout(seed())); const p = s.products[0]
  const next = success(saveProduct(s, { ...p, productId: p.id, name: 'New coffee name', price: 9 }))
  assert.equal(next.sales.at(-1).items[0].name, 'Coffee 3-in-1'); assert.equal(next.sales.at(-1).items[0].price, 8)
  assert.equal(getCartTotals([{ productId: p.id, qty: 1 }], next.products).total, 9)
  assert.deepEqual(getTopProducts(next).filter(entry => entry.productId === p.id), [{ productId: p.id, name: 'New coffee name', revenue: 32 }])
})
test('credit checkout requires a customer and rejects zero-total credit', () => {
  assert.equal(checkout(seed(), { payment: 'Credit' }).ok, false)
  assert.equal(checkout(seed(), { payment: 'Credit', customerId: 'c1', discount: 16 }).ok, false)
})
test('repeat borrowing starts a new due date and preserves paid history', () => {
  const s = seed(); const next = success(checkout(s, { payment: 'Credit', customerId: 'c3' }))
  const customer = next.customers[2]; assert.equal(customer.creditBalance, 16); assert.equal(customer.dueDate, '2026-12-17'); assert.equal(customer.creditCycleStartIndex, 2)
  const settled = success(payment(next, 16, 'PAY-cycle2', 'c3'))
  assert.equal(settled.creditHistory.length, 2); assert.equal(settled.creditHistory[1].borrowed, 16); assert.equal(settled.creditHistory[0].borrowed, 250)
})
test('partial and full payments update balance and close the correct cycle', () => {
  const s = seed(); const next = success(payment(s, '0.01'))
  assert.equal(next.customers[0].creditBalance, 449.99); assert.equal(next.creditHistory.length, 1)
  assert.equal(payment(next, '0.01').ok, false)
  const settled = success(payment(next, '449.99', 'PAY-final'))
  assert.equal(settled.customers[0].creditBalance, 0); assert.equal(settled.customers[0].dueDate, ''); assert.equal(settled.creditHistory.at(-1).paid, 500)
})
test('invalid payments and overpayment do not mutate the store', () => {
  const s = seed(); const before = JSON.stringify(s)
  for (const amount of [0, -1, 451, '0.001']) assert.equal(payment(s, amount).ok, false)
  assert.equal(JSON.stringify(s), before)
})
test('customer status is derived and a rename preserves historical credit names', () => {
  const s = seed(); assert.equal(getCustomerStatus(s.customers[0], today), 'Overdue')
  assert.equal(getCustomerStatus(s.customers[1], today), 'Active')
  const next = success(saveCustomer(s, { customerId: 'c3', name: 'Updated sample', phone: '', address: '' }))
  assert.equal(next.creditHistory[0].customerName, 'Lea Santos')
})
test('storage round trip preserves business records and isolates preferences', () => {
  const storage = fakeStorage(); storage.setItem('tindatrack_webprog_bootstrap_2026', 'untouched')
  const s = success(checkout(seed())); assert.equal(saveStore(s, storage).ok, true)
  assert.deepEqual(loadStore(storage, date).store, s)
  assert.equal(savePreferences({ isDark: true, isSimpleView: false }, storage).ok, true)
  assert.deepEqual(loadPreferences(storage).prefs, { isDark: true, isSimpleView: false })
  saveStore(seed(), storage); assert.equal(loadPreferences(storage).prefs.isDark, true)
  assert.equal(storage.getItem('tindatrack_webprog_bootstrap_2026'), 'untouched')
})
test('invalid JSON, missing fields and inconsistent ledger recover safely', () => {
  const storage = fakeStorage()
  for (const value of ['{broken', '{"version":1}', JSON.stringify({ ...seed(), customers: [{ ...seed().customers[0], creditBalance: 999 }] })]) {
    storage.setItem(STORAGE_KEY, value); const result = loadStore(storage, date); assert.ok(result.warning); assert.deepEqual(result.store, seed())
  }
  storage.setItem(PREFS_KEY, '{bad'); assert.ok(loadPreferences(storage).warning)
})
test('storage exceptions return warning instead of crashing', () => {
  const storage = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('quota') } }
  assert.ok(loadStore(storage, date).warning); assert.equal(saveStore(seed(), storage).ok, false)
  assert.ok(loadPreferences(storage).warning); assert.equal(savePreferences({ isDark: false, isSimpleView: true }, storage).ok, false)
})

test('seed and new ledger entries have stable IDs; settled history preserves them', () => {
  const s = seed()
  const all = s.customers.flatMap(c => c.transactions)
  assert.ok(all.every(t => typeof t.id === 'string' && t.id))
  assert.equal(new Set(all.map(t => t.id)).size, all.length)
  assert.deepEqual(s.creditHistory[0].transactions, s.customers[2].transactions)
  const next = success(checkout(s, { payment: 'Credit', customerId: 'c3' }))
  assert.equal(next.customers[2].transactions.at(-1).id, 'TX-S-test')
  const settled = success(payment(next, 16, 'PAY-cycle', 'c3'))
  assert.deepEqual(settled.creditHistory.at(-1).transactions.map(t => t.id), ['TX-S-test', 'PAY-cycle'])
  const collision = success(payment(s, 1, 'TX-S-test'))
  assert.equal(checkout(collision, { payment: 'Credit', customerId: 'c3' }).ok, false)
})
test('cart preview returns validation results rather than throwing', () => {
  const s = seed(); const cart = [{ productId: 'p1', qty: 2 }]
  assert.deepEqual(getCartTotals(cart, s.products, '1.25'), { ok: true, items: [{ productId: 'p1', name: 'Coffee 3-in-1', qty: 2, price: 8, cost: 6 }], subtotal: 16, discount: 1.25, total: 14.75 })
  for (const discount of ['', '1.', '-1', '999', '1.001']) {
    const result = getCartTotals(cart, s.products, discount)
    assert.equal(result.ok, false); assert.equal(typeof result.error, 'string')
  }
  assert.equal(getCartTotals([{ productId: 'p1', qty: 0 }], s.products).ok, false)
  assert.equal(getCartTotals([], s.products).total, 0)
  assert.equal(checkout(s).sale.ok, undefined)
})
test('seed sales are oldest first and normal checkout appends a new sale', () => {
  const s = seed()
  assert.deepEqual(s.sales.map(s => s.id), ['S1041', 'S1042'])
  const next = success(checkout(s, { date: '2026-12-02T16:02:00Z' }))
  assert.ok(next.sales.every((s, i) => i === 0 || Date.parse(s.date) >= Date.parse(next.sales[i-1].date)))
})
test('SKU edits preserve omitted fields and normalized duplicates are rejected', () => {
  const s = seed(); const p = s.products[0]
  const { sku: originalSku, barcode: originalBarcode, ...fields } = p
  const r = saveProduct(s, { ...fields, productId: p.id })
  success(r); assert.equal(r.product.sku, originalSku); assert.equal(r.product.barcode, originalBarcode)
  const dirty = seed(); dirty.products[0].sku = ' BEV-001 '
  assert.equal(isValidStore(dirty), false)
  assert.equal(saveProduct(dirty, { ...productForm, sku: 'bev-001' }).ok, false)
})
test('customer creation and edit validation preserve ledger invariants', () => {
  const s = seed(); const input = { id: 'c-new', name: ' Demo customer ' }
  const r = saveCustomer(s, input); const next = success(r)
  assert.equal(r.customer.name, 'Demo customer'); assert.equal(r.customer.creditBalance, 0)
  assert.equal(r.customer.dueDate, ''); assert.deepEqual(r.customer.transactions, [])
  assert.equal(saveCustomer(next, input).ok, false)
  assert.equal(saveCustomer(s, { ...input, name: ' ' }).ok, false)
  assert.equal(saveCustomer(s, { ...input, customerId: 'missing' }).ok, false)
})
test('selling final stock keeps the product visible and restock makes it sellable', () => {
  const s = success(checkout(seed(), { cart: [{ productId: 'p1', qty: 5 }] }))
  assert.equal(s.products.length, 10); assert.equal(getProductStatus(s.products[0]), 'Out of Stock')
  assert.equal(checkout(s, { id: 'S-second' }).ok, false)
  const restocked = success(applyStockIn(s, { id: 'ST-restore', date, productId: 'p1', qty: 2 }))
  success(checkout(restocked, { id: 'S-second' }))
})
test('additional overdue credit preserves due date and settles the combined cycle', () => {
  const s = seed(); const next = success(checkout(s, { payment: 'Credit', customerId: 'c1' }))
  assert.equal(next.customers[0].creditBalance, 466)
  assert.equal(next.customers[0].dueDate, s.customers[0].dueDate)
  assert.equal(next.customers[0].creditCycleStartIndex, 0)
  const partial = success(payment(next, 10, 'PAY-part'))
  const settled = success(payment(partial, 456, 'PAY-settle'))
  assert.equal(settled.creditHistory.at(-1).borrowed, 516)
  assert.equal(settled.creditHistory.at(-1).paid, 516)
})
test('stock-in defaults cost and rejects invalid IDs, amounts and dates', () => {
  const s = seed(); const input = { id: 'ST-test', date, productId: 'p1', qty: 2 }
  const r = applyStockIn(s, input); const next = success(r)
  assert.equal(r.stockIn.unitCost, 6); assert.equal(r.stockIn.totalCost, 12)
  assert.equal(applyStockIn(next, input).ok, false)
  for (const change of [{ productId: 'missing' }, { unitCost: '-1' }, { unitCost: '1.001' }, { date: 'invalid' }]) assert.equal(applyStockIn(s, { ...input, ...change }).ok, false)
})
test('GCash checkout leaves credit untouched and invalid methods fail', () => {
  const s = seed(); const next = success(checkout(s, { payment: 'GCash' }))
  assert.deepEqual(next.customers, s.customers)
  assert.equal(next.sales.at(-1).payment, 'GCash')
  assert.equal(checkout(s, { payment: 'Card' }).ok, false)
})
test('currency and Philippine date displays handle valid and invalid dates', () => {
  assert.equal(formatMoney(1234.5), '₱1,234.50')
  assert.equal(formatDate(today), formatDate(date))
  assert.equal(formatDate(today), 'Dec 3, 2026')
  for (const value of ['', 'invalid', '2026-02-30']) assert.equal(formatDate(value), 'Not set')
})
test('storage validation rejects malformed records without relying on missing references', () => {
  const changes = [
    s => { s.customers[0].transactions[0].note = { bad: true } },
    s => { s.customers[0].transactions[0].note = null },
    s => { delete s.customers[0].transactions[0].id },
    s => { s.customers[0].transactions[1].id = s.customers[0].transactions[0].id },
    s => { s.customers[1].transactions[0].id = s.customers[0].transactions[0].id },
    s => { s.creditHistory[0].transactions[0].id = '' },
    s => { s.products[1].sku = s.products[0].sku.toLowerCase() },
    s => { s.sales[0].items[0].productId = 'missing' },
    s => { Object.assign(s.sales[0], { payment: 'Credit', discount: 80, total: 0 }) },
    s => { s.customers[2].dueDate = today },
  ]
  for (const mutate of changes) { const s = seed(); mutate(s); assert.equal(isValidStore(s), false) }
})
test('aggregate monetary cap rejects checkout before derived dashboard totals overflow', () => {
  const s = seed(); const p = s.products[0]
  const expensive = success(saveProduct(s, { ...p, productId: p.id, price: 1000000 }))
  const stocked = success(applyStockIn(expensive, { id: 'ST-max', date, productId: p.id, qty: 999995 }))
  const before = JSON.stringify(stocked)
  const result = checkout(stocked, { cart: [{ productId: p.id, qty: 1000000 }] })
  assert.equal(result.ok, false); assert.equal(JSON.stringify(stocked), before)
})
