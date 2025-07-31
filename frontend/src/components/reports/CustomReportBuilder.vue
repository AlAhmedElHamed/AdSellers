<template>
  <div class="custom-report-builder">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h2 class="text-2xl font-bold text-gray-900 dark:text-white">
          Custom Report Builder
        </h2>
        <p class="text-gray-600 dark:text-gray-400 mt-1">
          Create powerful analytics dashboards with drag-and-drop simplicity
        </p>
      </div>
      <div class="flex items-center space-x-3">
        <button
          @click="previewReport"
          :disabled="!hasWidgets"
          class="btn btn-outline btn-sm"
        >
          <EyeIcon class="w-4 h-4 mr-2" />
          Preview
        </button>
        <button
          @click="saveReport"
          :disabled="!reportName || isLoading"
          class="btn btn-primary btn-sm"
        >
          <DocumentCheckIcon class="w-4 h-4 mr-2" />
          Save Report
        </button>
      </div>
    </div>

    <!-- Report Configuration -->
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
      <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Report Configuration
      </h3>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Report Name
          </label>
          <input
            v-model="reportName"
            type="text"
            placeholder="Enter report name..."
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Category
          </label>
          <select
            v-model="reportCategory"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          >
            <option value="marketing">Marketing</option>
            <option value="sales">Sales</option>
            <option value="finance">Finance</option>
            <option value="operations">Operations</option>
            <option value="executive">Executive</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Layout Type
          </label>
          <select
            v-model="layoutType"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          >
            <option value="grid">Grid Layout</option>
            <option value="freeform">Freeform Layout</option>
            <option value="template">Template Based</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Main Builder Interface -->
    <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <!-- Widget Library -->
      <div class="lg:col-span-1">
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Widget Library
          </h3>
          
          <!-- Widget Categories -->
          <div class="space-y-4">
            <div>
              <h4 class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Charts
              </h4>
              <div class="grid grid-cols-2 gap-2">
                <WidgetCard
                  v-for="widget in chartWidgets"
                  :key="widget.type"
                  :widget="widget"
                  @drag-start="onWidgetDragStart"
                />
              </div>
            </div>
            
            <div>
              <h4 class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Data Tables
              </h4>
              <div class="grid grid-cols-2 gap-2">
                <WidgetCard
                  v-for="widget in tableWidgets"
                  :key="widget.type"
                  :widget="widget"
                  @drag-start="onWidgetDragStart"
                />
              </div>
            </div>
            
            <div>
              <h4 class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                KPIs
              </h4>
              <div class="grid grid-cols-2 gap-2">
                <WidgetCard
                  v-for="widget in kpiWidgets"
                  :key="widget.type"
                  :widget="widget"
                  @drag-start="onWidgetDragStart"
                />
              </div>
            </div>
            
            <div>
              <h4 class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Advanced Analytics
              </h4>
              <div class="grid grid-cols-2 gap-2">
                <WidgetCard
                  v-for="widget in analyticsWidgets"
                  :key="widget.type"
                  :widget="widget"
                  @drag-start="onWidgetDragStart"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Report Canvas -->
      <div class="lg:col-span-2">
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
              Report Canvas
            </h3>
            <div class="flex items-center space-x-2">
              <button
                @click="clearCanvas"
                :disabled="!hasWidgets"
                class="btn btn-outline btn-xs"
              >
                Clear All
              </button>
              <button
                @click="toggleGridSnap"
                :class="{ 'btn-primary': gridSnap, 'btn-outline': !gridSnap }"
                class="btn btn-xs"
              >
                Grid Snap
              </button>
            </div>
          </div>
          
          <!-- Canvas Area -->
          <div
            ref="canvasRef"
            class="relative min-h-96 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg"
            :class="{ 'bg-grid': gridSnap }"
            @drop="onCanvasDrop"
            @dragover="onCanvasDragOver"
          >
            <!-- Empty State -->
            <div
              v-if="!hasWidgets"
              class="absolute inset-0 flex items-center justify-center"
            >
              <div class="text-center text-gray-500 dark:text-gray-400">
                <ChartBarIcon class="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p class="text-sm">Drag widgets from the library to start building your report</p>
              </div>
            </div>
            
            <!-- Widgets -->
            <ReportWidget
              v-for="widget in reportWidgets"
              :key="widget.id"
              :widget="widget"
              :selected="selectedWidget?.id === widget.id"
              :grid-snap="gridSnap"
              @select="selectWidget"
              @update="updateWidget"
              @delete="deleteWidget"
              @resize="resizeWidget"
              @move="moveWidget"
            />
          </div>
        </div>
      </div>

      <!-- Widget Configuration -->
      <div class="lg:col-span-1">
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Widget Configuration
          </h3>
          
          <div v-if="selectedWidget" class="space-y-4">
            <!-- Widget Basic Settings -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Widget Title
              </label>
              <input
                v-model="selectedWidget.title"
                type="text"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
            </div>
            
            <!-- Data Source -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Data Source
              </label>
              <select
                v-model="selectedWidget.dataSource"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                <option value="campaigns">Campaigns</option>
                <option value="leads">Leads</option>
                <option value="revenue">Revenue</option>
                <option value="users">Users</option>
                <option value="custom">Custom Query</option>
              </select>
            </div>
            
            <!-- Metrics Selection -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Metrics
              </label>
              <MetricsSelector
                v-model="selectedWidget.query.metrics"
                :data-source="selectedWidget.dataSource"
              />
            </div>
            
            <!-- Dimensions -->
            <div v-if="selectedWidget.type === 'chart' || selectedWidget.type === 'table'">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Dimensions
              </label>
              <DimensionsSelector
                v-model="selectedWidget.query.dimensions"
                :data-source="selectedWidget.dataSource"
              />
            </div>
            
            <!-- Visualization Settings -->
            <div v-if="selectedWidget.type === 'chart'">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Chart Type
              </label>
              <ChartTypeSelector
                v-model="selectedWidget.visualization.chartType"
              />
            </div>
            
            <!-- Filters -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Filters
              </label>
              <FilterBuilder
                v-model="selectedWidget.filters"
                :data-source="selectedWidget.dataSource"
              />
            </div>
            
            <!-- Date Range -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Date Range
              </label>
              <DateRangeSelector
                v-model="selectedWidget.query.dateRange"
              />
            </div>
            
            <!-- Advanced Settings -->
            <div>
              <button
                @click="showAdvancedSettings = !showAdvancedSettings"
                class="flex items-center text-sm text-blue-600 hover:text-blue-700"
              >
                <ChevronDownIcon
                  :class="{ 'rotate-180': showAdvancedSettings }"
                  class="w-4 h-4 mr-1 transition-transform"
                />
                Advanced Settings
              </button>
              
              <div v-if="showAdvancedSettings" class="mt-2 space-y-3">
                <div>
                  <label class="flex items-center">
                    <input
                      v-model="selectedWidget.isRealTime"
                      type="checkbox"
                      class="mr-2"
                    />
                    <span class="text-sm text-gray-700 dark:text-gray-300">
                      Real-time updates
                    </span>
                  </label>
                </div>
                
                <div v-if="selectedWidget.isRealTime">
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Refresh Interval (seconds)
                  </label>
                  <input
                    v-model.number="selectedWidget.refreshInterval"
                    type="number"
                    min="10"
                    max="3600"
                    class="w-full px-3 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
              </div>
            </div>
          </div>
          
          <div v-else class="text-center text-gray-500 dark:text-gray-400 py-8">
            <CogIcon class="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p class="text-sm">Select a widget to configure its settings</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Report Filters -->
    <div class="mt-6">
      <ReportFiltersPanel
        v-model="reportFilters"
        @add-filter="addReportFilter"
        @remove-filter="removeReportFilter"
      />
    </div>

    <!-- Modals -->
    <ReportPreviewModal
      v-if="showPreview"
      :report="previewData"
      @close="showPreview = false"
      @save="saveFromPreview"
    />
    
    <TemplateLibraryModal
      v-if="showTemplateLibrary"
      @close="showTemplateLibrary = false"
      @select-template="loadTemplate"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '@/stores/notifications'
