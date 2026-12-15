import type { Item } from './types'
import { rngFor } from './random'
import { site } from '../site.config'

export interface CollageConfig {
  layout: 'flush' | 'loose'
  /** Target row height in px. Each row varies around this. */
  target: number
  variation: number
  maxPerRow: number
  gap: number
  /** Allow offset / overlapping tiles (loose layout only). */
  offsets: boolean
}

export interface Tile {
  item: Item
  w: number
  h: number
  dx: number
  dy: number
  /** Tile sits partly over its neighbours. */
  lifted: boolean
}

export interface Row {
  key: string
  tiles: Tile[]
  height: number
  align: 'flex-start' | 'center' | 'flex-end'
  justify: 'flex-start' | 'center' | 'flex-end'
  pull: number
}

export function collageConfig(width: number): CollageConfig {
  const c = site.collage
  const tier = width < 640 ? 'mobile' : width < 1024 ? 'tablet' : width < 1536 ? 'desktop' : 'wide'
  return {
    layout: c.layout,
    target: c.rowHeight[tier],
    variation: Math.min(Math.max(c.variation, 0), 0.6),
    maxPerRow: c.maxPerRow[tier],
    gap: c.gap,
    offsets: c.layout === 'loose' && c.looseOverlap && tier !== 'mobile',
  }
}

const pick = <T,>(r: () => number, list: readonly T[]): T => list[Math.floor(r() * list.length)]

/**
 * Packs items, in the given order, into rows.
 *
 * FLUSH: each row is justified to the full width and every tile in it shares one
 * height, so edges line up and nothing floats. Rows differ in height (seeded), which
 * gives the irregular editorial rhythm without ragged gaps.
 *
 * LOOSE: per-tile scale, mixed alignment and a few overlapping tiles.
 *
 * Everything is derived from the seed + photo id, so a photo looks the same
 * whichever filter is active.
 */
export function packRows(list: readonly Item[], width: number, cfg: CollageConfig, seed: number): Row[] {
  return cfg.layout === 'loose' ? packLoose(list, width, cfg, seed) : packFlush(list, width, cfg, seed)
}

function packFlush(list: readonly Item[], width: number, cfg: CollageConfig, seed: number): Row[] {
  const rows: Row[] = []
  let i = 0
  while (i < list.length) {
    const lead = list[i]
    const rr = rngFor(seed, `row:${lead.id}`)
    const rowTarget = cfg.target * (1 - cfg.variation + rr() * cfg.variation * 2)
    const fitFor = (g: Item[]) => (width - cfg.gap * (g.length - 1)) / g.reduce((a, t) => a + t.ratio, 0)

    const group: Item[] = []
    while (i < list.length && group.length < cfg.maxPerRow) {
      group.push(list[i++])
      if (fitFor(group) <= rowTarget) break
    }
    // The last photo can make the row far too short; hand it to the next row instead.
    if (group.length > 1 && fitFor(group) < rowTarget * 0.7) {
      const without = group.slice(0, -1)
      if (fitFor(without) <= rowTarget * 1.5) {
        i--
        group.pop()
      }
    }

    const fit = fitFor(group)
    const isLast = i >= list.length
    // A short final row keeps a natural height and sits left, instead of stretching huge.
    const h = isLast && fit > rowTarget * 1.25 ? rowTarget : Math.min(fit, rowTarget * 1.35)
    const stretched = h === fit

    let used = 0
    const tiles: Tile[] = group.map((item, k) => {
      const w = stretched && k === group.length - 1 ? width - used - cfg.gap * (group.length - 1) : Math.floor(item.ratio * h)
      used += w
      return { item, w, h, dx: 0, dy: 0, lifted: false }
    })
    rows.push({ key: lead.id, tiles, height: h, align: 'flex-start', justify: 'flex-start', pull: 0 })
  }
  return rows
}

function packLoose(list: readonly Item[], width: number, cfg: CollageConfig, seed: number): Row[] {
  const rows: Row[] = []
  let i = 0
  while (i < list.length) {
    const lead = list[i]
    const rr = rngFor(seed, `row:${lead.id}`)
    const rowTarget = cfg.target * (0.72 + rr() * 0.68)

    const group: { item: Item; s: number }[] = []
    let sum = 0
    while (i < list.length && group.length < cfg.maxPerRow) {
      const item = list[i]
      const tr = rngFor(seed, `tile:${item.id}`)
      const s = tr() < 0.4 ? 1 : 0.72 + tr() * 0.28
      const nextSum = sum + item.ratio * s
      const avail = width - cfg.gap * group.length
      const fill = avail / nextSum
      if (group.length > 0 && fill < rowTarget * 0.78) break
      group.push({ item, s })
      sum = nextSum
      i++
      if (fill <= rowTarget) break
    }

    const avail = width - cfg.gap * (group.length - 1)
    const fitH = avail / sum
    const rowH = Math.min(fitH, rowTarget * 1.45)
    const filled = rowH === fitH

    const tiles: Tile[] = group.map(({ item, s }) => {
      const tr = rngFor(seed, `lift:${item.id}`)
      const lifted = cfg.offsets && group.length > 1 && tr() < 0.16
      return {
        item,
        w: item.ratio * s * rowH,
        h: s * rowH,
        dx: lifted ? Math.round((tr() < 0.5 ? -1 : 1) * (10 + tr() * 18)) : 0,
        dy: lifted ? Math.round((tr() < 0.5 ? -1 : 1) * (10 + tr() * 16)) : 0,
        lifted,
      }
    })

    // Never nudge an edge tile outward: that would push the page sideways.
    if (tiles[0].lifted) tiles[0].dx = Math.abs(tiles[0].dx)
    const lastTile = tiles[tiles.length - 1]
    if (lastTile.lifted) lastTile.dx = -Math.abs(lastTile.dx)

    const total = tiles.reduce((a, t) => a + t.w, 0) + cfg.gap * (tiles.length - 1)
    if (total > width) {
      const widest = tiles.reduce((a, b) => (b.w > a.w ? b : a))
      widest.w *= (widest.w - (total - width)) / widest.w
    }

    rows.push({
      key: lead.id,
      tiles,
      height: Math.max(...tiles.map((t) => t.h)),
      align: pick(rr, ['flex-start', 'center', 'flex-end'] as const),
      justify: filled ? 'flex-start' : pick(rr, ['flex-start', 'center', 'flex-end'] as const),
      pull: cfg.offsets && rr() < 0.12 ? -Math.round(8 + rr() * 14) : 0,
    })
  }
  return rows
}

/** Distribute items over columns, always into the shortest one. */
export function masonryColumns<T extends { ratio: number }>(list: readonly T[], count: number): T[][] {
  const cols: T[][] = Array.from({ length: count }, () => [])
  const heights = new Array(count).fill(0)
  for (const it of list) {
    let c = 0
    for (let k = 1; k < count; k++) if (heights[k] < heights[c] - 1e-6) c = k
    cols[c].push(it)
    heights[c] += 1 / it.ratio
  }
  return cols
}
