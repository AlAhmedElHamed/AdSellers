<template>
  <div class="competitor-analysis-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 rounded-lg bg-red-600">
          <Icon name="eye" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">Competitor Analysis</h3>
          <p class="text-sm text-gray-500">Monitor competitor strategies and performance</p>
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
          @click="showCompetitorAdd = true"
          class="px-3 py-1 bg-red-600 text-white text-xs rounded-md hover:bg-red-700 transition-colors"
        >
          Add Competitor
        </button>
      </div>
    </div>

    <!-- Competitive Overview -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="text-center p-4 bg-blue-50 rounded-lg">
        <div class="text-2xl font-bold text-blue-600">{{ competitiveOverview.totalCompetitors }}</div>
        <div class="text-xs text-blue-600 font-medium">Tracked Competitors</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(competitiveOverview.competitorsChange)">{{ formatChange(competitiveOverview.competitorsChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-green-50 rounded-lg">
        <div class="text-2xl font-bold text-green-600">{{ competitiveOverview.marketShare }}%</div>
        <div class="text-xs text-green-600 font-medium">Market Share</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(competitiveOverview.shareChange)">{{ formatChange(competitiveOverview.shareChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-yellow-50 rounded-lg">
        <div class="text-2xl font-bold text-yellow-600">{{ competitiveOverview.avgCPC }}</div>
        <div class="text-xs text-yellow-600 font-medium">Avg. Competitor CPC</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(-competitiveOverview.cpcChange)">{{ formatChange(competitiveOverview.cpcChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-purple-50 rounded-lg">
        <div class="text-2xl font-bold text-purple-600">{{ competitiveOverview.newAds }}</div>
        <div class="text-xs text-purple-600 font-medium">New Ads This Week</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(competitiveOverview.adsChange)">{{ formatChange(competitiveOverview.adsChange) }}</span>
        </div>
      </div>
    </div>

    <!-- Competitor List -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-sm font-medium text-gray-700">Top Competitors</h4>
        <div class="flex items-center space-x-2">
          <select 
            v-model="selectedMetric" 
            @change="sortCompetitors"
            class="text-xs border border-gray-300 rounded px-2 py-1"
          >
            <option value="adSpend">Ad Spend</option>
            <option value="adCount">Ad Count</option>
            <option value="engagement">Engagement</option>
            <option value="reach">Reach</option>
          </select>
          <select 
            v-model="selectedPlatform" 
            @change="filterCompetitors"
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
      
      <div class="space-y-3 max-h-96 overflow-y-auto">
        <div v-for="competitor in filteredCompetitors" :key="competitor.id" 
             class="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
          <div class="flex items-start justify-between mb-3">
            <div class="flex items-start space-x-3">
              <div class="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                <img v-if="competitor.logo" 
                     :src="competitor.logo" 
                     :alt="competitor.name"
                     class="w-full h-full object-cover" />
                <div v-else class="w-full h-full flex items-center justify-center">
                  <Icon name="building" class="w-6 h-6 text-gray-400" />
                </div>
              </div>
              <div class="flex-1">
                <div class="flex items-center space-x-2 mb-1">
                  <h5 class="text-sm font-medium text-gray-900">{{ competitor.name }}</h5>
                  <span class="text-xs px-2 py-1 rounded-full" :class="getThreatLevelColor(competitor.threatLevel)">
                    {{ competitor.threatLevel.toUpperCase() }}
                  </span>
                </div>
                <p class="text-xs text-gray-600">{{ competitor.industry }} • {{ competitor.website }}</p>
              </div>
            </div>
            <div class="relative">
              <button 
                @click="toggleCompetitorMenu(competitor.id)"
                class="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <Icon name="more-vertical" class="w-4 h-4" />
              </button>
              <div v-if="openMenuId === competitor.id" 
                   class="absolute right-0 mt-1 w-36 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                <button 
                  @click="viewCompetitorDetails(competitor)"
                  class="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                >
                  View Details
                </button>
                <button 
                  @click="viewCompetitorAds(competitor)"
                  class="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                >
                  View Ads
                </button>
                <button 
                  @click="analyzeStrategy(competitor)"
                  class="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                >
                  Analyze Strategy
                </button>
                <button 
                  @click="removeCompetitor(competitor)"
                  class="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
          
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-3">
            <div class="text-center p-2 bg-gray-50 rounded">
              <div class="text-sm font-medium text-gray-900">{{ formatCurrency(competitor.estimatedSpend) }}</div>
              <div class="text-xs text-gray-600">Est. Spend</div>
            </div>
            <div class="text-center p-2 bg-gray-50 rounded">
              <div class="text-sm font-medium text-gray-900">{{ competitor.activeAds }}</div>
              <div class="text-xs text-gray-600">Active Ads</div>
            </div>
            <div class="text-center p-2 bg-gray-50 rounded">
              <div class="text-sm font-medium text-gray-900">{{ formatNumber(competitor.reach) }}</div>
              <div class="text-xs text-gray-600">Est. Reach</div>
            </div>
            <div class="text-center p-2 bg-gray-50 rounded">
              <div class="text-sm font-medium text-gray-900">{{ competitor.engagement }}%</div>
              <div class="text-xs text-gray-600">Engagement</div>
            </div>
          </div>
          
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-4 text-xs text-gray-600">
              <span>Platforms: {{ competitor.platforms.join(', ') }}</span>
              <span>Last seen: {{ formatTime(competitor.lastSeen) }}</span>
            </div>
            <div class="flex items-center space-x-2">
              <div class="w-2 h-2 rounded-full" :class="competitor.isActive ? 'bg-green-500' : 'bg-gray-400'"></div>
              <span class="text-xs text-gray-500">{{ competitor.isActive ? 'Active' : 'Inactive' }}</span>
            </div>
          </div>
          
          <!-- Recent Activity -->
          <div v-if="competitor.recentActivity.length > 0" class="mt-3 pt-3 border-t border-gray-100">
            <div class="text-xs font-medium text-gray-700 mb-2">Recent Activity:</div>
            <div class="space-y-1">
              <div v-for="activity in competitor.recentActivity.slice(0, 2)" :key="activity.id" 
                   class="text-xs text-gray-600 flex items-center justify-between">
                <span>{{ activity.description }}</span>
                <span class="text-gray-500">{{ formatTime(activity.timestamp) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Market Share Analysis -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <!-- Market Share Chart -->
      <div>
        <h4 class="text-sm font-medium text-gray-700 mb-4">Market Share Distribution</h4>
        <div class="space-y-3">
          <div v-for="share in marketShareData" :key="share.company" 
               class="flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <div class="w-4 h-4 rounded" :style="{ backgroundColor: share.color }"></div>
              <span class="text-sm text-gray-900">{{ share.company }}</span>
            </div>
            <div class="text-right">
              <div class="text-sm font-medium text-gray-900">{{ share.percentage }}%</div>
              <div class="text-xs" :class="getChangeColor(share.change)">
                {{ formatChange(share.change) }}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Competitive Insights -->
      <div>
        <h4 class="text-sm font-medium text-gray-700 mb-4">Competitive Insights</h4>
        <div class="space-y-3">
          <div v-for="insight in competitiveInsights" :key="insight.id" 
               class="p-3 bg-orange-50 border border-orange-200 rounded-lg">
            <div class="flex items-start justify-between">
              <div class="flex items-start space-x-2">
                <Icon name="alert-triangle" class="w-4 h-4 text-orange-600 mt-0.5" />
                <div>
                  <div class="text-sm font-medium text-orange-900">{{ insight.title }}</div>
                  <div class="text-xs text-orange-700 mt-1">{{ insight.description }}</div>
                </div>
              </div>
              <button 
                @click="applyInsight(insight)"
                class="px-2 py-1 bg-orange-600 text-white text-xs rounded hover:bg-orange-700 transition-colors"
              >
                Act
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Ad Intelligence -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-sm font-medium text-gray-700">Competitor Ad Intelligence</h4>
        <button 
          @click="showAdLibrary = true"
          class="text-xs text-red-600 hover:text-red-800 font-medium"
        >
          View Ad Library
        </button>
      </div>
      
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div v-for="adInsight in adIntelligence" :key="adInsight.id" 
             class="border border-gray-200 rounded-lg p-4">
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center space-x-2">
              <div class="w-8 h-8 bg-gray-100 rounded overflow-hidden">
                <img v-if="adInsight.thumbnail" 
                     :src="adInsight.thumbnail" 
                     :alt="adInsight.competitor"
                     class="w-full h-full object-cover" />
                <Icon v-else name="image" class="w-full h-full text-gray-400" />
              </div>
              <div>
                <div class="text-sm font-medium text-gray-900">{{ adInsight.competitor }}</div>
                <div class="text-xs text-gray-600">{{ adInsight.platform }}</div>
              </div>
            </div>
            <span class="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
              {{ adInsight.adType }}
            </span>
          </div>
          
          <div class="text-xs text-gray-700 mb-3 line-clamp-3">
            {{ adInsight.adCopy }}
          </div>
          
          <div class="grid grid-cols-2 gap-2 text-xs mb-3">
            <div>
              <span class="text-gray-600">Est. Reach:</span>
              <span class="font-medium ml-1">{{ formatNumber(adInsight.estimatedReach) }}</span>
            </div>
            <div>
              <span class="text-gray-600">Running:</span>
              <span class="font-medium ml-1">{{ adInsight.runningDays }}d</span>
            </div>
          </div>
          
          <div class="flex items-center justify-between">
            <div class="text-xs text-gray-500">
              First seen: {{ formatDate(adInsight.firstSeen) }}
            </div>
            <button 
              @click="analyzeAd(adInsight)"
              class="text-xs text-blue-600 hover:text-blue-800 font-medium"
            >
              Analyze
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Keyword Intelligence -->
    <div class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-4">Keyword Intelligence</h4>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Top Competitor Keywords -->
        <div>
          <h5 class="text-xs font-medium text-gray-600 mb-3">Top Competitor Keywords</h5>
          <div class="space-y-2">
            <div v-for="keyword in topKeywords" :key="keyword.keyword" 
                 class="flex items-center justify-between p-2 bg-gray-50 rounded">
              <div>
                <span class="text-sm font-medium text-gray-900">{{ keyword.keyword }}</span>
                <div class="text-xs text-gray-600">{{ keyword.competitors }} competitors</div>
              </div>
              <div class="text-right">
                <div class="text-sm font-medium text-gray-900">{{ formatCurrency(keyword.avgCPC) }}</div>
                <div class="text-xs text-gray-600">Avg. CPC</div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Keyword Opportunities -->
        <div>
          <h5 class="text-xs font-medium text-gray-600 mb-3">Keyword Opportunities</h5>
          <div class="space-y-2">
            <div v-for="opportunity in keywordOpportunities" :key="opportunity.keyword" 
                 class="flex items-center justify-between p-2 bg-green-50 rounded">
              <div>
                <span class="text-sm font-medium text-gray-900">{{ opportunity.keyword }}</span>
                <div class="text-xs text-green-600">{{ opportunity.opportunity }}</div>
              </div>
              <button 
                @click="addKeyword(opportunity)"
                class="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="pt-4 border-t border-gray-200">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <button 
            @click="exportCompetitorReport"
            class="text-sm text-red-600 hover:text-red-800 font-medium"
          >
            Export Report
          </button>
          <button 
            @click="showAlertSetup = true"
            class="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Setup Alerts
          </button>
          <button 
            @click="showBenchmarking = true"
            class="text-sm text-green-600 hover:text-green-800 font-medium"
          >
            Benchmarking
          </button>
        </div>
        <div class="text-xs text-gray-500">
          Last updated: {{ formatTime(lastUpdated) }}
        </div>
      </div>
    </div>

    <!-- Add Competitor Modal -->
    <div v-if="showCompetitorAdd" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-lg mx-4">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-lg font-semibold text-gray-900">Add Competitor</h3>
          <button @click="showCompetitorAdd = false" class="text-gray-400 hover:text-gray-600">
            <Icon name="x" class="w-5 h-5" />
          </button>
        </div>
        
        <form @submit.prevent="addCompetitor" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
            <input 
              v-model="newCompetitor.name" 
              type="text" 
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Website</label>
              <input 
                v-model="newCompetitor.website" 
                type="url" 
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Industry</label>
              <input 
                v-model="newCompetitor.industry" 
                type="text" 
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Platforms to Monitor</label>
            <div class="grid grid-cols-2 gap-2 mt-2">
              <label v-for="platform in availablePlatforms" :key="platform" class="flex items-center space-x-2">
                <input 
                  v-model="newCompetitor.platforms" 
                  :value="platform" 
                  type="checkbox" 
                  class="rounded border-gray-300 text-red-600 focus:ring-red-500"
                />
                <span class="text-sm text-gray-700">{{ platform }}</span>
              </label>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Threat Level</label>
            <select 
              v-model="newCompetitor.threatLevel" 
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          
          <div class="flex items-center justify-end space-x-3 pt-4">
            <button 
              type="button" 
              @click="showCompetitorAdd = false"
              class="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              class="px-4 py-2 bg-red-600 text-white text-sm rounded-md hover:bg-red-700"
            >
              Add Competitor
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Ad Library Modal -->
    <div v-if="showAdLibrary" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-lg font-semibold text-gray-900">Competitor Ad Library</h3>
          <button @click="showAdLibrary = false" class="text-gray-400 hover:text-gray-600">
            <Icon name="x" class="w-5 h-5" />
          </button>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div v-for="ad in competitorAds" :key="ad.id" 
               class="border border-gray-200 rounded-lg p-4">
            <div class="aspect-video bg-gray-100 rounded-lg mb-3 overflow-hidden">
              <img v-if="ad.image" 
                   :src="ad.image" 
                   :alt="ad.headline"
                   class="w-full h-full object-cover" />
              <div v-else class="w-full h-full flex items-center justify-center">
                <Icon name="image" class="w-8 h-8 text-gray-400" />
              </div>
            </div>
            
            <div class="space-y-2">
              <div class="text-sm font-medium text-gray-900">{{ ad.headline }}</div>
              <div class="text-xs text-gray-600">{{ ad.description }}</div>
              <div class="flex items-center justify-between text-xs">
                <span class="text-gray-500">{{ ad.competitor }}</span>
                <span class="text-gray-500">{{ ad.platform }}</span>
              </div>
              <div class="flex items-center justify-between text-xs">
                <span class="text-gray-500">Running {{ ad.runningDays }}d</span>
                <button class="text-blue-600 hover:text-blue-800 font-medium">
                  Analyze
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Icon from '@/components/ui/Icon.vue'

interface CompetitiveOverview {
  totalCompetitors: number
  competitorsChange: number
  marketShare: number
  shareChange: number
  avgCPC: string
  cpcChange: number
  newAds: number
  adsChange: number
}

interface Competitor {
  id: string
  name: string
  website: string
  industry: string
  logo?: string
  threatLevel: 'low' | 'medium' | 'high'
  estimatedSpend: number
  activeAds: number
  reach: number
  engagement: number
  platforms: string[]
  isActive: boolean
  lastSeen: string
  recentActivity: {
    id: string
    description: string
    timestamp: string
  }[]
}

interface MarketShareData {
  company: string
  percentage: number
  change: number
  color: string
}

interface CompetitiveInsight {
  id: string
  title: string
  description: string
}

interface AdIntelligence {
  id: string
  competitor: string
  platform: string
  adType: string
  adCopy: string
  thumbnail?: string
  estimatedReach: number
  runningDays: number
  firstSeen: string
}

interface KeywordData {
  keyword: string
  competitors: number
  avgCPC: number
}

interface KeywordOpportunity {
  keyword: string
  opportunity: string
}

interface NewCompetitor {
  name: string
  website: string
  industry: string
  platforms: string[]
  threatLevel: string
}

interface CompetitorAd {
  id: string
  competitor: string
  platform: string
  headline: string
  description: string
  image?: string
  runningDays: number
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
const showCompetitorAdd = ref(false)
const showAdLibrary = ref(false)
const showAlertSetup = ref(false)
const showBenchmarking = ref(false)
const selectedMetric = ref('adSpend')
const selectedPlatform = ref('')
const openMenuId = ref<string | null>(null)
const lastUpdated = ref(new Date().toISOString())

const availablePlatforms = ['Meta', 'Google', 'TikTok', 'Snapchat']

const newCompetitor = ref<NewCompetitor>({
  name: '',
  website: '',
  industry: '',
  platforms: [],
  threatLevel: 'medium'
})

const competitiveOverview = ref<CompetitiveOverview>({
  totalCompetitors: 12,
  competitorsChange: 8.3,
  marketShare: 23.5,
  shareChange: 2.1,
  avgCPC: '$2.15',
  cpcChange: 5.7,
  newAds: 47,
  adsChange: 18.9
})

const competitors = ref<Competitor[]>([
  {
    id: '1',
    name: 'TechCorp Solutions',
    website: 'techcorp.com',
    industry: 'Technology',
    logo: '/api/placeholder/48/48',
    threatLevel: 'high',
    estimatedSpend: 125000,
    activeAds: 45,
    reach: 2500000,
    engagement: 4.2,
    platforms: ['Meta', 'Google', 'TikTok'],
    isActive: true,
    lastSeen: '2024-01-15T14:30:00Z',
    recentActivity: [
      {
        id: '1',
        description: 'Launched new video campaign on TikTok',
        timestamp: '2024-01-15T12:00:00Z'
      },
      {
        id: '2',
        description: 'Increased Meta ad spend by 25%',
        timestamp: '2024-01-14T16:30:00Z'
      }
    ]
  },
  {
    id: '2',
    name: 'InnovateLab',
    website: 'innovatelab.io',
    industry: 'Software',
    logo: '/api/placeholder/48/48',
    threatLevel: 'medium',
    estimatedSpend: 89000,
    activeAds: 32,
    reach: 1800000,
    engagement: 3.8,
    platforms: ['Google', 'Meta'],
    isActive: true,
    lastSeen: '2024-01-15T13:45:00Z',
    recentActivity: [
      {
        id: '3',
        description: 'Started retargeting campaign',
        timestamp: '2024-01-15T10:15:00Z'
      }
    ]
  },
  {
    id: '3',
    name: 'Digital Dynamics',
    website: 'digitaldynamics.com',
    industry: 'Marketing',
    logo: '/api/placeholder/48/48',
    threatLevel: 'medium',
    estimatedSpend: 67000,
    activeAds: 28,
    reach: 1200000,
    engagement: 3.5,
    platforms: ['Meta', 'Snapchat'],
    isActive: true,
    lastSeen: '2024-01-15T11:20:00Z',
    recentActivity: [
      {
        id: '4',
        description: 'Updated creative assets',
        timestamp: '2024-01-14T14:45:00Z'
      }
    ]
  },
  {
    id: '4',
    name: 'NextGen Systems',
    website: 'nextgensys.com',
    industry: 'Technology',
    logo: '/api/placeholder/48/48',
    threatLevel: 'low',
    estimatedSpend: 34000,
    activeAds: 15,
    reach: 650000,
    engagement: 2.9,
    platforms: ['Google'],
    isActive: false,
    lastSeen: '2024-01-13T09:30:00Z',
    recentActivity: []
  }
])

const marketShareData = ref<MarketShareData[]>([
  { company: 'Your Company', percentage: 23.5, change: 2.1, color: '#10B981' },
  { company: 'TechCorp Solutions', percentage: 18.7, change: -1.2, color: '#EF4444' },
  { company: 'InnovateLab', percentage: 15.3, change: 3.4, color: '#3B82F6' },
  { company: 'Digital Dynamics', percentage: 12.8, change: -0.8, color: '#F59E0B' },
  { company: 'Others', percentage: 29.7, change: -3.5, color: '#6B7280' }
])

const competitiveInsights = ref<CompetitiveInsight[]>([
  {
    id: '1',
    title: 'TechCorp Increasing Video Spend',
    description: 'TechCorp has increased video ad spend by 40% this week. Consider defensive strategy.'
  },
  {
    id: '2',
    title: 'New Competitor Entering Market',
    description: 'StartupX has launched aggressive campaigns targeting your keywords.'
  },
  {
    id: '3',
    title: 'Pricing Strategy Opportunity',
    description: 'Competitors are bidding 15% higher on core keywords. Opportunity to optimize.'
  }
])

const adIntelligence = ref<AdIntelligence[]>([
  {
    id: '1',
    competitor: 'TechCorp Solutions',
    platform: 'Meta',
    adType: 'Video',
    adCopy: 'Transform your business with cutting-edge AI solutions. Get started today with our free trial.',
    thumbnail: '/api/placeholder/100/100',
    estimatedReach: 500000,
    runningDays: 12,
    firstSeen: '2024-01-03T00:00:00Z'
  },
  {
    id: '2',
    competitor: 'InnovateLab',
    platform: 'Google',
    adType: 'Search',
    adCopy: 'Best software solutions for modern businesses. Trusted by 10,000+ companies worldwide.',
    estimatedReach: 300000,
    runningDays: 8,
    firstSeen: '2024-01-07T00:00:00Z'
  },
  {
    id: '3',
    competitor: 'Digital Dynamics',
    platform: 'TikTok',
    adType: 'Image',
    adCopy: 'Boost your marketing ROI with our proven strategies. See results in 30 days or less.',
    thumbnail: '/api/placeholder/100/100',
    estimatedReach: 250000,
    runningDays: 5,
    firstSeen: '2024-01-10T00:00:00Z'
  }
])

const topKeywords = ref<KeywordData[]>([
  { keyword: 'business software', competitors: 8, avgCPC: 3.45 },
  { keyword: 'digital marketing', competitors: 6, avgCPC: 2.89 },
  { keyword: 'automation tools', competitors: 7, avgCPC: 4.12 },
  { keyword: 'cloud solutions', competitors: 5, avgCPC: 3.78 },
  { keyword: 'data analytics', competitors: 9, avgCPC: 5.23 }
])

const keywordOpportunities = ref<KeywordOpportunity[]>([
  { keyword: 'AI automation', opportunity: 'Low competition, high volume' },
  { keyword: 'workflow optimization', opportunity: 'Trending keyword, growing searches' },
  { keyword: 'business intelligence', opportunity: 'Competitors not bidding' },
  { keyword: 'process automation', opportunity: 'Lower CPC than similar terms' }
])

const competitorAds = ref<CompetitorAd[]>([
  {
    id: '1',
    competitor: 'TechCorp Solutions',
    platform: 'Meta',
    headline: 'AI-Powered Business Solutions',
    description: 'Transform your workflow with cutting-edge AI technology.',
    image: '/api/placeholder/300/200',
    runningDays: 12
  },
  {
    id: '2',
    competitor: 'InnovateLab',
    platform: 'Google',
    headline: 'Software That Works',
    description: 'Trusted by thousands of businesses worldwide.',
    image: '/api/placeholder/300/200',
    runningDays: 8
  },
  {
    id: '3',
    competitor: 'Digital Dynamics',
    platform: 'TikTok',
    headline: 'Marketing Made Simple',
    description: 'Boost your ROI with proven strategies.',
    image: '/api/placeholder/300/200',
    runningDays: 5
  }
])

// Computed
const filteredCompetitors = computed(() => {
  let filtered = competitors.value
  
  if (selectedPlatform.value) {
    filtered = filtered.filter(c => c.platforms.includes(selectedPlatform.value))
  }
  
  // Sort by selected metric
  filtered.sort((a, b) => {
    switch (selectedMetric.value) {
      case 'adSpend':
        return b.estimatedSpend - a.estimatedSpend
      case 'adCount':
        return b.activeAds - a.activeAds
      case 'engagement':
        return b.engagement - a.engagement
      case 'reach':
        return b.reach - a.reach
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
    console.error('Failed to refresh competitor data:', error)
  } finally {
    isRefreshing.value = false
  }
}

const sortCompetitors = () => {
  // Sorting is handled by computed property
}

const filterCompetitors = () => {
  // Filtering is handled by computed property
}

const toggleCompetitorMenu = (competitorId: string) => {
  openMenuId.value = openMenuId.value === competitorId ? null : competitorId
}

const viewCompetitorDetails = (competitor: Competitor) => {
  openMenuId.value = null
  console.log('Viewing competitor details:', competitor.name)
}

const viewCompetitorAds = (competitor: Competitor) => {
  openMenuId.value = null
  console.log('Viewing competitor ads:', competitor.name)
}

const analyzeStrategy = (competitor: Competitor) => {
  openMenuId.value = null
  console.log('Analyzing strategy for:', competitor.name)
}

const removeCompetitor = (competitor: Competitor) => {
  openMenuId.value = null
  competitors.value = competitors.value.filter(c => c.id !== competitor.id)
  console.log('Removed competitor:', competitor.name)
}

const applyInsight = (insight: CompetitiveInsight) => {
  console.log('Applying insight:', insight.title)
  competitiveInsights.value = competitiveInsights.value.filter(i => i.id !== insight.id)
}

const analyzeAd = (adInsight: AdIntelligence) => {
  console.log('Analyzing ad:', adInsight.id)
}

const addKeyword = (opportunity: KeywordOpportunity) => {
  console.log('Adding keyword:', opportunity.keyword)
  keywordOpportunities.value = keywordOpportunities.value.filter(k => k.keyword !== opportunity.keyword)
}

const addCompetitor = async () => {
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    console.log('Adding competitor:', newCompetitor.value)
    showCompetitorAdd.value = false
    
    // Reset form
    newCompetitor.value = {
      name: '',
      website: '',
      industry: '',
      platforms: [],
      threatLevel: 'medium'
    }
  } catch (error) {
    console.error('Failed to add competitor:', error)
  }
}

const exportCompetitorReport = () => {
  console.log('Exporting competitor report...')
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

const getThreatLevelColor = (level: string): string => {
  const colors = {
    'low': 'bg-green-100 text-green-800',
    'medium': 'bg-yellow-100 text-yellow-800',
    'high': 'bg-red-100 text-red-800'
  }
  return colors[level as keyof typeof colors] || 'bg-gray-100 text-gray-800'
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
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
.competitor-analysis-card {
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

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>


