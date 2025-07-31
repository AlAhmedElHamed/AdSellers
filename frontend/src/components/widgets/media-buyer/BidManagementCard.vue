<template>
  <div class="bid-management-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 rounded-lg bg-indigo-600">
          <Icon name="target" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">Bid Management</h3>
          <p class="text-sm text-gray-500">Optimize bids with AI-powered strategies</p>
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
          @click="showBidStrategy = true"
          class="px-3 py-1 bg-indigo-600 text-white text-xs rounded-md hover:bg-indigo-700 transition-colors"
        >
          New Strategy
        </button>
      </div>
    </div>

    <!-- Bid Overview -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="text-center p-4 bg-blue-50 rounded-lg">
        <div class="text-2xl font-bold text-blue-600">{{ bidOverview.avgCPC }}</div>
        <div class="text-xs text-blue-600 font-medium">Avg. CPC</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(-bidOverview.cpcChange)">{{ formatChange(bidOverview.cpcChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-green-50 rounded-lg">
        <div class="text-2xl font-bold text-green-600">{{ bidOverview.avgCPM }}</div>
        <div class="text-xs text-green-600 font-medium">Avg. CPM</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(-bidOverview.cpmChange)">{{ formatChange(bidOverview.cpmChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-yellow-50 rounded-lg">
        <div class="text-2xl font-bold text-yellow-600">{{ bidOverview.winRate }}%</div>
        <div class="text-xs text-yellow-600 font-medium">Win Rate</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(bidOverview.winRateChange)">{{ formatChange(bidOverview.winRateChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-purple-50 rounded-lg">
        <div class="text-2xl font-bold text-purple-600">{{ bidOverview.totalBids }}</div>
        <div class="text-xs text-purple-600 font-medium">Total Bids</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(bidOverview.bidsChange)">{{ formatChange(bidOverview.bidsChange) }}</span>
        </div>
      </div>
    </div>

    <!-- Active Bid Strategies -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-sm font-medium text-gray-700">Active Bid Strategies</h4>
        <div class="flex items-center space-x-2">
          <select 
            v-model="selectedPlatform" 
            @change="filterStrategies"
            class="text-xs border border-gray-300 rounded px-2 py-1"
          >
            <option value="">All Platforms</option>
            <option value="Meta">Meta</option>
            <option value="Google">Google</option>
            <option value="TikTok">TikTok</option>
            <option value="Snapchat">Snapchat</option>
          </select>
          <select 
            v-model="selectedStatus" 
            @change="filterStrategies"
            class="text-xs border border-gray-300 rounded px-2 py-1"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="learning">Learning</option>
          </select>
        </div>
      </div>
      
      <div class="space-y-3 max-h-96 overflow-y-auto">
        <div v-for="strategy in filteredStrategies" :key="strategy.id" 
             class="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
          <div class="flex items-start justify-between mb-3">
            <div>
              <div class="flex items-center space-x-2 mb-1">
                <h5 class="text-sm font-medium text-gray-900">{{ strategy.name }}</h5>
                <span class="text-xs px-2 py-1 rounded-full" :class="getStatusBadgeColor(strategy.status)">
                  {{ strategy.status.toUpperCase() }}
                </span>
              </div>
              <p class="text-xs text-gray-600">{{ strategy.platform }} • {{ strategy.campaign }} • {{ strategy.type }}</p>
            </div>
            <div class="flex items-center space-x-2">
              <button 
                @click="toggleStrategy(strategy)"
                class="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                :title="strategy.status === 'active' ? 'Pause' : 'Activate'"
              >
                <Icon :name="strategy.status === 'active' ? 'pause' : 'play'" class="w-4 h-4" />
              </button>
              <div class="relative">
                <button 
                  @click="toggleStrategyMenu(strategy.id)"
                  class="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Icon name="more-vertical" class="w-4 h-4" />
                </button>
                <div v-if="openMenuId === strategy.id" 
                     class="absolute right-0 mt-1 w-32 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                  <button 
                    @click="editStrategy(strategy)"
                    class="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                  >
                    Edit Strategy
                  </button>
                  <button 
                    @click="duplicateStrategy(strategy)"
                    class="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                  >
                    Duplicate
                  </button>
                  <button 
                    @click="viewPerformance(strategy)"
                    class="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                  >
                    View Performance
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-3">
            <div class="text-center p-2 bg-gray-50 rounded">
              <div class="text-sm font-medium text-gray-900">{{ strategy.currentBid }}</div>
              <div class="text-xs text-gray-600">Current Bid</div>
            </div>
            <div class="text-center p-2 bg-gray-50 rounded">
              <div class="text-sm font-medium text-gray-900">{{ strategy.targetCPA }}</div>
              <div class="text-xs text-gray-600">Target CPA</div>
            </div>
            <div class="text-center p-2 bg-gray-50 rounded">
              <div class="text-sm font-medium text-gray-900">{{ strategy.actualCPA }}</div>
              <div class="text-xs text-gray-600">Actual CPA</div>
            </div>
            <div class="text-center p-2 bg-gray-50 rounded">
              <div class="text-sm font-medium text-gray-900">{{ strategy.performance }}%</div>
              <div class="text-xs text-gray-600">Performance</div>
            </div>
          </div>
          
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-4 text-xs text-gray-600">
              <span>Impressions: {{ formatNumber(strategy.impressions) }}</span>
              <span>Clicks: {{ formatNumber(strategy.clicks) }}</span>
              <span>Conversions: {{ strategy.conversions }}</span>
            </div>
            <div class="text-xs text-gray-500">
              Updated: {{ formatTime(strategy.lastUpdated) }}
            </div>
          </div>
          
          <!-- AI Recommendations for this strategy -->
          <div v-if="strategy.recommendations.length > 0" class="mt-3 pt-3 border-t border-gray-100">
            <div class="text-xs font-medium text-gray-700 mb-2">AI Recommendations:</div>
            <div class="space-y-1">
              <div v-for="rec in strategy.recommendations" :key="rec.id" 
                   class="flex items-center justify-between p-2 bg-blue-50 rounded text-xs">
                <span class="text-blue-800">{{ rec.message }}</span>
                <button 
                  @click="applyRecommendation(strategy, rec)"
                  class="px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Bid Performance Chart -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-sm font-medium text-gray-700">Bid Performance Trends</h4>
        <div class="flex items-center space-x-2">
          <select 
            v-model="selectedMetric" 
            class="text-xs border border-gray-300 rounded px-2 py-1"
          >
            <option value="cpc">CPC</option>
            <option value="cpm">CPM</option>
            <option value="cpa">CPA</option>
            <option value="winRate">Win Rate</option>
          </select>
          <select 
            v-model="selectedTimeframe" 
            class="text-xs border border-gray-300 rounded px-2 py-1"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        </div>
      </div>
      
      <div class="h-48 bg-gray-50 rounded-lg flex items-center justify-center">
        <div class="text-center text-gray-500">
          <Icon name="trending-up" class="w-8 h-8 mx-auto mb-2" />
          <p class="text-sm">{{ selectedMetric.toUpperCase() }} Performance Chart</p>
          <p class="text-xs">{{ selectedTimeframe }} timeframe</p>
        </div>
      </div>
    </div>

    <!-- Automated Rules -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-sm font-medium text-gray-700">Automated Bid Rules</h4>
        <button 
          @click="showRuleCreator = true"
          class="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
        >
          + Add Rule
        </button>
      </div>
      
      <div class="space-y-2">
        <div v-for="rule in automatedRules" :key="rule.id" 
             class="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
          <div class="flex items-center space-x-3">
            <div class="w-2 h-2 rounded-full" :class="rule.isActive ? 'bg-green-500' : 'bg-gray-400'"></div>
            <div>
              <div class="text-sm font-medium text-gray-900">{{ rule.name }}</div>
              <div class="text-xs text-gray-600">{{ rule.description }}</div>
            </div>
          </div>
          <div class="flex items-center space-x-2">
            <span class="text-xs px-2 py-1 rounded-full" 
                  :class="rule.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'">
              {{ rule.isActive ? 'Active' : 'Inactive' }}
            </span>
            <button 
              @click="toggleRule(rule)"
              class="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Icon :name="rule.isActive ? 'pause' : 'play'" class="w-4 h-4" />
            </button>
            <button 
              @click="editRule(rule)"
              class="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Icon name="edit" class="w-4 h-4" />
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
            @click="bulkOptimize"
            class="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
          >
            Bulk Optimize
          </button>
          <button 
            @click="exportBidReport"
            class="text-sm text-green-600 hover:text-green-800 font-medium"
          >
            Export Report
          </button>
          <button 
            @click="showBidSimulator = true"
            class="text-sm text-purple-600 hover:text-purple-800 font-medium"
          >
            Bid Simulator
          </button>
        </div>
        <div class="text-xs text-gray-500">
          Last updated: {{ formatTime(lastUpdated) }}
        </div>
      </div>
    </div>

    <!-- Bid Strategy Modal -->
    <div v-if="showBidStrategy" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-2xl mx-4">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-lg font-semibold text-gray-900">Create Bid Strategy</h3>
          <button @click="showBidStrategy = false" class="text-gray-400 hover:text-gray-600">
            <Icon name="x" class="w-5 h-5" />
          </button>
        </div>
        
        <form @submit.prevent="createBidStrategy" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Strategy Name</label>
              <input 
                v-model="newStrategy.name" 
                type="text" 
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Platform</label>
              <select 
                v-model="newStrategy.platform" 
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select platform</option>
                <option value="Meta">Meta</option>
                <option value="Google">Google</option>
                <option value="TikTok">TikTok</option>
                <option value="Snapchat">Snapchat</option>
              </select>
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Campaign</label>
              <select 
                v-model="newStrategy.campaign" 
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select campaign</option>
                <option value="Summer Sale 2024">Summer Sale 2024</option>
                <option value="Brand Awareness Q1">Brand Awareness Q1</option>
                <option value="Product Launch">Product Launch</option>
                <option value="Retargeting Campaign">Retargeting Campaign</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Strategy Type</label>
              <select 
                v-model="newStrategy.type" 
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select type</option>
                <option value="Target CPA">Target CPA</option>
                <option value="Target ROAS">Target ROAS</option>
                <option value="Maximize Conversions">Maximize Conversions</option>
                <option value="Manual CPC">Manual CPC</option>
                <option value="Enhanced CPC">Enhanced CPC</option>
              </select>
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Target CPA ($)</label>
              <input 
                v-model.number="newStrategy.targetCPA" 
                type="number" 
                step="0.01"
                min="0"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Max Bid ($)</label>
              <input 
                v-model.number="newStrategy.maxBid" 
                type="number" 
                step="0.01"
                min="0"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea 
              v-model="newStrategy.description" 
              rows="3"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Describe your bid strategy..."
            ></textarea>
          </div>
          
          <div class="flex items-center justify-end space-x-3 pt-4">
            <button 
              type="button" 
              @click="showBidStrategy = false"
              class="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              class="px-4 py-2 bg-indigo-600 text-white text-sm rounded-md hover:bg-indigo-700"
            >
              Create Strategy
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Rule Creator Modal -->
    <div v-if="showRuleCreator" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-lg mx-4">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-lg font-semibold text-gray-900">Create Automated Rule</h3>
          <button @click="showRuleCreator = false" class="text-gray-400 hover:text-gray-600">
            <Icon name="x" class="w-5 h-5" />
          </button>
        </div>
        
        <form @submit.prevent="createRule" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Rule Name</label>
            <input 
              v-model="newRule.name" 
              type="text" 
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          
          <div class="grid grid-cols-3 gap-2">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">When</label>
              <select 
                v-model="newRule.condition" 
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="cpa_above">CPA above</option>
                <option value="cpa_below">CPA below</option>
                <option value="ctr_below">CTR below</option>
                <option value="spend_above">Spend above</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Value</label>
              <input 
                v-model.number="newRule.value" 
                type="number" 
                step="0.01"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Action</label>
              <select 
                v-model="newRule.action" 
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="increase_bid">Increase bid</option>
                <option value="decrease_bid">Decrease bid</option>
                <option value="pause_campaign">Pause campaign</option>
                <option value="send_alert">Send alert</option>
              </select>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea 
              v-model="newRule.description" 
              rows="2"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Describe what this rule does..."
            ></textarea>
          </div>
          
          <div class="flex items-center justify-end space-x-3 pt-4">
            <button 
              type="button" 
              @click="showRuleCreator = false"
              class="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              class="px-4 py-2 bg-indigo-600 text-white text-sm rounded-md hover:bg-indigo-700"
            >
              Create Rule
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Bid Simulator Modal -->
    <div v-if="showBidSimulator" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-lg mx-4">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-lg font-semibold text-gray-900">Bid Simulator</h3>
          <button @click="showBidSimulator = false" class="text-gray-400 hover:text-gray-600">
            <Icon name="x" class="w-5 h-5" />
          </button>
        </div>
        
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Campaign</label>
            <select class="w-full px-3 py-2 border border-gray-300 rounded-md">
              <option>Summer Sale 2024</option>
              <option>Brand Awareness Q1</option>
              <option>Product Launch</option>
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Bid Amount ($)</label>
            <input 
              v-model.number="simulatorBid" 
              type="number" 
              step="0.01"
              min="0"
              class="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          
          <div class="bg-gray-50 rounded-lg p-4">
            <h4 class="text-sm font-medium text-gray-700 mb-3">Predicted Results</h4>
            <div class="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span class="text-gray-600">Estimated Impressions:</span>
                <span class="font-medium ml-1">{{ formatNumber(simulatedResults.impressions) }}</span>
              </div>
              <div>
                <span class="text-gray-600">Estimated Clicks:</span>
                <span class="font-medium ml-1">{{ formatNumber(simulatedResults.clicks) }}</span>
              </div>
              <div>
                <span class="text-gray-600">Estimated CPC:</span>
                <span class="font-medium ml-1">${{ simulatedResults.cpc }}</span>
              </div>
              <div>
                <span class="text-gray-600">Estimated Spend:</span>
                <span class="font-medium ml-1">${{ simulatedResults.spend }}</span>
              </div>
            </div>
          </div>
          
          <div class="flex items-center justify-end space-x-3 pt-4">
            <button 
              @click="showBidSimulator = false"
              class="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
            >
              Close
            </button>
            <button 
              @click="applySimulatedBid"
              class="px-4 py-2 bg-indigo-600 text-white text-sm rounded-md hover:bg-indigo-700"
            >
              Apply Bid
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import Icon from '@/components/ui/Icon.vue'

