<script setup lang="ts">
import { mapsEmbedUrl } from '~/utils/leads'

const props = defineProps<{
  leadId: string
  leadName: string
  city: string
  location: string
  mapsUrl: string
  height?: number
}>()
const { t } = useLanguage()
const { leads } = useBusinessSwitcher()
const showMap = ref(false)
const address = computed(() => {
  const { location, city } = props
  if (!location || !city || location.includes(city)) return location || city
  return `${location}, ${city}`
})
const embedSrc = computed(() => mapsEmbedUrl(props.mapsUrl))

// A replacement file can contain the same ID and URL as the previous import.
watch([() => props.leadId, () => props.mapsUrl, leads], () => {
  showMap.value = false
})
</script>

<template>
  <div class="mt-6 rounded-xl bg-elevated border border-default text-default p-4 space-y-3">
    <template v-if="showMap && embedSrc">
      <iframe
        :src="embedSrc"
        :title="`${t('Carte', 'Map', 'خريطة')} — ${leadName}`"
        width="100%"
        :height="height ?? 280"
        loading="lazy"
        referrerpolicy="no-referrer"
      />
      <UButton
        variant="outline"
        @click="showMap = false"
      >
        {{ t('Masquer la carte', 'Hide map', 'إخفاء الخريطة') }}
      </UButton>
    </template>
    <template v-else>
      <p class="font-semibold">
        {{ address }}
      </p>
      <template v-if="embedSrc">
        <p class="text-sm text-toned">
          {{ t('Afficher la carte établit une connexion avec Google Maps.', 'Loading this map connects to Google Maps.', 'سيؤدي عرض الخريطة إلى الاتصال بخرائط Google.') }}
        </p>
        <UButton @click="showMap = true">
          {{ t('Afficher la carte', 'Load map', 'عرض الخريطة') }}
        </UButton>
      </template>
      <p v-else>
        {{ t('Carte indisponible', 'Map unavailable', 'الخريطة غير متوفرة') }}
      </p>
    </template>
  </div>
</template>
