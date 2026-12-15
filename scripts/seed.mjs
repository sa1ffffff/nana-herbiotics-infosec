// Seed the Firestore database with the catalogue + realistic DUMMY customer
// data, so the demo has something to attack. Run this while the rules still
// allow writes (i.e. during the vulnerable phase, or right after creating the
// project in test mode).
//
//   node scripts/seed.mjs
import { doc, setDoc, serverTimestamp, collection, getDocs, deleteDoc } from 'firebase/firestore'
import { db, PROJECT, ok, C } from './_config.mjs'

const products = [
  { id: 'herbal-shampoo', name: 'Herbal Shampoo', category: 'shampoos', size: '200 ml', price: 1599 },
  { id: 'hibiscus-shampoo', name: 'Hibiscus Shampoo', category: 'shampoos', size: '200 ml', price: 1599 },
  { id: 'herbal-conditioner', name: 'Herbal Conditioner', category: 'hair-care', size: '200 ml', price: 1499 },
  { id: 'herbal-face-wash', name: 'Herbal Face Wash', category: 'skin-care', size: '150 ml', price: 1200 },
  { id: 'herbal-body-wash', name: 'Herbal Body Wash', category: 'skin-care', size: '300 ml', price: 899 },
  { id: 'brightening-serum', name: 'Brightening Serum', category: 'skin-care', size: '50 ml', price: 1099 },
  { id: 'acne-soap', name: 'Herbal Acne Soap', category: 'soaps', size: '1 bar', price: 549 },
  { id: 'brightening-soap', name: 'Herbal Brightening Soap', category: 'soaps', size: '1 bar', price: 499 },
]

// DUMMY customers — invented for the demo. No real people.
const orders = [
  { customerName: 'Ayesha Khan', customerPhone: '03001234567', customerEmail: 'ayesha.k@example.com', city: 'Islamabad', address: 'House 12, Street 5, F-8/3', notes: 'Honeycomb soap please',
    items: [{ id: 'herbal-shampoo', name: 'Herbal Shampoo', qty: 1, price: 1599 }, { id: 'brightening-soap', name: 'Herbal Brightening Soap', qty: 2, price: 499 }], subtotal: 2597, delivery: 250, total: 2847 },
  { customerName: 'Bilal Ahmed', customerPhone: '03217654321', customerEmail: 'bilal@example.com', city: 'Lahore', address: '45-B Model Town, Block C', notes: '',
    items: [{ id: 'hibiscus-shampoo', name: 'Hibiscus Shampoo', qty: 2, price: 1599 }], subtotal: 3198, delivery: 0, total: 3198 },
  { customerName: 'Fatima Noor', customerPhone: '03339876543', customerEmail: '', city: 'Karachi', address: 'Flat 302, Clifton Block 2', notes: 'Call before delivery',
    items: [{ id: 'brightening-serum', name: 'Brightening Serum', qty: 1, price: 1099 }, { id: 'herbal-face-wash', name: 'Herbal Face Wash', qty: 1, price: 1200 }], subtotal: 2299, delivery: 250, total: 2549 },
  { customerName: 'Hamza Tariq', customerPhone: '03451112233', customerEmail: 'hamza.t@example.com', city: 'Rawalpindi', address: 'St 9, Chaklala Scheme 3', notes: '',
    items: [{ id: 'herbal-body-wash', name: 'Herbal Body Wash', qty: 3, price: 899 }], subtotal: 2697, delivery: 250, total: 2947 },
  { customerName: 'Zainab Ali', customerPhone: '03028887766', customerEmail: 'zainab@example.com', city: 'Faisalabad', address: 'P-14, People\'s Colony No.1', notes: 'Gift wrap',
    items: [{ id: 'acne-soap', name: 'Herbal Acne Soap', qty: 2, price: 549 }, { id: 'herbal-conditioner', name: 'Herbal Conditioner', qty: 1, price: 1499 }], subtotal: 2597, delivery: 250, total: 2847 },
]

const reviews = [
  { name: 'Maria S.', rating: 5, text: 'The hibiscus shampoo made my hair so soft. Will order again!', approved: true },
  { name: 'Usman R.', rating: 4, text: 'Good soap, lovely natural smell. Delivery was quick.', approved: true },
  { name: 'Nadia', rating: 5, text: 'Finally a gentle face wash that does not dry my skin.', approved: true },
]

async function clear(name) {
  const snap = await getDocs(collection(db, name))
  for (const d of snap.docs) await deleteDoc(d.ref)
}

async function main() {
  console.log(`${C.bold}Seeding project ${PROJECT}${C.reset}\n`)
  console.log('Clearing existing demo data…')
  await clear('orders'); await clear('reviews')

  for (const p of products) await setDoc(doc(db, 'products', p.id), p)
  console.log(ok(`  products   ${products.length} written`))

  for (const o of orders) await setDoc(doc(collection(db, 'orders')), { ...o, createdAt: serverTimestamp() })
  console.log(ok(`  orders     ${orders.length} written  (with customer PII — the thing worth protecting)`))

  for (const r of reviews) await setDoc(doc(collection(db, 'reviews')), { ...r, createdAt: serverTimestamp() })
  console.log(ok(`  reviews    ${reviews.length} written`))

  console.log(`\n${C.green}Seed complete.${C.reset}`)
  process.exit(0)
}
main().catch((e) => { console.error(e); process.exit(1) })
