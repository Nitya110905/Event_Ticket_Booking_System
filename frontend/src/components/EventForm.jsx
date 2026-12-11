import { useState } from 'react'
import { CATEGORIES } from '../utils/categories'
import { getErrorMessage, toDateTimeLocal } from '../utils/format'

function initialValues(event) {
  return {
    event_code: event?.event_code ?? '',
    name: event?.name ?? '',
    venue: event?.venue ?? '',
    category: event?.category ?? '',
    date_time: toDateTimeLocal(event?.date_time),
    ticket_price: event?.ticket_price != null ? String(Number(event.ticket_price)) : '',
    seats_available: event?.seats_available != null ? String(event.seats_available) : '',
  }
}

function validate(values) {
  if (Object.values(values).some((value) => String(value).trim() === '')) return 'Please fill in every field'
  if (Number.isNaN(new Date(values.date_time).getTime())) return 'Enter a valid date and time'
  if (Number(values.ticket_price) < 0) return 'Ticket price cannot be negative'
  if (!/^\d+$/.test(values.seats_available)) return 'Seats must be a whole number of 0 or more'
  return ''
}

function toPayload(values) {
  return {
    event_code: values.event_code.trim().toUpperCase(),
    name: values.name.trim(),
    venue: values.venue.trim(),
    category: values.category,
    date_time: new Date(values.date_time).toISOString(),
    ticket_price: Number(values.ticket_price),
    seats_available: Number(values.seats_available),
  }
}

export default function EventForm({ event, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => initialValues(event))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const editing = Boolean(event)

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const problem = validate(values)
    if (problem) {
      setError(problem)
      return
    }
    setError('')
    setSaving(true)
    try {
      await onSubmit(toPayload(values))
    } catch (err) {
      setError(getErrorMessage(err, 'The event was not saved. Check the fields and try again.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="event_code" className="field-label">Event code</label>
          <input id="event_code" name="event_code" className="field uppercase" placeholder="CON-001" value={values.event_code} onChange={handleChange} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="name" className="field-label">Name</label>
          <input id="name" name="name" className="field" placeholder="Summer Music Festival" value={values.name} onChange={handleChange} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="venue" className="field-label">Venue</label>
          <input id="venue" name="venue" className="field" placeholder="City Arena, Ahmedabad" value={values.venue} onChange={handleChange} />
        </div>
        <div>
          <label htmlFor="category" className="field-label">Category</label>
          <select id="category" name="category" className="field" value={values.category} onChange={handleChange}>
            <option value="">Choose a category</option>
            {CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="date_time" className="field-label">Date & time</label>
          <input id="date_time" name="date_time" type="datetime-local" className="field" value={values.date_time} onChange={handleChange} />
        </div>
        <div>
          <label htmlFor="ticket_price" className="field-label">Ticket price (₹)</label>
          <input id="ticket_price" name="ticket_price" type="number" min="0" step="0.01" className="field" value={values.ticket_price} onChange={handleChange} />
        </div>
        <div>
          <label htmlFor="seats_available" className="field-label">Seats</label>
          <input id="seats_available" name="seats_available" type="number" min="0" className="field" value={values.seats_available} onChange={handleChange} />
        </div>
      </div>

      {error && <p className="rounded-md bg-white px-3 py-2 text-sm font-medium text-stamp">{error}</p>}

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" className="button-line" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="button-ink" disabled={saving}>
          {saving ? 'Saving...' : editing ? 'Save changes' : 'Create event'}
        </button>
      </div>
    </form>
  )
}
