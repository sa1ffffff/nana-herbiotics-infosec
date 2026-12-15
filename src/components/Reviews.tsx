import { useEffect, useState } from 'react'
import { useReviews } from '../store/reviews'

const stars = (n: number) => '★★★★★☆☆☆☆☆'.slice(5 - n, 10 - n)

export function Reviews() {
  const { reviews, load, submit } = useReviews()
  const [name, setName] = useState('')
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [sent, setSent] = useState(false)

  useEffect(() => { load() }, [load])

  const send = async () => {
    if (!name.trim() || !text.trim()) return
    await submit(name, rating, text)
    setSent(true); setName(''); setText(''); setRating(5)
  }

  return (
    <section className="reviews" id="reviews">
      <div className="wrap">
        <div className="sec-head">
          <h2>What customers say</h2>
          <p>Reviews are published after a quick check by our team.</p>
        </div>

        {reviews.length === 0 ? (
          <p className="center muted">No published reviews yet — be the first.</p>
        ) : (
          <div className="rev-grid">
            {reviews.map((r) => (
              <div className="rev" key={r.reviewId}>
                <div className="stars">{stars(r.rating)}</div>
                <b>{r.name}</b>
                <p>{r.text}</p>
              </div>
            ))}
          </div>
        )}

        <div className="rev-form">
          <h3 style={{ marginTop: 0, color: 'var(--green)' }}>Leave a review</h3>
          {sent && <p className="ok">Thanks! Your review was submitted for moderation.</p>}
          <div className="field"><label>Name</label><input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="field">
            <label>Rating</label>
            <select value={rating} onChange={(e) => setRating(Number(e.target.value))} style={{ padding: 8, borderRadius: 8, border: '1px solid var(--line)' }}>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}
            </select>
          </div>
          <div className="field"><label>Your review</label><textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} /></div>
          <button className="cta" style={{ maxWidth: 220 }} onClick={send}>Submit review</button>
        </div>
      </div>
    </section>
  )
}
