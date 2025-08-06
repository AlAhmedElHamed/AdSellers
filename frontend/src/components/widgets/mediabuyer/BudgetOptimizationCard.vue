<template>
  <div class="budget-optimization-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 rounded-lg bg-green-600">
          <Icon name="dollar-sign" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">Budget Optimization</h3>
          <p class="text-sm text-gray-500">AI-powered budget allocation and optimization</p>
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
          @click="showOptimizationModal = true"
          class="px-3 py-1 bg-green-600 text-white text-xs rounded-md hover:bg-green-700 transition-colors"
        >
          Optimize Now
        </button>
      </div>
    </div>

    <!-- Budget Overview -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="text-center p-4 bg-blue-50 rounded-lg">
        <div class="text-2xl font-bold text-blue-600">{{ formatCurrency(budgetOverview.totalBudget) }}</div>
        <div class="text-xs text-blue-600 font-medium">Total Budget</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(budgetOverview.budgetChange)">{{ formatChange(budgetOverview.budgetChange) }}</span>
        </div>
      </div>
      <div class="text-center p-4 bg-green-50 rounded-lg">
        <div class="text-2xl font-bold text-green-600">{{ formatCurrency(budgetOverview.spent) }}</div>
        <div class="text-xs text-green-600 font-medium">Spent</div>
        <div class="text-xs text-gray-500 mt-1">
          {{ ((budgetOverview.spent / budgetOverview.totalBudget) * 100).toFixed(1) }}% of budget
        </div>
      </div>
      <div class="text-center p-4 bg-yellow-50 rounded-lg">
        <div class="text-2xl font-bold text-yellow-600">{{ formatCurrency(budgetOverview.remaining) }}</div>
        <div class="text-xs text-yellow-600 font-medium">Remaining</div>
        <div class="text-xs text-gray-500 mt-1">
          {{ budgetOverview.daysRemaining }} days left
        </div>
      </div>
      <div class="text-center p-4 bg-purple-50 rounded-lg">
        <div class="text-2xl font-bold text-purple-600">{{ budgetOverview.efficiency }}%</div>
        <div class="text-xs text-purple-600 font-medium">Efficiency Score</div>
        <div class="text-xs text-gray-500 mt-1">
          <span :class="getChangeColor(budgetOverview.efficiencyChange)">{{ formatChange(budgetOverview.efficiencyChange) }}</span>
        </div>
      </div>
    </div>

    <!-- AI Optimization Recommendations -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-sm font-medium text-gray-700">AI Optimization Recommendations</h4>
        <span class="text-xs text-gray-500">{{ optimizationRecommendations.length }} recommendations</span>
      </div>
      
      <div class="space-y-3">
        <div v-for="recommendation in optimizationRecommendations" :key="recommendation.id" 
             class="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
          <div class="flex items-start justify-between mb-3">
            <div class="flex items-start space-x-3">
              <div class="w-2 h-2 rounded-full mt-2" :class="getPriorityColor(recommendation.priority)"></div>
              <div>
                <h5 class="text-sm font-medium text-gray-900">{{ recommendation.title }}</h5>
                <p class="text-xs text-gray-600 mt-1">{{ recommendation.description }}</p>
              </div>
            </div>
            <div class="flex items-center space-x-2">
              <span class="text-xs px-2 py-1 rounded-full" :class="getPriorityBadgeColor(recommendation.priority)">
                {{ recommendation.priority.toUpperCase() }}
              </span>
              <button 
                @click="applyRecommendation(recommendation)"
                class="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
          
          <div class="grid grid-cols-3 gap-4 text-xs">
            <div>
              <span class="text-gray-600">Potential Impact:</span>
              <span class="font-medium ml-1 text-green-600">{{ recommendation.impact }}</span>
            </div>
            <div>
              <span class="text-gray-600">Confidence:</span>
              <span class="font-medium ml-1">{{ recommendation.confidence }}%</span>
            </div>
            <div>
              <span class="text-gray-600">Campaign:</span>
              <span class="font-medium ml-1">{{ recommendation.campaign }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Budget Allocation Chart -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-sm font-medium text-gray-700">Budget Allocation by Campaign</h4>
        <div class="flex items-center space-x-2">
          <select 
            v-model="selectedPeriod" 
            @change="updateAllocationData"
            class="text-xs border border-gray-300 rounded px-2 py-1"
          >
            <option value="current">Current Period</option>
            <option value="next">Next Period</option>
            <option value="optimized">AI Optimized</option>
          </select>
        </div>
      </div>
      
      <div class="space-y-3">
        <div v-for="allocation in budgetAllocations" :key="allocation.id" 
             class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div class="flex items-center space-x-3">
            <div class="w-3 h-3 rounded-full" :class="getStatusColor(allocation.status)"></div>
            <div>
              <div class="text-sm font-medium text-gray-900">{{ allocation.campaign }}</div>
              <div class="text-xs text-gray-500">{{ allocation.platform }} • {{ allocation.objective }}</div>
            </div>
          </div>
          
          <div class="flex items-center space-x-4">
            <div class="text-right">
              <div class="text-sm font-medium text-gray-900">{{ formatCurrency(allocation.allocated) }}</div>
              <div class="text-xs text-gray-500">{{ allocation.percentage }}% of total</div>
            </div>
            
            <div class="w-24 bg-gray-200 rounded-full h-2">
              <div class="bg-blue-600 h-2 rounded-full transition-all duration-500" 
                   :style="{ width: `${allocation.percentage}%` }"></div>
            </div>
            
            <div class="text-right">
              <div class="text-xs font-medium" :class="allocation.performance >= 0 ? 'text-green-600' : 'text-red-600'">
                {{ allocation.performance >= 0 ? '+' : '' }}{{ allocation.performance }}%
              </div>
              <div class="text-xs text-gray-500">vs target</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Budget Performance Metrics -->
    <div class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-4">Performance Metrics</h4>
      
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div v-for="metric in performanceMetrics" :key="metric.id" 
             class="p-3 border border-gray-200 rounded-lg">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs text-gray-600">{{ metric.label }}</span>
            <Icon :name="metric.icon" class="w-4 h-4 text-gray-400" />
          </div>
          <div class="text-lg font-bold text-gray-900">{{ formatMetricValue(metric.value, metric.format) }}</div>
          <div class="text-xs" :class="getChangeColor(metric.change)">
            {{ formatChange(metric.change) }} vs last period
          </div>
        </div>
      </div>
    </div>

    <!-- Budget Alerts -->
    <div v-if="budgetAlerts.length > 0" class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">Budget Alerts</h4>
      <div class="space-y-2">
        <div v-for="alert in budgetAlerts" :key="alert.id" 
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

    <!-- Quick Actions -->
    <div class="pt-4 border-t border-gray-200">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <button 
            @click="redistributeBudget"
            class="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Auto Redistribute
          </button>
          <button 
            @click="exportBudgetReport"
            class="text-sm text-green-600 hover:text-green-800 font-medium"
          >
            Export Report
          </button>
        </div>
        <div class="text-xs text-gray-500">
          Last optimized: {{ formatTime(lastOptimized) }}
        </div>
      </div>
    </div>

    <!-- Optimization Modal -->
    <div v-if="showOptimizationModal" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-lg font-semibold text-gray-900">AI Budget Optimization</h3>
          <button @click="showOptimizationModal = false" class="text-gray-400 hover:text-gray-600">
            <Icon name="x" class="w-5 h-5" />
          </button>
        </div>
        
        <div class="space-y-6">
          <!-- Optimization Settings -->
          <div>
            <h4 class="text-sm font-medium text-gray-700 mb-3">Optimization Settings</h4>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Optimization Goal</label>
                <select 
                  v-model="optimizationSettings.goal" 
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="roas">Maximize ROAS</option>
                  <option value="conversions">Maximize Conversions</option>
                  <option value="reach">Maximize Reach</option>
                  <option value="efficiency">Maximize Efficiency</option>
                </select>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Time Horizon</label>
                <select 
                  v-model="optimizationSettings.timeHorizon" 
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="7">7 days</option>
                  <option value="14">14 days</option>
                  <option value="30">30 days</option>
                  <option value="90">90 days</option>
                </select>
              </div>
            </div>
          </div>
          
          <!-- Risk Tolerance -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-3">Risk Tolerance</label>
            <div class="flex items-center space-x-4">
              <label class="flex items-center">
                <input 
                  type="radio" 
                  v-model="optimizationSettings.riskTolerance" 
                  value="conservative"
                  class="mr-2"
                />
                <span class="text-sm">Conservative</span>
              </label>
              <label class="flex items-center">
                <input 
                  type="radio" 
                  v-model="optimizationSettings.riskTolerance" 
                  value="moderate"
                  class="mr-2"
                />
                <span class="text-sm">Moderate</span>
              </label>
              <label class="flex items-center">
                <input 
                  type="radio" 
                  v-model="optimizationSettings.riskTolerance" 
                  value="aggressive"
                  class="mr-2"
                />
                <span class="text-sm">Aggressive</span>
              </label>
            </div>
          </div>
          
          <!-- Constraints -->
          <div>
            <h4 class="text-sm font-medium text-gray-700 mb-3">Constraints</h4>
            <div class="space-y-3">
              <label class="flex items-center">
                <input 
                  type="checkbox" 
                  v-model="optimizationSettings.constraints.maintainMinBudget"
                  class="mr-2"
                />
                <span class="text-sm">Maintain minimum budget per campaign</span>
              </label>
              <label class="flex items-center">
                <input 
                  type="checkbox" 
                  v-model="optimizationSettings.constraints.respectDailyLimits"
                  class="mr-2"
                />
                <span class="text-sm">Respect daily spending limits</span>
              </label>
              <label class="flex items-center">
                <input 
                  type="checkbox" 
                  v-model="optimizationSettings.constraints.preserveTopPerformers"
                  class="mr-2"
                />
                <span class="text-sm">Preserve budget for top performers</span>
              </label>
            </div>
          </div>
          
          <!-- Optimization Preview -->
          <div class="bg-gray-50 rounded-lg p-4">
            <h4 class="text-sm font-medium text-gray-700 mb-3">Optimization Preview</h4>
            <div class="grid grid-cols-3 gap-4 text-center">
              <div>
                <div class="text-lg font-bold text-green-600">+{{ optimizationPreview.roasImprovement }}%</div>
                <div class="text-xs text-gray-600">ROAS Improvement</div>
              </div>
              <div>
                <div class="text-lg font-bold text-blue-600">{{ formatCurrency(optimizationPreview.potentialSavings) }}</div>
                <div class="text-xs text-gray-600">Potential Savings</div>
              </div>
              <div>
                <div class="text-lg font-bold text-purple-600">{{ optimizationPreview.confidence }}%</div>
                <div class="text-xs text-gray-600">Confidence</div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="flex items-center justify-end space-x-3 pt-6">
          <button 
            type="button" 
            @click="showOptimizationModal = false"
            class="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
          >
            Cancel
          </button>
          <button 
            @click="runOptimization"
            class="px-4 py-2 bg-green-600 text-white text-sm rounded-md hover:bg-green-700"
          >
            Run Optimization
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Icon from '@/components/ui/Icon.vue'

interface BudgetOverview {
  totalBudget: number
  budgetChange: number
  spent: number
  remaining: number
  daysRemaining: number
  efficiency: number
  efficiencyChange: number
}

interface OptimizationRecommendation {
  id: string
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  impact: string
  confidence: number
  campaign: string
}

interface BudgetAllocation {
  id: string
  campaign: string
  platform: string
  objective: string
  status: 'active' | 'paused' | 'draft'
  allocated: number
  percentage: number
  performance: number
}

interface PerformanceMetric {
  id: string
  label: string
  value: number
  change: number
  format: 'currency' | 'percentage' | 'number'
  icon: string
}

interface BudgetAlert {
  id: string
  message: string
  campaign: string
  severity: 'info' | 'warning' | 'error'
  timestamp: string
}

interface OptimizationSettings {
  goal: string
  timeHorizon: string
  riskTolerance: string
  constraints: {
    maintainMinBudget: boolean
    respectDailyLimits: boolean
    preserveTopPerformers: boolean
  }
}

interface OptimizationPreview {
  roasImprovement: number
  potentialSavings: number
  confidence: number
}

// Props
interface Props {
  refreshInterval?: number
}

const props = withDefaults(defineProps<Props>(), {
  refreshInterval: 60000 // 1 minute
})

// Reactive data
const isRefreshing = ref(false)
const showOptimizationModal = ref(false)
const selectedPeriod = ref('current')
const lastOptimized = ref(new Date().toISOString())

const budgetOverview = ref<BudgetOverview>({
  totalBudget: 50000,
  budgetChange: 12.5,
  spent: 32750,
  remaining: 17250,
  daysRemaining: 18,
  efficiency: 87,
  efficiencyChange: 5.3
})

const optimizationRecommendations = ref<OptimizationRecommendation[]>([
  {
    id: '1',
    title: 'Increase Budget for High-Performing Campaign',
    description: 'Summer Sale 2024 is performing 40% above target ROAS. Consider increasing budget by 25%.',
    priority: 'high',
    impact: '+$2,400 revenue',
    confidence: 92,
    campaign: 'Summer Sale 2024'
  },
  {
    id: '2',
    title: 'Redistribute from Underperforming Campaign',
    description: 'Brand Awareness Q1 is 15% below target. Redistribute 30% of budget to better performers.',
    priority: 'medium',
    impact: '+$800 revenue',
    confidence: 78,
    campaign: 'Brand Awareness Q1'
  },
  {
    id: '3',
    title: 'Optimize Dayparting for Better ROI',
    description: 'Retargeting Campaign shows better performance during 2-6 PM. Adjust budget allocation.',
    priority: 'medium',
    impact: '+12% efficiency',
    confidence: 85,
    campaign: 'Retargeting Campaign'
  },
  {
    id: '4',
    title: 'Pause Low-Converting Ad Sets',
    description: 'Holiday Promotion has 3 ad sets with CTR below 1%. Consider pausing to save budget.',
    priority: 'low',
    impact: '+$300 savings',
    confidence: 67,
    campaign: 'Holiday Promotion'
  }
])

const budgetAllocations = ref<BudgetAllocation[]>([
  {
    id: '1',
    campaign: 'Summer Sale 2024',
    platform: 'Meta',
    objective: 'Conversions',
    status: 'active',
    allocated: 15000,
    percentage: 30,
    performance: 15.2
  },
  {
    id: '2',
    campaign: 'Brand Awareness Q1',
    platform: 'TikTok',
    objective: 'Awareness',
    status: 'active',
    allocated: 12500,
    percentage: 25,
    performance: -8.5
  },
  {
    id: '3',
    campaign: 'Product Launch',
    platform: 'Google',
    objective: 'Traffic',
    status: 'active',
    allocated: 10000,
    percentage: 20,
    performance: 22.1
  },
  {
    id: '4',
    campaign: 'Retargeting Campaign',
    platform: 'Snapchat',
    objective: 'Conversions',
    status: 'active',
    allocated: 7500,
    percentage: 15,
    performance: 8.7
  },
  {
    id: '5',
    campaign: 'Holiday Promotion',
    platform: 'Meta',
    objective: 'Engagement',
    status: 'paused',
    allocated: 5000,
    percentage: 10,
    performance: -12.3
  }
])

const performanceMetrics = ref<PerformanceMetric[]>([
  {
    id: '1',
    label: 'Avg. ROAS',
    value: 3.2,
    change: 8.5,
    format: 'number',
    icon: 'trending-up'
  },
  {
    id: '2',
    label: 'Cost per Conversion',
    value: 24.50,
    change: -12.3,
    format: 'currency',
    icon: 'target'
  },
  {
    id: '3',
    label: 'Budget Utilization',
    value: 87.5,
    change: 5.2,
    format: 'percentage',
    icon: 'pie-chart'
  },
  {
    id: '4',
    label: 'Optimization Score',
    value: 92,
    change: 15.7,
    format: 'number',
    icon: 'zap'
  }
])

const budgetAlerts = ref<BudgetAlert[]>([
  {
    id: '1',
    message: 'Campaign budget 90% depleted',
    campaign: 'Summer Sale 2024',
    severity: 'warning',
    timestamp: '2024-01-15T10:25:00Z'
  },
  {
    id: '2',
    message: 'Daily spend limit exceeded',
    campaign: 'Product Launch',
    severity: 'error',
    timestamp: '2024-01-15T09:45:00Z'
  }
])

const optimizationSettings = ref<OptimizationSettings>({
  goal: 'roas',
  timeHorizon: '30',
  riskTolerance: 'moderate',
  constraints: {
    maintainMinBudget: true,
    respectDailyLimits: true,
    preserveTopPerformers: true
  }
})

const optimizationPreview = ref<OptimizationPreview>({
  roasImprovement: 18.5,
  potentialSavings: 3200,
  confidence: 87
})

// Methods
const refreshData = async () => {
  isRefreshing.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
  } catch (error) {
    console.error('Failed to refresh budget data:', error)
  } finally {
    isRefreshing.value = false
  }
}

