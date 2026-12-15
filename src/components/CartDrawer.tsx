import { useState } from 'react'
import { useCart, priceCart } from '../store/cart'
import { useOrders, type CustomerDetails } from '../store/orders'

const pkr = (n: number) => 'Rs ' + n.toLocaleString('en-PK')

const EMPTY: CustomerDetails = {
  customerName: '', customerPhone: '', customerEmail: '', city: '', address: '', notes: '',
}

export function CartDrawer() {
  const { lines, open, setOpen, setQty, remove, clear } = useCart()
  const placeOrder = useOrders((s) => s.placeOrder)
  const [form, setForm] = useState<CustomerDetails>(EMPTY)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  if (!open) return null
  const { items, subtotal, delivery, total } = priceCart(lines)
  const set = (k: keyof CustomerDetails) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const valid = form.customerName.trim() && /^03\d{2}\d{7}$/.test(form.customerPhone.replace(/\D/g, '')) && form.address.trim() && form.city.trim() && items.length

  const checkout = async () => {
    setBusy(true); setErr(null)
    try {
      const id = await placeOrder(form, lines)
      setDone(id)
      clear()
    } catch (e) {
      setErr('Could not place the order: ' + ((e as Error).message || 'permission denied'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="scrim" onClick={() => setOpen(false)} />
      <aside className="drawer">
        <header>
          <b>Your Cart</b>
          <button className="link-btn ghost" onClick={() => setOpen(false)}>Close</button>
        </header>

        {done ? (
          <div className="items center">
            <div style={{ fontSize: 42 }}>✅</div>
            <h3 className="ok">Order placed</h3>
            <p className="muted">Order ref <code>{done}</code>. We’ll confirm on WhatsApp shortly.</p>
            <button className="cta" onClick={() => { setDone(null); setOpen(false) }}>Continue shopping</button>
          </div>
        ) : (
          <>
            <div className="items">
              {items.length === 0 && <p className="muted">Your cart is empty.</p>}
              {items.map(({ product, qty, lineTotal }) => (
                <div className="line" key={product.id}>
                  <div style={{ fontSize: 26 }}>{product.emoji}</div>
                  <div className="n">
                    <b>{product.name}</b>
                    <span>{product.size} · {pkr(product.price)}</span>
                  </div>
                  <div className="qty">
                    <button onClick={() => setQty(product.id, qty - 1)}>−</button>
                    <span>{qty}</span>
                    <button onClick={() => setQty(product.id, qty + 1)}>+</button>
                  </div>
                  <div style={{ width: 70, textAlign: 'right' }}>{pkr(lineTotal)}</div>
                  <button className="link-btn ghost" style={{ color: 'var(--danger)', borderColor: 'var(--line)' }} onClick={() => remove(product.id)}>×</button>
                </div>
              ))}
            </div>

            {items.length > 0 && (
              <div className="summary">
                <div className="row"><span>Subtotal</span><span>{pkr(subtotal)}</span></div>
                <div className="row"><span>Delivery</span><span>{delivery === 0 ? 'Free' : pkr(delivery)}</span></div>
                <div className="row total"><span>Total</span><span>{pkr(total)}</span></div>
                <div className="sp" />
                <div className="field"><label>Full name</label><input value={form.customerName} onChange={set('customerName')} placeholder="Your name" /></div>
                <div className="field"><label>Phone (03XX-XXXXXXX)</label><input value={form.customerPhone} onChange={set('customerPhone')} placeholder="03001234567" /></div>
                <div className="field"><label>Email (optional)</label><input value={form.customerEmail} onChange={set('customerEmail')} placeholder="you@email.com" /></div>
                <div className="field"><label>City</label><input value={form.city} onChange={set('city')} placeholder="Islamabad" /></div>
                <div className="field"><label>Delivery address</label><textarea value={form.address} onChange={set('address')} rows={2} placeholder="House, street, area" /></div>
                <div className="field"><label>Notes (optional)</label><input value={form.notes} onChange={set('notes')} placeholder="Soap design, landmark…" /></div>
                {err && <p className="danger" style={{ fontSize: 13 }}>{err}</p>}
                <button className="cta" disabled={!valid || busy} onClick={checkout}>
                  {busy ? 'Placing…' : `Place COD order · ${pkr(total)}`}
                </button>
              </div>
            )}
          </>
        )}
      </aside>
    </>
  )
}
