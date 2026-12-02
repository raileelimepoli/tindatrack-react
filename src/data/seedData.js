import { addLocalDays, localDateISO } from '../utils/formatters.js'

// Sample catalog adapted from the USERDES final prototype and Activity 4.
// No customer phone numbers or addresses are preloaded.
export function createSeedData(now = new Date()) {
  const today = localDateISO(now)
  const day = offset => addLocalDays(today, offset)
  const paid = [
    { id: 'tx-1', date: day(-20), type: 'Credit Sale', amount: 250, note: 'School supplies' },
    { id: 'tx-2', date: day(-10), type: 'Payment', amount: -250, note: 'Fully paid' },
  ]
  return {
    version: 1,
    products: [
      { id: 'p1', name: 'Coffee 3-in-1', category: 'Beverages', sku: 'BEV-001', barcode: '480001100001', unit: 'sachet', cost: 6, price: 8, qty: 5, reorder: 15, image: 'coffee' },
      { id: 'p2', name: 'Coca-Cola 250ml', category: 'Beverages', sku: 'BEV-002', barcode: '480001100002', unit: 'bottle', cost: 16, price: 20, qty: 12, reorder: 10, image: 'cola' },
      { id: 'p3', name: 'Canned Sardines', category: 'Canned Goods', sku: 'CAN-001', barcode: '480001100003', unit: 'can', cost: 22, price: 28, qty: 3, reorder: 10, image: 'sardines' },
      { id: 'p4', name: 'Yellow Pad', category: 'School Supplies', sku: 'SCH-001', barcode: '480001100004', unit: 'pad', cost: 32, price: 40, qty: 28, reorder: 12, image: 'yellowpad' },
      { id: 'p5', name: 'Bottled Water', category: 'Beverages', sku: 'BEV-003', barcode: '480001100005', unit: 'bottle', cost: 10, price: 15, qty: 6, reorder: 18, image: 'water' },
      { id: 'p6', name: 'Instant Noodles', category: 'Food', sku: 'FOD-001', barcode: '480001100006', unit: 'pack', cost: 12, price: 15, qty: 0, reorder: 20, image: 'noodles' },
      { id: 'p7', name: 'Ballpen — Black', category: 'School Supplies', sku: 'SCH-002', barcode: '480001100007', unit: 'piece', cost: 7, price: 10, qty: 4, reorder: 12, image: 'pen' },
      { id: 'p8', name: 'Laundry Detergent', category: 'Household', sku: 'HOU-001', barcode: '480001100008', unit: 'sachet', cost: 8, price: 10, qty: 24, reorder: 15, image: 'detergent' },
      { id: 'p9', name: 'Banana Chips', category: 'Food', sku: 'FOD-002', barcode: '480001100009', unit: 'pack', cost: 18, price: 25, qty: 60, reorder: 20, image: 'banana' },
      { id: 'p10', name: 'Tomatoes', category: 'Food', sku: 'FOD-003', barcode: '480001100010', unit: 'kilogram', cost: 55, price: 70, qty: 25, reorder: 8, image: 'tomato' },
    ],
    customers: [
      { id: 'c1', name: 'Ana Reyes', phone: '', address: '', creditBalance: 450, dueDate: day(-3), creditCycleStartIndex: 0, transactions: [
        { id: 'tx-3', date: day(-14), type: 'Credit Sale', amount: 500, note: 'Assorted groceries' },
        { id: 'tx-4', date: day(-7), type: 'Payment', amount: -50, note: 'Partial payment' },
      ] },
      { id: 'c2', name: 'Mang Jun', phone: '', address: '', creditBalance: 180, dueDate: day(5), creditCycleStartIndex: 0, transactions: [
        { id: 'tx-5', date: day(-2), type: 'Credit Sale', amount: 180, note: 'Beverages' },
      ] },
      { id: 'c3', name: 'Lea Santos', phone: '', address: '', creditBalance: 0, dueDate: '', creditCycleStartIndex: 2, transactions: paid.map(item => ({ ...item })) },
    ],
    creditHistory: [{ id: 'CRH-1001', customerId: 'c3', customerName: 'Lea Santos', borrowed: 250, paid: 250, openedAt: day(-20), completedAt: day(-10), status: 'Fully Paid', transactions: paid.map(item => ({ ...item })) }],
    sales: [
      { id: 'S1041', date: `${day(-1)}T12:00:00+08:00`, payment: 'GCash', customerId: 'c3', customerName: 'Lea Santos', items: [{ productId: 'p4', name: 'Yellow Pad', qty: 2, price: 40, cost: 32 }], subtotal: 80, discount: 0, total: 80 },
      { id: 'S1042', date: new Date(now).toISOString(), payment: 'Cash', customerId: '', customerName: '', items: [{ productId: 'p1', name: 'Coffee 3-in-1', qty: 2, price: 8, cost: 6 }, { productId: 'p2', name: 'Coca-Cola 250ml', qty: 1, price: 20, cost: 16 }], subtotal: 36, discount: 0, total: 36 },
    ],
    stockIns: [],
  }
}
