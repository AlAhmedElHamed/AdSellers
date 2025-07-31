<template>
  <div v-if="canAccess" class="widget-wrapper" :class="wrapperClasses">
    <!-- Widget Header -->
    <div v-if="showHeader" class="widget-header">
      <div class="widget-title-section">
        <h3 class="widget-title">{{ config.name }}</h3>
        <div v-if="showAccessLevel" class="access-level-badge" :class="accessLevelClass">
          {{ accessLevelText }}
        </div>
      </div>
      
      <!-- Widget Actions -->
      <div class="widget-actions">
        <!-- Refresh Button -->
        <button
          v-if="canRefresh"
          @click="handleRefresh"
          class="widget-action-btn"
          :disabled="isRefreshing"
          title="Refresh widget data"
        >
          <i class="fas fa-sync-alt" :class="{ 'fa-spin': isRefreshing }"></i>
        </button>
        
        <!-- Export Button -->
        <button
          v-if="canExport"
          @click="handleExport"
          class="widget-action-btn"
          :disabled="isExporting"
          title="Export widget data"
        >
          <i class="fas fa-download" :class="{ 'fa-spin': isExporting }"></i>
        </button>
        
        <!-- Settings Button -->
        <button
          v-if="canCustomize"
          @click="handleSettings"
          class="widget-action-btn"
          title="Widget settings"
        >
          <i class="fas fa-cog"></i>
        </button>
        
        <!-- More Actions Menu -->
        <div v-if="hasMoreActions" class="widget-more-actions">
          <button
            @click="toggleMoreMenu"
            class="widget-action-btn"
            title="More actions"
          >
            <i class="fas fa-ellipsis-v"></i>
          </button>
          
          <!-- More Actions Dropdown -->
          <div v-if="showMoreMenu" class="more-actions-menu">
            <button
              v-if="canEdit"
              @click="handleEdit"
              class="more-action-item"
            >
              <i class="fas fa-edit"></i>
              Edit Widget
            </button>
            <button
              v-if="canDelete"
              @click="handleDelete"
              class="more-action-item danger"
            >
              <i class="fas fa-trash"></i>
              Remove Widget
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Widget Content -->
    <div class="widget-content" :class="contentClasses">
      <!-- Loading State -->
      <div v-if="isLoading" class="widget-loading">
        <div class="loading-spinner"></div>
        <span class="loading-text">Loading...</span>
      </div>
      
      <!-- Error State -->
      <div v-else-if="error" class="widget-error">
        <i class="fas fa-exclamation-triangle error-icon"></i>
        <h4 class="error-title">Widget Error</h4>
        <p class="error-message">{{ error }}</p>
        <button @click="handleRefresh" class="retry-btn">
          <i class="fas fa-redo"></i>
          Retry
        </button>
      </div>
      
      <!-- Access Denied State -->
      <div v-else-if="accessLevel === 'hidden'" class="widget-access-denied">
        <i class="fas fa-lock access-denied-icon"></i>
        <h4 class="access-denied-title">Access Restricted</h4>
        <p class="access-denied-message">You don't have permission to view this widget.</p>
      </div>
      
      <!-- Read-Only Overlay -->
      <div v-else-if="accessLevel === 'view_only'" class="widget-readonly-overlay">
        <div class="readonly-badge">
          <i class="fas fa-eye"></i>
          View Only
        </div>
      </div>
      
      <!-- Widget Component -->
      <component
        v-else
        :is="widgetComponent"
        v-bind="widgetProps"
        :access-level="accessLevel"
        :can-interact="canInteract"
        :can-edit="canEdit"
        @refresh="handleRefresh"
        @export="handleExport"
        @error="handleError"
        @loading="handleLoading"
      />
    </div>
    
    <!-- Widget Footer -->
    <div v-if="showFooter" class="widget-footer">
      <div class="widget-meta">
        <span v-if="lastUpdated" class="last-updated">
          Last updated: {{ formatDate(lastUpdated) }}
        </span>
        <span v-if="autoRefresh" class="auto-refresh">
          Auto-refresh: {{ refreshIntervalText }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import { useAccessControl, WidgetAccess, type WidgetConfig } from '@/composables/useAccessControl'

interface Props {
  config: WidgetConfig
  showHeader?: boolean
  showFooter?: boolean
  showAccessLevel?: boolean
  autoRefresh?: boolean
  data?: any
}

const props = withDefaults(defineProps<Props>(), {
  showHeader: true,
  showFooter: false,
  showAccessLevel: false,
  autoRefresh: true
})

const emit = defineEmits<{
  refresh: []
  export: [format: string]
  edit: []
  delete: []
  settings: []
  error: [error: string]
}>()

const accessControl = useAccessControl()

// Component state
const isLoading = ref(false)
const isRefreshing = ref(false)
const isExporting = ref(false)
const error = ref<string | null>(null)
const lastUpdated = ref<Date | null>(null)
const showMoreMenu = ref(false)
const refreshTimer = ref<NodeJS.Timeout | null>(null)

// Access control computed properties
const canAccess = computed(() => accessControl.canAccessWidget(props.config))
const accessLevel = computed(() => accessControl.getWidgetAccess(props.config))
const canInteract = computed(() => accessControl.canPerformWidgetAction(props.config, 'interact'))
const canEdit = computed(() => accessControl.canPerformWidgetAction(props.config, 'edit'))
const canDelete = computed(() => accessControl.canPerformWidgetAction(props.config, 'delete'))
const canRefresh = computed(() => accessControl.canPerformWidgetAction(props.config, 'refresh'))
const canExport = computed(() => accessControl.canPerformWidgetAction(props.config, 'export'))
const canCustomize = computed(() => props.config.settings?.allowCustomization && canEdit.value)

// UI computed properties
const wrapperClasses = computed(() => ({
  'widget-interactive': canInteract.value,
  'widget-readonly': accessLevel.value === WidgetAccess.VIEW_ONLY,
  'widget-loading': isLoading.value,
  'widget-error': !!error.value
}))

const contentClasses = computed(() => ({
  'no-header': !props.showHeader,
  'no-footer': !props.showFooter,
  'interactive': canInteract.value
}))

const accessLevelClass = computed(() => ({
  'access-full': accessLevel.value === WidgetAccess.FULL_CONTROL,
  'access-interactive': accessLevel.value === WidgetAccess.INTERACTIVE,
  'access-readonly': accessLevel.value === WidgetAccess.VIEW_ONLY,
  'access-hidden': accessLevel.value === WidgetAccess.HIDDEN
}))

const accessLevelText = computed(() => {
  switch (accessLevel.value) {
    case WidgetAccess.FULL_CONTROL: return 'Full Access'
    case WidgetAccess.INTERACTIVE: return 'Interactive'
    case WidgetAccess.VIEW_ONLY: return 'View Only'
    case WidgetAccess.HIDDEN: return 'Hidden'
    default: return 'Unknown'
  }
})

const hasMoreActions = computed(() => canEdit.value || canDelete.value)

const refreshIntervalText = computed(() => {
  const interval = props.config.settings?.refreshInterval
  if (!interval) return 'Disabled'
  
  const minutes = Math.floor(interval / 60000)
  const seconds = Math.floor((interval % 60000) / 1000)
  
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`
  }
  return `${seconds}s`
})

// Dynamic component loading
const widgetComponent = computed(() => {
  // This would typically use dynamic imports or a component registry
  return props.config.component
})

const widgetProps = computed(() => ({
  ...props.data,
  config: props.config,
  accessLevel: accessLevel.value
}))

// Event handlers
const handleRefresh = async () => {
  if (!canRefresh.value || isRefreshing.value) return
  
  try {
    isRefreshing.value = true
    error.value = null
    emit('refresh')
    lastUpdated.value = new Date()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Refresh failed'
    emit('error', error.value)
  } finally {
    isRefreshing.value = false
  }
}

const handleExport = async () => {
  if (!canExport.value || isExporting.value) return
  
  try {
    isExporting.value = true
    emit('export', 'csv') // Default format
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Export failed'
    emit('error', error.value)
  } finally {
    isExporting.value = false
  }
}

const handleEdit = () => {
  if (!canEdit.value) return
  emit('edit')
}

const handleDelete = () => {
  if (!canDelete.value) return
  emit('delete')
}

const handleSettings = () => {
  emit('settings')
}

const handleError = (errorMessage: string) => {
  error.value = errorMessage
  emit('error', errorMessage)
}

const handleLoading = (loading: boolean) => {
  isLoading.value = loading
}

const toggleMoreMenu = () => {
  showMoreMenu.value = !showMoreMenu.value
}

const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).format(date)
}

// Auto-refresh functionality
const setupAutoRefresh = () => {
  if (!props.autoRefresh || !props.config.settings?.refreshInterval) return
  
  refreshTimer.value = setInterval(() => {
    if (canRefresh.value && !isRefreshing.value) {
      handleRefresh()
    }
  }, props.config.settings.refreshInterval)
}

const clearAutoRefresh = () => {
  if (refreshTimer.value) {
    clearInterval(refreshTimer.value)
    refreshTimer.value = null
  }
}

// Lifecycle
onMounted(() => {
  setupAutoRefresh()
})

onUnmounted(() => {
  clearAutoRefresh()
})

// Watch for config changes
watch(() => props.config.settings?.refreshInterval, () => {
  clearAutoRefresh()
  setupAutoRefresh()
})

// Close more menu when clicking outside
const handleClickOutside = (event: Event) => {
  if (showMoreMenu.value && !event.target?.closest?.('.widget-more-actions')) {
    showMoreMenu.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.widget-wrapper {
  @apply bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700;
  @apply transition-all duration-200;
}

.widget-wrapper:hover {
  @apply shadow-md;
}

.widget-wrapper.widget-interactive {
  @apply cursor-pointer;
}

.widget-wrapper.widget-readonly {
  @apply opacity-75;
}

.widget-wrapper.widget-loading {
  @apply opacity-50;
}

.widget-wrapper.widget-error {
  @apply border-red-200 dark:border-red-800;
}

/* Header */
.widget-header {
  @apply flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700;
}

.widget-title-section {
  @apply flex items-center space-x-3;
}

.widget-title {
  @apply text-lg font-semibold text-gray-900 dark:text-white;
}

.access-level-badge {
  @apply px-2 py-1 text-xs font-medium rounded-full;
}

.access-level-badge.access-full {
  @apply bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300;
}

.access-level-badge.access-interactive {
  @apply bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300;
}

.access-level-badge.access-readonly {
  @apply bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300;
}

.access-level-badge.access-hidden {
  @apply bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300;
}

/* Actions */
.widget-actions {
  @apply flex items-center space-x-2;
}

.widget-action-btn {
  @apply p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100;
  @apply dark:text-gray-400 dark:hover:text-gray-300 dark:hover:bg-gray-700;
  @apply transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed;
}

.widget-more-actions {
  @apply relative;
}

.more-actions-menu {
  @apply absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg;
  @apply border border-gray-200 dark:border-gray-700 py-1 z-10 min-w-40;
}

.more-action-item {
  @apply flex items-center space-x-2 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300;
  @apply hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200;
}

.more-action-item.danger {
  @apply text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20;
}

/* Content */
.widget-content {
  @apply relative;
}

.widget-content.no-header {
  @apply rounded-t-lg;
}

.widget-content.no-footer {
  @apply rounded-b-lg;
}

/* Loading State */
.widget-loading {
  @apply flex flex-col items-center justify-center p-8 space-y-3;
}

.loading-spinner {
  @apply w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin;
}

.loading-text {
  @apply text-sm text-gray-500 dark:text-gray-400;
}

/* Error State */
.widget-error {
  @apply flex flex-col items-center justify-center p-8 space-y-3 text-center;
}

.error-icon {
  @apply w-8 h-8 text-red-500;
}

.error-title {
  @apply text-lg font-semibold text-gray-900 dark:text-white;
}

.error-message {
  @apply text-sm text-gray-600 dark:text-gray-400;
}

.retry-btn {
  @apply flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg;
  @apply hover:bg-blue-700 transition-colors duration-200;
}

/* Access Denied State */
.widget-access-denied {
  @apply flex flex-col items-center justify-center p-8 space-y-3 text-center;
}

.access-denied-icon {
  @apply w-8 h-8 text-gray-400;
}

.access-denied-title {
  @apply text-lg font-semibold text-gray-900 dark:text-white;
}

.access-denied-message {
  @apply text-sm text-gray-600 dark:text-gray-400;
}

/* Read-Only Overlay */
.widget-readonly-overlay {
  @apply absolute top-2 right-2 z-10;
}

.readonly-badge {
  @apply flex items-center space-x-1 px-2 py-1 bg-yellow-100 text-yellow-800;
  @apply dark:bg-yellow-900 dark:text-yellow-300 rounded-full text-xs font-medium;
}

/* Footer */
.widget-footer {
  @apply px-4 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50;
  @apply rounded-b-lg;
}

.widget-meta {
  @apply flex items-center justify-between text-xs text-gray-500 dark:text-gray-400;
}

.last-updated,
.auto-refresh {
  @apply flex items-center space-x-1;
}
</style>


