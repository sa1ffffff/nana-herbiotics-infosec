import { create } from 'zustand'
import { collection, addDoc, getDocs, query, orderBy, limit, serverTimestamp } from 'firebase/firestore'
import { db, FIREBASE_CONFIGURED } from '../firebase'
import { priceCart, type CartLine } from './cart'

export interface OrderItem { id: string; name: string; qty: number; price: number }
export interface Order {
  orderId?: string
  customerName: string
  customerPhone: string
  customerEmail: string
  city: string
  address: string
  notes: string
  items: OrderItem[]
  subtotal: number
  delivery: number
  total: number
  createdAt?: unknown
}

export interface CustomerDetails {
  customerName: string
  customerPhone: string
  customerEmail: string
  city: string
  address: string
  notes: string
}

interface OrdersState {
  orders: Order[]
  status: 'idle' | 'loading' | 'ready' | 'error'
  /**
   * Places an order. The client prices the cart from the local catalogue for
   * display, but — once the SECURE rules are deployed — the server independently
   * re-checks every item's price against the `products` collection and the
   * delivery/total arithmetic, and rejects anything that does not add up.
   */
  placeOrder: (c: CustomerDetails, lines: CartLine[]) => Promise<string>
  load: () => Promise<void>
}

export const useOrders = create<OrdersState>((set, get) => ({
  orders: [],
  status: 'idle',
  placeOrder: async (c, lines) => {
    const { items, subtotal, delivery, total } = priceCart(lines)
    const order: Order = {
      ...c,
      items: items.map((i) => ({ id: i.product.id, name: i.product.name, qty: i.qty, price: i.product.price })),
      subtotal,
      delivery,
      total,
      createdAt: serverTimestamp(),
    }
    if (!FIREBASE_CONFIGURED) return 'local-' + Date.now()
    const ref = await addDoc(collection(db(), 'orders'), order)
    return ref.id
  },
  load: async () => {
    if (get().status === 'loading') return
    set({ status: 'loading' })
    if (!FIREBASE_CONFIGURED) { set({ orders: [], status: 'ready' }); return }
    try {
      const q = query(collection(db(), 'orders'), orderBy('createdAt', 'desc'), limit(500))
      const snap = await getDocs(q)
      const orders = snap.docs.map((d) => ({ orderId: d.id, ...(d.data() as Order) }))
      set({ orders, status: 'ready' })
    } catch {
      set({ status: 'error' })
    }
  },
}))
