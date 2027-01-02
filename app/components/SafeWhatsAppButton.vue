<script setup lang="ts">
const { t } = useLanguage()
const props = defineProps<{
  phone: string
  message: string
  demo: boolean
  label: string
  disabled?: boolean
  validate?: () => boolean
}>()
const isMessageEmpty = computed(() => !props.message.trim())
const openPreview = ref(false)

function onClick() {
  if (props.disabled || isMessageEmpty.value || (props.validate && !props.validate())) return
  openPreview.value = true
}
</script>

<template>
  <div>
    <UButton
      type="button"
      color="success"
      icon="i-simple-icons-whatsapp"
      class="max-w-full whitespace-normal"
      :disabled="disabled || isMessageEmpty"
      @click="onClick"
    >
      {{ label }}
    </UButton>
    <UModal
      v-model:open="openPreview"
      :title="`${label} (${t('aperçu local', 'local preview', 'معاينة محلية')})`"
      :description="t('Aucun message envoyé (démo).', 'No message sent (demo).', 'لم يتم إرسال أي رسالة (تجربة).')"
      :close="false"
    >
      <template #body>
        <p class="whitespace-pre-wrap wrap-anywhere">
          {{ message }}
        </p>
      </template>
      <template #footer>
        <UButton @click="openPreview = false">
          {{ t('Fermer', 'Close', 'إغلاق') }}
        </UButton>
      </template>
    </UModal>
  </div>
</template>
