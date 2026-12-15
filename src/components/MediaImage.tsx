import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Play } from 'lucide-react'
import type { Item } from '../lib/types'

interface Props {
  item: Item
  /** `sizes` hint so the browser picks the thumbnail or the full image. */
  sizes: string
  /** Load immediately (above the fold). */
  eager?: boolean
  className?: string
  style?: CSSProperties
}

/**
 * Reserves the photo's exact shape, shows a blurred preview, then fades the
 * image in. Videos get a play badge. Never loads full-size where a thumbnail will do.
 */
export function MediaImage({ item, sizes, eager, className = '', style }: Props) {
  const ref = useRef<HTMLImageElement>(null)
  const [loaded, setLoaded] = useState(false)
  const [broken, setBroken] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (el?.complete && el.naturalWidth > 0) setLoaded(true)
  }, [])

  return (
    <div
      className={`relative overflow-hidden bg-[#161616] ${className}`}
      style={{ ...style, backgroundImage: item.blur ? `url(${item.blur})` : undefined, backgroundSize: 'cover' }}
    >
      <img
        ref={ref}
        src={broken ? item.full : item.thumb}
        srcSet={broken ? undefined : `${item.thumb} ${item.tw}w, ${item.full} ${item.w}w`}
        sizes={sizes}
        width={item.w}
        height={item.h}
        alt={item.alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={eager ? 'high' : undefined}
        draggable={false}
        onLoad={() => setLoaded(true)}
        onError={() => setBroken(true)}
        data-loaded={loaded ? '' : undefined}
        className="h-full w-full object-cover opacity-0 transition-opacity duration-300 data-[loaded]:opacity-100"
      />
      {item.mediaType === 'video' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-paper/60 bg-ink/60 text-paper"
        >
          <Play size={12} fill="currentColor" strokeWidth={0} />
        </span>
      )}
    </div>
  )
}

/** Small hover caption used by tiles. Hidden on touch devices. */
export function TileMeta({ item }: { item: Item }) {
  return (
    <span className="tile-meta">
      <span className="mono inline-block max-w-full truncate bg-ink/75 px-1.5 py-0.5 text-paper">
        {item.title}
        {item.location ? ` · ${item.location}` : ''}
      </span>
    </span>
  )
}
