<template>
  <div class="creative-performance-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 rounded-lg bg-pink-600">
          <Icon name="image" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">Creative Performance</h3>
          <p class="text-sm text-gray-500">Analyze and optimize your creative assets</p>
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
          @click="showCreativeUpload = true"
          class="px-3 py-1 bg-pink-600 text-white text-xs rounded-md hover:bg-pink-700 transition-colors"
        >
          Upload Creative
        </button>
      </div>
    </div>

    <!-- Performance Overview -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="text-center p-4 bg-blue-50 rounded-lg">
        <div class="text-2xl font-bold text-blue-600">{{ creativeOverview.totalCreatives }}</div>
        <div class="text-xs text-blue-600 font-medium">Total Creatives</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(creativeOverview.creativesChange)">{{ formatChange(creativeOverview.creativesChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-green-50 rounded-lg">
        <div class="text-2xl font-bold text-green-600">{{ creativeOverview.avgCTR }}%</div>
        <div class="text-xs text-green-600 font-medium">Avg. CTR</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(creativeOverview.ctrChange)">{{ formatChange(creativeOverview.ctrChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-yellow-50 rounded-lg">
        <div class="text-2xl font-bold text-yellow-600">{{ creativeOverview.avgCVR }}%</div>
        <div class="text-xs text-yellow-600 font-medium">Avg. CVR</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(creativeOverview.cvrChange)">{{ formatChange(creativeOverview.cvrChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-purple-50 rounded-lg">
        <div class="text-2xl font-bold text-purple-600">{{ creativeOverview.avgCPA }}</div>
        <div class="text-xs text-purple-600 font-medium">Avg. CPA</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(-creativeOverview.cpaChange)">{{ formatChange(creativeOverview.cpaChange) }}</span>
        </div>
      </div>
    </div>

    <!-- Creative Performance List -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-sm font-medium text-gray-700">Top Performing Creatives</h4>
        <div class="flex items-center space-x-2">
          <select 
            v-model="selectedSortBy" 
            @change="sortCreatives"
            class="text-xs border border-gray-300 rounded px-2 py-1"
          >
            <option value="ctr">CTR</option>
            <option value="cvr">CVR</option>
            <option value="cpa">CPA</option>
            <option value="spend">Spend</option>
            <option value="impressions">Impressions</option>
          </select>
          <select 
            v-model="selectedCreativeType" 
            @change="filterCreatives"
            class="text-xs border border-gray-300 rounded px-2 py-1"
          >
            <option value="">All Types</option>
            <option value="image">Image</option>
            <option value="video">Video</option>
            <option value="carousel">Carousel</option>
            <option value="collection">Collection</option>
          </select>
        </div>
      </div>
      
      <div class="space-y-3 max-h-96 overflow-y-auto">
        <div v-for="creative in filteredCreatives" :key="creative.id" 
             class="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
          <div class="flex items-start space-x-4">
            <!-- Creative Preview -->
            <div class="flex-shrink-0">
              <div class="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden">
                <img v-if="creative.thumbnail" 
                     :src="creative.thumbnail" 
                     :alt="creative.name"
                     class="w-full h-full object-cover" />
                <div v-else class="w-full h-full flex items-center justify-center">
                  <Icon :name="getCreativeTypeIcon(creative.type)" class="w-6 h-6 text-gray-400" />
                </div>
              </div>
            </div>
            
            <!-- Creative Info -->
            <div class="flex-1">
              <div class="flex items-center justify-between mb-2">
                <div>
                  <h5 class="text-sm font-medium text-gray-900">{{ creative.name }}</h5>
                  <p class="text-xs text-gray-500">{{ creative.type }} • {{ creative.platform }} • {{ creative.campaign }}</p>
                </div>
                <div class="flex items-center space-x-2">
                  <span class="text-xs px-2 py-1 rounded-full" :class="getPerformanceBadgeColor(creative.performance)">
                    {{ creative.performance.toUpperCase() }}
                  </span>
                  <div class="relative">
                    <button 
                      @click="toggleCreativeMenu(creative.id)"
                      class="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <Icon name="more-vertical" class="w-4 h-4" />
                    </button>
                    <div v-if="openMenuId === creative.id" 
                         class="absolute right-0 mt-1 w-32 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                      <button 
                        @click="viewCreativeDetails(creative)"
                        class="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                      >
                        View Details
                      </button>
                      <button 
                        @click="duplicateCreative(creative)"
                        class="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                      >
                        Duplicate
                      </button>
                      <button 
                        @click="pauseCreative(creative)"
                        class="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                      >
                        {{ creative.status === 'active' ? 'Pause' : 'Activate' }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              
              <div class="grid grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
                <div>
                  <span class="text-gray-600">CTR:</span>
                  <span class="font-medium ml-1" :class="creative.ctr >= 2 ? 'text-green-600' : 'text-gray-900'">
                    {{ creative.ctr }}%
                  </span>
                </div>
                <div>
                  <span class="text-gray-600">CVR:</span>
                  <span class="font-medium ml-1" :class="creative.cvr >= 1 ? 'text-green-600' : 'text-gray-900'">
                    {{ creative.cvr }}%
                  </span>
                </div>
                <div>
                  <span class="text-gray-600">CPA:</span>
                  <span class="font-medium ml-1">{{ formatCurrency(creative.cpa) }}</span>
                </div>
                <div>
                  <span class="text-gray-600">Spend:</span>
                  <span class="font-medium ml-1">{{ formatCurrency(creative.spend) }}</span>
                </div>
                <div>
                  <span class="text-gray-600">Impressions:</span>
                  <span class="font-medium ml-1">{{ formatNumber(creative.impressions) }}</span>
                </div>
              </div>
              
              <div class="mt-3 flex items-center justify-between">
                <div class="text-xs text-gray-500">
                  Created: {{ formatDate(creative.createdAt) }} • 
                  Last updated: {{ formatTime(creative.lastUpdated) }}
                </div>
                <div class="w-24 bg-gray-200 rounded-full h-1.5">
                  <div class="bg-pink-600 h-1.5 rounded-full transition-all duration-500" 
                       :style="{ width: `${creative.score}%` }"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Creative Insights -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <!-- Performance by Type -->
      <div>
        <h4 class="text-sm font-medium text-gray-700 mb-4">Performance by Creative Type</h4>
        <div class="space-y-3">
          <div v-for="typePerf in creativeTypePerformance" :key="typePerf.type" 
               class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div class="flex items-center space-x-3">
              <Icon :name="getCreativeTypeIcon(typePerf.type)" class="w-4 h-4 text-gray-600" />
              <div>
                <div class="text-sm font-medium text-gray-900">{{ typePerf.type }}</div>
                <div class="text-xs text-gray-500">{{ typePerf.count }} creatives</div>
              </div>
            </div>
            <div class="text-right">
              <div class="text-sm font-medium text-gray-900">{{ typePerf.avgCTR }}%</div>
              <div class="text-xs" :class="getChangeColor(typePerf.change)">
                {{ formatChange(typePerf.change) }}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Creative Recommendations -->
      <div>
        <h4 class="text-sm font-medium text-gray-700 mb-4">AI Recommendations</h4>
        <div class="space-y-2">
          <div v-for="recommendation in creativeRecommendations" :key="recommendation.id" 
               class="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div class="flex items-start justify-between">
              <div class="flex items-start space-x-2">
                <Icon name="lightbulb" class="w-4 h-4 text-blue-600 mt-0.5" />
                <div>
                  <div class="text-sm font-medium text-blue-900">{{ recommendation.title }}</div>
                  <div class="text-xs text-blue-700 mt-1">{{ recommendation.description }}</div>
                </div>
              </div>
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
    </div>

    <!-- Creative Testing -->
    <div v-if="activeTests.length > 0" class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-4">Active A/B Tests</h4>
      <div class="space-y-3">
        <div v-for="test in activeTests" :key="test.id" 
             class="border border-gray-200 rounded-lg p-4">
          <div class="flex items-center justify-between mb-3">
            <div>
              <h5 class="text-sm font-medium text-gray-900">{{ test.name }}</h5>
              <p class="text-xs text-gray-600">{{ test.description }}</p>
            </div>
            <div class="flex items-center space-x-2">
              <span class="text-xs px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full">
                {{ test.status }}
              </span>
              <span class="text-xs text-gray-500">{{ test.confidence }}% confidence</span>
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div v-for="variant in test.variants" :key="variant.id" 
                 class="p-3 border rounded-lg" 
                 :class="variant.isWinner ? 'border-green-300 bg-green-50' : 'border-gray-200'">
              <div class="flex items-center justify-between mb-2">
                <span class="text-sm font-medium">{{ variant.name }}</span>
                <span v-if="variant.isWinner" class="text-xs text-green-600 font-medium">Winner</span>
              </div>
              <div class="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span class="text-gray-600">CTR:</span>
                  <span class="font-medium ml-1">{{ variant.ctr }}%</span>
                </div>
                <div>
                  <span class="text-gray-600">CVR:</span>
                  <span class="font-medium ml-1">{{ variant.cvr }}%</span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="mt-3 flex items-center justify-between">
            <div class="text-xs text-gray-500">
              Started: {{ formatDate(test.startDate) }} • 
              {{ test.daysRemaining }} days remaining
            </div>
            <button 
              @click="viewTestDetails(test)"
              class="text-xs text-blue-600 hover:text-blue-800 font-medium"
            >
              View Details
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
            @click="startABTest"
            class="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Start A/B Test
          </button>
          <button 
            @click="exportCreativeReport"
            class="text-sm text-green-600 hover:text-green-800 font-medium"
          >
            Export Report
          </button>
        </div>
        <div class="text-xs text-gray-500">
          Last updated: {{ formatTime(lastUpdated) }}
        </div>
      </div>
    </div>

    <!-- Creative Upload Modal -->
    <div v-if="showCreativeUpload" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-2xl mx-4">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-lg font-semibold text-gray-900">Upload Creative</h3>
          <button @click="showCreativeUpload = false" class="text-gray-400 hover:text-gray-600">
            <Icon name="x" class="w-5 h-5" />
          </button>
        </div>
        
        <form @submit.prevent="uploadCreative" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Creative Name</label>
            <input 
              v-model="newCreative.name" 
              type="text" 
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select 
                v-model="newCreative.type" 
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
              >
                <option value="">Select type</option>
                <option value="image">Image</option>
                <option value="video">Video</option>
                <option value="carousel">Carousel</option>
                <option value="collection">Collection</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Platform</label>
              <select 
                v-model="newCreative.platform" 
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
              >
                <option value="">Select platform</option>
                <option value="Meta">Meta</option>
                <option value="TikTok">TikTok</option>
                <option value="Snapchat">Snapchat</option>
                <option value="Google">Google</option>
              </select>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Campaign</label>
            <select 
              v-model="newCreative.campaign" 
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
            >
              <option value="">Select campaign</option>
              <option value="Summer Sale 2024">Summer Sale 2024</option>
              <option value="Brand Awareness Q1">Brand Awareness Q1</option>
              <option value="Product Launch">Product Launch</option>
              <option value="Retargeting Campaign">Retargeting Campaign</option>
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">File Upload</label>
            <div class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <Icon name="upload" class="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p class="text-sm text-gray-600">Drag and drop your creative file here, or click to browse</p>
              <input type="file" class="hidden" accept="image/*,video/*" />
            </div>
          </div>
          
          <div class="flex items-center justify-end space-x-3 pt-4">
            <button 
              type="button" 
              @click="showCreativeUpload = false"
              class="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              class="px-4 py-2 bg-pink-600 text-white text-sm rounded-md hover:bg-pink-700"
            >
              Upload Creative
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

interface CreativeOverview {
  totalCreatives: number
  creativesChange: number
  avgCTR: number
  ctrChange: number
  avgCVR: number
  cvrChange: number
  avgCPA: string
  cpaChange: number
}

interface Creative {
  id: string
  name: string
  type: 'image' | 'video' | 'carousel' | 'collection'
  platform: string
  campaign: string
  status: 'active' | 'paused' | 'draft'
  performance: 'excellent' | 'good' | 'average' | 'poor'
  ctr: number
  cvr: number
  cpa: number
  spend: number
  impressions: number
  score: number
  thumbnail?: string
  createdAt: string
  lastUpdated: string
}

interface CreativeTypePerformance {
  type: string
  count: number
  avgCTR: number
  change: number
}

interface CreativeRecommendation {
  id: string
  title: string
  description: string
}

interface ABTest {
  id: string
  name: string
  description: string
  status: string
  confidence: number
  startDate: string
  daysRemaining: number
  variants: {
    id: string
    name: string
    ctr: number
    cvr: number
    isWinner: boolean
  }[]
}

interface NewCreative {
  name: string
  type: string
  platform: string
  campaign: string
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
const showCreativeUpload = ref(false)
const selectedSortBy = ref('ctr')
const selectedCreativeType = ref('')
const openMenuId = ref<string | null>(null)
const lastUpdated = ref(new Date().toISOString())

const newCreative = ref<NewCreative>({
  name: '',
  type: '',
  platform: '',
  campaign: ''
})

const creativeOverview = ref<CreativeOverview>({
  totalCreatives: 156,
  creativesChange: 12.5,
  avgCTR: 3.8,
  ctrChange: 8.2,
  avgCVR: 2.4,
  cvrChange: -2.1,
  avgCPA: '$24.50',
  cpaChange: 5.7
})

const creatives = ref<Creative[]>([
  {
    id: '1',
    name: 'Summer Sale Hero Image',
    type: 'image',
    platform: 'Meta',
    campaign: 'Summer Sale 2024',
    status: 'active',
    performance: 'excellent',
    ctr: 4.8,
    cvr: 3.2,
    cpa: 18.50,
    spend: 2450.75,
    impressions: 125000,
    score: 92,
    thumbnail: '/api/placeholder/64/64',
    createdAt: '2024-01-10T10:00:00Z',
    lastUpdated: '2024-01-15T14:30:00Z'
  },
  {
    id: '2',
    name: 'Product Demo Video',
    type: 'video',
    platform: 'TikTok',
    campaign: 'Product Launch',
    status: 'active',
    performance: 'good',
    ctr: 3.6,
    cvr: 2.8,
    cpa: 22.30,
    spend: 1890.25,
    impressions: 98000,
    score: 78,
    thumbnail: '/api/placeholder/64/64',
    createdAt: '2024-01-08T15:20:00Z',
    lastUpdated: '2024-01-15T12:15:00Z'
  },
  {
    id: '3',
    name: 'Brand Story Carousel',
    type: 'carousel',
    platform: 'Instagram',
    campaign: 'Brand Awareness Q1',
    status: 'active',
    performance: 'good',
    ctr: 4.1,
    cvr: 1.9,
    cpa: 28.90,
    spend: 1560.80,
    impressions: 87000,
    score: 85,
    thumbnail: '/api/placeholder/64/64',
    createdAt: '2024-01-05T09:45:00Z',
    lastUpdated: '2024-01-15T11:20:00Z'
  },
  {
    id: '4',
    name: 'Retargeting Static Ad',
    type: 'image',
    platform: 'Google',
    campaign: 'Retargeting Campaign',
    status: 'paused',
    performance: 'average',
    ctr: 2.1,
    cvr: 1.5,
    cpa: 35.20,
    spend: 890.45,
    impressions: 65000,
    score: 58,
    thumbnail: '/api/placeholder/64/64',
    createdAt: '2024-01-03T16:30:00Z',
    lastUpdated: '2024-01-14T10:45:00Z'
  }
])

const creativeTypePerformance = ref<CreativeTypePerformance[]>([
  { type: 'Video', count: 45, avgCTR: 4.2, change: 12.5 },
  { type: 'Image', count: 78, avgCTR: 3.6, change: 5.8 },
  { type: 'Carousel', count: 23, avgCTR: 3.9, change: 8.1 },
  { type: 'Collection', count: 10, avgCTR: 2.8, change: -2.3 }
])

const creativeRecommendations = ref<CreativeRecommendation[]>([
  {
    id: '1',
    title: 'Test Video Format for Top Campaign',
    description: 'Summer Sale 2024 shows strong image performance. Test video creatives for potential uplift.'
  },
  {
    id: '2',
    title: 'Refresh Underperforming Creatives',
    description: '3 creatives have CTR below 2%. Consider pausing or refreshing with new variants.'
  },
  {
    id: '3',
    title: 'Expand Winning Creative Elements',
    description: 'Hero image shows strong performance. Test similar color schemes and layouts.'
  }
])

const activeTests = ref<ABTest[]>([
  {
    id: '1',
    name: 'CTA Button Color Test',
    description: 'Testing red vs blue CTA buttons',
    status: 'Running',
    confidence: 87,
    startDate: '2024-01-10T00:00:00Z',
    daysRemaining: 5,
    variants: [
      { id: 'a', name: 'Red Button', ctr: 4.2, cvr: 2.8, isWinner: true },
      { id: 'b', name: 'Blue Button', ctr: 3.6, cvr: 2.1, isWinner: false }
    ]
  },
  {
    id: '2',
    name: 'Headline Copy Test',
    description: 'Testing emotional vs rational headlines',
    status: 'Running',
    confidence: 65,
    startDate: '2024-01-12T00:00:00Z',
    daysRemaining: 8,
    variants: [
      { id: 'a', name: 'Emotional', ctr: 3.8, cvr: 2.4, isWinner: false },
      { id: 'b', name: 'Rational', ctr: 3.9, cvr: 2.6, isWinner: false }
    ]
  }
])

// Computed
const filteredCreatives = computed(() => {
  let filtered = creatives.value
  
  if (selectedCreativeType.value) {
    filtered = filtered.filter(c => c.type === selectedCreativeType.value)
  }
  
  // Sort by selected metric
  filtered.sort((a, b) => {
    switch (selectedSortBy.value) {
      case 'ctr':
        return b.ctr - a.ctr
      case 'cvr':
        return b.cvr - a.cvr
      case 'cpa':
        return a.cpa - b.cpa
      case 'spend':
        return b.spend - a.spend
      case 'impressions':
        return b.impressions - a.impressions
      default:
        return 0
    }
  })
  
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
    console.error('Failed to refresh creative data:', error)
  } finally {
    isRefreshing.value = false
  }
}

const sortCreatives = () => {
  // Sorting is handled by computed property
}

const filterCreatives = () => {
  // Filtering is handled by computed property
}

const toggleCreativeMenu = (creativeId: string) => {
  openMenuId.value = openMenuId.value === creativeId ? null : creativeId
}

const viewCreativeDetails = (creative: Creative) => {
  openMenuId.value = null
  console.log('Viewing creative details:', creative.name)
}

const duplicateCreative = (creative: Creative) => {
  openMenuId.value = null
  console.log('Duplicating creative:', creative.name)
}

const pauseCreative = (creative: Creative) => {
  openMenuId.value = null
  creative.status = creative.status === 'active' ? 'paused' : 'active'
  console.log(`Creative ${creative.name} ${creative.status}`)
}

const applyRecommendation = (recommendation: CreativeRecommendation) => {
  console.log('Applying recommendation:', recommendation.title)
  creativeRecommendations.value = creativeRecommendations.value.filter(r => r.id !== recommendation.id)
}

const viewTestDetails = (test: ABTest) => {
  console.log('Viewing test details:', test.name)
}

const startABTest = () => {
  console.log('Starting new A/B test...')
}

const exportCreativeReport = () => {
  console.log('Exporting creative report...')
}

const uploadCreative = async () => {
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    console.log('Uploading creative:', newCreative.value)
    showCreativeUpload.value = false
    
    // Reset form
    newCreative.value = {
      name: '',
      type: '',
      platform: '',
      campaign: ''
    }
  } catch (error) {
    console.error('Failed to upload creative:', error)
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

const getPerformanceBadgeColor = (performance: string): string => {
  const colors = {
    'excellent': 'bg-green-100 text-green-800',
    'good': 'bg-blue-100 text-blue-800',
    'average': 'bg-yellow-100 text-yellow-800',
    'poor': 'bg-red-100 text-red-800'
  }
  return colors[performance as keyof typeof colors] || 'bg-gray-100 text-gray-800'
}

const getCreativeTypeIcon = (type: string): string => {
  const icons = {
    'image': 'image',
    'video': 'video',
    'carousel': 'layers',
    'collection': 'grid'
  }
  return icons[type as keyof typeof icons] || 'file'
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

const formatDate = (timestamp: string): string => {
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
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
.creative-performance-card {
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


