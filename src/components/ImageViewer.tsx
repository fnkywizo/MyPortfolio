import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type PointerEvent as ReactPointerEvent, type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight, Download, Info, X } from 'lucide-react'
import type { Item } from '../lib/types'
import { formatDate, pad2, projectById } from '../lib/content'
import { site } from '../site.config'
import { VideoViewer } from './VideoViewer'

/* ------------------------------------------------------------------ */
/* Context: one lightbox for the whole site                            */
/* ------------------------------------------------------------------ */

interface ViewerApi {
  /** Open the viewer on `items[index]`. Prev/next stay inside `items`. */
  open: (items: Item[], index: number) => void
  close: () => void
}

const ViewerContext = createContext<ViewerApi | null>(null)

export function useViewer(): ViewerApi {
  const ctx = useContext(ViewerContext)
  if (!ctx) throw new Error('useViewer must be used inside <ViewerProvider>')
  return ctx
}

export function ViewerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ items: Item[]; index: number } | null>(null)
  const { pathname, query } = useRouter()

  const api = useMemo<ViewerApi>(
    () => ({ open: (items, index) => setState({ items, index }), close: () => setState(null) }),
    [],
  )
  const setIndex = useCallback((i: number) => setState((s) => (s ? { ...s, index: i } : s)), [])

  useEffect(() => {
    setState(null)
  }, [pathname, query.slug])

  return (
    <ViewerContext.Provider value={api}>
      {children}
      {state && <ImageViewer items={state.items} index={state.index} onIndex={setIndex} onClose={api.close} />}
    </ViewerContext.Provider>
  )
}

/* ------------------------------------------------------------------ */
/* The viewer                                                          */
/* ------------------------------------------------------------------ */

interface Props {
  items: Item[]
  index: number
  onIndex: (i: number) => void
  onClose: () => void
}

const iconBtn =
  'flex h-11 w-11 items-center justify-center text-paper/75 transition-colors duration-150 hover:text-paper disabled:opacity-30'

function ViewerImage({ item }: { item: Item }) {
  const ref = useRef<HTMLImageElement>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth > 0) setReady(true)
  }, [])
  return (
    <div className="relative h-full w-full select-none">
      {/* the grid thumbnail is already cached: it shows instantly while the full file arrives */}
      <img src={item.thumb} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 h-full w-full object-contain" />
      <img
        ref={ref}
        src={item.full}
        alt={item.alt}
        draggable={false}
        onLoad={() => setReady(true)}
        className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-200 ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  )
}

