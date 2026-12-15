import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Item } from '../lib/types'
import { MediaImage, TileMeta } from './MediaImage'

interface Props {
  items: Item[]
  label: string
  onOpen: (index: number) => void
  eagerCount?: number
}

const ROW_H = 360

/**
 * A strip that scrolls sideways: native touch swipe on phones, drag with
 * inertia for a mouse, Shift+wheel / trackpad, arrow keys when focused, and
 * arrow buttons on desktop. It never moves on its own.
 */
export function HorizontalProjectGallery({ items, label, onOpen, eagerCount = 0 }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const state = useRef({ dragging: false, moved: false, raf: 0 })

  const measure = useCallback(() => {
    const el = ref.current
    if (!el) return
    setEdge({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 })
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    measure()
    el.addEventListener('scroll', measure, { passive: true })
    const ro = new ResizeObserver(measure)
    ro.observe(el)

    // Shift + wheel scrolls the strip sideways (trackpads already send deltaX)
    const onWheel = (e: WheelEvent) => {
      if (e.shiftKey && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault()
        el.scrollLeft += e.deltaY
      }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      el.removeEventListener('scroll', measure)
      el.removeEventListener('wheel', onWheel)
      ro.disconnect()
      cancelAnimationFrame(state.current.raf)
    }
  }, [measure])

  const scrollByPage = (dir: 1 | -1) => {
    const el = ref.current
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: 'smooth' })
  }

  // mouse drag with a little inertia (touch uses native scrolling)
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    const el = ref.current
    if (!el) return
    const s = state.current
    cancelAnimationFrame(s.raf)
    s.dragging = true
    s.moved = false
    const startX = e.clientX
    const startScroll = el.scrollLeft
    let lastX = e.clientX
    let lastT = performance.now()
    let v = 0

    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - startX
      if (!s.moved && Math.abs(dx) > 5) {
        s.moved = true
        el.style.cursor = 'grabbing'
      }
      if (!s.moved) return
      el.scrollLeft = startScroll - dx
      const now = performance.now()
      const dt = Math.max(1, now - lastT)
      v = (ev.clientX - lastX) / dt
      lastX = ev.clientX
      lastT = now
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      s.dragging = false
      el.style.cursor = ''
      if (!s.moved) return
      let vel = v * 16
      const glide = () => {
        if (Math.abs(vel) < 0.4) return
        el.scrollLeft -= vel
        vel *= 0.94
        s.raf = requestAnimationFrame(glide)
      }
      glide()
      // swallow the click that follows a drag
      setTimeout(() => (s.moved = false), 0)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      scrollByPage(1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      scrollByPage(-1)
    }
  }

  return (
    <div className="group relative">
      <div
        ref={ref}
        role="region"
        aria-label={`${label}, scrollable gallery`}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        onClickCapture={(e) => {
          if (state.current.moved) {
            e.preventDefault()
            e.stopPropagation()
          }
        }}
        onDragStart={(e) => e.preventDefault()}
        className="thin-scroll flex cursor-grab gap-2 overflow-x-auto overscroll-x-contain px-[var(--gutter)] pb-4 [scroll-padding-inline:var(--gutter)]"
      >
        {items.map((item, i) => (
          <div
            key={item.id}
            className="h-[230px] shrink-0 sm:h-[300px] lg:h-[360px] 2xl:h-[420px]"
            style={{ aspectRatio: item.ratio }}
          >
            <button
              type="button"
              className="tile h-full w-full"
              aria-label={`Open ${item.mediaType === 'video' ? 'film' : 'photograph'} ${i + 1} of ${items.length}: ${item.title}`}
              onClick={() => onOpen(i)}
            >
              <MediaImage item={item} sizes={`${Math.round(ROW_H * item.ratio)}px`} eager={i < eagerCount} className="h-full w-full" />
              <TileMeta item={item} />
            </button>
          </div>
        ))}
        <div aria-hidden="true" className="w-[var(--gutter)] shrink-0" />
      </div>

      {/* desktop arrows: appear on hover or keyboard focus */}
      {!edge.start && (
        <button
          type="button"
          aria-label={`Scroll ${label} left`}
          onClick={() => scrollByPage(-1)}
          className="absolute left-3 top-[calc(50%-8px)] z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center border border-line bg-ink/85 text-paper opacity-0 transition-opacity duration-150 hover:border-accent focus-visible:opacity-100 group-hover:opacity-100 md:flex"
        >
          <ChevronLeft size={20} strokeWidth={1.5} />
        </button>
      )}
      {!edge.end && (
        <button
          type="button"
          aria-label={`Scroll ${label} right`}
          onClick={() => scrollByPage(1)}
          className="absolute right-3 top-[calc(50%-8px)] z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center border border-line bg-ink/85 text-paper opacity-0 transition-opacity duration-150 hover:border-accent focus-visible:opacity-100 group-hover:opacity-100 md:flex"
        >
          <ChevronRight size={20} strokeWidth={1.5} />
        </button>
      )}
    </div>
  )
}
