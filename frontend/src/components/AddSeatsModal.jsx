import { useState } from 'react'
import Modal from './Modal'
import { getErrorMessage } from '../utils/format'

const QUICK_PICKS = [10, 25, 50, 100]

export default function AddSeatsModal({ event, onSubmit, onClose }) {
  const [seats, setSeats] = useState('50')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!/^\d+$/.test(seats) || Number(seats) < 1) {
      setError('Enter a whole number of at least 1')
      return
    }
    setError('')
    setSaving(true)
    try {
      await onSubmit(Number(seats))
    } catch (err) {
      setError(getErrorMessage(err, 'The seats were not added. Try again.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title="Add seats" onClose={onClose}>
      <p className="text-[15px] text-ink-soft">
        <span className="font-semibold text-ink">{event.name}</span> currently has {event.seats_available} seats available.
      </p>
      <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
        <div>
          <label htmlFor="seats" className="field-label">Seats to add</label>
          <input id="seats" className="field" inputMode="numeric" value={seats} onChange={(e) => setSeats(e.target.value)} />
        </div>
        <div className="flex gap-2">
          {QUICK_PICKS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setSeats(String(value))}
              className="flex-1 rounded-md border border-ink/25 py-1.5 text-sm font-medium hover:border-ink"
            >
              +{value}
            </button>
          ))}
        </div>
        {error && <p className="rounded-md bg-white px-3 py-2 text-sm font-medium text-stamp">{error}</p>}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button type="button" className="button-line" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="button-ink" disabled={saving}>
            {saving ? 'Adding...' : 'Add seats'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
