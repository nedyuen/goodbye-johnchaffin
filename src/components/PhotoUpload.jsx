import { useState, useRef } from 'react'
import { supabase } from '../lib/supabase'

export default function PhotoUpload({ closed }) {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [uploaderName, setUploaderName] = useState('')
  const [caption, setCaption] = useState('')
  const [isPrivate, setIsPrivate] = useState(false)
  const [consent, setConsent] = useState(false)
  const [noWorkInfo, setNoWorkInfo] = useState(false)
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
    handleFile(e.dataTransfer.files[0])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!file) { setError('Please choose a photo.'); return }
    if (!uploaderName.trim()) { setError('Please enter your name.'); return }
    if (!consent) { setError('Please confirm you have the right to share this photo.'); return }
    if (!noWorkInfo) { setError('Please confirm your photo contains no work-related information.'); return }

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
      is_private: isPrivate,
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
      <div className="bg-amber-50 border border-amber-200 rounded px-3 py-2">
        <p className="font-body text-xs text-amber-800">
          Please share personal photos only — do not include any work-related information, documents, or confidential content.
        </p>
      </div>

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
          placeholder="e.g. Sarah Jones"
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

      <div>
        <p className="font-body text-sm font-medium text-ink mb-2">Visibility</p>
        <p className="font-body text-xs text-ink/50 mb-2">
          Choose Public (everyone sees) or Private (only John sees).
        </p>
        <div className="flex gap-3">
          {['public', 'private'].map((opt) => {
            const selected = isPrivate === (opt === 'private')
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setIsPrivate(opt === 'private')}
                className={`flex-1 font-display text-xs uppercase tracking-wider py-2 rounded border-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy ${
                  selected
                    ? 'bg-navy text-white border-navy'
                    : 'bg-white text-navy border-navy/30 hover:border-navy'
                }`}
              >
                {opt === 'public' ? '🌍 Public' : '🔒 Private'}
              </button>
            )
          })}
        </div>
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

      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={noWorkInfo}
          onChange={(e) => setNoWorkInfo(e.target.checked)}
          className="mt-0.5 accent-navy h-4 w-4 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy"
        />
        <span className="font-body text-sm text-ink/70">
          This photo contains no work-related information or confidential details.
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
