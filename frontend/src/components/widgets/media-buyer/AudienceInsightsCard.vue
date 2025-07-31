<template>
  <div class="audience-insights-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 rounded-lg bg-purple-600">
          <Icon name="users" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">Audience Insights</h3>
          <p class="text-sm text-gray-500">Deep audience analysis and targeting recommendations</p>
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
          @click="showAudienceBuilder = true"
          class="px-3 py-1 bg-purple-600 text-white text-xs rounded-md hover:bg-purple-700 transition-colors"
        >
          Build Audience
        </button>
      </div>
    </div>

    <!-- Audience Overview -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="text-center p-4 bg-blue-50 rounded-lg">
        <div class="text-2xl font-bold text-blue-600">{{ formatNumber(audienceOverview.totalReach) }}</div>
        <div class="text-xs text-blue-600 font-medium">Total Reach</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(audienceOverview.reachChange)">{{ formatChange(audienceOverview.reachChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-green-50 rounded-lg">
        <div class="text-2xl font-bold text-green-600">{{ audienceOverview.engagementRate }}%</div>
        <div class="text-xs text-green-600 font-medium">Engagement Rate</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(audienceOverview.engagementChange)">{{ formatChange(audienceOverview.engagementChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-yellow-50 rounded-lg">
        <div class="text-2xl font-bold text-yellow-600">{{ audienceOverview.conversionRate }}%</div>
        <div class="text-xs text-yellow-600 font-medium">Conversion Rate</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(audienceOverview.conversionChange)">{{ formatChange(audienceOverview.conversionChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-purple-50 rounded-lg">
        <div class="text-2xl font-bold text-purple-600">{{ formatCurrency(audienceOverview.avgCPA) }}</div>
        <div class="text-xs text-purple-600 font-medium">Avg. CPA</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(-audienceOverview.cpaChange)">{{ formatChange(audienceOverview.cpaChange) }}</span>
        </div>
      </div>
    </div>

    <!-- Audience Segments -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-sm font-medium text-gray-700">Top Performing Segments</h4>
        <div class="flex items-center space-x-2">
          <select 
            v-model="selectedMetric" 
            @change="updateSegmentData"
            class="text-xs border border-gray-300 rounded px-2 py-1"
          >
            <option value="engagement">Engagement</option>
            <option value="conversion">Conversion</option>
            <option value="reach">Reach</option>
            <option value="cpa">CPA</option>
          </select>
        </div>
      </div>
      
      <div class="space-y-3">
        <div v-for="segment in audienceSegments" :key="segment.id" 
             class="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center space-x-3">
              <div class="w-3 h-3 rounded-full" :class="getPerformanceColor(segment.performance)"></div>
              <div>
                <h5 class="text-sm font-medium text-gray-900">{{ segment.name }}</h5>
                <p class="text-xs text-gray-600">{{ segment.description }}</p>
              </div>
            </div>
            <div class="flex items-center space-x-2">
              <span class="text-xs px-2 py-1 rounded-full" :class="getPerformanceBadgeColor(segment.performance)">
                {{ segment.performance.toUpperCase() }}
              </span>
              <button 
                @click="analyzeSegment(segment)"
                class="px-2 py-1 bg-purple-600 text-white text-xs rounded hover:bg-purple-700 transition-colors"
              >
                Analyze
              </button>
            </div>
          </div>
          
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <span class="text-gray-600">Size:</span>
              <span class="font-medium ml-1">{{ formatNumber(segment.size) }}</span>
            </div>
            <div>
              <span class="text-gray-600">Engagement:</span>
              <span class="font-medium ml-1">{{ segment.engagement }}%</span>
            </div>
            <div>
              <span class="text-gray-600">Conversion:</span>
              <span class="font-medium ml-1">{{ segment.conversion }}%</span>
            </div>
            <div>
              <span class="text-gray-600">CPA:</span>
              <span class="font-medium ml-1">{{ formatCurrency(segment.cpa) }}</span>
            </div>
          </div>
          
          <div class="mt-3 flex items-center justify-between">
            <div class="text-xs text-gray-500">
              Platforms: {{ segment.platforms.join(', ') }}
            </div>
            <div class="w-24 bg-gray-200 rounded-full h-1.5">
              <div class="bg-purple-600 h-1.5 rounded-full transition-all duration-500" 
                   :style="{ width: `${segment.score}%` }"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Demographics Breakdown -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <!-- Age & Gender -->
      <div>
        <h4 class="text-sm font-medium text-gray-700 mb-4">Demographics</h4>
        <div class="space-y-3">
          <div v-for="demo in demographics" :key="demo.category" 
               class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div class="flex items-center space-x-3">
              <Icon :name="demo.icon" class="w-4 h-4 text-gray-600" />
              <div>
                <div class="text-sm font-medium text-gray-900">{{ demo.category }}</div>
                <div class="text-xs text-gray-500">{{ demo.topSegment }}</div>
              </div>
            </div>
            <div class="text-right">
              <div class="text-sm font-medium text-gray-900">{{ demo.percentage }}%</div>
              <div class="text-xs" :class="getChangeColor(demo.change)">
                {{ formatChange(demo.change) }}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Interests & Behaviors -->
      <div>
        <h4 class="text-sm font-medium text-gray-700 mb-4">Top Interests</h4>
        <div class="space-y-2">
          <div v-for="interest in topInterests" :key="interest.name" 
               class="flex items-center justify-between">
            <div class="flex items-center space-x-2">
              <div class="w-2 h-2 rounded-full bg-purple-500"></div>
              <span class="text-sm text-gray-700">{{ interest.name }}</span>
            </div>
            <div class="flex items-center space-x-2">
              <div class="w-16 bg-gray-200 rounded-full h-1.5">
                <div class="bg-purple-600 h-1.5 rounded-full" 
                     :style="{ width: `${interest.affinity}%` }"></div>
              </div>
              <span class="text-xs text-gray-600 w-8">{{ interest.affinity }}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Lookalike Audiences -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-sm font-medium text-gray-700">Lookalike Audience Opportunities</h4>
        <button 
          @click="generateLookalikes"
          class="text-xs text-purple-600 hover:text-purple-800 font-medium"
        >
          Generate New
        </button>
      </div>
      
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div v-for="lookalike in lookalikeSuggestions" :key="lookalike.id" 
             class="border border-gray-200 rounded-lg p-4">
          <div class="flex items-center justify-between mb-3">
            <div>
              <h5 class="text-sm font-medium text-gray-900">{{ lookalike.name }}</h5>
              <p class="text-xs text-gray-600">Based on {{ lookalike.source }}</p>
            </div>
            <span class="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full">
              {{ lookalike.similarity }}% match
            </span>
          </div>
          
          <div class="grid grid-cols-2 gap-4 text-xs mb-3">
            <div>
              <span class="text-gray-600">Est. Reach:</span>
              <span class="font-medium ml-1">{{ formatNumber(lookalike.estimatedReach) }}</span>
            </div>
            <div>
              <span class="text-gray-600">Quality Score:</span>
              <span class="font-medium ml-1">{{ lookalike.qualityScore }}/10</span>
            </div>
          </div>
          
          <button 
            @click="createLookalikeAudience(lookalike)"
            class="w-full px-3 py-2 bg-purple-600 text-white text-xs rounded hover:bg-purple-700 transition-colors"
          >
            Create Audience
          </button>
        </div>
      </div>
    </div>

    <!-- Audience Recommendations -->
    <div v-if="audienceRecommendations.length > 0" class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">AI Recommendations</h4>
      <div class="space-y-2">
        <div v-for="recommendation in audienceRecommendations" :key="recommendation.id" 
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

    <!-- Quick Actions -->
    <div class="pt-4 border-t border-gray-200">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <button 
            @click="exportAudienceData"
            class="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Export Data
          </button>
          <button 
            @click="compareAudiences"
            class="text-sm text-green-600 hover:text-green-800 font-medium"
          >
            Compare Audiences
          </button>
        </div>
        <div class="text-xs text-gray-500">
          Last updated: {{ formatTime(lastUpdated) }}
        </div>
      </div>
    </div>

    <!-- Audience Builder Modal -->
    <div v-if="showAudienceBuilder" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-lg font-semibold text-gray-900">Audience Builder</h3>
          <button @click="showAudienceBuilder = false" class="text-gray-400 hover:text-gray-600">
            <Icon name="x" class="w-5 h-5" />
          </button>
        </div>
        
        <div class="space-y-6">
          <!-- Audience Name -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Audience Name</label>
            <input 
              v-model="newAudience.name" 
              type="text" 
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Enter audience name"
            />
          </div>
          
          <!-- Demographics -->
          <div>
            <h4 class="text-sm font-medium text-gray-700 mb-3">Demographics</h4>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Age Range</label>
                <div class="flex items-center space-x-2">
                  <input 
                    v-model="newAudience.demographics.ageMin" 
                    type="number" 
                    min="13" 
                    max="65" 
                    class="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                  <span class="text-gray-500">to</span>
                  <input 
                    v-model="newAudience.demographics.ageMax" 
                    type="number" 
                    min="13" 
                    max="65" 
                    class="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                <select 
                  v-model="newAudience.demographics.gender" 
                  class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="all">All</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>
          </div>
          
          <!-- Interests -->
          <div>
            <h4 class="text-sm font-medium text-gray-700 mb-3">Interests</h4>
            <div class="grid grid-cols-3 gap-2">
              <label v-for="interest in availableInterests" :key="interest" class="flex items-center text-sm">
                <input 
                  type="checkbox" 
                  :value="interest" 
                  v-model="newAudience.interests" 
                  class="mr-2"
                />
                <span>{{ interest }}</span>
              </label>
            </div>
          </div>
          
          <!-- Behaviors -->
          <div>
            <h4 class="text-sm font-medium text-gray-700 mb-3">Behaviors</h4>
            <div class="grid grid-cols-2 gap-2">
              <label v-for="behavior in availableBehaviors" :key="behavior" class="flex items-center text-sm">
                <input 
                  type="checkbox" 
                  :value="behavior" 
                  v-model="newAudience.behaviors" 
                  class="mr-2"
                />
                <span>{{ behavior }}</span>
              </label>
            </div>
          </div>
          
          <!-- Estimated Reach -->
          <div class="bg-gray-50 rounded-lg p-4">
            <h4 class="text-sm font-medium text-gray-700 mb-2">Estimated Reach</h4>
            <div class="text-2xl font-bold text-purple-600">{{ formatNumber(estimatedReach) }}</div>
            <div class="text-xs text-gray-600">people in your target audience</div>
          </div>
        </div>
        
        <div class="flex items-center justify-end space-x-3 pt-6">
          <button 
            type="button" 
            @click="showAudienceBuilder = false"
            class="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
          >
            Cancel
          </button>
          <button 
            @click="saveAudience"
            class="px-4 py-2 bg-purple-600 text-white text-sm rounded-md hover:bg-purple-700"
          >
            Save Audience
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Icon from '@/components/ui/Icon.vue'

