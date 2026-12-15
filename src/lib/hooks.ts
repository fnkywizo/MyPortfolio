import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { getSessionSeed, newSeed } from './random'
import { useRouter } from 'next/router'

/** Live content-box width of an element. */
export function useElementWidth<T extends HTMLElement>(): [RefObject<T | null>, number] {
  const ref = useRef<T | null>(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const read = () => setWidth(Math.floor(el.getBoundingClientRect().width))
    read()
    let raf = 0
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(read)
    })
    ro.observe(el)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [])
  return [ref, width]
}

/** The arrangement seed: stable for the session, changed only by shuffle(). */
export function useSessionSeed() {
  const [seed, setSeed] = useState(0)
  useEffect(() => setSeed(getSessionSeed()), [])
  const shuffle = useCallback(() => setSeed(newSeed()), [])
  return { seed, shuffle }
}

/** Filter changes preserve scroll position and leave Back for page navigation. */
export function useFilters() {
  const router = useRouter()
  const params = router.query
  function update(key: string, value: string, fallback: string) {
    const query = { ...params }
    if (value === fallback) delete query[key]
    else query[key] = value
    void router.replace({ pathname: router.pathname, query }, undefined, { shallow: true, scroll: false })
  }
  return { params, update }
}
