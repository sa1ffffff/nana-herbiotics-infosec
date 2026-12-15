// verify.mjs — confirms the SECURE rules still allow legitimate business.
// A real customer (public config only) must be able to place a correctly-priced
// order and submit a review; and must still be UNABLE to read others' orders.
//
//   node scripts/verify.mjs   (run after deploying the secure rules)
import { collection, addDoc, getDocs, serverTimestamp } from 'firebase/firestore'
import { db, PROJECT, C, ok, bad } from './_config.mjs'

const line = () => console.log(C.dim + '─'.repeat(70) + C.reset)
const isDenied = (e) => e?.code === 'permission-denied' || /permission/i.test(e?.message || '')
let pass = 0, fail = 0
const say = (good, label, detail) => {
  good ? pass++ : fail++
  console.log(`${good ? ok('  ✔ PASS') : bad('  ✘ FAIL')}  ${label}${detail ? '\n     ' + detail : ''}`)
}

async function main() {
  line(); console.log(`${C.bold}Verifying legitimate flows on ${C.cyan}${PROJECT}${C.reset}`); line()

  // 1. A correctly-priced order should be accepted.
  try {
    const order = {
      customerName: 'Legit Customer', customerPhone: '03001112233', customerEmail: 'real@buyer.com',
      city: 'Islamabad', address: 'G-11 Markaz', notes: '',
      items: [{ id: 'herbal-shampoo', name: 'Herbal Shampoo', qty: 1, price: 1599 }],
      subtotal: 1599, delivery: 250, total: 1849, createdAt: serverTimestamp(),
    }
    const ref = await addDoc(collection(db, 'orders'), order)
    say(true, 'Place a correctly-priced order', `Accepted as /orders/${ref.id}`)
  } catch (e) {
    say(false, 'Place a correctly-priced order', 'Rejected: ' + (e.message || e.code))
  }

  // 2. A valid review (unpublished) should be accepted.
  try {
    const ref = await addDoc(collection(db, 'reviews'), {
      name: 'Happy Buyer', rating: 5, text: 'Lovely products, fast delivery.',
      approved: false, createdAt: serverTimestamp(),
    })
    say(true, 'Submit a valid review (held for moderation)', `Accepted as /reviews/${ref.id}`)
  } catch (e) {
    say(false, 'Submit a valid review', 'Rejected: ' + (e.message || e.code))
  }

  // 3. Negative control — a customer must NOT be able to read orders.
  try {
    await getDocs(collection(db, 'orders'))
    say(false, 'Customer cannot read others’ orders', 'Orders were readable — PII still exposed!')
  } catch (e) {
    say(isDenied(e), 'Customer cannot read others’ orders',
      isDenied(e) ? 'Correctly denied.' : 'Unexpected error: ' + e.message)
  }

  line()
  console.log(`${C.bold}${pass} passed, ${fail} failed${C.reset}`)
  console.log(fail === 0 ? ok('The hardened app works for real customers and protects PII. ✔')
                         : bad('Something is off — review the rules. ✘'))
  line()
  process.exit(fail === 0 ? 0 : 1)
}
main().catch((e) => { console.error(e); process.exit(1) })
