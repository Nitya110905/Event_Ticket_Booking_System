import { useState } from 'react'
import { CATEGORIES } from '../utils/categories'
import { EMPTY_FILTERS, hasActiveFilters } from '../utils/filters'

export default function SearchFilters({ onSearch, initial = EMPTY_FILTERS }) {
  const [filters, setFilters] = useState(initial)
  const [expanded, setExpanded] = useState(false)

  const handleChange = (e) => setFilters((current) => ({ ...current, [e.target.name]: e.target.value }))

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
    <form onSubmit={handleSubmit} role="search" className="space-y-4">
      <div className="flex gap-2">
        <input
          name="name"
          type="search"
          aria-label="Search by name"
          placeholder="Search by event name"
          className="field max-w-xl"
          value={filters.name}
          onChange={handleChange}
        />
        <button type="submit" className="button-ink">
          Search
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((category) => {
          const active = filters.category === category.value
          return (
            <button
              key={category.value}
              type="button"
              onClick={() => pickCategory(category.value)}
              aria-pressed={active}
              className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                active ? `${category.stock} border-ink` : 'border-ink/25 hover:border-ink'
              }`}
            >
              <span className={`h-2.5 w-2.5 rounded-full ${category.stock} ring-1 ring-ink/30`} aria-hidden="true" />
              {category.label}
            </button>
          )
        })}
        <button
          type="button"
          className="ml-1 px-2 py-1.5 text-sm font-medium text-ink-soft underline-offset-4 hover:text-ink hover:underline"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
        >
          {expanded ? 'Fewer filters' : 'More filters'}
        </button>
        {hasActiveFilters(filters) && (
          <button type="button" onClick={reset} className="px-2 py-1.5 text-sm font-medium text-stamp underline-offset-4 hover:underline">
            Clear filters
          </button>
        )}
      </div>

      {expanded && (
        <div className="grid gap-4 rounded-lg bg-paper-deep p-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label htmlFor="venue" className="field-label">Venue</label>
            <input id="venue" name="venue" className="field" placeholder="Any venue" value={filters.venue} onChange={handleChange} />
          </div>
          <div>
            <label htmlFor="date_from" className="field-label">From date</label>
            <input id="date_from" name="date_from" type="date" className="field" value={filters.date_from} onChange={handleChange} />
          </div>
          <div>
            <label htmlFor="date_to" className="field-label">To date</label>
            <input id="date_to" name="date_to" type="date" className="field" value={filters.date_to} onChange={handleChange} />
          </div>
          <div>
            <label htmlFor="min_price" className="field-label">Min price (₹)</label>
            <input id="min_price" name="min_price" type="number" min="0" className="field" placeholder="0" value={filters.min_price} onChange={handleChange} />
          </div>
          <div>
            <label htmlFor="max_price" className="field-label">Max price (₹)</label>
            <input id="max_price" name="max_price" type="number" min="0" className="field" placeholder="Any" value={filters.max_price} onChange={handleChange} />
          </div>
        </div>
      )}
    </form>
  )
}
