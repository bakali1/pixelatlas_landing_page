<script setup lang="ts">
const { t } = useLanguage()
const { selected, isDemo } = useBusinessSwitcher('demo-002')

useTemplateSeo(
  () => t('Café de spécialité', 'Specialty café', 'مقهى مختص'),
  () => t('Découvrez les boissons et pâtisseries et préparez une commande.', 'Explore drinks and pastries and prepare an order.', 'اكتشف المشروبات والحلويات وجهّز طلبك.')
)

const labels = computed<Record<string, string>>(() => ({
  'Boissons': t('Boissons', 'Drinks', 'مشروبات'),
  'Pâtisseries': t('Pâtisseries', 'Pastries', 'حلويات'),
  'Brunch': t('Brunch', 'Brunch', 'فطور متأخر'),
  'Espresso': t('Espresso', 'Espresso', 'إسبريسو'),
  'Latte': t('Latte', 'Latte', 'لاتيه'),
  'Cold brew': t('Cold brew', 'Cold brew', 'قهوة باردة'),
  'Croissant': t('Croissant', 'Croissant', 'كرواسون'),
  'Cheesecake': t('Cheesecake', 'Cheesecake', 'تشيز كيك'),
  'Avocado toast': t('Avocado toast', 'Avocado toast', 'توست الأفوكادو')
}))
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
const waMsg = computed(() => t(`Commande café pour ${selected.value.name}: ${order.value.trim()}`, `Coffee order for ${selected.value.name}: ${order.value.trim()}`, `طلب قهوة لـ ${selected.value.name}: ${order.value.trim()}`))
const tagline = computed(() => t(`Café de spécialité & terrasse à ${selected.value.city}`, `Specialty coffee & terrace in ${selected.value.city}`, `قهوة مختصة وتراس في ${selected.value.city}`))
</script>

<template>
  <div class="min-h-screen wrap-anywhere bg-default text-highlighted">
    <BusinessSwitcher
      default-lead-id="demo-002"
      class="m-4"
    />
    <div class="max-w-6xl mx-auto px-4 py-6">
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
        <UCard class="lg:col-span-2 bg-elevated text-default">
          <h2 class="text-xl font-bold text-success mb-4">
            {{ t('Menu boissons & pâtisseries', 'Drinks & pastries', 'مشروبات وحلويات') }}
          </h2>
          <div class="flex flex-wrap gap-2 mb-4">
            <UButton
              v-for="c in ['all', 'Boissons', 'Pâtisseries', 'Brunch']"
              :key="c"
              size="sm"
              :variant="active===c?'solid':'ghost'"
              color="success"
              @click="active=c"
            >
              {{ c==='all'? t('Tout', 'All', 'الكل') : labels[c] }}
            </UButton>
          </div>
          <div class="grid sm:grid-cols-2 gap-3">
            <div
              v-for="m in filteredMenu"
              :key="m.name"
              class="flex justify-between p-3 rounded-lg border border-default"
            >
              <span class="font-medium">{{ labels[m.name] }}</span>
              <span class="text-success font-bold">{{ m.price }} MAD</span>
            </div>
          </div>
        </UCard>

        <UCard class="bg-elevated text-default">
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
              {{ labels.Brunch }}
            </UBadge>
            <UBadge
              color="success"
              variant="subtle"
            >
              {{ t('Terrasse', 'Terrace', 'تراس') }}
            </UBadge>
          </div>
          <UTextarea
            v-model="order"
            :placeholder="t('Votre commande...', 'Your order...', 'طلبك...')"
            class="w-full mb-3"
          />
          <p
            v-if="!canOrder"
            class="text-sm text-muted"
          >
            {{ t('Saisissez votre commande', 'Enter your order', 'أدخل طلبك') }}
          </p>
          <SafeWhatsAppButton
            v-if="canOrder"
            :validate="() => order.trim().length > 0"
            :phone="selected.phone"
            :message="waMsg"
            :demo="isDemo"
            :label="t('Commander / Réserver table', 'Order / Hold table', 'طلب / حجز طاولة')"
          />
        </UCard>
      </div>

      <SafeMapEmbed
        :lead-id="selected.id"
        :lead-name="selected.name"
        :city="selected.city"
        :location="selected.location"
        :maps-url="selected.mapsUrl"
        :height="280"
      />
    </div>
  </div>
</template>