import { customReportService } from '@/services/customReportService'
import type { 
  CustomReport, 
  ReportWidget as ReportWidgetType, 
  ReportFilter,
  ReportTemplate 
} from '@/types/custom-reports'

// Icons
import {
  EyeIcon,
  DocumentCheckIcon,
  ChartBarIcon,
  CogIcon,
  ChevronDownIcon
} from '@heroicons/vue/24/outline'

// Components
import WidgetCard from './WidgetCard.vue'
import ReportWidget from './ReportWidget.vue'
import MetricsSelector from './MetricsSelector.vue'
import DimensionsSelector from './DimensionsSelector.vue'
import ChartTypeSelector from './ChartTypeSelector.vue'
import FilterBuilder from './FilterBuilder.vue'
import DateRangeSelector from './DateRangeSelector.vue'
import ReportFiltersPanel from './ReportFiltersPanel.vue'
import ReportPreviewModal from './ReportPreviewModal.vue'
import TemplateLibraryModal from './TemplateLibraryModal.vue'

const router = useRouter()
const notificationStore = useNotificationStore()

// Reactive state
const isLoading = ref(false)
const reportName = ref('')
const reportCategory = ref('marketing')
const layoutType = ref('grid')
const reportWidgets = ref<ReportWidgetType[]>([])
const reportFilters = ref<ReportFilter[]>([])
const selectedWidget = ref<ReportWidgetType | null>(null)
const showAdvancedSettings = ref(false)
const showPreview = ref(false)
const showTemplateLibrary = ref(false)
const previewData = ref<any>(null)
const gridSnap = ref(true)
const canvasRef = ref<HTMLElement>()

