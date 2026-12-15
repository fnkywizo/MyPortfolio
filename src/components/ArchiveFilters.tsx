import type { FilterOption } from '../site.config'

interface Props {
  options: FilterOption[]
  active: string
  onChange: (value: string) => void
  label: string
}

/** Lighter, quieter filters for Work and Dump: plain words, a slash between each. */
export function ArchiveFilters({ options, active, onChange, label }: Props) {
  return (
    <div role="group" aria-label={label} className="no-scrollbar -mx-[var(--gutter)] flex items-center overflow-x-auto px-[var(--gutter)]">
      {options.map((o, i) => (
        <span key={o.value} className="flex shrink-0 items-center">
          {i > 0 && (
            <span aria-hidden="true" className="px-3 text-line">
              /
            </span>
          )}
          <button
            type="button"
            aria-pressed={o.value === active}
            onClick={() => onChange(o.value)}
            className={`flex h-11 items-center text-[13px] transition-colors duration-150 ${
              o.value === active ? 'text-paper underline decoration-accent decoration-1 underline-offset-[7px]' : 'text-mute hover:text-paper'
            }`}
          >
            {o.label}
          </button>
        </span>
      ))}
    </div>
  )
}
