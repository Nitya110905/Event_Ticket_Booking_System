import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog'
import { EmptyState, ErrorState } from '../components/States'
import { cancelBooking, fetchMyBookings } from '../api/bookings'
import { useToast } from '../context/ToastContext'
import { getCategory } from '../utils/categories'
import { canCancelBooking, hasStarted } from '../utils/events'
import { formatDate, formatPrice, formatTime, getErrorMessage } from '../utils/format'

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

function StatusBadge({ booking }) {
  if (booking.status === 'cancelled') {
    return <span className="rounded-full bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-300">Cancelled</span>
  }
  if (hasStarted(booking.event)) {
    return <span className="rounded-full bg-slate-500/20 px-2.5 py-1 text-xs font-semibold text-slate-300">Attended</span>
  }
  return <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">Confirmed</span>
}

function BookingRow({ booking, onCancel }) {
  const { event } = booking
  const category = getCategory(event.category)
  const cancelled = booking.status === 'cancelled'

  return (
    <article className={`card flex flex-col overflow-hidden sm:flex-row ${cancelled ? 'opacity-60' : ''}`}>
      <div className={`flex items-center justify-between bg-gradient-to-br ${category.gradient} px-5 py-4 sm:w-40 sm:flex-col sm:justify-center sm:text-center`}>
        <span className="text-3xl">{category.emoji}</span>
        <div className="text-white">
          <div className="text-xs font-bold uppercase tracking-wider opacity-80">
            {new Date(event.date_time).toLocaleDateString('en-IN', { month: 'short' })}
          </div>
          <div className="text-3xl font-extrabold leading-none">{new Date(event.date_time).getDate()}</div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={`text-lg font-bold text-white ${cancelled ? 'line-through' : ''}`}>{event.name}</h3>
            <StatusBadge booking={booking} />
          </div>
          <p className="mt-1 text-sm text-slate-400">
            📍 {event.venue} · 🕒 {formatDate(event.date_time)}, {formatTime(event.date_time)}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Booking #{booking.id} · booked on {formatDate(booking.booked_at)}
          </p>
        </div>

        <div className="flex items-center justify-between gap-6 sm:justify-end">
          <div className="text-right">
            <div className="text-xs text-slate-500">
              {booking.tickets} ticket{booking.tickets > 1 ? 's' : ''}
            </div>
            <div className="text-xl font-extrabold text-white">{formatPrice(booking.total_price)}</div>
          </div>
          {canCancelBooking(booking) && (
            <button className="btn-danger" onClick={() => onCancel(booking)} aria-label="Cancel booking">
              Cancel
            </button>
          )}
        </div>
      </div>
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
      setError(getErrorMessage(err, 'Could not load your bookings'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const visible = useMemo(() => bookings.filter((booking) => matchesTab(booking, tab)), [bookings, tab])

  const totalSpent = useMemo(
    () => bookings.filter((b) => b.status === 'confirmed').reduce((sum, b) => sum + Number(b.total_price), 0),
    [bookings],
  )

  const confirmCancel = async () => {
    setCancelling(true)
    try {
      await cancelBooking(pending.id)
      setBookings((current) => current.map((b) => (b.id === pending.id ? { ...b, status: 'cancelled' } : b)))
      toast.success('Booking cancelled. Your seats have been released.')
      setPending(null)
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not cancel this booking'))
    } finally {
      setCancelling(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold">My Bookings</h1>
          <p className="mt-1 text-slate-400">All your tickets in one place.</p>
        </div>
        {!loading && bookings.length > 0 && (
          <div className="card flex gap-6 px-5 py-3 text-sm">
            <div>
              <div className="text-slate-500">Bookings</div>
              <div className="text-lg font-bold">{bookings.length}</div>
            </div>
            <div>
              <div className="text-slate-500">Total spent</div>
              <div className="text-lg font-bold">{formatPrice(totalSpent)}</div>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key)}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              tab === item.key ? 'bg-white text-ink-950' : 'bg-ink-800 text-slate-400 hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card h-28 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No bookings yet"
          message="When you book tickets they will show up here."
          action={<Link to="/" className="btn-primary">Browse events</Link>}
        />
      ) : visible.length === 0 ? (
        <EmptyState icon="🗂️" title="Nothing here" message="No bookings in this tab." />
      ) : (
        <div className="space-y-4">
          {visible.map((booking) => (
            <BookingRow key={booking.id} booking={booking} onCancel={setPending} />
          ))}
        </div>
      )}

      {pending && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={`Your ${pending.tickets} ticket${pending.tickets > 1 ? 's' : ''} for ${pending.event.name} will be released. This cannot be undone.`}
          confirmLabel="Yes, cancel"
          danger
          busy={cancelling}
          onConfirm={confirmCancel}
          onClose={() => setPending(null)}
        />
      )}
    </div>
  )
}
