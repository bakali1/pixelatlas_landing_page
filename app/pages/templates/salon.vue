<script setup lang="ts">
import { useBusinessSwitcher, mapsEmbedUrl, isFutureInCasablanca } from '~/composables/useLeads'

const { language } = useLanguage()
const { selected, isDemo, select } = useBusinessSwitcher()
const showMap = ref(false)
onMounted(() => {
  select('demo-003')
})
watch(() => selected.value.id, () => {
  showMap.value = false
  drawerOpen.value = false
  chosen.value = ''
  when.value = ''
})
const t = (fr: string, en: string, ar: string) => language.value === 'en' ? en : language.value === 'ar' ? ar : fr

const categories = ['Coiffure', 'Soins', 'Barbe', 'Packs']
const services = [
  { cat: 'Coiffure', name: 'Coupe femme', price: 150 },
  { cat: 'Coiffure', name: 'Brushing', price: 120 },
  { cat: 'Soins', name: 'Soin visage', price: 200 },
  { cat: 'Soins', name: 'Manucure', price: 100 },
  { cat: 'Barbe', name: 'Taille barbe', price: 60 },
  { cat: 'Barbe', name: 'Rasage traditionnel', price: 80 },
  { cat: 'Packs', name: 'Pack Mariée', price: 1500 },
  { cat: 'Packs', name: 'Pack VIP', price: 800 }
]
const active = ref('Coiffure')
const filtered = computed(() => services.filter(s => s.cat === active.value))

const drawerOpen = ref(false)
const chosen = ref('')
const when = ref('')
const canBook = computed(() => {
  if (!chosen.value || !when.value) return false
  const parts = when.value.split('T')
  return isFutureInCasablanca(parts[0] || '', parts[1] || '')
})
const waMsg = computed(() => t(`RDV ${chosen.value} chez ${selected.value.name} le ${when.value}`, `Appointment ${chosen.value} at ${selected.value.name} on ${when.value}`, `موعد ${chosen.value} في ${selected.value.name} يوم ${when.value}`))
const mapsSrc = computed(() => mapsEmbedUrl(selected.value.mapsUrl))
const tagline = computed(() => t(`Beauté & grooming de luxe à ${selected.value.city}`, `Luxury beauty & grooming in ${selected.value.city}`, `جمال وعناية فاخرة في ${selected.value.city}`))

function book(s: string) {
  chosen.value = s
  when.value = ''
  drawerOpen.value = true
}
</script>

<template>
  <div class="min-h-screen bg-default text-highlighted">
    <BusinessSwitcher class="m-4" />
    <div class="max-w-6xl mx-auto px-4 py-6">
      <UBadge
        color="warning"
        variant="subtle"
        size="xs"
        class="mb-4"
      >
        Démo interactive PixelAtlas — Aperçu personnalisé
      </UBadge>
      <header class="mb-8">
        <h1 class="text-4xl font-serif font-bold text-error">
          {{ selected.name }}
        </h1>
        <p class="text-toned italic">
          {{ tagline }}
        </p>
        <p class="text-sm text-muted">
          {{ selected.location }}
        </p>
      </header>

      <div class="flex flex-wrap gap-2 mb-4">
        <UButton
          v-for="c in categories"
          :key="c"
          size="sm"
          :variant="active===c?'solid':'outline'"
          color="error"
          @click="active=c"
        >
          {{ c }}
        </UButton>
      </div>

      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <UCard
          v-for="s in filtered"
          :key="s.name"
          class="bg-white hover:shadow-lg transition"
        >
          <h3 class="font-semibold text-error">
            {{ s.name }}
          </h3>
          <p class="text-error font-bold mt-1">
            {{ s.price }} MAD
          </p>
          <UButton
            class="mt-3"
            size="sm"
            color="error"
            variant="soft"
            @click="book(s.name)"
          >
            {{ t('Réserver', 'Book', 'حجز') }}
          </UButton>
        </UCard>
      </div>

      <div class="mt-6 grid sm:grid-cols-3 gap-3">
        <div
          v-for="i in 3"
          :key="i"
          class="aspect-square rounded-lg bg-muted flex items-center justify-center text-dimmed"
        >
          <UIcon
            name="i-lucide-image"
            class="size-8"
          />
        </div>
      </div>

      <div class="mt-6 rounded-xl overflow-hidden border border-default">
        <iframe
          v-if="isDemo || showMap"
          :src="mapsSrc"
          width="100%"
          height="260"
          style="border:0"
          loading="lazy"
        />
      </div>

      <UDrawer v-model:open="drawerOpen">
        <template #content>
          <div class="p-6 space-y-4">
            <h3 class="text-xl font-bold text-error">
              {{ t('Confirmer le RDV', 'Confirm appointment', 'تأكيد الموعد') }}: {{ chosen }}
            </h3>
            <input
              v-model="when"
              type="datetime-local"
              class="rounded-md border px-3 py-2 w-full"
            >
            <p
              v-if="!canBook"
              class="text-sm text-error"
            >
              {{ t('Créneau futur requis', 'Future slot required', 'يلزم موعد مستقبلي') }}
            </p>
            <SafeWhatsAppButton
              v-if="canBook"
              :phone="selected.phone"
              :message="waMsg"
              :demo="isDemo"
              :label="t('Confirmer sur WhatsApp', 'Confirm on WhatsApp', 'تأكيد على واتساب')"
              :validate="() => !!chosen && !!when && isFutureInCasablanca(when.split('T')[0] || '', when.split('T')[1] || '')"
            />
          </div>
        </template>
      </UDrawer>
    </div>
  </div>
</template>
