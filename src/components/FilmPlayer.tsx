import { useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowDown, ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { Film } from '../lib/films'
import { playUrl } from '../lib/videoUrl'
import { formatDate, pad2 } from '../lib/content'

interface Props {
  films: Film[]
  index: number
  onIndex: (i: number) => void
  onClose: () => void
}

const iconBtn = 'flex h-11 w-11 items-center justify-center text-paper/75 transition-colors duration-150 hover:text-paper'

/** Full-screen player. Plays a YouTube / Vimeo link in place, or your own video file. */
export function FilmPlayer({ films, index, onIndex, onClose }: Props) {
  const film = films[index]
  const n = films.length
  const reduce = useReducedMotion() ?? false
  const root = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLElement>(null)
  const details = useRef<HTMLElement>(null)

  const go = useCallback((d: number) => n > 1 && onIndex((index + d + n) % n), [index, n, onIndex])

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null
    const app = document.getElementById('__next')
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    app?.setAttribute('inert', '')
    closeBtn.current?.focus()
    return () => {
      document.body.style.overflow = prevOverflow
      app?.removeAttribute('inert')
      prevFocus?.focus?.()
    }
  }, [])

  // The film comes first. The page under it starts faint and comes up to full strength as the visitor scrolls.
  const FAINT = 0.14
  const fade = useCallback(() => {
    const sc = scroller.current
    const el = details.current
    if (!sc || !el) return
    const p = Math.min(1, sc.scrollTop / Math.max(1, (stage.current?.offsetHeight ?? sc.clientHeight) * 0.55))
    el.style.opacity = String(FAINT + (1 - FAINT) * p)
  }, [])

  // a new film always starts at the top, with the video
  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 0
    fade()
  }, [index, fade])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'Tab') {
        const nodes = root.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], video[controls], iframe')
        if (!nodes?.length) return
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        if (!root.current?.contains(document.activeElement)) {
          e.preventDefault()
          first.focus()
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      } else if (!(e.target instanceof HTMLVideoElement) && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'End', 'Home'].includes(e.key)) {
        const sc = scroller.current
        if (!sc) return
        e.preventDefault()
        const page = sc.clientHeight * 0.9
        if (e.key === 'End') sc.scrollTo({ top: sc.scrollHeight })
        else if (e.key === 'Home') sc.scrollTo({ top: 0 })
        else sc.scrollBy({ top: e.key === 'ArrowDown' ? 90 : e.key === 'ArrowUp' ? -90 : e.key === 'PageDown' ? page : -page })
      } else if (!(e.target instanceof HTMLVideoElement) && e.key === 'ArrowRight') go(1)
      else if (!(e.target instanceof HTMLVideoElement) && e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, onClose])

  const meta = [formatDate(film.date), film.duration, film.role, film.location].filter(Boolean).join(' · ')
  const next = films[(index + 1) % n]
  const intro = film.synopsis.length ? film.synopsis : film.description ? [film.description] : []
  const hasSide = film.credits.length > 0 || film.specs.length > 0 || film.screenings.length > 0
  const label = 'mono text-mute'

  return createPortal(
    <motion.div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`Film: ${film.title}`}
      className="fixed inset-0 z-[100] bg-[#0b0b0b] text-paper"
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex h-14 items-center justify-between bg-gradient-to-b from-[#0b0b0b] to-transparent px-3 md:px-5">
        <span className="mono tabular-nums text-mute" aria-hidden="true">
          {pad2(index + 1)} / {pad2(n)}
        </span>
        <button ref={closeBtn} type="button" className={`${iconBtn} pointer-events-auto`} aria-label="Close film" onClick={onClose}>
          <X size={20} />
        </button>
      </div>

      <div ref={scroller} onScroll={fade} className="h-full overflow-y-auto overscroll-contain">
        {/* ---- 1. The film, alone on the first screen ---- */}
        <section ref={stage} className="flex flex-col pt-14" style={{ height: 'calc(100svh - 4.5rem)', minHeight: 420 }}>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 md:px-20">
            <motion.div
              key={film.id}
              className="aspect-video max-h-full w-full max-w-[min(100%,calc((100svh-15rem)*16/9))] bg-black"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
            >
              {film.remote ? (
                <iframe
                  key={film.id}
                  className="h-full w-full border-0"
                  src={playUrl(film.remote)}
                  title={film.title}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              ) : (
                <video
                  key={film.id}
                  className="h-full w-full bg-black object-contain"
                  src={film.video ?? undefined}
                  poster={film.poster.full}
                  controls
                  autoPlay={!reduce}
                  playsInline
                  preload="metadata"
                  controlsList="nodownload"
                />
              )}
            </motion.div>

            {n > 1 && (
              <>
                <button type="button" aria-label="Previous film" onClick={() => go(-1)} className={`${iconBtn} absolute left-0.5 top-1/2 -translate-y-1/2 md:left-4`}>
                  <ChevronLeft size={26} strokeWidth={1.5} />
                </button>
                <button type="button" aria-label="Next film" onClick={() => go(1)} className={`${iconBtn} absolute right-0.5 top-1/2 -translate-y-1/2 md:right-4`}>
                  <ChevronRight size={26} strokeWidth={1.5} />
                </button>
              </>
            )}
          </div>

          <div className="shrink-0 px-4 pb-2 pt-3 md:px-6">
            <div className="mx-auto flex max-w-[1400px] items-end justify-between gap-6">
              <div className="min-w-0">
                <p className="truncate font-serif text-2xl leading-tight md:text-3xl">{film.title}</p>
                <p className="mono mt-1 truncate text-mute">{meta}</p>
              </div>
              <button
                type="button"
                onClick={() => scroller.current?.scrollTo({ top: (stage.current?.offsetHeight ?? 600) - 24, behavior: reduce ? 'auto' : 'smooth' })}
                className="mono group flex h-11 shrink-0 items-center gap-2 text-paper/80 transition-colors hover:text-accent"
              >
                Details
                <ArrowDown size={14} strokeWidth={1.5} className="transition-transform duration-300 group-hover:translate-y-0.5" />
              </button>
            </div>
          </div>
        </section>

        {/* ---- 2. The film page: faint at first, full strength once scrolled to ---- */}
        <article ref={details} style={{ opacity: FAINT }} className="px-4 pb-24 pt-10 md:px-6 md:pt-16">
          <div className="mx-auto max-w-[1400px]">
            <h2 className="font-serif text-[clamp(3rem,9vw,8.5rem)] leading-[.9] tracking-[-0.02em]">{film.title}</h2>
            <p className="mono mt-5 text-mute">{meta}</p>

            {(intro.length > 0 || hasSide) && (
              <div className="mt-12 grid gap-12 border-t border-line pt-10 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-16">
                <div className="space-y-10 md:order-1">
                  {film.credits.length > 0 && (
                    <section aria-labelledby="film-credits">
                      <h3 id="film-credits" className={label}>Credits</h3>
                      <dl className="mt-3 divide-y divide-line border-y border-line text-[13px]">
                        {film.credits.map((c, i) => (
                          <div key={i} className="flex justify-between gap-6 py-2">
                            <dt className="text-mute">{c.role}</dt>
                            <dd className="text-right">{c.name}</dd>
                          </div>
                        ))}
                      </dl>
                    </section>
                  )}
                  {film.specs.length > 0 && (
                    <section aria-labelledby="film-specs">
                      <h3 id="film-specs" className={label}>Details</h3>
                      <dl className="mt-3 divide-y divide-line border-y border-line text-[13px]">
                        {film.specs.map((c, i) => (
                          <div key={i} className="flex justify-between gap-6 py-2">
                            <dt className="text-mute">{c.label}</dt>
                            <dd className="text-right">{c.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </section>
                  )}
                  {film.screenings.length > 0 && (
                    <section aria-labelledby="film-screenings">
                      <h3 id="film-screenings" className={label}>Screenings & press</h3>
                      <ul className="mt-3 space-y-2 text-[13px] text-paper/85">
                        {film.screenings.map((t, i) => <li key={i}>{t}</li>)}
                      </ul>
                    </section>
                  )}
                </div>

                <div className="space-y-12 md:order-2">
                  {intro.length > 0 && (
                    <section aria-labelledby="film-synopsis">
                      <h3 id="film-synopsis" className={label}>Synopsis</h3>
                      <div className="mt-4 max-w-2xl space-y-5 font-serif text-[22px] leading-snug md:text-[28px]">
                        {intro.map((t, i) => <p key={i}>{t}</p>)}
                      </div>
                    </section>
                  )}
                  {film.process.length > 0 && (
                    <section aria-labelledby="film-process">
                      <h3 id="film-process" className={label}>Making of</h3>
                      <div className="mt-4 max-w-xl space-y-4 text-[14px] leading-relaxed text-paper/80">
                        {film.process.map((t, i) => <p key={i}>{t}</p>)}
                      </div>
                    </section>
                  )}
                </div>
              </div>
            )}

            {film.stills.length > 0 && (
              <section aria-labelledby="film-stills" className="mt-16">
                <h3 id="film-stills" className={label}>Stills & behind the scenes</h3>
                <ul className="mt-4 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                  {film.stills.map((st) => (
                    <li key={st.id} className="overflow-hidden bg-[#161616]">
                      <img src={st.thumb} srcSet={`${st.thumb} ${st.tw}w, ${st.full} ${st.w}w`} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" width={st.w} height={st.h} alt={st.alt} loading="lazy" decoding="async" className="h-auto w-full" />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {n > 1 && (
              <button type="button" onClick={() => go(1)} className="group mt-20 flex w-full items-center justify-between gap-6 border-t border-line pt-6 text-left">
                <span>
                  <span className={label}>Next film</span>
                  <span className="mt-1 block font-serif text-3xl transition-colors group-hover:text-accent md:text-5xl">{next.title}</span>
                </span>
                <ChevronRight size={28} strokeWidth={1.25} className="shrink-0 text-mute transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            )}
          </div>
        </article>
      </div>
    </motion.div>,
    document.body,
  )
}
