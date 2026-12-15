import { useEffect, useRef, useState } from 'react'
import { Play } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import type { Film } from '../lib/films'
import { previewUrl } from '../lib/videoUrl'
import { MediaImage } from './MediaImage'

const canHover = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

/**
 * The silent highlight that plays while a tile is hovered.
 * Source, in order of preference: a short preview file, a stretch of your own
 * video file, a stretch of the YouTube / Vimeo film, or (if none) a slow push-in on the poster.
 */
function Highlight({ film }: { film: Film }) {
  const [ready, setReady] = useState(false)
  const vid = useRef<HTMLVideoElement>(null)
  const fade = `absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`

  // an iframe shows the player's own loading chrome first, so let it settle before revealing it
  useEffect(() => {
    if (film.preview || film.video || !film.remote) return
    const t = setTimeout(() => setReady(true), 1400)
    return () => clearTimeout(t)
  }, [film])

  if (film.preview) {
    return <video ref={vid} src={film.preview} className={fade} muted loop autoPlay playsInline preload="auto" aria-hidden="true" onPlaying={() => setReady(true)} />
  }
  if (film.video && !film.remote) {
    // loop one stretch of the full file: [previewStart, previewEnd]
    return (
      <video
        ref={vid}
        src={film.video}
        className={fade}
        muted
        autoPlay
        playsInline
        preload="metadata"
        aria-hidden="true"
        onLoadedMetadata={(e) => {
          e.currentTarget.currentTime = film.previewStart
        }}
        onTimeUpdate={(e) => {
          const v = e.currentTarget
          if (v.currentTime >= film.previewEnd || v.ended) v.currentTime = film.previewStart
        }}
        onPlaying={() => setReady(true)}
      />
    )
  }
  if (film.remote) {
    return (
      <iframe
        src={previewUrl(film.remote, film.previewStart, film.previewEnd)}
        title=""
        aria-hidden="true"
        tabIndex={-1}
        allow="autoplay; encrypted-media"
        referrerPolicy="strict-origin-when-cross-origin"
        // scaled past the edges so the player's own title bar and logo fall outside the tile
        className={`pointer-events-none absolute left-1/2 top-1/2 h-[150%] w-[150%] -translate-x-1/2 -translate-y-1/2 border-0 transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
    )
  }
  return null
}

interface Props {
  film: Film
  index: number
  onOpen: () => void
  eager?: boolean
}

export function FilmTile({ film, index, onOpen, eager }: Props) {
  const reduce = useReducedMotion() ?? false
  const [playing, setPlaying] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const start = () => {
    clearTimeout(timer.current)
    // a short pause so sweeping the mouse across the row doesn't start every highlight
    timer.current = setTimeout(() => setPlaying(true), 160)
  }
  const stop = () => {
    clearTimeout(timer.current)
    setPlaying(false)
  }
  useEffect(() => () => clearTimeout(timer.current), [])

  const previewAllowed = !reduce
  const year = film.date.slice(0, 4)

  return (
    <div
      className="film-tile"
      onPointerEnter={(e) => e.pointerType === 'mouse' && canHover() && start()}
      onPointerLeave={stop}
      onFocus={(e) => e.target.matches(':focus-visible') && start()}
      onBlur={stop}
    >
      <button type="button" className="group absolute inset-0 block h-full w-full cursor-pointer text-left" onClick={onOpen} aria-label={`Play film: ${film.title}${film.duration ? `, ${film.duration}` : ''}`}>
        <div className="film-media">
          <MediaImage item={film.poster} eager={eager} sizes="(min-width:1024px) 50vw, 100vw" className="absolute inset-0 h-full w-full" />
          {playing && previewAllowed && <Highlight film={film} />}
        </div>

        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-paper/70 bg-ink/40 text-paper transition-opacity duration-300 ${playing ? 'opacity-0' : 'opacity-100'}`}
        >
          <Play size={16} fill="currentColor" strokeWidth={0} className="translate-x-[1px]" />
        </span>

        <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3 md:p-4">
          <span className="min-w-0 bg-ink/75 px-2.5 py-1.5">
            <span className="mono block truncate text-[10px] text-mute">
              {String(index + 1).padStart(2, '0')} · {year}
              {film.role ? ` · ${film.role}` : ''}
            </span>
            <span className="block truncate font-serif text-2xl leading-tight md:text-3xl">{film.title}</span>
          </span>
          {film.duration && <span className="mono shrink-0 bg-ink/75 px-2 py-1 text-paper">{film.duration}</span>}
        </span>
      </button>
    </div>
  )
}
