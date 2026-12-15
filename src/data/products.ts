export type Category = 'shampoos' | 'hair-care' | 'skin-care' | 'soaps'

export interface Product {
  id: string
  name: string
  category: Category
  size: string
  price: number // PKR
  short: string
  badges: string[]
  emoji: string // stand-in for a product photo (dummy data)
}

const HAIR_BADGES = ['Paraben free', 'Sulfate free', '100% herbal']

/**
 * Dummy catalogue. In production this is also seeded into the Firestore
 * `products` collection (see scripts/seed.mjs) so that Security Rules can read
 * the authoritative price with get() and reject client-tampered prices.
 */
export const products: Product[] = [
  { id: 'herbal-shampoo', name: 'Herbal Shampoo', category: 'shampoos', size: '200 ml', price: 1599, short: 'Infused with 27+ herbs. Natural, gentle, effective.', badges: HAIR_BADGES, emoji: '🧴' },
  { id: 'hibiscus-shampoo', name: 'Hibiscus Shampoo', category: 'shampoos', size: '200 ml', price: 1599, short: 'Hibiscus flowers with Vitamin B12 and Vitamin E.', badges: HAIR_BADGES, emoji: '🌺' },
  { id: 'herbal-conditioner', name: 'Herbal Conditioner', category: 'hair-care', size: '200 ml', price: 1499, short: 'Botanical extracts to nourish and strengthen.', badges: ['Paraben free', '100% herbal'], emoji: '🧴' },
  { id: 'herbal-face-wash', name: 'Herbal Face Wash', category: 'skin-care', size: '150 ml', price: 1200, short: 'Cleanse, brighten, nourish — gentle enough for every day.', badges: ['Paraben free', 'Gentle daily use'], emoji: '🫧' },
  { id: 'herbal-body-wash', name: 'Herbal Body Wash', category: 'skin-care', size: '300 ml', price: 899, short: 'Chamomile, green tea and neem. For all skin types.', badges: ['Paraben free', 'All skin types'], emoji: '🌿' },
  { id: 'brightening-serum', name: 'Brightening Serum', category: 'skin-care', size: '50 ml', price: 1099, short: 'A botanical serum with rose for a radiant, even tone.', badges: ['Radiant', 'Even tone'], emoji: '💧' },
  { id: 'acne-soap', name: 'Herbal Acne Soap', category: 'soaps', size: '1 bar', price: 549, short: 'Handmade herbal bar for acne-prone skin.', badges: ['Handmade'], emoji: '🧼' },
  { id: 'brightening-soap', name: 'Herbal Brightening Soap', category: 'soaps', size: '1 bar', price: 499, short: 'Handmade bars for a brighter, softer glow.', badges: ['Handmade', 'Each bar unique'], emoji: '🧼' },
]

export const byId = (id: string) => products.find((p) => p.id === id)
export const CATEGORIES: { key: Category; label: string }[] = [
  { key: 'shampoos', label: 'Shampoos' },
  { key: 'hair-care', label: 'Hair Care' },
  { key: 'skin-care', label: 'Skin Care' },
  { key: 'soaps', label: 'Soaps' },
]

/** Delivery policy — mirrored exactly in firestore.rules so the server can validate it. */
export const DELIVERY_FLAT = 250
export const FREE_DELIVERY_THRESHOLD = 3000
export function deliveryFor(subtotal: number): number {
  return subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FLAT
}
