import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AdminPage from './AdminPage'
import * as eventsApi from '../api/events'
import { loginAs, renderWithProviders } from '../test/utils'

vi.mock('../api/events')

const event = {
  id: 5,
  event_code: 'CF-9',
  name: 'Dev Conf',
  venue: 'Hall A',
  category: 'conference',
  date_time: new Date(Date.now() + 86400000 * 10).toISOString(),
  ticket_price: '999.00',
  seats_available: 120,
}

describe('AdminPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    loginAs({ email: 'admin@example.com', is_admin: true })
    eventsApi.fetchEvents.mockResolvedValue([event])
  })

  it('lists events with stats', async () => {
    renderWithProviders(<AdminPage />)
    expect(await screen.findByText('Dev Conf')).toBeInTheDocument()
    expect(screen.getByTestId('summary')).toHaveTextContent('1 event, 1 on sale, 0 sold out, 120 seats open.')
  })

  it('adds seats to an event', async () => {
    eventsApi.addSeats.mockResolvedValue({ ...event, seats_available: 170 })
    renderWithProviders(<AdminPage />)
    await userEvent.click(await screen.findByRole('button', { name: /add seats to dev conf/i }))
    const dialog = screen.getByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: '+50' }))
    await userEvent.click(within(dialog).getByRole('button', { name: /^add seats$/i }))
    expect(eventsApi.fetchEvents).toHaveBeenCalledWith({ includePast: true })
    expect(eventsApi.addSeats).toHaveBeenCalledWith(5, 50)
    expect(await screen.findByText('170')).toBeInTheDocument()
    expect(screen.getByTestId('summary')).toHaveTextContent('170 seats open')
  })

  it('deletes an event after confirming', async () => {
    eventsApi.deleteEvent.mockResolvedValue()
    renderWithProviders(<AdminPage />)
    await userEvent.click(await screen.findByRole('button', { name: /delete dev conf/i }))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /^delete event$/i }))
    expect(eventsApi.deleteEvent).toHaveBeenCalledWith(5)
    expect(await screen.findByText(/no events yet/i)).toBeInTheDocument()
  })

  it('opens the edit form prefilled', async () => {
    renderWithProviders(<AdminPage />)
    await userEvent.click(await screen.findByRole('button', { name: /edit dev conf/i }))
    expect(screen.getByLabelText(/event code/i)).toHaveValue('CF-9')
  })
})
