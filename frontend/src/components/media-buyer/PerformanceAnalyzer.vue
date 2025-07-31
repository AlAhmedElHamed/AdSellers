<template>
  <div class="performance-analyzer bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
    <!-- Header -->
    <div class="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
        <i class="fas fa-chart-line text-green-500 mr-2"></i>
        Performance Analyzer
      </h3>
      <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
        Analyze and optimize your campaign performance
      </p>
    </div>

    <!-- Main Content -->
    <div class="p-4">
      <!-- Filter Controls -->
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div class="flex flex-wrap items-center gap-3">
          <!-- Campaign Selector -->
          <select
            v-model="selectedCampaign"
            class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
          >
            <option value="all">All Campaigns</option>
            <option v-for="campaign in campaigns" :key="campaign.id" :value="campaign.id">{{ campaign.name }}</option>
          </select>
          
          <!-- Platform Filter -->
          <select
            v-model="selectedPlatform"
            class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
          >
            <option value="all">All Platforms</option>
            <option v-for="platform in platforms" :key="platform.id" :value="platform.id">{{ platform.name }}</option>
          </select>
          
          <!-- Date Range Selector -->
          <div class="relative">
            <button 
              @click="toggleDatePicker"
              class="flex items-center text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
            >
              <i class="fas fa-calendar-alt mr-2"></i>
              {{ formatDateRange(dateRange.start, dateRange.end) }}
              <i class="fas fa-chevron-down ml-2"></i>
            </button>
            <!-- Date Picker Dropdown -->
            <div v-if="showDatePicker" class="absolute z-10 mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-lg p-3 w-64">
              <div class="grid grid-cols-2 gap-2 mb-3">
                <div>
                  <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Start Date</label>
                  <input 
                    type="date" 
                    v-model="dateRange.start" 
                    class="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:text-white"
                  >
                </div>
                <div>
                  <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">End Date</label>
                  <input 
                    type="date" 
                    v-model="dateRange.end" 
                    class="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:text-white"
                  >
                </div>
              </div>
              <div class="flex justify-between">
                <div class="flex space-x-2">
                  <button 
                    @click="setDateRange('last7')"
                    class="text-xs px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                  >Last 7 days</button>
                  <button 
                    @click="setDateRange('last30')"
                    class="text-xs px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                  >Last 30 days</button>
                </div>
                <button 
                  @click="toggleDatePicker"
                  class="text-xs px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded hover:bg-green-200 dark:hover:bg-green-800"
                >Apply</button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Metrics Selector -->
        <div class="relative">
          <button 
            @click="toggleMetricsSelector"
            class="flex items-center text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
          >
            <i class="fas fa-chart-pie mr-2"></i>
            Metrics
            <span class="ml-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 text-xs px-1.5 rounded-full">{{ selectedMetrics.length }}</span>
            <i class="fas fa-chevron-down ml-2"></i>
          </button>
          <!-- Metrics Dropdown -->
          <div v-if="showMetricsSelector" class="absolute right-0 z-10 mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-lg p-3 w-64">
            <div class="mb-2">
              <input 
                type="text" 
                v-model="metricSearch" 
                placeholder="Search metrics"
                class="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:text-white"
              >
            </div>
            <div class="max-h-60 overflow-y-auto">
              <div v-for="category in filteredMetricCategories" :key="category.id" class="mb-2">
                <div class="flex items-center justify-between mb-1">
                  <span class="text-xs font-medium text-gray-700 dark:text-gray-300">{{ category.name }}</span>
                  <button 
                    @click="toggleAllCategoryMetrics(category)"
                    class="text-xs text-green-600 dark:text-green-400 hover:underline"
                  >
                    {{ allCategoryMetricsSelected(category) ? 'Deselect All' : 'Select All' }}
                  </button>
                </div>
                <div class="space-y-1 pl-2">
                  <label v-for="metric in category.metrics" :key="metric.id" class="flex items-center text-xs">
                    <input 
                      type="checkbox" 
                      v-model="selectedMetrics" 
                      :value="metric.id"
                      class="form-checkbox text-green-600 rounded"
                    >
                    <span class="ml-2 text-gray-600 dark:text-gray-400">{{ metric.name }}</span>
                  </label>
                </div>
              </div>
            </div>
            <div class="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700 flex justify-between">
              <button 
                @click="resetMetrics"
                class="text-xs text-gray-600 dark:text-gray-400 hover:underline"
              >Reset</button>
              <button 
                @click="toggleMetricsSelector"
                class="text-xs px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded hover:bg-green-200 dark:hover:bg-green-800"
              >Apply</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Performance Overview -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div 
          v-for="metric in highlightedMetrics" 
          :key="metric.id"
          class="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg"
        >
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ metric.name }}</span>
            <i :class="[metric.icon, metric.iconColor]"></i>
          </div>
          <div class="mt-2 flex items-baseline">
            <span class="text-2xl font-semibold text-gray-800 dark:text-white">{{ formatMetricValue(metric.value, metric.format) }}</span>
            <span 
              :class="[
                'ml-2 text-xs font-medium',
                metric.change >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              ]"
            >
              <i :class="metric.change >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
              {{ Math.abs(metric.change) }}%
            </span>
          </div>
          <div class="mt-1 text-xs text-gray-500 dark:text-gray-400">vs. previous period</div>
        </div>
      </div>

      <!-- Performance Chart -->
      <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-6">
        <div class="flex items-center justify-between mb-4">
          <h4 class="text-md font-medium text-gray-700 dark:text-gray-300">Performance Trends</h4>
          <div class="flex space-x-2">
            <button 
              v-for="interval in chartIntervals" 
              :key="interval.value"
              @click="chartInterval = interval.value"
              :class="[
                'text-xs px-2 py-1 rounded',
                chartInterval === interval.value
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              ]"
            >
              {{ interval.label }}
            </button>
          </div>
        </div>
        <div class="h-64 w-full">
          <!-- Chart Placeholder - In a real app, this would be a chart component -->
          <div class="w-full h-full bg-gray-50 dark:bg-gray-900 rounded-lg flex items-center justify-center">
            <p class="text-gray-500 dark:text-gray-400 text-sm">[Performance Chart Visualization]</p>
          </div>
        </div>
      </div>

      <!-- Performance Breakdown -->
      <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-6">
        <div class="flex items-center justify-between mb-4">
          <h4 class="text-md font-medium text-gray-700 dark:text-gray-300">Performance Breakdown</h4>
          <div class="flex space-x-2">
            <button 
              v-for="view in breakdownViews" 
              :key="view.value"
              @click="breakdownView = view.value"
              :class="[
                'text-xs px-2 py-1 rounded',
                breakdownView === view.value
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              ]"
            >
              {{ view.label }}
            </button>
          </div>
        </div>
        
        <!-- Platform Breakdown -->
        <div v-if="breakdownView === 'platform'" class="space-y-4">
          <div v-for="platform in platformPerformance" :key="platform.id" class="border border-gray-200 dark:border-gray-700 rounded-lg p-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <img :src="`/assets/platforms/${platform.id}.svg`" :alt="platform.name" class="h-6 w-6 mr-2">
                <span class="font-medium text-gray-800 dark:text-white">{{ platform.name }}</span>
              </div>
              <div class="text-sm font-medium text-gray-700 dark:text-gray-300">
                {{ formatCurrency(platform.spend) }} spent
              </div>
            </div>
            <div class="mt-3 grid grid-cols-3 gap-4">
              <div>
                <div class="text-xs text-gray-500 dark:text-gray-400">Impressions</div>
                <div class="text-sm font-medium text-gray-800 dark:text-white">{{ formatNumber(platform.impressions) }}</div>
              </div>
              <div>
                <div class="text-xs text-gray-500 dark:text-gray-400">Clicks</div>
                <div class="text-sm font-medium text-gray-800 dark:text-white">{{ formatNumber(platform.clicks) }}</div>
              </div>
              <div>
                <div class="text-xs text-gray-500 dark:text-gray-400">CTR</div>
                <div class="text-sm font-medium text-gray-800 dark:text-white">{{ (platform.clicks / platform.impressions * 100).toFixed(2) }}%</div>
              </div>
              <div>
                <div class="text-xs text-gray-500 dark:text-gray-400">CPC</div>
                <div class="text-sm font-medium text-gray-800 dark:text-white">{{ formatCurrency(platform.spend / platform.clicks) }}</div>
              </div>
              <div>
                <div class="text-xs text-gray-500 dark:text-gray-400">Conversions</div>
                <div class="text-sm font-medium text-gray-800 dark:text-white">{{ formatNumber(platform.conversions) }}</div>
              </div>
              <div>
                <div class="text-xs text-gray-500 dark:text-gray-400">Conv. Rate</div>
                <div class="text-sm font-medium text-gray-800 dark:text-white">{{ (platform.conversions / platform.clicks * 100).toFixed(2) }}%</div>
              </div>
            </div>
            <div class="mt-3">
              <div class="text-xs text-gray-500 dark:text-gray-400 mb-1">Performance</div>
              <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                <div 
                  class="bg-green-600 h-2.5 rounded-full" 
                  :style="{ width: `${platform.performanceScore}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Campaign Breakdown -->
        <div v-if="breakdownView === 'campaign'" class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead class="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Campaign</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Spend</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Impressions</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Clicks</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">CTR</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">CPC</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Conversions</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Conv. Rate</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">ROAS</th>
              </tr>
            </thead>
            <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              <tr v-for="campaign in campaignPerformance" :key="campaign.id">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <div class="flex-shrink-0 h-8 w-8 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                      <i class="fas fa-ad text-green-600 dark:text-green-400"></i>
                    </div>
                    <div class="ml-4">
                      <div class="text-sm font-medium text-gray-900 dark:text-white">{{ campaign.name }}</div>
                      <div class="text-xs text-gray-500 dark:text-gray-400">{{ campaign.objective }}</div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ formatCurrency(campaign.spend) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ formatNumber(campaign.impressions) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ formatNumber(campaign.clicks) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ (campaign.clicks / campaign.impressions * 100).toFixed(2) }}%</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ formatCurrency(campaign.spend / campaign.clicks) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ formatNumber(campaign.conversions) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ (campaign.conversions / campaign.clicks * 100).toFixed(2) }}%</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    :class="[
                      'px-2 inline-flex text-xs leading-5 font-semibold rounded-full',
                      campaign.roas >= 2 ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 
                      campaign.roas >= 1 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' : 
                      'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    ]"
                  >
                    {{ campaign.roas.toFixed(2) }}x
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- Ad Set Breakdown -->
        <div v-if="breakdownView === 'adset'" class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead class="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Ad Set</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Campaign</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Platform</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Spend</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Impressions</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">CTR</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">CPC</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Conv. Rate</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              <tr v-for="adset in adSetPerformance" :key="adset.id">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-900 dark:text-white">{{ adset.name }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ adset.campaign }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center text-sm text-gray-900 dark:text-white">
                    <img :src="`/assets/platforms/${adset.platform}.svg`" :alt="adset.platform" class="h-4 w-4 mr-1">
                    {{ capitalize(adset.platform) }}
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ formatCurrency(adset.spend) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ formatNumber(adset.impressions) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ adset.ctr.toFixed(2) }}%</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ formatCurrency(adset.cpc) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ adset.convRate.toFixed(2) }}%</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    :class="[
                      'px-2 inline-flex text-xs leading-5 font-semibold rounded-full',
                      adset.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 
                      adset.status === 'paused' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' : 
                      'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    ]"
                  >
                    {{ capitalize(adset.status) }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Optimization Recommendations -->
      <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
        <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-4">Optimization Recommendations</h4>
        <div class="space-y-4">
          <div v-for="(recommendation, index) in recommendations" :key="index" class="border-l-4 p-3 rounded-r-lg" :class="recommendationClasses[recommendation.priority]">
            <div class="flex items-start">
              <div class="flex-shrink-0 mt-0.5">
                <i :class="[recommendationIcons[recommendation.priority], 'text-lg']"></i>
              </div>
              <div class="ml-3">
                <h5 class="text-sm font-medium">{{ recommendation.title }}</h5>
                <p class="mt-1 text-xs">{{ recommendation.description }}</p>
                <div class="mt-2 flex space-x-2">
                  <button class="text-xs px-2 py-1 rounded bg-white dark:bg-gray-800 border border-current hover:bg-opacity-90 dark:hover:bg-opacity-90">
                    Apply
                  </button>
                  <button class="text-xs px-2 py-1 rounded bg-white dark:bg-gray-800 border border-current hover:bg-opacity-90 dark:hover:bg-opacity-90">
                    Dismiss
                  </button>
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
import { ref, computed } from 'vue'

// Campaigns
const campaigns = [
  { id: 1, name: 'Summer Sale Promotion', objective: 'Conversions' },
  { id: 2, name: 'Brand Awareness Campaign', objective: 'Brand Awareness' },
  { id: 3, name: 'Product Launch', objective: 'Traffic' },
  { id: 4, name: 'Holiday Special', objective: 'Conversions' },
  { id: 5, name: 'Retargeting Campaign', objective: 'Conversions' }
]

// Platforms
const platforms = [
  { id: 'facebook', name: 'Facebook' },
  { id: 'instagram', name: 'Instagram' },
  { id: 'google', name: 'Google' },
  { id: 'tiktok', name: 'TikTok' },
  { id: 'twitter', name: 'Twitter' }
]

// Filters
const selectedCampaign = ref('all')
const selectedPlatform = ref('all')
const dateRange = ref({
  start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days ago
  end: new Date().toISOString().split('T')[0] // today
})
const showDatePicker = ref(false)

const toggleDatePicker = () => {
  showDatePicker.value = !showDatePicker.value
  if (showDatePicker.value) {
    showMetricsSelector.value = false
  }
}

const setDateRange = (range) => {
  const today = new Date()
  const end = today.toISOString().split('T')[0]
  
  let start
  if (range === 'last7') {
    start = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  } else if (range === 'last30') {
    start = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  }
  
  dateRange.value = { start, end }
}

// Metrics Selector
const showMetricsSelector = ref(false)
const metricSearch = ref('')
const selectedMetrics = ref(['impressions', 'clicks', 'ctr', 'cpc', 'conversions', 'conv_rate', 'spend', 'roas'])

const metricCategories = [
  {
    id: 'delivery',
    name: 'Delivery',
    metrics: [
      { id: 'impressions', name: 'Impressions' },
      { id: 'reach', name: 'Reach' },
      { id: 'frequency', name: 'Frequency' },
      { id: 'delivery_rate', name: 'Delivery Rate' }
    ]
  },
  {
    id: 'engagement',
    name: 'Engagement',
    metrics: [
      { id: 'clicks', name: 'Clicks' },
      { id: 'ctr', name: 'Click-Through Rate (CTR)' },
      { id: 'engagement_rate', name: 'Engagement Rate' },
      { id: 'video_views', name: 'Video Views' },
      { id: 'avg_watch_time', name: 'Average Watch Time' }
    ]
  },
  {
    id: 'conversions',
    name: 'Conversions',
    metrics: [
      { id: 'conversions', name: 'Conversions' },
      { id: 'conv_rate', name: 'Conversion Rate' },
      { id: 'cost_per_conversion', name: 'Cost per Conversion' },
      { id: 'leads', name: 'Leads' },
      { id: 'purchases', name: 'Purchases' }
    ]
  },
  {
    id: 'costs',
    name: 'Costs',
    metrics: [
      { id: 'spend', name: 'Spend' },
      { id: 'cpm', name: 'Cost per 1,000 Impressions (CPM)' },
      { id: 'cpc', name: 'Cost per Click (CPC)' },
      { id: 'cpa', name: 'Cost per Acquisition (CPA)' }
    ]
  },
  {
    id: 'revenue',
    name: 'Revenue',
    metrics: [
      { id: 'revenue', name: 'Revenue' },
      { id: 'roas', name: 'Return on Ad Spend (ROAS)' },
      { id: 'profit', name: 'Profit' },
      { id: 'profit_margin', name: 'Profit Margin' }
    ]
  }
]

const filteredMetricCategories = computed(() => {
  if (!metricSearch.value) return metricCategories
  
  const search = metricSearch.value.toLowerCase()
  return metricCategories.map(category => {
    const filteredMetrics = category.metrics.filter(metric => 
      metric.name.toLowerCase().includes(search)
    )
    
    if (filteredMetrics.length === 0) return null
    
    return {
      ...category,
      metrics: filteredMetrics
    }
  }).filter(Boolean)
})

const toggleMetricsSelector = () => {
  showMetricsSelector.value = !showMetricsSelector.value
  if (showMetricsSelector.value) {
    showDatePicker.value = false
  }
}

const allCategoryMetricsSelected = (category) => {
  return category.metrics.every(metric => selectedMetrics.value.includes(metric.id))
}

const toggleAllCategoryMetrics = (category) => {
  const allSelected = allCategoryMetricsSelected(category)
  
  if (allSelected) {
    // Deselect all metrics in this category
    selectedMetrics.value = selectedMetrics.value.filter(id => 
      !category.metrics.some(metric => metric.id === id)
    )
  } else {
    // Select all metrics in this category
    const metricIds = category.metrics.map(metric => metric.id)
    selectedMetrics.value = [...new Set([...selectedMetrics.value, ...metricIds])]
  }
}

const resetMetrics = () => {
  selectedMetrics.value = ['impressions', 'clicks', 'ctr', 'cpc', 'conversions', 'conv_rate', 'spend', 'roas']
}

// Highlighted Metrics
const highlightedMetrics = [
  {
    id: 'spend',
    name: 'Total Spend',
    value: 12458.75,
    format: 'currency',
    change: 12.5,
    icon: 'fas fa-dollar-sign',
    iconColor: 'text-green-500'
  },
  {
    id: 'impressions',
    name: 'Impressions',
    value: 2345678,
    format: 'number',
    change: 8.3,
    icon: 'fas fa-eye',
    iconColor: 'text-blue-500'
  },
  {
    id: 'clicks',
    name: 'Clicks',
    value: 87654,
    format: 'number',
    change: -2.1,
    icon: 'fas fa-mouse-pointer',
    iconColor: 'text-indigo-500'
  },
  {
    id: 'conversions',
    name: 'Conversions',
    value: 3456,
    format: 'number',
    change: 15.7,
    icon: 'fas fa-shopping-cart',
    iconColor: 'text-purple-500'
  }
]

// Chart Controls
const chartInterval = ref('day')
const chartIntervals = [
  { value: 'day', label: 'Daily' },
  { value: 'week', label: 'Weekly' },
  { value: 'month', label: 'Monthly' }
]

// Breakdown Views
const breakdownView = ref('platform')
const breakdownViews = [
  { value: 'platform', label: 'By Platform' },
  { value: 'campaign', label: 'By Campaign' },
  { value: 'adset', label: 'By Ad Set' }
]

// Platform Performance Data
const platformPerformance = [
  {
    id: 'facebook',
    name: 'Facebook',
    spend: 5234.56,
    impressions: 1245678,
    clicks: 45678,
    conversions: 1567,
    performanceScore: 85
  },
  {
    id: 'instagram',
    name: 'Instagram',
    spend: 3456.78,
    impressions: 876543,
    clicks: 32456,
    conversions: 1234,
    performanceScore: 78
  },
  {
    id: 'google',
    name: 'Google',
    spend: 2345.67,
    impressions: 567890,
    clicks: 23456,
    conversions: 987,
    performanceScore: 92
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    spend: 1234.56,
    impressions: 345678,
    clicks: 12345,
    conversions: 456,
    performanceScore: 65
  }
]

// Campaign Performance Data
const campaignPerformance = [
  {
    id: 1,
    name: 'Summer Sale Promotion',
    objective: 'Conversions',
    spend: 4567.89,
    impressions: 987654,
    clicks: 34567,
    conversions: 1234,
    revenue: 15678.90,
    roas: 3.43
  },
  {
    id: 2,
    name: 'Brand Awareness Campaign',
    objective: 'Brand Awareness',
    spend: 2345.67,
    impressions: 1234567,
    clicks: 23456,
    conversions: 345,
    revenue: 3456.78,
    roas: 1.47
  },
  {
    id: 3,
    name: 'Product Launch',
    objective: 'Traffic',
    spend: 3456.78,
    impressions: 876543,
    clicks: 45678,
    conversions: 789,
    revenue: 8765.43,
    roas: 2.54
  },
  {
    id: 4,
    name: 'Holiday Special',
    objective: 'Conversions',
    spend: 1234.56,
    impressions: 456789,
    clicks: 12345,
    conversions: 567,
    revenue: 6789.01,
    roas: 5.50
  },
  {
    id: 5,
    name: 'Retargeting Campaign',
    objective: 'Conversions',
    spend: 987.65,
    impressions: 234567,
    clicks: 9876,
    conversions: 432,
    revenue: 5432.10,
    roas: 5.50
  }
]

// Ad Set Performance Data
const adSetPerformance = [
  {
    id: 101,
    name: 'Summer Sale - Lookalike Audience',
    campaign: 'Summer Sale Promotion',
    platform: 'facebook',
    spend: 2345.67,
    impressions: 567890,
    ctr: 3.45,
    cpc: 1.23,
    convRate: 2.34,
    status: 'active'
  },
  {
    id: 102,
    name: 'Summer Sale - Retargeting',
    campaign: 'Summer Sale Promotion',
    platform: 'facebook',
    spend: 1234.56,
    impressions: 345678,
    ctr: 4.56,
    cpc: 0.89,
    convRate: 3.45,
    status: 'active'
  },
  {
    id: 103,
    name: 'Brand Awareness - Broad Audience',
    campaign: 'Brand Awareness Campaign',
    platform: 'instagram',
    spend: 2345.67,
    impressions: 876543,
    ctr: 2.34,
    cpc: 1.45,
    convRate: 1.23,
    status: 'active'
  },
  {
    id: 104,
    name: 'Product Launch - Interest Targeting',
    campaign: 'Product Launch',
    platform: 'google',
    spend: 1987.65,
    impressions: 456789,
    ctr: 3.21,
    cpc: 1.34,
    convRate: 2.12,
    status: 'paused'
  },
  {
    id: 105,
    name: 'Holiday Special - Previous Customers',
    campaign: 'Holiday Special',
    platform: 'facebook',
    spend: 876.54,
    impressions: 234567,
    ctr: 5.67,
    cpc: 0.76,
    convRate: 4.32,
    status: 'active'
  },
  {
    id: 106,
    name: 'Retargeting - Website Visitors',
    campaign: 'Retargeting Campaign',
    platform: 'google',
    spend: 765.43,
    impressions: 123456,
    ctr: 6.78,
    cpc: 0.65,
    convRate: 5.43,
    status: 'active'
  }
]

// Recommendations
const recommendations = [
  {
    title: 'Increase budget for high-performing campaigns',
    description: 'Your "Holiday Special" campaign has a ROAS of 5.5x. Consider increasing the budget by 20% to capture more conversions.',
    priority: 'high'
  },
  {
    title: 'Optimize underperforming ad sets',
    description: 'The "Brand Awareness - Broad Audience" ad set has a low CTR (2.34%). Consider refreshing the creative or refining the audience targeting.',
    priority: 'medium'
  },
  {
    title: 'Adjust bid strategy for better efficiency',
    description: 'Your Google campaigns are showing higher CPCs than Facebook. Consider testing different bid strategies to improve cost efficiency.',
    priority: 'medium'
  },
  {
    title: 'Expand successful audience targeting',
    description: 'The "Summer Sale - Lookalike Audience" is performing well. Consider creating additional lookalike audiences with different similarity levels.',
    priority: 'low'
  }
]

const recommendationClasses = {
  high: 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200',
  medium: 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200',
  low: 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200'
}

const recommendationIcons = {
  high: 'fas fa-exclamation-circle text-red-500 dark:text-red-400',
  medium: 'fas fa-exclamation-triangle text-yellow-500 dark:text-yellow-400',
  low: 'fas fa-info-circle text-blue-500 dark:text-blue-400'
}

// Utility Functions
const formatDateRange = (start, end) => {
  const startDate = new Date(start)
  const endDate = new Date(end)
  
  const options = { month: 'short', day: 'numeric' }
  return `${startDate.toLocaleDateString('en-US', options)} - ${endDate.toLocaleDateString('en-US', options)}`
}

const formatMetricValue = (value, format) => {
  if (format === 'currency') {
    return formatCurrency(value)
  } else if (format === 'number') {
    return formatNumber(value)
  } else if (format === 'percent') {
    return `${value.toFixed(2)}%`
  }
  return value
}

const formatCurrency = (value) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value)
}

const formatNumber = (value) => {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`
  } else if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`
  }
  return value.toString()
}

const capitalize = (str) => {
  return str.charAt(0).toUpperCase() + str.slice(1)
}
</script>

<style scoped>
/* Additional custom styles can be added here */
.performance-analyzer {
  max-width: 100%;
  overflow-x: hidden;
}
</style>


