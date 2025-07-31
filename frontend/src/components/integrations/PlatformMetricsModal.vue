<template>
  <div class="modal fade" id="platformMetricsModal" tabindex="-1" aria-labelledby="platformMetricsModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-xl">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="platformMetricsModalLabel">
            <i :class="platformIcon" class="me-2" :style="{ color: platformColor }"></i>
            {{ platformName }} Performance Metrics
          </h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          <!-- Date Range Selector -->
          <div class="row mb-4">
            <div class="col-md-4">
              <label for="dateRange" class="form-label">Date Range</label>
              <select v-model="selectedDateRange" class="form-select" @change="loadMetrics">
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>
            <div v-if="selectedDateRange === 'custom'" class="col-md-4">
              <label for="startDate" class="form-label">Start Date</label>
              <input v-model="customStartDate" type="date" class="form-control" @change="loadMetrics">
            </div>
            <div v-if="selectedDateRange === 'custom'" class="col-md-4">
              <label for="endDate" class="form-label">End Date</label>
              <input v-model="customEndDate" type="date" class="form-control" @change="loadMetrics">
            </div>
          </div>

          <!-- Loading State -->
          <div v-if="isLoading" class="text-center py-5">
            <div class="spinner-border text-primary mb-3" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
            <h5>Loading Metrics...</h5>
            <p class="text-muted">Fetching performance data from {{ platformName }}</p>
          </div>

          <!-- Metrics Content -->
          <div v-else-if="metrics">
            <!-- Key Performance Indicators -->
            <div class="row mb-4">
              <div class="col-lg-3 col-md-6 mb-3">
                <div class="card border-left-primary h-100">
                  <div class="card-body">
                    <div class="row no-gutters align-items-center">
                      <div class="col mr-2">
                        <div class="text-xs font-weight-bold text-primary text-uppercase mb-1">Total Spend</div>
                        <div class="h5 mb-0 font-weight-bold text-gray-800">${{ formatNumber(metrics.totalSpend) }}</div>
                        <div class="text-xs text-success">
                          <i class="fas fa-arrow-up"></i> {{ metrics.spendChange }}% vs previous period
                        </div>
                      </div>
                      <div class="col-auto">
                        <i class="fas fa-dollar-sign fa-2x text-gray-300"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div class="col-lg-3 col-md-6 mb-3">
                <div class="card border-left-success h-100">
                  <div class="card-body">
                    <div class="row no-gutters align-items-center">
                      <div class="col mr-2">
                        <div class="text-xs font-weight-bold text-success text-uppercase mb-1">Impressions</div>
                        <div class="h5 mb-0 font-weight-bold text-gray-800">{{ formatNumber(metrics.impressions) }}</div>
                        <div class="text-xs text-success">
                          <i class="fas fa-arrow-up"></i> {{ metrics.impressionsChange }}% vs previous period
                        </div>
                      </div>
                      <div class="col-auto">
                        <i class="fas fa-eye fa-2x text-gray-300"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div class="col-lg-3 col-md-6 mb-3">
                <div class="card border-left-info h-100">
                  <div class="card-body">
                    <div class="row no-gutters align-items-center">
                      <div class="col mr-2">
                        <div class="text-xs font-weight-bold text-info text-uppercase mb-1">Clicks</div>
                        <div class="h5 mb-0 font-weight-bold text-gray-800">{{ formatNumber(metrics.clicks) }}</div>
                        <div class="text-xs text-success">
                          <i class="fas fa-arrow-up"></i> {{ metrics.clicksChange }}% vs previous period
                        </div>
                      </div>
                      <div class="col-auto">
                        <i class="fas fa-mouse-pointer fa-2x text-gray-300"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div class="col-lg-3 col-md-6 mb-3">
                <div class="card border-left-warning h-100">
                  <div class="card-body">
                    <div class="row no-gutters align-items-center">
                      <div class="col mr-2">
                        <div class="text-xs font-weight-bold text-warning text-uppercase mb-1">Conversions</div>
                        <div class="h5 mb-0 font-weight-bold text-gray-800">{{ formatNumber(metrics.conversions) }}</div>
                        <div class="text-xs text-success">
                          <i class="fas fa-arrow-up"></i> {{ metrics.conversionsChange }}% vs previous period
                        </div>
                      </div>
                      <div class="col-auto">
                        <i class="fas fa-chart-line fa-2x text-gray-300"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Performance Ratios -->
            <div class="row mb-4">
              <div class="col-lg-4 mb-3">
                <div class="card">
                  <div class="card-header">
                    <h6 class="m-0 font-weight-bold text-primary">Click-Through Rate (CTR)</h6>
                  </div>
                  <div class="card-body text-center">
                    <div class="h4 mb-0 text-gray-800">{{ metrics.ctr }}%</div>
                    <div class="text-xs text-muted">{{ formatNumber(metrics.clicks) }} clicks / {{ formatNumber(metrics.impressions) }} impressions</div>
                  </div>
                </div>
              </div>
              
              <div class="col-lg-4 mb-3">
                <div class="card">
                  <div class="card-header">
                    <h6 class="m-0 font-weight-bold text-success">Conversion Rate</h6>
                  </div>
                  <div class="card-body text-center">
                    <div class="h4 mb-0 text-gray-800">{{ metrics.conversionRate }}%</div>
                    <div class="text-xs text-muted">{{ formatNumber(metrics.conversions) }} conversions / {{ formatNumber(metrics.clicks) }} clicks</div>
                  </div>
                </div>
              </div>
              
              <div class="col-lg-4 mb-3">
                <div class="card">
                  <div class="card-header">
                    <h6 class="m-0 font-weight-bold text-info">Cost Per Click (CPC)</h6>
                  </div>
                  <div class="card-body text-center">
                    <div class="h4 mb-0 text-gray-800">${{ metrics.cpc }}</div>
                    <div class="text-xs text-muted">${{ formatNumber(metrics.totalSpend) }} spend / {{ formatNumber(metrics.clicks) }} clicks</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Campaign Performance Table -->
            <div class="card mb-4">
              <div class="card-header">
                <h6 class="m-0 font-weight-bold text-primary">Top Performing Campaigns</h6>
              </div>
              <div class="card-body">
                <div class="table-responsive">
                  <table class="table table-bordered">
                    <thead>
                      <tr>
                        <th>Campaign Name</th>
                        <th>Spend</th>
                        <th>Impressions</th>
                        <th>Clicks</th>
                        <th>CTR</th>
                        <th>Conversions</th>
                        <th>CPC</th>
                        <th>ROAS</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="campaign in metrics.topCampaigns" :key="campaign.id">
                        <td>{{ campaign.name }}</td>
                        <td>${{ formatNumber(campaign.spend) }}</td>
                        <td>{{ formatNumber(campaign.impressions) }}</td>
                        <td>{{ formatNumber(campaign.clicks) }}</td>
                        <td>{{ campaign.ctr }}%</td>
                        <td>{{ formatNumber(campaign.conversions) }}</td>
                        <td>${{ campaign.cpc }}</td>
                        <td>{{ campaign.roas }}x</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <!-- Audience Insights -->
            <div class="row">
              <div class="col-lg-6 mb-3">
                <div class="card">
                  <div class="card-header">
                    <h6 class="m-0 font-weight-bold text-primary">Top Demographics</h6>
                  </div>
                  <div class="card-body">
                    <div v-for="demo in metrics.demographics" :key="demo.segment" class="d-flex justify-content-between align-items-center mb-2">
                      <span>{{ demo.segment }}</span>
                      <div>
                        <span class="badge bg-primary">{{ demo.percentage }}%</span>
                        <small class="text-muted ms-2">${{ formatNumber(demo.spend) }}</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div class="col-lg-6 mb-3">
                <div class="card">
                  <div class="card-header">
                    <h6 class="m-0 font-weight-bold text-success">Device Performance</h6>
                  </div>
                  <div class="card-body">
                    <div v-for="device in metrics.devices" :key="device.type" class="d-flex justify-content-between align-items-center mb-2">
                      <span><i :class="getDeviceIcon(device.type)" class="me-2"></i>{{ device.type }}</span>
                      <div>
                        <span class="badge bg-success">{{ device.conversionRate }}%</span>
                        <small class="text-muted ms-2">{{ formatNumber(device.conversions) }} conv.</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Error State -->
          <div v-if="error" class="alert alert-danger">
            <h6><i class="fas fa-exclamation-triangle me-2"></i>Error Loading Metrics</h6>
            <p class="mb-2">{{ error }}</p>
            <button class="btn btn-outline-danger btn-sm" @click="loadMetrics">
              Try Again
            </button>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
          <button type="button" class="btn btn-primary" @click="exportMetrics">
            <i class="fas fa-download me-2"></i>Export Report
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface Campaign {
  id: string
  name: string
  spend: number
  impressions: number
  clicks: number
  ctr: number
  conversions: number
  cpc: number
  roas: number
}

