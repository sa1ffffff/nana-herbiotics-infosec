// Swap the active firestore.rules between the vulnerable and secure versions.
//   node scripts/use-rules.mjs vulnerable
//   node scripts/use-rules.mjs secure
import { copyFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const which = process.argv[2]
if (which !== 'vulnerable' && which !== 'secure') {
  console.error('Usage: node scripts/use-rules.mjs <vulnerable|secure>')
  process.exit(1)
}
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
copyFileSync(join(root, 'security', `rules-${which}.rules`), join(root, 'firestore.rules'))
console.log(`firestore.rules  <-  security/rules-${which}.rules`)
console.log(`Now deploy:  firebase deploy --only firestore:rules`)
