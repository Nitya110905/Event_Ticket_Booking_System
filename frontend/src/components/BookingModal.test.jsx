import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render as rtlRender, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import userEvent from '@testing-library/user-event'
import BookingModal from './BookingModal'
import * as eventsApi from '../api/events'

vi.mock('../api/events')

const render = (ui) => rtlRender(<MemoryRouter>{ui}</MemoryRouter>)

const event = {
  id: 7,
  event_code: 'TH-7',
  name: 'Hamlet Live',
  venue: 'Royal Stage',
  category: 'theatre',
  date_time: new Date(Date.now() + 86400000).toISOString(),
  ticket_price: '250.00',
  seats_available: 5,
}

describe('BookingModal', () => {
  beforeEach(() => vi.resetAllMocks())

  it('updates the total as tickets change', async () => {
    render(<BookingModal event={event} onClose={() => {}} onBooked={() => {}} />)
    expect(screen.getByTestId('total')).toHaveTextContent('₹250.00')
    await userEvent.click(screen.getByRole('button', { name: /increase/i }))
    expect(screen.getByTestId('total')).toHaveTextContent('₹500.00')
  })

  it('does not let tickets exceed available seats', async () => {
    render(<BookingModal event={event} onClose={() => {}} onBooked={() => {}} />)
    const input = screen.getByLabelText(/^tickets$/i)
    await userEvent.clear(input)
    await userEvent.type(input, '9')
    expect(screen.getByText(/only 5 seats/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /confirm/i })).toBeDisabled()
  })

  it('books the chosen number of tickets', async () => {
    const booking = { id: 1, tickets: 2 }
    eventsApi.bookTickets.mockResolvedValue(booking)
    const onBooked = vi.fn()
    render(<BookingModal event={event} onClose={() => {}} onBooked={onBooked} />)
    await userEvent.click(screen.getByRole('button', { name: /increase/i }))
    await userEvent.click(screen.getByRole('button', { name: /confirm/i }))
    expect(eventsApi.bookTickets).toHaveBeenCalledWith(7, 2)
    expect(onBooked).toHaveBeenCalledWith(booking, 2)
    expect(await screen.findByText(/2 seats are held/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /see my bookings/i })).toHaveAttribute('href', '/bookings')
  })

  it('shows the server error when booking fails', async () => {
    eventsApi.bookTickets.mockRejectedValue({ response: { status: 400, data: { error: 'Not enough seats' } } })
    render(<BookingModal event={event} onClose={() => {}} onBooked={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: /confirm/i }))
    expect(await screen.findByText('Not enough seats')).toBeInTheDocument()
  })
})
