<template>
  <div class="performance-monitoring">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2 class="mb-1">{{ $t('performance.performanceMonitoring') }}</h2>
        <p class="text-muted mb-0">{{ $t('performance.monitorAndOptimizePerformance') }}</p>
      </div>
      <div class="d-flex gap-2">
        <CoreUIFormButton
          variant="outline-secondary"
          @click="refreshData"
          :disabled="isLoading"
          :loading="isLoading"
          icon="ti ti-refresh"
        >
          {{ $t('common.refresh') }}
        </CoreUIFormButton>
        <CoreUIFormButton
          variant="success"
          @click="runOptimizations"
          :disabled="isOptimizing"
          :loading="isOptimizing"
          icon="ti ti-wand"
        >
          {{ $t('performance.optimize') }}
        </CoreUIFormButton>
      </div>
    </div>

    <!-- Core Web Vitals -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">
              <i class="ti ti-gauge text-primary me-2"></i>
              {{ $t('performance.coreWebVitals') }}
            </h5>
          </div>
          <div class="card-body">
            <div class="row" v-if="latestReport">
              <div class="col-md-2-4">
                <div class="vital-card">
                  <div class="vital-header">
                    <h6>{{ $t('performance.fcp') }}</h6>
                    <span class="badge" :class="getVitalBadgeClass(latestReport.vitals.fcp.rating)">
                      {{ latestReport.vitals.fcp.rating }}
                    </span>
                  </div>
                  <div class="vital-value">
                    {{ formatTime(latestReport.vitals.fcp.value) }}
                  </div>
                </div>
              </div>
              <div class="col-md-2-4">
                <div class="vital-card">
                  <div class="vital-header">
                    <h6>{{ $t('performance.lcp') }}</h6>
                    <span class="badge" :class="getVitalBadgeClass(latestReport.vitals.lcp.rating)">
                      {{ latestReport.vitals.lcp.rating }}
                    </span>
                  </div>
                  <div class="vital-value">
                    {{ formatTime(latestReport.vitals.lcp.value) }}
                  </div>
                </div>
              </div>
              <div class="col-md-2-4">
                <div class="vital-card">
                  <div class="vital-header">
                    <h6>{{ $t('performance.fid') }}</h6>
                    <span class="badge" :class="getVitalBadgeClass(latestReport.vitals.fid.rating)">
                      {{ latestReport.vitals.fid.rating }}
                    </span>
                  </div>
                  <div class="vital-value">
                    {{ formatTime(latestReport.vitals.fid.value) }}
                  </div>
                </div>
              </div>
              <div class="col-md-2-4">
                <div class="vital-card">
                  <div class="vital-header">
                    <h6>{{ $t('performance.cls') }}</h6>
                    <span class="badge" :class="getVitalBadgeClass(latestReport.vitals.cls.rating)">
                      {{ latestReport.vitals.cls.rating }}
                    </span>
                  </div>
                  <div class="vital-value">
                    {{ latestReport.vitals.cls.value.toFixed(3) }}
                  </div>
                </div>
              </div>
              <div class="col-md-2-4">
                <div class="vital-card">
                  <div class="vital-header">
                    <h6>{{ $t('performance.ttfb') }}</h6>
                    <span class="badge" :class="getVitalBadgeClass(latestReport.vitals.ttfb.rating)">
                      {{ latestReport.vitals.ttfb.rating }}
                    </span>
                  </div>
                  <div class="vital-value">
                    {{ formatTime(latestReport.vitals.ttfb.value) }}
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="text-center py-4">
              <i class="ti ti-chart-line fa-3x text-muted mb-3"></i>
              <p class="text-muted">{{ $t('performance.noDataAvailable') }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Performance Charts -->
    <div class="row mb-4">
      <div class="col-md-8">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">
              <i class="ti ti-chart-line text-primary me-2"></i>
              {{ $t('performance.performanceOverTime') }}
            </h5>
          </div>
          <div class="card-body">
            <canvas ref="performanceChart" height="300"></canvas>
          </div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">
              <i class="ti ti-chart-pie text-primary me-2"></i>
              {{ $t('performance.resourceBreakdown') }}
            </h5>
          </div>
          <div class="card-body">
            <canvas ref="resourceChart" height="300"></canvas>
          </div>
        </div>
      </div>
    </div>

    <!-- Performance Budget -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="mb-0">
              <i class="ti ti-scale text-primary me-2"></i>
              {{ $t('performance.performanceBudget') }}
            </h5>
            <span class="badge" :class="budgetStatus.passed ? 'bg-success' : 'bg-danger'">
              {{ budgetStatus.passed ? $t('performance.budgetPassed') : $t('performance.budgetViolated') }}
            </span>
          </div>
          <div class="card-body">
            <div v-if="budgetStatus.violations.length > 0" class="alert alert-warning">
              <h6>{{ $t('performance.budgetViolations') }}:</h6>
              <ul class="mb-0">
                <li v-for="violation in budgetStatus.violations" :key="violation">
                  {{ violation }}
                </li>
              </ul>
            </div>
            <div class="row">
              <div class="col-md-6">
                <div class="budget-item">
                  <div class="d-flex justify-content-between align-items-center mb-2">
                    <span>{{ $t('performance.totalSize') }}</span>
                    <span class="text-muted">{{ currentBudget.total.toFixed(0) }}KB / {{ config.budgets.totalSize }}KB</span>
                  </div>
                  <div class="progress">
                    <div 
                      class="progress-bar" 
                      :class="getBudgetProgressClass(currentBudget.total, config.budgets.totalSize)"
                      :style="{ width: getBudgetPercentage(currentBudget.total, config.budgets.totalSize) + '%' }"
                    ></div>
                  </div>
                </div>
              </div>
              <div class="col-md-6">
                <div class="budget-item">
                  <div class="d-flex justify-content-between align-items-center mb-2">
                    <span>{{ $t('performance.scriptSize') }}</span>
                    <span class="text-muted">{{ currentBudget.script.toFixed(0) }}KB / {{ config.budgets.scriptSize }}KB</span>
                  </div>
                  <div class="progress">
                    <div 
                      class="progress-bar" 
                      :class="getBudgetProgressClass(currentBudget.script, config.budgets.scriptSize)"
                      :style="{ width: getBudgetPercentage(currentBudget.script, config.budgets.scriptSize) + '%' }"
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Recommendations -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">
              <i class="ti ti-bulb text-primary me-2"></i>
              {{ $t('performance.recommendations') }}
            </h5>
          </div>
          <div class="card-body">
            <div v-if="recommendations.length === 0" class="text-center py-4">
              <i class="ti ti-check fa-3x text-success mb-3"></i>
              <p class="text-muted">{{ $t('performance.noRecommendations') }}</p>
            </div>
            <div v-else class="list-group list-group-flush">
              <div v-for="rec in recommendations" :key="rec.id" class="list-group-item">
                <div class="d-flex justify-content-between align-items-start">
                  <div class="flex-grow-1">
                    <div class="d-flex align-items-center mb-2">
                      <span class="badge me-2" :class="getRecommendationBadgeClass(rec.type)">
                        {{ $t(`performance.recommendationType.${rec.type}`) }}
                      </span>
                      <h6 class="mb-0">{{ rec.title }}</h6>
                    </div>
                    <p class="text-muted mb-2">{{ rec.description }}</p>
                    <div class="d-flex gap-3">
                      <small class="text-muted">
                        <i class="ti ti-bolt me-1"></i>
                        {{ $t('performance.impact') }}: {{ $t(`performance.impactLevel.${rec.impact}`) }}
                      </small>
                      <small v-if="rec.savings > 0" class="text-success">
                        <i class="ti ti-clock me-1"></i>
                        {{ $t('performance.savings') }}: {{ formatTime(rec.savings) }}
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Resource Analysis -->
    <div class="row">
      <div class="col-12">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">
              <i class="fas fa-list text-primary me-2"></i>
              {{ $t('performance.resourceAnalysis') }}
            </h5>
          </div>
          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-sm mb-0">
                <thead class="table-light">
                  <tr>
                    <th>{{ $t('performance.resource') }}</th>
                    <th>{{ $t('performance.type') }}</th>
                    <th>{{ $t('performance.size') }}</th>
                    <th>{{ $t('performance.duration') }}</th>
                    <th>{{ $t('performance.cached') }}</th>
                    <th>{{ $t('performance.compressed') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="resources.length === 0">
                    <td colspan="6" class="text-center py-3 text-muted">
                      {{ $t('performance.noResourceData') }}
                    </td>
                  </tr>
                  <tr v-else v-for="resource in resources.slice(0, 20)" :key="resource.name">
                    <td>
                      <span class="small" :title="resource.name">
                        {{ getResourceName(resource.name) }}
                      </span>
                    </td>
                    <td>
                      <span class="badge bg-light text-dark small">{{ resource.type }}</span>
                    </td>
                    <td>
                      <span class="small" :class="getSizeClass(resource.size)">
                        {{ formatSize(resource.size) }}
                      </span>
                    </td>
                    <td>
                      <span class="small">{{ formatTime(resource.duration) }}</span>
                    </td>
                    <td>
                      <i class="fas" :class="resource.cached ? 'fa-check text-success' : 'fa-times text-danger'"></i>
                    </td>
                    <td>
                      <i class="fas" :class="resource.compressed ? 'fa-check text-success' : 'fa-times text-warning'"></i>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { Chart, registerables } from 'chart.js'
// import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue' // TODO: Fix import path during final integration

// Mock types for performance service
interface PerformanceReport {
  id: string
  timestamp: number
  vitals: {
    fcp: { value: number; rating: 'good' | 'needs-improvement' | 'poor' }
    lcp: { value: number; rating: 'good' | 'needs-improvement' | 'poor' }
    fid: { value: number; rating: 'good' | 'needs-improvement' | 'poor' }
    cls: { value: number; rating: 'good' | 'needs-improvement' | 'poor' }
    ttfb: { value: number; rating: 'good' | 'needs-improvement' | 'poor' }
  }
  metrics: {
    fcp: number
    lcp: number
    fid: number
    cls: number
    ttfb: number
  }
  resources: ResourceTiming[]
}

interface PerformanceRecommendation {
  id: string
  title: string
  description: string
  type: 'critical' | 'warning' | 'info'
  impact: 'high' | 'medium' | 'low'
  savings: number
}

interface ResourceTiming {
  name: string
  type: 'script' | 'stylesheet' | 'image' | 'font' | 'other'
  size: number
  loadTime: number
  url: string
}

interface PerformanceConfig {
  budgets: {
    totalSize: number
    scriptSize: number
    styleSize: number
    imageSize: number
    fontSize: number
  }
}

// Mock performance service
const performanceService = {
  async getReports(): Promise<PerformanceReport[]> {
    return [
      {
        id: '1',
        timestamp: Date.now() - 3600000,
        vitals: {
          fcp: { value: 1200, rating: 'good' as const },
          lcp: { value: 2100, rating: 'good' as const },
          fid: { value: 80, rating: 'good' as const },
          cls: { value: 0.05, rating: 'good' as const },
          ttfb: { value: 200, rating: 'good' as const }
        },
        metrics: { fcp: 1200, lcp: 2100, fid: 80, cls: 0.05, ttfb: 200 },
        resources: []
      }
    ]
  },
  async getRecommendations(): Promise<PerformanceRecommendation[]> {
    return [
      {
        id: '1',
        title: 'Optimize Images',
        description: 'Compress and resize images to reduce load time',
        type: 'warning' as const,
        impact: 'medium' as const,
        savings: 500
      }
    ]
  },
  async getConfig(): Promise<PerformanceConfig> {
    return {
      budgets: {
        totalSize: 2048,
        scriptSize: 512,
        styleSize: 256,
        imageSize: 1024,
        fontSize: 256
      }
    }
  },
  async runOptimizations(): Promise<void> {
    console.log('Running performance optimizations...')
  }
}

// Mock notification store
const notificationStore = {
  addNotification: (notification: any) => {
    console.log('Notification:', notification)
  }
}

Chart.register(...registerables)

const { t } = useI18n()
const notificationStore = useNotificationStore()

// Reactive data
const reports = ref<PerformanceReport[]>([])
const recommendations = ref<PerformanceRecommendation[]>([])
const resources = ref<ResourceTiming[]>([])
const config = ref<PerformanceConfig>(performanceService.getConfig())
const budgetStatus = ref<{ passed: boolean; violations: string[] }>({ passed: true, violations: [] })
const currentBudget = ref({ total: 0, script: 0, style: 0, image: 0, font: 0 })

const isLoading = ref(false)
const isOptimizing = ref(false)

// Chart refs
const performanceChart = ref<HTMLCanvasElement>()
const resourceChart = ref<HTMLCanvasElement>()

// Chart instances
let performanceChartInstance: Chart | null = null
let resourceChartInstance: Chart | null = null

// Computed properties
const latestReport = computed(() => reports.value.length > 0 ? reports.value[reports.value.length - 1] : null)

onMounted(async () => {
  await loadData()
  await nextTick()
  initializeCharts()
})

// Methods
async function loadData(): Promise<void> {
  isLoading.value = true
  try {
    reports.value = performanceService.getReports(10)
    config.value = performanceService.getConfig()
    budgetStatus.value = performanceService.checkPerformanceBudgets()
    
    if (latestReport.value) {
      recommendations.value = latestReport.value.recommendations
      resources.value = latestReport.value.resources
    }

    calculateCurrentBudget()
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: t('common.error'),
      message: t('performance.failedToLoadData')
    })
  } finally {
    isLoading.value = false
  }
}

async function refreshData(): Promise<void> {
  performanceService.generatePerformanceReport()
  await loadData()
  updateCharts()
  
  notificationStore.addNotification({
    type: 'success',
    title: t('common.success'),
    message: t('performance.dataRefreshed')
  })
}

async function runOptimizations(): Promise<void> {
  isOptimizing.value = true
  try {
    await performanceService.optimizeImages()
    await performanceService.registerServiceWorker()
    
    notificationStore.addNotification({
      type: 'success',
      title: t('common.success'),
      message: t('performance.optimizationsApplied')
    })
    
    setTimeout(() => refreshData(), 2000)
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: t('common.error'),
      message: t('performance.optimizationsFailed')
    })
  } finally {
    isOptimizing.value = false
  }
}

