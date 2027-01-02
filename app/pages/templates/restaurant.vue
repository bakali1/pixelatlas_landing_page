<script setup lang="ts">
import { isFutureInCasablanca } from '~/utils/leads'

const { t } = useLanguage()
const { selected, isDemo } = useBusinessSwitcher('demo-001')

useTemplateSeo(
  () => t('Restaurant marocain', 'Moroccan restaurant', 'مطعم مغربي'),
  () => t('Explorez le menu et simulez une réservation de table.', 'Browse the menu and preview a table reservation.', 'تصفح القائمة وجرّب حجز طاولة.')
)

const labels = computed<Record<string, string>>(() => ({
  Entrées: t('Entrées', 'Starters', 'المقبلات'),
  Plats: t('Plats', 'Mains', 'الأطباق الرئيسية'),
  Grillades: t('Grillades', 'Grills', 'المشويات'),
  Desserts: t('Desserts', 'Desserts', 'الحلويات'),
  Boissons: t('Boissons', 'Drinks', 'المشروبات')
}))
const categories = ['Entrées', 'Plats', 'Grillades', 'Desserts', 'Boissons']
const activeCat = ref('Entrées')
const menu = computed<Record<string, { name: string, price: number, desc: string }[]>>(() => ({
  Entrées: [{ name: t('Harira', 'Harira', 'الحريرة'), price: 25, desc: t('Soupe traditionnelle', 'Traditional soup', 'حساء تقليدي') }, { name: t('Salade marocaine', 'Moroccan salad', 'سلطة مغربية'), price: 30, desc: t('Tomates, oignons, poivrons', 'Tomatoes, onions, peppers', 'طماطم وبصل وفلفل') }],
  Plats: [{ name: t('Tajine poulet', 'Chicken tagine', 'طاجين الدجاج'), price: 90, desc: t('Poulet, olives, citron', 'Chicken, olives, lemon', 'دجاج وزيتون وليمون') }, { name: t('Couscous royal', 'Royal couscous', 'كسكس ملكي'), price: 120, desc: t('Agneau, légumes', 'Lamb, vegetables', 'لحم الضأن والخضار') }],
  Grillades: [{ name: t('Brochettes', 'Skewers', 'أسياخ مشوية'), price: 80, desc: t('Agneau mariné', 'Marinated lamb', 'لحم ضأن متبل') }, { name: t('Mechoui', 'Mechoui', 'المشوي'), price: 150, desc: t('Agneau rôti', 'Roast lamb', 'لحم ضأن مشوي') }],
  Desserts: [{ name: t('Chebakia', 'Chebakia', 'الشباكية'), price: 20, desc: t('Pâtisserie au miel', 'Honey pastry', 'حلوى بالعسل') }, { name: t('Cornes de gazelle', 'Gazelle horns', 'كعب الغزال'), price: 25, desc: t('Amandes', 'Almonds', 'لوز') }],
  Boissons: [{ name: t('Thé à la menthe', 'Mint tea', 'شاي بالنعناع'), price: 15, desc: t('Thé vert', 'Green tea', 'شاي أخضر') }, { name: t('Jus d\'orange', 'Orange juice', 'عصير البرتقال'), price: 20, desc: t('Pressé', 'Freshly squeezed', 'طازج') }]
}))
const items = computed(() => menu.value[activeCat.value] || [])

const guests = ref(2)
const date = ref('')
const time = ref('20:00')
const nowTick = ref(Date.now())
const staleSlotError = ref(false)

watch([date, time, guests], () => {
  nowTick.value = Date.now()
  staleSlotError.value = false
})

const guestsOk = computed(() => Number.isInteger(guests.value) && guests.value >= 1 && guests.value <= 20)
const canReserve = computed(() => guestsOk.value && isFutureInCasablanca(date.value, time.value, nowTick.value))

function validateBooking() {
  if (!guestsOk.value) return false
  const now = Date.now()
  if (isFutureInCasablanca(date.value, time.value, now)) return true
  nowTick.value = now
  staleSlotError.value = true
  return false
}

const waMsg = computed(() => t(`Réservation pour ${selected.value.name} à ${selected.value.city}. Date: ${date.value} ${time.value}, ${guests.value} pers.`, `Reservation at ${selected.value.name} in ${selected.value.city}. Date: ${date.value} ${time.value}, ${guests.value} guests.`, `حجز في ${selected.value.name} بـ ${selected.value.city}. تاريخ: ${date.value} ${time.value}، ${guests.value} أشخاص.`))
const tagline = computed(() => t(`Cuisine marocaine raffinée à ${selected.value.city}`, `Refined Moroccan cuisine in ${selected.value.city}`, `مطبخ مغربي راقٍ في ${selected.value.city}`))
</script>

<template>
  <div class="min-h-screen wrap-anywhere bg-default text-highlighted">
    <BusinessSwitcher
      default-lead-id="demo-001"
      class="m-4"
    />
    <div class="max-w-6xl mx-auto px-4 py-6">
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
        <UCard class="bg-elevated text-default">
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
              {{ labels[c] }}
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
              {{ t('Spécialité du chef', 'Chef special', 'تخصص الشيف') }}: {{ t('Tajine poulet', 'Chicken tagine', 'طاجين الدجاج') }}
            </p>
          </div>
        </UCard>

        <UCard class="bg-elevated text-default">
          <h2 class="text-2xl font-serif font-bold text-warning mb-4">
            {{ t('Réservation de table', 'Table reservation', 'حجز طاولة') }}
          </h2>
          <div class="space-y-3">
            <input
              v-model="date"
              type="date"
              :aria-label="t('Date de réservation', 'Reservation date', 'تاريخ الحجز')"
              class="rounded-md border border-default bg-default text-highlighted placeholder:text-dimmed px-3 py-2 w-full"
            >
            <input
              v-model="time"
              type="time"
              :aria-label="t('Heure de Casablanca', 'Casablanca time', 'توقيت الدار البيضاء')"
              class="rounded-md border border-default bg-default text-highlighted placeholder:text-dimmed px-3 py-2 w-full"
            >
            <input
              v-model.number="guests"
              type="number"
              :aria-label="t('Nombre de personnes', 'Guests', 'عدد الأشخاص')"
              min="1"
              max="20"
              :placeholder="t('Nombre de personnes', 'Guests', 'عدد الأشخاص')"
              class="rounded-md border border-default bg-default text-highlighted placeholder:text-dimmed px-3 py-2 w-full"
            >
            <p
              v-if="staleSlotError"
              role="alert"
              class="text-sm text-error"
            >
              {{ t('Ce créneau est expiré (heure de Casablanca)', 'This slot has expired (Casablanca time)', 'انتهى وقت هذا الموعد (بتوقيت الدار البيضاء)') }}
            </p>
            <p
              v-else-if="!canReserve"
              class="text-sm text-error"
            >
              {{ t('Date/heure et 1-20 invités requis', 'Valid date/time and 1-20 guests required', 'يرجى إدخال تاريخ/وقت مستقبلي و1 إلى 20 ضيفاً') }}
            </p>
            <SafeWhatsAppButton
              v-if="canReserve"
              :phone="selected.phone"
              :message="waMsg"
              :demo="isDemo"
              :label="t('Réserver via WhatsApp', 'Reserve via WhatsApp', 'احجز عبر واتساب')"
              :validate="validateBooking"
            />
          </div>
          <SafeMapEmbed
            :lead-id="selected.id"
            :lead-name="selected.name"
            :city="selected.city"
            :location="selected.location"
            :maps-url="selected.mapsUrl"
            :height="220"
          />
        </UCard>
      </div>
    </div>
  </div>
</template>