interface Demographic {
  segment: string
  percentage: number
  spend: number
}

interface Device {
  type: string
  conversionRate: number
  conversions: number
}

interface PlatformMetrics {
  totalSpend: number
  spendChange: number
  impressions: number
  impressionsChange: number
  clicks: number
  clicksChange: number
  conversions: number
  conversionsChange: number
  ctr: number
  conversionRate: number
  cpc: number
  topCampaigns: Campaign[]
  demographics: Demographic[]
  devices: Device[]
}

const props = defineProps<{
  platform?: string
  platformName?: string
  platformIcon?: string
  platformColor?: string
}>()

const emit = defineEmits<{
  exportMetrics: [platform: string, dateRange: string]
}>()

const isLoading = ref(false)
const metrics = ref<PlatformMetrics | null>(null)
const selectedDateRange = ref('30d')
const customStartDate = ref('')
const customEndDate = ref('')
const error = ref('')

const loadMetrics = async () => {
  isLoading.value = true
  error.value = ''
  
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // Mock data
    metrics.value = {
      totalSpend: 25420.75,
      spendChange: 12.5,
      impressions: 3650000,
      impressionsChange: 8.3,
      clicks: 18750,
      clicksChange: 15.2,
      conversions: 1250,
      conversionsChange: 22.1,
      ctr: 0.51,
      conversionRate: 6.67,
      cpc: 1.36,
      topCampaigns: [
        {
          id: 'camp_1',
          name: 'Lead Generation Campaign',
          spend: 8500,
          impressions: 1200000,
          clicks: 6200,
          ctr: 0.52,
          conversions: 420,
          cpc: 1.37,
          roas: 4.2
        },
        {
          id: 'camp_2',
          name: 'Brand Awareness Campaign',
          spend: 6200,
          impressions: 980000,
          clicks: 4800,
          ctr: 0.49,
          conversions: 310,
          cpc: 1.29,
          roas: 3.8
        },
        {
          id: 'camp_3',
          name: 'Retargeting Campaign',
          spend: 4100,
          impressions: 650000,
          clicks: 3500,
          ctr: 0.54,
          conversions: 280,
          cpc: 1.17,
          roas: 5.1
        }
      ],
      demographics: [
        { segment: 'Ages 25-34', percentage: 35, spend: 8897 },
        { segment: 'Ages 35-44', percentage: 28, spend: 7118 },
        { segment: 'Ages 45-54', percentage: 22, spend: 5593 },
        { segment: 'Ages 18-24', percentage: 15, spend: 3813 }
      ],
      devices: [
        { type: 'Mobile', conversionRate: 7.2, conversions: 750 },
        { type: 'Desktop', conversionRate: 6.1, conversions: 380 },
        { type: 'Tablet', conversionRate: 5.8, conversions: 120 }
      ]
    }
  } catch (err) {
    error.value = 'Failed to load metrics. Please try again.'
  } finally {
    isLoading.value = false
  }
}

