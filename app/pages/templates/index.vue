<script setup lang="ts">
const { t, language } = useLanguage()
const { selected, select, leads, isDemo } = useBusinessSwitcher()

useTemplateSeo(
  () => t('Galerie de templates', 'Template gallery', 'معرض القوالب'),
  () => t('Essayez cinq modèles de sites pour les commerces marocains.', 'Try five website templates for Moroccan businesses.', 'جرّب خمسة قوالب مواقع للمتاجر والخدمات المغربية.')
)

const waMsg = computed(() => t(
  `Bonjour, je souhaite un site pour ${selected.value.name} à ${selected.value.city}.`,
  `Hello, I would like a website for ${selected.value.name} in ${selected.value.city}.`,
  `مرحباً، أرغب في موقع لـ ${selected.value.name} في ${selected.value.city}.`
))

const search = ref('')
const industry = ref('all')
const city = ref('all')

const industries = computed(() => {
  const set = new Set(leads.value.map(l => l.category))
  return ['all', ...Array.from(set)]
})
const cities = computed(() => {
  const set = new Set(leads.value.map(l => l.city))
  return ['all', ...Array.from(set)]
})

const filtered = computed(() => {
  return leads.value.filter((l) => {
    if (industry.value !== 'all' && l.category !== industry.value) return false
    if (city.value !== 'all' && l.city !== city.value) return false
    const q = search.value.trim().toLowerCase()
    if (q && !(`${l.name} ${l.city} ${l.category} ${l.location}`.toLowerCase().includes(q))) return false
    return true
  })
})
function resetFilters() {
  industry.value = 'all'
  city.value = 'all'
  search.value = ''
}

watch(leads, resetFilters)

const templates = [
  { slug: 'auto-repair', title: { fr: 'Garage Auto', en: 'Auto Repair', ar: 'إصلاح السيارات' }, desc: { fr: 'Précision industrielle', en: 'Industrial precision', ar: 'دقة صناعية' }, color: 'amber' },
  { slug: 'restaurant', title: { fr: 'Restaurant', en: 'Restaurant', ar: 'مطعم' }, desc: { fr: 'Fine dining marocain', en: 'Moroccan fine dining', ar: 'مطبخ مغربي' }, color: 'orange' },
  { slug: 'cafe', title: { fr: 'Café', en: 'Cafe', ar: 'مقهى' }, desc: { fr: 'Café de spécialité', en: 'Specialty coffee', ar: 'قهوة مختصة' }, color: 'emerald' },
  { slug: 'salon', title: { fr: 'Salon de beauté', en: 'Beauty Salon', ar: 'صالون تجميل' }, desc: { fr: 'Luxe & grooming', en: 'Luxury & grooming', ar: 'فخامة وعناية' }, color: 'rose' },
  { slug: 'retail', title: { fr: 'Boutique', en: 'Retail Boutique', ar: 'متجر' }, desc: { fr: 'Lookbook moderne', en: 'Modern lookbook', ar: 'كتالوج حديث' }, color: 'sky' }
]

const industryLabel = (c: string) => c === 'all' ? t('Toutes industries', 'All industries', 'كل القطاعات') : c
const cityLabel = (c: string) => c === 'all' ? t('Toutes villes', 'All cities', 'كل المدن') : c
</script>

