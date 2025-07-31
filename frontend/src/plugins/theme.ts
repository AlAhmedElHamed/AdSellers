import type { App } from 'vue'

// Theme types
export type ThemeMode = 'light' | 'dark' | 'auto'

export interface ThemeConfig {
  mode: ThemeMode
  primaryColor: string
  fontFamily: string
}

// Default theme configuration
const DEFAULT_THEME: ThemeConfig = {
  mode: 'light',
  primaryColor: '#0d6efd',
  fontFamily: 'Cairo, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
}

// CSS custom properties for themes
const THEME_VARIABLES = {
  light: {
    '--bs-body-bg': '#ffffff',
    '--bs-body-color': '#212529',
    '--bs-primary': '#0d6efd',
    '--bs-secondary': '#6c757d',
    '--bs-success': '#198754',
    '--bs-info': '#0dcaf0',
    '--bs-warning': '#ffc107',
    '--bs-danger': '#dc3545',
    '--bs-light': '#f8f9fa',
    '--bs-dark': '#212529',
    '--bs-border-color': '#dee2e6',
    '--bs-gray-100': '#f8f9fa',
    '--bs-gray-200': '#e9ecef',
    '--bs-gray-300': '#dee2e6',
    '--bs-gray-400': '#ced4da',
    '--bs-gray-500': '#adb5bd',
    '--bs-gray-600': '#6c757d',
    '--bs-gray-700': '#495057',
    '--bs-gray-800': '#343a40',
    '--bs-gray-900': '#212529',
    '--sidebar-bg': '#ffffff',
    '--sidebar-border': '#dee2e6',
    '--navbar-bg': '#ffffff',
    '--card-bg': '#ffffff',
    '--card-border': 'rgba(0,0,0,.125)',
    '--input-bg': '#ffffff',
    '--input-border': '#ced4da',
    '--shadow': '0 0.125rem 0.25rem rgba(0, 0, 0, 0.075)',
    '--shadow-sm': '0 0.125rem 0.25rem rgba(0, 0, 0, 0.075)',
    '--shadow-lg': '0 1rem 3rem rgba(0, 0, 0, 0.175)'
  },
  dark: {
    '--bs-body-bg': '#121212',
    '--bs-body-color': '#ffffff',
    '--bs-primary': '#4dabf7',
    '--bs-secondary': '#868e96',
    '--bs-success': '#51cf66',
    '--bs-info': '#22b8cf',
    '--bs-warning': '#ffd43b',
    '--bs-danger': '#ff6b6b',
    '--bs-light': '#343a40',
    '--bs-dark': '#ffffff',
    '--bs-border-color': '#495057',
    '--bs-gray-100': '#343a40',
    '--bs-gray-200': '#495057',
    '--bs-gray-300': '#6c757d',
    '--bs-gray-400': '#868e96',
    '--bs-gray-500': '#adb5bd',
    '--bs-gray-600': '#ced4da',
    '--bs-gray-700': '#dee2e6',
    '--bs-gray-800': '#e9ecef',
    '--bs-gray-900': '#f8f9fa',
    '--sidebar-bg': '#1e1e1e',
    '--sidebar-border': '#495057',
    '--navbar-bg': '#1e1e1e',
    '--card-bg': '#1e1e1e',
    '--card-border': 'rgba(255,255,255,.125)',
    '--input-bg': '#2d3748',
    '--input-border': '#4a5568',
    '--shadow': '0 0.125rem 0.25rem rgba(0, 0, 0, 0.3)',
    '--shadow-sm': '0 0.125rem 0.25rem rgba(0, 0, 0, 0.3)',
    '--shadow-lg': '0 1rem 3rem rgba(0, 0, 0, 0.5)'
  }
}

class ThemeManager {
  private currentTheme: ThemeConfig = { ...DEFAULT_THEME }
  private mediaQuery: MediaQueryList | null = null
  private listeners: Set<(theme: ThemeConfig) => void> = new Set()

  constructor() {
    this.initializeTheme()
    this.setupMediaQuery()
  }

  // Initialize theme from localStorage or system preference
  private initializeTheme() {
    const stored = localStorage.getItem('theme-config')
    if (stored) {
      try {
        this.currentTheme = { ...DEFAULT_THEME, ...JSON.parse(stored) }
      } catch (error) {
        console.warn('Failed to parse stored theme config:', error)
      }
    }
    this.applyTheme()
  }

  // Setup system theme detection
  private setupMediaQuery() {
    if (window.matchMedia) {
      this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      this.mediaQuery.addEventListener('change', () => {
        if (this.currentTheme.mode === 'auto') {
          this.applyTheme()
        }
      })
    }
  }

