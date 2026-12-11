import client from './client'

export async function fetchMyBookings() {
  const { data } = await client.get('/bookings/me')
  return Array.isArray(data) ? data : data.results ?? []
}

export async function cancelBooking(id) {
  const { data } = await client.post(`/bookings/${id}/cancel`)
  return data
}
