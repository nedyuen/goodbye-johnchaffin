import { Link, useLocation } from 'react-router-dom'

export default function Header() {
  const location = useLocation()
  const isHome = location.pathname === '/'

  const scrollTo = (id) => {
    if (!isHome) return
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur border-b border-navy/10 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="font-display font-bold text-navy text-xl uppercase tracking-widest2">
          Farewell, John
        </Link>
        {isHome && (
          <nav className="flex items-center gap-4">
            <button
              onClick={() => scrollTo('share')}
              className="font-display text-sm uppercase tracking-wider text-navy hover:text-navy-light transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy rounded"
            >
              Share
            </button>
            <button
              onClick={() => scrollTo('leave-something')}
              className="font-display text-sm uppercase tracking-wider bg-navy text-white px-4 py-1.5 rounded hover:bg-navy-light transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy"
            >
              Add Tribute
            </button>
          </nav>
        )}
      </div>
    </header>
  )
}
