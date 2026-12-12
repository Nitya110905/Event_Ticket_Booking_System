import { useCallback, useEffect, useMemo, useState } from 'react'
import EventCard from '../components/EventCard'
import BookingModal from '../components/BookingModal'
import SearchFilters from '../components/SearchFilters'
import { CardSkeleton, EmptyState, ErrorState } from '../components/States'
import { fetchEvents, searchEvents } from '../api/events'
import { useToast } from '../context/ToastContext'
import { canBook } from '../utils/events'
import { EMPTY_FILTERS, hasActiveFilters } from '../utils/filters'
import { formatShortDate, getErrorMessage } from '../utils/format'

function NextUp({ events }) {
  const next = useMemo(
    () => events.filter((e) => canBook(e)).sort((a, b) => new Date(a.date_time) - new Date(b.date_time))[0],
    [events],
  )
  if (!next) return null
  return (
    <p className="mt-4 max-w-2xl text-lg text-ink-soft">
      Next up: <span className="font-semibold text-ink">{next.name}</span> at {next.venue}, {formatShortDate(next.date_time)}.
    </p>
  )
}

export default function EventsPage() {
  const toast = useToast()
  const [events, setEvents] = useState([])
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [formKey, setFormKey] = useState(0)

  const load = useCallback(async (activeFilters) => {
    setLoading(true)
    setError('')
    try {
      const data = hasActiveFilters(activeFilters) ? await searchEvents(activeFilters) : await fetchEvents()
      setEvents([...data].sort((a, b) => new Date(a.date_time) - new Date(b.date_time)))
    } catch (err) {
      setError(getErrorMessage(err, 'The events list could not be loaded.'))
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
        event.id === selected.id
          ? { ...event, seats_available: booking?.event?.seats_available ?? Number(event.seats_available) - count }
          : event,
      ),
    )
    toast.success(`Booked ${count} ${count === 1 ? 'ticket' : 'tickets'} for ${selected.name}`)
  }

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS)
    setFormKey((key) => key + 1)
  }

  const filtered = hasActiveFilters(filters)

  return (
    <div>
      <header className="mb-10">
        <h1 className="font-display text-[64px] font-black uppercase leading-[0.85] sm:text-[96px]">What's on</h1>
        {!filtered && <NextUp events={events} />}
      </header>

      <SearchFilters key={formKey} onSearch={setFilters} />

      <section className="mt-10" aria-live="polite">
        <div className="mb-5 flex items-baseline gap-3 border-b border-ink/15 pb-3">
          <h2 className="font-display text-[28px] font-extrabold uppercase leading-none">{filtered ? 'Search results' : 'Upcoming'}</h2>
          {!loading && !error && (
            <span className="text-sm text-ink-soft">
              {events.length} {events.length === 1 ? 'event' : 'events'}
            </span>
          )}
        </div>

        {loading ? (
          <div className="grid gap-6 lg:grid-cols-2">
            {Array.from({ length: 4 }, (_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={() => load(filters)} />
        ) : events.length === 0 ? (
          <EmptyState
            title={filtered ? 'No events match' : 'Nothing on sale yet'}
            message={
              filtered
                ? 'Try another name, pick a different category, or widen the dates and prices.'
                : 'New events show up here as soon as they go on sale.'
            }
            action={
              filtered && (
                <button className="button-line" onClick={clearFilters}>
                  Clear filters
                </button>
              )
            }
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {events.map((event) => (
              <EventCard key={event.id} event={event} onBook={setSelected} />
            ))}
          </div>
        )}
      </section>

      {selected && <BookingModal event={selected} onClose={() => setSelected(null)} onBooked={handleBooked} />}
    </div>
  )
}
