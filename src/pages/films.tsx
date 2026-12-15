import { PageMeta } from '../components/PageMeta'
import { useCallback, useMemo, useRef } from 'react'
import { useRouter } from 'next/router'
import { site } from '../site.config'
import { films } from '../lib/films'
import { useElementWidth } from '../lib/hooks'
import { FilmTile } from '../components/FilmTile'
import { FilmPlayer } from '../components/FilmPlayer'

const perRow = (w: number) => (w < 640 ? 1 : w < 1024 ? 2 : 3)

export default function Films() {
  const [ref, width] = useElementWidth<HTMLDivElement>()
  const router = useRouter()
  const openedHere = useRef(false)
  const watch = router.query.watch
  const index = films.findIndex((film) => film.slug === watch)

  // Opening pushes one entry. Cycling films replaces it, so Back always closes the player.
  const open = (slug: string) => {
    openedHere.current = true
    void router.push({ pathname: '/films', query: { watch: slug } }, undefined, { shallow: true, scroll: false })
  }
  const go = useCallback((i: number) => {
    void router.replace({ pathname: '/films', query: { watch: films[i].slug } }, undefined, { shallow: true, scroll: false })
  }, [router])
  const close = useCallback(() => {
    if (openedHere.current) router.back()
    else void router.replace('/films', undefined, { shallow: true, scroll: false })
  }, [router])

  const cols = perRow(width)
  const rows = useMemo(() => {
    const out: { film: (typeof films)[number]; index: number }[][] = []
    films.forEach((film, index) => {
      if (index % cols === 0) out.push([])
      out[out.length - 1].push({ film, index })
    })
    return out
  }, [cols])

  return (
    <div className="page-enter">
      <PageMeta
        title="Short Films — anzhu.mov"
        description={`${site.filmsIntro} Short films, highlights and moving-image work.`}
        path="/films"
        image={films[0]?.poster.full}
      />
      <header className="gutter pb-6 pt-8 md:pt-14">
        <p className="mono text-mute">
          {films.length} {films.length === 1 ? 'film' : 'films'} /{' '}
          <span className="hover-only">hover to preview, click to watch</span>
          <span className="touch-only">tap to watch</span>
        </p>
        <h1 className="mt-2 font-serif text-7xl leading-[0.9] md:text-9xl">Short Films</h1>
        <p className="mt-4 max-w-md text-[15px]">{site.filmsIntro}</p>
      </header>

      <div ref={ref} className="px-1 sm:px-2">
        {films.length === 0 && <p className="mono gutter py-24 text-mute">No films yet.</p>}
        <div className="flex flex-col gap-1.5" role="list" aria-label="Short films">
          {rows.map((row, ri) => (
            <div key={ri} className="film-row" role="presentation">
              {row.map(({ film, index: i }) => (
                <div key={film.id} role="listitem" className="film-cell">
                  <FilmTile film={film} index={i} eager={i < 3} onOpen={() => open(film.slug)} />
                </div>
              ))}
              {row.length < cols && Array.from({ length: cols - row.length }, (_, k) => <div key={`s${k}`} className="film-spacer" aria-hidden="true" />)}
            </div>
          ))}
        </div>
      </div>

      {index >= 0 && <FilmPlayer films={films} index={index} onIndex={go} onClose={close} />}
    </div>
  )
}
