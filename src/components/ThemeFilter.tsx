import { useEffect, useRef } from 'react'
import type { FilterOption } from '../site.config'

interface Props {
  options: FilterOption[]
  active: string
  onChange: (value: string) => void
  counts?: Record<string, number>
  label: string
}

/**
 * Keyword filters for the Home collage. Buttons, not links: they change what
 * is shown without navigating. Scrolls sideways on small screens.
 */
export function ThemeFilter({ options, active, onChange, counts, label }: Props) {
  const wrap = useRef<HTMLDivElement>(null)

  // keep the active keyword in view on narrow screens
  useEffect(() => {
    // Sideways only: scrollIntoView would also scroll the whole page down to this row.
    const box = wrap.current
    const el = box?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (box && el) box.scrollLeft = el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2
  }, [active])

  return (
    <div ref={wrap} role="group" aria-label={label} className="no-scrollbar -mx-[var(--gutter)] flex gap-x-6 overflow-x-auto px-[var(--gutter)]">
      {options.map((o) => {
        const on = o.value === active
        const count = counts?.[o.value]
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={`mono relative flex h-11 shrink-0 items-center gap-1.5 transition-colors duration-150 ${on ? 'text-paper' : 'text-mute hover:text-paper'}`}
          >
            {o.label}
            {count !== undefined && <sup className={`text-[9px] ${on ? 'text-accent' : 'text-mute/70'}`}>{count}</sup>}
            <span aria-hidden="true" className={`absolute inset-x-0 bottom-2 h-px origin-left bg-accent transition-transform duration-200 ${on ? 'scale-x-100' : 'scale-x-0'}`} />
          </button>
        )
      })}
    </div>
  )
}
