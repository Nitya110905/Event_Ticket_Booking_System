export function CardSkeleton() {
  return (
    <div className="card animate-pulse overflow-hidden">
      <div className="h-32 bg-ink-800" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-3/4 rounded bg-ink-800" />
        <div className="h-4 w-1/2 rounded bg-ink-800" />
        <div className="h-4 w-2/3 rounded bg-ink-800" />
        <div className="h-10 rounded-xl bg-ink-800" />
      </div>
    </div>
  )
}

export function EmptyState({ icon = '🎟️', title, message, action }) {
  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      <div className="text-5xl">{icon}</div>
      <h3 className="mt-4 text-lg font-bold">{title}</h3>
      {message && <p className="mt-1 max-w-sm text-sm text-slate-400">{message}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <EmptyState
      icon="⚠️"
      title="Something went wrong"
      message={message}
      action={onRetry && <button className="btn-ghost" onClick={onRetry}>Try again</button>}
    />
  )
}
