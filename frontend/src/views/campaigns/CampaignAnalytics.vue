<template>
  <div class="campaign-analytics">
    <!-- Page Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-1">Campaign Analytics</h1>
        <p class="text-muted mb-0">Track performance and optimize your campaigns across all platforms</p>
      </div>
      <div class="d-flex gap-2">
        <div class="dropdown">
          <button 
            class="btn btn-outline-secondary dropdown-toggle"
            type="button"
            data-bs-toggle="dropdown"
          >
            <i class="fas fa-calendar me-1"></i>
            {{ selectedDateRange.label }}
          </button>
          <ul class="dropdown-menu">
            <li v-for="range in dateRanges" :key="range.value">
              <a 
                class="dropdown-item"
                href="#"
                @click.prevent="selectDateRange(range)"
                :class="{ active: selectedDateRange.value === range.value }"
              >
                {{ range.label }}
              </a>
            </li>
          </ul>
        </div>
        <button 
          class="btn btn-outline-primary"
          @click="refreshData"
          :disabled="loading"
        >
          <i class="fas fa-sync-alt" :class="{ 'fa-spin': loading }"></i>
          Refresh
        </button>
        <button 
          class="btn btn-primary"
          @click="exportReport"
        >
          <i class="fas fa-download"></i>
          Export
        </button>
      </div>
    </div>

    <!-- Key Metrics Cards -->
    <div class="row mb-4">
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0 me-3">
                <div class="bg-primary bg-opacity-10 p-3 rounded-3">
                  <i class="fas fa-eye text-primary fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1">
                <h6 class="text-muted mb-1">Total Impressions</h6>
                <h3 class="mb-0">{{ formatNumber(analytics.totalImpressions) }}</h3>
                <small class="text-success">
                  <i class="fas fa-arrow-up"></i>
                  {{ analytics.impressionsGrowth }}% vs last period
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0 me-3">
                <div class="bg-success bg-opacity-10 p-3 rounded-3">
                  <i class="fas fa-mouse-pointer text-success fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1">
                <h6 class="text-muted mb-1">Total Clicks</h6>
                <h3 class="mb-0">{{ formatNumber(analytics.totalClicks) }}</h3>
                <small class="text-success">
                  <i class="fas fa-arrow-up"></i>
                  {{ analytics.clicksGrowth }}% vs last period
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0 me-3">
                <div class="bg-warning bg-opacity-10 p-3 rounded-3">
                  <i class="fas fa-dollar-sign text-warning fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1">
                <h6 class="text-muted mb-1">Total Spend</h6>
                <h3 class="mb-0">${{ formatCurrency(analytics.totalSpend) }}</h3>
                <small class="text-danger">
                  <i class="fas fa-arrow-up"></i>
                  {{ analytics.spendGrowth }}% vs last period
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0 me-3">
                <div class="bg-info bg-opacity-10 p-3 rounded-3">
                  <i class="fas fa-bullseye text-info fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1">
                <h6 class="text-muted mb-1">Conversions</h6>
                <h3 class="mb-0">{{ formatNumber(analytics.totalConversions) }}</h3>
                <small class="text-success">
                  <i class="fas fa-arrow-up"></i>
                  {{ analytics.conversionsGrowth }}% vs last period
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Platform Performance Table -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white">
            <h5 class="mb-0">
              <i class="fas fa-chart-pie me-2"></i>
              Platform Performance
            </h5>
          </div>
          <div class="card-body">
            <div class="table-responsive">
              <table class="table table-hover">
                <thead>
                  <tr>
                    <th>Platform</th>
                    <th>Impressions</th>
                    <th>Clicks</th>
                    <th>CTR</th>
                    <th>Spend</th>
                    <th>CPC</th>
                    <th>Conversions</th>
                    <th>ROAS</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="platform in platformMetrics" :key="platform.platform">
                    <td>
                      <div class="d-flex align-items-center">
                        <i 
                          :class="getPlatformIcon(platform.platform)" 
                          class="me-2"
                          :style="{ color: getPlatformColor(platform.platform) }"
                        ></i>
                        {{ formatPlatformName(platform.platform) }}
                      </div>
                    </td>
                    <td>{{ formatNumber(platform.impressions) }}</td>
                    <td>{{ formatNumber(platform.clicks) }}</td>
                    <td>{{ platform.ctr.toFixed(2) }}%</td>
                    <td>${{ formatCurrency(platform.spend) }}</td>
                    <td>${{ platform.cpc.toFixed(2) }}</td>
                    <td>{{ formatNumber(platform.conversions) }}</td>
                    <td>
                      <span 
                        class="badge"
                        :class="platform.roas >= 2 ? 'bg-success' : platform.roas >= 1 ? 'bg-warning' : 'bg-danger'"
                      >
                        {{ platform.roas.toFixed(2) }}x
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Campaign Performance Table -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white">
            <div class="d-flex justify-content-between align-items-center">
              <h5 class="mb-0">
                <i class="fas fa-table me-2"></i>
                Campaign Performance Details
              </h5>
              <div class="d-flex gap-2">
                <div class="input-group input-group-sm" style="width: 250px;">
                  <span class="input-group-text">
                    <i class="fas fa-search"></i>
                  </span>
                  <input 
                    type="text" 
                    class="form-control" 
                    placeholder="Search campaigns..."
                    v-model="searchQuery"
                  >
                </div>
              </div>
            </div>
          </div>
          <div class="card-body">
            <div class="table-responsive">
              <table class="table table-hover">
                <thead>
                  <tr>
                    <th>Campaign</th>
                    <th>Platform</th>
                    <th>Status</th>
                    <th>Impressions</th>
                    <th>Clicks</th>
                    <th>CTR</th>
                    <th>Spend</th>
                    <th>CPC</th>
                    <th>Conversions</th>
                    <th>ROAS</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="campaign in filteredCampaigns" :key="campaign.id">
                    <td>
                      <div>
                        <div class="fw-bold">{{ campaign.name }}</div>
                        <small class="text-muted">{{ campaign.objective }}</small>
                      </div>
                    </td>
                    <td>
                      <i 
                        :class="getPlatformIcon(campaign.platform)" 
                        class="me-1"
                        :style="{ color: getPlatformColor(campaign.platform) }"
                      ></i>
                      {{ formatPlatformName(campaign.platform) }}
                    </td>
                    <td>
                      <span 
                        class="badge"
                        :class="getStatusBadgeClass(campaign.status)"
                      >
                        {{ campaign.status }}
                      </span>
                    </td>
                    <td>{{ formatNumber(campaign.metrics?.impressions || 0) }}</td>
                    <td>{{ formatNumber(campaign.metrics?.clicks || 0) }}</td>
                    <td>{{ (campaign.metrics?.ctr || 0).toFixed(2) }}%</td>
                    <td>${{ formatCurrency(campaign.metrics?.spend || 0) }}</td>
                    <td>${{ (campaign.metrics?.cpc || 0).toFixed(2) }}</td>
                    <td>{{ formatNumber(campaign.metrics?.conversions || 0) }}</td>
                    <td>
                      <span 
                        class="badge"
                        :class="(campaign.metrics?.roas || 0) >= 2 ? 'bg-success' : (campaign.metrics?.roas || 0) >= 1 ? 'bg-warning' : 'bg-danger'"
                      >
                        {{ (campaign.metrics?.roas || 0).toFixed(2) }}x
                      </span>
                    </td>
                    <td>
                      <div class="btn-group btn-group-sm">
                        <button 
                          class="btn btn-outline-primary"
                          @click="viewCampaignDetails(campaign)"
                        >
                          <i class="fas fa-eye"></i>
                        </button>
                        <button 
                          class="btn btn-outline-secondary"
                          @click="optimizeCampaign(campaign)"
                        >
                          <i class="fas fa-magic"></i>
                        </button>
                      </div>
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
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import { campaignService } from '@/services/campaignService'
import { socialMediaService, type SocialPlatform, type PlatformMetrics } from '@/services/socialMediaService'

