import { describe, it, expect, vi, beforeEach } from 'vitest'
import client from './client'
import * as auth from './auth'
import * as events from './events'
import * as bookings from './bookings'

describe('api calls', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(client, 'get').mockResolvedValue({ data: [] })
    vi.spyOn(client, 'post').mockResolvedValue({ data: {} })
    vi.spyOn(client, 'put').mockResolvedValue({ data: {} })
    vi.spyOn(client, 'delete').mockResolvedValue({ data: null })
  })

  it('hits the auth endpoints', async () => {
    await auth.login({ username: 'a', password: 'b' })
    await auth.register({ username: 'a', email: 'a@b.c', password: 'b' })
    expect(client.post).toHaveBeenCalledWith('/auth/login', { username: 'a', password: 'b' })
    expect(client.post).toHaveBeenCalledWith('/auth/register', { username: 'a', email: 'a@b.c', password: 'b' })
  })

  it('drops empty search params', async () => {
    await events.searchEvents({ name: 'jazz', venue: '', category: 'concert' })
    expect(client.get).toHaveBeenCalledWith('/events/search', { params: { name: 'jazz', category: 'concert' } })
  })

  it('handles paginated responses', async () => {
    client.get.mockResolvedValue({ data: { results: [{ id: 1 }] } })
    expect(await events.fetchEvents()).toEqual([{ id: 1 }])
    expect(await bookings.fetchMyBookings()).toEqual([{ id: 1 }])
  })

  it('hits the event and booking endpoints', async () => {
    await events.createEvent({ name: 'x' })
    await events.updateEvent(3, { name: 'y' })
    await events.deleteEvent(3)
    await events.addSeats(3, 50)
    await events.bookTickets(3, 2)
    await bookings.cancelBooking(8)
    expect(client.post).toHaveBeenCalledWith('/events', { name: 'x' })
    expect(client.put).toHaveBeenCalledWith('/events/3', { name: 'y' })
    expect(client.delete).toHaveBeenCalledWith('/events/3')
    expect(client.post).toHaveBeenCalledWith('/events/3/add-seats', { seats: 50 })
    expect(client.post).toHaveBeenCalledWith('/events/3/book', { tickets: 2 })
    expect(client.post).toHaveBeenCalledWith('/bookings/8/cancel')
  })

  it('attaches the bearer token', async () => {
    localStorage.setItem('tv_token', 'abc')
    const handler = client.interceptors.request.handlers[0].fulfilled
    const config = handler({ headers: {} })
    expect(config.headers.Authorization).toBe('Bearer abc')
  })
})
