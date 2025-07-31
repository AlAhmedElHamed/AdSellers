<template>
  <div class="campaign-overview">
    <!-- Header Section -->
    <div class="header-section mb-8">
      <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Campaign Overview
          </h1>
          <p class="text-gray-600 dark:text-gray-400">
            Monitor and manage all your advertising campaigns
          </p>
        </div>
        
        <div class="flex items-center space-x-4 mt-4 lg:mt-0">
          <!-- Date Range Selector -->
          <select class="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white">
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="custom">Custom range</option>
          </select>
          
          <!-- Refresh Button -->
          <button class="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
            <i class="fas fa-sync-alt mr-2"></i>
            Refresh
          </button>
          
          <!-- Create Campaign Button -->
          <button class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
            <i class="fas fa-plus mr-2"></i>
            Create Campaign
          </button>
        </div>
      </div>
    </div>

    <!-- Key Metrics Cards -->
    <div class="metrics-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div
        v-for="metric in keyMetrics"
        :key="metric.key"
        class="metric-card bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6 hover:shadow-lg transition-shadow"
      >
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center space-x-3">
            <div class="w-12 h-12 rounded-lg flex items-center justify-center" :class="metric.iconBg">
              <i :class="metric.icon" class="text-xl text-white"></i>
            </div>
            <div>
              <h3 class="text-sm font-medium text-gray-600 dark:text-gray-400">{{ metric.label }}</h3>
              <p class="text-2xl font-bold text-gray-900 dark:text-white">{{ metric.value }}</p>
            </div>
          </div>
          <div class="text-right">
            <span class="text-sm font-medium" :class="metric.changeColor">
              <i :class="metric.changeIcon" class="mr-1"></i>
              {{ metric.change }}
            </span>
            <p class="text-xs text-gray-500">vs last period</p>
          </div>
        </div>
        
        <!-- Mini Chart -->
        <div class="h-16 bg-gray-50 dark:bg-gray-800 rounded flex items-end justify-between px-1">
          <div
            v-for="(bar, index) in metric.chartData"
            :key="index"
            class="w-2 rounded-t transition-all duration-300"
            :class="metric.chartColor"
            :style="{ height: `${bar}%` }"
          ></div>
        </div>
      </div>
    </div>

    <!-- Campaign Performance Chart -->
    <div class="performance-chart bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6 mb-8">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-xl font-semibold text-gray-900 dark:text-white">
          Campaign Performance Trends
        </h2>
        <div class="flex items-center space-x-4">
          <div class="flex items-center space-x-2">
            <div class="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span class="text-sm text-gray-600 dark:text-gray-400">Impressions</span>
          </div>
          <div class="flex items-center space-x-2">
            <div class="w-3 h-3 bg-green-500 rounded-full"></div>
            <span class="text-sm text-gray-600 dark:text-gray-400">Clicks</span>
          </div>
          <div class="flex items-center space-x-2">
            <div class="w-3 h-3 bg-purple-500 rounded-full"></div>
            <span class="text-sm text-gray-600 dark:text-gray-400">Conversions</span>
          </div>
        </div>
      </div>
      
      <!-- Chart Placeholder -->
      <div class="h-64 bg-gray-50 dark:bg-gray-800 rounded-lg flex items-center justify-center">
        <div class="text-center">
          <i class="fas fa-chart-line text-4xl text-gray-400 mb-4"></i>
          <p class="text-gray-500 dark:text-gray-400">Performance chart will be displayed here</p>
        </div>
      </div>
    </div>

    <!-- Campaigns Table -->
    <div class="campaigns-table bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg">
      <div class="p-6 border-b border-gray-200 dark:border-gray-700">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4 lg:mb-0">
            Active Campaigns ({{ campaigns.length }})
          </h2>
          
          <div class="flex items-center space-x-4">
            <!-- Search -->
            <div class="relative">
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Search campaigns..."
                class="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
              <i class="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            </div>
            
            <!-- Filter -->
            <select
              v-model="statusFilter"
              class="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">All Status</option>
              <option value="Active">Active</option>
              <option value="Paused">Paused</option>
              <option value="Ended">Ended</option>
            </select>
            
            <!-- Platform Filter -->
            <select
              v-model="platformFilter"
              class="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">All Platforms</option>
              <option value="Facebook">Facebook</option>
              <option value="Google">Google</option>
              <option value="Instagram">Instagram</option>
              <option value="LinkedIn">LinkedIn</option>
            </select>
          </div>
        </div>
      </div>
      
      <!-- Table -->
      <div class="overflow-x-auto">
        <table class="w-full">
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
                Budget
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Spent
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
                ROAS
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Actions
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
                  <div class="flex-shrink-0 h-10 w-10">
                    <div class="h-10 w-10 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                      <span class="text-white font-semibold text-sm">{{ campaign.name.charAt(0) }}</span>
                    </div>
                  </div>
                  <div class="ml-4">
                    <div class="text-sm font-medium text-gray-900 dark:text-white">{{ campaign.name }}</div>
                    <div class="text-sm text-gray-500 dark:text-gray-400">{{ campaign.objective }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center space-x-2">
                  <img :src="getPlatformIcon(campaign.platform)" :alt="campaign.platform" class="w-5 h-5" />
                  <span class="text-sm text-gray-900 dark:text-white">{{ campaign.platform }}</span>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full" :class="getStatusClass(campaign.status)">
                  {{ campaign.status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                ${{ campaign.budget.toLocaleString() }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900 dark:text-white">${{ campaign.spent.toLocaleString() }}</div>
                <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mt-1">
                  <div 
                    class="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                    :style="{ width: `${(campaign.spent / campaign.budget) * 100}%` }"
                  ></div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                {{ campaign.impressions.toLocaleString() }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="text-sm font-medium" :class="getCTRClass(campaign.ctr)">
                  {{ campaign.ctr }}%
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                ${{ campaign.cpc }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="text-sm font-medium" :class="getROASClass(campaign.roas)">
                  {{ campaign.roas }}x
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex items-center space-x-2">
                  <button
                    @click="viewCampaign(campaign)"
                    class="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                    title="View Details"
                  >
                    <i class="fas fa-eye"></i>
                  </button>
                  <button
                    @click="editCampaign(campaign)"
                    class="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-300"
                    title="Edit Campaign"
                  >
                    <i class="fas fa-edit"></i>
                  </button>
                  <button
                    @click="toggleCampaign(campaign)"
                    class="hover:text-gray-900 dark:hover:text-gray-300"
                    :class="campaign.status === 'Active' ? 'text-yellow-600' : 'text-green-600'"
                    :title="campaign.status === 'Active' ? 'Pause Campaign' : 'Resume Campaign'"
                  >
                    <i :class="campaign.status === 'Active' ? 'fas fa-pause' : 'fas fa-play'"></i>
                  </button>
                  <button
                    @click="optimizeCampaign(campaign)"
                    class="text-purple-600 hover:text-purple-900 dark:text-purple-400 dark:hover:text-purple-300"
                    title="Optimize Campaign"
                  >
                    <i class="fas fa-magic"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <!-- Pagination -->
      <div class="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
        <div class="flex items-center justify-between">
          <div class="text-sm text-gray-700 dark:text-gray-300">
            Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to {{ Math.min(currentPage * itemsPerPage, filteredCampaigns.length) }} of {{ filteredCampaigns.length }} campaigns
          </div>
          <div class="flex items-center space-x-2">
            <button
              @click="currentPage--"
              :disabled="currentPage === 1"
              class="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              Previous
            </button>
            <span class="px-3 py-1 text-sm text-gray-700 dark:text-gray-300">
              Page {{ currentPage }} of {{ totalPages }}
            </span>
            <button
              @click="currentPage++"
              :disabled="currentPage === totalPages"
              class="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions Panel -->
    <div class="quick-actions mt-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
      <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4">
        Quick Actions
      </h2>
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button class="quick-action-btn p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
              <i class="fas fa-plus text-blue-600"></i>
            </div>
            <div>
              <div class="font-medium text-gray-900 dark:text-white">Create Campaign</div>
              <div class="text-sm text-gray-500 dark:text-gray-400">Start a new campaign</div>
            </div>
          </div>
        </button>
        
        <button class="quick-action-btn p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
              <i class="fas fa-copy text-green-600"></i>
            </div>
            <div>
              <div class="font-medium text-gray-900 dark:text-white">Duplicate Campaign</div>
              <div class="text-sm text-gray-500 dark:text-gray-400">Copy existing campaign</div>
            </div>
          </div>
        </button>
        
        <button class="quick-action-btn p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
              <i class="fas fa-magic text-purple-600"></i>
            </div>
            <div>
              <div class="font-medium text-gray-900 dark:text-white">Bulk Optimize</div>
              <div class="text-sm text-gray-500 dark:text-gray-400">Optimize multiple campaigns</div>
            </div>
          </div>
        </button>
        
        <button class="quick-action-btn p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
              <i class="fas fa-download text-orange-600"></i>
            </div>
            <div>
              <div class="font-medium text-gray-900 dark:text-white">Export Report</div>
              <div class="text-sm text-gray-500 dark:text-gray-400">Download performance data</div>
            </div>
          </div>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

// Reactive data
const searchQuery = ref('')
const statusFilter = ref('')
const platformFilter = ref('')
const currentPage = ref(1)
const itemsPerPage = ref(10)

// Key metrics data
const keyMetrics = ref([
  {
    key: 'total_spend',
    label: 'Total Spend',
    value: '$124,580',
    change: '+12.5%',
    changeColor: 'text-green-600',
    changeIcon: 'fas fa-arrow-up',
    icon: 'fas fa-dollar-sign',
    iconBg: 'bg-blue-500',
    chartColor: 'bg-blue-500',
    chartData: [45, 52, 38, 65, 42, 78, 65, 85, 72, 68, 75, 82]
  },
  {
    key: 'impressions',
    label: 'Impressions',
    value: '2.4M',
    change: '+8.2%',
    changeColor: 'text-green-600',
    changeIcon: 'fas fa-arrow-up',
    icon: 'fas fa-eye',
    iconBg: 'bg-green-500',
    chartColor: 'bg-green-500',
    chartData: [35, 42, 58, 45, 62, 48, 75, 65, 82, 78, 85, 92]
  },
  {
    key: 'clicks',
    label: 'Clicks',
    value: '48.2K',
    change: '+15.3%',
    changeColor: 'text-green-600',
    changeIcon: 'fas fa-arrow-up',
    icon: 'fas fa-mouse-pointer',
    iconBg: 'bg-purple-500',
    chartColor: 'bg-purple-500',
    chartData: [25, 35, 48, 55, 42, 68, 75, 85, 72, 88, 95, 78]
  },
  {
    key: 'conversions',
    label: 'Conversions',
    value: '1,247',
    change: '-2.1%',
    changeColor: 'text-red-600',
    changeIcon: 'fas fa-arrow-down',
    icon: 'fas fa-shopping-cart',
    iconBg: 'bg-orange-500',
    chartColor: 'bg-orange-500',
    chartData: [65, 58, 72, 45, 38, 52, 48, 42, 35, 45, 38, 42]
  }
])

// Campaigns data
const campaigns = ref([
  {
    id: 1,
    name: 'Summer Sale 2024',
    objective: 'Conversions',
    platform: 'Facebook',
    status: 'Active',
    budget: 50000,
    spent: 32500,
    impressions: 1250000,
    ctr: 2.4,
    cpc: 1.25,
    roas: 3.2
  },
  {
    id: 2,
    name: 'Brand Awareness Q3',
    objective: 'Reach',
    platform: 'Google',
    status: 'Active',
    budget: 75000,
    spent: 45000,
    impressions: 2100000,
    ctr: 3.1,
    cpc: 0.95,
    roas: 4.1
  },
  {
    id: 3,
    name: 'Product Launch',
    objective: 'Traffic',
    platform: 'Instagram',
    status: 'Paused',
    budget: 30000,
    spent: 18000,
    impressions: 850000,
    ctr: 1.8,
    cpc: 1.85,
    roas: 2.1
  },
  {
    id: 4,
    name: 'Retargeting Campaign',
    objective: 'Conversions',
    platform: 'Facebook',
    status: 'Active',
    budget: 25000,
    spent: 22000,
    impressions: 650000,
    ctr: 4.2,
    cpc: 0.75,
    roas: 5.8
  },
  {
    id: 5,
    name: 'LinkedIn B2B Campaign',
    objective: 'Lead Generation',
    platform: 'LinkedIn',
    status: 'Active',
    budget: 40000,
    spent: 28000,
    impressions: 420000,
    ctr: 2.8,
    cpc: 2.15,
    roas: 3.5
  },
  {
    id: 6,
    name: 'Holiday Promotion',
    objective: 'Sales',
    platform: 'Google',
    status: 'Ended',
    budget: 60000,
    spent: 60000,
    impressions: 1800000,
    ctr: 2.9,
    cpc: 1.05,
    roas: 4.7
  }
])

// Computed properties
const filteredCampaigns = computed(() => {
  let filtered = campaigns.value
  
  if (searchQuery.value) {
    filtered = filtered.filter(campaign => 
      campaign.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      campaign.objective.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  }
  
  if (statusFilter.value) {
    filtered = filtered.filter(campaign => campaign.status === statusFilter.value)
  }
  
  if (platformFilter.value) {
    filtered = filtered.filter(campaign => campaign.platform === platformFilter.value)
  }
  
  return filtered
})

const totalPages = computed(() => {
  return Math.ceil(filteredCampaigns.value.length / itemsPerPage.value)
})

// Methods
const getStatusClass = (status: string) => {
  const classes = {
    'Active': 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200',
    'Paused': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200',
    'Ended': 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-200'
  }
  return classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-800'
}

const getCTRClass = (ctr: number) => {
  if (ctr >= 3) return 'text-green-600'
  if (ctr >= 2) return 'text-yellow-600'
  return 'text-red-600'
}

const getROASClass = (roas: number) => {
  if (roas >= 4) return 'text-green-600'
  if (roas >= 2) return 'text-yellow-600'
  return 'text-red-600'
}

const getPlatformIcon = (platform: string) => {
  const icons = {
    'Facebook': '/icons/facebook.svg',
    'Google': '/icons/google.svg',
    'Instagram': '/icons/instagram.svg',
    'LinkedIn': '/icons/linkedin.svg'
  }
  return icons[platform as keyof typeof icons] || '/icons/default.svg'
}

const viewCampaign = (campaign: any) => {
  console.log('View campaign:', campaign)
  // Navigate to campaign details
}

const editCampaign = (campaign: any) => {
  console.log('Edit campaign:', campaign)
  // Navigate to campaign edit
}

const toggleCampaign = (campaign: any) => {
  campaign.status = campaign.status === 'Active' ? 'Paused' : 'Active'
  console.log('Toggle campaign:', campaign)
}

const optimizeCampaign = (campaign: any) => {
  console.log('Optimize campaign:', campaign)
  // Navigate to optimization wizard
}

// Lifecycle
onMounted(() => {
  // Initialize component
})
</script>

<style scoped>
.campaign-overview {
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

.quick-action-btn {
  transition: all 0.2s ease;
}

.quick-action-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

@media (max-width: 768px) {
  .campaign-overview {
    padding: 1rem;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
}
</style>


