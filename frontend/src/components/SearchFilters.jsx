import { useState } from 'react'
import { CATEGORIES } from '../utils/categories'

export const EMPTY_FILTERS = {
  name: '',
  venue: '',
  category: '',
  date_from: '',
  date_to: '',
  min_price: '',
  max_price: '',
}

export function hasActiveFilters(filters) {
  return Object.values(filters).some((value) => value !== '')
}

export default function SearchFilters({ onSearch, initial = EMPTY_FILTERS }) {
  const [filters, setFilters] = useState(initial)
  const [expanded, setExpanded] = useState(false)

  const update = (name, value) => setFilters((current) => ({ ...current, [name]: value }))
  const handleChange = (e) => update(e.target.name, e.target.value)

  const handleSubmit = (e) => {
    e.preventDefault()
    onSearch(filters)
  }

  const pickCategory = (value) => {
    const next = { ...filters, category: filters.category === value ? '' : value }
    setFilters(next)
    onSearch(next)
  }

  const reset = () => {
    setFilters(EMPTY_FILTERS)
    onSearch(EMPTY_FILTERS)
  }

  return (
    <form onSubmit={handleSubmit} className="card p-4 sm:p-5" role="search">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">🔍</span>
          <input
            name="name"
            aria-label="Search by name"
            placeholder="Search events by name..."
            className="input pl-10"
            value={filters.name}
            onChange={handleChange}
          />
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn-ghost flex-1 sm:flex-none" onClick={() => setExpanded((v) => !v)} aria-expanded={expanded}>
            ⚙️ Filters
          </button>
          <button type="submit" className="btn-primary flex-1 sm:flex-none">
            Search
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {CATEGORIES.map((category) => (
          <button
            key={category.value}
            type="button"
            onClick={() => pickCategory(category.value)}
            aria-pressed={filters.category === category.value}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              filters.category === category.value
                ? 'border-transparent bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white'
                : 'border-ink-600 bg-ink-800/60 text-slate-300 hover:border-violet-400/60'
            }`}
          >
            {category.emoji} {category.label}
          </button>
        ))}
        {hasActiveFilters(filters) && (
          <button type="button" onClick={reset} className="rounded-full px-3 py-1.5 text-xs font-semibold text-slate-400 hover:text-white">
            Clear all
          </button>
        )}
      </div>

      {expanded && (
        <div className="mt-4 grid gap-4 border-t border-ink-700 pt-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <label htmlFor="venue" className="label">Venue</label>
            <input id="venue" name="venue" className="input" placeholder="Any venue" value={filters.venue} onChange={handleChange} />
          </div>
          <div>
            <label htmlFor="date_from" className="label">From date</label>
            <input id="date_from" name="date_from" type="date" className="input [color-scheme:dark]" value={filters.date_from} onChange={handleChange} />
          </div>
          <div>
            <label htmlFor="date_to" className="label">To date</label>
            <input id="date_to" name="date_to" type="date" className="input [color-scheme:dark]" value={filters.date_to} onChange={handleChange} />
          </div>
          <div>
            <label htmlFor="min_price" className="label">Min price</label>
            <input id="min_price" name="min_price" type="number" min="0" className="input" placeholder="₹0" value={filters.min_price} onChange={handleChange} />
          </div>
          <div>
            <label htmlFor="max_price" className="label">Max price</label>
            <input id="max_price" name="max_price" type="number" min="0" className="input" placeholder="Any" value={filters.max_price} onChange={handleChange} />
          </div>
        </div>
      )}
    </form>
  )
}
