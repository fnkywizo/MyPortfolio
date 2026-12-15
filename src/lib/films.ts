import type { Item } from './types'
import { makeItem } from './content'
import { collection } from './collection'
import { defaultPoster, parseVideoUrl, type RemoteVideo } from './videoUrl'

/** One file per film in src/content/films/<slug>.json. The file name is the film's address. */
interface RawFilm {
  title: string
  date: string
  url?: string
  video?: string
  preview?: string
  previewStart?: number
  previewEnd?: number
  poster?: string
  duration?: string
  role?: string
  location?: string
  description?: string
  /** The film page template: every part below is optional and only shown when filled in. */
  synopsis?: string
  credits?: { role?: string; name?: string }[]
  specs?: { label?: string; value?: string }[]
  process?: string
  stills?: string[]
  screenings?: string[]
  sortOrder?: number
}

export interface Film {
  id: string
  slug: string
  title: string
  date: string
  duration: string
  role: string
  location: string
  description: string
  synopsis: string[]
  credits: { role: string; name: string }[]
  specs: { label: string; value: string }[]
  process: string[]
  stills: Item[]
  screenings: string[]
  poster: Item
  /** YouTube / Vimeo, when a link was given. Used for the full player. */
  remote: RemoteVideo | null
  /** Your own video file for the full player (used when there is no link). */
  video: string | null
  /** A short silent clip for the hover highlight (5 to 10 seconds is ideal). */
  preview: string | null
  previewStart: number
  previewEnd: number
  sortOrder: number
}

const paras = (t?: string) => (t ?? '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean)

const files = collection<RawFilm>(require.context('../content/films', false, /\.json$/))

export const films: Film[] = Object.entries(files)
  .map(([slug, f]): Film | null => {
    const remote = parseVideoUrl(f.url)
    const posterUrl = f.poster || (remote ? defaultPoster(remote) : null)
    if (!posterUrl || (!remote && !f.video)) return null
    const start = Math.max(0, Number(f.previewStart ?? 0))
    const end = Math.max(start + 1, Number(f.previewEnd ?? start + 8))
    return {
      id: slug, slug, title: f.title, date: f.date, duration: f.duration ?? '', role: f.role ?? '',
      location: f.location ?? '', description: f.description ?? '',
      synopsis: paras(f.synopsis), process: paras(f.process),
      credits: (f.credits ?? []).filter((c) => c.name).map((c) => ({ role: c.role ?? '', name: c.name! })),
      specs: (f.specs ?? []).filter((c) => c.value).map((c) => ({ label: c.label ?? '', value: c.value! })),
      stills: (f.stills ?? []).filter(Boolean).map((u, i) => makeItem(u, `${f.title}, still ${i + 1}`)),
      screenings: (f.screenings ?? []).filter(Boolean),
      poster: makeItem(posterUrl, f.title), remote, video: f.video || null, preview: f.preview || null,
      previewStart: start, previewEnd: end, sortOrder: f.sortOrder ?? 100,
    }
  })
  .filter((f): f is Film => f !== null)
  .sort((a, b) => a.sortOrder - b.sortOrder || b.date.localeCompare(a.date))
