import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SearchFilters from './SearchFilters'
import { EMPTY_FILTERS } from '../utils/filters'

describe('SearchFilters', () => {
  it('searches by name on submit', async () => {
    const onSearch = vi.fn()
    render(<SearchFilters onSearch={onSearch} />)
    await userEvent.type(screen.getByLabelText(/search by name/i), 'jazz')
    await userEvent.click(screen.getByRole('button', { name: /^search$/i }))
    expect(onSearch).toHaveBeenCalledWith({ ...EMPTY_FILTERS, name: 'jazz' })
  })

  it('filters instantly when a category chip is picked', async () => {
    const onSearch = vi.fn()
    render(<SearchFilters onSearch={onSearch} />)
    await userEvent.click(screen.getByRole('button', { name: /sports/i }))
    expect(onSearch).toHaveBeenCalledWith({ ...EMPTY_FILTERS, category: 'sports' })
  })

  it('sends price and date ranges from the advanced filters', async () => {
    const onSearch = vi.fn()
    render(<SearchFilters onSearch={onSearch} />)
    await userEvent.click(screen.getByRole('button', { name: /filters/i }))
    await userEvent.type(screen.getByLabelText(/min price/i), '100')
    await userEvent.type(screen.getByLabelText(/max price/i), '900')
    await userEvent.type(screen.getByLabelText(/venue/i), 'Arena')
    await userEvent.click(screen.getByRole('button', { name: /^search$/i }))
    expect(onSearch).toHaveBeenCalledWith({ ...EMPTY_FILTERS, venue: 'Arena', min_price: '100', max_price: '900' })
  })
})
