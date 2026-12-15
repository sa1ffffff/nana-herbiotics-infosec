import { useEffect } from 'react'
import { useAuth } from '../store/auth'
import { useOrders } from '../store/orders'
import { FIREBASE_CONFIGURED } from '../firebase'
import { exportOrdersToCsv } from '../lib/export-orders'

const pkr = (n: number) => 'Rs ' + Number(n).toLocaleString('en-PK')

export function Admin() {
  const { user, isAdmin, ready, signInGoogle, signOutUser } = useAuth()
  const { orders, status, load } = useOrders()

  useEffect(() => { if (isAdmin) load() }, [isAdmin, load])

  if (!FIREBASE_CONFIGURED) {
    return <section className="admin"><div className="wrap"><div className="banner">Configure Firebase (.env) to use the admin dashboard.</div></div></section>
  }

  if (!ready) {
    return <section className="admin"><div className="wrap"><p className="muted">Loading…</p></div></section>
  }

  if (!user) {
    return (
      <section className="admin">
        <div className="wrap">
          <div className="panel center" style={{ maxWidth: 420, margin: '40px auto' }}>
            <h2 style={{ color: 'var(--green)' }}>Admin sign in</h2>
            <p className="muted">Owner access only. Sign in with the authorised Google account.</p>
            <button className="cta" onClick={() => signInGoogle().catch(() => {})}>Continue with Google</button>
          </div>
        </div>
      </section>
    )
  }

  if (!isAdmin) {
    return (
      <section className="admin">
        <div className="wrap">
          <div className="panel center" style={{ maxWidth: 480, margin: '40px auto' }}>
            <h2 className="danger">Not authorised</h2>
            <p className="muted">
              {user.email} is signed in but is not an admin. Orders are not visible to this account.
            </p>
            <button className="link-btn ghost" style={{ color: 'var(--green)', borderColor: 'var(--line)' }} onClick={() => signOutUser()}>Sign out</button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="admin">
      <div className="wrap">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0' }}>
          <h2 style={{ color: 'var(--green)', margin: 0 }}>Orders</h2>
          <span className="tag">{orders.length} total</span>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <button className="link-btn" onClick={() => exportOrdersToCsv(orders)}>Export CSV</button>
            <button className="link-btn ghost" style={{ color: 'var(--green)', borderColor: 'var(--line)' }} onClick={() => signOutUser()}>Sign out ({user.email})</button>
          </div>
        </div>

        <div className="panel">
          {status === 'loading' && <p className="muted">Loading orders…</p>}
          {status === 'error' && <p className="danger">Could not load orders (permission denied or network).</p>}
          {status === 'ready' && orders.length === 0 && <p className="muted">No orders yet.</p>}
          {orders.length > 0 && (
            <table>
              <thead>
                <tr><th>Ref</th><th>Customer</th><th>Phone</th><th>City / Address</th><th>Items</th><th>Total</th></tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.orderId}>
                    <td className="muted">{o.orderId?.slice(0, 6)}</td>
                    <td>{o.customerName}</td>
                    <td>{o.customerPhone}</td>
                    <td>{o.city}<br /><span className="muted">{o.address}</span></td>
                    <td>{o.items?.map((i) => `${i.qty}× ${i.name}`).join(', ')}</td>
                    <td><b>{pkr(o.total)}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  )
}
