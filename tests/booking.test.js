import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  addDays, buildMessage, countNights, emailUrl, toIsoDate, validateEnquiry, whatsappUrl,
} from '../src/js/booking.js'
import { renderTokens } from '../templates/render.js'

const TODAY = '2026-12-22'
const enquiry = { checkIn: '2026-12-31', checkOut: '2027-01-02', guests: '2 guests', room: 'Family room' }

test('toIsoDate uses the local calendar day just after midnight', () => {
  assert.equal(toIsoDate(new Date(2026, 11, 22, 0, 10)), TODAY)
})

test('addDays rolls over month and year ends', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01')
  assert.equal(addDays('2028-02-28', 1), '2028-02-29')
})

test('countNights counts across the new year', () => {
  assert.equal(countNights(enquiry.checkIn, enquiry.checkOut), 2)
})

test('validateEnquiry accepts a valid stay starting today', () => {
  assert.equal(validateEnquiry({ checkIn: TODAY, checkOut: '2026-12-23' }, TODAY), null)
})

test('validateEnquiry points at the field that needs fixing', () => {
  assert.equal(validateEnquiry({ checkIn: '', checkOut: '' }, TODAY).field, 'checkIn')
  assert.equal(validateEnquiry({ checkIn: '2026-12-21', checkOut: '2026-12-23' }, TODAY).field, 'checkIn')
  assert.equal(validateEnquiry({ checkIn: TODAY, checkOut: '' }, TODAY).field, 'checkOut')
  assert.equal(validateEnquiry({ checkIn: TODAY, checkOut: TODAY }, TODAY).field, 'checkOut')
})

test('buildMessage includes every detail and the right plural', () => {
  const message = buildMessage(enquiry)
  for (const part of ['31 Dec', '2 Jan', '2 nights', '2 guests', 'Family room']) {
    assert.ok(message.includes(part), `missing ${part}`)
  }
  assert.ok(buildMessage({ ...enquiry, checkOut: '2027-01-01' }).includes('(1 night)'))
})

test('links encode the message safely', () => {
  assert.equal(whatsappUrl('917250013502', 'a & b\nc'), 'https://wa.me/917250013502?text=a%20%26%20b%0Ac')
  assert.ok(emailUrl('x@y.in', 'a\nb').endsWith('body=a%0D%0Ab'))
})

test('renderTokens fills known tokens and rejects unknown ones', () => {
  assert.equal(renderTokens('{{PHONE_1}}'), '+91 72500 13502')
  assert.throws(() => renderTokens('{{NOPE}}'), /Unknown template token/)
})
