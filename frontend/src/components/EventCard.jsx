import Perforation from './Perforation'
import { getCategory } from '../utils/categories'
import { canBook, hasStarted, isSoldOut, seatsLabel } from '../utils/events'
import { formatAmount, formatShortDate, formatTime } from '../utils/format'

function bookLabel(event) {
  if (hasStarted(event)) return 'Already started'
  if (isSoldOut(event)) return 'Sold out'
  return 'Book tickets'
}

export default function EventCard({ event, onBook }) {
  const category = getCategory(event.category)
  const bookable = canBook(event)
  const seats = Number(event.seats_available)

  return (
    <article className={`relative flex rounded-lg text-ink ${bookable ? category.stock : 'bg-stock-grey'}`}>
      <div className="flex min-w-0 flex-1 flex-col p-5">
        <div className="flex items-baseline justify-between gap-3 text-sm font-medium">
          <span>{category.label}</span>
          <time dateTime={event.date_time} className="font-display text-lg font-bold">
            {formatShortDate(event.date_time)}
          </time>
        </div>
        <h3 className="font-display mt-3 text-[32px] font-extrabold uppercase leading-[0.95] break-words">{event.name}</h3>
        <p className="mt-3 text-[15px]">{event.venue}</p>
        <p className="text-[15px] text-ink-soft">Doors at {formatTime(event.date_time)}</p>
        <p className="mt-auto pt-4 text-xs text-ink-soft">No. {event.event_code}</p>
      </div>

      <Perforation />

      <div className="flex w-[8.75rem] shrink-0 flex-col justify-between gap-4 p-4 sm:w-36">
        <div>
          <div className="font-display text-[28px] font-extrabold leading-none">{formatAmount(event.ticket_price)}</div>
          <div className="mt-1 text-xs text-ink-soft">per ticket</div>
        </div>
        <div className={`text-sm font-semibold ${seats > 0 && seats <= 10 ? 'text-stamp' : ''}`}>{seatsLabel(seats)}</div>
        {onBook && (
          <button className="button-ink w-full whitespace-nowrap px-2 text-sm" disabled={!bookable} onClick={() => onBook(event)}>
            {bookLabel(event)}
          </button>
        )}
      </div>
    </article>
  )
}
