import leadsData from '~/data/morocco-leads.json'

export type Lead = {
  id: string
  name: string
  category: string
  city: string
  location: string
  phone: string
  email: string
  status: string
  mapsUrl: string
  source: string
}

export const leads = leadsData as Lead[]

export function sanitizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.startsWith('212')) return digits
  if (digits.startsWith('0')) return '212' + digits.slice(1)
  return '212' + digits
}

export function whatsappLink(phone: string, message: string = ''): string {
  const num = sanitizePhone(phone)
  const base = `https://wa.me/${num}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export function mapsEmbedUrl(mapsUrl: string): string {
  const url = (mapsUrl || '').trim()
  if (!url) return ''
  if (url.includes('google.com/maps')) {
    const sep = url.includes('?') ? '&' : '?'
    return `${url}${sep}output=embed`
  }
  return `https://www.google.com/maps?q=${encodeURIComponent(url)}&output=embed`
}

export type SafeLead = {
  id: string
  name: string
  category: string
  city: string
  location: string
  phone: string
  mapsUrl: string
}

export function sanitizeLead(raw: unknown): SafeLead | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const id = String(r.id || r.name || Math.random())
  const name = String(r.name || '').trim()
  const category = String(r.category || 'Other').trim()
  const city = String(r.city || '').trim()
  const location = String(r.location || '').trim()
  const phone = String(r.phone || '').trim()
  const mapsUrl = String(r.mapsUrl || '').trim()
  if (!name) return null
  return { id, name, category, city, location, phone, mapsUrl }
}

export function sanitizeLeadsArray(raw: unknown): SafeLead[] {
  if (!Array.isArray(raw)) return []
  return raw.map(sanitizeLead).filter(Boolean) as SafeLead[]
}

export function useImportedLeads() {
  return useState<SafeLead[] | null>('imported-leads', () => null)
}

export function useBusinessSwitcher(defaultLeadId?: string) {
  const importedLeads = useImportedLeads()
  const baseLeads = leads as SafeLead[]
  const allLeads = computed(() => importedLeads.value && importedLeads.value.length ? importedLeads.value : baseLeads)
  const selectedId = useState<string>('selected-lead', () => defaultLeadId || (allLeads.value[0]?.id ?? ''))
  const selected = computed(() =>
    (allLeads.value.find(l => l.id === selectedId.value) ?? allLeads.value[0]) as SafeLead
  )
  const isDemo = computed(() => baseLeads.some(l => l.id === selected.value.id))
  function select(id: string) {
    selectedId.value = id
  }
  function resetImported() {
    useImportedLeads().value = null
  }
  return { selected, selectedId, select, leads: allLeads, isDemo, resetImported }
}
