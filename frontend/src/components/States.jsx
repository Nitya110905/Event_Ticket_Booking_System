export function CardSkeleton() {
  return (
    <div className="flex h-56 animate-pulse rounded-lg bg-paper-deep" aria-hidden="true">
      <div className="flex-1 space-y-3 p-5">
        <div className="h-4 w-1/3 rounded bg-ink/10" />
        <div className="h-8 w-3/4 rounded bg-ink/10" />
        <div className="h-4 w-1/2 rounded bg-ink/10" />
      </div>
      <div className="w-36 border-l-2 border-dashed border-ink/10" />
    </div>
  )
}

export function EmptyState({ title, message, action }) {
  return (
    <div className="rounded-lg border-2 border-dashed border-ink/20 px-6 py-14">
      <h3 className="font-display text-[28px] font-extrabold uppercase leading-none">{title}</h3>
      {message && <p className="mt-3 max-w-md text-[15px] text-ink-soft">{message}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <EmptyState
      title="This page didn't load"
      message={message}
      action={
        onRetry && (
          <button className="button-line" onClick={onRetry}>
            Try again
          </button>
        )
      }
    />
  )
}