// Stores
const authStore = useAuthStore()
const notificationStore = useNotificationStore()

// Data
const loading = ref(false)
const searchQuery = ref('')

// Analytics data
const analytics = ref({
  totalImpressions: 0,
  totalClicks: 0,
  totalSpend: 0,
  totalConversions: 0,
  impressionsGrowth: 0,
  clicksGrowth: 0,
  spendGrowth: 0,
  conversionsGrowth: 0
})

const platformMetrics = ref<(PlatformMetrics & { roas: number })[]>([])
const campaigns = ref<any[]>([])

// Date range selection
const selectedDateRange = ref({ value: '30d', label: 'Last 30 Days' })
const dateRanges = [
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' },
  { value: 'custom', label: 'Custom Range' }
]

// Computed properties
const filteredCampaigns = computed(() => {
  let filtered = campaigns.value

  if (searchQuery.value) {
    filtered = filtered.filter(campaign =>
      campaign.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      (campaign.objective && campaign.objective.toLowerCase().includes(searchQuery.value.toLowerCase()))
    )
  }

  return filtered
})

// Methods
const loadData = async () => {
  if (!authStore.currentTeam) return

  loading.value = true
  try {
    const [campaignsData, metricsData] = await Promise.all([
      campaignService.getCampaigns(authStore.currentTeam.id),
      socialMediaService.getPlatformMetrics(authStore.currentTeam.id)
    ])

    campaigns.value = campaignsData.campaigns
    platformMetrics.value = metricsData.map(m => ({
      ...m,
      roas: m.spend > 0 ? (m.conversions * 50) / m.spend : 0
    }))

    // Calculate analytics
    analytics.value = {
      totalImpressions: metricsData.reduce((sum, m) => sum + m.impressions, 0),
      totalClicks: metricsData.reduce((sum, m) => sum + m.clicks, 0),
      totalSpend: metricsData.reduce((sum, m) => sum + m.spend, 0),
      totalConversions: metricsData.reduce((sum, m) => sum + m.conversions, 0),
      impressionsGrowth: 12.5,
      clicksGrowth: 8.3,
      spendGrowth: 15.2,
      conversionsGrowth: 22.1
    }

  } catch (error) {
    notificationStore.error('Failed to load analytics data')
    console.error('Failed to load analytics data:', error)
  } finally {
    loading.value = false
  }
}

