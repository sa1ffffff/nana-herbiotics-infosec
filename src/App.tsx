import { useEffect, useState } from 'react'
import { useAuth } from './store/auth'
import { FIREBASE_CONFIGURED } from './firebase'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Catalogue } from './components/Catalogue'
import { Reviews } from './components/Reviews'
import { CartDrawer } from './components/CartDrawer'
import { Admin } from './components/Admin'

export function App() {
  const init = useAuth((s) => s.init)
  const [route, setRoute] = useState<string>(() => location.hash)

  useEffect(() => { init() }, [init])
  useEffect(() => {
    const onHash = () => setRoute(location.hash)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const isAdminRoute = route.startsWith('#admin')

  return (
    <>
      <Header />
      {!FIREBASE_CONFIGURED && (
        <div className="wrap">
          <div className="banner">
            ⚠️ Firebase is not configured. Copy <code>.env.example</code> to <code>.env</code> and fill in your
            Firebase web config, then restart <code>npm run dev</code>. Cart and admin work, but orders won’t be saved.
          </div>
        </div>
      )}
      {isAdminRoute ? (
        <Admin />
      ) : (
        <main>
          <Hero />
          <Catalogue />
          <Reviews />
        </main>
      )}
      <footer className="footer">
        <div className="wrap">
          Nana Herbiotics · Botanical Care, Naturally · Est. 2026 · Cash on Delivery across Pakistan<br />
          nanaherbiotics@gmail.com · 0330-7072774
          <div className="sp" />
          <span className="muted">Infosec demo build. Backend: Firebase (Firestore + Auth).</span>
        </div>
      </footer>
      <CartDrawer />
    </>
  )
}
