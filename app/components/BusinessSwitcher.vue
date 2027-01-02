<script setup lang="ts">
import { sanitizeLeadsArray } from '~/utils/leads'

const props = defineProps<{ defaultLeadId?: string }>()
const { t } = useLanguage()
const { selected, select, leads, hasImported, setImportedLeads, resetImported } = useBusinessSwitcher(props.defaultLeadId)

const search = ref('')
watch(leads, () => {
  search.value = ''
})
const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return leads.value
  return leads.value.filter(l => `${l.name} ${l.city} ${l.category}`.toLowerCase().includes(q))
})

const fileInput = ref<HTMLInputElement | null>(null)
const isDev = import.meta.dev

function onFile(e: Event) {
  if (!isDev) return
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result))
      const sanitized = sanitizeLeadsArray(parsed)
      if (sanitized.length) {
        setImportedLeads(sanitized)
      }
    } catch (err) {
      console.error('Invalid JSON', err)
    }
  }
  reader.readAsText(file)
  input.value = ''
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-2 p-3 rounded-lg border border-default bg-muted/30">
    <span class="text-xs font-semibold uppercase tracking-wider text-dimmed">{{ t('Business démo', 'Demo business', 'عمل تجريبي') }}</span>
    <UInput
      v-model="search"
      :placeholder="t('Rechercher nom/ville/catégorie...', 'Search name/city/category...', 'بحث...')"
      icon="i-lucide-search"
      class="w-full sm:w-56"
    />
    <USelect
      :aria-label="t('Entreprise', 'Business', 'النشاط التجاري')"
      :model-value="selected.id"
      :items="filtered.map(l => ({ label: `${l.name} — ${l.city} (${l.category})`, value: l.id }))"
      class="w-full min-w-0 max-w-full sm:min-w-[260px] sm:w-auto"
      @update:model-value="select($event as string)"
    />
    <UButton
      v-if="isDev"
      size="xs"
      variant="soft"
      @click="fileInput && fileInput.click()"
    >
      {{ t('Importer JSON local', 'Import local JSON', 'استيراد JSON') }}
    </UButton>
    <input
      v-if="isDev"
      ref="fileInput"
      type="file"
      accept="application/json"
      class="hidden"
      @change="onFile"
    >
    <UButton
      v-if="hasImported"
      size="xs"
      variant="ghost"
      @click="resetImported()"
    >
      {{ t('Réinitialiser', 'Reset', 'إعادة تعيين') }}
    </UButton>
    <UBadge
      class="max-w-full whitespace-normal"
      color="warning"
      variant="subtle"
      size="xs"
    >
      {{ t('Démo interactive PixelAtlas — Aperçu personnalisé', 'Interactive PixelAtlas demo — Personalized preview', 'عرض تجريبي PixelAtlas — معاينة مخصصة') }}
    </UBadge>
  </div>
</template>
