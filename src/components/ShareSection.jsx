import { useState } from 'react'
import SectionTitle from './SectionTitle'
import { copyToClipboard } from '../lib/utils'

export default function ShareSection({ deadline }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await copyToClipboard(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // fallback: select the URL
    }
  }

  const deadlineStr = deadline
    ? new Date(deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'soon'

  const mailtoBody = encodeURIComponent(
    `Hi,\n\nI wanted to let you know about a farewell tribute site for John Chaffin — a chance to leave him a message, answer a fun question, or share a photo.\n\nYou can leave a public message that everyone sees, or a private one that only John will read.\n\nVisit the site here: ${window.location.origin}\n\nDeadline: ${deadlineStr}\n\nHope you can add something!\n`
  )
  const mailtoHref = `mailto:?subject=${encodeURIComponent("Let's send off John Chaffin!")}&body=${mailtoBody}`

  return (
    <section id="share" className="py-16 bg-navy">
      <div className="max-w-2xl mx-auto px-4 text-center">
        <h2 className="font-display font-bold text-3xl md:text-4xl uppercase tracking-widest2 text-white mb-2">
          Spread the Word
        </h2>
        <p className="font-body text-white/60 mb-8">
          Know someone who should leave John a message? Share the link.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={handleCopy}
            className="relative font-display font-bold text-sm uppercase tracking-wider bg-gold text-navy-deep px-6 py-3 rounded hover:bg-gold-light transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            {copied ? '✓ Copied!' : 'Copy Tribute Link'}
          </button>
          <a
            href={mailtoHref}
            className="font-display font-bold text-sm uppercase tracking-wider border-2 border-white text-white px-6 py-3 rounded hover:bg-white/10 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            Email Teammates
          </a>
        </div>
      </div>
    </section>
  )
}
