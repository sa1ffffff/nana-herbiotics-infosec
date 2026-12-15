import { create } from 'zustand'
import { collection, addDoc, getDocs, query, where, orderBy, limit, serverTimestamp } from 'firebase/firestore'
import { db, FIREBASE_CONFIGURED } from '../firebase'

export interface Review {
  reviewId?: string
  name: string
  rating: number
  text: string
  approved: boolean
  createdAt?: unknown
}

interface ReviewsState {
  reviews: Review[]
  submit: (name: string, rating: number, text: string) => Promise<void>
  load: () => Promise<void>
}

export const useReviews = create<ReviewsState>((set, get) => ({
  reviews: [],
  submit: async (name, rating, text) => {
    if (!FIREBASE_CONFIGURED) return
    // approved:false — reviews require moderation under the secure rules.
    await addDoc(collection(db(), 'reviews'), {
      name: name.slice(0, 60),
      rating: Math.max(1, Math.min(5, Math.round(rating))),
      text: text.slice(0, 500),
      approved: false,
      createdAt: serverTimestamp(),
    })
  },
  load: async () => {
    if (!FIREBASE_CONFIGURED) return
    try {
      const q = query(collection(db(), 'reviews'), where('approved', '==', true), orderBy('createdAt', 'desc'), limit(50))
      const snap = await getDocs(q)
      set({ reviews: snap.docs.map((d) => ({ reviewId: d.id, ...(d.data() as Review) })) })
    } catch {
      set({ reviews: get().reviews })
    }
  },
}))
