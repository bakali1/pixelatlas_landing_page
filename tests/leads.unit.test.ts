import assert from 'node:assert/strict'
import test from 'node:test'
import { isFutureInCasablanca, mapsEmbedUrl, sanitizeLead, sanitizeLeadsArray } from '../app/utils/leads.ts'

test('Maps embeds contain one encoded location and no other supplied parameters', () => {
  assert.equal(mapsEmbedUrl('https://maps.google.com/?q=Casablanca'), 'https://www.google.com/maps?q=Casablanca&output=embed')
  assert.equal(mapsEmbedUrl('https://www.google.com/maps?q=Rabat'), 'https://www.google.com/maps?q=Rabat&output=embed')
  assert.equal(mapsEmbedUrl('https://google.com/maps?query=El+Jadida&extra=x'), 'https://www.google.com/maps?q=El%20Jadida&output=embed')
  assert.equal(mapsEmbedUrl('https://google.com/maps/place/El+Jadida'), 'https://www.google.com/maps?q=El%20Jadida&output=embed')
})

test('Maps rejects invalid, insecure or nested URLs and missing locations', () => {
  for (const url of [
    '', 'http://maps.google.com/?q=Fes', 'https://evil.example/?x=google.com/maps',
    'javascript:alert(1)//google.com/maps', 'https://maps.google.com/?q=https%3A%2F%2Fevil.example',
    'https://google.com/maps?q=javascript:alert(1)', 'https://www.google.com/maps?q=%20',
    'https://google.com/mapsfake?q=Fes', 'https://maps.google.com/other?q=Fes',
    'https://maps.google.com:1234/maps?q=Fes', 'https://google.com/maps'
  ]) assert.equal(mapsEmbedUrl(url), '', url)
})

test('imports cannot impersonate demos or collide with one another', () => {
  const raw = { id: 'demo-001', name: ' Demo ', isDemo: true }
  const lead = sanitizeLead(raw)
  assert.ok(lead)
  assert.equal(lead.name, 'Demo')
  assert.equal(lead.isDemo, false)
  assert.notEqual(lead.id, raw.id)
  const leads = sanitizeLeadsArray([null, raw, { name: '  ' }, raw])
  assert.equal(leads.length, 2)
  assert.equal(new Set(leads.map(l => l.id)).size, 2)
  assert.ok(leads.every(l => !l.isDemo && l.id !== raw.id))
  assert.deepEqual(sanitizeLeadsArray(raw), [])
})

test('Casablanca slots must be strictly in the future, with optional seconds', () => {
  const now = Date.parse('2026-07-10T11:00:00Z')
  assert.equal(isFutureInCasablanca('2026-07-10', '11:59', now), false)
  assert.equal(isFutureInCasablanca('2026-07-10', '12:00', now), false)
  assert.equal(isFutureInCasablanca('2026-07-10', '12:00:00', now), false)
  assert.equal(isFutureInCasablanca('2026-07-10', '12:00:01', now), true)
  assert.equal(isFutureInCasablanca('2026-07-10', '12:01', now), true)
  const ramadan = Date.parse('2026-03-01T11:00:00Z')
  assert.equal(isFutureInCasablanca('2026-03-01', '11:01', ramadan), true)
})

test('invalid dates and times cannot roll into a future slot', () => {
  for (const date of ['2027-02-30', '2027-02-29', '2027-13-01', '2027-2-01', '']) {
    assert.equal(isFutureInCasablanca(date, '10:00', 0), false, date)
  }
  for (const time of ['24:00', '12:60', '12:00:60', '7:00', '11:00Z', '']) {
    assert.equal(isFutureInCasablanca('2026-07-10', time, 0), false, time)
  }
  assert.equal(isFutureInCasablanca('2028-02-29', '10:00', 0), true)
})
