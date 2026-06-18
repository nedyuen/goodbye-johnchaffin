import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { relativeTime } from '../lib/utils'

const EDGE_FUNCTION_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/verify-pin`
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

function PrivateMessageCard({ msg }) {
  return (
    <div
      className={`bg-white rounded-lg shadow-sm overflow-hidden ${
        msg.is_private ? 'ring-2 ring-gold/60' : ''
      }`}
    >
      <div className={`h-1 ${msg.is_private ? 'bg-gold' : 'bg-navy'}`} aria-hidden="true" />
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <p className="font-body font-semibold text-ink">{msg.name}</p>
            {msg.team_relationship && (
              <span className="inline-block font-body text-xs text-navy bg-chalk px-2 py-0.5 rounded-full mt-0.5">
                {msg.team_relationship}
              </span>
            )}
            {msg.is_private && (
              <span className="inline-flex items-center gap-1 font-display text-xs uppercase tracking-wider text-gold bg-navy px-2 py-0.5 rounded-full mt-0.5 ml-1">
                🔒 Private
              </span>
            )}
          </div>
          <p className="font-body text-xs text-ink/40 shrink-0 mt-0.5">{relativeTime(msg.created_at)}</p>
        </div>

        {msg.message && (
          <p className="font-body text-sm text-ink/80 leading-relaxed mb-3 whitespace-pre-wrap">{msg.message}</p>
        )}

        {msg.fun_question_answer && (
          <div className="bg-chalk rounded p-3 border-l-4 border-gold mb-3">
            {msg.fun_question_text && (
              <p className="font-body text-xs font-semibold text-navy mb-1 italic">
                {msg.fun_question_text}
              </p>
            )}
            <p className="font-body text-sm text-ink/80">{msg.fun_question_answer}</p>
          </div>
        )}

        <div className="flex gap-3 mt-2 font-body text-xs text-ink/40">
          <span>❤️ {msg.heart_count || 0}</span>
          <span>👏 {msg.applause_count || 0}</span>
          <span>😂 {msg.laugh_count || 0}</span>
        </div>
      </div>
    </div>
  )
}

function Lightbox({ photo, onClose }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 bg-navy-deep/90 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={photo.caption || 'Photo'}
    >
      <div className="relative max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="absolute -top-10 right-0 text-white/70 hover:text-white font-body text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-white rounded"
        >
          ✕ Close
        </button>
        <img
          src={photo.image_url}
          alt={photo.caption || `Photo by ${photo.uploader_name}`}
          className="w-full rounded-lg object-contain max-h-[75vh]"
        />
        <div className="mt-3 text-center">
          {photo.caption && (
            <p className="font-body text-white text-sm">{photo.caption}</p>
          )}
          <div className="flex items-center justify-center gap-2 mt-1">
            <p className="font-body text-white/50 text-xs">Shared by {photo.uploader_name}</p>
            {photo.is_private && (
              <span className="font-display text-xs uppercase tracking-wider text-gold bg-navy px-2 py-0.5 rounded-full">
                🔒 Private
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function JohnView() {
  const [pin, setPin] = useState('')
  const [messages, setMessages] = useState(null)
  const [photos, setPhotos] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('newest')
  const [photoFilter, setPhotoFilter] = useState('all')
  const [lightbox, setLightbox] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch(EDGE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ pin }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        setError(body.error || 'Incorrect PIN. Please try again.')
        setLoading(false)
        return
      }
      const data = await res.json()
      setMessages(data.messages || [])
      setPhotos(data.photos || [])
    } catch {
      setError('Network error. Please try again.')
    }
    setLoading(false)
  }

  if (messages === null) {
    return (
      <main className="min-h-screen bg-white flex items-center justify-center px-4 pt-14">
        <div className="w-full max-w-sm">
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="h-2 bg-navy" aria-hidden="true" />
            <div className="p-8">
              <h1 className="font-display font-bold text-2xl uppercase tracking-widest2 text-navy text-center mb-2">
                John's View
              </h1>
              <p className="font-body text-ink/60 text-sm text-center mb-6">
                Enter your PIN to see all messages and photos, including private ones.
              </p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter PIN"
                  autoComplete="current-password"
                  className="w-full border border-navy/20 rounded px-4 py-3 font-body text-ink text-center text-xl tracking-widest focus:outline-none focus:ring-2 focus:ring-navy"
                />
                {error && (
                  <p role="alert" className="font-body text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2 text-center">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={loading || !pin}
                  className="w-full font-display font-bold text-sm uppercase tracking-wider bg-navy text-white py-3 rounded hover:bg-navy-light transition-colors disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy"
                >
                  {loading ? 'Checking…' : 'Enter'}
                </button>
              </form>
              <div className="mt-6 text-center">
                <Link
                  to="/"
                  className="font-body text-sm text-navy/50 hover:text-navy transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy rounded"
                >
                  ← Back to tribute site
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    )
  }

  const filteredMessages =
    filter === 'private' ? messages.filter((m) => m.is_private) : messages

  const sortedMessages = [...filteredMessages].sort((a, b) => {
    if (sort === 'newest') return new Date(b.created_at) - new Date(a.created_at)
    return new Date(a.created_at) - new Date(b.created_at)
  })

  const filteredPhotos =
    photoFilter === 'private' ? photos.filter((p) => p.is_private) : photos

  return (
    <main className="min-h-screen bg-chalk pt-14">
      <div className="max-w-4xl mx-auto px-4 py-12">

        {/* Messages section */}
        <div className="text-center mb-10">
          <h1 className="font-display font-bold text-4xl uppercase tracking-widest2 text-navy mb-2">
            All Messages
          </h1>
          <p className="font-body text-ink/60">
            {messages.length} message{messages.length !== 1 ? 's' : ''} total
            {' · '}
            {messages.filter((m) => m.is_private).length} private
          </p>
        </div>

        <div className="flex flex-wrap gap-3 justify-between mb-8">
          <div className="flex gap-2">
            {['all', 'private'].map((opt) => (
              <button
                key={opt}
                onClick={() => setFilter(opt)}
                className={`font-display text-xs uppercase tracking-wider px-4 py-1.5 rounded-full border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy ${
                  filter === opt
                    ? 'bg-navy text-white border-navy'
                    : 'bg-white text-navy border-navy/30 hover:border-navy'
                }`}
              >
                {opt === 'all' ? 'All' : '🔒 Private only'}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            {['newest', 'oldest'].map((opt) => (
              <button
                key={opt}
                onClick={() => setSort(opt)}
                className={`font-display text-xs uppercase tracking-wider px-4 py-1.5 rounded-full border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy ${
                  sort === opt
                    ? 'bg-navy text-white border-navy'
                    : 'bg-white text-navy border-navy/30 hover:border-navy'
                }`}
              >
                {opt === 'newest' ? 'Newest first' : 'Oldest first'}
              </button>
            ))}
          </div>
        </div>

        {sortedMessages.length === 0 ? (
          <p className="text-center font-body text-ink/50 py-12">No messages match this filter.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sortedMessages.map((msg) => (
              <PrivateMessageCard key={msg.id} msg={msg} />
            ))}
          </div>
        )}

        {/* Photos section */}
        {photos.length > 0 && (
          <div className="mt-16">
            <div className="text-center mb-8">
              <h2 className="font-display font-bold text-3xl uppercase tracking-widest2 text-navy mb-2">
                All Photos
              </h2>
              <p className="font-body text-ink/60">
                {photos.length} photo{photos.length !== 1 ? 's' : ''} total
                {' · '}
                {photos.filter((p) => p.is_private).length} private
              </p>
            </div>

            <div className="flex gap-2 mb-6">
              {['all', 'private'].map((opt) => (
                <button
                  key={opt}
                  onClick={() => setPhotoFilter(opt)}
                  className={`font-display text-xs uppercase tracking-wider px-4 py-1.5 rounded-full border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy ${
                    photoFilter === opt
                      ? 'bg-navy text-white border-navy'
                      : 'bg-white text-navy border-navy/30 hover:border-navy'
                  }`}
                >
                  {opt === 'all' ? 'All' : '🔒 Private only'}
                </button>
              ))}
            </div>

            <div className="columns-2 sm:columns-3 gap-3 space-y-3">
              {filteredPhotos.map((photo) => (
                <button
                  key={photo.id}
                  onClick={() => setLightbox(photo)}
                  className="relative block w-full rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy break-inside-avoid group"
                  aria-label={photo.caption || `Photo by ${photo.uploader_name}`}
                >
                  {photo.is_private && (
                    <span className="absolute top-2 right-2 z-10 font-display text-[10px] uppercase tracking-wider text-gold bg-navy px-2 py-0.5 rounded-full">
                      🔒 Private
                    </span>
                  )}
                  <img
                    src={photo.image_url}
                    alt={photo.caption || `Photo by ${photo.uploader_name}`}
                    className="w-full object-cover group-hover:scale-[1.02] transition-transform motion-safe:transition-transform"
                    loading="lazy"
                  />
                  <div className="bg-white px-3 py-2">
                    {photo.caption && (
                      <p className="font-body text-xs text-ink/80 line-clamp-2">{photo.caption}</p>
                    )}
                    <p className="font-body text-xs text-ink/40 mt-0.5">{photo.uploader_name}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="text-center mt-10">
          <Link
            to="/"
            className="font-body text-sm text-navy/50 hover:text-navy transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy rounded"
          >
            ← Back to tribute site
          </Link>
        </div>
      </div>

      {lightbox && <Lightbox photo={lightbox} onClose={() => setLightbox(null)} />}
    </main>
  )
}
