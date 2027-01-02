import leadsData from '~/data/morocco-leads.json'
import type { SafeLead } from '~/utils/leads'

export * from '../utils/leads'

const baseLeads: SafeLead[] = leadsData.map(lead => ({ ...lead, isDemo: true }))

export function useBusinessSwitcher(defaultLeadId?: string) {
  const selectedId = useState<string | null>('selected-lead', () => null)
  const userSelected = useState<boolean>('selected-lead-explicit', () => false)
  const importedLeads = useState<SafeLead[] | null>('imported-leads', () => null)
  const hasImported = computed(() => Boolean(importedLeads.value?.length))
  const allLeads = computed(() => hasImported.value ? importedLeads.value! : baseLeads)
  const selected = computed(() => {
    const id = userSelected.value || hasImported.value ? selectedId.value : defaultLeadId
    return allLeads.value.find(lead => lead.id === id) ?? allLeads.value[0]!
  })
  const isDemo = computed(() => !hasImported.value && Boolean(selected.value?.isDemo))

  function select(id: string) {
    if (!allLeads.value.some(lead => lead.id === id)) return
    selectedId.value = id
    userSelected.value = true
  }

  function setImportedLeads(list: SafeLead[]) {
    importedLeads.value = list
    selectedId.value = list[0]?.id ?? null
    userSelected.value = true
  }

  function resetImported() {
    importedLeads.value = null
    selectedId.value = null
    userSelected.value = false
  }

  return { selected, selectedId, select, leads: allLeads, isDemo, hasImported, setImportedLeads, resetImported }
}