<template>
  <div class="min-h-screen wrap-anywhere">
    <section class="border-b border-default py-12 px-4">
      <div class="max-w-6xl mx-auto text-center space-y-4">
        <p class="text-xs uppercase tracking-widest text-primary">
          PixelAtlas Showcase
        </p>
        <h1 class="text-4xl font-bold">
          {{ t('Galerie de templates', 'Template Gallery', 'معرض القوالب') }}
        </h1>
        <p class="text-dimmed max-w-2xl mx-auto">
          {{ t('5 templates interactifs pour commerces marocains. Basculez vers n’importe quel business en un clic.', '5 interactive templates for Moroccan businesses. Switch to any business in one click.', '5 قوالب تفاعلية للأعمال المغربية. بدّل إلى أي عمل بنقرة واحدة.') }}
        </p>
      </div>
    </section>

    <section class="py-6 px-4 bg-muted/30">
      <div class="max-w-6xl mx-auto flex flex-wrap items-center gap-3">
        <UBadge
          class="max-w-full whitespace-normal"
          color="primary"
          variant="subtle"
        >
          {{ t('Démo interactive PixelAtlas — Aperçu personnalisé', 'Interactive PixelAtlas demo — Personalized preview', 'عرض تجريبي PixelAtlas — معاينة مخصصة') }}
        </UBadge>
        <USelect
          v-model="industry"
          :aria-label="t('Secteur', 'Industry', 'القطاع')"
          :items="industries.map(c => ({ label: industryLabel(c), value: c }))"
          class="w-full sm:w-48"
        />
        <USelect
          v-model="city"
          :aria-label="t('Ville', 'City', 'المدينة')"
          :items="cities.map(c => ({ label: cityLabel(c), value: c }))"
          class="w-full sm:w-48"
        />
        <input
          v-model="search"
          :placeholder="t('Rechercher...', 'Search...', 'بحث...')"
          class="w-full sm:flex-1 sm:min-w-[200px] rounded-md border border-default bg-default text-highlighted placeholder:text-dimmed px-3 py-2"
        >
        <UButton
          size="sm"
          variant="ghost"
          @click="resetFilters()"
        >
          {{ t('Réinitialiser', 'Reset', 'إعادة تعيين') }}
        </UButton>
        <span class="text-sm text-muted">{{ filtered.length }} {{ t('résultats', 'results', 'نتائج') }}</span>
      </div>
    </section>

    <section class="py-10 px-4">
      <div class="max-w-6xl mx-auto grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <NuxtLink
          v-for="tmpl in templates"
          :key="tmpl.slug"
          :to="`/templates/${tmpl.slug}`"
          class="group block"
        >
          <UCard class="h-full hover:ring-2 ring-primary transition">
            <div class="aspect-video rounded-md bg-gradient-to-br from-primary/20 to-muted flex items-center justify-center mb-3">
              <UIcon
                name="i-lucide-layout-template"
                class="size-10 text-primary"
              />
            </div>
            <h3 class="font-semibold text-lg">{{ tmpl.title[language] }}</h3>
            <p class="text-sm text-dimmed">{{ tmpl.desc[language] }}</p>
            <div class="mt-3 flex items-center text-primary text-sm font-medium">
              {{ t('Voir le template →', 'View template →', 'عرض القالب ←') }}
            </div>
          </UCard>
        </NuxtLink>
      </div>
    </section>

    <section class="py-10 px-4 border-t border-default">
      <div class="max-w-6xl mx-auto">
        <h2 class="text-2xl font-bold mb-4">
          {{ t('Business actif', 'Active business', 'العمل النشط') }}: {{ selected.name }}
        </h2>
        <p
          v-if="filtered.length === 0"
          class="text-muted"
        >
          {{ t('Aucun résultat', 'No results', 'لا نتائج') }}
        </p>
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <UCard
            v-for="l in filtered"
            :key="l.id"
            :class="selected.id === l.id ? 'ring-2 ring-primary' : ''"
          >
            <div class="flex items-start justify-between gap-2">
              <div>
                <p class="font-semibold">
                  {{ l.name }}
                </p>
                <p class="text-xs text-dimmed">
                  {{ l.city }} · {{ l.category }}
                </p>
                <p class="text-xs text-dimmed mt-1 line-clamp-2">
                  {{ l.location }}
                </p>
              </div>
              <UButton
                size="xs"
                variant="soft"
                @click="select(l.id)"
              >
                {{ t('Choisir', 'Select', 'اختيار') }}
              </UButton>
            </div>
          </UCard>
        </div>
      </div>
    </section>

    <section
      id="contact"
      class="py-8 px-4 border-t border-default bg-primary/5"
    >
      <div class="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
        <p class="font-medium">
          {{ t('Intéressé par un site comme celui-ci ?', 'Interested in a site like this?', 'مهتم بموقع مثل هذا؟') }}
        </p>
        <div class="flex flex-wrap gap-2">
          <SafeWhatsAppButton
            :phone="selected.phone"
            :message="waMsg"
            :demo="isDemo"
            :label="t('WhatsApp PixelAtlas', 'WhatsApp PixelAtlas', 'واتساب PixelAtlas')"
          />
          <UButton
            to="/#contact"
            color="neutral"
            variant="outline"
          >
            {{ t('Contact', 'Contact', 'اتصل') }}
          </UButton>
        </div>
      </div>
    </section>
  </div>
</template>