interface BidOverview {
  avgCPC: string
  cpcChange: number
  avgCPM: string
  cpmChange: number
  winRate: number
  winRateChange: number
  totalBids: string
  bidsChange: number
}

interface BidStrategy {
  id: string
  name: string
  platform: string
  campaign: string
  type: string
  status: 'active' | 'paused' | 'learning'
  currentBid: string
  targetCPA: string
  actualCPA: string
  performance: number
  impressions: number
  clicks: number
  conversions: number
  lastUpdated: string
  recommendations: {
    id: string
    message: string
    impact: string
  }[]
}

interface AutomatedRule {
  id: string
  name: string
  description: string
  isActive: boolean
  condition: string
  value: number
  action: string
}

interface NewStrategy {
  name: string
  platform: string
  campaign: string
  type: string
  targetCPA: number | null
  maxBid: number | null
  description: string
}

interface NewRule {
  name: string
  condition: string
  value: number | null
  action: string
  description: string
}

interface SimulatedResults {
  impressions: number
  clicks: number
  cpc: string
  spend: string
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
const showBidStrategy = ref(false)
const showRuleCreator = ref(false)
const showBidSimulator = ref(false)
const selectedPlatform = ref('')
const selectedStatus = ref('')
const selectedMetric = ref('cpc')
const selectedTimeframe = ref('7d')
const openMenuId = ref<string | null>(null)
const lastUpdated = ref(new Date().toISOString())
const simulatorBid = ref(2.50)

const newStrategy = ref<NewStrategy>({
  name: '',
  platform: '',
  campaign: '',
  type: '',
  targetCPA: null,
  maxBid: null,
  description: ''
})

const newRule = ref<NewRule>({
  name: '',
  condition: '',
  value: null,
  action: '',
  description: ''
})

const bidOverview = ref<BidOverview>({
  avgCPC: '$1.85',
  cpcChange: -8.5,
  avgCPM: '$12.40',
  cpmChange: -5.2,
  winRate: 78.5,
  winRateChange: 12.3,
  totalBids: '2.4M',
  bidsChange: 15.7
})

const bidStrategies = ref<BidStrategy[]>([
  {
    id: '1',
    name: 'Summer Sale Target CPA',
    platform: 'Meta',
    campaign: 'Summer Sale 2024',
    type: 'Target CPA',
    status: 'active',
    currentBid: '$2.15',
    targetCPA: '$25.00',
    actualCPA: '$23.80',
    performance: 95,
    impressions: 125000,
    clicks: 4800,
    conversions: 192,
    lastUpdated: '2024-01-15T14:30:00Z',
    recommendations: [
      {
        id: '1',
        message: 'Increase bid by 15% to capture more volume',
        impact: '+12% conversions'
      }
    ]
  },
  {
    id: '2',
    name: 'Brand Awareness Max Conv',
    platform: 'Google',
    campaign: 'Brand Awareness Q1',
    type: 'Maximize Conversions',
    status: 'learning',
    currentBid: '$1.95',
    targetCPA: '$30.00',
    actualCPA: '$28.50',
    performance: 88,
    impressions: 98000,
    clicks: 3920,
    conversions: 137,
    lastUpdated: '2024-01-15T13:45:00Z',
    recommendations: []
  },
  {
    id: '3',
    name: 'Product Launch ROAS',
    platform: 'TikTok',
    campaign: 'Product Launch',
    type: 'Target ROAS',
    status: 'active',
    currentBid: '$3.20',
    targetCPA: '$20.00',
    actualCPA: '$22.10',
    performance: 82,
    impressions: 87000,
    clicks: 2610,
    conversions: 118,
    lastUpdated: '2024-01-15T12:20:00Z',
    recommendations: [
      {
        id: '2',
        message: 'Decrease bid by 10% to improve CPA',
        impact: '-8% CPA'
      }
    ]
  },
  {
    id: '4',
    name: 'Retargeting Enhanced CPC',
    platform: 'Snapchat',
    campaign: 'Retargeting Campaign',
    type: 'Enhanced CPC',
    status: 'paused',
    currentBid: '$1.60',
    targetCPA: '$35.00',
    actualCPA: '$38.20',
    performance: 65,
    impressions: 45000,
    clicks: 1350,
    conversions: 35,
    lastUpdated: '2024-01-14T16:10:00Z',
    recommendations: [
      {
        id: '3',
        message: 'Consider switching to Target CPA strategy',
        impact: '+15% efficiency'
      }
    ]
  }
])

const automatedRules = ref<AutomatedRule[]>([
  {
    id: '1',
    name: 'High CPA Alert',
    description: 'Send alert when CPA exceeds $40',
    isActive: true,
    condition: 'cpa_above',
    value: 40,
    action: 'send_alert'
  },
  {
    id: '2',
    name: 'Low CTR Pause',
    description: 'Pause campaigns with CTR below 1%',
    isActive: true,
    condition: 'ctr_below',
    value: 1,
    action: 'pause_campaign'
  },
  {
    id: '3',
    name: 'Budget Protection',
    description: 'Decrease bid when daily spend exceeds $500',
    isActive: false,
    condition: 'spend_above',
    value: 500,
    action: 'decrease_bid'
  }
])

// Computed
const filteredStrategies = computed(() => {
  let filtered = bidStrategies.value
  
  if (selectedPlatform.value) {
    filtered = filtered.filter(s => s.platform === selectedPlatform.value)
  }
  
  if (selectedStatus.value) {
    filtered = filtered.filter(s => s.status === selectedStatus.value)
  }
  
  return filtered
})

const simulatedResults = computed((): SimulatedResults => {
  const bid = simulatorBid.value || 0
  const baseImpressions = 50000
  const baseCPC = 1.50
  
  const impressions = Math.round(baseImpressions * (bid / baseCPC))
  const clicks = Math.round(impressions * 0.035) // 3.5% CTR
  const cpc = (bid * 0.85).toFixed(2) // Actual CPC is usually lower than bid
  const spend = (clicks * parseFloat(cpc)).toFixed(2)
  
  return {
    impressions,
    clicks,
    cpc,
    spend
  }
})

// Methods
const refreshData = async () => {
  isRefreshing.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    lastUpdated.value = new Date().toISOString()
  } catch (error) {
    console.error('Failed to refresh bid data:', error)
  } finally {
    isRefreshing.value = false
  }
}

