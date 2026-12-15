import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { ArrowDown } from 'lucide-react'
import { site } from '../site.config'

/**
 * Minimal hero: one full-bleed portrait, a very large serif title set over it,
 * and a few small mono labels in the corners. Everything is editable in
 * Settings (site.json); the photo's crop is `heroFocus`.
 */
export function Hero({ onScrollDown }: { onScrollDown: () => void }) {
  const h = site.hero
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '12%'])
  const titleY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-18%'])

  return (
    <section ref={ref} className="hero relative isolate overflow-hidden border-b border-line" aria-label="Introduction">
      <motion.img
        src={h.image}
        alt={h.alt}
        className="absolute inset-0 -z-20 h-[112%] w-full object-cover"
        style={{ objectPosition: h.focus, y: imgY }}
        fetchPriority="high"
        decoding="async"
      />
      {/* Darkening so the type always reads, strongest at the bottom where the title sits. */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(16,16,16,.92)_0%,rgba(16,16,16,.45)_38%,rgba(16,16,16,.12)_70%,rgba(16,16,16,.35)_100%)]" />

      <div className="gutter pointer-events-none absolute inset-x-0 top-[var(--header-h)] flex items-start justify-between pt-5 md:pt-6">
        <p className="mono text-paper/80">{h.labelLeft}</p>
        <p className="mono text-right text-paper/80">{h.labelRight}</p>
      </div>

      <motion.div style={{ y: titleY }} className="gutter absolute inset-x-0 bottom-0 pb-14 md:pb-16">
        <h1 className="font-serif leading-[.9] tracking-[-0.025em] text-balance">
          <span className="hero-rise block text-[clamp(3.75rem,13vw,11rem)] text-paper">{h.titleTop}</span>
          <span
            className="hero-rise mt-1 block pl-[.08em] text-[clamp(1.5rem,4.2vw,3.5rem)] font-light italic text-paper/80 md:mt-2"
            style={{ animationDelay: '120ms' }}
          >
            {h.titleBottom}
          </span>
        </h1>
        <p className="mt-5 max-w-sm text-sm leading-relaxed text-paper/70 text-pretty md:mt-6">{site.tagline}</p>
      </motion.div>

      <div className="gutter absolute inset-x-0 bottom-0 flex items-end justify-between pb-4 md:pb-5">
        <p className="mono text-mute">{h.caption}</p>
        <button
          type="button"
          onClick={onScrollDown}
          className="mono group flex h-11 items-center gap-2 text-paper/80 transition-colors hover:text-accent"
        >
          The archive
          <ArrowDown size={14} strokeWidth={1.5} className="transition-transform duration-300 group-hover:translate-y-0.5" />
        </button>
      </div>
    </section>
  )
}
