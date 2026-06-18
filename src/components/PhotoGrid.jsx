import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import SectionTitle from './SectionTitle'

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
      <div
        className="relative max-w-3xl w-full"
        onClick={(e) => e.stopPropagation()}
      >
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
        {(photo.caption || photo.uploader_name) && (
          <div className="mt-3 text-center">
            {photo.caption && (
              <p className="font-body text-white text-sm">{photo.caption}</p>
            )}
            <p className="font-body text-white/50 text-xs mt-1">
              Shared by {photo.uploader_name}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function PhotoGrid() {
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [lightbox, setLightbox] = useState(null)

  useEffect(() => {
    supabase
      .from('photos')
      .select('*')
      .eq('is_private', false)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setPhotos(data || [])
        setLoading(false)
      })
  }, [])

  if (loading) return null
  if (photos.length === 0) return null

  return (
    <section id="photos" className="py-16 bg-chalk">
      <div className="max-w-6xl mx-auto px-4">
        <SectionTitle subtitle="Moments worth keeping.">Memory Wall</SectionTitle>
        <div className="columns-2 sm:columns-3 lg:columns-4 gap-3 space-y-3">
          {photos.map((photo) => (
            <button
              key={photo.id}
              onClick={() => setLightbox(photo)}
              className="block w-full rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy break-inside-avoid group"
              aria-label={photo.caption || `Photo by ${photo.uploader_name}`}
            >
              <img
                src={photo.image_url}
                alt={photo.caption || `Photo by ${photo.uploader_name}`}
                className="w-full object-cover group-hover:scale-[1.02] transition-transform motion-safe:transition-transform"
                loading="lazy"
              />
              {(photo.caption || photo.uploader_name) && (
                <div className="bg-white px-3 py-2">
                  {photo.caption && (
                    <p className="font-body text-xs text-ink/80 line-clamp-2">{photo.caption}</p>
                  )}
                  <p className="font-body text-xs text-ink/40 mt-0.5">{photo.uploader_name}</p>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
      {lightbox && <Lightbox photo={lightbox} onClose={() => setLightbox(null)} />}
    </section>
  )
}
