import Link from 'next/link'
import type { Project } from '../lib/types'
import { pad2, projectItems } from '../lib/content'
import { HorizontalProjectGallery } from './HorizontalProjectGallery'
import { photoCount, projectMeta } from './ProjectCard'
import { useViewer } from './ImageViewer'

/** One project on the Work page: heading, metadata and a sideways gallery. */
export function ProjectSection({ project, index }: { project: Project; index: number }) {
  const { open } = useViewer()
  const items = projectItems(project)
  const headingId = `project-${project.id}`

  return (
    <section aria-labelledby={headingId} className="border-t border-line py-10 first:border-t-0 first:pt-2 md:py-14">
      <div className="gutter mb-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <p className="mono text-accent">{pad2(index + 1)}</p>
          <h2 id={headingId} className="mt-1 font-serif text-4xl leading-none md:text-6xl">
            {project.title}
          </h2>
          <p className="mono mt-3 text-mute">{projectMeta(project)}</p>
        </div>
        <div className="flex items-center gap-6">
          <p className="mono text-mute">{photoCount(project)}</p>
          <Link
            href={`/work/${project.slug}`}
            className="mono flex h-11 items-center border-b border-accent text-paper transition-colors hover:text-accent"
          >
            Explore project →
          </Link>
        </div>
      </div>
      {project.description && <p className="gutter mb-6 max-w-xl text-[13px] text-mute">{project.description}</p>}
      <HorizontalProjectGallery items={items} label={project.title} onOpen={(i) => open(items, i)} eagerCount={index === 0 ? 3 : 0} />
    </section>
  )
}
