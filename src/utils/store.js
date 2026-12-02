import { createSeedData } from '../data/seedData.js'
import { categoryArtDefaults, categories, hasArtwork } from './productArt.js'
import { addLocalDays, localDateISO, toCentavos, fromCentavos, wholeNumber, MAX_UNIT_CENTS } from './formatters.js'

export const STORAGE_KEY = 'tindatrack_webprog_react_v1'
export const PREFS_KEY = 'tindatrack_webprog_react_prefs_v1'
export const DEFAULT_PREFS = Object.freeze({ isDark: false, isSimpleView: true })
export const PAYMENT_METHODS = ['Cash', 'GCash', 'Credit']

function text(value, label, max, required = true) {
  const result = typeof value === 'string' ? value.trim() : ''
  if ((required && !result) || result.length > max) throw new Error(`${label} ${required ? 'is required and ' : ''}must be at most ${max} characters.`)
  return result
}
function newId(records, value) {
  const id = text(value, 'Record ID', 100)
  if (records.some(record => record.id === id)) throw new Error('Record ID already exists.')
  return id
}
function timestamp(value) {
  if (typeof value !== 'string' || !value.includes('T') || !Number.isFinite(Date.parse(value))) throw new Error('Invalid transaction timestamp.')
  return new Date(value).toISOString()
}
function attempt(operation) {
  try { return operation() } catch (error) { return { ok: false, error: error.message } }
}
const replace = (records, updated) => records.map(record => record.id === updated.id ? updated : record)
const cents = value => toCentavos(value)
const signedCents = value => value < 0 ? -cents(-value) : cents(value)
const price = value => fromCentavos(toCentavos(value, MAX_UNIT_CENTS))
const sumMoney = values => fromCentavos(values.reduce((total, value) => total + cents(value), 0))

export function getProductStatus(product) {
  if (product.qty === 0) return 'Out of Stock'
  return product.qty <= product.reorder ? 'Low Stock' : 'In Stock'
}
export function getCustomerStatus(customer, todayISO) {
  if (customer.creditBalance === 0) return 'Paid'
  return customer.dueDate && customer.dueDate < todayISO ? 'Overdue' : 'Active'
}

