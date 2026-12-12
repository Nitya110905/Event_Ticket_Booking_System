import client from './client'

const unwrap = (data) => (Array.isArray(data) ? data : data.results ?? [])

export async function fetchEvents({ includePast = false } = {}) {
  const { data } = await client.get('/events', { params: includePast ? { include_past: true } : undefined })
  return unwrap(data)
}

export async function searchEvents(filters) {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== '' && value != null),
  )
  const { data } = await client.get('/events/search', { params })
  return unwrap(data)
}

export async function createEvent(event) {
  const { data } = await client.post('/events', event)
  return data
}

export async function updateEvent(id, event) {
  const { data } = await client.put(`/events/${id}`, event)
  return data
}

export async function deleteEvent(id) {
  await client.delete(`/events/${id}`)
}

export async function addSeats(id, seats) {
  const { data } = await client.post(`/events/${id}/add-seats`, { seats })
  return data
}

export async function bookTickets(id, tickets) {
  const { data } = await client.post(`/events/${id}/book`, { tickets })
  return data
}
