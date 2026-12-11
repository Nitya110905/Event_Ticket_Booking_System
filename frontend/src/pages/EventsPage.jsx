import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import EventCard from '../components/EventCard'
import BookingModal from '../components/BookingModal'
import SearchFilters from '../components/SearchFilters'
import { EMPTY_FILTERS, hasActiveFilters } from '../utils/filters'
import { CardSkeleton, EmptyState, ErrorState } from '../components/States'
import { fetchEvents, searchEvents } from '../api/events'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { getErrorMessage } from '../utils/format'

export default function EventsPage() {
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [events, setEvents] = useState([])
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)

  const load = useCallback(async (activeFilters) => {
    setLoading(true)
    setError('')
    try {
      const data = hasActiveFilters(activeFilters) ? await searchEvents(activeFilters) : await fetchEvents()
      setEvents(data)
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load events'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load(filters)
  }, [filters, load])

  const handleBooked = (booking, count) => {
    setEvents((current) =>
      current.map((event) =>
        event.id === selected.id ? { ...event, seats_available: Number(event.seats_available) - count } : event,
      ),
    )
    setSelected(null)
    toast.success(`Booked ${count} ticket${count > 1 ? 's' : ''} for ${selected.name}`)
  }

  const filtered = hasActiveFilters(filters)

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-ink-700 bg-gradient-to-br from-violet-600/30 via-ink-900 to-fuchsia-600/20 px-6 py-10 sm:px-10">
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-fuchsia-500/30 blur-3xl" />
        <div className="absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-violet-500/30 blur-3xl" />
        <div className="relative">
          <p className="text-sm font-semibold text-violet-300">Hey {user?.username} 👋</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">What are you up for next?</h1>
          <p className="mt-2 max-w-xl text-slate-300">
            Browse upcoming concerts, conferences, sports and theatre. Pick your seats in seconds.
          </p>
        </div>
      </section>

      <SearchFilters onSearch={setFilters} />

      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-xl font-bold">{filtered ? 'Search results' : 'Upcoming events'}</h2>
          {!loading && !error && <span className="text-sm text-slate-500">{events.length} found</span>}
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={() => load(filters)} />
        ) : events.length === 0 ? (
          <EmptyState
            icon={filtered ? '🔎' : '🎟️'}
            title={filtered ? 'No events match your search' : 'No upcoming events yet'}
            message={filtered ? 'Try a different name, category or date range.' : 'Check back soon, new events are added all the time.'}
            action={filtered && <button className="btn-ghost" onClick={() => setFilters(EMPTY_FILTERS)}>Clear filters</button>}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {events.map((event) => (
              <EventCard key={event.id} event={event} onBook={setSelected} />
            ))}
          </div>
        )}
      </section>

      {selected && (
        <BookingModal
          event={selected}
          onClose={() => setSelected(null)}
          onBooked={(booking, count) => {
            handleBooked(booking, count)
            setTimeout(() => navigate('/bookings'), 0)
          }}
        />
      )}
    </div>
  )
}
