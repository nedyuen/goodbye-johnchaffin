import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import MessageCard from './MessageCard'
import SectionTitle from './SectionTitle'

const PAGE_SIZE = 12

export default function MessageWall() {
  const [messages, setMessages] = useState([])
  const [total, setTotal] = useState(0)
  const [showing, setShowing] = useState(PAGE_SIZE)
  const [sort, setSort] = useState('newest')
  const [teamFilter, setTeamFilter] = useState('all')
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchMessages = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('messages_public_feed')
      .select('*', { count: 'exact' })

    if (teamFilter !== 'all') {
      query = query.eq('team_relationship', teamFilter)
    }

    if (sort === 'newest') {
      query = query.order('created_at', { ascending: false })
    } else if (sort === 'oldest') {
      query = query.order('created_at', { ascending: true })
    }
    // "most loved" sort is applied client-side after fetch

    const { data, count } = await query
    setTotal(count || 0)

    let sorted = data || []
    if (sort === 'loved') {
      sorted = [...sorted].sort(
        (a, b) =>
          (b.heart_count + b.applause_count + b.laugh_count) -
          (a.heart_count + a.applause_count + a.laugh_count)
      )
    }
    setMessages(sorted)
    setLoading(false)
  }, [sort, teamFilter])

  const fetchTeams = useCallback(async () => {
    const { data } = await supabase
      .from('messages_public_feed')
      .select('team_relationship')
      .not('team_relationship', 'is', null)
      .neq('team_relationship', '')
    const unique = [...new Set((data || []).map((r) => r.team_relationship))].sort()
    setTeams(unique)
  }, [])

  useEffect(() => {
    fetchMessages()
  }, [fetchMessages])

  useEffect(() => {
    fetchTeams()
  }, [fetchTeams])

  const handleReact = (msgId, reactionKey) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, [reactionKey]: (m[reactionKey] || 0) + 1 } : m))
    )
  }

  const visible = messages.slice(0, showing)

  return (
    <section id="wall" className="py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4">
        <SectionTitle subtitle={loading ? 'Loading…' : `${total} message${total !== 1 ? 's' : ''} and counting`}>
          The Wall
        </SectionTitle>

        <div className="flex flex-wrap gap-3 justify-between mb-8">
          <div className="flex gap-2 flex-wrap">
            {[
              { value: 'newest', label: 'Newest first' },
              { value: 'oldest', label: 'Oldest first' },
              { value: 'loved', label: 'Most loved' },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => { setSort(opt.value); setShowing(PAGE_SIZE) }}
                className={`font-display text-xs uppercase tracking-wider px-4 py-1.5 rounded-full border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy ${
                  sort === opt.value
                    ? 'bg-navy text-white border-navy'
                    : 'bg-white text-navy border-navy/30 hover:border-navy'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {teams.length > 0 && (
            <select
              value={teamFilter}
              onChange={(e) => { setTeamFilter(e.target.value); setShowing(PAGE_SIZE) }}
              className="font-body text-sm border border-navy/20 rounded px-3 py-1.5 text-ink focus:outline-none focus:ring-2 focus:ring-navy"
            >
              <option value="all">All teams</option>
              {teams.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-chalk animate-pulse rounded-lg h-40" />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <p className="text-center font-body text-ink/50 py-12">No messages yet — be the first!</p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visible.map((msg) => (
                <MessageCard key={msg.id} msg={msg} onReact={handleReact} />
              ))}
            </div>
            {showing < messages.length && (
              <div className="text-center mt-8">
                <button
                  onClick={() => setShowing((s) => s + PAGE_SIZE)}
                  className="font-display text-sm uppercase tracking-wider border-2 border-navy text-navy px-8 py-2.5 rounded hover:bg-chalk transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy"
                >
                  Load more
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
