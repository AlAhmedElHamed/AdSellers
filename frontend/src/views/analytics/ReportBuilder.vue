<template>
  <div class="report-builder">
    <!-- Header -->
    <div class="report-header mb-4">
      <div class="row align-items-center">
        <div class="col-md-6">
          <h1 class="h3 mb-0">Custom Report Builder</h1>
          <p class="text-muted mb-0">Create and customize detailed analytics reports</p>
        </div>
        <div class="col-md-6 text-end">
          <button class="btn btn-outline-secondary me-2" @click="loadTemplate">
            <i class="fas fa-file-import me-1"></i>Load Template
          </button>
          <button class="btn btn-success me-2" @click="saveReport" :disabled="!reportConfig.name || loading">
            <i class="fas fa-save me-1"></i>Save Report
          </button>
          <button class="btn btn-primary" @click="generateReport" :disabled="!canGenerateReport || loading">
            <i class="fas fa-play me-1" :class="{ 'fa-spin': loading }"></i>Generate Report
          </button>
        </div>
      </div>
    </div>

    <div class="row">
      <!-- Configuration Panel -->
      <div class="col-lg-4 mb-4">
        <div class="card configuration-panel">
          <div class="card-header">
            <h5 class="card-title mb-0">Report Configuration</h5>
          </div>
          <div class="card-body">
            <!-- Basic Settings -->
            <div class="section mb-4">
              <h6 class="section-title">Basic Settings</h6>
              
              <div class="mb-3">
                <label class="form-label">Report Name</label>
                <input type="text" class="form-control" v-model="reportConfig.name" placeholder="Enter report name">
              </div>

              <div class="mb-3">
                <label class="form-label">Date Range</label>
                <select class="form-select" v-model="reportConfig.dateRange">
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                  <option value="90d">Last 90 days</option>
                  <option value="1y">Last year</option>
                </select>
              </div>
            </div>

            <!-- Data Sources -->
            <div class="section mb-4">
              <h6 class="section-title">Data Sources</h6>
              <div v-for="source in dataSources" :key="source.id" class="form-check mb-2">
                <input class="form-check-input" type="checkbox" :id="`source-${source.id}`" 
                       v-model="reportConfig.selectedSources" :value="source.id">
                <label class="form-check-label" :for="`source-${source.id}`">{{ source.name }}</label>
              </div>
            </div>

            <!-- Metrics -->
            <div class="section mb-4">
              <h6 class="section-title">Metrics</h6>
              <div class="metrics-grid">
                <div v-for="metric in availableMetrics" :key="metric.id" class="metric-item"
                     :class="{ active: reportConfig.selectedMetrics.includes(metric.id) }"
                     @click="toggleMetric(metric.id)">
                  <i :class="metric.icon"></i>
                  <span>{{ metric.name }}</span>
                </div>
              </div>
            </div>

            <!-- Chart Type -->
            <div class="section">
              <h6 class="section-title">Visualization</h6>
              <div class="chart-types">
                <div v-for="chartType in chartTypes" :key="chartType.id" class="chart-type-item"
                     :class="{ active: reportConfig.chartType === chartType.id }"
                     @click="reportConfig.chartType = chartType.id">
                  <i :class="chartType.icon"></i>
                  <span>{{ chartType.name }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Preview Panel -->
      <div class="col-lg-8 mb-4">
        <div class="card preview-panel">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="card-title mb-0">Report Preview</h5>
            <div class="preview-controls">
              <div class="btn-group btn-group-sm me-2">
                <button class="btn btn-outline-secondary" :class="{ active: previewMode === 'chart' }"
                        @click="previewMode = 'chart'">
                  <i class="fas fa-chart-bar"></i>
                </button>
                <button class="btn btn-outline-secondary" :class="{ active: previewMode === 'table' }"
                        @click="previewMode = 'table'">
                  <i class="fas fa-table"></i>
                </button>
              </div>
              <button class="btn btn-outline-secondary btn-sm" @click="exportReport('pdf')">
                <i class="fas fa-download me-1"></i>Export
              </button>
            </div>
          </div>
          <div class="card-body">
            <!-- Chart Preview -->
            <div v-if="previewMode === 'chart'" class="chart-preview">
              <div v-if="reportData && reportData.length > 0" class="chart-container">
                <canvas ref="previewChart" height="400"></canvas>
              </div>
              <div v-else-if="loading" class="text-center py-5">
                <div class="spinner-border text-primary" role="status"></div>
                <p class="mt-3 text-muted">Processing data...</p>
              </div>
              <div v-else class="empty-state text-center py-5">
                <i class="fas fa-chart-bar fa-3x text-muted mb-3"></i>
                <h5>No Data to Display</h5>
                <p class="text-muted">Configure your report settings and click "Generate Report".</p>
              </div>
            </div>

            <!-- Table Preview -->
            <div v-else-if="previewMode === 'table'" class="table-preview">
              <div v-if="reportData && reportData.length > 0" class="table-responsive">
                <table class="table table-striped">
                  <thead>
                    <tr>
                      <th v-for="column in tableColumns" :key="column">{{ column }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(row, index) in reportData.slice(0, 50)" :key="index">
                      <td v-for="column in tableColumns" :key="column">
                        {{ formatCellValue(row[column], column) }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div v-else class="empty-state text-center py-5">
                <i class="fas fa-table fa-3x text-muted mb-3"></i>
                <h5>No Data Available</h5>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Saved Reports -->
    <div class="row">
      <div class="col-12">
        <div class="card">
          <div class="card-header">
            <h5 class="card-title mb-0">Saved Reports</h5>
          </div>
          <div class="card-body">
            <div class="row">
              <div v-for="report in savedReports" :key="report.id" class="col-md-4 col-lg-3 mb-3">
                <div class="card saved-report-card">
                  <div class="card-body">
                    <h6 class="card-title">{{ report.name }}</h6>
                    <p class="card-text text-muted small">{{ report.description }}</p>
                    <div class="btn-group w-100">
                      <button class="btn btn-outline-primary btn-sm" @click="loadReport(report)">Load</button>
                      <button class="btn btn-outline-success btn-sm" @click="runReport(report)">Run</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick, watch } from 'vue'
import { Chart, registerables } from 'chart.js'
import { useApi } from '@/plugins/api'
import { useNotificationStore } from '@/stores/notifications'

Chart.register(...registerables)

const api = useApi()
const notificationStore = useNotificationStore()

const loading = ref(false)
const previewMode = ref<'chart' | 'table'>('chart')
const reportData = ref<any[]>([])
const previewChart = ref<HTMLCanvasElement>()
let chartInstance: Chart | null = null

const reportConfig = reactive({
  name: '',
  dateRange: '30d',
  selectedSources: [] as string[],
  selectedMetrics: [] as string[],
  chartType: 'line'
})

const dataSources = ref([
  { id: 'campaigns', name: 'Campaigns' },
  { id: 'leads', name: 'Leads' },
  { id: 'social_media', name: 'Social Media' },
  { id: 'revenue', name: 'Revenue' }
])

const availableMetrics = ref([
  { id: 'impressions', name: 'Impressions', icon: 'fas fa-eye' },
  { id: 'clicks', name: 'Clicks', icon: 'fas fa-mouse-pointer' },
  { id: 'conversions', name: 'Conversions', icon: 'fas fa-check-circle' },
  { id: 'revenue', name: 'Revenue', icon: 'fas fa-dollar-sign' },
  { id: 'cost', name: 'Cost', icon: 'fas fa-credit-card' },
  { id: 'roas', name: 'ROAS', icon: 'fas fa-chart-line' }
])

const chartTypes = ref([
  { id: 'line', name: 'Line', icon: 'fas fa-chart-line' },
  { id: 'bar', name: 'Bar', icon: 'fas fa-chart-bar' },
  { id: 'pie', name: 'Pie', icon: 'fas fa-chart-pie' },
  { id: 'doughnut', name: 'Doughnut', icon: 'fas fa-circle-notch' }
])

const savedReports = ref([
  {
    id: 1,
    name: 'Monthly Performance',
    description: 'Monthly campaign performance overview'
  },
  {
    id: 2,
    name: 'Lead Sources Analysis',
    description: 'Detailed breakdown of lead sources'
  }
])

const canGenerateReport = computed(() => {
  return reportConfig.selectedSources.length > 0 && reportConfig.selectedMetrics.length > 0
})

const tableColumns = computed(() => {
  return reportConfig.selectedMetrics.length > 0 ? ['date', ...reportConfig.selectedMetrics] : ['date', 'value']
})

const toggleMetric = (metricId: string) => {
  const index = reportConfig.selectedMetrics.indexOf(metricId)
  if (index > -1) {
    reportConfig.selectedMetrics.splice(index, 1)
  } else {
    reportConfig.selectedMetrics.push(metricId)
  }
}

const generateReport = async () => {
  loading.value = true
  
  try {
    await new Promise(resolve => setTimeout(resolve, 2000))
    reportData.value = generateMockData()
    await nextTick()
    updateChart()
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Report Generated',
      message: 'Your custom report has been generated successfully'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Generation Failed',
      message: 'Failed to generate report'
    })
  } finally {
    loading.value = false
  }
}