interface AudienceOverview {
  totalReach: number
  reachChange: number
  engagementRate: number
  engagementChange: number
  conversionRate: number
  conversionChange: number
  avgCPA: number
  cpaChange: number
}

interface AudienceSegment {
  id: string
  name: string
  description: string
  size: number
  engagement: number
  conversion: number
  cpa: number
  performance: 'excellent' | 'good' | 'average' | 'poor'
  platforms: string[]
  score: number
}

interface Demographic {
  category: string
  topSegment: string
  percentage: number
  change: number
  icon: string
}

interface Interest {
  name: string
  affinity: number
}

interface LookalikeSuggestion {
  id: string
  name: string
  source: string
  similarity: number
  estimatedReach: number
  qualityScore: number
}

interface AudienceRecommendation {
  id: string
  title: string
  description: string
  impact: string
}

interface NewAudience {
  name: string
  demographics: {
    ageMin: number
    ageMax: number
    gender: string
  }
  interests: string[]
  behaviors: string[]
}

// Props
interface Props {
  refreshInterval?: number
}

const props = withDefaults(defineProps<Props>(), {
  refreshInterval: 300000 // 5 minutes
})

// Reactive data
const isRefreshing = ref(false)
const showAudienceBuilder = ref(false)
const selectedMetric = ref('engagement')
const lastUpdated = ref(new Date().toISOString())

