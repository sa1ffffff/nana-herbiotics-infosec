import { create } from 'zustand'
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db, ADMIN_EMAILS, FIREBASE_CONFIGURED } from '../firebase'

interface AuthState {
  user: User | null
  isAdmin: boolean
  ready: boolean
  signInGoogle: () => Promise<void>
  signOutUser: () => Promise<void>
  init: () => void
}

/**
 * Admin check. The UI gate is defense in depth only; the real authorization
 * boundary is Firestore rules. A user is treated as admin if their uid has a
 * doc in the `admins` collection (console-managed, not client-writable once the
 * secure rules are deployed) OR their email is in the allow-list.
 */
async function resolveAdmin(user: User | null): Promise<boolean> {
  if (!user) return false
  const email = (user.email ?? '').toLowerCase()
  if (email && ADMIN_EMAILS.includes(email)) return true
  try {
    const snap = await getDoc(doc(db(), 'admins', user.uid))
    return snap.exists()
  } catch {
    return false
  }
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  isAdmin: false,
  ready: !FIREBASE_CONFIGURED,
  signInGoogle: async () => {
    const res = await signInWithPopup(auth(), new GoogleAuthProvider())
    set({ user: res.user, isAdmin: await resolveAdmin(res.user) })
  },
  signOutUser: async () => {
    await signOut(auth())
    set({ user: null, isAdmin: false })
  },
  init: () => {
    if (!FIREBASE_CONFIGURED) return
    onAuthStateChanged(auth(), async (user) => {
      set({ user, isAdmin: await resolveAdmin(user), ready: true })
    })
  },
}))
