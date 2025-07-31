<template>
  <div class="campaign-analytics-container">
    <div class="page-header">
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Campaign Analytics</h1>
          <p class="text-gray-600 mt-2">Monitor campaign performance and key metrics</p>
        </div>
        <div class="flex space-x-3">
          <select
            v-model="selectedTimeRange"
            @change="updateTimeRange"
            class="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          <button
            @click="exportReport"
            class="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
          >
            Export Report
          </button>
        </div>
      </div>
    </div>

    <!-- Key Metrics Cards -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Total Spend</p>
            <p class="text-2xl font-semibold text-gray-900">${{ metrics.totalSpend.toLocaleString() }}</p>
            <p class="text-sm text-green-600 mt-1">+{{ metrics.spendGrowth }}% vs last period</p>
          </div>
          <div class="p-2 bg-blue-100 rounded-lg">
            <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Impressions</p>
            <p class="text-2xl font-semibold text-gray-900">{{ metrics.impressions.toLocaleString() }}</p>
            <p class="text-sm text-green-600 mt-1">+{{ metrics.impressionsGrowth }}% vs last period</p>
          </div>
          <div class="p-2 bg-green-100 rounded-lg">
            <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Clicks</p>
            <p class="text-2xl font-semibold text-gray-900">{{ metrics.clicks.toLocaleString() }}</p>
            <p class="text-sm text-red-600 mt-1">{{ metrics.clicksGrowth }}% vs last period</p>
          </div>
          <div class="p-2 bg-purple-100 rounded-lg">
            <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
            </svg>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-gray-600">Conversions</p>
            <p class="text-2xl font-semibold text-gray-900">{{ metrics.conversions.toLocaleString() }}</p>
            <p class="text-sm text-green-600 mt-1">+{{ metrics.conversionsGrowth }}% vs last period</p>
          </div>
          <div class="p-2 bg-yellow-100 rounded-lg">
            <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- Performance Chart -->
    <div class="bg-white rounded-lg shadow-sm border p-6 mt-6">
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-semibold text-gray-900">Performance Trends</h3>
        <div class="flex space-x-2">
          <button
            v-for="metric in chartMetrics"
            :key="metric.key"
            @click="selectedChartMetric = metric.key"
            :class="[
              'px-3 py-1 text-sm rounded-md transition-colors',
              selectedChartMetric === metric.key
                ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            ]"
          >
            {{ metric.label }}
          </button>
        </div>
      </div>
      <div class="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
        <!-- TODO: Integrate with a charting library like Chart.js or D3.js -->
        <p class="text-gray-500">Chart visualization will be implemented here</p>
      </div>
    </div>

    <!-- Platform Performance -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Performance by Platform</h3>
        <div class="space-y-4">
          <div
            v-for="platform in platformPerformance"
            :key="platform.name"
            class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
          >
            <div class="flex items-center">
              <img :src="getPlatformIcon(platform.name)" :alt="platform.name" class="w-6 h-6 mr-3" />
              <div>
                <p class="font-medium text-gray-900 capitalize">{{ platform.name }}</p>
                <p class="text-sm text-gray-600">{{ platform.campaigns }} campaigns</p>
              </div>
            </div>
            <div class="text-right">
              <p class="font-semibold text-gray-900">${{ platform.spend.toLocaleString() }}</p>
              <p class="text-sm text-gray-600">{{ platform.roas }}x ROAS</p>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow-sm border p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Top Performing Campaigns</h3>
        <div class="space-y-4">
          <div
            v-for="campaign in topCampaigns"
            :key="campaign.id"
            class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
          >
            <div>
              <p class="font-medium text-gray-900">{{ campaign.name }}</p>
              <p class="text-sm text-gray-600">{{ campaign.agency }}</p>
            </div>
            <div class="text-right">
              <p class="font-semibold text-gray-900">{{ campaign.roas }}x ROAS</p>
              <p class="text-sm text-gray-600">${{ campaign.spend.toLocaleString() }} spend</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Detailed Analytics Table -->
    <div class="bg-white rounded-lg shadow-sm border mt-6 overflow-hidden">
      <div class="px-6 py-4 border-b border-gray-200">
        <h3 class="text-lg font-semibold text-gray-900">Campaign Performance Details</h3>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Campaign
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Platform
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Impressions
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Clicks
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                CTR
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                CPC
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Conversions
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ROAS
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="campaign in campaignAnalytics"
              :key="campaign.id"
              class="hover:bg-gray-50"
            >
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">{{ campaign.name }}</div>
                <div class="text-sm text-gray-500">{{ campaign.agency }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <img :src="getPlatformIcon(campaign.platform)" :alt="campaign.platform" class="w-5 h-5 mr-2" />
                  <span class="text-sm text-gray-900 capitalize">{{ campaign.platform }}</span>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ campaign.impressions.toLocaleString() }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ campaign.clicks.toLocaleString() }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ campaign.ctr }}%
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                ${{ campaign.cpc }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ campaign.conversions.toLocaleString() }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="[
                    'text-sm font-medium',
                    campaign.roas >= 3 ? 'text-green-600' : campaign.roas >= 2 ? 'text-yellow-600' : 'text-red-600'
                  ]"
                >
                  {{ campaign.roas }}x
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'

