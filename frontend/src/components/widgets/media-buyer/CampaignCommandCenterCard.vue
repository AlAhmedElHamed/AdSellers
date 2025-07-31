<template>
  <div class="campaign-command-center-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 rounded-lg bg-blue-600">
          <Icon name="bullhorn" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">Campaign Command Center</h3>
          <p class="text-sm text-gray-500">Centralized campaign management and control</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <button 
          @click="refreshData" 
          :disabled="isRefreshing"
          class="p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Icon 
            name="refresh" 
            class="w-4 h-4" 
            :class="{ 'animate-spin': isRefreshing }"
          />
        </button>
        <button 
          @click="showCreateCampaign = true"
          class="px-3 py-1 bg-blue-600 text-white text-xs rounded-md hover:bg-blue-700 transition-colors"
        >
          New Campaign
        </button>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <button 
        @click="quickAction('create')"
        class="p-4 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors group"
      >
        <Icon name="plus" class="w-6 h-6 text-blue-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
        <div class="text-sm font-medium text-blue-700">Create Campaign</div>
        <div class="text-xs text-blue-600">Start new campaign</div>
      </button>
      
      <button 
        @click="quickAction('optimize')"
        class="p-4 bg-green-50 hover:bg-green-100 rounded-lg border border-green-200 transition-colors group"
      >
        <Icon name="trending-up" class="w-6 h-6 text-green-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
        <div class="text-sm font-medium text-green-700">Auto Optimize</div>
        <div class="text-xs text-green-600">AI optimization</div>
      </button>
      
      <button 
        @click="quickAction('bulk')"
        class="p-4 bg-purple-50 hover:bg-purple-100 rounded-lg border border-purple-200 transition-colors group"
      >
        <Icon name="layers" class="w-6 h-6 text-purple-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
        <div class="text-sm font-medium text-purple-700">Bulk Actions</div>
        <div class="text-xs text-purple-600">Manage multiple</div>
      </button>
      
      <button 
        @click="quickAction('analyze')"
        class="p-4 bg-orange-50 hover:bg-orange-100 rounded-lg border border-orange-200 transition-colors group"
      >
        <Icon name="bar-chart" class="w-6 h-6 text-orange-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
        <div class="text-sm font-medium text-orange-700">Analytics</div>
        <div class="text-xs text-orange-600">Deep insights</div>
      </button>
    </div>

    <!-- Campaign Overview Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="text-center p-4 bg-gray-50 rounded-lg">
        <div class="text-2xl font-bold text-gray-900">{{ campaignStats.total }}</div>
        <div class="text-xs text-gray-600 font-medium">Total Campaigns</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(campaignStats.totalChange)">{{ formatChange(campaignStats.totalChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-green-50 rounded-lg">
        <div class="text-2xl font-bold text-green-600">{{ campaignStats.active }}</div>
        <div class="text-xs text-green-600 font-medium">Active</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(campaignStats.activeChange)">{{ formatChange(campaignStats.activeChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-yellow-50 rounded-lg">
        <div class="text-2xl font-bold text-yellow-600">{{ campaignStats.paused }}</div>
        <div class="text-xs text-yellow-600 font-medium">Paused</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(-campaignStats.pausedChange)">{{ formatChange(campaignStats.pausedChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-blue-50 rounded-lg">
        <div class="text-2xl font-bold text-blue-600">{{ formatCurrency(campaignStats.totalSpend) }}</div>
        <div class="text-xs text-blue-600 font-medium">Total Spend</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(campaignStats.spendChange)">{{ formatChange(campaignStats.spendChange) }}</span>
        </div>
      </div>
    </div>

    <!-- Active Campaigns List -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-sm font-medium text-gray-700">Active Campaigns</h4>
        <div class="flex items-center space-x-2">
          <select 
            v-model="selectedPlatform" 
            @change="filterCampaigns"
            class="text-xs border border-gray-300 rounded px-2 py-1"
          >
            <option value="">All Platforms</option>
            <option value="meta">Meta</option>
            <option value="tiktok">TikTok</option>
            <option value="snapchat">Snapchat</option>
            <option value="google">Google</option>
          </select>
          <select 
            v-model="selectedStatus" 
            @change="filterCampaigns"
            class="text-xs border border-gray-300 rounded px-2 py-1"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>
      
      <div class="space-y-3 max-h-80 overflow-y-auto">
        <div v-for="campaign in filteredCampaigns" :key="campaign.id" 
             class="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center space-x-3">
              <div class="w-3 h-3 rounded-full" :class="getStatusColor(campaign.status)"></div>
              <div>
                <h5 class="text-sm font-medium text-gray-900">{{ campaign.name }}</h5>
                <p class="text-xs text-gray-500">{{ campaign.platform }} • {{ campaign.objective }}</p>
              </div>
            </div>
            <div class="flex items-center space-x-2">
              <span class="text-xs px-2 py-1 rounded-full" :class="getStatusBadgeColor(campaign.status)">
                {{ campaign.status.toUpperCase() }}
              </span>
              <div class="relative">
                <button 
                  @click="toggleCampaignMenu(campaign.id)"
                  class="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Icon name="more-vertical" class="w-4 h-4" />
                </button>
                <div v-if="openMenuId === campaign.id" 
                     class="absolute right-0 mt-1 w-32 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                  <button 
                    @click="editCampaign(campaign)"
                    class="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                  >
                    Edit
                  </button>
                  <button 
                    @click="duplicateCampaign(campaign)"
                    class="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                  >
                    Duplicate
                  </button>
                  <button 
                    @click="toggleCampaignStatus(campaign)"
                    class="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                  >
                    {{ campaign.status === 'active' ? 'Pause' : 'Activate' }}
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <span class="text-gray-600">Spend:</span>
              <span class="font-medium ml-1">{{ formatCurrency(campaign.spend) }}</span>
            </div>
            <div>
              <span class="text-gray-600">ROAS:</span>
              <span class="font-medium ml-1" :class="campaign.roas >= 2 ? 'text-green-600' : 'text-red-600'">
                {{ campaign.roas.toFixed(2) }}x
              </span>
            </div>
            <div>
              <span class="text-gray-600">CTR:</span>
              <span class="font-medium ml-1">{{ (campaign.ctr * 100).toFixed(2) }}%</span>
            </div>
            <div>
              <span class="text-gray-600">Conversions:</span>
              <span class="font-medium ml-1">{{ campaign.conversions }}</span>
            </div>
          </div>
          
          <div class="mt-3 flex items-center justify-between">
            <div class="text-xs text-gray-500">
              Budget: {{ formatCurrency(campaign.budget) }} • 
              Remaining: {{ formatCurrency(campaign.budget - campaign.spend) }}
            </div>
            <div class="w-24 bg-gray-200 rounded-full h-1.5">
              <div class="bg-blue-600 h-1.5 rounded-full transition-all duration-500" 
                   :style="{ width: `${Math.min(100, (campaign.spend / campaign.budget) * 100)}%` }"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- AI Recommendations -->
    <div v-if="aiRecommendations.length > 0" class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">AI Recommendations</h4>
      <div class="space-y-2">
        <div v-for="recommendation in aiRecommendations" :key="recommendation.id" 
             class="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div class="flex items-center space-x-3">
            <Icon name="lightbulb" class="w-4 h-4 text-blue-600" />
            <div>
              <div class="text-sm font-medium text-blue-900">{{ recommendation.title }}</div>
              <div class="text-xs text-blue-700">{{ recommendation.description }}</div>
            </div>
          </div>
          <div class="flex items-center space-x-2">
            <span class="text-xs text-blue-600 font-medium">{{ recommendation.impact }}</span>
            <button 
              @click="applyRecommendation(recommendation)"
              class="px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Performance Alerts -->
    <div v-if="performanceAlerts.length > 0" class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">Performance Alerts</h4>
      <div class="space-y-2">
        <div v-for="alert in performanceAlerts" :key="alert.id" 
             class="flex items-center justify-between p-3 rounded-lg" 
             :class="getAlertColor(alert.severity)">
          <div class="flex items-center space-x-3">
            <Icon :name="getAlertIcon(alert.severity)" class="w-4 h-4" />
            <div>
              <div class="text-sm font-medium">{{ alert.message }}</div>
              <div class="text-xs opacity-75">{{ alert.campaign }} • {{ formatTime(alert.timestamp) }}</div>
            </div>
          </div>
          <button 
            @click="dismissAlert(alert.id)"
            class="text-xs opacity-75 hover:opacity-100 transition-opacity"
          >
            <Icon name="x" class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Quick Stats Footer -->
    <div class="pt-4 border-t border-gray-200">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <button class="text-sm text-blue-600 hover:text-blue-800 font-medium">
            View All Campaigns
          </button>
          <button class="text-sm text-green-600 hover:text-green-800 font-medium">
            Performance Report
          </button>
        </div>
        <div class="text-xs text-gray-500">
          Last updated: {{ formatTime(lastUpdated) }}
        </div>
      </div>
    </div>

    <!-- Create Campaign Modal -->
    <div v-if="showCreateCampaign" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-900">Quick Campaign Creation</h3>
          <button @click="showCreateCampaign = false" class="text-gray-400 hover:text-gray-600">
            <Icon name="x" class="w-5 h-5" />
          </button>
        </div>
        
        <form @submit.prevent="createQuickCampaign" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Campaign Name</label>
            <input 
              v-model="newCampaign.name" 
              type="text" 
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Platform</label>
            <select 
              v-model="newCampaign.platform" 
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select platform</option>
              <option value="meta">Meta (Facebook/Instagram)</option>
              <option value="tiktok">TikTok</option>
              <option value="snapchat">Snapchat</option>
              <option value="google">Google Ads</option>
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Objective</label>
            <select 
              v-model="newCampaign.objective" 
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select objective</option>
              <option value="conversions">Conversions</option>
              <option value="traffic">Traffic</option>
              <option value="awareness">Brand Awareness</option>
              <option value="engagement">Engagement</option>
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Daily Budget</label>
            <input 
              v-model="newCampaign.budget" 
              type="number" 
              min="1"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div class="flex items-center justify-end space-x-3 pt-4">
            <button 
              type="button" 
              @click="showCreateCampaign = false"
              class="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              class="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700"
            >
              Create Campaign
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Icon from '@/components/ui/Icon.vue'

