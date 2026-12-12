import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BookingsPage from './BookingsPage'
import * as bookingsApi from '../api/bookings'
import { loginAs, renderWithProviders } from '../test/utils'

vi.mock('../api/bookings')

const upcoming = new Date(Date.now() + 86400000 * 3).toISOString()
const finished = new Date(Date.now() - 86400000 * 3).toISOString()

const bookings = [
  {
    id: 1,
    tickets: 2,
    total_price: '998.00',
    status: 'confirmed',
    booked_at: '2026-06-01T10:00:00Z',
    event: { id: 10, name: 'Jazz Evening', venue: 'Moon Club', category: 'concert', date_time: upcoming, ticket_price: '499.00' },
  },
  {
    id: 2,
    tickets: 1,
    total_price: '300.00',
    status: 'cancelled',
    booked_at: '2026-06-01T10:00:00Z',
    event: { id: 11, name: 'Tech Summit', venue: 'Expo Centre', category: 'conference', date_time: upcoming, ticket_price: '300.00' },
  },
  {
    id: 3,
    tickets: 4,
    total_price: '800.00',
    status: 'confirmed',
    booked_at: '2026-05-01T10:00:00Z',
    event: { id: 12, name: 'Derby Day', venue: 'City Stadium', category: 'sports', date_time: finished, ticket_price: '200.00' },
  },
]

describe('BookingsPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    loginAs()
    bookingsApi.fetchMyBookings.mockResolvedValue(bookings)
  })

  it('lists the user bookings', async () => {
    renderWithProviders(<BookingsPage />)
    expect(await screen.findByText('Jazz Evening')).toBeInTheDocument()
    expect(screen.getByText('Tech Summit')).toBeInTheDocument()
    expect(screen.getByText('Derby Day')).toBeInTheDocument()
    expect(screen.getByText('₹998')).toBeInTheDocument()
  })

  it('only offers cancel on bookings that can still be cancelled', async () => {
    renderWithProviders(<BookingsPage />)
    await screen.findByText('Jazz Evening')
    expect(screen.getAllByRole('button', { name: /cancel booking/i })).toHaveLength(1)
  })

  it('cancels a booking after confirmation', async () => {
    bookingsApi.cancelBooking.mockResolvedValue({ ...bookings[0], status: 'cancelled' })
    renderWithProviders(<BookingsPage />)
    await screen.findByText('Jazz Evening')
    await userEvent.click(screen.getByRole('button', { name: /cancel booking/i }))
    const dialog = screen.getByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: /yes, cancel/i }))
    expect(bookingsApi.cancelBooking).toHaveBeenCalledWith(1)
    expect(await screen.findByText(/booking cancelled/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument()
  })

  it('shows an empty state when there are no bookings', async () => {
    bookingsApi.fetchMyBookings.mockResolvedValue([])
    renderWithProviders(<BookingsPage />)
    expect(await screen.findByText(/no bookings yet/i)).toBeInTheDocument()
  })
})

describe('BookingsPage summary', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    loginAs()
  })

  it('adds up confirmed bookings only', async () => {
    bookingsApi.fetchMyBookings.mockResolvedValue(bookings)
    renderWithProviders(<BookingsPage />)
    expect(await screen.findByText('6 tickets held, ₹1,798 in total.')).toBeInTheDocument()
  })

  it('says so when nothing is held', async () => {
    bookingsApi.fetchMyBookings.mockResolvedValue([bookings[1]])
    renderWithProviders(<BookingsPage />)
    expect(await screen.findByText(/no tickets held right now/i)).toBeInTheDocument()
  })
})
