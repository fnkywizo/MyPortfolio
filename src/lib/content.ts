import metaJson from '../content/media-meta.json'
import { collection } from './collection'
import type { Item, MediaMeta, Photo, Project } from './types'

/**
 * Content lives in two folders, one JSON file per entry:
 *   src/content/photos/<id>.json        (the file name IS the photo id)
 *   src/content/projects/<slug>.json    (the file name IS the project id and URL slug)
 * Both are read at build time. A photo's project is worked out from the projects'
 * imageIds lists, so there is only one place to say what belongs where.
 */
type RawPhoto = Omit<Photo, 'id' | 'thumbnail' | 'projectId' | 'isFeatured' | 'caption' | 'location' | 'poster' | 'video' | 'src' | 'isDump' | 'mediaType'> &
  Partial<Pick<Photo, 'thumbnail' | 'isFeatured' | 'caption' | 'location' | 'poster' | 'video' | 'src' | 'isDump' | 'mediaType'>>
type RawProject = Omit<Project, 'id' | 'slug' | 'featured' | 'description'> & Partial<Pick<Project, 'featured' | 'description'>>

const photoFiles = collection<RawPhoto>(require.context('../content/photos', false, /\.json$/))
const projectFiles = collection<RawProject>(require.context('../content/projects', false, /\.json$/))

const meta = metaJson as unknown as Record<string, MediaMeta>
const FALLBACK: MediaMeta = { w: 1600, h: 1067, tw: 900, th: 600, blur: '' }

/** /images/a.jpg -> /images/thumbs/a.webp (what `npm run images` produces) */
export const thumbFor = (url: string) =>
  url.startsWith('/images/') ? url.replace(/^\/images\//, '/images/thumbs/').replace(/\.[a-z0-9]+$/i, '.webp') : url

export const projects: Project[] = Object.entries(projectFiles)
  .map(([id, p]): Project => ({ featured: true, description: '', ...p, id, slug: id }))
  .sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title))

const projectOfPhoto = new Map<string, string>()
for (const pr of projects) for (const id of pr.imageIds ?? []) if (!projectOfPhoto.has(id)) projectOfPhoto.set(id, pr.id)

function toItem(p: Photo): Item {
  const full = p.mediaType === 'video' ? (p.poster ?? p.thumbnail) : p.src
  const m = meta[full] ?? FALLBACK
  return { ...p, full, thumb: p.thumbnail || thumbFor(full), w: m.w, h: m.h, tw: m.tw, th: m.th, blur: m.blur, ratio: m.w / m.h }
}

/** Build an Item for a standalone image (About portrait, etc.). */
export function makeItem(src: string, alt: string): Item {
  return toItem({
    id: `static:${src}`, src, thumbnail: thumbFor(src), alt, title: alt, caption: '',
    date: '1970-01-01', location: '', categories: [], projectId: null, isFeatured: false, isDump: false, mediaType: 'image',
  })
}

/** Every photo and video. */
export const items: Item[] = Object.entries(photoFiles)
  .map(([id, p]) => {
    return toItem({
      caption: '', location: '', isFeatured: false, isDump: false, mediaType: 'image', ...p,
      src: (p.mediaType === 'video' ? p.video : undefined) || p.src || '',
      thumbnail: p.thumbnail ?? '', id, projectId: projectOfPhoto.get(id) ?? null,
    } as Photo)
  })
  .filter((i) => Boolean(i.src))

export const itemsById = new Map(items.map((i) => [i.id, i]))

export const dumpItems: Item[] = items.filter((i) => i.isDump)

export const getProject = (slug: string | undefined) => projects.find((p) => p.slug === slug)

export const projectItems = (p: Project): Item[] =>
  p.imageIds.map((id) => itemsById.get(id)).filter((i): i is Item => Boolean(i))

export const projectById = (id: string | null) => (id ? projects.find((p) => p.id === id) : undefined)

export const coverOf = (p: Project): Item | undefined => itemsById.get(p.coverImage) ?? projectItems(p)[0]

/** Projects that share the most categories with `p`, topped up with the rest. */
export function relatedProjects(p: Project, n = 3): Project[] {
  return projects
    .filter((x) => x.id !== p.id)
    .map((x) => ({ x, score: x.categories.filter((c) => p.categories.includes(c)).length }))
    .sort((a, b) => b.score - a.score || a.x.sortOrder - b.x.sortOrder)
    .slice(0, n)
    .map((r) => r.x)
}

export function adjacentProjects(p: Project) {
  const i = projects.findIndex((x) => x.id === p.id)
  return { prev: projects[(i - 1 + projects.length) % projects.length], next: projects[(i + 1) % projects.length] }
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export function formatDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  if (!y || !m || !d) return date
  return `${d} ${MONTHS[m - 1]} ${y}`
}
export const yearOf = (date: string) => date.slice(0, 4)
export const pad2 = (n: number) => String(n).padStart(2, '0')
export const titleCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