interface Campaign {
  id: string
  name: string
  platform: 'meta' | 'tiktok' | 'snapchat' | 'google'
  status: 'active' | 'paused' | 'draft' | 'completed'
  objective: string
  budget: number
  spend: number
  roas: number
  ctr: number
  conversions: number
  createdAt: string
}

interface CampaignStats {
  total: number
  totalChange: number
  active: number
  activeChange: number
  paused: number
  pausedChange: number
  totalSpend: number
  spendChange: number
}

interface AIRecommendation {
  id: string
  title: string
  description: string
  impact: string
  campaignId?: string
}

interface PerformanceAlert {
  id: string
  message: string
  campaign: string
  severity: 'info' | 'warning' | 'error'
  timestamp: string
}

// Props
interface Props {
  refreshInterval?: number
}

const props = withDefaults(defineProps<Props>(), {
  refreshInterval: 30000 // 30 seconds
})

// Reactive data
const isRefreshing = ref(false)
const showCreateCampaign = ref(false)
const selectedPlatform = ref('')
const selectedStatus = ref('')
const openMenuId = ref<string | null>(null)
const lastUpdated = ref(new Date().toISOString())

const newCampaign = ref({
  name: '',
  platform: '',
  objective: '',
  budget: 0
})

const campaignStats = ref<CampaignStats>({
  total: 24,
  totalChange: 8.5,
  active: 18,
  activeChange: 12.3,
  paused: 4,
  pausedChange: -2.1,
  totalSpend: 45670,
  spendChange: 15.7
})

