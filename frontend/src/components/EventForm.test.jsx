import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EventForm from './EventForm'

const fillValid = async () => {
  await userEvent.type(screen.getByLabelText(/event code/i), 'CON-55')
  await userEvent.type(screen.getByLabelText(/^name$/i), 'Rock Fest')
  await userEvent.type(screen.getByLabelText(/venue/i), 'Open Grounds')
  await userEvent.selectOptions(screen.getByLabelText(/category/i), 'concert')
  await userEvent.type(screen.getByLabelText(/date & time/i), '2030-01-15T19:30')
  await userEvent.type(screen.getByLabelText(/ticket price/i), '1200')
  await userEvent.type(screen.getByLabelText(/seats/i), '300')
}

describe('EventForm', () => {
  it('submits a cleaned up payload', async () => {
    const onSubmit = vi.fn().mockResolvedValue()
    render(<EventForm onSubmit={onSubmit} onCancel={() => {}} />)
    await fillValid()
    await userEvent.click(screen.getByRole('button', { name: /create event/i }))
    const payload = onSubmit.mock.calls[0][0]
    expect(payload).toMatchObject({
      event_code: 'CON-55',
      name: 'Rock Fest',
      venue: 'Open Grounds',
      category: 'concert',
      ticket_price: 1200,
      seats_available: 300,
    })
    expect(new Date(payload.date_time).getFullYear()).toBe(2030)
  })

  it('requires all fields', async () => {
    const onSubmit = vi.fn()
    render(<EventForm onSubmit={onSubmit} onCancel={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: /create event/i }))
    expect(screen.getByText(/fill in every field/i)).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('rejects negative prices', async () => {
    const onSubmit = vi.fn()
    render(<EventForm onSubmit={onSubmit} onCancel={() => {}} />)
    await fillValid()
    await userEvent.clear(screen.getByLabelText(/ticket price/i))
    await userEvent.type(screen.getByLabelText(/ticket price/i), '-5')
    await userEvent.click(screen.getByRole('button', { name: /create event/i }))
    expect(screen.getByText(/price cannot be negative/i)).toBeInTheDocument()
  })

  it('prefills values when editing', () => {
    const event = {
      id: 3,
      event_code: 'SP-1',
      name: 'Final Match',
      venue: 'Arena',
      category: 'sports',
      date_time: '2030-03-01T18:00:00',
      ticket_price: '500.00',
      seats_available: 80,
    }
    render(<EventForm event={event} onSubmit={() => {}} onCancel={() => {}} />)
    expect(screen.getByLabelText(/event code/i)).toHaveValue('SP-1')
    expect(screen.getByRole('button', { name: /save changes/i })).toBeInTheDocument()
  })

  it('shows the server error such as a duplicate code', async () => {
    const onSubmit = vi.fn().mockRejectedValue({ response: { status: 400, data: { event_code: ['Event code already exists'] } } })
    render(<EventForm onSubmit={onSubmit} onCancel={() => {}} />)
    await fillValid()
    await userEvent.click(screen.getByRole('button', { name: /create event/i }))
    expect(await screen.findByText('Event code already exists')).toBeInTheDocument()
  })
})
