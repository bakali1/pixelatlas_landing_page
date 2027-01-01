<script setup lang="ts">
import { useBusinessSwitcher, mapsEmbedUrl } from '~/composables/useLeads'

const { language } = useLanguage()
const { selected, isDemo, select } = useBusinessSwitcher()
const showMap = ref(false)
onMounted(() => {
  select('demo-004')
})
watch(() => selected.value.id, () => {
  showMap.value = false
})
const t = (fr: string, en: string, ar: string) => language.value === 'en' ? en : language.value === 'ar' ? ar : fr

const services = ['mécanique', 'tôlerie', 'diagnostic OBD', 'pneumatique']
const checked = ref<string[]>(['mécanique'])
function toggleService(s: string, v: boolean | 'indeterminate') {
  if (v === true) {
    if (!checked.value.includes(s)) checked.value.push(s)
  } else {
    checked.value = checked.value.filter((x: string) => x !== s)
  }
}
const mileage = ref(50000)
const estimate = computed(() => {
  let base = 300
  if (checked.value.includes('mécanique')) base += 400
  if (checked.value.includes('tôlerie')) base += 600
  if (checked.value.includes('diagnostic OBD')) base += 150
  if (checked.value.includes('pneumatique')) base += 350
  base += Math.floor(mileage.value / 10000) * 50
  return base
})
const waMsg = computed(() => t(`Bonjour, je souhaite un devis pour ${selected.value.name}. Services: ${checked.value.join(', ')}. Kilométrage: ${mileage.value}. Estimation: ${estimate.value} MAD.`, `Hello, I'd like a quote for ${selected.value.name}. Services: ${checked.value.join(', ')}. Mileage: ${mileage.value}. Estimate: ${estimate.value} MAD.`, `مرحبا، أريد عرض سعر لـ ${selected.value.name}. الخدمات: ${checked.value.join(', ')}. المسافة: ${mileage.value}. تقدير: ${estimate.value} MAD.`))
const emergencyMsg = computed(() => t(`Urgence panne pour ${selected.value.name} à ${selected.value.city}.`, `Emergency breakdown for ${selected.value.name} in ${selected.value.city}.`, `طوارئ عطب لـ ${selected.value.name} في ${selected.value.city}.`))
const mapsSrc = computed(() => mapsEmbedUrl(selected.value.mapsUrl))
const tagline = computed(() => t(`Garage de confiance à ${selected.value.city}`, `Trusted garage in ${selected.value.city}`, `مرآب موثوق في ${selected.value.city}`))
</script>

<template>
  <div class="min-h-screen bg-inverted text-inverted">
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
      <header class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-3xl font-black tracking-tight text-warning">
            {{ selected.name }}
          </h1>
          <p class="text-toned">
            {{ tagline }}
          </p>
          <p class="text-sm text-muted">
            {{ selected.location }}
          </p>
        </div>
        <SafeWhatsAppButton
          :phone="selected.phone"
          :message="emergencyMsg"
          :demo="isDemo"
          :label="t('Urgence panne', 'Emergency breakdown', 'طوارئ عطب')"
        />
      </header>

      <div class="grid lg:grid-cols-2 gap-6">
        <UCard class="bg-elevated border-default">
          <h2 class="text-xl font-bold text-warning mb-4">
            {{ t('Estimateur de devis instantané', 'Instant quote estimator', 'تقدير فوري') }}
          </h2>
          <div class="space-y-3">
            <div
              v-for="s in services"
              :key="s"
              class="flex items-center gap-2"
            >
              <UCheckbox
                :model-value="checked.includes(s)"
                @update:model-value="(v: boolean | 'indeterminate') => toggleService(s, v)"
              />
              <span class="capitalize">{{ s }}</span>
            </div>
            <div>
              <label class="text-sm text-toned">{{ t('Kilométrage', 'Mileage', 'المسافة') }}: {{ mileage }}</label>
              <input
                v-model.number="mileage"
                type="range"
                min="0"
                max="200000"
                step="5000"
                class="w-full accent-warning"
              >
            </div>
            <div class="text-2xl font-black text-warning">
              {{ estimate }} MAD
            </div>
            <SafeWhatsAppButton
              :phone="selected.phone"
              :message="waMsg"
              :demo="isDemo"
              :label="t('Envoyer le devis sur WhatsApp', 'Send quote on WhatsApp', 'إرسال العرض على واتساب')"
            />
          </div>
        </UCard>

        <UCard class="bg-elevated border-default">
          <h2 class="text-xl font-bold text-warning mb-4">
            {{ t('Checklist baie de service', 'Service bay checklist', 'قائمة فحص') }}
          </h2>
          <ul class="space-y-2 text-sm">
            <li
              v-for="s in services"
              :key="s"
              class="flex items-center gap-2"
            >
              <UIcon
                name="i-lucide-check-circle"
                class="text-warning"
              />
              <span class="capitalize">{{ s }}</span>
            </li>
          </ul>
          <div class="mt-4 flex flex-wrap gap-2">
            <UBadge
              color="neutral"
              variant="outline"
            >
              OBD-II
            </UBadge>
            <UBadge
              color="neutral"
              variant="outline"
            >
              Garantie 6 mois
            </UBadge>
            <UBadge
              color="neutral"
              variant="outline"
            >
              Pièces d'origine
            </UBadge>
          </div>
          <p class="mt-4 text-sm text-toned">
            {{ t('Horaires: Lun-Sam 08:00-19:00', 'Hours: Mon-Sat 08:00-19:00', 'الساعات: 08:00-19:00') }}
          </p>
        </UCard>
      </div>

      <div class="mt-6 rounded-xl overflow-hidden border border-default">
        <iframe
          v-if="isDemo || showMap"
          :src="mapsSrc"
          width="100%"
          height="320"
          style="border:0"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
        />
      </div>
    </div>
  </div>
</template>
