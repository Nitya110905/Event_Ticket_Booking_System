import { useCallback, useEffect, useMemo, useState } from 'react'
import AddSeatsModal from '../components/AddSeatsModal'
import ConfirmDialog from '../components/ConfirmDialog'
import EventForm from '../components/EventForm'
import Modal from '../components/Modal'
import { EmptyState, ErrorState } from '../components/States'
import { addSeats, createEvent, deleteEvent, fetchEvents, updateEvent } from '../api/events'
import { useToast } from '../context/ToastContext'
import { getCategory } from '../utils/categories'
import { hasStarted, isSoldOut } from '../utils/events'
import { formatAmount, formatShortDate, formatTime, getErrorMessage } from '../utils/format'

function statusOf(event) {
  if (hasStarted(event)) return { label: 'Started', tone: 'text-ink-faint' }
  if (isSoldOut(event)) return { label: 'Sold out', tone: 'text-stamp' }
  return { label: 'On sale', tone: 'text-ink' }
}

export default function AdminPage() {
  const toast = useToast()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const [seatTarget, setSeatTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setEvents(await fetchEvents({ includePast: true }))
    } catch (err) {
      setError(getErrorMessage(err, 'The events list could not be loaded.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const stats = useMemo(
    () => ({
      total: events.length,
      onSale: events.filter((e) => !hasStarted(e) && !isSoldOut(e)).length,
      soldOut: events.filter(isSoldOut).length,
      seats: events.reduce((sum, e) => sum + Number(e.seats_available), 0),
    }),
    [events],
  )

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    const sorted = [...events].sort((a, b) => new Date(a.date_time) - new Date(b.date_time))
    if (!term) return sorted
    return sorted.filter((e) => [e.name, e.event_code, e.venue].some((field) => field?.toLowerCase().includes(term)))
  }, [events, query])

  const handleSave = async (payload) => {
    if (editing === 'new') {
      const created = await createEvent(payload)
      setEvents((current) => [...current, created])
      toast.success(`Event created: ${created.name}`)
    } else {
      const updated = await updateEvent(editing.id, payload)
      setEvents((current) => current.map((e) => (e.id === updated.id ? updated : e)))
      toast.success(`Changes saved to ${updated.name}`)
    }
    setEditing(null)
  }

  const handleAddSeats = async (seats) => {
    const updated = await addSeats(seatTarget.id, seats)
    setEvents((current) =>
      current.map((e) =>
        e.id === seatTarget.id ? (updated?.id ? updated : { ...e, seats_available: Number(e.seats_available) + seats }) : e,
      ),
    )
    toast.success(`Added ${seats} seats to ${seatTarget.name}`)
    setSeatTarget(null)
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteEvent(deleteTarget.id)
      setEvents((current) => current.filter((e) => e.id !== deleteTarget.id))
      toast.success(`Event deleted: ${deleteTarget.name}`)
      setDeleteTarget(null)
    } catch (err) {
      toast.error(getErrorMessage(err, 'The event was not deleted. Try again.'))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <header className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-[56px] font-black uppercase leading-[0.85] sm:text-[80px]">Manage events</h1>
          {!loading && !error && (
            <p className="mt-4 text-lg text-ink-soft" data-testid="summary">
              {stats.total} {stats.total === 1 ? 'event' : 'events'}, {stats.onSale} on sale, {stats.soldOut} sold out,{' '}
              {stats.seats.toLocaleString('en-IN')} seats open.
            </p>
          )}
        </div>
        <button className="button-ink shrink-0" onClick={() => setEditing('new')}>
          Create event
        </button>
      </header>

      <div className="mb-4 flex items-center justify-between gap-4">
        <input
          type="search"
          className="field max-w-sm"
          placeholder="Filter by name, code or venue"
          aria-label="Filter events"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 animate-pulse rounded-md bg-paper-deep" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : visible.length === 0 ? (
        <EmptyState
          title={query ? 'No events found' : 'No events yet'}
          message={query ? 'No event matches that name, code or venue.' : 'Create the first event to put it on sale.'}
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-ink/15 bg-white/60">
          <table className="w-full min-w-[820px] text-left text-[15px]">
            <thead className="border-b border-ink/15 text-sm text-ink-soft">
              <tr>
                <th className="px-4 py-3 font-medium">Event</th>
                <th className="px-4 py-3 font-medium">When</th>
                <th className="px-4 py-3 font-medium">Venue</th>
                <th className="px-4 py-3 text-right font-medium">Price</th>
                <th className="px-4 py-3 text-right font-medium">Seats</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {visible.map((event) => {
                const category = getCategory(event.category)
                const status = statusOf(event)
                return (
                  <tr key={event.id} className="align-middle">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className={`h-8 w-1.5 shrink-0 rounded-full ${category.stock}`} title={category.label} />
                        <div>
                          <div className="font-semibold">{event.name}</div>
                          <div className="text-sm text-ink-soft">
                            {category.label}, {event.event_code}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {formatShortDate(event.date_time)}
                      <div className="text-sm text-ink-soft">{formatTime(event.date_time)}</div>
                    </td>
                    <td className="px-4 py-3">{event.venue}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatAmount(event.ticket_price)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{Number(event.seats_available).toLocaleString('en-IN')}</td>
                    <td className={`whitespace-nowrap px-4 py-3 text-sm font-medium ${status.tone}`}>{status.label}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1 whitespace-nowrap">
                        <button className="rounded-md px-2.5 py-1.5 text-sm font-medium hover:bg-paper-deep" onClick={() => setEditing(event)} aria-label={`Edit ${event.name}`}>
                          Edit
                        </button>
                        <button className="rounded-md px-2.5 py-1.5 text-sm font-medium hover:bg-paper-deep" onClick={() => setSeatTarget(event)} aria-label={`Add seats to ${event.name}`}>
                          Add seats
                        </button>
                        <button className="rounded-md px-2.5 py-1.5 text-sm font-medium text-stamp hover:bg-stamp hover:text-white" onClick={() => setDeleteTarget(event)} aria-label={`Delete ${event.name}`}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'Create event' : 'Edit event'} onClose={() => setEditing(null)} size="max-w-2xl">
          <EventForm event={editing === 'new' ? null : editing} onSubmit={handleSave} onCancel={() => setEditing(null)} />
        </Modal>
      )}

      {seatTarget && <AddSeatsModal event={seatTarget} onSubmit={handleAddSeats} onClose={() => setSeatTarget(null)} />}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete event?"
          message={`${deleteTarget.name} (${deleteTarget.event_code}) and every booking made for it will be removed. You can't undo this.`}
          confirmLabel="Delete event"
          danger
          busy={deleting}
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