const updateAllocationData = () => {
  // Update allocation data based on selected period
  console.log('Updating allocation data for period:', selectedPeriod.value)
}

const applyRecommendation = (recommendation: OptimizationRecommendation) => {
  // Apply the recommendation
  console.log('Applying recommendation:', recommendation.title)
  optimizationRecommendations.value = optimizationRecommendations.value.filter(r => r.id !== recommendation.id)
}

const dismissAlert = (alertId: string) => {
  budgetAlerts.value = budgetAlerts.value.filter(alert => alert.id !== alertId)
}

const redistributeBudget = () => {
  // Implement auto redistribution
  console.log('Auto redistributing budget...')
}

const exportBudgetReport = () => {
  // Implement export functionality
  console.log('Exporting budget report...')
}

const runOptimization = async () => {
  try {
    // Simulate optimization process
    await new Promise(resolve => setTimeout(resolve, 2000))
    showOptimizationModal.value = false
    lastOptimized.value = new Date().toISOString()
    console.log('Optimization completed')
  } catch (error) {
    console.error('Optimization failed:', error)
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

const getPriorityColor = (priority: string): string => {
  const colors = {
    'high': 'bg-red-500',
    'medium': 'bg-yellow-500',
    'low': 'bg-green-500'
  }
  return colors[priority as keyof typeof colors] || 'bg-gray-500'
}

const getPriorityBadgeColor = (priority: string): string => {
  const colors = {
    'high': 'bg-red-100 text-red-800',
    'medium': 'bg-yellow-100 text-yellow-800',
    'low': 'bg-green-100 text-green-800'
  }
  return colors[priority as keyof typeof colors] || 'bg-gray-100 text-gray-800'
}

const getStatusColor = (status: string): string => {
  const colors = {
    'active': 'bg-green-500',
    'paused': 'bg-yellow-500',
    'draft': 'bg-gray-500'
  }
  return colors[status as keyof typeof colors] || 'bg-gray-500'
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

const formatMetricValue = (value: number, format: string): string => {
  switch (format) {
    case 'currency':
      return formatCurrency(value)
    case 'percentage':
      return `${value}%`
    case 'number':
      return value.toString()
    default:
      return value.toString()
  }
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
.budget-optimization-card {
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


