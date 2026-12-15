import { PageMeta } from '../components/PageMeta'
import { useState, type FormEvent } from 'react'
import { ArrowUpRight, Mail } from 'lucide-react'
import { site } from '../site.config'

const field =
  'w-full border-0 border-b border-line bg-transparent py-3 text-[15px] text-paper placeholder:text-mute/70 focus:border-accent focus:outline-none'

export default function Contact() {
  const [sent, setSent] = useState(false)

  // No backend: the form opens the visitor's own mail app with everything filled in.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const name = String(f.get('name') ?? '').trim()
    const from = String(f.get('email') ?? '').trim()
    const message = String(f.get('message') ?? '').trim()
    const subject = `Hello from ${name || 'a visitor'}`
    const body = `${message}\n\n— ${name}${from ? ` (${from})` : ''}`
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setSent(true)
  }

  return (
    <div className="page-enter gutter grid gap-12 pb-6 pt-8 md:grid-cols-12 md:pt-14">
      <PageMeta
        title="Contact — anzhu.mov"
        description="For projects, collaborations, conversations, or anything interesting."
        path="/contact"
      />
      <div className="md:col-span-6">
        <p className="mono text-mute">Contact</p>
        <h1 className="mt-2 font-serif text-6xl leading-[0.95] md:text-8xl">Say hello.</h1>
        <p className="mt-6 max-w-sm text-[15px]">{site.contactIntro}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={`mailto:${site.email}`} className="mono inline-flex h-12 items-center gap-2 bg-paper px-5 text-ink transition-colors hover:bg-accent">
            <Mail size={15} strokeWidth={1.75} /> {site.email}
          </a>
          <a href={site.instagram} target="_blank" rel="noreferrer" className="mono inline-flex h-12 items-center gap-2 border border-line px-5 transition-colors hover:border-accent hover:text-accent">
            Instagram <ArrowUpRight size={15} strokeWidth={1.5} />
          </a>
        </div>
      </div>

      <form onSubmit={onSubmit} className="md:col-span-5 md:col-start-8" aria-labelledby="enquiry">
        <h2 id="enquiry" className="mono mb-2 text-accent">Collaboration enquiry</h2>
        <label className="sr-only" htmlFor="c-name">Name</label>
        <input id="c-name" name="name" required autoComplete="name" placeholder="Name" className={field} />
        <label className="sr-only" htmlFor="c-email">Email</label>
        <input id="c-email" name="email" type="email" required autoComplete="email" placeholder="Email" className={field} />
        <label className="sr-only" htmlFor="c-message">Message</label>
        <textarea id="c-message" name="message" required rows={5} placeholder="What are you working on?" className={`${field} resize-y`} />
        <div className="mt-5 flex items-center gap-4">
          <button type="submit" className="mono h-12 border border-line px-6 transition-colors hover:border-accent hover:text-accent">
            Write the email
          </button>
          <p className="text-[12px] text-mute" aria-live="polite">
            {sent ? 'Your mail app should have opened.' : 'Opens your mail app. Nothing is stored.'}
          </p>
        </div>
      </form>
    </div>
  )
}
