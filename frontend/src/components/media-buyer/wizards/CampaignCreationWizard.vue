<template>
  <div class="campaign-creation-wizard">
    <!-- Wizard Header -->
    <div class="wizard-header">
      <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        Create New Campaign
      </h2>
      <p class="text-gray-600 dark:text-gray-400 mb-6">
        Step {{ currentStep }} of {{ steps.length }}: {{ steps[currentStep - 1].title }}
      </p>
      
      <!-- Progress Bar -->
      <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-8">
        <div 
          class="bg-blue-600 h-2 rounded-full transition-all duration-300"
          :style="{ width: `${(currentStep / steps.length) * 100}%` }"
        ></div>
      </div>
    </div>

    <!-- Step Content -->
    <div class="wizard-content">
      <!-- Step 1: Campaign Basics -->
      <div v-if="currentStep === 1" class="step-content">
        <h3 class="text-xl font-semibold mb-6">Campaign Information</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Campaign Name *
            </label>
            <input
              v-model="campaignData.name"
              type="text"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="Enter campaign name"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Campaign Type *
            </label>
            <select
              v-model="campaignData.type"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Select campaign type</option>
              <option v-for="type in campaignTypes" :key="type.value" :value="type.value">
                {{ type.label }}
              </option>
            </select>
          </div>
          
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Campaign Objective *
            </label>
            <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div
                v-for="objective in objectives"
                :key="objective.value"
                @click="campaignData.objective = objective.value"
                class="p-4 border rounded-lg cursor-pointer transition-all"
                :class="{
                  'border-blue-500 bg-blue-50 dark:bg-blue-900/20': campaignData.objective === objective.value,
                  'border-gray-300 dark:border-gray-600 hover:border-gray-400': campaignData.objective !== objective.value
                }"
              >
                <div class="text-center">
                  <i :class="objective.icon" class="text-2xl mb-2"></i>
                  <div class="font-medium">{{ objective.label }}</div>
                  <div class="text-sm text-gray-500 dark:text-gray-400">{{ objective.description }}</div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Campaign Description
            </label>
            <textarea
              v-model="campaignData.description"
              rows="3"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="Describe your campaign goals and strategy"
            ></textarea>
          </div>
        </div>
      </div>

      <!-- Step 2: Platform Selection -->
      <div v-if="currentStep === 2" class="step-content">
        <h3 class="text-xl font-semibold mb-6">Select Platforms</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="platform in platforms"
            :key="platform.id"
            @click="togglePlatform(platform.id)"
            class="platform-card p-6 border rounded-lg cursor-pointer transition-all"
            :class="{
              'border-blue-500 bg-blue-50 dark:bg-blue-900/20': campaignData.platforms.includes(platform.id),
              'border-gray-300 dark:border-gray-600 hover:border-gray-400': !campaignData.platforms.includes(platform.id)
            }"
          >
            <div class="flex items-center justify-between mb-4">
              <img :src="platform.logo" :alt="platform.name" class="w-8 h-8" />
              <div
                class="w-5 h-5 rounded-full border-2 flex items-center justify-center"
                :class="{
                  'border-blue-500 bg-blue-500': campaignData.platforms.includes(platform.id),
                  'border-gray-300': !campaignData.platforms.includes(platform.id)
                }"
              >
                <i v-if="campaignData.platforms.includes(platform.id)" class="fas fa-check text-white text-xs"></i>
              </div>
            </div>
            <h4 class="font-semibold mb-2">{{ platform.name }}</h4>
            <p class="text-sm text-gray-600 dark:text-gray-400 mb-3">{{ platform.description }}</p>
            <div class="text-xs text-gray-500 dark:text-gray-500">
              Audience: {{ platform.audienceSize }}
            </div>
          </div>
        </div>
        
        <!-- Platform-specific settings -->
        <div v-if="campaignData.platforms.length > 0" class="mt-8">
          <h4 class="text-lg font-semibold mb-4">Platform Settings</h4>
          <div class="space-y-4">
            <div
              v-for="platformId in campaignData.platforms"
              :key="platformId"
              class="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
            >
              <h5 class="font-medium mb-3">{{ getPlatformName(platformId) }} Configuration</h5>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Campaign Format
                  </label>
                  <select
                    v-model="campaignData.platformSettings[platformId].format"
                    class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option v-for="format in getPlatformFormats(platformId)" :key="format" :value="format">
                      {{ format }}
                    </option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Placement
                  </label>
                  <select
                    v-model="campaignData.platformSettings[platformId].placement"
                    class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option v-for="placement in getPlatformPlacements(platformId)" :key="placement" :value="placement">
                      {{ placement }}
                    </option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 3: Budget & Schedule -->
      <div v-if="currentStep === 3" class="step-content">
        <h3 class="text-xl font-semibold mb-6">Budget & Schedule</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <!-- Budget Settings -->
          <div>
            <h4 class="text-lg font-semibold mb-4">Budget Configuration</h4>
            
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Budget Type *
                </label>
                <div class="space-y-2">
                  <label class="flex items-center">
                    <input
                      v-model="campaignData.budget.type"
                      type="radio"
                      value="daily"
                      class="mr-2"
                    />
                    Daily Budget
                  </label>
                  <label class="flex items-center">
                    <input
                      v-model="campaignData.budget.type"
                      type="radio"
                      value="lifetime"
                      class="mr-2"
                    />
                    Lifetime Budget
                  </label>
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {{ campaignData.budget.type === 'daily' ? 'Daily' : 'Total' }} Amount ($) *
                </label>
                <input
                  v-model.number="campaignData.budget.amount"
                  type="number"
                  min="1"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Enter budget amount"
                />
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Bid Strategy *
                </label>
                <select
                  v-model="campaignData.budget.bidStrategy"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="">Select bid strategy</option>
                  <option v-for="strategy in bidStrategies" :key="strategy.value" :value="strategy.value">
                    {{ strategy.label }}
                  </option>
                </select>
              </div>
            </div>
          </div>
          
          <!-- Schedule Settings -->
          <div>
            <h4 class="text-lg font-semibold mb-4">Campaign Schedule</h4>
            
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Start Date *
                </label>
                <input
                  v-model="campaignData.schedule.startDate"
                  type="date"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  End Date
                </label>
                <input
                  v-model="campaignData.schedule.endDate"
                  type="date"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
                <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Leave empty for continuous campaign
                </p>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Time Zone
                </label>
                <select
                  v-model="campaignData.schedule.timezone"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option v-for="tz in timezones" :key="tz.value" :value="tz.value">
                    {{ tz.label }}
                  </option>
                </select>
              </div>
              
              <div>
                <label class="flex items-center">
                  <input
                    v-model="campaignData.schedule.adScheduling"
                    type="checkbox"
                    class="mr-2"
                  />
                  Enable Ad Scheduling
                </label>
                <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Control when your ads are shown
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Budget Distribution -->
        <div v-if="campaignData.platforms.length > 1" class="mt-8">
          <h4 class="text-lg font-semibold mb-4">Budget Distribution</h4>
          <div class="space-y-3">
            <div
              v-for="platformId in campaignData.platforms"
              :key="platformId"
              class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
            >
              <span class="font-medium">{{ getPlatformName(platformId) }}</span>
              <div class="flex items-center space-x-2">
                <input
                  v-model.number="campaignData.budget.distribution[platformId]"
                  type="number"
                  min="0"
                  max="100"
                  class="w-16 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-center dark:bg-gray-700 dark:text-white"
                />
                <span class="text-sm text-gray-500">%</span>
              </div>
            </div>
            <div class="text-sm text-gray-600 dark:text-gray-400">
              Total: {{ totalBudgetDistribution }}% 
              <span v-if="totalBudgetDistribution !== 100" class="text-red-500">
                (Must equal 100%)
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 4: Review & Launch -->
      <div v-if="currentStep === 4" class="step-content">
        <h3 class="text-xl font-semibold mb-6">Review & Launch</h3>
        
        <div class="space-y-6">
          <!-- Campaign Summary -->
          <div class="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
            <h4 class="text-lg font-semibold mb-4">Campaign Summary</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span class="text-sm text-gray-500 dark:text-gray-400">Campaign Name:</span>
                <div class="font-medium">{{ campaignData.name }}</div>
              </div>
              <div>
                <span class="text-sm text-gray-500 dark:text-gray-400">Campaign Type:</span>
                <div class="font-medium">{{ getCampaignTypeLabel(campaignData.type) }}</div>
              </div>
              <div>
                <span class="text-sm text-gray-500 dark:text-gray-400">Objective:</span>
                <div class="font-medium">{{ getObjectiveLabel(campaignData.objective) }}</div>
              </div>
              <div>
                <span class="text-sm text-gray-500 dark:text-gray-400">Platforms:</span>
                <div class="font-medium">{{ campaignData.platforms.map(id => getPlatformName(id)).join(', ') }}</div>
              </div>
              <div>
                <span class="text-sm text-gray-500 dark:text-gray-400">Budget:</span>
                <div class="font-medium">
                  ${{ campaignData.budget.amount }} {{ campaignData.budget.type }}
                </div>
              </div>
              <div>
                <span class="text-sm text-gray-500 dark:text-gray-400">Start Date:</span>
                <div class="font-medium">{{ formatDate(campaignData.schedule.startDate) }}</div>
              </div>
            </div>
          </div>
          
          <!-- Launch Checklist -->
          <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
            <h4 class="text-lg font-semibold mb-4">Pre-Launch Checklist</h4>
            <div class="space-y-3">
              <div
                v-for="item in launchChecklist"
                :key="item.id"
                class="flex items-center justify-between p-3 rounded-lg"
                :class="{
                  'bg-green-50 dark:bg-green-900/20': item.completed,
                  'bg-yellow-50 dark:bg-yellow-900/20': !item.completed
                }"
              >
                <div class="flex items-center">
                  <i
                    :class="{
                      'fas fa-check-circle text-green-500': item.completed,
                      'fas fa-exclamation-circle text-yellow-500': !item.completed
                    }"
                    class="mr-3"
                  ></i>
                  <div>
                    <div class="font-medium">{{ item.title }}</div>
                    <div class="text-sm text-gray-600 dark:text-gray-400">{{ item.description }}</div>
                  </div>
                </div>
                <button
                  v-if="!item.completed && item.action"
                  @click="item.action()"
                  class="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                >
                  {{ item.actionLabel }}
                </button>
              </div>
            </div>
          </div>
          
          <!-- Launch Options -->
          <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
            <h4 class="text-lg font-semibold mb-4">Launch Options</h4>
            <div class="space-y-3">
              <label class="flex items-center">
                <input
                  v-model="launchOptions.immediate"
                  type="radio"
                  name="launchType"
                  value="true"
                  class="mr-2"
                />
                Launch immediately after creation
              </label>
              <label class="flex items-center">
                <input
                  v-model="launchOptions.immediate"
                  type="radio"
                  name="launchType"
                  value="false"
                  class="mr-2"
                />
                Save as draft for later review
              </label>
              <label class="flex items-center mt-4">
                <input
                  v-model="launchOptions.notifications"
                  type="checkbox"
                  class="mr-2"
                />
                Send launch notifications to team
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Wizard Navigation -->
    <div class="wizard-navigation flex justify-between items-center mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
      <button
        @click="previousStep"
        :disabled="currentStep === 1"
        class="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <i class="fas fa-arrow-left mr-2"></i>
        Previous
      </button>
      
      <div class="flex space-x-2">
        <span
          v-for="(step, index) in steps"
          :key="index"
          class="w-3 h-3 rounded-full"
          :class="{
            'bg-blue-600': index + 1 <= currentStep,
            'bg-gray-300 dark:bg-gray-600': index + 1 > currentStep
          }"
        ></span>
      </div>
      
      <button
        v-if="currentStep < steps.length"
        @click="nextStep"
        :disabled="!canProceed"
        class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        Next
        <i class="fas fa-arrow-right ml-2"></i>
      </button>
      
      <button
        v-else
        @click="createCampaign"
        :disabled="!canLaunch"
        class="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <i class="fas fa-rocket mr-2"></i>
        {{ launchOptions.immediate === 'true' ? 'Launch Campaign' : 'Save Draft' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'

// Wizard state
const currentStep = ref(1)
const steps = [
  { title: 'Campaign Basics', description: 'Set up campaign information and objectives' },
  { title: 'Platform Selection', description: 'Choose advertising platforms and configure settings' },
  { title: 'Budget & Schedule', description: 'Set budget, bidding strategy, and campaign schedule' },
  { title: 'Review & Launch', description: 'Review settings and launch your campaign' }
]

// Campaign data
const campaignData = reactive({
  name: '',
  type: '',
  objective: '',
  description: '',
  platforms: [] as string[],
  platformSettings: {} as Record<string, any>,
  budget: {
    type: 'daily',
    amount: 0,
    bidStrategy: '',
    distribution: {} as Record<string, number>
  },
  schedule: {
    startDate: '',
    endDate: '',
    timezone: 'UTC',
    adScheduling: false
  }
})

// Launch options
const launchOptions = reactive({
  immediate: 'true',
  notifications: true
})

// Mock data
const campaignTypes = [
  { value: 'awareness', label: 'Brand Awareness' },
  { value: 'traffic', label: 'Website Traffic' },
  { value: 'engagement', label: 'Engagement' },
  { value: 'leads', label: 'Lead Generation' },
  { value: 'conversions', label: 'Conversions' },
  { value: 'sales', label: 'Catalog Sales' }
]

const objectives = [
  {
    value: 'awareness',
    label: 'Awareness',
    description: 'Increase brand recognition',
    icon: 'fas fa-eye'
  },
  {
    value: 'consideration',
    label: 'Consideration',
    description: 'Drive interest and engagement',
    icon: 'fas fa-heart'
  },
  {
    value: 'conversion',
    label: 'Conversion',
    description: 'Generate leads and sales',
    icon: 'fas fa-shopping-cart'
  },
  {
    value: 'retention',
    label: 'Retention',
    description: 'Re-engage existing customers',
    icon: 'fas fa-sync'
  },
  {
    value: 'advocacy',
    label: 'Advocacy',
    description: 'Turn customers into advocates',
    icon: 'fas fa-bullhorn'
  },
  {
    value: 'research',
    label: 'Research',
    description: 'Gather market insights',
    icon: 'fas fa-chart-line'
  }
]

const platforms = [
  {
    id: 'facebook',
    name: 'Facebook',
    description: 'Reach billions of users worldwide',
    logo: '/images/platforms/facebook.png',
    audienceSize: '2.9B users'
  },
  {
    id: 'instagram',
    name: 'Instagram',
    description: 'Visual storytelling platform',
    logo: '/images/platforms/instagram.png',
    audienceSize: '2B users'
  },
  {
    id: 'google',
    name: 'Google Ads',
    description: 'Search and display advertising',
    logo: '/images/platforms/google.png',
    audienceSize: '4B users'
  },
  {
    id: 'youtube',
    name: 'YouTube',
    description: 'Video advertising platform',
    logo: '/images/platforms/youtube.png',
    audienceSize: '2.7B users'
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    description: 'Short-form video content',
    logo: '/images/platforms/tiktok.png',
    audienceSize: '1B users'
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    description: 'Professional networking platform',
    logo: '/images/platforms/linkedin.png',
    audienceSize: '900M users'
  }
]

const bidStrategies = [
  { value: 'lowest_cost', label: 'Lowest Cost' },
  { value: 'cost_cap', label: 'Cost Cap' },
  { value: 'bid_cap', label: 'Bid Cap' },
  { value: 'target_cost', label: 'Target Cost' },
  { value: 'value_optimization', label: 'Value Optimization' }
]

const timezones = [
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'Europe/London', label: 'Greenwich Mean Time (GMT)' },
  { value: 'Europe/Paris', label: 'Central European Time (CET)' },
  { value: 'Asia/Tokyo', label: 'Japan Standard Time (JST)' }
]

// Computed properties
const canProceed = computed(() => {
  switch (currentStep.value) {
    case 1:
      return campaignData.name && campaignData.type && campaignData.objective
    case 2:
      return campaignData.platforms.length > 0
    case 3:
      return (
        campaignData.budget.amount > 0 &&
        campaignData.budget.bidStrategy &&
        campaignData.schedule.startDate &&
        (campaignData.platforms.length === 1 || totalBudgetDistribution.value === 100)
      )
    case 4:
      return true
    default:
      return false
  }
})

const canLaunch = computed(() => {
  return launchChecklist.value.every(item => item.completed)
})

const totalBudgetDistribution = computed(() => {
  return Object.values(campaignData.budget.distribution).reduce((sum, value) => sum + (value || 0), 0)
})

const launchChecklist = computed(() => [
  {
    id: 'basic_info',
    title: 'Campaign Information Complete',
    description: 'All required campaign details are filled',
    completed: campaignData.name && campaignData.type && campaignData.objective,
    action: null,
    actionLabel: ''
  },
  {
    id: 'platforms',
    title: 'Platforms Selected',
    description: 'At least one advertising platform is configured',
    completed: campaignData.platforms.length > 0,
    action: () => currentStep.value = 2,
    actionLabel: 'Configure'
  },
  {
    id: 'budget',
    title: 'Budget Configured',
    description: 'Budget amount and strategy are set',
    completed: campaignData.budget.amount > 0 && campaignData.budget.bidStrategy,
    action: () => currentStep.value = 3,
    actionLabel: 'Set Budget'
  },
  {
    id: 'schedule',
    title: 'Schedule Defined',
    description: 'Campaign start date is set',
    completed: !!campaignData.schedule.startDate,
    action: () => currentStep.value = 3,
    actionLabel: 'Set Schedule'
  },
  {
    id: 'budget_distribution',
    title: 'Budget Distribution',
    description: 'Budget is properly distributed across platforms',
    completed: campaignData.platforms.length === 1 || totalBudgetDistribution.value === 100,
    action: () => currentStep.value = 3,
    actionLabel: 'Adjust'
  }
])

// Methods
const nextStep = () => {
  if (canProceed.value && currentStep.value < steps.length) {
    currentStep.value++
  }
}

const previousStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
  }
}

