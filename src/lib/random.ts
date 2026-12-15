/** Small deterministic helpers: same seed, same result. */

export function hashStr(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A generator for one named thing (e.g. one photo) under one seed. */
export const rngFor = (seed: number, key: string) => mulberry32(hashStr(key) ^ seed)

export function shuffled<T>(list: readonly T[], seed: number): T[] {
  const a = [...list]
  const rnd = mulberry32(seed)
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Re-orders a list so neighbours don't share a key (e.g. the same project
 * twice in a row) wherever the data allows it.
 */
export function spreadAdjacent<T>(list: readonly T[], key: (t: T) => string): T[] {
  const a = [...list]
  for (let i = 1; i < a.length; i++) {
    if (key(a[i]) !== key(a[i - 1])) continue
    let j = i + 1
    while (j < a.length && key(a[j]) === key(a[i - 1])) j++
    if (j < a.length) [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const SEED_KEY = 'anzhu:seed'

export function newSeed(): number {
  const s = (Math.random() * 2 ** 32) >>> 0
  try {
    sessionStorage.setItem(SEED_KEY, String(s))
  } catch {
    /* storage unavailable: seed lives in memory only */
  }
  return s
}

/** Stable for the browser session; a fresh visit gets a new arrangement. */
export function getSessionSeed(): number {
  try {
    const raw = sessionStorage.getItem(SEED_KEY)
    if (raw) return Number(raw) >>> 0
  } catch {
    /* ignore */
  }
  return newSeed()
}
