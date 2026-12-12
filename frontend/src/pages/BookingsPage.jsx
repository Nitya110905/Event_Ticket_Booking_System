import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog'
import Perforation from '../components/Perforation'
import { EmptyState, ErrorState } from '../components/States'
import { cancelBooking, fetchMyBookings } from '../api/bookings'
import { useToast } from '../context/ToastContext'
import { getCategory } from '../utils/categories'
import { canCancelBooking, hasStarted } from '../utils/events'
import { formatAmount, formatShortDate, formatTime, getErrorMessage } from '../utils/format'

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'past', label: 'Past' },
  { key: 'cancelled', label: 'Cancelled' },
]

function matchesTab(booking, tab) {
  if (tab === 'cancelled') return booking.status === 'cancelled'
  if (tab === 'upcoming') return booking.status === 'confirmed' && !hasStarted(booking.event)
  if (tab === 'past') return booking.status === 'confirmed' && hasStarted(booking.event)
  return true
}

const plural = (count, word) => `${count} ${count === 1 ? word : `${word}s`}`

function BookingStub({ booking, onCancel }) {
  const { event } = booking
  const cancelled = booking.status === 'cancelled'
  const past = !cancelled && hasStarted(event)
  const date = new Date(event.date_time)
  const stock = cancelled || past ? 'bg-stock-grey' : getCategory(event.category).stock

  return (
    <article className={`relative flex rounded-lg ${stock}`}>
      <div className="flex w-20 shrink-0 flex-col items-center justify-center py-4 text-center sm:w-24">
        <span className="text-sm font-medium">{date.toLocaleDateString('en-IN', { month: 'short' })}</span>
        <span className="font-display text-[44px] font-black leading-none">{date.getDate()}</span>
      </div>

      <Perforation />

      <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0">
          <h3 className={`font-display text-[26px] font-extrabold uppercase leading-none ${cancelled ? 'line-through decoration-2' : ''}`}>
            {event.name}
          </h3>
          <p className="mt-2 text-[15px]">
            {event.venue}, {formatShortDate(event.date_time)} at {formatTime(event.date_time)}
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            Booking {booking.id}, made on {formatShortDate(booking.booked_at)}
            {past && '. This event has ended'}
          </p>
        </div>

        <div className="flex items-center justify-between gap-5 sm:justify-end">
          <div className="sm:text-right">
            <div className="text-sm">{plural(booking.tickets, 'ticket')}</div>
            <div className="font-display text-[26px] font-extrabold leading-none">{formatAmount(booking.total_price)}</div>
          </div>
          {canCancelBooking(booking) && (
            <button className="button-stamp bg-white/50 py-2" onClick={() => onCancel(booking)} aria-label="Cancel booking">
              Cancel
            </button>
          )}
        </div>
      </div>

      {cancelled && (
        <span className="pointer-events-none absolute bottom-5 right-5 -rotate-6 rounded border-2 border-stamp px-2 font-display text-xl font-black uppercase text-stamp sm:bottom-auto sm:right-40 sm:top-1/2 sm:-translate-y-1/2">
          Cancelled
        </span>
      )}
    </article>
  )
}

export default function BookingsPage() {
  const toast = useToast()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('all')
  const [pending, setPending] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setBookings(await fetchMyBookings())
    } catch (err) {
      setError(getErrorMessage(err, 'Your bookings could not be loaded.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const visible = useMemo(() => bookings.filter((booking) => matchesTab(booking, tab)), [bookings, tab])

  const summary = useMemo(() => {
    const confirmed = bookings.filter((b) => b.status === 'confirmed')
    return {
      tickets: confirmed.reduce((sum, b) => sum + Number(b.tickets), 0),
      spent: confirmed.reduce((sum, b) => sum + Number(b.total_price), 0),
    }
  }, [bookings])

  const confirmCancel = async () => {
    setCancelling(true)
    try {
      const updated = await cancelBooking(pending.id)
      setBookings((current) =>
        current.map((b) => (b.id === pending.id ? { ...b, ...(updated?.id ? updated : {}), status: 'cancelled' } : b)),
      )
      toast.success(`Booking cancelled. ${plural(pending.tickets, 'seat')} released.`)
      setPending(null)
    } catch (err) {
      toast.error(getErrorMessage(err, 'This booking could not be cancelled.'))
    } finally {
      setCancelling(false)
    }
  }

  return (
    <div>
      <header className="mb-8">
        <h1 className="font-display text-[56px] font-black uppercase leading-[0.85] sm:text-[80px]">My bookings</h1>
        {!loading && bookings.length > 0 && (
          <p className="mt-4 text-lg text-ink-soft">
            {summary.tickets > 0
              ? `${plural(summary.tickets, 'ticket')} held, ${formatAmount(summary.spent)} in total.`
              : 'No tickets held right now. Cancelled bookings stay listed below.'}
          </p>
        )}
      </header>

      <div className="mb-6 flex gap-6 overflow-x-auto border-b border-ink/15" role="tablist">
        {TABS.map((item) => (
          <button
            key={item.key}
            role="tab"
            aria-selected={tab === item.key}
            onClick={() => setTab(item.key)}
            className={`-mb-px whitespace-nowrap border-b-2 pb-3 text-[15px] font-medium transition-colors ${
              tab === item.key ? 'border-ink text-ink' : 'border-transparent text-ink-soft hover:text-ink'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-lg bg-paper-deep" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No bookings yet"
          message="Tickets you book show up here, with the option to cancel until the event starts."
          action={
            <Link to="/" className="button-ink">
              Find an event
            </Link>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState title={`No ${tab} bookings`} message="Switch tabs to see the rest of your bookings." />
      ) : (
        <div className="space-y-4">
          {visible.map((booking) => (
            <BookingStub key={booking.id} booking={booking} onCancel={setPending} />
          ))}
        </div>
      )}

      {pending && (
        <ConfirmDialog
          title="Cancel booking?"
          message={`Your ${plural(pending.tickets, 'ticket')} for ${pending.event.name} will be released for others to book. You can't undo this.`}
          confirmLabel="Yes, cancel booking"
          danger
          busy={cancelling}
          onConfirm={confirmCancel}
          onClose={() => setPending(null)}
        />
      )}
    </div>
  )
}
