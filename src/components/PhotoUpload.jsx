import { useState, useRef } from 'react'
import { supabase } from '../lib/supabase'

export default function PhotoUpload({ closed }) {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [uploaderName, setUploaderName] = useState('')
  const [caption, setCaption] = useState('')
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef(null)

  const handleFile = (f) => {
    if (!f || !f.type.startsWith('image/')) {
      setError('Please select an image file.')
      return
    }
    setFile(f)
    setError('')
    const reader = new FileReader()
    reader.onload = (e) => setPreview(e.target.result)
    reader.readAsDataURL(f)
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    handleFile(f)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!file) { setError('Please choose a photo.'); return }
    if (!uploaderName.trim()) { setError('Please enter your name.'); return }
    if (!consent) { setError('Please confirm you have the right to share this photo.'); return }

    setUploading(true)
    const ext = file.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

    const { error: uploadErr } = await supabase.storage
      .from('memory-wall-photos')
      .upload(fileName, file, { contentType: file.type, upsert: false })

    if (uploadErr) {
      setUploading(false)
      setError('Upload failed. Please try again.')
      return
    }

    const { data: urlData } = supabase.storage.from('memory-wall-photos').getPublicUrl(fileName)
    const imageUrl = urlData.publicUrl

    const { error: dbErr } = await supabase.from('photos').insert({
      uploader_name: uploaderName.trim(),
      image_url: imageUrl,
      caption: caption.trim() || null,
    })

    setUploading(false)
    if (dbErr) {
      setError('Could not save photo. Please try again.')
      return
    }
    setSubmitted(true)
  }

  if (closed) {
    return (
      <p className="font-body text-ink/60 text-center py-8">
        The collection has closed — no more photos can be added.
      </p>
    )
  }

  if (submitted) {
    return (
      <div className="text-center py-8">
        <p className="font-display font-bold text-2xl uppercase tracking-wider text-navy mb-2">Photo added!</p>
        <p className="font-body text-ink/70">It will appear in the memory wall shortly.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div
        role="button"
        tabIndex={0}
        aria-label="Click or drag to upload a photo"
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy ${
          dragging ? 'border-navy bg-chalk' : 'border-navy/30 hover:border-navy hover:bg-chalk/50'
        }`}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        {preview ? (
          <img src={preview} alt="Preview" className="max-h-40 mx-auto rounded object-contain" />
        ) : (
          <>
            <p className="font-display text-sm uppercase tracking-wider text-navy/60 mb-1">
              Drag & drop or click to choose
            </p>
            <p className="font-body text-xs text-ink/40">JPG, PNG, GIF, WebP</p>
          </>
        )}
        {file && (
          <p className="font-body text-xs text-ink/50 mt-2 truncate">{file.name}</p>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>

      <div>
        <label className="block font-body text-sm font-medium text-ink mb-1">
          Your name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={uploaderName}
          onChange={(e) => setUploaderName(e.target.value)}
          className="w-full border border-navy/20 rounded px-3 py-2 font-body text-ink focus:outline-none focus:ring-2 focus:ring-navy"
          placeholder="e.g. Sarah"
        />
      </div>

      <div>
        <label className="block font-body text-sm font-medium text-ink mb-1">
          Caption <span className="text-ink/40 font-normal">(optional)</span>
        </label>
        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          className="w-full border border-navy/20 rounded px-3 py-2 font-body text-ink focus:outline-none focus:ring-2 focus:ring-navy"
          placeholder="What's happening here?"
        />
      </div>

      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 accent-navy h-4 w-4 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy"
        />
        <span className="font-body text-sm text-ink/70">
          I have the right to share this photo.
        </span>
      </label>

      {error && (
        <p role="alert" className="font-body text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={uploading}
        className="w-full font-display font-bold text-sm uppercase tracking-wider bg-navy text-white py-3 rounded hover:bg-navy-light transition-colors disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy"
      >
        {uploading ? 'Uploading…' : 'Share Photo'}
      </button>
    </form>
  )
}