const audienceOverview = ref<AudienceOverview>({
  totalReach: 2450000,
  reachChange: 8.5,
  engagementRate: 4.2,
  engagementChange: 12.3,
  conversionRate: 2.8,
  conversionChange: -3.1,
  avgCPA: 24.50,
  cpaChange: 8.7
})

const audienceSegments = ref<AudienceSegment[]>([
  {
    id: '1',
    name: 'High-Value Shoppers',
    description: 'Users with high purchase intent and spending power',
    size: 450000,
    engagement: 6.8,
    conversion: 4.2,
    cpa: 18.50,
    performance: 'excellent',
    platforms: ['Meta', 'Google'],
    score: 92
  },
  {
    id: '2',
    name: 'Young Professionals',
    description: 'Ages 25-35, college-educated, urban areas',
    size: 680000,
    engagement: 5.4,
    conversion: 3.1,
    cpa: 22.30,
    performance: 'good',
    platforms: ['TikTok', 'LinkedIn'],
    score: 78
  },
  {
    id: '3',
    name: 'Fashion Enthusiasts',
    description: 'Interest in fashion, beauty, and lifestyle brands',
    size: 320000,
    engagement: 7.2,
    conversion: 2.9,
    cpa: 26.80,
    performance: 'good',
    platforms: ['Instagram', 'Pinterest'],
    score: 85
  },
  {
    id: '4',
    name: 'Tech Early Adopters',
    description: 'Early adopters of technology and gadgets',
    size: 290000,
    engagement: 4.1,
    conversion: 2.3,
    cpa: 31.20,
    performance: 'average',
    platforms: ['Google', 'YouTube'],
    score: 65
  }
])

