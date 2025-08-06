<template>
  <div class="campaign-builder-interface bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
    <!-- Header -->
    <div class="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
        <i class="fas fa-tools text-blue-500 mr-2"></i>
        Campaign Builder Interface
      </h3>
      <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
        Create and configure new advertising campaigns
      </p>
    </div>

    <!-- Main Content -->
    <div class="p-4">
      <!-- Campaign Type Selection -->
      <div class="mb-6">
        <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-3">Campaign Type</h4>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div 
            v-for="type in campaignTypes" 
            :key="type.id"
            @click="selectCampaignType(type.id)"
            :class="[
              'cursor-pointer p-3 rounded-lg border transition-all duration-200',
              selectedCampaignType === type.id
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700'
            ]"
          >
            <div class="flex items-center">
              <div class="w-10 h-10 rounded-full flex items-center justify-center" :class="type.bgColor">
                <i :class="[type.icon, type.iconColor]"></i>
              </div>
              <div class="ml-3">
                <h5 class="font-medium text-gray-800 dark:text-white">{{ type.name }}</h5>
                <p class="text-xs text-gray-500 dark:text-gray-400">{{ type.description }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Campaign Details Form -->
      <form @submit.prevent="saveCampaign" class="space-y-4">
        <!-- Basic Information -->
        <div class="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
          <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-3">Basic Information</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Campaign Name</label>
              <input 
                type="text" 
                v-model="campaign.name" 
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                placeholder="Enter campaign name"
                required
              >
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Campaign Objective</label>
              <select 
                v-model="campaign.objective" 
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                required
              >
                <option value="">Select an objective</option>
                <option v-for="obj in objectives" :key="obj.value" :value="obj.value">{{ obj.label }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Start Date</label>
              <input 
                type="date" 
                v-model="campaign.startDate" 
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                required
              >
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">End Date</label>
              <input 
                type="date" 
                v-model="campaign.endDate" 
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
              >
            </div>
          </div>
        </div>

        <!-- Budget & Bidding -->
        <div class="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
          <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-3">Budget & Bidding</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Budget Type</label>
              <div class="flex space-x-4">
                <label class="inline-flex items-center">
                  <input type="radio" v-model="campaign.budgetType" value="daily" class="form-radio text-blue-600">
                  <span class="ml-2 text-sm text-gray-700 dark:text-gray-300">Daily</span>
                </label>
                <label class="inline-flex items-center">
                  <input type="radio" v-model="campaign.budgetType" value="lifetime" class="form-radio text-blue-600">
                  <span class="ml-2 text-sm text-gray-700 dark:text-gray-300">Lifetime</span>
                </label>
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Budget Amount</label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span class="text-gray-500 dark:text-gray-400">$</span>
                </div>
                <input 
                  type="number" 
                  v-model="campaign.budget" 
                  class="w-full pl-7 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                  placeholder="0.00"
                  min="1"
                  step="0.01"
                  required
                >
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bid Strategy</label>
              <select 
                v-model="campaign.bidStrategy" 
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                required
              >
                <option value="">Select a bid strategy</option>
                <option v-for="strategy in bidStrategies" :key="strategy.value" :value="strategy.value">{{ strategy.label }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Optimization Goal</label>
              <select 
                v-model="campaign.optimizationGoal" 
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                required
              >
                <option value="">Select an optimization goal</option>
                <option v-for="goal in optimizationGoals" :key="goal.value" :value="goal.value">{{ goal.label }}</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Platform Selection -->
        <div class="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
          <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-3">Advertising Platforms</h4>
          <div class="space-y-3">
            <div v-for="platform in platforms" :key="platform.id" class="flex items-center">
              <input 
                type="checkbox" 
                :id="`platform-${platform.id}`" 
                v-model="campaign.platforms" 
                :value="platform.id"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              >
              <label :for="`platform-${platform.id}`" class="ml-3 flex items-center">
                <img :src="platform.logo" :alt="platform.name" class="h-6 w-6 mr-2">
                <span class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ platform.name }}</span>
              </label>
            </div>
          </div>
          <div class="mt-3 text-sm text-gray-500 dark:text-gray-400">
            <i class="fas fa-info-circle mr-1"></i>
            Platform-specific settings will be configured in the next step
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex justify-end space-x-3 pt-4">
          <button 
            type="button" 
            class="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Save as Draft
          </button>
          <button 
            type="button" 
            class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            @click="goToTargeting"
          >
            Continue to Targeting
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// Campaign types
const campaignTypes = [
  {
    id: 'awareness',
    name: 'Brand Awareness',
    description: 'Increase visibility and reach',
    icon: 'fas fa-eye',
    iconColor: 'text-purple-500',
    bgColor: 'bg-purple-100 dark:bg-purple-900/30'
  },
  {
    id: 'consideration',
    name: 'Consideration',
    description: 'Drive traffic and engagement',
    icon: 'fas fa-mouse-pointer',
    iconColor: 'text-blue-500',
    bgColor: 'bg-blue-100 dark:bg-blue-900/30'
  },
  {
    id: 'conversion',
    name: 'Conversion',
    description: 'Generate leads and sales',
    icon: 'fas fa-shopping-cart',
    iconColor: 'text-green-500',
    bgColor: 'bg-green-100 dark:bg-green-900/30'
  }
]

// Campaign objectives
const objectives = [
  { value: 'brand_awareness', label: 'Brand Awareness' },
  { value: 'reach', label: 'Reach' },
  { value: 'traffic', label: 'Traffic' },
  { value: 'engagement', label: 'Engagement' },
  { value: 'app_installs', label: 'App Installs' },
  { value: 'video_views', label: 'Video Views' },
  { value: 'lead_generation', label: 'Lead Generation' },
  { value: 'conversions', label: 'Conversions' },
  { value: 'catalog_sales', label: 'Catalog Sales' },
  { value: 'store_traffic', label: 'Store Traffic' }
]

// Bid strategies
const bidStrategies = [
  { value: 'lowest_cost', label: 'Lowest Cost' },
  { value: 'cost_cap', label: 'Cost Cap' },
  { value: 'bid_cap', label: 'Bid Cap' },
  { value: 'target_cost', label: 'Target Cost' },
  { value: 'max_value', label: 'Value Maximization' }
]

// Optimization goals
const optimizationGoals = [
  { value: 'link_clicks', label: 'Link Clicks' },
  { value: 'impressions', label: 'Impressions' },
  { value: 'daily_unique_reach', label: 'Daily Unique Reach' },
  { value: 'landing_page_views', label: 'Landing Page Views' },
  { value: 'app_installs', label: 'App Installs' },
  { value: 'value', label: 'Value' },
  { value: 'leads', label: 'Leads' },
  { value: 'purchases', label: 'Purchases' }
]

// Advertising platforms
const platforms = [
  { id: 'facebook', name: 'Facebook Ads', logo: '/assets/platforms/facebook.svg' },
  { id: 'instagram', name: 'Instagram Ads', logo: '/assets/platforms/instagram.svg' },
  { id: 'google', name: 'Google Ads', logo: '/assets/platforms/google.svg' },
  { id: 'tiktok', name: 'TikTok Ads', logo: '/assets/platforms/tiktok.svg' },
  { id: 'twitter', name: 'Twitter Ads', logo: '/assets/platforms/twitter.svg' },
  { id: 'linkedin', name: 'LinkedIn Ads', logo: '/assets/platforms/linkedin.svg' },
  { id: 'snapchat', name: 'Snapchat Ads', logo: '/assets/platforms/snapchat.svg' },
  { id: 'pinterest', name: 'Pinterest Ads', logo: '/assets/platforms/pinterest.svg' }
]

// Campaign data
const selectedCampaignType = ref('awareness')
const campaign = ref({
  name: '',
  objective: '',
  startDate: '',
  endDate: '',
  budgetType: 'daily',
  budget: null,
  bidStrategy: '',
  optimizationGoal: '',
  platforms: ['facebook', 'instagram'] // Default selected platforms
})

// Methods
const selectCampaignType = (typeId: string) => {
  selectedCampaignType.value = typeId
  
  // Update objective based on campaign type
  switch(typeId) {
    case 'awareness':
      campaign.value.objective = 'brand_awareness'
      campaign.value.optimizationGoal = 'impressions'
      break
    case 'consideration':
      campaign.value.objective = 'traffic'
      campaign.value.optimizationGoal = 'link_clicks'
      break
    case 'conversion':
      campaign.value.objective = 'conversions'
      campaign.value.optimizationGoal = 'purchases'
      break
  }
}

const saveCampaign = () => {
  // Here you would save the campaign data to your backend
  console.log('Saving campaign:', campaign.value)
  
  // For demo purposes, we'll just show a success message
  alert('Campaign saved successfully!')
}

const goToTargeting = () => {
  // Save campaign data and navigate to targeting step
  // In a real app, you might want to save the campaign first
  // and then navigate with the campaign ID
  router.push({ name: 'campaign-targeting' })
}

// Initialize with default campaign type
selectCampaignType('awareness')
</script>

<style scoped>
/* Additional custom styles can be added here */
.campaign-builder-interface {
  max-width: 100%;
  overflow-x: hidden;
}
</style>


