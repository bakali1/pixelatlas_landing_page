<script setup lang="ts">
import { isFutureInCasablanca } from '~/utils/leads'

const { t } = useLanguage()
const { selected, isDemo } = useBusinessSwitcher('demo-003')

useTemplateSeo(
  () => t('Salon de beauté', 'Beauty salon', 'صالون تجميل'),
  () => t('Choisissez un soin et simulez une prise de rendez-vous.', 'Choose a treatment and preview an appointment.', 'اختر خدمة وجرّب حجز موعد.')
)

const labels = computed<Record<string, string>>(() => ({
  'Coiffure': t('Coiffure', 'Hair', 'تصفيف الشعر'),
  'Soins': t('Soins', 'Treatments', 'العناية'),
  'Barbe': t('Barbe', 'Beard', 'اللحية'),
  'Packs': t('Packs', 'Packages', 'الباقات'),
  'Coupe femme': t('Coupe femme', 'Women’s haircut', 'قص شعر نسائي'),
  'Brushing': t('Brushing', 'Blow-dry', 'تجفيف الشعر'),
  'Soin visage': t('Soin visage', 'Facial', 'عناية بالبشرة'),
  'Manucure': t('Manucure', 'Manicure', 'عناية بالأظافر'),
  'Taille barbe': t('Taille barbe', 'Beard trim', 'تهذيب اللحية'),
  'Rasage traditionnel': t('Rasage traditionnel', 'Traditional shave', 'حلاقة تقليدية'),
  'Pack Mariée': t('Pack Mariée', 'Bridal package', 'باقة العروس'),
  'Pack VIP': t('Pack VIP', 'VIP package', 'باقة كبار الشخصيات')
}))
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
const nowTick = ref(Date.now())
const staleSlotError = ref(false)

watch([when, chosen], () => {
  nowTick.value = Date.now()
  staleSlotError.value = false
})

watch(selected, () => {
  drawerOpen.value = false
  chosen.value = ''
  when.value = ''
  staleSlotError.value = false
})

function futureSlot(now: number) {
  const [date = '', time = ''] = when.value.split('T')
  return isFutureInCasablanca(date, time, now)
}
const canBook = computed(() => Boolean(chosen.value) && futureSlot(nowTick.value))

function validateBooking() {
  if (!chosen.value) return false
  const now = Date.now()
  if (futureSlot(now)) return true
  nowTick.value = now
  staleSlotError.value = true
  return false
}

const waMsg = computed(() => t(`RDV ${labels.value[chosen.value]} chez ${selected.value.name} le ${when.value}`, `Appointment ${labels.value[chosen.value]} at ${selected.value.name} on ${when.value}`, `موعد ${labels.value[chosen.value]} في ${selected.value.name} يوم ${when.value}`))
const tagline = computed(() => t(`Beauté & grooming de luxe à ${selected.value.city}`, `Luxury beauty & grooming in ${selected.value.city}`, `جمال وعناية فاخرة في ${selected.value.city}`))

function book(s: string) {
  chosen.value = s
  when.value = ''
  staleSlotError.value = false
  drawerOpen.value = true
}
</script>

<template>
  <div class="min-h-screen wrap-anywhere bg-default text-highlighted">
    <BusinessSwitcher
      default-lead-id="demo-003"
      class="m-4"
    />
    <div class="max-w-6xl mx-auto px-4 py-6">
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
          {{ labels[c] }}
        </UButton>
      </div>

      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <UCard
          v-for="s in filtered"
          :key="s.name"
          class="bg-elevated text-default hover:shadow-lg transition"
        >
          <h3 class="font-semibold text-error">
            {{ labels[s.name] }}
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

      <SafeMapEmbed
        :lead-id="selected.id"
        :lead-name="selected.name"
        :city="selected.city"
        :location="selected.location"
        :maps-url="selected.mapsUrl"
        :height="260"
      />

      <UDrawer v-model:open="drawerOpen">
        <template #content>
          <div class="p-6 space-y-4">
            <h3 class="text-xl font-bold text-error">
              {{ t('Confirmer le RDV', 'Confirm appointment', 'تأكيد الموعد') }}: {{ labels[chosen] }}
            </h3>
            <input
              v-model="when"
              type="datetime-local"
              :aria-label="t('Date et heure de Casablanca', 'Casablanca date and time', 'التاريخ والوقت بتوقيت الدار البيضاء')"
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
              v-else-if="!canBook"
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
              :validate="validateBooking"
            />
          </div>
        </template>
      </UDrawer>
    </div>
  </div>
</template>