const demographics = ref<Demographic[]>([
  {
    category: 'Age 25-34',
    topSegment: 'Primary audience',
    percentage: 34.2,
    change: 5.8,
    icon: 'user'
  },
  {
    category: 'Female',
    topSegment: 'Gender split',
    percentage: 58.7,
    change: 2.1,
    icon: 'user-check'
  },
  {
    category: 'College Educated',
    topSegment: 'Education level',
    percentage: 67.3,
    change: 8.4,
    icon: 'book'
  },
  {
    category: 'Urban Areas',
    topSegment: 'Location type',
    percentage: 72.1,
    change: -1.2,
    icon: 'map-pin'
  }
])

const topInterests = ref<Interest[]>([
  { name: 'Online Shopping', affinity: 89 },
  { name: 'Fashion & Style', affinity: 76 },
  { name: 'Technology', affinity: 68 },
  { name: 'Travel', affinity: 62 },
  { name: 'Fitness & Health', affinity: 58 },
  { name: 'Food & Dining', affinity: 54 },
  { name: 'Entertainment', affinity: 49 },
  { name: 'Home & Garden', affinity: 43 }
])

const lookalikeSuggestions = ref<LookalikeSuggestion[]>([
  {
    id: '1',
    name: 'High-Value Customer Lookalike',
    source: 'Top 10% customers by LTV',
    similarity: 94,
    estimatedReach: 1200000,
    qualityScore: 9
  },
  {
    id: '2',
    name: 'Recent Converter Lookalike',
    source: 'Last 30 days converters',
    similarity: 87,
    estimatedReach: 890000,
    qualityScore: 8
  },
  {
    id: '3',
    name: 'Engaged User Lookalike',
    source: 'High engagement users',
    similarity: 82,
    estimatedReach: 1450000,
    qualityScore: 7
  },
  {
    id: '4',
    name: 'Mobile App User Lookalike',
    source: 'Active app users',
    similarity: 79,
    estimatedReach: 670000,
    qualityScore: 8
  }
])