interface CampaignAnalytics {
  id: string
  name: string
  agency: string
  platform: string
  impressions: number
  clicks: number
  ctr: number
  cpc: number
  conversions: number
  spend: number
  revenue: number
  roas: number
}

interface PlatformPerformance {
  name: string
  campaigns: number
  spend: number
  revenue: number
  roas: number
}

const selectedTimeRange = ref('30d')
const selectedChartMetric = ref('spend')

const chartMetrics = [
  { key: 'spend', label: 'Spend' },
  { key: 'impressions', label: 'Impressions' },
  { key: 'clicks', label: 'Clicks' },
  { key: 'conversions', label: 'Conversions' }
]

const metrics = reactive({
  totalSpend: 125000,
  spendGrowth: 12.5,
  impressions: 2500000,
  impressionsGrowth: 8.3,
  clicks: 75000,
  clicksGrowth: -2.1,
  conversions: 3500,
  conversionsGrowth: 15.7
})

const platformPerformance = ref<PlatformPerformance[]>([])
const topCampaigns = ref<CampaignAnalytics[]>([])
const campaignAnalytics = ref<CampaignAnalytics[]>([])

const loadAnalytics = async () => {
  // TODO: Implement API call to load analytics data
  platformPerformance.value = [
    {
      name: 'facebook',
      campaigns: 15,
      spend: 65000,
      revenue: 195000,
      roas: 3.0
    },
    {
      name: 'google',
      campaigns: 12,
      spend: 45000,
      revenue: 157500,
      roas: 3.5
    },
    {
      name: 'tiktok',
      campaigns: 8,
      spend: 15000,
      revenue: 37500,
      roas: 2.5
    }
  ]

  topCampaigns.value = [
    {
      id: '1',
      name: 'Summer Sale 2024',
      agency: 'Digital Marketing Pro',
      platform: 'facebook',
      impressions: 500000,
      clicks: 15000,
      ctr: 3.0,
      cpc: 1.25,
      conversions: 750,
      spend: 18750,
      revenue: 93750,
      roas: 5.0
    },
    {
      id: '2',
      name: 'Product Launch',
      agency: 'Growth Hackers',
      platform: 'google',
      impressions: 300000,
      clicks: 12000,
      ctr: 4.0,
      cpc: 1.50,
      conversions: 600,
      spend: 18000,
      revenue: 72000,
      roas: 4.0
    },
    {
      id: '3',
      name: 'Brand Awareness',
      agency: 'Creative Solutions',
      platform: 'tiktok',
      impressions: 800000,
      clicks: 20000,
      ctr: 2.5,
      cpc: 0.75,
      conversions: 400,
      spend: 15000,
      revenue: 52500,
      roas: 3.5
    }
  ]

  campaignAnalytics.value = [
    ...topCampaigns.value,
    {
      id: '4',
      name: 'Holiday Campaign',
      agency: 'Seasonal Ads Inc',
      platform: 'facebook',
      impressions: 250000,
      clicks: 7500,
      ctr: 3.0,
      cpc: 2.00,
      conversions: 300,
      spend: 15000,
      revenue: 45000,
      roas: 3.0
    },
    {
      id: '5',
      name: 'Mobile App Install',
      agency: 'App Growth Co',
      platform: 'google',
      impressions: 400000,
      clicks: 8000,
      ctr: 2.0,
      cpc: 1.75,
      conversions: 200,
      spend: 14000,
      revenue: 28000,
      roas: 2.0
    }
  ]
}

const getPlatformIcon = (platform: string) => {
  // TODO: Return actual platform icons
  return `/icons/${platform}.svg`
}

const updateTimeRange = () => {
  // TODO: Reload data based on selected time range
  loadAnalytics()
}

const exportReport = () => {
  // TODO: Implement export functionality
  console.log('Exporting analytics report for:', selectedTimeRange.value)
}

onMounted(() => {
  loadAnalytics()
})
</script>

<style scoped>
.campaign-analytics-container {
  padding: 20px;
}
</style>


