import { create } from 'zustand'
import { byId, deliveryFor, type Product } from '../data/products'

export interface CartLine {
  id: string
  qty: number
}

interface CartState {
  lines: CartLine[]
  open: boolean
  add: (id: string) => void
  setQty: (id: string, qty: number) => void
  remove: (id: string) => void
  clear: () => void
  setOpen: (open: boolean) => void
}

const KEY = 'nh-cart'
const read = (): CartLine[] => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') } catch { return [] }
}
const write = (lines: CartLine[]) => {
  try { localStorage.setItem(KEY, JSON.stringify(lines)) } catch { /* ignore */ }
}

export const useCart = create<CartState>((set, get) => ({
  lines: read(),
  open: false,
  add: (id) => {
    const lines = [...get().lines]
    const found = lines.find((l) => l.id === id)
    if (found) found.qty = Math.min(20, found.qty + 1)
    else lines.push({ id, qty: 1 })
    write(lines)
    set({ lines, open: true })
  },
  setQty: (id, qty) => {
    const lines = get().lines
      .map((l) => (l.id === id ? { ...l, qty: Math.max(1, Math.min(20, qty)) } : l))
    write(lines)
    set({ lines })
  },
  remove: (id) => {
    const lines = get().lines.filter((l) => l.id !== id)
    write(lines)
    set({ lines })
  },
  clear: () => { write([]); set({ lines: [] }) },
  setOpen: (open) => set({ open }),
}))

export interface PricedLine { product: Product; qty: number; lineTotal: number }

export function priceCart(lines: CartLine[]): { items: PricedLine[]; subtotal: number; delivery: number; total: number } {
  const items: PricedLine[] = []
  let subtotal = 0
  for (const l of lines) {
    const product = byId(l.id)
    if (!product) continue
    const lineTotal = product.price * l.qty
    subtotal += lineTotal
    items.push({ product, qty: l.qty, lineTotal })
  }
  const delivery = items.length ? deliveryFor(subtotal) : 0
  return { items, subtotal, delivery, total: subtotal + delivery }
}