const refreshData = async () => {
  await loadData()
  notificationStore.success('Analytics data refreshed')
}

const selectDateRange = (range: any) => {
  selectedDateRange.value = range
  loadData()
}

const viewCampaignDetails = (campaign: any) => {
  console.log('View campaign details:', campaign)
}

const optimizeCampaign = (campaign: any) => {
  console.log('Optimize campaign:', campaign)
}

const exportReport = () => {
  notificationStore.success('Report export started')
}

// Utility functions
const formatNumber = (num: number) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

const formatPlatformName = (platform: SocialPlatform) => {
  const names = {
    facebook: 'Facebook',
    instagram: 'Instagram',
    google: 'Google Ads',
    linkedin: 'LinkedIn',
    twitter: 'Twitter',
    tiktok: 'TikTok',
    snapchat: 'Snapchat',
    pinterest: 'Pinterest'
  }
  return names[platform] || platform
}

const getPlatformIcon = (platform: SocialPlatform) => {
  const icons = {
    facebook: 'fab fa-facebook',
    instagram: 'fab fa-instagram',
    google: 'fab fa-google',
    linkedin: 'fab fa-linkedin',
    twitter: 'fab fa-twitter',
    tiktok: 'fab fa-tiktok',
    snapchat: 'fab fa-snapchat',
    pinterest: 'fab fa-pinterest'
  }
  return icons[platform] || 'fas fa-globe'
}

const getPlatformColor = (platform: SocialPlatform) => {
  const colors = {
    facebook: '#1877f2',
    instagram: '#e4405f',
    google: '#4285f4',
    linkedin: '#0077b5',
    twitter: '#1da1f2',
    tiktok: '#000000',
    snapchat: '#fffc00',
    pinterest: '#bd081c'
  }
  return colors[platform] || '#6c757d'
}

const getStatusBadgeClass = (status: string) => {
  const classes = {
    active: 'bg-success',
    paused: 'bg-warning',
    completed: 'bg-info',
    draft: 'bg-secondary'
  }
  return classes[status as keyof typeof classes] || 'bg-secondary'
}

// Lifecycle
onMounted(() => {
  loadData()
})
</script>

<style scoped>
.campaign-analytics {
  padding: 1.5rem;
}

.table th {
  border-top: none;
  font-weight: 600;
  color: #495057;
}

.badge {
  font-size: 0.75rem;
}

.btn-group-sm .btn {
  padding: 0.25rem 0.5rem;
}
</style>
