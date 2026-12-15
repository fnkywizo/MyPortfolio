import { useMemo } from 'react'
import type { Item } from '../lib/types'
import { collageConfig, packRows } from '../lib/collage'
import { useElementWidth } from '../lib/hooks'
import { MediaImage, TileMeta } from './MediaImage'

interface Props {
  /** Already ordered (and filtered) list. Order is never changed here. */
  items: Item[]
  seed: number
  onOpen: (index: number) => void
  eagerCount?: number
}

/**
 * The homepage collage: irregular rows of mixed portrait, landscape and square
 * frames, with the occasional tile nudged over its neighbour.
 */
export function RandomizedGallery({ items, seed, onOpen, eagerCount = 6 }: Props) {
  const [ref, width] = useElementWidth<HTMLDivElement>()
  const cfg = collageConfig(width)
  const rows = useMemo(() => (width > 0 ? packRows(items, width, collageConfig(width), seed) : []), [items, width, seed])

  const starts: number[] = []
  rows.reduce((acc, r) => (starts.push(acc), acc + r.tiles.length), 0)

  return (
    <div ref={ref} className="w-full [overflow-x:clip]" role="list" aria-label="Photographs and films">
      {rows.map((row, ri) => (
        <div
          key={row.key}
          role="presentation"
          style={{
            display: 'flex',
            alignItems: row.align,
            justifyContent: row.justify,
            gap: cfg.gap,
            marginTop: ri === 0 ? 0 : cfg.gap + row.pull,
            minHeight: row.height,
          }}
        >
          {row.tiles.map((t, ti) => {
            const index = starts[ri] + ti
            return (
              <div key={t.item.id} role="listitem" className="shrink-0" style={{ width: t.w, height: t.h, position: 'relative', zIndex: t.lifted ? 2 : 0 }}>
                <button
                  type="button"
                  className="tile h-full w-full"
                  aria-label={`Open ${t.item.mediaType === 'video' ? 'film' : 'photograph'}: ${t.item.title}`}
                  style={{
                    transform: t.lifted ? `translate(${t.dx}px, ${t.dy}px)` : undefined,
                    outline: t.lifted ? '4px solid var(--color-ink)' : undefined,
                  }}
                  onClick={() => onOpen(index)}
                >
                  <MediaImage item={t.item} sizes={`${Math.round(t.w)}px`} eager={index < eagerCount} className="h-full w-full" />
                  <TileMeta item={t.item} />
                </button>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
