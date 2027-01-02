<script setup lang="ts">
const { t } = useLanguage()
const { selected, isDemo } = useBusinessSwitcher('demo-005')

useTemplateSeo(
  () => t('Boutique', 'Retail shop', 'متجر'),
  () => t('Parcourez la collection et préparez votre panier.', 'Browse the collection and build a shopping cart.', 'تصفح المنتجات وأضف اختياراتك إلى السلة.')
)

const labels = computed<Record<string, string>>(() => ({
  Chaussures: t('Chaussures', 'Shoes', 'أحذية'),
  Vêtements: t('Vêtements', 'Clothing', 'ملابس'),
  Accessoires: t('Accessoires', 'Accessories', 'إكسسوارات'),
  Maison: t('Maison', 'Home', 'المنزل'),
  Sneakers: t('Sneakers', 'Sneakers', 'أحذية رياضية'),
  Veste: t('Veste', 'Jacket', 'سترة'),
  Sac: t('Sac', 'Bag', 'حقيبة'),
  Tapis: t('Tapis', 'Rug', 'سجادة')
}))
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
const canOrder = computed(() => cart.value.length > 0)
const itemNames = computed(() => cart.value.map(item => labels.value[item.name]).join(', '))
const total = computed(() => cart.value.reduce((a, b) => a + b.price, 0))
function add(p: { name: string, price: number }) {
  cart.value.push({ name: p.name, price: p.price })
}
const waMsg = computed(() => t(`Commande boutique ${selected.value.name}: ${itemNames.value} = ${total.value} MAD`, `Order from ${selected.value.name}: ${itemNames.value} = ${total.value} MAD`, `طلب من ${selected.value.name}: ${itemNames.value} = ${total.value} MAD`))
const tagline = computed(() => t(`Boutique moderne à ${selected.value.city}`, `Modern boutique in ${selected.value.city}`, `متجر حديث في ${selected.value.city}`))
</script>

<template>
  <div class="min-h-screen wrap-anywhere bg-default text-highlighted">
    <BusinessSwitcher
      default-lead-id="demo-005"
      class="m-4"
    />
    <div class="max-w-6xl mx-auto px-4 py-6">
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
          {{ c==='all'? t('Tout', 'All', 'الكل') : labels[c] }}
        </UButton>
      </div>

      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <UCard
          v-for="p in filtered"
          :key="p.id"
          class="bg-elevated text-default"
        >
          <div class="aspect-square bg-muted rounded-md mb-3 flex items-center justify-center text-info">
            <UIcon
              name="i-lucide-image"
              class="size-8"
            />
          </div>
          <h3 class="font-semibold">
            {{ labels[p.name] }}
          </h3>
          <p class="text-xs text-dimmed">
            {{ labels[p.cat] }}
          </p>
          <div class="flex flex-wrap gap-2 items-center justify-between mt-2">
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
        <UCard class="bg-elevated text-default">
          <h2 class="font-bold text-info mb-3">
            {{ t('Panier', 'Cart', 'السلة') }}
          </h2>
          <div
            v-if="!canOrder"
            class="text-dimmed text-sm"
          >
            {{ t('Panier vide', 'Empty cart', 'سلة فارغة') }}
          </div>
          <div
            v-for="(c, i) in cart"
            :key="i"
            class="flex flex-wrap gap-2 items-center justify-between text-sm py-1"
          >
            <span>{{ labels[c.name] }}</span><span>{{ c.price }} MAD</span>
            <UButton
              size="xs"
              variant="ghost"
              :aria-label="`${t('Retirer', 'Remove', 'حذف')} ${labels[c.name]}`"
              @click="cart.splice(i, 1)"
            >
              {{ t('Retirer', 'Remove', 'حذف') }}
            </UButton>
          </div>
          <div class="mt-3 font-bold text-info">
            {{ t('Total', 'Total', 'المجموع') }}: {{ total }} MAD
          </div>
          <UButton
            v-if="canOrder"
            variant="ghost"
            class="my-2"
            @click="cart = []"
          >
            {{ t('Vider le panier', 'Clear cart', 'إفراغ السلة') }}
          </UButton>
          <SafeWhatsAppButton
            v-if="canOrder"
            :validate="() => cart.length > 0"
            :phone="selected.phone"
            :message="waMsg"
            :demo="isDemo"
            :label="t('Commander sur WhatsApp', 'Order on WhatsApp', 'طلب عبر واتساب')"
          />
        </UCard>
        <UCard class="bg-elevated text-default">
          <h2 class="font-bold text-info mb-3">
            {{ t('Livraison & retrait', 'Delivery & pickup', 'توصيل واستلام') }}
          </h2>
          <p class="text-sm text-toned">
            {{ t('Livraison partout au Maroc. Retrait en magasin disponible.', 'Delivery across Morocco. In-store pickup available.', 'توصيل في جميع أنحاء المغرب. استلام من المتجر متوفر.') }}
          </p>
          <SafeMapEmbed
            :lead-id="selected.id"
            :lead-name="selected.name"
            :city="selected.city"
            :location="selected.location"
            :maps-url="selected.mapsUrl"
            :height="200"
          />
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
              {{ labels[quick.name] }}
            </h3>
            <p class="text-dimmed">
              {{ labels[quick.cat] }} — {{ quick.price }} MAD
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