const generateMockData = () => {
  const data = []
  for (let i = 0; i < 30; i++) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    
    data.push({
      date: date.toISOString().split('T')[0],
      impressions: Math.floor(Math.random() * 10000) + 1000,
      clicks: Math.floor(Math.random() * 500) + 50,
      conversions: Math.floor(Math.random() * 50) + 5,
      revenue: Math.floor(Math.random() * 5000) + 500,
      cost: Math.floor(Math.random() * 1000) + 100,
      roas: (Math.random() * 5 + 1).toFixed(2)
    })
  }
  return data.reverse()
}

const updateChart = () => {
  if (!previewChart.value || reportData.value.length === 0) return

  const ctx = previewChart.value.getContext('2d')
  if (!ctx) return

  if (chartInstance) chartInstance.destroy()

  const labels = reportData.value.map(row => row.date)
  const primaryMetric = reportConfig.selectedMetrics[0] || 'revenue'
  const data = reportData.value.map(row => row[primaryMetric])

  chartInstance = new Chart(ctx, {
    type: reportConfig.chartType,
    data: {
      labels,
      datasets: [{
        label: primaryMetric.charAt(0).toUpperCase() + primaryMetric.slice(1),
        data,
        borderColor: '#007bff',
        backgroundColor: '#007bff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  })
}

const formatCellValue = (value: any, column: string): string => {
  if (value === null || value === undefined) return '-'
  
  if (column.includes('revenue') || column.includes('cost')) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value)
  }
  
  if (typeof value === 'number') {
    return new Intl.NumberFormat('en-US').format(value)
  }
  
  return value.toString()
}

const saveReport = async () => {
  if (!reportConfig.name) {
    notificationStore.addNotification({
      type: 'warning',
      title: 'Missing Name',
      message: 'Please enter a report name'
    })
    return
  }

  const newReport = {
    id: Date.now(),
    name: reportConfig.name,
    description: 'Custom report',
    config: { ...reportConfig }
  }
  
  savedReports.value.unshift(newReport)
  
  notificationStore.addNotification({
    type: 'success',
    title: 'Report Saved',
    message: `Report "${reportConfig.name}" has been saved`
  })
}

const loadReport = (report: any) => {
  Object.assign(reportConfig, report.config)
  notificationStore.addNotification({
    type: 'info',
    title: 'Report Loaded',
    message: `Report "${report.name}" has been loaded`
  })
}

const runReport = async (report: any) => {
  loadReport(report)
  await generateReport()
}

const loadTemplate = () => {
  Object.assign(reportConfig, {
    name: 'Campaign Performance Template',
    selectedSources: ['campaigns', 'leads'],
    selectedMetrics: ['impressions', 'clicks', 'conversions', 'revenue'],
    chartType: 'line'
  })
  
  notificationStore.addNotification({
    type: 'info',
    title: 'Template Loaded',
    message: 'Campaign performance template has been loaded'
  })
}

const exportReport = async (format: string) => {
  if (!reportData.value.length) {
    notificationStore.addNotification({
      type: 'warning',
      title: 'No Data',
      message: 'Generate a report first before exporting'
    })
    return
  }

  notificationStore.addNotification({
    type: 'success',
    title: 'Export Complete',
    message: `Report exported as ${format.toUpperCase()}`
  })
}

watch(() => reportConfig.chartType, () => {
  if (reportData.value.length > 0) {
    nextTick(() => updateChart())
  }
})

onMounted(() => {
  reportConfig.selectedSources = ['campaigns']
  reportConfig.selectedMetrics = ['revenue']
})
</script>

<style scoped>
.report-builder {
  padding: 1.5rem;
}

.configuration-panel, .preview-panel {
  border: none;
  box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
}

.section {
  border-bottom: 1px solid #f8f9fa;
  padding-bottom: 1rem;
  margin-bottom: 1rem;
}

.section:last-child {
  border-bottom: none;
}

.section-title {
  color: #495057;
  font-weight: 600;
  margin-bottom: 0.75rem;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 0.5rem;
}

.metric-item {
  padding: 0.75rem;
  border: 1px solid #dee2e6;
  border-radius: 0.375rem;
  cursor: pointer;
  text-align: center;
  transition: all 0.15s ease-in-out;
}

.metric-item:hover {
  border-color: #007bff;
  background-color: #f8f9fa;
}

.metric-item.active {
  border-color: #007bff;
  background-color: #007bff;
  color: white;
}

.chart-types {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
  gap: 0.5rem;
}

.chart-type-item {
  padding: 0.5rem;
  border: 1px solid #dee2e6;
  border-radius: 0.375rem;
  cursor: pointer;
  text-align: center;
  transition: all 0.15s ease-in-out;
}

.chart-type-item:hover {
  border-color: #007bff;
}

.chart-type-item.active {
  border-color: #007bff;
  background-color: #007bff;
  color: white;
}

.chart-container {
  position: relative;
  height: 400px;
}

.saved-report-card {
  border: none;
  box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
  transition: all 0.15s ease-in-out;
}

.saved-report-card:hover {
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

@media (max-width: 768px) {
  .report-builder {
    padding: 1rem;
  }
  
  .metrics-grid {
    grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  }
  
  .chart-types {
    grid-template-columns: repeat(auto-fit, minmax(60px, 1fr));
  }
}
</style>


