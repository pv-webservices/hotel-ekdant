import { addDays, buildMessage, emailUrl, toIsoDate, validateEnquiry, whatsappUrl } from './booking.js'

export function initBookingForm() {
  const form = document.querySelector('[data-booking]')
  if (!form) return
  const { checkIn, checkOut } = form.elements
  const error = form.querySelector('#book-error')
  const today = () => toIsoDate(new Date())

  const showProblem = (problem) => {
    error.textContent = problem?.message ?? ''
    for (const input of [checkIn, checkOut]) {
      input.setAttribute('aria-invalid', String(problem?.field === input.name))
    }
  }

  checkIn.min = today()
  checkIn.value ||= today()
  checkOut.min = addDays(checkIn.value, 1)
  checkOut.value ||= addDays(checkIn.value, 1)

  checkIn.addEventListener('change', () => {
    if (!checkIn.value) return
    const nextDay = addDays(checkIn.value, 1)
    checkOut.min = nextDay
    if (!checkOut.value || checkOut.value < nextDay) checkOut.value = nextDay
    showProblem(null)
  })
  checkOut.addEventListener('change', () => showProblem(null))

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    const enquiry = Object.fromEntries(new FormData(form))
    const problem = validateEnquiry(enquiry, today())
    showProblem(problem)
    if (problem) {
      form.elements[problem.field].focus()
      return
    }
    const message = buildMessage(enquiry)
    if (event.submitter?.value === 'email') {
      window.location.href = emailUrl(form.dataset.email, message)
      return
    }
    const url = whatsappUrl(form.dataset.whatsapp, message)
    // Some in-app browsers block new tabs; fall back to the same tab
    if (!window.open(url, '_blank')) window.location.href = url
  })
}
