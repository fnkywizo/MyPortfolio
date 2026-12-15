import { useMemo } from 'react'
import type { Item } from '../lib/types'
import { masonryColumns } from '../lib/collage'
import { useElementWidth } from '../lib/hooks'
import { formatDate } from '../lib/content'
import { MediaImage, TileMeta } from './MediaImage'

interface Props {
  items: Item[]
  onOpen: (index: number) => void
  /** Reveal date and location under each frame. */
  showMeta?: boolean
  eagerCount?: number
}

const columnCount = (w: number) => (w < 640 ? 2 : w < 1024 ? 3 : w < 1536 ? 4 : 5)
const GAP = 6

/**
 * Continuous masonry. Frames are dealt into the shortest column in order, so
 * loading more only appends: nothing already on screen moves.
 */
export function MasonryGallery({ items, onOpen, showMeta = false, eagerCount = 8 }: Props) {
  const [ref, width] = useElementWidth<HTMLDivElement>()
  const count = columnCount(width)
  const columns = useMemo(
    () => (width > 0 ? masonryColumns(items.map((item, index) => ({ item, index, ratio: item.ratio })), count) : []),
    [items, count, width],
  )

  return (
    <div ref={ref} className="flex w-full items-start" style={{ gap: GAP }}>
      {columns.map((col, ci) => (
        <div key={ci} className="flex min-w-0 flex-1 flex-col" style={{ gap: GAP }}>
          {col.map(({ item, index }) => (
            <figure key={item.id} className="m-0">
              <button type="button" className="tile w-full" aria-label={`Open ${item.mediaType === 'video' ? 'film' : 'photograph'}: ${item.title}`} onClick={() => onOpen(index)}>
                <MediaImage
                  item={item}
                  eager={index < eagerCount}
                  sizes="(min-width:1536px) 20vw, (min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw"
                  className="w-full"
                  style={{ aspectRatio: item.ratio }}
                />
                {!showMeta && <TileMeta item={item} />}
              </button>
              {showMeta && (
                <figcaption className="mono mt-1.5 truncate pb-2 text-[10px] text-mute">
                  {formatDate(item.date)}
                  {item.location ? ` · ${item.location}` : ''}
                  {item.caption ? ` — ${item.caption}` : ''}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      ))}
    </div>
  )
}