const campaigns = ref<Campaign[]>([
  {
    id: '1',
    name: 'Summer Sale 2024',
    platform: 'meta',
    status: 'active',
    objective: 'conversions',
    budget: 500,
    spend: 387.50,
    roas: 3.2,
    ctr: 0.045,
    conversions: 24,
    createdAt: '2024-01-15T10:00:00Z'
  },
  {
    id: '2',
    name: 'Brand Awareness Q1',
    platform: 'tiktok',
    status: 'active',
    objective: 'awareness',
    budget: 300,
    spend: 156.80,
    roas: 2.8,
    ctr: 0.038,
    conversions: 18,
    createdAt: '2024-01-14T15:30:00Z'
  },
  {
    id: '3',
    name: 'Product Launch Campaign',
    platform: 'google',
    status: 'paused',
    objective: 'traffic',
    budget: 750,
    spend: 623.45,
    roas: 1.9,
    ctr: 0.032,
    conversions: 31,
    createdAt: '2024-01-13T09:15:00Z'
  },
  {
    id: '4',
    name: 'Retargeting Campaign',
    platform: 'snapchat',
    status: 'active',
    objective: 'conversions',
    budget: 200,
    spend: 89.30,
    roas: 4.1,
    ctr: 0.052,
    conversions: 12,
    createdAt: '2024-01-12T14:20:00Z'
  },
  {
    id: '5',
    name: 'Holiday Promotion',
    platform: 'meta',
    status: 'active',
    objective: 'engagement',
    budget: 400,
    spend: 298.75,
    roas: 2.6,
    ctr: 0.041,
    conversions: 19,
    createdAt: '2024-01-11T11:45:00Z'
  }
])

