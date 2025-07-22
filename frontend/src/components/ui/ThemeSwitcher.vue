<template>
  <div class="theme-switcher">
    <div class="dropdown">
      <!-- TODO: Replace with CoreUIFormButton when types are available -->
      <button
        class="btn btn-outline-secondary dropdown-toggle d-flex align-items-center"
        type="button"
        data-bs-toggle="dropdown"
        aria-expanded="false"
        :title="$t('common.theme')"
      >
        <i :class="currentThemeOption.icon" class="me-2"></i>
        <span class="d-none d-md-inline">{{ $t(`common.${currentThemeOption.value}`) }}</span>
        <span class="d-md-none">
          <i :class="currentThemeOption.icon"></i>
        </span>
      </button>
      <ul class="dropdown-menu dropdown-menu-end">
        <li v-for="option in THEME_OPTIONS" :key="option.value">
          <button
            class="dropdown-item d-flex align-items-center"
            :class="{ active: currentTheme.mode === option.value }"
            @click="changeTheme(option.value)"
          >
            <i :class="option.icon" class="me-3"></i>
            <div>
              <div class="fw-medium">{{ $t(`common.${option.value}`) }}</div>
              <small class="text-muted">
                {{ getThemeDescription(option.value) }}
              </small>
            </div>
            <i
              v-if="currentTheme.mode === option.value"
              class="ti ti-check ms-auto text-primary"
            ></i>
          </button>
        </li>
        <li><hr class="dropdown-divider"></li>
        <li>
          <div class="px-3 py-2">
            <label class="form-label small text-muted mb-2">{{ $t('settings.appearance') }}</label>
            <div class="d-flex gap-2 mb-3">
              <button
                v-for="color in PRIMARY_COLORS.slice(0, 4)"
                :key="color.value"
                class="btn btn-sm color-option"
                :class="{ active: currentTheme.primaryColor === color.value }"
                :style="{ backgroundColor: color.color }"
                @click="changePrimaryColor(color.value)"
                :title="color.label"
              >
                <i v-if="currentTheme.primaryColor === color.value" class="ti ti-check"></i>
              </button>
            </div>
            <select
              :value="currentTheme.fontFamily"
              @change="changeFontFamily(($event.target as HTMLSelectElement).value)"
              class="form-select form-select-sm"
            >
              <option v-for="font in FONT_OPTIONS" :key="font.value" :value="font.value">
                {{ font.label }}
              </option>
            </select>
          </div>
        </li>
        <li><hr class="dropdown-divider"></li>
        <li>
          <button class="dropdown-item text-muted d-flex align-items-center" @click="resetTheme">
            <i class="ti ti-refresh me-2"></i>
            {{ $t('common.reset') }}
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'

// Mock theme types and functions for integration phase
type ThemeMode = 'light' | 'dark' | 'auto'

interface ThemeConfig {
  mode: ThemeMode
  primaryColor: string
  fontFamily: string
}

interface ThemeOption {
  value: ThemeMode
  label: string
  icon: string
}

interface ColorOption {
  value: string
  label: string
  color: string
}

interface FontOption {
  value: string
  label: string
}

const THEME_OPTIONS: ThemeOption[] = [
  { value: 'light', label: 'Light', icon: 'ti ti-sun' },
  { value: 'dark', label: 'Dark', icon: 'ti ti-moon' },
  { value: 'auto', label: 'Auto', icon: 'ti ti-device-desktop' }
]

const PRIMARY_COLORS: ColorOption[] = [
  { value: 'blue', label: 'Blue', color: '#0d6efd' },
  { value: 'green', label: 'Green', color: '#198754' },
  { value: 'red', label: 'Red', color: '#dc3545' },
  { value: 'purple', label: 'Purple', color: '#6f42c1' }
]

const FONT_OPTIONS: FontOption[] = [
  { value: 'system', label: 'System Default' },
  { value: 'inter', label: 'Inter' },
  { value: 'roboto', label: 'Roboto' }
]

// Mock theme service
const mockTheme: ThemeConfig = {
  mode: 'light',
  primaryColor: 'blue',
  fontFamily: 'system'
}

const theme = {
  getTheme: () => mockTheme,
  getEffectiveTheme: () => mockTheme,
  setMode: (mode: ThemeMode) => {
    mockTheme.mode = mode
    console.log('Setting theme mode to:', mode)
  },
  setPrimaryColor: (color: string) => {
    mockTheme.primaryColor = color
    console.log('Setting primary color to:', color)
  },
  setFontFamily: (fontFamily: string) => {
    mockTheme.fontFamily = fontFamily
    console.log('Setting font family to:', fontFamily)
  },
  resetTheme: () => {
    mockTheme.mode = 'light'
    mockTheme.primaryColor = 'blue'
    mockTheme.fontFamily = 'system'
    console.log('Theme reset to defaults')
  },
  addListener: (callback: (theme: ThemeConfig) => void) => {
    console.log('Theme listener added')
    return () => console.log('Theme listener removed')
  }
}

// Mock notification store
const notificationStore = {
  success: (message: string) => console.log('Success:', message),
  error: (message: string) => console.log('Error:', message)
}