// Business helpers return new records. IDs and timestamps come from the caller.
export function saveProduct(store, input) {
  return attempt(() => {
    const previous = input.productId ? store.products.find(p => p.id === input.productId) : null
    if (input.productId && !previous) throw new Error('Product not found.')
    const category = input.category
    if (!categories.includes(category)) throw new Error('Select a valid category.')
    const sku = text(input.sku ?? previous?.sku, 'SKU', 36, false)
    if (sku && store.products.some(p => p.id !== previous?.id && p.sku.trim().toLowerCase() === sku.toLowerCase())) throw new Error('SKU must be unique.')
    const sellingPrice = price(input.price)
    if (sellingPrice <= 0) throw new Error('Selling price must be greater than zero.')
    const product = {
      id: previous?.id ?? newId(store.products, input.id),
      name: text(input.name, 'Product name', 90), category, sku,
      barcode: text(input.barcode ?? previous?.barcode, 'Barcode', 36, false),
      unit: text(input.unit, 'Unit', 25), cost: price(input.cost), price: sellingPrice,
      qty: previous ? previous.qty : wholeNumber(input.qty, 'Opening stock'),
      reorder: wholeNumber(input.reorder, 'Low-stock threshold'),
      image: previous?.category === category ? previous.image : categoryArtDefaults[category],
    }
    return { ok: true, product, nextStore: { ...store, products: previous ? replace(store.products, product) : [...store.products, product] } }
  })
}
export function applyStockIn(store, input) {
  return attempt(() => {
    const product = store.products.find(p => p.id === input.productId)
    if (!product) throw new Error('Product not found.')
    const qty = wholeNumber(input.qty, 'Received quantity', 1)
    const totalQty = wholeNumber(product.qty + qty, 'Resulting stock')
    const unitCost = price(input.unitCost ?? product.cost)
    const record = { id: newId(store.stockIns, input.id), date: timestamp(input.date), productId: product.id, productName: product.name,
      sourceType: text(input.sourceType ?? 'Other', 'Source type', 40), sourceName: text(input.sourceName, 'Source name', 100, false),
      qty, unitCost, totalCost: fromCentavos(cents(unitCost) * qty) }
    const updated = { ...product, qty: totalQty, cost: unitCost }
    return { ok: true, product: updated, stockIn: record, nextStore: { ...store, products: replace(store.products, updated), stockIns: [...store.stockIns, record] } }
  })
}
export function sanitizeCart(cart, products) {
  const quantities = new Map()
  for (const item of cart) {
    const product = products.find(p => p.id === item.productId)
    if (!product || product.qty === 0 || !Number.isSafeInteger(item.qty) || item.qty < 1) continue
    const previous = quantities.get(product.id) || 0
    quantities.set(product.id, Math.min(product.qty, previous + Math.min(item.qty, product.qty)))
  }
  return [...quantities].map(([productId, qty]) => ({ productId, qty }))
}
function calculateCartTotals(cart, products, discount = 0) {
  const seen = new Set()
  const items = cart.map(item => {
    if (seen.has(item.productId)) throw new Error('Duplicate cart product.')
    seen.add(item.productId)
    const product = products.find(p => p.id === item.productId)
    if (!product) throw new Error('A product no longer exists.')
    const qty = wholeNumber(item.qty, 'Cart quantity', 1)
    if (qty > product.qty) throw new Error(`${product.name} has only ${product.qty} available.`)
    return { productId: product.id, name: product.name, qty, price: product.price, cost: product.cost }
  })
  const subtotal = items.reduce((sum, item) => sum + cents(item.price) * item.qty, 0)
  const discountCents = cents(discount)
  if (discountCents > subtotal) throw new Error('Discount cannot exceed the subtotal.')
  return { items, subtotal: fromCentavos(subtotal), discount: fromCentavos(discountCents), total: fromCentavos(subtotal - discountCents) }
}
// Safe for live rendering: invalid draft inputs are returned as validation errors.
export function getCartTotals(cart, products, discount = 0) {
  return attempt(() => ({ ok: true, ...calculateCartTotals(cart, products, discount) }))
}
export function processCheckout(store, input) {
  return attempt(() => {
    if (!Array.isArray(input.cart) || !input.cart.length) throw new Error('Add at least one product to the cart.')
    if (!PAYMENT_METHODS.includes(input.payment)) throw new Error('Select a valid payment method.')
    const customer = input.payment === 'Credit' ? store.customers.find(c => c.id === input.customerId) : null
    if (input.payment === 'Credit' && !customer) throw new Error('Select a customer for credit purchases.')
    const totals = calculateCartTotals(input.cart, store.products, input.discount ?? 0)
    if (customer && totals.total === 0) throw new Error('A zero-total sale cannot use credit. Choose Cash instead.')
    const date = timestamp(input.date)
    const today = localDateISO(date)
    const sale = { id: newId(store.sales, input.id), date, payment: input.payment, customerId: customer?.id ?? '', customerName: customer?.name ?? '', ...totals }
    const products = store.products.map(product => {
      const item = totals.items.find(entry => entry.productId === product.id)
      return item ? { ...product, qty: product.qty - item.qty } : product
    })
    let customers = store.customers
    if (customer) {
      const newCycle = customer.creditBalance === 0
      const updated = { ...customer, creditBalance: sumMoney([customer.creditBalance, sale.total]),
        dueDate: newCycle ? addLocalDays(today, 14) : customer.dueDate,
        creditCycleStartIndex: newCycle ? customer.transactions.length : customer.creditCycleStartIndex,
        transactions: [...customer.transactions, { id: newId(store.customers.flatMap(c => c.transactions), `TX-${sale.id}`), date: today, type: 'Credit Sale', amount: sale.total, note: `Sale ${sale.id}` }] }
      customers = replace(customers, updated)
    }
    const nextStore = { ...store, products, customers, sales: [...store.sales, sale] }
    checkAggregateLimits(nextStore)
    return { ok: true, sale, nextStore }
  })
}
export function recordCreditPayment(store, input) {
  return attempt(() => {
    const customer = store.customers.find(c => c.id === input.customerId)
    if (!customer) throw new Error('Customer not found.')
    const amount = cents(input.amount)
    const balance = cents(customer.creditBalance)
    if (amount <= 0 || amount > balance) throw new Error('Payment must be positive and cannot exceed the balance.')
    const today = localDateISO(timestamp(input.date))
    const paymentId = newId(store.customers.flatMap(c => c.transactions), input.id)
    const transactions = [...customer.transactions, { id: paymentId, date: today, type: 'Payment', amount: -fromCentavos(amount), note: text(input.note ?? 'Credit payment', 'Note', 150, false) }]
    const updated = { ...customer, creditBalance: fromCentavos(balance - amount), transactions }
    let creditHistory = store.creditHistory
    if (updated.creditBalance === 0) {
      const cycle = transactions.slice(customer.creditCycleStartIndex)
      const borrowed = cycle.filter(t => t.amount > 0).reduce((sum, t) => sum + cents(t.amount), 0)
      const paid = cycle.filter(t => t.amount < 0).reduce((sum, t) => sum + cents(-t.amount), 0)
      if (borrowed !== paid) throw new Error('Credit ledger does not balance.')
      creditHistory = [...creditHistory, { id: newId(creditHistory, input.id), customerId: customer.id, customerName: customer.name,
        borrowed: fromCentavos(borrowed), paid: fromCentavos(paid), openedAt: cycle[0].date, completedAt: today, status: 'Fully Paid', transactions: cycle.map(t => ({ ...t })) }]
      updated.dueDate = ''
      updated.creditCycleStartIndex = transactions.length
    }
    return { ok: true, customer: updated, nextStore: { ...store, customers: replace(store.customers, updated), creditHistory } }
  })
}
export function saveCustomer(store, input) {
  return attempt(() => {
    const previous = input.customerId ? store.customers.find(c => c.id === input.customerId) : null
    if (input.customerId && !previous) throw new Error('Customer not found.')
    const customer = { ...(previous ?? { id: newId(store.customers, input.id), creditBalance: 0, dueDate: '', creditCycleStartIndex: 0, transactions: [] }),
      name: text(input.name, 'Customer name', 90), phone: text(input.phone, 'Phone', 30, false), address: text(input.address, 'Address', 150, false) }
    return { ok: true, customer, nextStore: { ...store, customers: previous ? replace(store.customers, customer) : [...store.customers, customer] } }
  })
}
export function getDashboardStats(store, todayISO) {
  const todaySales = store.sales.filter(sale => localDateISO(sale.date) === todayISO)
  return { products: store.products.length, lowStock: store.products.filter(p => getProductStatus(p) === 'Low Stock').length,
    outOfStock: store.products.filter(p => p.qty === 0).length, todaySales: sumMoney(todaySales.map(s => s.total)), transactionCount: todaySales.length,
    outstandingCredit: sumMoney(store.customers.map(c => c.creditBalance)), customersOwing: store.customers.filter(c => c.creditBalance > 0).length }
}
export function getTopProducts(store, limit = 5) {
  const totals = new Map()
  for (const sale of store.sales) for (const item of sale.items) {
    const previous = totals.get(item.productId)
    totals.set(item.productId, { productId: item.productId, name: store.products.find(p => p.id === item.productId)?.name ?? item.name,
      cents: (previous?.cents ?? 0) + cents(item.price) * item.qty })
  }
  return [...totals.values()].sort((a, b) => b.cents - a.cents).slice(0, limit).map(({ productId, name, cents: total }) => ({ productId, name, revenue: fromCentavos(total) }))
}

