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
      setError(getErrorMessage(err, 'Could not add seats'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title="Add seats" onClose={onClose}>
      <p className="text-sm text-slate-400">
        <span className="font-semibold text-white">{event.name}</span> currently has {event.seats_available} seats available.
      </p>
      <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
        <div>
          <label htmlFor="seats" className="label">Seats to add</label>
          <input id="seats" className="input" inputMode="numeric" value={seats} onChange={(e) => setSeats(e.target.value)} />
        </div>
        <div className="flex gap-2">
          {QUICK_PICKS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setSeats(String(value))}
              className="flex-1 rounded-lg border border-ink-600 bg-ink-800/60 py-1.5 text-sm font-semibold text-slate-300 hover:border-violet-400"
            >
              +{value}
            </button>
          ))}
        </div>
        {error && <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p>}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Adding...' : 'Add seats'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
