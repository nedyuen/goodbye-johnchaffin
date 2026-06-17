import { daysRemaining } from '../lib/utils'

export default function Countdown({ deadline }) {
  const days = daysRemaining(deadline)

  if (days === null) return null

  const closed = days === 0

  return (
    <div className="inline-flex items-center gap-3 bg-navy rounded-full px-5 py-2.5 shadow-lg motion-safe:animate-none">
      {closed ? (
        <span className="font-display font-bold text-sm uppercase tracking-wider text-white/80">
          Collection Closed
        </span>
      ) : (
        <>
          <span className="font-display font-bold text-gold text-3xl leading-none tabular-nums">
            {days}
          </span>
          <div className="flex flex-col leading-tight">
            <span className="font-display text-white text-xs uppercase tracking-wider">
              {days === 1 ? 'Day' : 'Days'} Left
            </span>
            <span className="font-display text-white/50 text-[10px] uppercase tracking-wider">
              Collecting Messages
            </span>
          </div>
        </>
      )}
    </div>
  )
}
