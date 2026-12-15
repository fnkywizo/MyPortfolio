interface Props {
  shown: number
  total: number
  step: number
  onMore: () => void
}

export function LoadMore({ shown, total, step, onMore }: Props) {
  const remaining = total - shown
  if (remaining <= 0) {
    return <p className="mono py-14 text-center text-mute">End of roll · {total} frames</p>
  }
  return (
    <div className="flex flex-col items-center gap-3 py-14">
      <button
        type="button"
        onClick={onMore}
        className="mono border border-line px-6 py-3 text-paper transition-colors duration-150 hover:border-accent hover:text-accent"
      >
        Load {Math.min(step, remaining)} more
      </button>
      <p className="mono text-mute" aria-live="polite">
        {shown} of {total}
      </p>
    </div>
  )
}