const togglePlatform = (platformId: string) => {
  const index = campaignData.platforms.indexOf(platformId)
  if (index > -1) {
    campaignData.platforms.splice(index, 1)
    delete campaignData.platformSettings[platformId]
    delete campaignData.budget.distribution[platformId]
  } else {
    campaignData.platforms.push(platformId)
    campaignData.platformSettings[platformId] = {
      format: '',
      placement: ''
    }
    campaignData.budget.distribution[platformId] = Math.floor(100 / (campaignData.platforms.length || 1))
  }
  
  // Redistribute budget equally
  if (campaignData.platforms.length > 1) {
    const equalShare = Math.floor(100 / campaignData.platforms.length)
    campaignData.platforms.forEach(id => {
      campaignData.budget.distribution[id] = equalShare
    })
  }
}

const getPlatformName = (platformId: string) => {
  return platforms.find(p => p.id === platformId)?.name || platformId
}

const getPlatformFormats = (platformId: string) => {
  const formats: Record<string, string[]> = {
    facebook: ['Single Image', 'Single Video', 'Carousel', 'Collection'],
    instagram: ['Photo', 'Video', 'Stories', 'Reels', 'Carousel'],
    google: ['Search Ads', 'Display Ads', 'Shopping Ads', 'Video Ads'],
    youtube: ['Skippable Video', 'Non-skippable Video', 'Bumper Ads', 'Overlay Ads'],
    tiktok: ['In-Feed Video', 'Brand Takeover', 'TopView', 'Branded Effects'],
    linkedin: ['Single Image', 'Video', 'Carousel', 'Text Ads', 'Sponsored Content']
  }
  return formats[platformId] || ['Standard']
}

