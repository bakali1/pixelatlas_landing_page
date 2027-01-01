<script setup lang="ts">
import { whatsappLink } from '~/composables/useLeads'

const { language } = useLanguage()
const t = (fr: string, en: string, ar: string) => language.value === 'en' ? en : language.value === 'ar' ? ar : fr
const props = defineProps<{ phone: string, message: string, demo: boolean, label: string }>()
const openPreview = ref(false)
const href = computed(() => props.demo ? '#' : whatsappLink(props.phone, props.message))
function onClick(e: MouseEvent) {
  if (props.demo) {
    e.preventDefault()
    openPreview.value = true
  }
}
</script>

<template>
  <div>
    <UButton
      :href="href"
      target="_blank"
      color="success"
      icon="i-simple-icons-whatsapp"
      @click="onClick"
    >
      {{ label }}
    </UButton>
    <UModal v-model:open="openPreview">
      <template #content>
        <div class="p-6 space-y-2">
          <h3 class="font-bold">
            {{ label }} ({{ t('aperçu local', 'local preview', 'معاينة محلية') }})
          </h3>
          <p class="text-sm text-muted">
            {{ message }}
          </p>
          <p class="text-xs text-dimmed">
            {{ t('Aucun message envoyé (démo).', 'No message sent (demo).', 'لم يتم إرسال أي رسالة (تجربة).') }}
          </p>
        </div>
      </template>
    </UModal>
  </div>
</template>
