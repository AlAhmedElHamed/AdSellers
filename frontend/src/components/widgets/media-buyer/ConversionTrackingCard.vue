<template>
  <div class="conversion-tracking-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 rounded-lg bg-green-600">
          <Icon name="target" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">Conversion Tracking</h3>
          <p class="text-sm text-gray-500">Monitor and optimize conversion performance</p>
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
          @click="showConversionSetup = true"
          class="px-3 py-1 bg-green-600 text-white text-xs rounded-md hover:bg-green-700 transition-colors"
        >
          Setup Tracking
        </button>
      </div>
    </div>

    <!-- Conversion Overview -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="text-center p-4 bg-blue-50 rounded-lg">
        <div class="text-2xl font-bold text-blue-600">{{ conversionOverview.totalConversions }}</div>
        <div class="text-xs text-blue-600 font-medium">Total Conversions</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(conversionOverview.conversionsChange)">{{ formatChange(conversionOverview.conversionsChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-green-50 rounded-lg">
        <div class="text-2xl font-bold text-green-600">{{ conversionOverview.conversionRate }}%</div>
        <div class="text-xs text-green-600 font-medium">Conversion Rate</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(conversionOverview.rateChange)">{{ formatChange(conversionOverview.rateChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-yellow-50 rounded-lg">
        <div class="text-2xl font-bold text-yellow-600">{{ conversionOverview.avgCPA }}</div>
        <div class="text-xs text-yellow-600 font-medium">Avg. CPA</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(-conversionOverview.cpaChange)">{{ formatChange(conversionOverview.cpaChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-purple-50 rounded-lg">
        <div class="text-2xl font-bold text-purple-600">{{ conversionOverview.conversionValue }}</div>
        <div class="text-xs text-purple-600 font-medium">Total Value</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(conversionOverview.valueChange)">{{ formatChange(conversionOverview.valueChange) }}</span>
        </div>
      </div>
    </div>

    <!-- Conversion Funnel -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-sm font-medium text-gray-700">Conversion Funnel</h4>
        <div class="flex items-center space-x-2">
          <select 
            v-model="selectedTimeframe" 
            class="text-xs border border-gray-300 rounded px-2 py-1"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <select 
            v-model="selectedCampaign" 
            class="text-xs border border-gray-300 rounded px-2 py-1"
          >
            <option value="">All Campaigns</option>
            <option value="Summer Sale 2024">Summer Sale 2024</option>
            <option value="Brand Awareness Q1">Brand Awareness Q1</option>
            <option value="Product Launch">Product Launch</option>
          </select>
        </div>
      </div>
      
      <div class="space-y-3">
        <div v-for="(step, index) in conversionFunnel" :key="step.name" 
             class="relative">
          <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium"
                   :class="getFunnelStepColor(index)">
                {{ index + 1 }}
              </div>
              <div>
                <div class="text-sm font-medium text-gray-900">{{ step.name }}</div>
                <div class="text-xs text-gray-600">{{ step.description }}</div>
              </div>
            </div>
            <div class="text-right">
              <div class="text-lg font-bold text-gray-900">{{ formatNumber(step.count) }}</div>
              <div class="text-xs text-gray-600">{{ step.rate }}% conversion</div>
            </div>
          </div>
          
          <!-- Funnel connector -->
          <div v-if="index < conversionFunnel.length - 1" 
               class="flex items-center justify-center py-2">
            <div class="w-0.5 h-4 bg-gray-300"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Conversion Events -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-sm font-medium text-gray-700">Conversion Events</h4>
        <div class="flex items-center space-x-2">
          <select 
            v-model="selectedEventType" 
            @change="filterEvents"
            class="text-xs border border-gray-300 rounded px-2 py-1"
          >
            <option value="">All Events</option>
            <option value="purchase">Purchase</option>
            <option value="lead">Lead</option>
            <option value="signup">Sign Up</option>
            <option value="download">Download</option>
          </select>
          <select 
            v-model="selectedPlatform" 
            @change="filterEvents"
            class="text-xs border border-gray-300 rounded px-2 py-1"
          >
            <option value="">All Platforms</option>
            <option value="Meta">Meta</option>
            <option value="Google">Google</option>
            <option value="TikTok">TikTok</option>
            <option value="Snapchat">Snapchat</option>
          </select>
        </div>
      </div>
      
      <div class="space-y-3 max-h-80 overflow-y-auto">
        <div v-for="event in filteredEvents" :key="event.id" 
             class="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
          <div class="flex items-start justify-between mb-3">
            <div class="flex items-start space-x-3">
              <div class="p-2 rounded-lg" :class="getEventTypeColor(event.type)">
                <Icon :name="getEventTypeIcon(event.type)" class="w-4 h-4" />
              </div>
              <div>
                <div class="flex items-center space-x-2 mb-1">
                  <h5 class="text-sm font-medium text-gray-900">{{ event.name }}</h5>
                  <span class="text-xs px-2 py-1 rounded-full" :class="getEventStatusColor(event.status)">
                    {{ event.status.toUpperCase() }}
                  </span>
                </div>
                <p class="text-xs text-gray-600">{{ event.platform }} • {{ event.campaign }}</p>
              </div>
            </div>
            <div class="relative">
              <button 
                @click="toggleEventMenu(event.id)"
                class="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <Icon name="more-vertical" class="w-4 h-4" />
              </button>
              <div v-if="openMenuId === event.id" 
                   class="absolute right-0 mt-1 w-32 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                <button 
                  @click="viewEventDetails(event)"
                  class="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                >
                  View Details
                </button>
                <button 
                  @click="testEvent(event)"
                  class="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                >
                  Test Event
                </button>
                <button 
                  @click="editEvent(event)"
                  class="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                >
                  Edit Event
                </button>
              </div>
            </div>
          </div>
          
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-3">
            <div class="text-center p-2 bg-gray-50 rounded">
              <div class="text-sm font-medium text-gray-900">{{ formatNumber(event.conversions) }}</div>
              <div class="text-xs text-gray-600">Conversions</div>
            </div>
            <div class="text-center p-2 bg-gray-50 rounded">
              <div class="text-sm font-medium text-gray-900">{{ event.conversionRate }}%</div>
              <div class="text-xs text-gray-600">Conv. Rate</div>
            </div>
            <div class="text-center p-2 bg-gray-50 rounded">
              <div class="text-sm font-medium text-gray-900">{{ formatCurrency(event.cpa) }}</div>
              <div class="text-xs text-gray-600">CPA</div>
            </div>
            <div class="text-center p-2 bg-gray-50 rounded">
              <div class="text-sm font-medium text-gray-900">{{ formatCurrency(event.value) }}</div>
              <div class="text-xs text-gray-600">Total Value</div>
            </div>
          </div>
          
          <div class="flex items-center justify-between text-xs text-gray-500">
            <div class="flex items-center space-x-4">
              <span>Pixel ID: {{ event.pixelId }}</span>
              <span>Last fired: {{ formatTime(event.lastFired) }}</span>
            </div>
            <div class="flex items-center space-x-2">
              <div class="w-2 h-2 rounded-full" :class="event.isTracking ? 'bg-green-500' : 'bg-red-500'"></div>
              <span>{{ event.isTracking ? 'Tracking' : 'Not tracking' }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Attribution Analysis -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-sm font-medium text-gray-700">Attribution Analysis</h4>
        <select 
          v-model="selectedAttributionModel" 
          class="text-xs border border-gray-300 rounded px-2 py-1"
        >
          <option value="first_click">First Click</option>
          <option value="last_click">Last Click</option>
          <option value="linear">Linear</option>
          <option value="time_decay">Time Decay</option>
        </select>
      </div>
      
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Attribution by Channel -->
        <div>
          <h5 class="text-xs font-medium text-gray-600 mb-3">Conversions by Channel</h5>
          <div class="space-y-2">
            <div v-for="channel in attributionByChannel" :key="channel.name" 
                 class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div class="flex items-center space-x-3">
                <div class="w-3 h-3 rounded-full" :style="{ backgroundColor: channel.color }"></div>
                <span class="text-sm font-medium text-gray-900">{{ channel.name }}</span>
              </div>
              <div class="text-right">
                <div class="text-sm font-medium text-gray-900">{{ channel.conversions }}</div>
                <div class="text-xs text-gray-600">{{ channel.percentage }}%</div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Attribution by Campaign -->
        <div>
          <h5 class="text-xs font-medium text-gray-600 mb-3">Conversions by Campaign</h5>
          <div class="space-y-2">
            <div v-for="campaign in attributionByCampaign" :key="campaign.name" 
                 class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <div class="text-sm font-medium text-gray-900">{{ campaign.name }}</div>
                <div class="text-xs text-gray-600">{{ campaign.platform }}</div>
              </div>
              <div class="text-right">
                <div class="text-sm font-medium text-gray-900">{{ campaign.conversions }}</div>
                <div class="text-xs text-gray-600">{{ formatCurrency(campaign.value) }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Conversion Insights -->
    <div class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-4">AI Insights & Recommendations</h4>
      <div class="space-y-3">
        <div v-for="insight in conversionInsights" :key="insight.id" 
             class="p-4 border border-blue-200 bg-blue-50 rounded-lg">
          <div class="flex items-start justify-between">
            <div class="flex items-start space-x-3">
              <Icon name="lightbulb" class="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <div class="text-sm font-medium text-blue-900">{{ insight.title }}</div>
                <div class="text-xs text-blue-700 mt-1">{{ insight.description }}</div>
                <div class="text-xs text-blue-600 mt-2 font-medium">{{ insight.impact }}</div>
              </div>
            </div>
            <button 
              @click="applyInsight(insight)"
              class="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="pt-4 border-t border-gray-200">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <button 
            @click="exportConversionReport"
            class="text-sm text-green-600 hover:text-green-800 font-medium"
          >
            Export Report
          </button>
          <button 
            @click="showConversionTest = true"
            class="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Test Conversions
          </button>
          <button 
            @click="showAttributionSettings = true"
            class="text-sm text-purple-600 hover:text-purple-800 font-medium"
          >
            Attribution Settings
          </button>
        </div>
        <div class="text-xs text-gray-500">
          Last updated: {{ formatTime(lastUpdated) }}
        </div>
      </div>
    </div>

    <!-- Conversion Setup Modal -->
    <div v-if="showConversionSetup" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-2xl mx-4">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-lg font-semibold text-gray-900">Setup Conversion Tracking</h3>
          <button @click="showConversionSetup = false" class="text-gray-400 hover:text-gray-600">
            <Icon name="x" class="w-5 h-5" />
          </button>
        </div>
        
        <form @submit.prevent="setupConversion" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Event Name</label>
              <input 
                v-model="newConversion.name" 
                type="text" 
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Event Type</label>
              <select 
                v-model="newConversion.type" 
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">Select type</option>
                <option value="purchase">Purchase</option>
                <option value="lead">Lead</option>
                <option value="signup">Sign Up</option>
                <option value="download">Download</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Platform</label>
              <select 
                v-model="newConversion.platform" 
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">Select platform</option>
                <option value="Meta">Meta</option>
                <option value="Google">Google</option>
                <option value="TikTok">TikTok</option>
                <option value="Snapchat">Snapchat</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Campaign</label>
              <select 
                v-model="newConversion.campaign" 
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">Select campaign</option>
                <option value="Summer Sale 2024">Summer Sale 2024</option>
                <option value="Brand Awareness Q1">Brand Awareness Q1</option>
                <option value="Product Launch">Product Launch</option>
                <option value="Retargeting Campaign">Retargeting Campaign</option>
              </select>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Conversion Value ($)</label>
            <input 
              v-model.number="newConversion.value" 
              type="number" 
              step="0.01"
              min="0"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Tracking Code</label>
            <textarea 
              v-model="newConversion.trackingCode" 
              rows="4"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Paste your tracking pixel or code here..."
            ></textarea>
          </div>
          
          <div class="flex items-center space-x-2">
            <input 
              v-model="newConversion.isActive" 
              type="checkbox" 
              id="active" 
              class="rounded border-gray-300 text-green-600 focus:ring-green-500"
            />
            <label for="active" class="text-sm text-gray-700">Activate tracking immediately</label>
          </div>
          
          <div class="flex items-center justify-end space-x-3 pt-4">
            <button 
              type="button" 
              @click="showConversionSetup = false"
              class="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              class="px-4 py-2 bg-green-600 text-white text-sm rounded-md hover:bg-green-700"
            >
              Setup Tracking
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Conversion Test Modal -->
    <div v-if="showConversionTest" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-lg mx-4">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-lg font-semibold text-gray-900">Test Conversion Events</h3>
          <button @click="showConversionTest = false" class="text-gray-400 hover:text-gray-600">
            <Icon name="x" class="w-5 h-5" />
          </button>
        </div>
        
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Select Event to Test</label>
            <select class="w-full px-3 py-2 border border-gray-300 rounded-md">
              <option>Purchase Event - Summer Sale</option>
              <option>Lead Event - Contact Form</option>
              <option>Sign Up Event - Newsletter</option>
            </select>
          </div>
          
          <div class="bg-gray-50 rounded-lg p-4">
            <h4 class="text-sm font-medium text-gray-700 mb-3">Test Results</h4>
            <div class="space-y-2 text-sm">
              <div class="flex items-center justify-between">
                <span class="text-gray-600">Event Status:</span>
                <span class="text-green-600 font-medium">✓ Active</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-gray-600">Pixel Status:</span>
                <span class="text-green-600 font-medium">✓ Firing</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-gray-600">Last Test:</span>
                <span class="text-gray-900">2 minutes ago</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-gray-600">Test Result:</span>
                <span class="text-green-600 font-medium">✓ Successful</span>
              </div>
            </div>
          </div>
          
          <div class="flex items-center justify-end space-x-3 pt-4">
            <button 
              @click="showConversionTest = false"
              class="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
            >
              Close
            </button>
            <button 
              @click="runConversionTest"
              class="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700"
            >
              Run Test
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Icon from '@/components/ui/Icon.vue'

interface ConversionOverview {
  totalConversions: string
  conversionsChange: number
  conversionRate: number
  rateChange: number
  avgCPA: string
  cpaChange: number
  conversionValue: string
  valueChange: number
}

interface FunnelStep {
  name: string
  description: string
  count: number
  rate: number
}

interface ConversionEvent {
  id: string
  name: string
  type: 'purchase' | 'lead' | 'signup' | 'download' | 'custom'
  platform: string
  campaign: string
  status: 'active' | 'paused' | 'error'
  conversions: number
  conversionRate: number
  cpa: number
  value: number
  pixelId: string
  lastFired: string
  isTracking: boolean
}

interface AttributionData {
  name: string
  conversions: number
  percentage: number
  color?: string
  platform?: string
  value?: number
}

interface ConversionInsight {
  id: string
  title: string
  description: string
  impact: string
}

interface NewConversion {
  name: string
  type: string
  platform: string
  campaign: string
  value: number | null
  trackingCode: string
  isActive: boolean
}

// Props
interface Props {
  refreshInterval?: number
}

const props = withDefaults(defineProps<Props>(), {
  refreshInterval: 120000 // 2 minutes
})

// Reactive data
const isRefreshing = ref(false)
const showConversionSetup = ref(false)
const showConversionTest = ref(false)
const showAttributionSettings = ref(false)
const selectedTimeframe = ref('30d')
const selectedCampaign = ref('')
const selectedEventType = ref('')
const selectedPlatform = ref('')
const selectedAttributionModel = ref('last_click')
const openMenuId = ref<string | null>(null)
const lastUpdated = ref(new Date().toISOString())

const newConversion = ref<NewConversion>({
  name: '',
  type: '',
  platform: '',
  campaign: '',
  value: null,
  trackingCode: '',
  isActive: true
})

const conversionOverview = ref<ConversionOverview>({
  totalConversions: '2,847',
  conversionsChange: 18.5,
  conversionRate: 3.2,
  rateChange: 12.8,
  avgCPA: '$24.50',
  cpaChange: -8.3,
  conversionValue: '$69,755',
  valueChange: 22.1
})

const conversionFunnel = ref<FunnelStep[]>([
  {
    name: 'Impressions',
    description: 'Ad views across all platforms',
    count: 2450000,
    rate: 100
  },
  {
    name: 'Clicks',
    description: 'Users who clicked on ads',
    count: 88200,
    rate: 3.6
  },
  {
    name: 'Landing Page Views',
    description: 'Users who reached landing page',
    count: 79380,
    rate: 90.0
  },
  {
    name: 'Add to Cart',
    description: 'Users who added items to cart',
    count: 15876,
    rate: 20.0
  },
  {
    name: 'Checkout Started',
    description: 'Users who started checkout',
    count: 7938,
    rate: 50.0
  },
  {
    name: 'Purchase',
    description: 'Completed purchases',
    count: 2847,
    rate: 35.9
  }
])

const conversionEvents = ref<ConversionEvent[]>([
  {
    id: '1',
    name: 'Purchase Event',
    type: 'purchase',
    platform: 'Meta',
    campaign: 'Summer Sale 2024',
    status: 'active',
    conversions: 1245,
    conversionRate: 3.8,
    cpa: 22.50,
    value: 28012.50,
    pixelId: 'FB_12345',
    lastFired: '2024-01-15T14:30:00Z',
    isTracking: true
  },
  {
    id: '2',
    name: 'Lead Generation',
    type: 'lead',
    platform: 'Google',
    campaign: 'Brand Awareness Q1',
    status: 'active',
    conversions: 892,
    conversionRate: 4.2,
    cpa: 18.75,
    value: 16725.00,
    pixelId: 'GA_67890',
    lastFired: '2024-01-15T13:45:00Z',
    isTracking: true
  },
  {
    id: '3',
    name: 'Newsletter Signup',
    type: 'signup',
    platform: 'TikTok',
    campaign: 'Product Launch',
    status: 'active',
    conversions: 456,
    conversionRate: 2.9,
    cpa: 12.30,
    value: 5608.80,
    pixelId: 'TT_11111',
    lastFired: '2024-01-15T12:20:00Z',
    isTracking: true
  },
  {
    id: '4',
    name: 'App Download',
    type: 'download',
    platform: 'Snapchat',
    campaign: 'Mobile App Campaign',
    status: 'paused',
    conversions: 254,
    conversionRate: 1.8,
    cpa: 35.20,
    value: 8940.80,
    pixelId: 'SC_22222',
    lastFired: '2024-01-14T16:10:00Z',
    isTracking: false
  }
])

const attributionByChannel = ref<AttributionData[]>([
  { name: 'Meta', conversions: 1245, percentage: 43.7, color: '#1877F2' },
  { name: 'Google', conversions: 892, percentage: 31.3, color: '#4285F4' },
  { name: 'TikTok', conversions: 456, percentage: 16.0, color: '#000000' },
  { name: 'Snapchat', conversions: 254, percentage: 8.9, color: '#FFFC00' }
])

const attributionByCampaign = ref<AttributionData[]>([
  { name: 'Summer Sale 2024', platform: 'Meta', conversions: 1245, value: 28012.50 },
  { name: 'Brand Awareness Q1', platform: 'Google', conversions: 892, value: 16725.00 },
  { name: 'Product Launch', platform: 'TikTok', conversions: 456, value: 5608.80 },
  { name: 'Mobile App Campaign', platform: 'Snapchat', conversions: 254, value: 8940.80 }
])

const conversionInsights = ref<ConversionInsight[]>([
  {
    id: '1',
    title: 'Optimize Checkout Flow',
    description: 'High cart abandonment rate detected. Consider simplifying checkout process.',
    impact: 'Potential +25% conversion rate improvement'
  },
  {
    id: '2',
    title: 'Mobile Conversion Opportunity',
    description: 'Mobile traffic has lower conversion rate. Optimize mobile experience.',
    impact: 'Potential +18% mobile conversions'
  },
  {
    id: '3',
    title: 'Retargeting Pixel Setup',
    description: 'Setup retargeting pixels for users who viewed product pages.',
    impact: 'Potential +30% return visitor conversions'
  }
])

// Computed
const filteredEvents = computed(() => {
  let filtered = conversionEvents.value
  
  if (selectedEventType.value) {
    filtered = filtered.filter(e => e.type === selectedEventType.value)
  }
  
  if (selectedPlatform.value) {
    filtered = filtered.filter(e => e.platform === selectedPlatform.value)
  }
  
  return filtered
})

// Methods
const refreshData = async () => {
  isRefreshing.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    lastUpdated.value = new Date().toISOString()
  } catch (error) {
    console.error('Failed to refresh conversion data:', error)
  } finally {
    isRefreshing.value = false
  }
}

const filterEvents = () => {
  // Filtering is handled by computed property
}

const toggleEventMenu = (eventId: string) => {
  openMenuId.value = openMenuId.value === eventId ? null : eventId
}

const viewEventDetails = (event: ConversionEvent) => {
  openMenuId.value = null
  console.log('Viewing event details:', event.name)
}

const testEvent = (event: ConversionEvent) => {
  openMenuId.value = null
  console.log('Testing event:', event.name)
}

const editEvent = (event: ConversionEvent) => {
  openMenuId.value = null
  console.log('Editing event:', event.name)
}

const applyInsight = (insight: ConversionInsight) => {
  console.log('Applying insight:', insight.title)
  conversionInsights.value = conversionInsights.value.filter(i => i.id !== insight.id)
}

const setupConversion = async () => {
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    console.log('Setting up conversion:', newConversion.value)
    showConversionSetup.value = false
    
    // Reset form
    newConversion.value = {
      name: '',
      type: '',
      platform: '',
      campaign: '',
      value: null,
      trackingCode: '',
      isActive: true
    }
  } catch (error) {
    console.error('Failed to setup conversion:', error)
  }
}