const getPlatformPlacements = (platformId: string) => {
  const placements: Record<string, string[]> = {
    facebook: ['Feed', 'Stories', 'Right Column', 'Instant Articles', 'Marketplace'],
    instagram: ['Feed', 'Stories', 'Explore', 'Reels', 'Shop'],
    google: ['Search Results', 'Display Network', 'YouTube', 'Gmail', 'Maps'],
    youtube: ['Before Video', 'During Video', 'After Video', 'Search Results'],
    tiktok: ['For You Page', 'Following Page', 'Profile Page'],
    linkedin: ['Feed', 'Messaging', 'Right Rail']
  }
  return placements[platformId] || ['Automatic']
}

const getCampaignTypeLabel = (type: string) => {
  return campaignTypes.find(t => t.value === type)?.label || type
}

const getObjectiveLabel = (objective: string) => {
  return objectives.find(o => o.value === objective)?.label || objective
}

const formatDate = (dateString: string) => {
  if (!dateString) return 'Not set'
  return new Date(dateString).toLocaleDateString()
}

const createCampaign = async () => {
  try {
    // Simulate API call
    console.log('Creating campaign:', campaignData)
    console.log('Launch options:', launchOptions)
    
    // Show success message
    alert(`Campaign "${campaignData.name}" ${launchOptions.immediate === 'true' ? 'launched' : 'saved as draft'} successfully!`)
    
    // Reset form or redirect
    // router.push('/dashboard/media-buyer/campaigns')
  } catch (error) {
    console.error('Error creating campaign:', error)
    alert('Error creating campaign. Please try again.')
  }
}

// Initialize
onMounted(() => {
  // Set default start date to tomorrow
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  campaignData.schedule.startDate = tomorrow.toISOString().split('T')[0]
})
</script>

<style scoped>
.campaign-creation-wizard {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.step-content {
  min-height: 500px;
}

.platform-card {
  transition: all 0.2s ease;
}

.platform-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.wizard-navigation {
  position: sticky;
  bottom: 0;
  background: white;
  z-index: 10;
}

.dark .wizard-navigation {
  background: rgb(17, 24, 39);
}

@media (max-width: 768px) {
  .campaign-creation-wizard {
    padding: 1rem;
  }
  
  .step-content {
    min-height: 400px;
  }
}
</style>


