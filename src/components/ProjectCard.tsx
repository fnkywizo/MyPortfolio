import Link from 'next/link'
import type { Project } from '../lib/types'
import { coverOf, projectItems, yearOf } from '../lib/content'
import { MediaImage } from './MediaImage'

export function projectMeta(p: Project) {
  return [p.location, yearOf(p.date), p.categories.join(' / ')].filter(Boolean).join(' · ')
}

export function photoCount(p: Project) {
  const all = projectItems(p)
  const films = all.filter((i) => i.mediaType === 'video').length
  const photos = all.length - films
  return `${photos} photograph${photos === 1 ? '' : 's'}${films ? ` + ${films} film${films === 1 ? '' : 's'}` : ''}`
}

/** A cover, a title and a line of metadata. Used for related and next projects. */
export function ProjectCard({ project }: { project: Project }) {
  const cover = coverOf(project)
  return (
    <Link href={`/work/${project.slug}`} className="tile-link group">
      {cover && <MediaImage item={cover} sizes="(min-width:768px) 33vw, 100vw" className="aspect-[4/3] w-full" />}
      <div className="mt-3 flex items-baseline justify-between gap-4">
        <h3 className="font-serif text-3xl leading-none transition-colors group-hover:text-accent">{project.title}</h3>
        <span aria-hidden="true" className="mono text-mute">→</span>
      </div>
      <p className="mono mt-1.5 text-mute">{projectMeta(project)}</p>
    </Link>
  )
}
