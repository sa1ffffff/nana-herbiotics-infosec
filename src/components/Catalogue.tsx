import { useState } from 'react'
import { products, CATEGORIES, type Category } from '../data/products'
import { useCart } from '../store/cart'

const pkr = (n: number) => 'Rs ' + n.toLocaleString('en-PK')

export function Catalogue() {
  const [cat, setCat] = useState<Category | 'all'>('all')
  const add = useCart((s) => s.add)
  const list = cat === 'all' ? products : products.filter((p) => p.category === cat)

  return (
    <section id="shop">
      <div className="wrap">
        <div className="sec-head">
          <h2>Our Range</h2>
          <p>Every order is handmade and sent Cash on Delivery.</p>
        </div>
        <div className="cats">
          <button className={`cat ${cat === 'all' ? 'active' : ''}`} onClick={() => setCat('all')}>All</button>
          {CATEGORIES.map((c) => (
            <button key={c.key} className={`cat ${cat === c.key ? 'active' : ''}`} onClick={() => setCat(c.key)}>
              {c.label}
            </button>
          ))}
        </div>
        <div className="grid">
          {list.map((p) => (
            <article className="card" key={p.id}>
              <div className="thumb">{p.emoji}</div>
              <div className="body">
                <h3>{p.name}</h3>
                <div className="size">{p.size}</div>
                <div className="short">{p.short}</div>
                <div className="badges">
                  {p.badges.map((b) => <span className="badge" key={b}>{b}</span>)}
                </div>
                <div className="foot">
                  <span className="price">{pkr(p.price)}</span>
                  <button className="add" onClick={() => add(p.id)}>Add</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
