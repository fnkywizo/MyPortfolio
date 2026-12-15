import { PageMeta } from '../components/PageMeta'
import { useEffect, useMemo, useState } from 'react'
import { site } from '../site.config'
import { dumpItems } from '../lib/content'
import { shuffled } from '../lib/random'
import { useFilters, useSessionSeed } from '../lib/hooks'
import { ArchiveFilters } from '../components/ArchiveFilters'
import { MasonryGallery } from '../components/MasonryGallery'
import { LoadMore } from '../components/LoadMore'
import { useViewer } from '../components/ImageViewer'

// newest first; ties broken by id so the order never wobbles
const newestFirst = [...dumpItems].sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id))

export default function Dump() {
  const { params, update } = useFilters()
  const { seed } = useSessionSeed()
  const { open } = useViewer()
  const [showMeta, setShowMeta] = useState(false)
  const [page, setPage] = useState(1)

  const requested = typeof params.filter === 'string' ? params.filter : 'all'
  const filter = site.dumpFilters.some((f) => f.value === requested) ? requested : 'all'
  const orderParam = params.order
  const order: 'newest' | 'shuffled' =
    orderParam === 'shuffled' || orderParam === 'newest' ? orderParam : site.dumpOrder === 'random' ? 'shuffled' : 'newest'

  const ordered = useMemo(() => {
    if (filter === 'recent') return newestFirst.slice(0, site.dumpRecentCount)
    const base = filter === 'all' ? newestFirst : newestFirst.filter((i) => i.categories.includes(filter))
    return order === 'shuffled' ? shuffled(base, seed) : base
  }, [filter, order, seed])

  useEffect(() => {
    setPage(1)
  }, [filter, order])

  const step = site.dumpPageSize
  const shown = ordered.slice(0, page * step)

  const toggle = (on: boolean) =>
    `mono flex h-11 items-center transition-colors duration-150 ${on ? 'text-paper underline decoration-accent underline-offset-[7px]' : 'text-mute hover:text-paper'}`

  return (
    <div className="page-enter">
      <PageMeta
        title="Dump — anzhu.mov"
        description="Everything else. Nothing in particular. Everyday frames, friends, film stills, street, outtakes and unfinished ideas."
        path="/dump"
      />
      <header className="gutter pb-4 pt-8 md:pt-14">
        <p className="mono text-mute" aria-live="polite">
          {ordered.length} frames, unsorted
        </p>
        <h1 className="mt-2 font-serif text-7xl leading-[0.9] md:text-9xl">Dump</h1>
        <p className="mt-4 text-[15px]">{site.dumpIntro}</p>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 border-t border-line pt-1">
          <ArchiveFilters label="Filter the archive" options={site.dumpFilters} active={filter} onChange={(v) => update('filter', v, 'all')} />
          <div className="flex items-center gap-5" role="group" aria-label="Archive display">
            <button type="button" className={toggle(order === 'newest' || filter === 'recent')} aria-pressed={order === 'newest' || filter === 'recent'} disabled={filter === 'recent'} onClick={() => update('order', 'newest', site.dumpOrder === 'random' ? '' : 'newest')}>
              Newest
            </button>
            <button type="button" className={toggle(order === 'shuffled' && filter !== 'recent')} aria-pressed={order === 'shuffled' && filter !== 'recent'} disabled={filter === 'recent'} onClick={() => update('order', 'shuffled', site.dumpOrder === 'random' ? 'shuffled' : '')}>
              Shuffled
            </button>
            <span aria-hidden="true" className="text-line">|</span>
            <button type="button" className={toggle(showMeta)} aria-pressed={showMeta} onClick={() => setShowMeta((v) => !v)}>
              Details
            </button>
          </div>
        </div>
      </header>

      <div className="px-1 pt-3 sm:px-2">
        {shown.length > 0 ? (
          <div key={`${filter}:${order}`} className="fade-in">
            <MasonryGallery items={shown} showMeta={showMeta} onOpen={(i) => open(ordered, i)} />
          </div>
        ) : (
          <p className="mono gutter py-24 text-mute">Nothing here yet.</p>
        )}
        {ordered.length > 0 && <LoadMore shown={shown.length} total={ordered.length} step={step} onMore={() => setPage((p) => p + 1)} />}
      </div>
    </div>
  )
}
