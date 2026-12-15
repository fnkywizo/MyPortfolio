import type { Item } from '../lib/types'
import { pad2 } from '../lib/content'
import { MediaImage, TileMeta } from './MediaImage'

interface Cell {
  item: Item
  index: number
  col: string
  span: 1 | 2
  mt: number
}

const isLandscape = (i: Item) => i.ratio >= 1.25

/**
 * Lays a project out like a printed spread: wide frames run large, portraits
 * pair off at different heights, singles sit off-centre. Deterministic, so a
 * story always reads the same way. Rows stay in the order of `imageIds`.
 */
export function storyLayout(items: Item[]): Cell[][] {
  const rows: Cell[][] = []
  const wide = ['1 / span 12', '2 / span 9', '4 / span 9', '1 / span 8']
  let i = 0
  let r = 0
  while (i < items.length) {
    const it = items[i]
    const next = items[i + 1]
    if (isLandscape(it)) {
      rows.push([{ item: it, index: i, col: wide[r % wide.length], span: 2, mt: 0 }])
      i += 1
    } else if (next && !isLandscape(next)) {
      const flip = r % 2 === 1
      rows.push([
        { item: it, index: i, col: flip ? '3 / span 4' : '1 / span 5', span: 1, mt: 0 },
        { item: next, index: i + 1, col: flip ? '8 / span 5' : '7 / span 4', span: 1, mt: 72 },
      ])
      i += 2
    } else {
      rows.push([{ item: it, index: i, col: r % 2 ? '2 / span 5' : '6 / span 5', span: 2, mt: 0 }])
      i += 1
    }
    r++
  }
  return rows
}

export function ProjectStory({ items, onOpen }: { items: Item[]; onOpen: (index: number) => void }) {
  const rows = storyLayout(items)
  return (
    <div className="gutter">
      {rows.map((row, ri) => (
        <div key={ri} className="story-row">
          {row.map((c, ci) => (
            <figure
              key={c.item.id}
              className="story-cell m-0"
              style={{ ['--c' as string]: c.col, ['--m' as string]: c.span, ['--mt' as string]: ci === 0 ? '0px' : `${c.mt}px` }}
            >
              <button
                type="button"
                className="tile w-full"
                aria-label={`Open ${c.item.mediaType === 'video' ? 'film' : 'photograph'} ${c.index + 1} of ${items.length}: ${c.item.title}`}
                onClick={() => onOpen(c.index)}
              >
                <MediaImage
                  item={c.item}
                  eager={c.index < 2}
                  sizes="(min-width:768px) 60vw, 100vw"
                  className="w-full"
                  style={{ aspectRatio: c.item.ratio }}
                />
                <TileMeta item={c.item} />
              </button>
              <figcaption className="mono mt-2 flex justify-between gap-4 text-[10px] text-mute">
                <span className="text-accent">{pad2(c.index + 1)}</span>
                <span className="truncate">{c.item.title}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      ))}
    </div>
  )
}