function calculateCurrentBudget(): void {
  if (!latestReport.value) return

  const sizes = { total: 0, script: 0, style: 0, image: 0, font: 0 }
  
  latestReport.value.resources.forEach(resource => {
    const sizeKB = resource.size / 1024
    sizes.total += sizeKB
    
    switch (resource.type) {
      case 'script': sizes.script += sizeKB; break
      case 'stylesheet': sizes.style += sizeKB; break
      case 'image': sizes.image += sizeKB; break
      case 'font': sizes.font += sizeKB; break
    }
  })

  currentBudget.value = sizes
}

function initializeCharts(): void {
  initializePerformanceChart()
  initializeResourceChart()
}

function initializePerformanceChart(): void {
  if (!performanceChart.value || reports.value.length === 0) return

  const ctx = performanceChart.value.getContext('2d')
  if (!ctx) return

  const labels = reports.value.map(r => new Date(r.timestamp).toLocaleTimeString())
  
  performanceChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'FCP',
          data: reports.value.map(r => r.metrics.fcp),
          borderColor: '#28a745',
          tension: 0.4
        },
        {
          label: 'LCP',
          data: reports.value.map(r => r.metrics.lcp),
          borderColor: '#ffc107',
          tension: 0.4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  })
}

function initializeResourceChart(): void {
  if (!resourceChart.value || !latestReport.value) return

  const ctx = resourceChart.value.getContext('2d')
  if (!ctx) return

  const resourceTypes = ['script', 'stylesheet', 'image', 'font', 'other']
  const typeSizes = resourceTypes.map(type => {
    return latestReport.value!.resources
      .filter(r => r.type === type)
      .reduce((sum, r) => sum + r.size, 0) / 1024
  })

  resourceChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: resourceTypes,
      datasets: [{
        data: typeSizes,
        backgroundColor: ['#007bff', '#28a745', '#ffc107', '#dc3545', '#6c757d']
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  })
}

