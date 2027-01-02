export interface SafeLead {
  id: string
  isDemo: boolean
  name: string
  category: string
  city: string
  location: string
  phone: string
  mapsUrl: string
}

export function sanitizeLead(raw: unknown, index = 0): SafeLead | null {
  if (!raw || typeof raw !== 'object') return null
  const record = raw as Record<string, unknown>
  const field = (key: string) => typeof record[key] === 'string' ? record[key].trim() : ''
  const name = field('name')
  if (!name) return null

  return {
    id: `imported-${index + 1}-${field('id') || name}`,
    isDemo: false,
    name,
    category: field('category') || 'Other',
    city: field('city'),
    location: field('location'),
    phone: field('phone'),
    mapsUrl: field('mapsUrl')
  }
}

export function sanitizeLeadsArray(raw: unknown): SafeLead[] {
  return Array.isArray(raw) ? raw.map(sanitizeLead).filter(lead => lead !== null) : []
}

export function mapsEmbedUrl(mapsUrl: string): string {
  try {
    const url = new URL(mapsUrl.trim())
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return ''
    if (!['maps.google.com', 'www.google.com', 'google.com'].includes(url.hostname)) return ''
    const mapsRoot = url.hostname === 'maps.google.com' && url.pathname === '/'
    if (!mapsRoot && url.pathname !== '/maps' && !url.pathname.startsWith('/maps/')) return ''

    const segment = url.pathname.match(/^\/maps\/(?:place|search)\/([^/]+)/)?.[1]
    const q = (url.searchParams.get('q') || url.searchParams.get('query')
      || decodeURIComponent(segment?.replaceAll('+', ' ') || '')).trim()
    if (!q || /^[a-z][a-z0-9+.-]*:/i.test(q) || q.startsWith('//')) return ''
    return `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`
  } catch {
    return ''
  }
}

const casablanca = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Africa/Casablanca',
  timeZoneName: 'shortOffset'
})

export function casablancaOffsetMs(instant: number): number {
  const zone = casablanca.formatToParts(instant).find(part => part.type === 'timeZoneName')?.value
  const match = zone?.match(/^GMT([+-])(\d{1,2})(?::(\d{2}))?$/)
  if (!match) return 0
  const minutes = Number(match[2]) * 60 + Number(match[3] || 0)
  return (match[1] === '-' ? -1 : 1) * minutes * 60000
}

export function isFutureInCasablanca(dateStr: string, timeStr: string, nowMs = Date.now()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr) || !/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(timeStr)) return false
  const wall = Date.parse(`${dateStr}T${timeStr}Z`)
  if (!Number.isFinite(wall) || new Date(wall).toISOString().slice(0, 10) !== dateStr) return false

  // Re-evaluate at the candidate instant. A skipped local time has no fixed point.
  let utc = wall - casablancaOffsetMs(wall)
  utc = wall - casablancaOffsetMs(utc)
  return utc + casablancaOffsetMs(utc) === wall && utc > nowMs
}
