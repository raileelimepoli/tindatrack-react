const artwork = {
  coffee: ['☕', '#F3E3D1'], cola: ['🥤', '#FCE2E2'], sardines: ['🐟', '#DDEBFF'],
  yellowpad: ['📒', '#FFF1A8'], water: ['💧', '#DDF3FF'], noodles: ['🍜', '#FFE6C7'],
  pen: ['🖊️', '#E5E7EB'], detergent: ['🧼', '#DFF6EE'], banana: ['🍌', '#FFF1B8'],
  tomato: ['🍅', '#FDE0DD'], chocolate: ['🍫', '#F2DED0'], shampoo: ['🧴', '#EEE4FF'], generic: ['📦', '#E8F1EC'],
}
export const categoryArtDefaults = Object.freeze({ Beverages: 'water', Food: 'chocolate', 'Canned Goods': 'sardines', Household: 'detergent', 'School Supplies': 'yellowpad', 'Personal Care': 'shampoo', Other: 'generic' })
export const categories = Object.keys(categoryArtDefaults)
export const hasArtwork = key => Object.hasOwn(artwork, key)
export function productImage(product) {
  const key = typeof product === 'string' ? product : product?.image
  const [symbol, background] = hasArtwork(key) ? artwork[key] : artwork.generic
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="20" fill="${background}"/><text x="60" y="82" font-size="56" text-anchor="middle">${symbol}</text></svg>`
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`
}
