import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-navy-deep text-white py-10 mt-16">
      <div className="max-w-6xl mx-auto px-4 text-center">
        <p className="font-display font-bold text-2xl uppercase tracking-widest2 text-gold mb-1">
          Farewell, John!
        </p>
        <p className="font-body text-white/60 text-sm mb-4">
          All the best on your next adventure.
        </p>
        <Link
          to="/john"
          className="font-body text-white/40 hover:text-gold-light text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold rounded"
        >
          John's private view →
        </Link>
      </div>
    </footer>
  )
}
