import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export default function MessageForm({ closed }) {
  const [question, setQuestion] = useState(null)
  const [usedIds, setUsedIds] = useState([])
  const [form, setForm] = useState({
    name: '',
    team_relationship: '',
    message: '',
    fun_question_answer: '',
    is_private: false,
  })
  const [noWorkInfo, setNoWorkInfo] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const fetchQuestion = useCallback(async (exclude = []) => {
    const { data } = await supabase.from('questions').select('id, question_text').eq('is_active', true)
    if (!data || data.length === 0) return
    const pool = data.filter((q) => !exclude.includes(q.id))
    const source = pool.length > 0 ? pool : data
    const pick = source[Math.floor(Math.random() * source.length)]
    setQuestion(pick)
    setUsedIds((prev) => [...prev, pick.id])
  }, [])

  useEffect(() => {
    fetchQuestion([])
  }, [fetchQuestion])

  const reroll = () => fetchQuestion(usedIds)

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.name.trim()) {
      setError('Please enter your name.')
      return
    }
    if (!form.message.trim()) {
      setError('Please write a message for John.')
      return
    }
    if (!noWorkInfo) {
      setError('Please confirm your message contains no work information.')
      return
    }

    setSubmitting(true)
    const payload = {
      name: form.name.trim(),
      team_relationship: form.team_relationship.trim() || null,
      message: form.message.trim(),
      fun_question_id: form.fun_question_answer.trim() && question ? question.id : null,
      fun_question_answer: form.fun_question_answer.trim() || null,
      is_private: form.is_private,
    }

    const { error: dbErr } = await supabase.from('messages').insert(payload)
    setSubmitting(false)
    if (dbErr) {
      setError('Something went wrong. Please try again.')
      return
    }
    setSubmitted(true)
  }

  if (closed) {
    return (
      <p className="font-body text-ink/60 text-center py-8">
        The collection has closed — thank you to everyone who contributed! 🎉
      </p>
    )
  }

  if (submitted) {
    return (
      <div className="text-center py-8">
        <p className="font-display font-bold text-2xl uppercase tracking-wider text-navy mb-2">Thank you!</p>
        <p className="font-body text-ink/70">Your message has been added to the wall.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="bg-amber-50 border border-amber-200 rounded px-3 py-2">
        <p className="font-body text-xs text-amber-800">
          Please leave personal tributes only — do not include any work-related information, client names, or confidential details.
        </p>
      </div>

      <div>
        <label className="block font-body text-sm font-medium text-ink mb-1">
          Your name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={form.name}
          onChange={set('name')}
          className="w-full border border-navy/20 rounded px-3 py-2 font-body text-ink focus:outline-none focus:ring-2 focus:ring-navy"
          placeholder="e.g. Sarah Jones"
        />
      </div>

      <div>
        <label className="block font-body text-sm font-medium text-ink mb-1">
          Team / Relationship <span className="text-ink/40 font-normal">(optional)</span>
        </label>
        <input
          type="text"
          value={form.team_relationship}
          onChange={set('team_relationship')}
          className="w-full border border-navy/20 rounded px-3 py-2 font-body text-ink focus:outline-none focus:ring-2 focus:ring-navy"
          placeholder="e.g. Asia Settlements Team"
        />
      </div>

      <div>
        <label className="block font-body text-sm font-medium text-ink mb-1">
          Your message <span className="text-red-500">*</span>
        </label>
        <textarea
          value={form.message}
          onChange={set('message')}
          rows={4}
          className="w-full border border-navy/20 rounded px-3 py-2 font-body text-ink focus:outline-none focus:ring-2 focus:ring-navy resize-none"
          placeholder="Say something lovely…"
        />
      </div>

      {question && (
        <div className="bg-chalk rounded p-4 border-l-4 border-gold">
          <div className="flex items-start justify-between gap-2 mb-2">
            <p className="font-body text-sm font-semibold text-navy leading-snug flex-1">
              {question.question_text}
            </p>
            <button
              type="button"
              onClick={reroll}
              className="font-body text-xs text-navy/50 hover:text-navy shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy rounded"
              aria-label="Get a different question"
            >
              ↻ Different
            </button>
          </div>
          <textarea
            value={form.fun_question_answer}
            onChange={set('fun_question_answer')}
            rows={2}
            className="w-full border border-navy/20 rounded px-3 py-2 font-body text-ink text-sm focus:outline-none focus:ring-2 focus:ring-navy resize-none bg-white"
            placeholder="Your answer…"
          />
        </div>
      )}

      <div>
        <p className="font-body text-sm font-medium text-ink mb-2">Visibility</p>
        <p className="font-body text-xs text-ink/50 mb-2">
          Choose Public (everyone sees) or Private (only John sees).
        </p>
        <div className="flex gap-3">
          {['public', 'private'].map((opt) => {
            const isPrivate = opt === 'private'
            const selected = form.is_private === isPrivate
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setForm((f) => ({ ...f, is_private: isPrivate }))}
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
          checked={noWorkInfo}
          onChange={(e) => setNoWorkInfo(e.target.checked)}
          className="mt-0.5 accent-navy h-4 w-4 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy"
        />
        <span className="font-body text-sm text-ink/70">
          My message contains no work-related information or confidential details.
        </span>
      </label>

      {error && (
        <p role="alert" className="font-body text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full font-display font-bold text-sm uppercase tracking-wider bg-navy text-white py-3 rounded hover:bg-navy-light transition-colors disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy"
      >
        {submitting ? 'Sending…' : 'Send Message'}
      </button>
    </form>
  )
}
