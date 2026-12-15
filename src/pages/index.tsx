import { PageMeta } from '../components/PageMeta'
import { useMemo, useRef } from 'react'
import { Shuffle } from 'lucide-react'
import { site } from '../site.config'
import { items } from '../lib/content'
import { shuffled, spreadAdjacent } from '../lib/random'
import { useFilters, useSessionSeed } from '../lib/hooks'
import { ThemeFilter } from '../components/ThemeFilter'
import { RandomizedGallery } from '../components/RandomizedGallery'
import { useViewer } from '../components/ImageViewer'
import { Hero } from '../components/Hero'

export default function Home() {
  const { params, update } = useFilters()
  const { seed, shuffle } = useSessionSeed()
  const { open } = useViewer()
  const archive = useRef<HTMLDivElement>(null)

  const requested = typeof params.theme === 'string' ? params.theme : 'all'
  const theme = site.themeFilters.some((f) => f.value === requested) ? requested : 'all'

  // One arrangement per seed. Filtering only removes frames from it, so the
  // order of what remains never changes.
  const ordered = useMemo(() => spreadAdjacent(shuffled(items, seed), (i) => i.projectId ?? i.id), [seed])
  const visible = useMemo(() => (theme === 'all' ? ordered : ordered.filter((i) => i.categories.includes(theme))), [ordered, theme])
  const counts = useMemo(
    () => Object.fromEntries(site.themeFilters.map((f) => [f.value, f.value === 'all' ? items.length : items.filter((i) => i.categories.includes(f.value)).length])),
    [],
  )

  return (
    <div className="page-enter">
      <PageMeta
        title="anzhu.mov — photography, motion & everything in between"
        description={`${site.tagline} ${site.subline}`}
        path="/"
      />
      <Hero onScrollDown={() => archive.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })} />
      <div ref={archive} className="gutter scroll-mt-14 pb-2 pt-8 md:pt-12">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <div className="max-w-xl">
            <h2 className="mono text-paper">The archive</h2>
            <p className="mt-1 text-[13px] text-mute">{site.subline}</p>
          </div>
          <div className="flex items-center gap-5">
            <p className="mono text-mute" aria-live="polite">
              {visible.length} {visible.length === 1 ? 'frame' : 'frames'}
            </p>
            <button
              type="button"
              onClick={shuffle}
              className="mono group flex h-11 items-center gap-2 text-paper transition-colors hover:text-accent"
              aria-label="Shuffle the collage"
            >
              <Shuffle size={14} strokeWidth={1.5} className="transition-transform duration-300 group-active:rotate-180" />
              Shuffle
            </button>
          </div>
        </div>
        <div className="mt-3 border-t border-line pt-1">
          <ThemeFilter label="Filter by theme" options={site.themeFilters} active={theme} counts={counts} onChange={(v) => update('theme', v, 'all')} />
        </div>
      </div>

      <div className="pt-3" style={{ paddingInline: site.collage.edge }}>
        {visible.length > 0 ? (
          <div key={`${seed}:${theme}`} className="fade-in">
            <RandomizedGallery items={visible} seed={seed} onOpen={(i) => open(visible, i)} />
          </div>
        ) : (
          <p className="mono gutter py-24 text-mute">Nothing filed under {theme} yet.</p>
        )}
      </div>
    </div>
  )
}
