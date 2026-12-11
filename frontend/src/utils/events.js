export function hasStarted(event, now = new Date()) {
  return new Date(event.date_time).getTime() <= now.getTime()
}

export function isSoldOut(event) {
  return Number(event.seats_available) <= 0
}

export function canBook(event, now = new Date()) {
  return !isSoldOut(event) && !hasStarted(event, now)
}

export function canCancelBooking(booking, now = new Date()) {
  return booking.status === 'confirmed' && !hasStarted(booking.event, now)
}

export function validateTicketCount(value, seatsAvailable) {
  const text = String(value).trim()
  if (!/^-?\d+$/.test(text)) return 'Tickets must be a whole number'
  const count = Number(text)
  if (count < 1) return 'You need to book at least 1 ticket'
  if (count > seatsAvailable) return `Only ${seatsAvailable} seats are available`
  return null
}

export function bookingTotal(price, count) {
  return Math.round(Number(price) * count * 100) / 100
}

export function seatsLabel(seats) {
  const count = Number(seats)
  if (count <= 0) return 'No seats left'
  return `${count.toLocaleString('en-IN')} ${count === 1 ? 'seat' : 'seats'} left`
}
