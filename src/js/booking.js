// Pure booking helpers, kept free of the DOM so they can be unit tested.

const DAY_MS = 86_400_000

const pad = (n) => String(n).padStart(2, '0')

/** Local calendar date as yyyy-mm-dd. toISOString() would give yesterday before 05:30 IST. */
export const toIsoDate = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

const parseIsoDate = (iso) => {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function addDays(iso, days) {
  const date = parseIsoDate(iso)
  return toIsoDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days))
}

export const countNights = (checkIn, checkOut) =>
  Math.round((parseIsoDate(checkOut) - parseIsoDate(checkIn)) / DAY_MS)

export const formatDate = (iso) =>
  parseIsoDate(iso).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

/** Returns { field, message } for the first problem, or null when the enquiry is fine. */
export function validateEnquiry({ checkIn, checkOut }, today) {
  if (!checkIn) return { field: 'checkIn', message: 'Choose your check-in date.' }
  if (checkIn < today) return { field: 'checkIn', message: 'Check-in can’t be in the past. Choose today or later.' }
  if (!checkOut) return { field: 'checkOut', message: 'Choose your check-out date.' }
  if (checkOut <= checkIn) return { field: 'checkOut', message: 'Check-out needs to be after check-in.' }
  return null
}

export function buildMessage({ checkIn, checkOut, guests, room }) {
  const nights = countNights(checkIn, checkOut)
  return [
    'Hello Hotel Ekdant, I would like to book a room.',
    `Check in: ${formatDate(checkIn)}`,
    `Check out: ${formatDate(checkOut)} (${nights} ${nights === 1 ? 'night' : 'nights'})`,
    `Guests: ${guests}`,
    `Room: ${room}`,
    'Is it available, and what is the rate?',
  ].join('\n')
}

export const whatsappUrl = (number, message) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`

export const emailUrl = (address, message) =>
  `mailto:${address}?subject=${encodeURIComponent('Room enquiry')}&body=${encodeURIComponent(message.replaceAll('\n', '\r\n'))}`
