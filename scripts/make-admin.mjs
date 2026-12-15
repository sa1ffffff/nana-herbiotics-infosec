// make-admin.mjs — add a uid to the admins/ collection so that account can use
// the dashboard. Run this WHILE the vulnerable rules are deployed (admins/ is
// write-locked once the secure rules go live), or add the doc by hand in the
// Firebase console (Firestore -> admins -> add document, Document ID = the uid).
//
// Find your uid in Firebase console -> Authentication -> Users after signing in once.
//
//   node scripts/make-admin.mjs <uid>
import { doc, setDoc } from 'firebase/firestore'
import { db, C, ok } from './_config.mjs'

const uid = process.argv[2]
if (!uid) { console.error('Usage: node scripts/make-admin.mjs <uid>'); process.exit(1) }

await setDoc(doc(db, 'admins', uid), { grantedBy: 'owner', createdAt: Date.now() })
console.log(ok(`admins/${uid} created.`))
console.log(`${C.dim}This account can now read orders and manage the catalogue.${C.reset}`)
process.exit(0)
