<script setup lang="ts">
import { useBusinessSwitcher, mapsEmbedUrl } from '~/composables/useLeads'

const { language } = useLanguage()
const { selected, isDemo, select } = useBusinessSwitcher()
const showMap = ref(false)
onMounted(() => {
  select('demo-005')
})
watch(() => selected.value.id, () => {
  showMap.value = false
})
const t = (fr: string, en: string, ar: string) => language.value === 'en' ? en : language.value === 'ar' ? ar : fr

const products = [
  { id: 1, name: 'Sneakers', cat: 'Chaussures', price: 450 },
  { id: 2, name: 'Veste', cat: 'Vêtements', price: 600 },
  { id: 3, name: 'Sac', cat: 'Accessoires', price: 300 },
  { id: 4, name: 'Tapis', cat: 'Maison', price: 800 }
]
const activeCat = ref('all')
const filtered = computed(() => activeCat.value === 'all' ? products : products.filter(p => p.cat === activeCat.value))
const cats = ['all', 'Chaussures', 'Vêtements', 'Accessoires', 'Maison']
const quick = ref<{ name: string, cat: string, price: number } | null>(null)
const showQuick = ref(false)
const cart = ref<{ name: string, price: number }[]>([])
const total = computed(() => cart.value.reduce((a, b) => a + b.price, 0))
function add(p: { name: string, price: number }) {
  cart.value.push({ name: p.name, price: p.price })
}
const waMsg = computed(() => t(`Commande boutique ${selected.value.name}: ${cart.value.map(c => c.name).join(', ')} = ${total.value} MAD`, `Order from ${selected.value.name}: ${cart.value.map(c => c.name).join(', ')} = ${total.value} MAD`, `طلب من ${selected.value.name}: ${cart.value.map(c => c.name).join(', ')} = ${total.value} MAD`))
const mapsSrc = computed(() => mapsEmbedUrl(selected.value.mapsUrl))
const tagline = computed(() => t(`Boutique moderne à ${selected.value.city}`, `Modern boutique in ${selected.value.city}`, `متجر حديث في ${selected.value.city}`))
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
        <h1 class="text-4xl font-bold text-info">
          {{ selected.name }}
        </h1>
        <p class="text-toned">
          {{ tagline }}
        </p>
        <p class="text-sm text-muted">
          {{ selected.location }}
        </p>
      </header>

      <div class="flex flex-wrap gap-2 mb-4">
        <UButton
          v-for="c in cats"
          :key="c"
          size="sm"
          :variant="activeCat===c?'solid':'outline'"
          color="primary"
          @click="activeCat=c"
        >
          {{ c==='all'? t('Tout', 'All', 'الكل') : c }}
        </UButton>
      </div>

      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <UCard
          v-for="p in filtered"
          :key="p.id"
          class="bg-white"
        >
          <div class="aspect-square bg-muted rounded-md mb-3 flex items-center justify-center text-info">
            <UIcon
              name="i-lucide-image"
              class="size-8"
            />
          </div>
          <h3 class="font-semibold">
            {{ p.name }}
          </h3>
          <p class="text-xs text-dimmed">
            {{ p.cat }}
          </p>
          <div class="flex items-center justify-between mt-2">
            <span class="font-bold text-info">{{ p.price }} MAD</span>
            <div class="flex gap-1">
              <UButton
                size="xs"
                variant="ghost"
                @click="quick=p; showQuick=true"
              >
                {{ t('Aperçu', 'Quick view', 'معاينة') }}
              </UButton>
              <UButton
                size="xs"
                color="primary"
                @click="add(p)"
              >
                {{ t('Ajouter', 'Add', 'إضافة') }}
              </UButton>
            </div>
          </div>
        </UCard>
      </div>

      <div class="mt-6 grid lg:grid-cols-2 gap-6">
        <UCard class="bg-white">
          <h2 class="font-bold text-info mb-3">
            {{ t('Panier', 'Cart', 'السلة') }}
          </h2>
          <div
            v-if="cart.length===0"
            class="text-dimmed text-sm"
          >
            {{ t('Panier vide', 'Empty cart', 'سلة فارغة') }}
          </div>
          <div
            v-for="(c, i) in cart"
            :key="i"
            class="flex justify-between text-sm py-1"
          >
            <span>{{ c.name }}</span><span>{{ c.price }} MAD</span>
          </div>
          <div class="mt-3 font-bold text-info">
            {{ t('Total', 'Total', 'المجموع') }}: {{ total }} MAD
          </div>
          <SafeWhatsAppButton
            :phone="selected.phone"
            :message="waMsg"
            :demo="isDemo"
            :label="t('Commander sur WhatsApp', 'Order on WhatsApp', 'طلب عبر واتساب')"
          />
        </UCard>
        <UCard class="bg-white">
          <h2 class="font-bold text-info mb-3">
            {{ t('Livraison & retrait', 'Delivery & pickup', 'توصيل واستلام') }}
          </h2>
          <p class="text-sm text-toned">
            {{ t('Livraison partout au Maroc. Retrait en magasin disponible.', 'Delivery across Morocco. In-store pickup available.', 'توصيل في جميع أنحاء المغرب. استلام من المتجر متوفر.') }}
          </p>
          <div class="mt-4 rounded-lg overflow-hidden">
            <iframe
              v-if="isDemo || showMap"
              :src="mapsSrc"
              width="100%"
              height="200"
              style="border:0"
              loading="lazy"
            />
          </div>
        </UCard>
      </div>

      <UModal
        v-model:open="showQuick"
        @close="quick=null; showQuick=false"
      >
        <template #content>
          <div
            v-if="quick"
            class="p-6"
          >
            <h3 class="text-xl font-bold">
              {{ quick.name }}
            </h3>
            <p class="text-dimmed">
              {{ quick.cat }} — {{ quick.price }} MAD
            </p>
            <UButton
              class="mt-4"
              color="primary"
              @click="add(quick); quick=null; showQuick=false"
            >
              {{ t('Ajouter au panier', 'Add to cart', 'إضافة للسلة') }}
            </UButton>
          </div>
        </template>
      </UModal>
    </div>
  </div>
</template>