// A version check alone is not enough: verify records before rendering them.
function assert(condition) { if (!condition) throw new Error('Invalid saved demo data.') }
function records(value) {
  assert(Array.isArray(value))
  const ids = new Set()
  for (const record of value) {
    assert(record && typeof record.id === 'string' && record.id && !ids.has(record.id))
    ids.add(record.id)
  }
  return value
}
function dateOnly(value) { addLocalDays(value, 0) }
function ledger(transactions) {
  for (const t of records(transactions)) {
    assert(typeof t.note === 'string')
    dateOnly(t.date)
    assert(typeof t.amount === 'number' && ((t.type === 'Credit Sale' && t.amount > 0) || (t.type === 'Payment' && t.amount < 0)))
    signedCents(t.amount)
  }
}
// Keep derived totals and credit-cycle sums representable, even after many large sales.
function checkAggregateLimits(store) {
  sumMoney(store.sales.map(s => s.subtotal))
  sumMoney(store.customers.map(c => c.creditBalance))
  for (const customer of store.customers) {
    const active = customer.transactions.slice(customer.creditCycleStartIndex)
    sumMoney(active.filter(t => t.amount > 0).map(t => t.amount))
    sumMoney(active.filter(t => t.amount < 0).map(t => -t.amount))
  }
}
export function isValidStore(store) {
  try {
    assert(store && store.version === 1)
    const products = records(store.products)
    const customers = records(store.customers)
    const sales = records(store.sales)
    const history = records(store.creditHistory)
    const stockIns = records(store.stockIns)
    const skus = new Set()
    const transactionIds = new Set()
    for (const p of products) {
      assert(typeof p.name === 'string' && p.name.trim() && typeof p.unit === 'string' && p.unit.trim() && typeof p.sku === 'string' && typeof p.barcode === 'string')
      assert(categories.includes(p.category) && hasArtwork(p.image))
      assert(typeof p.qty === 'number' && typeof p.reorder === 'number' && typeof p.cost === 'number' && typeof p.price === 'number')
      wholeNumber(p.qty, 'Stock'); wholeNumber(p.reorder, 'Threshold'); price(p.cost); assert(price(p.price) > 0)
      assert(p.sku === p.sku.trim())
      const sku = p.sku.toLowerCase()
      if (sku) { assert(!skus.has(sku)); skus.add(sku) }
    }
    for (const c of customers) {
      assert(typeof c.name === 'string' && c.name.trim() && typeof c.phone === 'string' && typeof c.address === 'string' && typeof c.creditBalance === 'number')
      ledger(c.transactions)
      for (const t of c.transactions) {
        assert(!transactionIds.has(t.id))
        transactionIds.add(t.id)
      }
      assert(Number.isInteger(c.creditCycleStartIndex) && c.creditCycleStartIndex >= 0 && c.creditCycleStartIndex <= c.transactions.length)
      const active = c.transactions.slice(c.creditCycleStartIndex).reduce((sum, t) => sum + signedCents(t.amount), 0)
      assert(active === cents(c.creditBalance))
      if (active > 0) dateOnly(c.dueDate)
      else assert(c.dueDate === '' && c.creditCycleStartIndex === c.transactions.length)
    }
    for (const s of sales) {
      timestamp(s.date); assert(PAYMENT_METHODS.includes(s.payment) && Array.isArray(s.items) && s.items.length && typeof s.customerName === 'string')
      assert(s.customerId === '' || customers.some(c => c.id === s.customerId))
      const seen = new Set()
      let subtotal = 0
      for (const item of s.items) {
        assert(products.some(p => p.id === item.productId) && !seen.has(item.productId) && typeof item.name === 'string' && typeof item.qty === 'number' && typeof item.price === 'number' && typeof item.cost === 'number')
        seen.add(item.productId); wholeNumber(item.qty, 'Quantity', 1); assert(price(item.price) > 0); price(item.cost)
        subtotal += cents(item.price) * item.qty
      }
      assert(typeof s.subtotal === 'number' && typeof s.discount === 'number' && typeof s.total === 'number')
      assert(cents(s.subtotal) === subtotal && cents(s.total) === subtotal - cents(s.discount))
      if (s.payment === 'Credit') assert(s.customerId && s.total > 0)
    }
    for (const h of history) {
      assert(customers.some(c => c.id === h.customerId) && typeof h.customerName === 'string' && h.status === 'Fully Paid')
      dateOnly(h.openedAt); dateOnly(h.completedAt); ledger(h.transactions)
      const borrowed = h.transactions.filter(t => t.amount > 0).reduce((sum, t) => sum + cents(t.amount), 0)
      const paid = h.transactions.filter(t => t.amount < 0).reduce((sum, t) => sum + cents(-t.amount), 0)
      assert(borrowed > 0 && borrowed === paid && borrowed === cents(h.borrowed) && paid === cents(h.paid))
    }
    for (const s of stockIns) {
      timestamp(s.date); assert(products.some(p => p.id === s.productId) && typeof s.productName === 'string' && typeof s.sourceType === 'string' && typeof s.sourceName === 'string')
      assert(typeof s.qty === 'number' && typeof s.unitCost === 'number' && typeof s.totalCost === 'number')
      wholeNumber(s.qty, 'Received quantity', 1); price(s.unitCost)
      assert(cents(s.totalCost) === cents(s.unitCost) * s.qty)
    }
    checkAggregateLimits(store)
    return true
  } catch { return false }
}

