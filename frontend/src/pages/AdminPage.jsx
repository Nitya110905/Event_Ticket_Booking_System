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
import { formatDate, formatPrice, formatTime, getErrorMessage } from '../utils/format'

function Stat({ label, value, accent }) {
  return (
    <div className="card p-5">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</div>
      <div className={`mt-2 text-3xl font-extrabold ${accent}`}>{value}</div>
    </div>
  )
}

function EventStatus({ event }) {
  if (hasStarted(event)) return <span className="text-xs font-semibold text-slate-400">Started</span>
  if (isSoldOut(event)) return <span className="text-xs font-semibold text-rose-300">Sold out</span>
  return <span className="text-xs font-semibold text-emerald-300">On sale</span>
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
      setEvents(await fetchEvents())
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load events'))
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
    if (!term) return events
    return events.filter((e) => [e.name, e.event_code, e.venue].some((field) => field?.toLowerCase().includes(term)))
  }, [events, query])

  const handleSave = async (payload) => {
    if (editing === 'new') {
      const created = await createEvent(payload)
      setEvents((current) => [...current, created])
      toast.success(`${created.name} created`)
    } else {
      const updated = await updateEvent(editing.id, payload)
      setEvents((current) => current.map((e) => (e.id === updated.id ? updated : e)))
      toast.success(`${updated.name} updated`)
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
      toast.success(`${deleteTarget.name} deleted`)
      setDeleteTarget(null)
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete the event'))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold">Manage events</h1>
          <p className="mt-1 text-slate-400">Create, update and keep an eye on every event.</p>
        </div>
        <button className="btn-primary" onClick={() => setEditing('new')}>
          ＋ New event
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total events" value={stats.total} accent="text-white" />
        <Stat label="On sale" value={stats.onSale} accent="text-emerald-300" />
        <Stat label="Sold out" value={stats.soldOut} accent="text-rose-300" />
        <Stat label="Seats open" value={stats.seats.toLocaleString('en-IN')} accent="text-violet-300" />
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-ink-700 p-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-bold">All events</h2>
          <input
            className="input sm:max-w-xs"
            placeholder="Filter by name, code or venue"
            aria-label="Filter events"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="space-y-3 p-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-ink-800" />
            ))}
          </div>
        ) : error ? (
          <div className="p-4">
            <ErrorState message={error} onRetry={load} />
          </div>
        ) : visible.length === 0 ? (
          <div className="p-4">
            <EmptyState icon="🗓️" title="No events found" message="Create your first event to get started." />
          </div>
        ) : (
          <ul className="divide-y divide-ink-700">
            {visible.map((event) => {
              const category = getCategory(event.category)
              return (
                <li key={event.id} className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center">
                  <div className="flex flex-1 items-center gap-4">
                    <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-xl ${category.gradient}`}>
                      {category.emoji}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate font-semibold text-white">{event.name}</span>
                        <span className="rounded bg-ink-700 px-1.5 py-0.5 font-mono text-[11px] text-slate-300">{event.event_code}</span>
                      </div>
                      <div className="mt-0.5 text-sm text-slate-400">
                        {event.venue} · {formatDate(event.date_time)}, {formatTime(event.date_time)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 text-sm">
                    <div>
                      <div className="text-slate-500">Price</div>
                      <div className="font-semibold">{formatPrice(event.ticket_price)}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">Seats</div>
                      <div className="font-semibold">{event.seats_available}</div>
                    </div>
                    <div className="w-16">
                      <EventStatus event={event} />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button className="btn-ghost px-3 py-2 text-xs" onClick={() => setEditing(event)} aria-label={`Edit ${event.name}`}>
                      Edit
                    </button>
                    <button className="btn-ghost px-3 py-2 text-xs" onClick={() => setSeatTarget(event)} aria-label={`Add seats to ${event.name}`}>
                      + Seats
                    </button>
                    <button className="btn-danger px-3 py-2 text-xs" onClick={() => setDeleteTarget(event)} aria-label={`Delete ${event.name}`}>
                      Delete
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {editing && (
        <Modal title={editing === 'new' ? 'Create event' : 'Edit event'} onClose={() => setEditing(null)} size="max-w-2xl">
          <EventForm event={editing === 'new' ? null : editing} onSubmit={handleSave} onCancel={() => setEditing(null)} />
        </Modal>
      )}

      {seatTarget && <AddSeatsModal event={seatTarget} onSubmit={handleAddSeats} onClose={() => setSeatTarget(null)} />}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete event?"
          message={`${deleteTarget.name} (${deleteTarget.event_code}) will be removed permanently.`}
          confirmLabel="Delete"
          danger
          busy={deleting}
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
