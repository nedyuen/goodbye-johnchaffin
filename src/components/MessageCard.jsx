import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { relativeTime } from '../lib/utils'

const REACTIONS = [
  { key: 'heart_count', emoji: '❤️', label: 'Heart' },
  { key: 'applause_count', emoji: '👏', label: 'Applause' },
  { key: 'laugh_count', emoji: '😂', label: 'Laugh' },
]

export default function MessageCard({ msg, onReact }) {
  const [reacting, setReacting] = useState(null)

  const handleReact = async (reactionKey) => {
    if (reacting) return
    setReacting(reactionKey)
    const reactionName = reactionKey.replace('_count', '')
    await supabase.rpc('increment_reaction', {
      p_message_id: msg.id,
      p_reaction: reactionName,
    })
    onReact?.(msg.id, reactionKey)
    setReacting(null)
  }

  if (msg.is_private) {
    return (
      <div className="bg-white rounded-lg border-2 border-dashed border-navy/20 p-5 flex items-center gap-3">
        <span className="text-2xl" aria-hidden="true">🔒</span>
        <div>
          <p className="font-body text-sm text-ink/50">
            <span className="font-semibold text-ink/70">{msg.display_name || 'Someone'}</span>{' '}
            left a private message for John ❤️
          </p>
          <p className="font-body text-xs text-ink/30 mt-0.5">{relativeTime(msg.created_at)}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow motion-safe:transition-shadow group">
      <div className="h-1 bg-navy" aria-hidden="true" />
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <p className="font-body font-semibold text-ink">{msg.display_name || msg.name}</p>
            {msg.team_relationship && (
              <span className="inline-block font-body text-xs text-navy bg-chalk px-2 py-0.5 rounded-full mt-0.5">
                {msg.team_relationship}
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

        <div className="flex gap-2 mt-2">
          {REACTIONS.map(({ key, emoji, label }) => (
            <button
              key={key}
              onClick={() => handleReact(key)}
              disabled={!!reacting}
              aria-label={`${label}: ${msg[key] || 0}`}
              className="flex items-center gap-1 font-body text-xs text-ink/50 hover:text-ink bg-chalk hover:bg-chalk/80 px-2 py-1 rounded-full transition-colors disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy"
            >
              <span>{emoji}</span>
              <span>{msg[key] || 0}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