const runConversionTest = () => {
  console.log('Running conversion test...')
}

const exportConversionReport = () => {
  console.log('Exporting conversion report...')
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

const getFunnelStepColor = (index: number): string => {
  const colors = [
    'bg-blue-600 text-white',
    'bg-green-600 text-white',
    'bg-yellow-600 text-white',
    'bg-orange-600 text-white',
    'bg-red-600 text-white',
    'bg-purple-600 text-white'
  ]
  return colors[index] || 'bg-gray-600 text-white'
}

const getEventTypeColor = (type: string): string => {
  const colors = {
    'purchase': 'bg-green-100 text-green-600',
    'lead': 'bg-blue-100 text-blue-600',
    'signup': 'bg-yellow-100 text-yellow-600',
    'download': 'bg-purple-100 text-purple-600',
    'custom': 'bg-gray-100 text-gray-600'
  }
  return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-600'
}

const getEventTypeIcon = (type: string): string => {
  const icons = {
    'purchase': 'shopping-cart',
    'lead': 'user-plus',
    'signup': 'user-check',
    'download': 'download',
    'custom': 'target'
  }
  return icons[type as keyof typeof icons] || 'target'
}

const getEventStatusColor = (status: string): string => {
  const colors = {
    'active': 'bg-green-100 text-green-800',
    'paused': 'bg-yellow-100 text-yellow-800',
    'error': 'bg-red-100 text-red-800'
  }
  return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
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
.conversion-tracking-card {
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


