<template>
  <div class="language-switcher">
    <div class="dropdown">
      <!-- TODO: Replace with CoreUIFormButton when types are available -->
      <button
        class="btn btn-outline-secondary dropdown-toggle d-flex align-items-center"
        type="button"
        data-bs-toggle="dropdown"
        aria-expanded="false"
        :title="$t('common.language')"
        style="min-width: 120px;"
      >
        <span class="me-2">{{ currentLanguage.flag }}</span>
        <span class="d-none d-md-inline">{{ currentLanguage.nativeName }}</span>
        <span class="d-md-none">{{ currentLanguage.code.toUpperCase() }}</span>
      </button>
      <ul class="dropdown-menu dropdown-menu-end">
        <li v-for="language in SUPPORTED_LANGUAGES" :key="language.code">
          <button
            class="dropdown-item d-flex align-items-center"
            :class="{ active: currentLocale === language.code }"
            @click="changeLanguage(language.code)"
          >
            <span class="me-3">{{ language.flag }}</span>
            <div>
              <div class="fw-medium">{{ language.nativeName }}</div>
              <small class="text-muted">{{ language.name }}</small>
            </div>
            <i
              v-if="currentLocale === language.code"
              class="ti ti-check ms-auto text-primary"
            ></i>
          </button>
        </li>
        <li><hr class="dropdown-divider"></li>
        <li>
          <button class="dropdown-item text-muted" disabled>
            <i class="ti ti-world me-2"></i>
            {{ $t('common.language') }}
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
// TODO: Uncomment when CoreUIFormButton types are available
// import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue'

// Mock i18n types and functions for integration phase
type MessageLanguages = 'en' | 'ar' | 'fr' | 'es' | 'de'

interface LanguageInfo {
  code: MessageLanguages
  name: string
  nativeName: string
  flag: string
  rtl?: boolean
}

const SUPPORTED_LANGUAGES: LanguageInfo[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', rtl: true },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' }
]

const setLanguage = (locale: MessageLanguages) => {
  console.log('Setting language to:', locale)
}

const getLanguageInfo = (code: MessageLanguages): LanguageInfo | undefined => {
  return SUPPORTED_LANGUAGES.find(lang => lang.code === code)
}

// Mock notification store
const notificationStore = {
  success: (message: string) => console.log('Success:', message),
  error: (message: string) => console.log('Error:', message)
}

// Composables
const { locale } = useI18n()

// Computed
const currentLocale = computed(() => locale.value as MessageLanguages)
const currentLanguage = computed(() => {
  return getLanguageInfo(currentLocale.value) || SUPPORTED_LANGUAGES[0]
})

// Methods
const changeLanguage = (newLocale: MessageLanguages) => {
  if (newLocale === currentLocale.value) return
  
  try {
    setLanguage(newLocale)
    
    // Show success notification in the new language
    setTimeout(() => {
      notificationStore.success('Language changed successfully')
    }, 100)
    
    // Emit event for parent components
    emit('languageChanged', newLocale)
  } catch (error) {
    console.error('Failed to change language:', error)
    notificationStore.error('Failed to change language')
  }
}

// Emits
const emit = defineEmits<{
  languageChanged: [locale: MessageLanguages]
}>()
</script>

<style scoped>
.language-switcher .dropdown-toggle {
  min-width: 120px;
  border: 1px solid var(--bs-border-color);
}

.language-switcher .dropdown-toggle:hover {
  background-color: var(--bs-gray-100);
}

.language-switcher .dropdown-menu {
  min-width: 200px;
  box-shadow: var(--shadow-lg);
}

.language-switcher .dropdown-item {
  padding: 0.75rem 1rem;
  border: none;
  background: none;
  width: 100%;
  text-align: start;
}

.language-switcher .dropdown-item:hover {
  background-color: var(--bs-gray-100);
}

.language-switcher .dropdown-item.active {
  background-color: var(--bs-primary);
  color: white;
}

.language-switcher .dropdown-item.active .text-muted {
  color: rgba(255, 255, 255, 0.8) !important;
}

.language-switcher .dropdown-item.active .text-primary {
  color: white !important;
}

/* RTL Support */
[dir="rtl"] .language-switcher .dropdown-menu {
  left: 0;
  right: auto;
}

[dir="rtl"] .language-switcher .dropdown-menu-end {
  left: 0 !important;
  right: auto !important;
}

/* Dark theme support */
[data-theme="dark"] .language-switcher .dropdown-toggle {
  border-color: var(--bs-border-color);
  background-color: var(--card-bg);
  color: var(--bs-body-color);
}

[data-theme="dark"] .language-switcher .dropdown-toggle:hover {
  background-color: var(--bs-gray-700);
}

[data-theme="dark"] .language-switcher .dropdown-menu {
  background-color: var(--card-bg);
  border-color: var(--bs-border-color);
}

[data-theme="dark"] .language-switcher .dropdown-item:hover {
  background-color: var(--bs-gray-700);
}
</style>