// Widget library data
const chartWidgets = ref([
  { type: 'line_chart', title: 'Line Chart', icon: 'chart-line' },
  { type: 'bar_chart', title: 'Bar Chart', icon: 'chart-bar' },
  { type: 'pie_chart', title: 'Pie Chart', icon: 'chart-pie' },
  { type: 'area_chart', title: 'Area Chart', icon: 'chart-area' }
])

const tableWidgets = ref([
  { type: 'data_table', title: 'Data Table', icon: 'table' },
  { type: 'pivot_table', title: 'Pivot Table', icon: 'table-cells' }
])

const kpiWidgets = ref([
  { type: 'kpi_single', title: 'Single KPI', icon: 'calculator' },
  { type: 'kpi_comparison', title: 'KPI Comparison', icon: 'scale' }
])

const analyticsWidgets = ref([
  { type: 'funnel', title: 'Funnel Analysis', icon: 'funnel' },
  { type: 'cohort', title: 'Cohort Analysis', icon: 'user-group' },
  { type: 'attribution', title: 'Attribution', icon: 'link' },
  { type: 'heatmap', title: 'Heatmap', icon: 'fire' }
])

// Computed properties
const hasWidgets = computed(() => reportWidgets.value.length > 0)

/**
 * Handle widget drag start
 */
const onWidgetDragStart = (widget: any) => {
  // Store widget data for drop handling
  if (typeof window !== 'undefined') {
    window.draggedWidget = widget
  }
}

/**
 * Handle canvas drag over
 */
const onCanvasDragOver = (event: DragEvent) => {
  event.preventDefault()
}

/**
 * Handle canvas drop
 */
const onCanvasDrop = (event: DragEvent) => {
  event.preventDefault()
  
  if (typeof window !== 'undefined' && window.draggedWidget) {
    const rect = canvasRef.value?.getBoundingClientRect()
    if (!rect) return

    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    const newWidget: ReportWidgetType = {
      id: `widget_${Date.now()}`,
      type: window.draggedWidget.type,
      title: window.draggedWidget.title,
      dataSource: 'campaigns',
      query: {
        metrics: [],
        dimensions: [],
        filters: [],
        dateRange: {
          startDate: '',
          endDate: '',
          preset: 'last_30_days'
        }
      },
      visualization: {
        chartType: 'line'
      },
      position: { x: gridSnap.value ? Math.round(x / 20) * 20 : x, y: gridSnap.value ? Math.round(y / 20) * 20 : y },
      size: { width: 300, height: 200 },
      filters: [],
      isRealTime: false,
      customizations: {}
    }

    reportWidgets.value.push(newWidget)
    selectedWidget.value = newWidget

    // Clean up
    delete window.draggedWidget
  }
}

/**
 * Select a widget
 */
const selectWidget = (widget: ReportWidgetType) => {
  selectedWidget.value = widget
}

/**
 * Update widget
 */
const updateWidget = (widgetId: string, updates: Partial<ReportWidgetType>) => {
  const index = reportWidgets.value.findIndex(w => w.id === widgetId)
  if (index !== -1) {
    reportWidgets.value[index] = { ...reportWidgets.value[index], ...updates }
  }
}

