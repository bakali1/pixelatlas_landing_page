<script setup lang="ts">
import { useBusinessSwitcher, mapsEmbedUrl } from '~/composables/useLeads'

const { language } = useLanguage()
const { selected, isDemo, select } = useBusinessSwitcher()
const showMap = ref(false)
onMounted(() => {
  select('demo-002')
})
watch(() => selected.value.id, () => {
  showMap.value = false
})
const t = (fr: string, en: string, ar: string) => language.value === 'en' ? en : language.value === 'ar' ? ar : fr

const menu = [
  { cat: 'Boissons', name: 'Espresso', price: 18 },
  { cat: 'Boissons', name: 'Latte', price: 28 },
  { cat: 'Boissons', name: 'Cold brew', price: 32 },
  { cat: 'Pâtisseries', name: 'Croissant', price: 22 },
  { cat: 'Pâtisseries', name: 'Cheesecake', price: 35 },
  { cat: 'Brunch', name: 'Avocado toast', price: 45 }
]
const active = ref('all')
const filteredMenu = computed(() => active.value === 'all' ? menu : menu.filter(m => m.cat === active.value))

const order = ref('')
const canOrder = computed(() => order.value.trim().length > 0)
const waMsg = computed(() => t(`Commande café pour ${selected.value.name}: ${order.value}`, `Coffee order for ${selected.value.name}: ${order.value}`, `طلب قهوة لـ ${selected.value.name}: ${order.value}`))
const mapsSrc = computed(() => mapsEmbedUrl(selected.value.mapsUrl))
const tagline = computed(() => t(`Café de spécialité & terrasse à ${selected.value.city}`, `Specialty coffee & terrace in ${selected.value.city}`, `قهوة مختصة وتراس في ${selected.value.city}`))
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
        <h1 class="text-4xl font-bold text-success">
          {{ selected.name }}
        </h1>
        <p class="text-toned">
          {{ tagline }}
        </p>
        <p class="text-sm text-muted">
          {{ selected.location }}
        </p>
      </header>

      <div class="grid lg:grid-cols-3 gap-6">
        <UCard class="lg:col-span-2 bg-white">
          <h2 class="text-xl font-bold text-success mb-4">
            {{ t('Menu boissons & pâtisseries', 'Drinks & pastries', 'مشروبات وحلويات') }}
          </h2>
          <div class="flex gap-2 mb-4">
            <UButton
              v-for="c in ['all', 'Boissons', 'Pâtisseries', 'Brunch']"
              :key="c"
              size="sm"
              :variant="active===c?'solid':'ghost'"
              color="success"
              @click="active=c"
            >
              {{ c==='all'? t('Tout', 'All', 'الكل') : c }}
            </UButton>
          </div>
          <div class="grid sm:grid-cols-2 gap-3">
            <div
              v-for="m in filteredMenu"
              :key="m.name"
              class="flex justify-between p-3 rounded-lg border border-default"
            >
              <span class="font-medium">{{ m.name }}</span>
              <span class="text-success font-bold">{{ m.price }} MAD</span>
            </div>
          </div>
        </UCard>

        <UCard class="bg-white">
          <h3 class="font-bold text-success mb-2">
            {{ t('Ambiance & terrasse', 'Ambiance & terrace', 'أجواء وتراس') }}
          </h3>
          <p class="text-sm text-toned mb-3">
            {{ t('Wi-Fi haut débit, prises, espace coworking.', 'High-speed Wi-Fi, outlets, coworking space.', 'واي فاي سريع، مقابس، مساحة عمل.') }}
          </p>
          <div class="flex flex-wrap gap-2 mb-4">
            <UBadge
              color="success"
              variant="subtle"
            >
              Wi-Fi
            </UBadge>
            <UBadge
              color="success"
              variant="subtle"
            >
              Brunch
            </UBadge>
            <UBadge
              color="success"
              variant="subtle"
            >
              Terrasse
            </UBadge>
          </div>
          <UTextarea
            v-model="order"
            :placeholder="t('Votre commande...', 'Your order...', 'طلبك...')"
            class="mb-3"
          />
          <p
            v-if="!canOrder"
            class="text-sm text-muted"
          >
            {{ t('Saisissez votre commande', 'Enter your order', 'أدخل طلبك') }}
          </p>
          <SafeWhatsAppButton
            v-if="canOrder"
            :phone="selected.phone"
            :message="waMsg"
            :demo="isDemo"
            :label="t('Commander / Réserver table', 'Order / Hold table', 'طلب / حجز طاولة')"
          />
        </UCard>
      </div>

      <div class="mt-6 rounded-xl overflow-hidden border border-default">
        <iframe
          v-if="isDemo || showMap"
          :src="mapsSrc"
          width="100%"
          height="280"
          style="border:0"
          loading="lazy"
        />
      </div>
    </div>
  </div>
</template>
