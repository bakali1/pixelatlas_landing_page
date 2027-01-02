export function useTemplateSeo(name: () => string, description: () => string) {
  const route = useRoute()
  const path = route.path.replace(/\/+$/, '')
  const url = `https://pixelatlas.online${path}`
  const title = computed(() => `${name()} | Pixel Atlas`)

  useSeoMeta({ title, description, ogTitle: title, ogDescription: description, ogUrl: url })
  useHead(() => ({
    script: [{
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': path === '/templates' ? 'CollectionPage' : 'WebPage',
        'url': url,
        'name': title.value,
        'description': description(),
        'image': 'https://pixelatlas.online/og-image.png'
      })
    }]
  }))
}
