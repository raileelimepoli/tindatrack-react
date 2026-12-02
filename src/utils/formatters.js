const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })
const phDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit' })
export const MAX_QUANTITY = 1000000
export const MAX_UNIT_CENTS = 100000000
export const MAX_TOTAL_CENTS = 100000000000000

// Parse decimal input without rounding away invalid fractions.
export function toCentavos(value, max = MAX_TOTAL_CENTS) {
  const text = ['number', 'string'].includes(typeof value) ? String(value).trim() : ''
  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) throw new Error('Enter a nonnegative amount with at most two decimal places.')
  const [whole, fraction = ''] = text.split('.')
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
  if (!Number.isSafeInteger(cents) || cents > max) throw new Error('Amount exceeds the demo limit.')
  return cents
}
export function fromCentavos(cents) {
  if (!Number.isSafeInteger(cents) || Math.abs(cents) > MAX_TOTAL_CENTS) throw new Error('Amount exceeds the demo limit.')
  return cents / 100
}
export const formatMoney = value => peso.format(value)
export function wholeNumber(value, label, min = 0) {
  const text = ['number', 'string'].includes(typeof value) ? String(value).trim() : ''
  const n = Number(text)
  if (!/^\d+$/.test(text) || !Number.isSafeInteger(n) || n < min || n > MAX_QUANTITY) throw new Error(`${label} must be a whole number from ${min} to ${MAX_QUANTITY}.`)
  return n
}
export function localDateISO(value = new Date()) {
  const parts = phDate.formatToParts(new Date(value))
  const get = type => parts.find(part => part.type === type).value
  return `${get('year')}-${get('month')}-${get('day')}`
}
export function addLocalDays(isoDate, days) {
  const date = new Date(`${isoDate}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate) || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== isoDate) throw new Error('Invalid calendar date.')
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}
export function formatDate(value) {
  if (!value) return 'Not set'
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value)
  if (dateOnly) {
    try { addLocalDays(value, 0) } catch { return 'Not set' }
  }
  const date = new Date(dateOnly ? `${value}T12:00:00+08:00` : value)
  return Number.isNaN(date.getTime()) ? 'Not set' : date.toLocaleDateString('en-PH', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric' })
}
