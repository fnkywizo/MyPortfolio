import { PageMeta } from '../components/PageMeta'
import Link from 'next/link'
import { site } from '../site.config'
import { makeItem } from '../lib/content'
import { MediaImage } from '../components/MediaImage'

export default function About() {
  const portrait = makeItem(site.about.portrait, site.about.portraitAlt)

  return (
    <div className="page-enter gutter grid gap-10 pb-6 pt-8 md:grid-cols-12 md:gap-14 md:pt-14">
      <PageMeta
        title="About — anzhu.mov"
        description="I'm Anshu — a photographer and visual creative interested in people, places, movement, and the little moments that make a story."
        path="/about"
        image={site.about.portrait}
      />
      <figure className="m-0 md:col-span-5 lg:col-span-4">
        <MediaImage item={portrait} eager sizes="(min-width:1024px) 33vw, (min-width:768px) 40vw, 100vw" className="w-full" style={{ aspectRatio: portrait.ratio }} />
        <figcaption className="mono mt-2 text-[10px] text-mute">Placeholder portrait. Replace public/images/about-portrait.webp.</figcaption>
      </figure>

      <div className="md:col-span-7 md:col-start-6 lg:col-start-6">
        <p className="mono text-mute">About</p>
        <h1 className="sr-only">About anzhu.mov</h1>
        <div className="mt-3 space-y-6 font-serif text-3xl leading-[1.15] md:text-5xl">
          {site.about.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        <div className="mt-14 grid gap-10 sm:grid-cols-2">
          <section aria-labelledby="interests">
            <h2 id="interests" className="mono mb-3 text-accent">Areas of interest</h2>
            <ul className="space-y-1.5">
              {site.about.interests.map((i) => (
                <li key={i} className="border-b border-line pb-1.5 text-[15px]">
                  {i}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="elsewhere">
            <h2 id="elsewhere" className="mono mb-3 text-accent">Elsewhere</h2>
            <ul className="space-y-1.5 text-[15px]">
              <li className="border-b border-line pb-1.5">
                <a href={`mailto:${site.email}`} className="transition-colors hover:text-accent">Email</a>
              </li>
              <li className="border-b border-line pb-1.5">
                <a href={site.instagram} target="_blank" rel="noreferrer" className="transition-colors hover:text-accent">Instagram</a>
              </li>
              <li className="border-b border-line pb-1.5">
                <Link href="/contact" className="transition-colors hover:text-accent">Say hello →</Link>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
