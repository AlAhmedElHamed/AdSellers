import { createI18n } from 'vue-i18n'
import type { App } from 'vue'

// Import translation files
import en from '@/locales/en.json'
import ar from '@/locales/ar.json'

// Type definitions
export type MessageLanguages = 'en' | 'ar'
export type MessageSchema = typeof en

// Create i18n instance
const i18n = createI18n<[MessageSchema], MessageLanguages>({
  legacy: false,
  locale: 'en', // default locale
  fallbackLocale: 'en',
  messages: {
    en,
    ar
  },
  globalInjection: true,
  warnHtmlMessage: false
})

// Plugin installation function
export default {
  install(app: App) {
    app.use(i18n)
  }
}

// Export i18n instance for use in composables
export { i18n }

// Composable for using i18n
export function useI18n() {
  return i18n.global
}

// Language utilities
export const SUPPORTED_LANGUAGES = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇺🇸',
    dir: 'ltr'
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    flag: '🇪🇬',
    dir: 'rtl'
  }
] as const

export function getLanguageInfo(code: MessageLanguages) {
  return SUPPORTED_LANGUAGES.find(lang => lang.code === code)
}

export function setLanguage(locale: MessageLanguages) {
  i18n.global.locale.value = locale
  
  // Update document direction
  const langInfo = getLanguageInfo(locale)
  if (langInfo) {
    document.documentElement.setAttribute('dir', langInfo.dir)
    document.documentElement.setAttribute('lang', locale)
  }
  
  // Store preference
  localStorage.setItem('preferred-language', locale)
}

export function getStoredLanguage(): MessageLanguages {
  const stored = localStorage.getItem('preferred-language') as MessageLanguages
  return stored && SUPPORTED_LANGUAGES.some(lang => lang.code === stored) ? stored : 'en'
}

// Initialize language on load
export function initializeLanguage() {
  const storedLang = getStoredLanguage()
  setLanguage(storedLang)
}


