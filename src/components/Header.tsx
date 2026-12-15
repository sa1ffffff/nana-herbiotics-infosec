import { useCart } from '../store/cart'

export function Header() {
  const count = useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0))
  const setOpen = useCart((s) => s.setOpen)
  return (
    <header className="header">
      <div className="wrap">
        <a className="brand" href="#" style={{ textDecoration: 'none' }}>
          <span className="crest">NH</span>
          <span>
            Nana Herbiotics
            <small>ROOTED IN NATURE</small>
          </span>
        </a>
        <nav className="nav">
          <a href="#shop">Shop</a>
          <a href="#reviews">Reviews</a>
          <a href="#admin">Admin</a>
          <button className="cart-btn" onClick={() => setOpen(true)}>
            Cart{count ? ` · ${count}` : ''}
          </button>
        </nav>
      </div>
    </header>
  )
}
