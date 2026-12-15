/**
 * Turns a pasted YouTube or Vimeo link into the pieces the site needs.
 * Pure functions (no browser or build-tool APIs) so they are easy to test.
 */
export type Provider = 'youtube' | 'vimeo'
export interface RemoteVideo {
  provider: Provider
  id: string
  /** Vimeo "unlisted" videos carry a private hash in the link. */
  hash?: string
}

const YT_ID = /^[\w-]{11}$/

export function parseVideoUrl(raw?: string | null): RemoteVideo | null {
  const text = (raw ?? '').trim()
  if (!text) return null
  let u: URL
  try {
    u = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`)
  } catch {
    return null
  }
  const host = u.hostname.replace(/^(www|m|music)\./, '')
  const parts = u.pathname.split('/').filter(Boolean)

  if (host === 'youtu.be') return YT_ID.test(parts[0] ?? '') ? { provider: 'youtube', id: parts[0] } : null
  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const v = u.searchParams.get('v')
    if (v && YT_ID.test(v)) return { provider: 'youtube', id: v }
    const i = parts.findIndex((p) => ['embed', 'shorts', 'live', 'v'].includes(p))
    if (i >= 0 && YT_ID.test(parts[i + 1] ?? '')) return { provider: 'youtube', id: parts[i + 1] }
    return null
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const i = parts.findIndex((p) => /^\d+$/.test(p))
    if (i < 0) return null
    const hash = /^[0-9a-f]{6,}$/i.test(parts[i + 1] ?? '') ? parts[i + 1] : u.searchParams.get('h') || undefined
    return { provider: 'vimeo', id: parts[i], hash }
  }
  return null
}

/** The full player. Starts playing because the visitor just clicked. */
export function playUrl(v: RemoteVideo): string {
  if (v.provider === 'youtube') {
    return `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`
  }
  return `https://player.vimeo.com/video/${v.id}?autoplay=1&dnt=1${v.hash ? `&h=${v.hash}` : ''}`
}

/** A silent, chrome-free loop of one stretch of the video, for the hover highlight. */
export function previewUrl(v: RemoteVideo, start: number, end: number): string {
  const s = Math.max(0, Math.floor(start))
  const e = Math.max(s + 1, Math.floor(end))
  if (v.provider === 'youtube') {
    const q = new URLSearchParams({
      autoplay: '1', mute: '1', controls: '0', disablekb: '1', fs: '0', iv_load_policy: '3',
      modestbranding: '1', playsinline: '1', rel: '0', loop: '1', playlist: v.id, start: String(s), end: String(e),
    })
    return `https://www.youtube-nocookie.com/embed/${v.id}?${q}`
  }
  // Vimeo's background mode has no end point, so it loops the whole film from `start`
  return `https://player.vimeo.com/video/${v.id}?background=1&autoplay=1&muted=1&loop=1&dnt=1${v.hash ? `&h=${v.hash}` : ''}#t=${s}s`
}

/** YouTube posters are free. Vimeo has no stable thumbnail address, so it needs an uploaded poster. */
export function defaultPoster(v: RemoteVideo): string | null {
  return v.provider === 'youtube' ? `https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg` : null
}