const filterStrategies = () => {
  // Filtering is handled by computed property
}

const toggleStrategyMenu = (strategyId: string) => {
  openMenuId.value = openMenuId.value === strategyId ? null : strategyId
}

const toggleStrategy = (strategy: BidStrategy) => {
  strategy.status = strategy.status === 'active' ? 'paused' : 'active'
  console.log(`Strategy ${strategy.name} ${strategy.status}`)
}

const editStrategy = (strategy: BidStrategy) => {
  openMenuId.value = null
  console.log('Editing strategy:', strategy.name)
}

const duplicateStrategy = (strategy: BidStrategy) => {
  openMenuId.value = null
  console.log('Duplicating strategy:', strategy.name)
}

const viewPerformance = (strategy: BidStrategy) => {
  openMenuId.value = null
  console.log('Viewing performance for:', strategy.name)
}

const applyRecommendation = (strategy: BidStrategy, recommendation: any) => {
  console.log('Applying recommendation:', recommendation.message)
  strategy.recommendations = strategy.recommendations.filter(r => r.id !== recommendation.id)
}

const createBidStrategy = async () => {
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    console.log('Creating bid strategy:', newStrategy.value)
    showBidStrategy.value = false
    
    // Reset form
    newStrategy.value = {
      name: '',
      platform: '',
      campaign: '',
      type: '',
      targetCPA: null,
      maxBid: null,
      description: ''
    }
  } catch (error) {
    console.error('Failed to create bid strategy:', error)
  }
}

const toggleRule = (rule: AutomatedRule) => {
  rule.isActive = !rule.isActive
  console.log(`Rule ${rule.name} ${rule.isActive ? 'activated' : 'deactivated'}`)
}

const editRule = (rule: AutomatedRule) => {
  console.log('Editing rule:', rule.name)
}

const createRule = async () => {
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    console.log('Creating automated rule:', newRule.value)
    showRuleCreator.value = false
    
    // Reset form
    newRule.value = {
      name: '',
      condition: '',
      value: null,
      action: '',
      description: ''
    }
  } catch (error) {
    console.error('Failed to create rule:', error)
  }
}

const bulkOptimize = () => {
  console.log('Starting bulk optimization...')
}

const exportBidReport = () => {
  console.log('Exporting bid report...')
}

const applySimulatedBid = () => {
  console.log('Applying simulated bid:', simulatorBid.value)
  showBidSimulator.value = false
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

const getStatusBadgeColor = (status: string): string => {
  const colors = {
    'active': 'bg-green-100 text-green-800',
    'paused': 'bg-red-100 text-red-800',
    'learning': 'bg-yellow-100 text-yellow-800'
  }
  return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'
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
.bid-management-card {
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


