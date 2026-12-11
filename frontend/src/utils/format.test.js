import { describe, it, expect } from 'vitest'
import { formatPrice, formatAmount, toDateTimeLocal, getErrorMessage } from './format'

describe('formatPrice', () => {
  it('formats numbers as rupees', () => {
    expect(formatPrice('1500')).toBe('₹1,500.00')
  })
})

describe('formatAmount', () => {
  it('drops the paise for whole amounts', () => {
    expect(formatAmount('1500.00')).toBe('₹1,500')
  })

  it('keeps the paise when present', () => {
    expect(formatAmount('99.50')).toBe('₹99.50')
  })
})

describe('toDateTimeLocal', () => {
  it('returns an empty string for empty input', () => {
    expect(toDateTimeLocal('')).toBe('')
  })

  it('produces a value usable by datetime-local inputs', () => {
    expect(toDateTimeLocal('2026-07-01T18:30:00')).toBe('2026-07-01T18:30')
  })
})

describe('getErrorMessage', () => {
  it('reads detail from the response', () => {
    const err = { response: { data: { detail: 'Not allowed' } } }
    expect(getErrorMessage(err)).toBe('Not allowed')
  })

  it('reads an error key', () => {
    const err = { response: { data: { error: 'Event is sold out' } } }
    expect(getErrorMessage(err)).toBe('Event is sold out')
  })

  it('reads the first field error', () => {
    const err = { response: { data: { event_code: ['Event code already exists'] } } }
    expect(getErrorMessage(err)).toBe('Event code already exists')
  })

  it('falls back when the server is unreachable', () => {
    expect(getErrorMessage({ message: 'Network Error' })).toMatch(/could not reach/i)
  })
})