const aiRecommendations = ref<AIRecommendation[]>([
  {
    id: '1',
    title: 'Increase Budget for High-Performing Campaign',
    description: 'Summer Sale 2024 is performing 40% above target ROAS',
    impact: '+$1,200 revenue',
    campaignId: '1'
  },
  {
    id: '2',
    title: 'Optimize Audience Targeting',
    description: 'Brand Awareness Q1 can benefit from lookalike audience expansion',
    impact: '+25% reach',
    campaignId: '2'
  }
])

const performanceAlerts = ref<PerformanceAlert[]>([
  {
    id: '1',
    message: 'Campaign budget 90% depleted',
    campaign: 'Product Launch Campaign',
    severity: 'warning',
    timestamp: '2024-01-15T10:25:00Z'
  },
  {
    id: '2',
    message: 'CTR dropped below 2%',
    campaign: 'Holiday Promotion',
    severity: 'info',
    timestamp: '2024-01-15T09:45:00Z'
  }
])

// Computed
const filteredCampaigns = computed(() => {
  let filtered = campaigns.value
  
  if (selectedPlatform.value) {
    filtered = filtered.filter(c => c.platform === selectedPlatform.value)
  }
  
  if (selectedStatus.value) {
    filtered = filtered.filter(c => c.status === selectedStatus.value)
  }
  
  return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
})

// Methods
const refreshData = async () => {
  isRefreshing.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    lastUpdated.value = new Date().toISOString()
  } catch (error) {
    console.error('Failed to refresh campaign data:', error)
  } finally {
    isRefreshing.value = false
  }
}

const quickAction = (action: string) => {
  switch (action) {
    case 'create':
      showCreateCampaign.value = true
      break
    case 'optimize':
      // Implement AI optimization
      console.log('Starting AI optimization...')
      break
    case 'bulk':
      // Implement bulk actions
      console.log('Opening bulk actions...')
      break
    case 'analyze':
      // Implement analytics
      console.log('Opening analytics...')
      break
  }
}

const filterCampaigns = () => {
  // Filtering is handled by computed property
}

const toggleCampaignMenu = (campaignId: string) => {
  openMenuId.value = openMenuId.value === campaignId ? null : campaignId
}

