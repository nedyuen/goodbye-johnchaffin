import Countdown from './Countdown'

export default function Hero({ deadline, messageCount }) {
  const scrollTo = (id) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="relative overflow-hidden bg-white pt-32 pb-20">
      {/* Faint pitch-line texture */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'repeating-linear-gradient(180deg, transparent, transparent 38px, rgba(10,28,86,0.04) 38px, rgba(10,28,86,0.04) 40px)',
        }}
      />

      <div className="relative max-w-3xl mx-auto px-4 text-center">
        {/* Circular photo with concentric rings */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            {/* outer ring */}
            <div className="absolute inset-0 rounded-full border-2 border-navy/20 scale-[1.12]" aria-hidden="true" />
            {/* inner ring */}
            <div className="absolute inset-0 rounded-full border border-navy/30 scale-[1.06]" aria-hidden="true" />
            <div className="w-40 h-40 rounded-full bg-chalk border-4 border-navy overflow-hidden flex items-center justify-center">
              <img src="/john.jpg" alt="John Chaffin" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>

        <h1 className="font-display font-bold text-5xl md:text-6xl uppercase tracking-widest2 text-navy mb-3">
          Farewell, John!
        </h1>
        <p className="font-body text-ink/70 text-lg mb-6 max-w-xl mx-auto">
          John Chaffin is moving on to his next great adventure. Leave a message, answer a question, or share a photo — let's give him a send-off to remember.
        </p>

        <div className="flex justify-center mb-8">
          <Countdown deadline={deadline} />
        </div>

        <div className="flex flex-wrap gap-3 justify-center">
          <button
            onClick={() => scrollTo('leave-something')}
            className="font-display font-bold text-sm uppercase tracking-wider bg-navy text-white px-6 py-3 rounded hover:bg-navy-light transition-all shadow hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy"
          >
            Write a Note
          </button>
          <button
            onClick={() => scrollTo('wall')}
            className="font-display font-bold text-sm uppercase tracking-wider border-2 border-navy text-navy px-6 py-3 rounded hover:bg-chalk transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy"
          >
            View the Wall
          </button>
        </div>
      </div>
    </section>
  )
}