export function ImageViewer({ items, index, onIndex, onClose }: Props) {
  const n = items.length
  const item = items[index]
  const reduce = useReducedMotion() ?? false
  const [info, setInfo] = useState(false)
  const [dir, setDir] = useState(0)
  const [drag, setDrag] = useState({ x: 0, y: 0, on: false })
  const rootRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)

  const go = useCallback(
    (delta: number) => {
      if (n < 2) return
      setDir(delta)
      onIndex((index + delta + n) % n)
    },
    [index, n, onIndex],
  )

  // lock scroll, hide the page from assistive tech, restore focus on exit
  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null
    const appRoot = document.getElementById('__next')
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    appRoot?.setAttribute('inert', '')
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = prevOverflow
      appRoot?.removeAttribute('inert')
      prevFocus?.focus?.()
    }
  }, [])

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key === 'Tab') {
        const nodes = rootRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], video[controls], [tabindex]:not([tabindex="-1"])',
        )
        if (!nodes || nodes.length === 0) return
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        const active = document.activeElement
        if (!rootRef.current?.contains(active)) {
          e.preventDefault()
          first.focus()
        } else if (e.shiftKey && active === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && active === last) {
          e.preventDefault()
          first.focus()
        }
        return
      }
      // let a focused <video> keep its own arrow-key seeking
      if (e.target instanceof HTMLVideoElement && e.key.startsWith('Arrow')) return
      if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === 'Home') onIndex(0)
      else if (e.key === 'End') onIndex(n - 1)
      else if (e.key === 'i' || e.key === 'I') setInfo((v) => !v)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, onClose, onIndex, n])

  // warm the neighbours so next / previous feel instant
  useEffect(() => {
    for (const d of [-1, 1]) {
      const nb = items[(index + d + n) % n]
      if (nb && nb.mediaType === 'image') new Image().src = nb.full
    }
  }, [index, items, n])

  // touch swipe: sideways = next/prev, down = close
  const canSwipe = item.mediaType === 'image'
  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!canSwipe || e.pointerType === 'mouse') return
    touch.current = { x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture?.(e.pointerId)
    setDrag({ x: 0, y: 0, on: true })
  }
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = touch.current
    if (!s) return
    const dx = e.clientX - s.x
    const dy = e.clientY - s.y
    const horizontal = Math.abs(dx) >= Math.abs(dy)
    setDrag({ x: horizontal ? dx : 0, y: !horizontal && dy > 0 ? dy : 0, on: true })
  }
  const up = () => {
    if (!touch.current) return
    touch.current = null
    if (Math.abs(drag.x) > 60) go(drag.x < 0 ? 1 : -1)
    else if (drag.y > 110) onClose()
    setDrag({ x: 0, y: 0, on: false })
  }

  const project = projectById(item.projectId)

  return createPortal(
    <motion.div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      className="fixed inset-0 z-[100] bg-[#0b0b0b] text-paper"
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
    >
      <p className="sr-only" aria-live="polite">{`${item.mediaType === 'video' ? 'Video' : 'Image'} ${index + 1} of ${n}: ${item.title}`}</p>

      {/* top bar */}
      <div className="absolute inset-x-0 top-0 z-10 flex h-14 items-center justify-between px-3 md:px-5">
        <span className="mono tabular-nums text-mute" aria-hidden="true">
          {pad2(index + 1)} / {pad2(n)}
        </span>
        <div className="flex items-center">
          {site.allowDownload && item.mediaType === 'image' && (
            <a href={item.src} download className={iconBtn} aria-label="Download image">
              <Download size={18} />
            </a>
          )}
          <button
            type="button"
            className={iconBtn}
            aria-pressed={info}
            aria-controls="viewer-info"
            aria-label={info ? 'Hide details' : 'Show details'}
            onClick={() => setInfo((v) => !v)}
          >
            <Info size={18} />
          </button>
          <button ref={closeRef} type="button" className={iconBtn} aria-label="Close viewer" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
      </div>

      {/* stage */}
      <div className="absolute inset-0 px-2 pb-28 pt-14 md:px-20">
        <div
          className="h-full w-full"
          style={{
            touchAction: canSwipe ? 'none' : 'auto',
            transform: `translate(${drag.x}px, ${drag.y}px)`,
            opacity: 1 - Math.min(drag.y / 320, 0.6),
            transition: drag.on ? 'none' : 'transform 200ms ease-out, opacity 200ms ease-out',
          }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        >
          <motion.div
            key={item.id}
            className="h-full w-full"
            initial={reduce ? false : { opacity: 0, x: dir * 28 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {item.mediaType === 'video' ? <VideoViewer item={item} autoPlay={!reduce} /> : <ViewerImage item={item} />}
          </motion.div>
        </div>
      </div>

      {/* prev / next */}
      {n > 1 && (
        <>
          <button type="button" aria-label="Previous" onClick={() => go(-1)} className={`${iconBtn} absolute left-0.5 top-1/2 z-10 -translate-y-1/2 md:left-4`}>
            <ChevronLeft size={26} strokeWidth={1.5} />
          </button>
          <button type="button" aria-label="Next" onClick={() => go(1)} className={`${iconBtn} absolute right-0.5 top-1/2 z-10 -translate-y-1/2 md:right-4`}>
            <ChevronRight size={26} strokeWidth={1.5} />
          </button>
        </>
      )}

      {/* metadata */}
      <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-6">
        <div className="mx-auto max-w-[1400px]">
          <div id="viewer-info" hidden={!info} className="mb-3 max-w-xl space-y-2 border-t border-line pt-3 text-[13px] leading-relaxed">
            {item.caption && <p className="text-paper/90">{item.caption}</p>}
            <p className="mono text-mute">{item.categories.join(' / ') || 'Uncategorised'}</p>
            {project && (
              <p>
                <Link href={`/work/${project.slug}`} onClick={onClose} className="mono text-accent underline-offset-4 hover:underline">
                  Part of {project.title} →
                </Link>
              </p>
            )}
          </div>
          <div className="flex items-end justify-between gap-6">
            <div className="min-w-0">
              <p className="truncate font-serif text-2xl leading-tight">{item.title}</p>
              <p className="mono mt-0.5 text-mute">
                {formatDate(item.date)}
                {item.location ? ` · ${item.location}` : ''}
              </p>
            </div>
            <p className="mono hidden shrink-0 text-mute md:block">{item.categories.slice(0, 3).join(' / ')}</p>
          </div>
        </div>
      </div>
    </motion.div>,
    document.body,
  )
}