const editCampaign = (campaign: Campaign) => {
  openMenuId.value = null
  // Implement edit functionality
  console.log('Editing campaign:', campaign.name)
}

const duplicateCampaign = (campaign: Campaign) => {
  openMenuId.value = null
  // Implement duplicate functionality
  console.log('Duplicating campaign:', campaign.name)
}

const toggleCampaignStatus = (campaign: Campaign) => {
  openMenuId.value = null
  const newStatus = campaign.status === 'active' ? 'paused' : 'active'
  campaign.status = newStatus
  console.log(`Campaign ${campaign.name} ${newStatus}`)
}

const applyRecommendation = (recommendation: AIRecommendation) => {
  // Implement recommendation application
  console.log('Applying recommendation:', recommendation.title)
  aiRecommendations.value = aiRecommendations.value.filter(r => r.id !== recommendation.id)
}

const dismissAlert = (alertId: string) => {
  performanceAlerts.value = performanceAlerts.value.filter(alert => alert.id !== alertId)
}

const createQuickCampaign = async () => {
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const newCampaignData: Campaign = {
      id: Date.now().toString(),
      name: newCampaign.value.name,
      platform: newCampaign.value.platform as Campaign['platform'],
      status: 'draft',
      objective: newCampaign.value.objective,
      budget: newCampaign.value.budget,
      spend: 0,
      roas: 0,
      ctr: 0,
      conversions: 0,
      createdAt: new Date().toISOString()
    }
    
    campaigns.value.unshift(newCampaignData)
    showCreateCampaign.value = false
    
    // Reset form
    newCampaign.value = {
      name: '',
      platform: '',
      objective: '',
      budget: 0
    }
  } catch (error) {
    console.error('Failed to create campaign:', error)
  }
}

const getChangeColor = (change: number): string => {
  if (change > 0) return 'text-green-600'
  if (change < 0) return 'text-red-600'
  return 'text-gray-600'
}

const formatChange = (change: number): string => {
  const sign = change > 0 ? '+' : ''
  return `${sign}${change.toFixed(1)}%`
}

const getStatusColor = (status: string): string => {
  const colors = {
    'active': 'bg-green-500',
    'paused': 'bg-yellow-500',
    'draft': 'bg-gray-500',
    'completed': 'bg-blue-500'
  }
  return colors[status as keyof typeof colors] || 'bg-gray-500'
}

const getStatusBadgeColor = (status: string): string => {
  const colors = {
    'active': 'bg-green-100 text-green-800',
    'paused': 'bg-yellow-100 text-yellow-800',
    'draft': 'bg-gray-100 text-gray-800',
    'completed': 'bg-blue-100 text-blue-800'
  }
  return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'
}

const getAlertIcon = (severity: string): string => {
  const icons = {
    'info': 'info',
    'warning': 'alert-triangle',
    'error': 'alert-circle'
  }
  return icons[severity as keyof typeof icons] || 'info'
}

const getAlertColor = (severity: string): string => {
  const colors = {
    'info': 'bg-blue-50 text-blue-800 border border-blue-200',
    'warning': 'bg-yellow-50 text-yellow-800 border border-yellow-200',
    'error': 'bg-red-50 text-red-800 border border-red-200'
  }
  return colors[severity as keyof typeof colors] || 'bg-gray-50 text-gray-800 border border-gray-200'
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

const formatTime = (timestamp: string): string => {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (days > 0) return `${days}d ago`
  if (hours > 0) return `${hours}h ago`
  if (minutes > 0) return `${minutes}m ago`
  return 'Just now'
}

// Lifecycle
let refreshInterval: NodeJS.Timeout | null = null

onMounted(() => {
  refreshData()
  
  if (props.refreshInterval > 0) {
    refreshInterval = setInterval(refreshData, props.refreshInterval)
  }
  
  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!(e.target as Element).closest('.relative')) {
      openMenuId.value = null
    }
  })
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})
</script>

<style scoped>
.campaign-command-center-card {
  min-height: 600px;
}

.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>


