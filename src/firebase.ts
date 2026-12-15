import { initializeApp, type FirebaseApp } from 'firebase/app'
import { getFirestore, type Firestore } from 'firebase/firestore'
import { getAuth, type Auth } from 'firebase/auth'

/**
 * Firebase web config. These values are PUBLIC on purpose — they are shipped in
 * the client bundle to every visitor. They are NOT secrets. The security of the
 * app depends entirely on Firestore Security Rules, not on hiding this config.
 */
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FB_API_KEY,
  authDomain: import.meta.env.VITE_FB_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FB_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FB_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FB_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FB_APP_ID,
}

export const FIREBASE_CONFIGURED = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId)

let app: FirebaseApp | null = null
let dbRef: Firestore | null = null
let authRef: Auth | null = null

export function db(): Firestore {
  if (!FIREBASE_CONFIGURED) throw new Error('Firebase is not configured (missing .env)')
  if (!app) app = initializeApp(firebaseConfig)
  if (!dbRef) dbRef = getFirestore(app)
  return dbRef
}

export function auth(): Auth {
  if (!FIREBASE_CONFIGURED) throw new Error('Firebase is not configured (missing .env)')
  if (!app) app = initializeApp(firebaseConfig)
  if (!authRef) authRef = getAuth(app)
  return authRef
}

export const ADMIN_EMAILS: string[] = (import.meta.env.VITE_ADMIN_EMAILS ?? '')
  .split(',')
  .map((s: string) => s.trim().toLowerCase())
  .filter(Boolean)