// Mock translation function
const t = (key: string) => {
  const translations: Record<string, string> = {
    'common.theme': 'Theme',
    'common.light': 'Light',
    'common.dark': 'Dark',
    'common.auto': 'Auto',
    'common.reset': 'Reset',
    'settings.appearance': 'Appearance',
    'messages.success.updated': 'Updated successfully',
    'messages.error.generic': 'An error occurred'
  }
  return translations[key] || key
}

// Composables
const { locale } = useI18n()

// Reactive data
const currentTheme = computed(() => theme.getTheme())
const effectiveTheme = computed(() => theme.getEffectiveTheme())

const currentThemeOption = computed(() => {
  return THEME_OPTIONS.find(option => option.value === currentTheme.value.mode) || THEME_OPTIONS[0]
})

// Methods
const changeTheme = (mode: ThemeMode) => {
  if (mode === currentTheme.value.mode) return
  
  try {
    theme.setMode(mode)
    notificationStore.success(t('messages.success.updated'))
    emit('themeChanged', theme.getTheme())
  } catch (error) {
    console.error('Failed to change theme:', error)
    notificationStore.error(t('messages.error.generic'))
  }
}

const changePrimaryColor = (color: string) => {
  if (color === currentTheme.value.primaryColor) return
  
  try {
    theme.setPrimaryColor(color)
    notificationStore.success(t('messages.success.updated'))
    emit('themeChanged', theme.getTheme())
  } catch (error) {
    console.error('Failed to change primary color:', error)
    notificationStore.error(t('messages.error.generic'))
  }
}

const changeFontFamily = (fontFamily: string) => {
  if (fontFamily === currentTheme.value.fontFamily) return
  
  try {
    theme.setFontFamily(fontFamily)
    notificationStore.success(t('messages.success.updated'))
    emit('themeChanged', theme.getTheme())
  } catch (error) {
    console.error('Failed to change font family:', error)
    notificationStore.error(t('messages.error.generic'))
  }
}

const resetTheme = () => {
  try {
    theme.resetTheme()
    notificationStore.success(t('messages.success.updated'))
    emit('themeChanged', theme.getTheme())
  } catch (error) {
    console.error('Failed to reset theme:', error)
    notificationStore.error(t('messages.error.generic'))
  }
}

const getThemeDescription = (mode: ThemeMode): string => {
  switch (mode) {
    case 'light':
      return 'Light appearance'
    case 'dark':
      return 'Dark appearance'
    case 'auto':
      return 'Matches system'
    default:
      return ''
  }
}

// Theme change listener
let unsubscribe: (() => void) | null = null

onMounted(() => {
  unsubscribe = theme.addListener((newTheme: ThemeConfig) => {
    emit('themeChanged', newTheme)
  })
})

onUnmounted(() => {
  if (unsubscribe) {
    unsubscribe()
  }
})

// Emits
const emit = defineEmits<{
  themeChanged: [theme: ThemeConfig]
}>()
</script>

<style scoped>
.theme-switcher .dropdown-toggle {
  min-width: 120px;
  border: 1px solid var(--bs-border-color);
}

.theme-switcher .dropdown-toggle:hover {
  background-color: var(--bs-gray-100);
}

.theme-switcher .dropdown-menu {
  min-width: 280px;
  box-shadow: var(--shadow-lg);
}

.theme-switcher .dropdown-item {
  padding: 0.75rem 1rem;
  border: none;
  background: none;
  width: 100%;
  text-align: start;
}

.theme-switcher .dropdown-item:hover {
  background-color: var(--bs-gray-100);
}

.theme-switcher .dropdown-item.active {
  background-color: var(--bs-primary);
  color: white;
}

.theme-switcher .dropdown-item.active .text-muted {
  color: rgba(255, 255, 255, 0.8) !important;
}

.theme-switcher .dropdown-item.active .text-primary {
  color: white !important;
}

.color-option {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 0.75rem;
}

.color-option:hover {
  transform: scale(1.1);
  border-color: var(--bs-border-color);
}

.color-option.active {
  border-color: var(--bs-body-color);
  box-shadow: 0 0 0 2px var(--bs-body-bg), 0 0 0 4px var(--bs-border-color);
}

/* RTL Support */
[dir="rtl"] .theme-switcher .dropdown-menu {
  left: 0;
  right: auto;
}

[dir="rtl"] .theme-switcher .dropdown-menu-end {
  left: 0 !important;
  right: auto !important;
}

/* Dark theme support */
[data-theme="dark"] .theme-switcher .dropdown-toggle {
  border-color: var(--bs-border-color);
  background-color: var(--card-bg);
  color: var(--bs-body-color);
}

[data-theme="dark"] .theme-switcher .dropdown-toggle:hover {
  background-color: var(--bs-gray-700);
}

[data-theme="dark"] .theme-switcher .dropdown-menu {
  background-color: var(--card-bg);
  border-color: var(--bs-border-color);
}

[data-theme="dark"] .theme-switcher .dropdown-item:hover {
  background-color: var(--bs-gray-700);
}

[data-theme="dark"] .color-option.active {
  border-color: var(--bs-body-color);
  box-shadow: 0 0 0 2px var(--card-bg), 0 0 0 4px var(--bs-border-color);
}
</style>
