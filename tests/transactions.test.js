import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeedData } from '../src/data/seedData.js';
import { applyStockIn, processCheckout, recordCreditPayment, getCartTotals, saveCustomer, saveStore, loadStore, getDashboardStats, isValidStore } from '../src/utils/store.js';
const date = '2026-12-03T03:00:00.000Z';
const today = '2026-12-03';
const success = result => { assert.equal(result.ok, true, result.error); assert.ok(isValidStore(result.nextStore)); return result.nextStore; };

test('connected workflow: restock, discounted cash sale, persisted stock and receipt', () => {
  const original = createSeedData(date);
  let store = success(applyStockIn(original, { id: 'ST-flow', date, productId: 'p6', qty: '5', unitCost: '11.50', sourceType: 'Supplier' }));
  const cart = [{ productId: 'p6', qty: '2' }];
  assert.equal(getCartTotals(cart, store.products, '5').total, 25);
  store = success(processCheckout(store, { id: 'S-flow', date, cart, discount: '5', payment: 'Cash' }));
  assert.equal(store.products.find(p => p.id === 'p6').qty, 3);
  assert.equal(original.products.find(p => p.id === 'p6').qty, 0);
  assert.equal(store.stockIns[0].totalCost, 57.5);
  assert.equal(getDashboardStats(store, today).todaySales, 61);
  const values = new Map();
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  assert.ok(saveStore(store, storage).ok);
  assert.deepEqual(loadStore(storage).store, store);
  assert.equal(store.sales.at(-1).items[0].name, 'Instant Noodles');
});

test('connected credit workflow: create customer, borrow, settle and borrow again', () => {
  let store = success(saveCustomer(createSeedData(date), { id: 'customer-flow', name: 'Demo Customer' }));
  const sale = id => ({ id, date, payment: 'Credit', customerId: 'customer-flow', cart: [{ productId: 'p9', qty: 2 }] });
  const pay = (id, amount) => ({ id, date, customerId: 'customer-flow', amount });
  store = success(processCheckout(store, sale('S-credit-1')));
  store = success(recordCreditPayment(store, pay('PAY-1', '20')));
  assert.equal(store.customers.at(-1).creditBalance, 30);
  store = success(recordCreditPayment(store, pay('PAY-2', '30')));
  assert.equal(store.customers.at(-1).creditBalance, 0);
  assert.equal(store.creditHistory.at(-1).paid, 50);
  store = success(processCheckout(store, sale('S-credit-2')));
  assert.equal(store.customers.at(-1).creditBalance, 50);
  assert.equal(store.customers.at(-1).creditCycleStartIndex, 3);
  assert.equal(store.creditHistory.at(-1).paid, 50);
});

test('invalid controlled quantity or discount draft cannot produce a sale', () => {
  const store = createSeedData(date);
  for (const qty of ['', '1.5', '0', '-1', '6', '1e2']) {
    const cart = [{ productId: 'p1', qty }];
    assert.equal(getCartTotals(cart, store.products).ok, false);
    assert.equal(processCheckout(store, { id: 'S-invalid', date, cart, payment: 'Cash' }).ok, false);
  }
  for (const discount of ['', '-1', '0.001', '9']) {
    const cart = [{ productId: 'p1', qty: 1 }];
    assert.equal(getCartTotals(cart, store.products, discount).ok, false);
  }
  assert.equal(store.sales.length, 2);
});


test('stock-in retry with the same operation ID is rejected without adding stock twice', () => {
  const input = { id: 'ST-retry', date, productId: 'p6', qty: '5', unitCost: '12' };
  const store = success(applyStockIn(createSeedData(date), input));
  assert.equal(applyStockIn(store, input).ok, false);
  assert.equal(store.products.find(p => p.id === 'p6').qty, 5);
  assert.equal(store.stockIns.filter(s => s.id === input.id).length, 1);
});

test('stable customer and payment IDs reject retries against the committed store', () => {
  const input = { id: 'C-retry', name: 'Demo Customer' };
  let store = success(saveCustomer(createSeedData(date), input));
  assert.equal(saveCustomer(store, input).ok, false);
  store = success(processCheckout(store, { id: 'S-retry', date, payment: 'Credit', customerId: input.id, cart: [{ productId: 'p9', qty: 2 }] }));
  const pay = { id: 'PAY-retry', date, customerId: input.id, amount: '20' };
  store = success(recordCreditPayment(store, pay));
  assert.equal(recordCreditPayment(store, pay).ok, false);
  const customer = store.customers.find(c => c.id === input.id);
  assert.equal(customer.creditBalance, 30);
  assert.equal(customer.transactions.filter(t => t.id === pay.id).length, 1);
  assert.equal(store.customers.filter(c => c.id === input.id).length, 1);
});

test('stock-in rejects excessive unit cost and resulting quantity beyond the demo cap', () => {
  const store = createSeedData(date);
  const input = { id: 'ST-limit', date, productId: 'p1', qty: '1', unitCost: '12' };
  assert.equal(applyStockIn(store, { ...input, unitCost: '2000000' }).ok, false);
  assert.equal(applyStockIn(store, { ...input, qty: '1000000' }).ok, false);
  assert.equal(store.products.find(p => p.id === 'p1').qty, 5);
  assert.equal(store.stockIns.length, 0);
});
