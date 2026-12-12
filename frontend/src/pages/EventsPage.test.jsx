import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EventsPage from './EventsPage'
import * as eventsApi from '../api/events'
import { loginAs, renderWithProviders } from '../test/utils'

vi.mock('../api/events')

const soon = new Date(Date.now() + 86400000 * 2).toISOString()
const events = [
  { id: 1, event_code: 'C-1', name: 'Jazz Night', venue: 'Moon Club', category: 'concert', date_time: soon, ticket_price: '400.00', seats_available: 3 },
  { id: 2, event_code: 'S-1', name: 'Cup Final', venue: 'Stadium', category: 'sports', date_time: soon, ticket_price: '900.00', seats_available: 0 },
]

describe('EventsPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    loginAs({ email: 'nitya@example.com' })
    eventsApi.fetchEvents.mockResolvedValue(events)
  })

  it('lists upcoming events and the next bookable one', async () => {
    renderWithProviders(<EventsPage />)
    expect(await screen.findByText('Cup Final')).toBeInTheDocument()
    expect(screen.getByText('2 events')).toBeInTheDocument()
    expect(screen.getByText(/next up/i)).toHaveTextContent('Next up: Jazz Night at Moon Club')
  })

  it('uses the search endpoint when filtering', async () => {
    eventsApi.searchEvents.mockResolvedValue([events[1]])
    renderWithProviders(<EventsPage />)
    await screen.findByText('Cup Final')
    await userEvent.click(screen.getByRole('button', { name: /sports/i }))
    expect(await screen.findByText('Search results')).toBeInTheDocument()
    expect(eventsApi.searchEvents).toHaveBeenCalledWith(expect.objectContaining({ category: 'sports' }))
    expect(await screen.findByText('1 event')).toBeInTheDocument()
  })

  it('shows an empty state when the search finds nothing', async () => {
    eventsApi.searchEvents.mockResolvedValue([])
    renderWithProviders(<EventsPage />)
    await screen.findByText('Cup Final')
    await userEvent.type(screen.getByLabelText(/search by name/i), 'zzz')
    await userEvent.click(screen.getByRole('button', { name: /^search$/i }))
    expect(await screen.findByText(/no events match/i)).toBeInTheDocument()
  })

  it('reduces seats after a booking', async () => {
    eventsApi.bookTickets.mockResolvedValue({ id: 9, tickets: 2 })
    renderWithProviders(<EventsPage />)
    await screen.findByText('Cup Final')
    await userEvent.click(screen.getByRole('button', { name: /book tickets/i }))
    const dialog = screen.getByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: /increase/i }))
    await userEvent.click(within(dialog).getByRole('button', { name: /confirm/i }))
    expect(eventsApi.bookTickets).toHaveBeenCalledWith(1, 2)
    expect(await screen.findByText(/1 seat left/i)).toBeInTheDocument()
    expect(screen.getByText(/booked 2 tickets/i)).toBeInTheDocument()
  })

  it('shows an error with retry when loading fails', async () => {
    eventsApi.fetchEvents.mockRejectedValueOnce({ response: { status: 500, data: { detail: 'Server down' } } })
    renderWithProviders(<EventsPage />)
    expect(await screen.findByText('Server down')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /try again/i }))
    expect(await screen.findByText('Cup Final')).toBeInTheDocument()
  })
})