const audienceRecommendations = ref<AudienceRecommendation[]>([
  {
    id: '1',
    title: 'Expand High-Value Shoppers Segment',
    description: 'This segment shows 40% higher conversion rates. Consider increasing budget allocation.',
    impact: '+$2,400 revenue'
  },
  {
    id: '2',
    title: 'Create Lookalike from Recent Converters',
    description: 'Recent converters show strong patterns. A lookalike audience could expand reach effectively.',
    impact: '+35% reach'
  }
])

const newAudience = ref<NewAudience>({
  name: '',
  demographics: {
    ageMin: 18,
    ageMax: 65,
    gender: 'all'
  },
  interests: [],
  behaviors: []
})

const availableInterests = ref([
  'Fashion', 'Technology', 'Travel', 'Fitness', 'Food', 'Entertainment',
  'Sports', 'Music', 'Books', 'Gaming', 'Photography', 'Art'
])

const availableBehaviors = ref([
  'Online Shoppers', 'Mobile Users', 'Frequent Travelers', 'Early Adopters',
  'Social Media Active', 'Video Watchers', 'Deal Seekers', 'Brand Loyal'
])

// Computed
const estimatedReach = computed(() => {
  // Simple calculation based on selected criteria
  let baseReach = 1000000
  
  // Adjust for age range
  const ageRange = newAudience.value.demographics.ageMax - newAudience.value.demographics.ageMin
  baseReach = baseReach * (ageRange / 47) // 47 is max range (65-18)
  
  // Adjust for gender
  if (newAudience.value.demographics.gender !== 'all') {
    baseReach = baseReach * 0.5
  }
  
  // Adjust for interests and behaviors
  const totalCriteria = newAudience.value.interests.length + newAudience.value.behaviors.length
  if (totalCriteria > 0) {
    baseReach = baseReach * Math.pow(0.8, totalCriteria)
  }
  
  return Math.floor(baseReach)
})

// Methods
const refreshData = async () => {
  isRefreshing.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    lastUpdated.value = new Date().toISOString()
  } catch (error) {
    console.error('Failed to refresh audience data:', error)
  } finally {
    isRefreshing.value = false
  }
}

const updateSegmentData = () => {
  // Update segment data based on selected metric
  console.log('Updating segment data for metric:', selectedMetric.value)
}

const analyzeSegment = (segment: AudienceSegment) => {
  // Implement segment analysis
  console.log('Analyzing segment:', segment.name)
}

const generateLookalikes = () => {
  // Implement lookalike generation
  console.log('Generating new lookalike audiences...')
}

const createLookalikeAudience = (lookalike: LookalikeSuggestion) => {
  // Implement lookalike creation
  console.log('Creating lookalike audience:', lookalike.name)
}

const applyRecommendation = (recommendation: AudienceRecommendation) => {
  // Apply the recommendation
  console.log('Applying recommendation:', recommendation.title)
  audienceRecommendations.value = audienceRecommendations.value.filter(r => r.id !== recommendation.id)
}

const exportAudienceData = () => {
  // Implement export functionality
  console.log('Exporting audience data...')
}

const compareAudiences = () => {
  // Implement audience comparison
  console.log('Opening audience comparison...')
}

const saveAudience = async () => {
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500))
    
    console.log('Saving audience:', newAudience.value)
    showAudienceBuilder.value = false
    
    // Reset form
    newAudience.value = {
      name: '',
      demographics: {
        ageMin: 18,
        ageMax: 65,
        gender: 'all'
      },
      interests: [],
      behaviors: []
    }
  } catch (error) {
    console.error('Failed to save audience:', error)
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

const getPerformanceColor = (performance: string): string => {
  const colors = {
    'excellent': 'bg-green-500',
    'good': 'bg-blue-500',
    'average': 'bg-yellow-500',
    'poor': 'bg-red-500'
  }
  return colors[performance as keyof typeof colors] || 'bg-gray-500'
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

const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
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
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})
</script>

<style scoped>
.audience-insights-card {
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


