import { getCategory } from '../utils/categories'
import { canBook, hasStarted, isSoldOut } from '../utils/events'
import { formatDate, formatPrice, formatTime } from '../utils/format'

function bookLabel(event) {
  if (hasStarted(event)) return 'Already started'
  if (isSoldOut(event)) return 'Sold out'
  return 'Book tickets'
}

export default function EventCard({ event, onBook, actions }) {
  const category = getCategory(event.category)
  const date = new Date(event.date_time)
  const seats = Number(event.seats_available)
  const lowStock = seats > 0 && seats <= 10

  return (
    <article className="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-ink-600 hover:shadow-2xl hover:shadow-violet-950/60">
      <div className={`relative h-32 bg-gradient-to-br ${category.gradient} p-4`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.35),transparent_45%)]" />
        <div className="relative flex items-start justify-between">
          <span className="rounded-full bg-black/25 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
            {category.emoji} {category.label}
          </span>
          <div className="rounded-xl bg-white/90 px-3 py-1.5 text-center text-ink-950 shadow-lg">
            <div className="text-[10px] font-bold uppercase tracking-wider text-fuchsia-600">
              {date.toLocaleDateString('en-IN', { month: 'short' })}
            </div>
            <div className="text-xl font-extrabold leading-none">{date.getDate()}</div>
          </div>
        </div>
        <span className="absolute bottom-3 left-4 font-mono text-[11px] tracking-widest text-white/80">{event.event_code}</span>
      </div>

      <div className="relative flex items-center">
        <span className="absolute -left-3 h-6 w-6 rounded-full bg-ink-950" />
        <span className="mx-4 w-full border-t-2 border-dashed border-ink-700" />
        <span className="absolute -right-3 h-6 w-6 rounded-full bg-ink-950" />
      </div>

      <div className="flex flex-1 flex-col p-5 pt-3">
        <h3 className="text-lg font-bold leading-snug text-white">{event.name}</h3>
        <dl className="mt-3 space-y-1.5 text-sm text-slate-400">
          <div className="flex items-center gap-2">
            <dt aria-label="Venue">📍</dt>
            <dd>{event.venue}</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt aria-label="When">🕒</dt>
            <dd>
              {formatDate(event.date_time)} · {formatTime(event.date_time)}
            </dd>
          </div>
        </dl>

        <div className="mt-auto pt-5">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <div className="text-xs uppercase tracking-wide text-slate-500">From</div>
              <div className="text-xl font-extrabold text-white">{formatPrice(event.ticket_price)}</div>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                seats === 0
                  ? 'bg-rose-500/15 text-rose-300'
                  : lowStock
                    ? 'bg-amber-500/15 text-amber-300'
                    : 'bg-emerald-500/15 text-emerald-300'
              }`}
            >
              {seats === 0 ? 'No seats left' : `${seats} seats left`}
            </span>
          </div>

          {onBook && (
            <button className="btn-primary w-full" disabled={!canBook(event)} onClick={() => onBook(event)}>
              {bookLabel(event)}
            </button>
          )}
          {actions && <div className="mt-3 flex flex-wrap gap-2">{actions}</div>}
        </div>
      </div>
    </article>
  )
}
