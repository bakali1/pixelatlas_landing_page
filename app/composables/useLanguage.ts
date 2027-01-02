// A "composable" is just a reusable function holding logic/state.
// Files in app/composables/ are auto-imported everywhere in a Nuxt app,
// but you can also import them explicitly (we do that in LanguageSelector.vue).

export type Language = 'fr' | 'en' | 'ar'

export const languages = [
  { code: 'fr', label: 'FR', name: 'Français' },
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'ar', label: 'AR', name: 'العربية' }
] as const

export function useLanguage() {
  // useState creates ONE shared value for the whole app (a plain ref would be
  // recreated in every component). 'language' is the key of this shared value.
  // French is the default, as requested.
  const language = useState<Language>('language', () => 'fr')

  function setLanguage(next: Language) {
    language.value = next

    // localStorage remembers the choice in this browser, so it survives a refresh.
    // import.meta.client means "only run this in the browser, not on the server".
    if (import.meta.client) {
      localStorage.setItem('site-language', next)
    }
  }

  function restoreLanguage() {
    // Called once when the app mounts in the browser (see app.vue).
    // We do this after mount so the server-rendered HTML and the first browser
    // render both start in French — no mismatched HTML during hydration.
    if (!import.meta.client) return

    const saved = localStorage.getItem('site-language')
    if (saved === 'fr' || saved === 'en' || saved === 'ar') {
      language.value = saved
    }
  }

  function t(fr: string, en: string, ar: string) {
    return language.value === 'en' ? en : language.value === 'ar' ? ar : fr
  }

  return { language, setLanguage, restoreLanguage, t }
}
