import { PageMeta } from '../components/PageMeta'
import { useFilters } from '../lib/hooks'
import { site } from '../site.config'
import { projects } from '../lib/content'
import { ArchiveFilters } from '../components/ArchiveFilters'
import { ProjectSection } from '../components/ProjectSection'

export default function Work() {
  const { params, update } = useFilters()
  const requested = typeof params.filter === 'string' ? params.filter : 'all'
  const filter = site.workFilters.some((f) => f.value === requested) ? requested : 'all'
  const visible = filter === 'all' ? projects : projects.filter((p) => p.categories.includes(filter))
  const firstYear = Math.min(...projects.map((p) => Number(p.date.slice(0, 4))))

  return (
    <div className="page-enter">
      <PageMeta
        title="Work — anzhu.mov"
        description="Selected events, stories and visual explorations: live music, portraits, gatherings, travel, automotive and experiments."
        path="/work"
      />
      <header className="gutter pb-4 pt-8 md:pt-14">
        <p className="mono text-mute">
          Selected projects / {Number.isFinite(firstYear) ? firstYear : 2024}–present
        </p>
        <h1 className="mt-2 font-serif text-7xl leading-[0.9] md:text-9xl">Work</h1>
        <p className="mt-4 max-w-md text-[15px]">{site.workIntro}</p>
        <div className="mt-6 border-t border-line pt-1">
          <ArchiveFilters label="Filter projects" options={site.workFilters} active={filter} onChange={(v) => update('filter', v, 'all')} />
        </div>
      </header>

      <div key={filter} className="fade-in">
        {visible.length > 0 ? (
          visible.map((p, i) => <ProjectSection key={p.id} project={p} index={i} />)
        ) : (
          <p className="mono gutter py-20 text-mute">No projects under this filter yet.</p>
        )}
      </div>
    </div>
  )
}