function updateCharts(): void {
  if (performanceChartInstance) {
    performanceChartInstance.destroy()
    initializePerformanceChart()
  }
  if (resourceChartInstance) {
    resourceChartInstance.destroy()
    initializeResourceChart()
  }
}

// Helper functions
function getVitalBadgeClass(rating: string): string {
  switch (rating) {
    case 'good': return 'bg-success'
    case 'needs-improvement': return 'bg-warning'
    case 'poor': return 'bg-danger'
    default: return 'bg-secondary'
  }
}

function getRecommendationBadgeClass(type: string): string {
  switch (type) {
    case 'critical': return 'bg-danger'
    case 'warning': return 'bg-warning'
    case 'info': return 'bg-info'
    default: return 'bg-secondary'
  }
}

function getBudgetProgressClass(current: number, budget: number): string {
  const percentage = (current / budget) * 100
  if (percentage <= 75) return 'bg-success'
  if (percentage <= 90) return 'bg-warning'
  return 'bg-danger'
}

function getBudgetPercentage(current: number, budget: number): number {
  return Math.min((current / budget) * 100, 100)
}

function getSizeClass(size: number): string {
  const sizeKB = size / 1024
  if (sizeKB > 500) return 'text-danger'
  if (sizeKB > 100) return 'text-warning'
  return 'text-success'
}

function formatTime(ms: number): string {
  if (ms < 1000) return `${ms.toFixed(0)}ms`
  return `${(ms / 1000).toFixed(2)}s`
}

function formatSize(bytes: number): string {
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(1)}KB`
  return `${(kb / 1024).toFixed(2)}MB`
}

function getResourceName(url: string): string {
  try {
    return new URL(url).pathname.split('/').pop() || url
  } catch {
    return url.split('/').pop() || url
  }
}
</script>

<style scoped>
.vital-card {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 1rem;
  text-align: center;
  height: 100%;
}

.vital-header {
  display: flex;
  justify-content-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.vital-value {
  font-size: 1.5rem;
  font-weight: 600;
  color: #495057;
}

.budget-item {
  margin-bottom: 1rem;
}

.col-md-2-4 {
  flex: 0 0 20%;
  max-width: 20%;
}

@media (max-width: 768px) {
  .col-md-2-4 {
    flex: 0 0 50%;
    max-width: 50%;
  }
}
</style>
