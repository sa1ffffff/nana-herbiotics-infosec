// reset-demo.mjs — wipe the orders, reviews AND admins collections and reseed
// fresh dummy data. Run this (while the vulnerable rules are live, so writes are
// allowed) to return to a clean "Act 1" state before a rehearsal or a new run.
// It clears any rogue admin doc an attack created.
//
//   node scripts/reset-demo.mjs
import { collection, getDocs, deleteDoc } from 'firebase/firestore'
import { db, C, ok } from './_config.mjs'
import { spawnSync } from 'node:child_process'

async function clear(name) {
  const snap = await getDocs(collection(db, name))
  for (const d of snap.docs) await deleteDoc(d.ref)
  console.log(ok(`  cleared ${name} (${snap.size})`))
}

console.log(`${C.bold}Resetting demo data…${C.reset}`)
await clear('admins')      // removes any attacker-granted admin
await clear('orders')
await clear('reviews')
console.log(`${C.dim}Reseeding…${C.reset}`)
spawnSync(process.execPath, ['scripts/seed.mjs'], { stdio: 'inherit' })
process.exit(0)
