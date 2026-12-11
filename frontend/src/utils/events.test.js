import { describe, it, expect } from 'vitest'
import {
  hasStarted,
  isSoldOut,
  canBook,
  canCancelBooking,
  validateTicketCount,
  bookingTotal,
  seatsLabel,
} from './events'

const now = new Date('2026-06-01T10:00:00Z')
const future = { date_time: '2026-07-01T18:00:00Z', seats_available: 20, ticket_price: '499.00' }
const past = { date_time: '2026-05-01T18:00:00Z', seats_available: 20, ticket_price: '499.00' }

describe('hasStarted', () => {
  it('is false for an upcoming event', () => {
    expect(hasStarted(future, now)).toBe(false)
  })

  it('is true once the start time has passed', () => {
    expect(hasStarted(past, now)).toBe(true)
  })
})

describe('isSoldOut', () => {
  it('is true when no seats are left', () => {
    expect(isSoldOut({ ...future, seats_available: 0 })).toBe(true)
  })

  it('is false when seats remain', () => {
    expect(isSoldOut(future)).toBe(false)
  })
})

describe('canBook', () => {
  it('allows booking an upcoming event with seats', () => {
    expect(canBook(future, now)).toBe(true)
  })

  it('blocks sold out events', () => {
    expect(canBook({ ...future, seats_available: 0 }, now)).toBe(false)
  })

  it('blocks events that already started', () => {
    expect(canBook(past, now)).toBe(false)
  })
})

describe('canCancelBooking', () => {
  it('allows cancelling a confirmed booking before the event', () => {
    expect(canCancelBooking({ status: 'confirmed', event: future }, now)).toBe(true)
  })

  it('does not allow cancelling twice', () => {
    expect(canCancelBooking({ status: 'cancelled', event: future }, now)).toBe(false)
  })

  it('does not allow cancelling after the event started', () => {
    expect(canCancelBooking({ status: 'confirmed', event: past }, now)).toBe(false)
  })
})

describe('validateTicketCount', () => {
  it('accepts a whole number within available seats', () => {
    expect(validateTicketCount('3', 20)).toBeNull()
  })

  it('rejects zero or negative values', () => {
    expect(validateTicketCount('0', 20)).toMatch(/at least 1/i)
    expect(validateTicketCount('-2', 20)).toMatch(/at least 1/i)
  })

  it('rejects decimals and text', () => {
    expect(validateTicketCount('1.5', 20)).toMatch(/whole number/i)
    expect(validateTicketCount('abc', 20)).toMatch(/whole number/i)
  })

  it('rejects more tickets than seats available', () => {
    expect(validateTicketCount('21', 20)).toMatch(/only 20/i)
  })
})

describe('bookingTotal', () => {
  it('multiplies ticket price by count', () => {
    expect(bookingTotal('499.00', 3)).toBe(1497)
  })
})

describe('seatsLabel', () => {
  it('uses singular and plural correctly', () => {
    expect(seatsLabel(1)).toBe('1 seat left')
    expect(seatsLabel(1200)).toBe('1,200 seats left')
    expect(seatsLabel(0)).toBe('No seats left')
  })
})
