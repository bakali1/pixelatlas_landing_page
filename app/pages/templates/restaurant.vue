<script setup lang="ts">
import { useBusinessSwitcher, mapsEmbedUrl, isFutureInCasablanca } from '~/composables/useLeads'

const { language } = useLanguage()
const { selected, isDemo, select } = useBusinessSwitcher()
const showMap = ref(false)
onMounted(() => {
  select('demo-001')
})
watch(() => selected.value.id, () => {
  showMap.value = false
})
const t = (fr: string, en: string, ar: string) => language.value === 'en' ? en : language.value === 'ar' ? ar : fr

const categories = ['Entrées', 'Plats', 'Grillades', 'Desserts', 'Boissons']
const activeCat = ref('Entrées')
const menu: Record<string, { name: string, price: number, desc: string }[]> = {
  Entrées: [{ name: 'Harira', price: 25, desc: 'Soupe traditionnelle' }, { name: 'Salade marocaine', price: 30, desc: 'Tomates, oignons, poivrons' }],
  Plats: [{ name: 'Tajine poulet', price: 90, desc: 'Poulet, olives, citron' }, { name: 'Couscous royal', price: 120, desc: 'Agneau, légumes' }],
  Grillades: [{ name: 'Brochettes', price: 80, desc: 'Agneau mariné' }, { name: 'Mechoui', price: 150, desc: 'Agneau rôti' }],
  Desserts: [{ name: 'Chebakia', price: 20, desc: 'Pâtisserie au miel' }, { name: 'Cornes de gazelle', price: 25, desc: 'Amandes' }],
  Boissons: [{ name: 'Thé à la menthe', price: 15, desc: 'Thé vert' }, { name: 'Jus d\'orange', price: 20, desc: 'Pressé' }]
}
const items = computed(() => menu[activeCat.value] || [])

const guests = ref(2)
const date = ref('')
const time = ref('20:00')
const canReserve = computed(() => {
  if (!date.value || !time.value) return false
  const guestsOk = Number.isInteger(guests.value) && guests.value >= 1 && guests.value <= 20
  if (!guestsOk) return false
  return isFutureInCasablanca(date.value, time.value)
})
const waMsg = computed(() => t(`Réservation pour ${selected.value.name} à ${selected.value.city}. Date: ${date.value} ${time.value}, ${guests.value} pers.`, `Reservation at ${selected.value.name} in ${selected.value.city}. Date: ${date.value} ${time.value}, ${guests.value} guests.`, `حجز في ${selected.value.name} بـ ${selected.value.city}. تاريخ: ${date.value} ${time.value}، ${guests.value} أشخاص.`))
const mapsSrc = computed(() => mapsEmbedUrl(selected.value.mapsUrl))
const tagline = computed(() => t(`Cuisine marocaine raffinée à ${selected.value.city}`, `Refined Moroccan cuisine in ${selected.value.city}`, `مطبخ مغربي راقٍ في ${selected.value.city}`))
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
      <header class="text-center mb-8">
        <h1 class="text-4xl font-serif font-bold text-warning">
          {{ selected.name }}
        </h1>
        <p class="text-toned italic">
          {{ tagline }}
        </p>
        <p class="text-sm text-muted">
          {{ selected.location }}
        </p>
      </header>

      <div class="grid lg:grid-cols-2 gap-6">
        <UCard class="bg-white">
          <h2 class="text-2xl font-serif font-bold text-warning mb-4">
            {{ t('Menu', 'Menu', 'القائمة') }}
          </h2>
          <div class="flex flex-wrap gap-2 mb-4">
            <UButton
              v-for="c in categories"
              :key="c"
              size="sm"
              :variant="activeCat===c?'solid':'outline'"
              color="warning"
              @click="activeCat=c"
            >
              {{ c }}
            </UButton>
          </div>
          <div class="space-y-3">
            <div
              v-for="it in items"
              :key="it.name"
              class="flex justify-between border-b border-default pb-2"
            >
              <div>
                <p class="font-semibold">
                  {{ it.name }}
                </p>
                <p class="text-xs text-muted">
                  {{ it.desc }}
                </p>
              </div>
              <span class="font-bold text-warning">{{ it.price }} MAD</span>
            </div>
          </div>
          <div class="mt-4 p-3 bg-warning/10 rounded-lg">
            <p class="font-semibold text-warning">
              {{ t('Spécialité du chef', 'Chef special', 'تخصص الشيف') }}: Tajine poulet
            </p>
          </div>
        </UCard>

        <UCard class="bg-white">
          <h2 class="text-2xl font-serif font-bold text-warning mb-4">
            {{ t('Réservation de table', 'Table reservation', 'حجز طاولة') }}
          </h2>
          <div class="space-y-3">
            <input
              v-model="date"
              type="date"
              class="rounded-md border px-3 py-2 w-full"
            >
            <input
              v-model="time"
              type="time"
              class="rounded-md border px-3 py-2 w-full"
            >
            <input
              v-model.number="guests"
              type="number"
              min="1"
              max="20"
              :placeholder="t('Nombre de personnes', 'Guests', 'عدد الأشخاص')"
              class="rounded-md border px-3 py-2 w-full"
            >
            <p
              v-if="!canReserve"
              class="text-sm text-error"
            >
              {{ t('Date/heure et 1-20 invités requis', 'Valid date/time and 1-20 guests required', 'تاريخ/وقت و1-20 ضيوف مطلوب') }}
            </p>
            <SafeWhatsAppButton
              v-if="canReserve"
              :phone="selected.phone"
              :message="waMsg"
              :demo="isDemo"
              :label="t('Réserver via WhatsApp', 'Reserve via WhatsApp', 'احجز عبر واتساب')"
              :validate="() => !!date && !!time && Number.isInteger(guests) && guests >= 1 && guests <= 20 && isFutureInCasablanca(date, time)"
            />
          </div>
          <div class="mt-6 rounded-lg overflow-hidden">
            <iframe
              v-if="isDemo || showMap"
              :src="mapsSrc"
              width="100%"
              height="220"
              style="border:0"
              loading="lazy"
            />
          </div>
        </UCard>
      </div>
    </div>
  </div>
</template>
