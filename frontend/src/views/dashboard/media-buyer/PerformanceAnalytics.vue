<template>
  <div class="performance-analytics">
    <!-- Header Section -->
    <div class="header-section mb-8">
      <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Performance Analytics
          </h1>
          <p class="text-gray-600 dark:text-gray-400">
            Deep insights and analytics for your advertising campaigns
          </p>
        </div>
        
        <div class="flex items-center space-x-4 mt-4 lg:mt-0">
          <!-- Date Range Picker -->
          <div class="flex items-center space-x-2">
            <select 
              v-model="dateRange"
              class="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>
          
          <button class="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <i class="fas fa-download mr-2"></i>
            Export Report
          </button>
          
          <button class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
            <i class="fas fa-sync mr-2"></i>
            Refresh Data
          </button>
        </div>
      </div>
    </div>

    <!-- Key Metrics Overview -->
    <div class="metrics-overview mb-8">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div
          v-for="metric in keyMetrics"
          :key="metric.name"
          class="metric-card bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6 hover:shadow-lg transition-shadow"
        >
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center">
              <div class="p-2 rounded-lg" :class="metric.iconBg">
                <i :class="metric.icon" class="text-white"></i>
              </div>
              <h3 class="ml-3 text-sm font-medium text-gray-500 dark:text-gray-400">{{ metric.name }}</h3>
            </div>
            
            <div class="flex items-center" :class="getChangeClass(metric.change)">
              <i :class="metric.change >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'" class="text-xs mr-1"></i>
              <span class="text-xs font-medium">{{ Math.abs(metric.change) }}%</span>
            </div>
          </div>
          
          <div class="flex items-baseline">
            <p class="text-2xl font-semibold text-gray-900 dark:text-white">{{ metric.value }}</p>
            <p class="ml-2 text-sm text-gray-500 dark:text-gray-400">{{ metric.unit }}</p>
          </div>
          
          <!-- Mini Chart -->
          <div class="mt-4 h-12 bg-gray-50 dark:bg-gray-800 rounded flex items-center justify-center">
            <span class="text-xs text-gray-400">Chart</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Performance Charts -->
    <div class="charts-section mb-8">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Main Performance Chart -->
        <div class="chart-container bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
          <div class="flex items-center justify-between mb-6">
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
              Performance Trends
            </h3>
            
            <div class="flex items-center space-x-2">
              <select 
                v-model="chartMetric"
                class="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="impressions">Impressions</option>
                <option value="clicks">Clicks</option>
                <option value="conversions">Conversions</option>
                <option value="spend">Spend</option>
              </select>
            </div>
          </div>
          
          <div class="h-64 bg-gray-50 dark:bg-gray-800 rounded-lg flex items-center justify-center">
            <div class="text-center">
              <i class="fas fa-chart-line text-4xl text-gray-400 mb-4"></i>
              <p class="text-gray-500 dark:text-gray-400">Performance chart will be displayed here</p>
            </div>
          </div>
        </div>
        
        <!-- Platform Performance -->
        <div class="platform-performance bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Platform Performance
          </h3>
          
          <div class="space-y-4">
            <div
              v-for="platform in platformPerformance"
              :key="platform.name"
              class="platform-item flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
            >
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <img :src="platform.icon" :alt="platform.name" class="w-8 h-8 rounded" />
                </div>
                <div class="ml-3">
                  <p class="text-sm font-medium text-gray-900 dark:text-white">{{ platform.name }}</p>
                  <p class="text-xs text-gray-500 dark:text-gray-400">{{ platform.campaigns }} campaigns</p>
                </div>
              </div>
              
              <div class="text-right">
                <p class="text-sm font-semibold text-gray-900 dark:text-white">${{ platform.spend.toLocaleString() }}</p>
                <p class="text-xs" :class="getChangeClass(platform.change)">{{ platform.change >= 0 ? '+' : '' }}{{ platform.change }}%</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Detailed Analytics Tables -->
    <div class="analytics-tables">
      <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg">
        <!-- Table Tabs -->
        <div class="border-b border-gray-200 dark:border-gray-700">
          <nav class="flex space-x-8 px-6" aria-label="Tabs">
            <button
              v-for="tab in analyticsTabs"
              :key="tab.id"
              @click="activeAnalyticsTab = tab.id"
              class="py-4 px-1 border-b-2 font-medium text-sm transition-colors"
              :class="activeAnalyticsTab === tab.id 
                ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'"
            >
              <i :class="tab.icon" class="mr-2"></i>
              {{ tab.name }}
            </button>
          </nav>
        </div>
        
        <!-- Tab Content -->
        <div class="p-6">
          <!-- Campaign Performance Tab -->
          <div v-if="activeAnalyticsTab === 'campaigns'" class="campaign-analytics">
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
                Campaign Performance
              </h3>
              
              <div class="flex items-center space-x-4">
                <!-- Search -->
                <div class="relative">
                  <input
                    v-model="campaignSearchQuery"
                    type="text"
                    placeholder="Search campaigns..."
                    class="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                  <i class="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                </div>
                
                <!-- Status Filter -->
                <select
                  v-model="campaignStatusFilter"
                  class="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
            
            <!-- Campaign Table -->
            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead class="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Campaign
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Platform
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Impressions
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Clicks
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      CTR
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      CPC
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Conversions
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      ROAS
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Spend
                    </th>
                  </tr>
                </thead>
                <tbody class="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                  <tr
                    v-for="campaign in filteredCampaigns"
                    :key="campaign.id"
                    class="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="flex items-center">
                        <div>
                          <div class="text-sm font-medium text-gray-900 dark:text-white">{{ campaign.name }}</div>
                          <div class="text-sm text-gray-500 dark:text-gray-400">{{ campaign.objective }}</div>
                        </div>
                      </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="flex items-center">
                        <img :src="getPlatformIcon(campaign.platform)" :alt="campaign.platform" class="w-6 h-6 mr-2" />
                        <span class="text-sm text-gray-900 dark:text-white">{{ campaign.platform }}</span>
                      </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="px-2 py-1 text-xs font-medium rounded-full" :class="getStatusClass(campaign.status)">
                        {{ campaign.status }}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {{ campaign.impressions.toLocaleString() }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {{ campaign.clicks.toLocaleString() }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm" :class="getCTRClass(campaign.ctr)">
                      {{ campaign.ctr }}%
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      ${{ campaign.cpc.toFixed(2) }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {{ campaign.conversions }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm" :class="getROASClass(campaign.roas)">
                      {{ campaign.roas }}x
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      ${{ campaign.spend.toLocaleString() }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- Ad Set Performance Tab -->
          <div v-if="activeAnalyticsTab === 'adsets'" class="adset-analytics">
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
                Ad Set Performance
              </h3>
              
              <div class="flex items-center space-x-4">
                <select
                  v-model="selectedCampaignFilter"
                  class="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="all">All Campaigns</option>
                  <option v-for="campaign in campaigns" :key="campaign.id" :value="campaign.id">
                    {{ campaign.name }}
                  </option>
                </select>
              </div>
            </div>
            
            <!-- Ad Set Table -->
            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead class="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Ad Set
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Campaign
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Audience Size
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Impressions
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      CTR
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      CPC
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Conversions
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Spend
                    </th>
                  </tr>
                </thead>
                <tbody class="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                  <tr
                    v-for="adset in adSets"
                    :key="adset.id"
                    class="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm font-medium text-gray-900 dark:text-white">{{ adset.name }}</div>
                      <div class="text-sm text-gray-500 dark:text-gray-400">{{ adset.targeting }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {{ adset.campaign }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {{ adset.audienceSize.toLocaleString() }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {{ adset.impressions.toLocaleString() }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm" :class="getCTRClass(adset.ctr)">
                      {{ adset.ctr }}%
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      ${{ adset.cpc.toFixed(2) }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {{ adset.conversions }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      ${{ adset.spend.toLocaleString() }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- Creative Performance Tab -->
          <div v-if="activeAnalyticsTab === 'creatives'" class="creative-analytics">
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
                Creative Performance
              </h3>
              
              <div class="flex items-center space-x-4">
                <select
                  v-model="creativeTypeFilter"
                  class="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="all">All Types</option>
                  <option value="image">Images</option>
                  <option value="video">Videos</option>
                  <option value="carousel">Carousel</option>
                </select>
              </div>
            </div>
            
            <!-- Creative Grid -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div
                v-for="creative in creativePerformance"
                :key="creative.id"
                class="creative-card bg-gray-50 dark:bg-gray-800 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <!-- Creative Preview -->
                <div class="aspect-w-16 aspect-h-9 bg-gray-200 dark:bg-gray-600 rounded-lg mb-4 overflow-hidden">
                  <img
                    v-if="creative.type === 'image'"
                    :src="creative.thumbnail"
                    :alt="creative.name"
                    class="w-full h-32 object-cover"
                  />
                  <div
                    v-else
                    class="w-full h-32 flex items-center justify-center"
                  >
                    <i :class="getCreativeTypeIcon(creative.type)" class="text-2xl text-gray-400"></i>
                  </div>
                </div>
                
                <!-- Creative Info -->
                <div>
                  <h4 class="font-medium text-gray-900 dark:text-white mb-2 truncate">{{ creative.name }}</h4>
                  <p class="text-sm text-gray-500 dark:text-gray-400 mb-3">{{ creative.campaign }}</p>
                  
                  <!-- Performance Metrics -->
                  <div class="grid grid-cols-2 gap-3 text-sm">
                    <div class="text-center p-2 bg-white dark:bg-gray-700 rounded">
                      <div class="font-semibold text-gray-900 dark:text-white">{{ creative.ctr }}%</div>
                      <div class="text-gray-500 dark:text-gray-400">CTR</div>
                    </div>
                    <div class="text-center p-2 bg-white dark:bg-gray-700 rounded">
                      <div class="font-semibold text-gray-900 dark:text-white">{{ creative.engagement }}%</div>
                      <div class="text-gray-500 dark:text-gray-400">Engagement</div>
                    </div>
                    <div class="text-center p-2 bg-white dark:bg-gray-700 rounded">
                      <div class="font-semibold text-gray-900 dark:text-white">{{ creative.conversions }}</div>
                      <div class="text-gray-500 dark:text-gray-400">Conversions</div>
                    </div>
                    <div class="text-center p-2 bg-white dark:bg-gray-700 rounded">
                      <div class="font-semibold text-gray-900 dark:text-white">${{ creative.spend }}</div>
                      <div class="text-gray-500 dark:text-gray-400">Spend</div>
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
import { ref, computed, onMounted } from 'vue'

// Reactive data
const dateRange = ref('30d')
const chartMetric = ref('impressions')
const activeAnalyticsTab = ref('campaigns')
const campaignSearchQuery = ref('')
const campaignStatusFilter = ref('all')
const selectedCampaignFilter = ref('all')
const creativeTypeFilter = ref('all')

// Analytics tabs
const analyticsTabs = ref([
  { id: 'campaigns', name: 'Campaigns', icon: 'fas fa-bullhorn' },
  { id: 'adsets', name: 'Ad Sets', icon: 'fas fa-users' },
  { id: 'creatives', name: 'Creatives', icon: 'fas fa-image' }
])

// Key metrics
const keyMetrics = ref([
  {
    name: 'Total Impressions',
    value: '2.4M',
    unit: '',
    change: 12.5,
    icon: 'fas fa-eye',
    iconBg: 'bg-blue-500'
  },
  {
    name: 'Total Clicks',
    value: '84.2K',
    unit: '',
    change: 8.3,
    icon: 'fas fa-mouse-pointer',
    iconBg: 'bg-green-500'
  },
  {
    name: 'Conversions',
    value: '1,247',
    unit: '',
    change: -2.1,
    icon: 'fas fa-shopping-cart',
    iconBg: 'bg-purple-500'
  },
  {
    name: 'Total Spend',
    value: '$12,450',
    unit: '',
    change: 15.7,
    icon: 'fas fa-dollar-sign',
    iconBg: 'bg-orange-500'
  }
])

// Platform performance
const platformPerformance = ref([
  {
    name: 'Facebook',
    icon: '/images/facebook-icon.png',
    campaigns: 12,
    spend: 5420,
    change: 8.5
  },
  {
    name: 'Google Ads',
    icon: '/images/google-icon.png',
    campaigns: 8,
    spend: 4230,
    change: 12.3
  },
  {
    name: 'Instagram',
    icon: '/images/instagram-icon.png',
    campaigns: 6,
    spend: 2800,
    change: -3.2
  },
  {
    name: 'LinkedIn',
    icon: '/images/linkedin-icon.png',
    campaigns: 4,
    spend: 1890,
    change: 5.7
  }
])

// Mock campaign data
const campaigns = ref([
  {
    id: 1,
    name: 'Summer Sale Campaign',
    objective: 'Conversions',
    platform: 'Facebook',
    status: 'active',
    impressions: 245000,
    clicks: 8420,
    ctr: 3.4,
    cpc: 1.25,
    conversions: 127,
    roas: 4.2,
    spend: 10525
  },
  {
    id: 2,
    name: 'Brand Awareness Drive',
    objective: 'Brand Awareness',
    platform: 'Google Ads',
    status: 'active',
    impressions: 180000,
    clicks: 5240,
    ctr: 2.9,
    cpc: 0.95,
    conversions: 89,
    roas: 3.8,
    spend: 4978
  },
  {
    id: 3,
    name: 'Product Launch',
    objective: 'Traffic',
    platform: 'Instagram',
    status: 'paused',
    impressions: 120000,
    clicks: 3600,
    ctr: 3.0,
    cpc: 1.15,
    conversions: 45,
    roas: 2.1,
    spend: 4140
  },
  {
    id: 4,
    name: 'Lead Generation',
    objective: 'Lead Generation',
    platform: 'LinkedIn',
    status: 'active',
    impressions: 95000,
    clicks: 2850,
    ctr: 3.0,
    cpc: 2.45,
    conversions: 67,
    roas: 5.2,
    spend: 6982
  },
  {
    id: 5,
    name: 'Retargeting Campaign',
    objective: 'Conversions',
    platform: 'Facebook',
    status: 'completed',
    impressions: 85000,
    clicks: 4250,
    ctr: 5.0,
    cpc: 0.85,
    conversions: 156,
    roas: 6.8,
    spend: 3612
  }
])

// Mock ad set data
const adSets = ref([
  {
    id: 1,
    name: 'Young Adults 18-25',
    campaign: 'Summer Sale Campaign',
    targeting: 'Age: 18-25, Interests: Fashion',
    audienceSize: 2400000,
    impressions: 125000,
    ctr: 3.8,
    cpc: 1.15,
    conversions: 67,
    spend: 5425
  },
  {
    id: 2,
    name: 'Working Professionals',
    campaign: 'Brand Awareness Drive',
    targeting: 'Age: 25-45, Job Title: Manager',
    audienceSize: 1800000,
    impressions: 95000,
    ctr: 2.9,
    cpc: 0.95,
    conversions: 42,
    spend: 2755
  },
  {
    id: 3,
    name: 'Tech Enthusiasts',
    campaign: 'Product Launch',
    targeting: 'Interests: Technology, Gadgets',
    audienceSize: 950000,
    impressions: 78000,
    ctr: 4.2,
    cpc: 1.35,
    conversions: 28,
    spend: 4420
  }
])

// Mock creative performance data
const creativePerformance = ref([
  {
    id: 1,
    name: 'Summer Sale Banner',
    type: 'image',
    campaign: 'Summer Sale Campaign',
    thumbnail: '/images/creative1.jpg',
    ctr: 3.8,
    engagement: 4.2,
    conversions: 45,
    spend: 2420
  },
  {
    id: 2,
    name: 'Product Demo Video',
    type: 'video',
    campaign: 'Product Launch',
    thumbnail: '/images/creative2.jpg',
    ctr: 4.5,
    engagement: 6.1,
    conversions: 67,
    spend: 3850
  },
  {
    id: 3,
    name: 'Feature Carousel',
    type: 'carousel',
    campaign: 'Brand Awareness Drive',
    thumbnail: '/images/creative3.jpg',
    ctr: 2.9,
    engagement: 3.4,
    conversions: 23,
    spend: 1890
  },
  {
    id: 4,
    name: 'Testimonial Video',
    type: 'video',
    campaign: 'Lead Generation',
    thumbnail: '/images/creative4.jpg',
    ctr: 5.2,
    engagement: 7.8,
    conversions: 89,
    spend: 4250
  },
  {
    id: 5,
    name: 'Holiday Promotion',
    type: 'image',
    campaign: 'Retargeting Campaign',
    thumbnail: '/images/creative5.jpg',
    ctr: 6.1,
    engagement: 8.3,
    conversions: 124,
    spend: 2980
  },
  {
    id: 6,
    name: 'App Install Creative',
    type: 'image',
    campaign: 'Summer Sale Campaign',
    thumbnail: '/images/creative6.jpg',
    ctr: 3.2,
    engagement: 4.0,
    conversions: 34,
    spend: 1750
  }
])

// Computed properties
const filteredCampaigns = computed(() => {
  let filtered = campaigns.value
  
  if (campaignSearchQuery.value) {
    filtered = filtered.filter(campaign => 
      campaign.name.toLowerCase().includes(campaignSearchQuery.value.toLowerCase())
    )
  }
  
  if (campaignStatusFilter.value !== 'all') {
    filtered = filtered.filter(campaign => campaign.status === campaignStatusFilter.value)
  }
  
  return filtered
})

// Methods
const getChangeClass = (change: number) => {
  return change >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
}

const getStatusClass = (status: string) => {
  switch (status) {
    case 'active':
      return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200'
    case 'paused':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200'
    case 'completed':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-200'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-200'
  }
}

const getCTRClass = (ctr: number) => {
  if (ctr >= 4) return 'text-green-600 dark:text-green-400 font-medium'
  if (ctr >= 2) return 'text-yellow-600 dark:text-yellow-400 font-medium'
  return 'text-red-600 dark:text-red-400 font-medium'
}

const getROASClass = (roas: number) => {
  if (roas >= 4) return 'text-green-600 dark:text-green-400 font-medium'
  if (roas >= 2) return 'text-yellow-600 dark:text-yellow-400 font-medium'
  return 'text-red-600 dark:text-red-400 font-medium'
}

const getPlatformIcon = (platform: string) => {
  const icons = {
    'Facebook': '/images/facebook-icon.png',
    'Google Ads': '/images/google-icon.png',
    'Instagram': '/images/instagram-icon.png',
    'LinkedIn': '/images/linkedin-icon.png'
  }
  return icons[platform] || '/images/default-platform.png'
}

const getCreativeTypeIcon = (type: string) => {
  switch (type) {
    case 'video': return 'fas fa-play'
    case 'carousel': return 'fas fa-images'
    default: return 'fas fa-image'
  }
}

// Lifecycle
onMounted(() => {
  // Initialize performance analytics
})
</script>

<style scoped>
.performance-analytics {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.metric-card {
  transition: all 0.2s ease;
}

.metric-card:hover {
  transform: translateY(-2px);
}

.platform-item {
  transition: all 0.2s ease;
}

.platform-item:hover {
  transform: translateY(-1px);
}

.creative-card {
  transition: all 0.2s ease;
}

.creative-card:hover {
  transform: translateY(-2px);
}

@media (max-width: 768px) {
  .performance-analytics {
    padding: 1rem;
  }
  
  .overflow-x-auto {
    -webkit-overflow-scrolling: touch;
  }
}
</style>


