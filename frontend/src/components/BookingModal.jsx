import { useState } from 'react'
import { Link } from 'react-router-dom'
import Modal from './Modal'
import Perforation from './Perforation'
import { bookTickets } from '../api/events'
import { getCategory } from '../utils/categories'
import { bookingTotal, validateTicketCount } from '../utils/events'
import { formatAmount, formatPrice, formatShortDate, formatTime, getErrorMessage } from '../utils/format'

const MAX_PER_ORDER = 10

function MiniTicket({ event, stub, torn = false, children }) {
  const category = getCategory(event.category)
  return (
    <div className="relative flex">
      <div className={`relative min-w-0 flex-1 rounded-l-lg p-4 ${category.stock}`}>
        <div className="font-display text-[24px] font-extrabold uppercase leading-none">{event.name}</div>
        <div className="mt-2 text-sm">{event.venue}</div>
        <div className="text-sm">
          {formatShortDate(event.date_time)} at {formatTime(event.date_time)}
        </div>
        {children}
      </div>
      <div className={`flex ${torn ? 'animate-tear' : ''}`}>
        <Perforation />
        <div className={`flex w-24 flex-col items-center justify-center rounded-r-lg p-3 text-center ${category.stock}`}>{stub}</div>
      </div>
    </div>
  )
}

function Confirmed({ event, count, onClose }) {
  return (
    <div>
      <div className="pr-3">
        <MiniTicket
          event={event}
          torn
          stub={
            <>
              <span className="font-display text-[32px] font-black leading-none">{count}</span>
              <span className="text-xs">{count === 1 ? 'ticket' : 'tickets'}</span>
            </>
          }
        >
          <div className="mt-4 flex justify-end">
            <span className="animate-stamp inline-block rounded border-[3px] border-stamp px-3 py-0.5 font-display text-2xl font-black uppercase text-stamp">
              Booked
            </span>
          </div>
        </MiniTicket>
      </div>
      <p className="mt-6 text-[15px] text-ink-soft">
        {count} {count === 1 ? 'seat is' : 'seats are'} held in your name. Total paid: {formatAmount(bookingTotal(event.ticket_price, count))}.
      </p>
      <div className="mt-6 flex justify-end gap-3">
        <button className="button-line" onClick={onClose}>
          Done
        </button>
        <Link to="/bookings" className="button-ink">
          See my bookings
        </Link>
      </div>
    </div>
  )
}

export default function BookingModal({ event, onClose, onBooked }) {
  const seats = Number(event.seats_available)
  const limit = Math.min(seats, MAX_PER_ORDER)
  const [tickets, setTickets] = useState('1')
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [booked, setBooked] = useState(0)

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
      setBooked(count)
      onBooked(booking, count)
    } catch (err) {
      setServerError(getErrorMessage(err, 'The booking did not go through. Try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  if (booked) {
    return (
      <Modal title="Booking confirmed" onClose={onClose}>
        <Confirmed event={event} count={booked} onClose={onClose} />
      </Modal>
    )
  }

  return (
    <Modal title="Book tickets" onClose={onClose}>
      <MiniTicket
        event={event}
        stub={
          <>
            <span className="font-display text-[22px] font-extrabold leading-none">{formatAmount(event.ticket_price)}</span>
            <span className="mt-1 text-xs">each</span>
          </>
        }
      />

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label htmlFor="tickets" className="field-label">Tickets</label>
          <div className="flex items-center gap-2">
            <button type="button" className="button-line h-11 w-11 p-0 text-xl" onClick={() => step(-1)} aria-label="Decrease">
              −
            </button>
            <input
              id="tickets"
              inputMode="numeric"
              className="field h-11 w-20 text-center text-lg font-semibold"
              value={tickets}
              onChange={(e) => setTickets(e.target.value)}
            />
            <button type="button" className="button-line h-11 w-11 p-0 text-xl" onClick={() => step(1)} aria-label="Increase">
              +
            </button>
            <span className="ml-2 text-sm text-ink-soft">{seats} available</span>
          </div>
          {validationError && tickets !== '' && <p className="mt-2 text-sm font-medium text-stamp">{validationError}</p>}
        </div>

        <div className="flex items-baseline justify-between border-t border-ink/15 pt-4">
          <span className="text-[15px] text-ink-soft">Total</span>
          <span data-testid="total" className="font-display text-[36px] font-black leading-none">
            {formatPrice(bookingTotal(event.ticket_price, count))}
          </span>
        </div>

        {serverError && <p className="rounded-md bg-white px-3 py-2 text-sm font-medium text-stamp">{serverError}</p>}

        <div className="flex justify-end gap-3">
          <button type="button" className="button-line" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="button-ink" disabled={Boolean(validationError) || submitting}>
            {submitting ? 'Booking...' : 'Confirm booking'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