/**
 * Delete widget
 */
const deleteWidget = (widgetId: string) => {
  reportWidgets.value = reportWidgets.value.filter(w => w.id !== widgetId)
  if (selectedWidget.value?.id === widgetId) {
    selectedWidget.value = null
  }
}

/**
 * Resize widget
 */
const resizeWidget = (widgetId: string, size: { width: number; height: number }) => {
  updateWidget(widgetId, { size })
}

/**
 * Move widget
 */
const moveWidget = (widgetId: string, position: { x: number; y: number }) => {
  updateWidget(widgetId, { position })
}

/**
 * Clear canvas
 */
const clearCanvas = () => {
  reportWidgets.value = []
  selectedWidget.value = null
}

/**
 * Toggle grid snap
 */
const toggleGridSnap = () => {
  gridSnap.value = !gridSnap.value
}

/**
 * Add report filter
 */
const addReportFilter = (filter: ReportFilter) => {
  reportFilters.value.push(filter)
}

/**
 * Remove report filter
 */
const removeReportFilter = (filterId: string) => {
  reportFilters.value = reportFilters.value.filter(f => f.id !== filterId)
}

/**
 * Preview report
 */
const previewReport = async () => {
  try {
    isLoading.value = true
    
    // Generate preview data
    previewData.value = {
      name: reportName.value || 'Untitled Report',
      widgets: reportWidgets.value,
      filters: reportFilters.value,
      layout: {
        type: layoutType.value,
        columns: 12,
        gap: 16,
        responsive: true
      }
    }
    
    showPreview.value = true
  } catch (error) {
    console.error('Failed to generate preview:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Preview Failed',
      message: 'Unable to generate report preview. Please try again.'
    })
  } finally {
    isLoading.value = false
  }
}

/**
 * Save report
 */
const saveReport = async () => {
  try {
    isLoading.value = true
    
    const report: Partial<CustomReport> = {
      name: reportName.value,
      type: 'dashboard',
      category: reportCategory.value,
      widgets: reportWidgets.value,
      filters: reportFilters.value,
      layout: {
        type: layoutType.value,
        columns: 12,
        gap: 16,
        responsive: true
      },
      isPublic: false,
      tags: []
    }
    
    const savedReport = await customReportService.createCustomReport(report)
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Report Saved',
      message: `Report "${reportName.value}" has been saved successfully.`
    })
    
    // Navigate to the saved report
    router.push(`/reports/${savedReport.id}`)
  } catch (error) {
    console.error('Failed to save report:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Save Failed',
      message: 'Unable to save the report. Please try again.'
    })
  } finally {
    isLoading.value = false
  }
}

/**
 * Save from preview
 */
const saveFromPreview = () => {
  showPreview.value = false
  saveReport()
}

/**
 * Load template
 */
const loadTemplate = (template: ReportTemplate) => {
  reportName.value = `${template.name} (Copy)`
  reportCategory.value = template.category
  reportWidgets.value = template.widgets.map(widget => ({
    ...widget,
    id: `widget_${Date.now()}_${Math.random()}`
  }))
  reportFilters.value = template.defaultFilters
  showTemplateLibrary.value = false
  
  notificationStore.addNotification({
    type: 'success',
    title: 'Template Loaded',
    message: `Template "${template.name}" has been loaded successfully.`
  })
}

// Initialize component
onMounted(() => {
  // Any initialization logic
})
</script>

<style scoped>
.custom-report-builder {
  @apply p-6;
}

.btn {
  @apply inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors;
}

.btn-primary {
  @apply text-white bg-blue-600 hover:bg-blue-700 focus:ring-blue-500;
}

.btn-outline {
  @apply text-gray-700 bg-white border-gray-300 hover:bg-gray-50 focus:ring-blue-500 dark:text-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:hover:bg-gray-700;
}

.btn-sm {
  @apply px-3 py-1.5 text-xs;
}

.btn-xs {
  @apply px-2 py-1 text-xs;
}

.btn:disabled {
  @apply opacity-50 cursor-not-allowed;
}

.bg-grid {
  background-image: 
    linear-gradient(to right, rgba(156, 163, 175, 0.1) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(156, 163, 175, 0.1) 1px, transparent 1px);
  background-size: 20px 20px;
}

.rotate-180 {
  transform: rotate(180deg);
}
</style>


