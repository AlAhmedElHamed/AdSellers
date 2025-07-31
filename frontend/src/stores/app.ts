import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface AppConfig {
  theme: 'light' | 'dark' | 'system'
  sidebarCollapsed: boolean
  sidebarHover: boolean
  contentWidth: 'fluid' | 'boxed'
  navbarType: 'fixed' | 'static' | 'sticky'
  footerType: 'fixed' | 'static' | 'sticky'
  showDropdownOnHover: boolean
  layoutType: 'vertical' | 'horizontal'
}

export interface BreadcrumbItem {
  text: string
  href?: string
  active?: boolean
}

export const useAppStore = defineStore('app', () => {
  // State
  const isLoading = ref(false)
  const loadingMessage = ref('')
  const config = ref<AppConfig>({
    theme: 'light',
    sidebarCollapsed: false,
    sidebarHover: false,
    contentWidth: 'fluid',
    navbarType: 'fixed',
    footerType: 'static',
    showDropdownOnHover: true,
    layoutType: 'vertical'
  })
  const breadcrumbs = ref<BreadcrumbItem[]>([])
  const pageTitle = ref('')
  const pageSubtitle = ref('')
  const errors = ref<Record<string, string[]>>({})
  const notifications = ref<any[]>([])

  // Computed
  const isDarkTheme = computed(() => {
    if (config.value.theme === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    return config.value.theme === 'dark'
  })

  const isSidebarCollapsed = computed(() => config.value.sidebarCollapsed)
  const isMobile = computed(() => window.innerWidth < 768)

  // Actions
  const setLoading = (loading: boolean, message = '') => {
    isLoading.value = loading
    loadingMessage.value = message
  }

  const setTheme = (theme: 'light' | 'dark' | 'system') => {
    config.value.theme = theme
    localStorage.setItem('theme', theme)
    applyTheme()
  }

  const toggleTheme = () => {
    const newTheme = config.value.theme === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
  }

  const applyTheme = () => {
    const theme = isDarkTheme.value ? 'dark' : 'light'
    document.documentElement.setAttribute('data-theme', theme)
    document.body.className = `theme-${theme}`
  }

  const toggleSidebar = () => {
    config.value.sidebarCollapsed = !config.value.sidebarCollapsed
    localStorage.setItem('sidebarCollapsed', config.value.sidebarCollapsed.toString())
  }

  const setSidebarCollapsed = (collapsed: boolean) => {
    config.value.sidebarCollapsed = collapsed
    localStorage.setItem('sidebarCollapsed', collapsed.toString())
  }

  const setSidebarHover = (hover: boolean) => {
    config.value.sidebarHover = hover
  }

  const setContentWidth = (width: 'fluid' | 'boxed') => {
    config.value.contentWidth = width
    localStorage.setItem('contentWidth', width)
  }

  const setNavbarType = (type: 'fixed' | 'static' | 'sticky') => {
    config.value.navbarType = type
    localStorage.setItem('navbarType', type)
  }

  const setFooterType = (type: 'fixed' | 'static' | 'sticky') => {
    config.value.footerType = type
    localStorage.setItem('footerType', type)
  }

  const setLayoutType = (type: 'vertical' | 'horizontal') => {
    config.value.layoutType = type
    localStorage.setItem('layoutType', type)
  }

  const setBreadcrumbs = (items: BreadcrumbItem[]) => {
    breadcrumbs.value = items
  }

  const addBreadcrumb = (item: BreadcrumbItem) => {
    breadcrumbs.value.push(item)
  }

  const setPageTitle = (title: string, subtitle = '') => {
    pageTitle.value = title
    pageSubtitle.value = subtitle
    document.title = title ? `${title} - AdSellers` : 'AdSellers - AI-Powered Lead Generation'
  }

  const setErrors = (newErrors: Record<string, string[]>) => {
    errors.value = newErrors
  }

  const clearErrors = () => {
    errors.value = {}
  }

  const addError = (field: string, message: string) => {
    if (!errors.value[field]) {
      errors.value[field] = []
    }
    errors.value[field].push(message)
  }

  const removeError = (field: string) => {
    delete errors.value[field]
  }

  const hasError = (field: string): boolean => {
    return !!errors.value[field] && errors.value[field].length > 0
  }

  const getError = (field: string): string | null => {
    return errors.value[field] && errors.value[field].length > 0 
      ? errors.value[field][0] 
      : null
  }

  const addNotification = (notification: any) => {
    notifications.value.push({
      id: Date.now(),
      timestamp: new Date(),
      read: false,
      ...notification
    })
  }

  const markNotificationAsRead = (id: number) => {
    const notification = notifications.value.find(n => n.id === id)
    if (notification) {
      notification.read = true
    }
  }

  const markAllNotificationsAsRead = () => {
    notifications.value.forEach(n => n.read = true)
  }

  const removeNotification = (id: number) => {
    const index = notifications.value.findIndex(n => n.id === id)
    if (index > -1) {
      notifications.value.splice(index, 1)
    }
  }

  const clearNotifications = () => {
    notifications.value = []
  }

  const initializeConfig = () => {
    // Load saved config from localStorage
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | 'system'
    if (savedTheme) {
      config.value.theme = savedTheme
    }

    const savedSidebarCollapsed = localStorage.getItem('sidebarCollapsed')
    if (savedSidebarCollapsed) {
      config.value.sidebarCollapsed = savedSidebarCollapsed === 'true'
    }

    const savedContentWidth = localStorage.getItem('contentWidth') as 'fluid' | 'boxed'
    if (savedContentWidth) {
      config.value.contentWidth = savedContentWidth
    }

    const savedNavbarType = localStorage.getItem('navbarType') as 'fixed' | 'static' | 'sticky'
    if (savedNavbarType) {
      config.value.navbarType = savedNavbarType
    }

    const savedFooterType = localStorage.getItem('footerType') as 'fixed' | 'static' | 'sticky'
    if (savedFooterType) {
      config.value.footerType = savedFooterType
    }

    const savedLayoutType = localStorage.getItem('layoutType') as 'vertical' | 'horizontal'
    if (savedLayoutType) {
      config.value.layoutType = savedLayoutType
    }

    // Apply theme
    applyTheme()

    // Listen for system theme changes
    if (config.value.theme === 'system') {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme)
    }
  }

  const resetConfig = () => {
    config.value = {
      theme: 'light',
      sidebarCollapsed: false,
      sidebarHover: false,
      contentWidth: 'fluid',
      navbarType: 'fixed',
      footerType: 'static',
      showDropdownOnHover: true,
      layoutType: 'vertical'
    }
    
    // Clear localStorage
    localStorage.removeItem('theme')
    localStorage.removeItem('sidebarCollapsed')
    localStorage.removeItem('contentWidth')
    localStorage.removeItem('navbarType')
    localStorage.removeItem('footerType')
    localStorage.removeItem('layoutType')
    
    applyTheme()
  }

  return {
    // State
    isLoading: readonly(isLoading),
    loadingMessage: readonly(loadingMessage),
    config: readonly(config),
    breadcrumbs: readonly(breadcrumbs),
    pageTitle: readonly(pageTitle),
    pageSubtitle: readonly(pageSubtitle),
    errors: readonly(errors),
    notifications: readonly(notifications),

    // Computed
    isDarkTheme,
    isSidebarCollapsed,
    isMobile,

    // Actions
    setLoading,
    setTheme,
    toggleTheme,
    applyTheme,
    toggleSidebar,
    setSidebarCollapsed,
    setSidebarHover,
    setContentWidth,
    setNavbarType,
    setFooterType,
    setLayoutType,
    setBreadcrumbs,
    addBreadcrumb,
    setPageTitle,
    setErrors,
    clearErrors,
    addError,
    removeError,
    hasError,
    getError,
    addNotification,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    removeNotification,
    clearNotifications,
    initializeConfig,
    resetConfig
  }
})


