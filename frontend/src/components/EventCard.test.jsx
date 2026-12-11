import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EventCard from './EventCard'

const base = {
  id: 1,
  event_code: 'CON-101',
  name: 'Indie Night',
  venue: 'Blue Hall',
  category: 'concert',
  date_time: new Date(Date.now() + 86400000 * 5).toISOString(),
  ticket_price: '799.00',
  seats_available: 40,
}

describe('EventCard', () => {
  it('shows the event details', () => {
    render(<EventCard event={base} onBook={() => {}} />)
    expect(screen.getByText('Indie Night')).toBeInTheDocument()
    expect(screen.getByText('Blue Hall')).toBeInTheDocument()
    expect(screen.getByText('₹799.00')).toBeInTheDocument()
    expect(screen.getByText(/40 seats left/i)).toBeInTheDocument()
  })

  it('calls onBook when Book is clicked', async () => {
    const onBook = vi.fn()
    render(<EventCard event={base} onBook={onBook} />)
    await userEvent.click(screen.getByRole('button', { name: /book/i }))
    expect(onBook).toHaveBeenCalledWith(base)
  })

  it('disables booking when sold out', () => {
    render(<EventCard event={{ ...base, seats_available: 0 }} onBook={() => {}} />)
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled()
  })

  it('disables booking once the event has started', () => {
    const started = { ...base, date_time: new Date(Date.now() - 60000).toISOString() }
    render(<EventCard event={started} onBook={() => {}} />)
    expect(screen.getByRole('button', { name: /started/i })).toBeDisabled()
  })
})