const formatNumber = (num: number) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toLocaleString()
}

const getDeviceIcon = (deviceType: string) => {
  const icons = {
    Mobile: 'fas fa-mobile-alt',
    Desktop: 'fas fa-desktop',
    Tablet: 'fas fa-tablet-alt'
  }
  return icons[deviceType as keyof typeof icons] || 'fas fa-device'
}

const exportMetrics = () => {
  emit('exportMetrics', props.platform || 'unknown', selectedDateRange.value)
}

onMounted(() => {
  loadMetrics()
})
</script>

<style scoped>
.border-left-primary {
  border-left: 0.25rem solid #4e73df !important;
}

.border-left-success {
  border-left: 0.25rem solid #1cc88a !important;
}

.border-left-info {
  border-left: 0.25rem solid #36b9cc !important;
}

.border-left-warning {
  border-left: 0.25rem solid #f6c23e !important;
}

.text-xs {
  font-size: 0.7rem;
}

.font-weight-bold {
  font-weight: 700 !important;
}

.text-gray-800 {
  color: #5a5c69 !important;
}

.text-gray-300 {
  color: #dddfeb !important;
}

.text-primary {
  color: #4e73df !important;
}

.text-success {
  color: #1cc88a !important;
}

.text-info {
  color: #36b9cc !important;
}

.text-warning {
  color: #f6c23e !important;
}

.card {
  border: 1px solid #e3e6f0;
  border-radius: 0.35rem;
}

.card-header {
  background-color: #f8f9fc;
  border-bottom: 1px solid #e3e6f0;
}

.table {
  font-size: 0.875rem;
}

.table th {
  background-color: #f8f9fc;
  border-color: #e3e6f0;
  font-weight: 600;
}

.badge {
  font-size: 0.75rem;
}

.spinner-border {
  width: 3rem;
  height: 3rem;
}

.alert {
  border-radius: 0.35rem;
}
</style>


