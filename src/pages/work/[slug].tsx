import { PageMeta } from '../../components/PageMeta'
import Link from 'next/link'
import type { GetStaticProps } from 'next'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { adjacentProjects, coverOf, formatDate, getProject, projectItems, projects, relatedProjects } from '../../lib/content'
import { MediaImage } from '../../components/MediaImage'
import { ProjectStory } from '../../components/ProjectStory'
import { ProjectCard, photoCount } from '../../components/ProjectCard'
import { useViewer } from '../../components/ImageViewer'

export function getStaticPaths() {
  return { paths: projects.map(({ slug }) => ({ params: { slug } })), fallback: false }
}

export const getStaticProps: GetStaticProps<{ slug: string }, { slug: string }> = ({ params }) => {
  if (!params || !getProject(params.slug)) return { notFound: true }
  return { props: { slug: params.slug } }
}

export default function Project({ slug }: { slug: string }) {
  const project = getProject(slug)!
  const items = projectItems(project)
  const cover = coverOf(project)
  const { open } = useViewer()
  const { prev, next } = adjacentProjects(project)
  const related = relatedProjects(project, 3)

  const coverIndex = Math.max(0, items.findIndex((i) => i.id === project.coverImage))
  const films = items.filter((i) => i.mediaType === 'video')

  return (
    <article key={slug} className="page-enter">
      <PageMeta
        title={`${project.title} — Work — anzhu.mov`}
        description={project.description || `${project.title}: ${items.length} frames from ${project.location}.`}
        path={`/work/${project.slug}`}
        image={cover?.full}
      />
      <header className="gutter pt-6 md:pt-10">
        <Link href="/work" className="mono -ml-1 inline-flex h-11 items-center gap-2 px-1 text-mute transition-colors hover:text-paper">
          <ArrowLeft size={14} strokeWidth={1.5} /> Back to Work
        </Link>
        <div className="mt-4 grid gap-8 md:grid-cols-12">
          <h1 className="font-serif text-6xl leading-[0.92] md:col-span-8 md:text-[9rem]">{project.title}</h1>
          <dl className="mono grid grid-cols-[auto_1fr] content-end gap-x-6 gap-y-1.5 text-mute md:col-span-4 md:col-start-9">
            <dt>Date</dt>
            <dd className="text-paper">{formatDate(project.date)}</dd>
            <dt>Location</dt>
            <dd className="text-paper">{project.location}</dd>
            <dt>Category</dt>
            <dd className="text-paper">{project.categories.join(' / ')}</dd>
            <dt>Frames</dt>
            <dd className="text-paper normal-case">{photoCount(project)}</dd>
          </dl>
        </div>
        {project.description && <p className="mt-8 max-w-xl text-[15px] leading-relaxed">{project.description}</p>}
      </header>

      {cover && (
        <div className="gutter mt-10">
          <button
            type="button"
            className="tile w-full"
            aria-label={`Open cover: ${cover.title}`}
            onClick={() => open(items, coverIndex)}
          >
            <MediaImage item={cover} eager sizes="100vw" className="aspect-[4/3] w-full md:aspect-[21/9]" />
          </button>
          <p className="mono mt-2 flex justify-between text-[10px] text-mute">
            <span>Cover · {cover.title}</span>
            <span>{cover.location}</span>
          </p>
        </div>
      )}

      <section aria-label={`${project.title}, all frames`} className="mt-20 md:mt-28">
        <ProjectStory items={items} onOpen={(i) => open(items, i)} />
      </section>

      {films.length > 0 && (
        <section aria-label="Film" className="gutter mb-24">
          <h2 className="mono mb-4 text-accent">Film</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {films.map((f) => (
              <button key={f.id} type="button" className="tile text-left" onClick={() => open(items, items.indexOf(f))} aria-label={`Play film: ${f.title}`}>
                <MediaImage item={f} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="aspect-video w-full" />
                <p className="mono mt-2 text-mute">{f.title}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      <nav aria-label="Project navigation" className="gutter grid grid-cols-2 border-y border-line">
        <Link href={`/work/${prev.slug}`} className="group flex flex-col gap-1 py-6 pr-4">
          <span className="mono flex items-center gap-2 text-mute"><ArrowLeft size={14} strokeWidth={1.5} /> Previous</span>
          <span className="font-serif text-3xl leading-none transition-colors group-hover:text-accent md:text-5xl">{prev.title}</span>
        </Link>
        <Link href={`/work/${next.slug}`} className="group flex flex-col items-end gap-1 border-l border-line py-6 pl-4 text-right">
          <span className="mono flex items-center gap-2 text-mute">Next <ArrowRight size={14} strokeWidth={1.5} /></span>
          <span className="font-serif text-3xl leading-none transition-colors group-hover:text-accent md:text-5xl">{next.title}</span>
        </Link>
      </nav>

      {related.length > 0 && (
        <section aria-labelledby="related" className="gutter mt-16">
          <h2 id="related" className="mono mb-6 text-accent">Related projects</h2>
          <div className="grid gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