  // Get effective theme mode (resolves 'auto' to 'light' or 'dark')
  private getEffectiveMode(): 'light' | 'dark' {
    if (this.currentTheme.mode === 'auto') {
      return this.mediaQuery?.matches ? 'dark' : 'light'
    }
    return this.currentTheme.mode
  }

  // Apply theme to document
  private applyTheme() {
    const mode = this.getEffectiveMode()
    const variables = THEME_VARIABLES[mode]
    
    // Apply CSS custom properties
    Object.entries(variables).forEach(([property, value]) => {
      document.documentElement.style.setProperty(property, value)
    })

    // Apply font family
    document.documentElement.style.setProperty('--bs-font-sans-serif', this.currentTheme.fontFamily)
    
    // Update data attributes for CSS targeting
    document.documentElement.setAttribute('data-bs-theme', mode)
    document.documentElement.setAttribute('data-theme', mode)
    
    // Update body class for compatibility
    document.body.classList.remove('theme-light', 'theme-dark')
    document.body.classList.add(`theme-${mode}`)

    // Notify listeners
    this.notifyListeners()
  }

  // Notify theme change listeners
  private notifyListeners() {
    this.listeners.forEach(listener => {
      try {
        listener(this.currentTheme)
      } catch (error) {
        console.error('Theme listener error:', error)
      }
    })
  }

  // Public API
  setTheme(config: Partial<ThemeConfig>) {
    this.currentTheme = { ...this.currentTheme, ...config }
    this.saveTheme()
    this.applyTheme()
  }

  setMode(mode: ThemeMode) {
    this.setTheme({ mode })
  }

  setPrimaryColor(color: string) {
    this.setTheme({ primaryColor: color })
    document.documentElement.style.setProperty('--bs-primary', color)
  }

  setFontFamily(fontFamily: string) {
    this.setTheme({ fontFamily })
  }

  getTheme(): ThemeConfig {
    return { ...this.currentTheme }
  }

  getEffectiveTheme(): ThemeConfig & { effectiveMode: 'light' | 'dark' } {
    return {
      ...this.currentTheme,
      effectiveMode: this.getEffectiveMode()
    }
  }

  // Save theme to localStorage
  private saveTheme() {
    try {
      localStorage.setItem('theme-config', JSON.stringify(this.currentTheme))
    } catch (error) {
      console.warn('Failed to save theme config:', error)
    }
  }

  // Theme change listeners
  addListener(listener: (theme: ThemeConfig) => void) {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  removeListener(listener: (theme: ThemeConfig) => void) {
    this.listeners.delete(listener)
  }

  // Reset to default theme
  resetTheme() {
    this.currentTheme = { ...DEFAULT_THEME }
    this.saveTheme()
    this.applyTheme()
  }

  // Toggle between light and dark (ignores auto)
  toggleMode() {
    const currentMode = this.getEffectiveMode()
    this.setMode(currentMode === 'light' ? 'dark' : 'light')
  }
}

// Create singleton instance
export const themeManager = new ThemeManager()

// Vue plugin
export default {
  install(app: App) {
    app.config.globalProperties.$theme = themeManager
    app.provide('theme', themeManager)
  }
}

// Composable for using theme in components
export function useTheme() {
  return themeManager
}

// Theme utilities
export const THEME_OPTIONS = [
  { value: 'light', label: 'Light', icon: 'fas fa-sun' },
  { value: 'dark', label: 'Dark', icon: 'fas fa-moon' },
  { value: 'auto', label: 'Auto', icon: 'fas fa-adjust' }
] as const

export const FONT_OPTIONS = [
  { value: 'Cairo, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', label: 'Cairo (Arabic + English)' },
  { value: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', label: 'System Default' },
  { value: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif', label: 'Inter' },
  { value: '"Poppins", -apple-system, BlinkMacSystemFont, sans-serif', label: 'Poppins' }
] as const

export const PRIMARY_COLORS = [
  { value: '#0d6efd', label: 'Blue', color: '#0d6efd' },
  { value: '#198754', label: 'Green', color: '#198754' },
  { value: '#dc3545', label: 'Red', color: '#dc3545' },
  { value: '#fd7e14', label: 'Orange', color: '#fd7e14' },
  { value: '#6f42c1', label: 'Purple', color: '#6f42c1' },
  { value: '#d63384', label: 'Pink', color: '#d63384' },
  { value: '#20c997', label: 'Teal', color: '#20c997' },
  { value: '#6c757d', label: 'Gray', color: '#6c757d' }
] as const


