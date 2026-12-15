// Shared Firebase client bootstrap for the demo scripts.
// Uses ONLY the public web config from .env — exactly what any visitor has.
import { config as loadEnv } from 'dotenv'
import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'

loadEnv()

export const firebaseConfig = {
  apiKey: process.env.VITE_FB_API_KEY,
  authDomain: process.env.VITE_FB_AUTH_DOMAIN,
  projectId: process.env.VITE_FB_PROJECT_ID,
  storageBucket: process.env.VITE_FB_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FB_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FB_APP_ID,
}

if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  console.error('\n  Missing Firebase config. Copy .env.example to .env and fill it in.\n')
  process.exit(1)
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
export const auth = getAuth(app)
export const PROJECT = firebaseConfig.projectId

export const C = {
  reset: '\x1b[0m', bold: '\x1b[1m', dim: '\x1b[2m',
  red: '\x1b[31m', green: '\x1b[32m', yellow: '\x1b[33m', cyan: '\x1b[36m',
}
export const ok = (s) => `${C.green}${s}${C.reset}`
export const bad = (s) => `${C.red}${s}${C.reset}`
export const pkr = (n) => 'Rs ' + Number(n).toLocaleString('en-PK')
