import { useState } from 'react'
import Modal from './Modal'
import { bookTickets } from '../api/events'
import { bookingTotal, validateTicketCount } from '../utils/events'
import { formatDate, formatPrice, formatTime, getErrorMessage } from '../utils/format'

const MAX_PER_ORDER = 10

export default function BookingModal({ event, onClose, onBooked }) {
  const seats = Number(event.seats_available)
  const limit = Math.min(seats, MAX_PER_ORDER)
  const [tickets, setTickets] = useState('1')
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const validationError = validateTicketCount(tickets, seats)
  const count = validationError ? 0 : Number(tickets)

  const step = (delta) => {
    const current = Number(tickets) || 0
    setTickets(String(Math.min(Math.max(current + delta, 1), limit)))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (validationError) return
    setServerError('')
    setSubmitting(true)
    try {
      const booking = await bookTickets(event.id, count)
      onBooked(booking, count)
    } catch (err) {
      setServerError(getErrorMessage(err, 'Booking failed'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal title="Book tickets" onClose={onClose}>
      <div className="rounded-xl border border-ink-700 bg-ink-800/50 p-4">
        <h3 className="font-bold text-white">{event.name}</h3>
        <p className="mt-1 text-sm text-slate-400">
          {event.venue} · {formatDate(event.date_time)}, {formatTime(event.date_time)}
        </p>
        <p className="mt-2 text-xs text-slate-500">
          {formatPrice(event.ticket_price)} per ticket · {seats} seats available
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        <div>
          <label htmlFor="tickets" className="label">Tickets</label>
          <div className="flex items-center gap-3">
            <button type="button" className="btn-ghost h-11 w-11 p-0 text-lg" onClick={() => step(-1)} aria-label="Decrease">
              −
            </button>
            <input
              id="tickets"
              inputMode="numeric"
              className="input h-11 text-center text-lg font-bold"
              value={tickets}
              onChange={(e) => setTickets(e.target.value)}
            />
            <button type="button" className="btn-ghost h-11 w-11 p-0 text-lg" onClick={() => step(1)} aria-label="Increase">
              +
            </button>
          </div>
          {validationError && tickets !== '' && <p className="mt-2 text-sm text-rose-300">{validationError}</p>}
        </div>

        <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-violet-500/15 to-fuchsia-500/15 px-4 py-3">
          <span className="text-sm text-slate-300">Total</span>
          <span data-testid="total" className="text-2xl font-extrabold text-white">
            {formatPrice(bookingTotal(event.ticket_price, count))}
          </span>
        </div>

        {serverError && <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{serverError}</p>}

        <div className="grid grid-cols-2 gap-3">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={Boolean(validationError) || submitting}>
            {submitting ? 'Booking...' : 'Confirm booking'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