// Return warnings separately from business data so the UI can explain recovery.
// Passing a storage object makes these functions testable without a browser.
export function loadStore(storage, now = new Date()) {
  try {
    const raw = (storage ?? globalThis.localStorage).getItem(STORAGE_KEY)
    if (raw === null) return { store: createSeedData(now), warning: '' }
    const store = JSON.parse(raw)
    if (!isValidStore(store)) throw new Error('Invalid saved data.')
    return { store, warning: '' }
  } catch {
    return { store: createSeedData(now), warning: 'Saved data could not be loaded. A fresh demo is in memory.' }
  }
}
export function saveStore(store, storage) {
  try {
    if (!isValidStore(store)) throw new Error('Invalid data.')
    const target = storage ?? globalThis.localStorage
    target.setItem(STORAGE_KEY, JSON.stringify(store))
    return { ok: true }
  } catch { return { ok: false, warning: 'Changes are in memory only. Browser storage could not save them.' } }
}
export function loadPreferences(storage) {
  try {
    const raw = (storage ?? globalThis.localStorage).getItem(PREFS_KEY)
    if (raw === null) return { prefs: { ...DEFAULT_PREFS }, warning: '' }
    const prefs = JSON.parse(raw)
    if (typeof prefs?.isDark !== 'boolean' || typeof prefs?.isSimpleView !== 'boolean') throw new Error('Invalid preferences.')
    return { prefs: { isDark: prefs.isDark, isSimpleView: prefs.isSimpleView }, warning: '' }
  } catch { return { prefs: { ...DEFAULT_PREFS }, warning: 'Saved preferences could not be loaded.' } }
}
export function savePreferences(prefs, storage) {
  try {
    if (typeof prefs.isDark !== 'boolean' || typeof prefs.isSimpleView !== 'boolean') throw new Error('Invalid preferences.')
    const target = storage ?? globalThis.localStorage
    target.setItem(PREFS_KEY, JSON.stringify({ isDark: prefs.isDark, isSimpleView: prefs.isSimpleView }))
    return { ok: true }
  } catch { return { ok: false, warning: 'Preferences could not be saved.' } }
}
