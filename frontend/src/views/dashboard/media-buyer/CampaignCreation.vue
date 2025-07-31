<template>
  <div class="campaign-creation">
    <!-- Header Section -->
    <div class="header-section mb-8">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Create New Campaign
          </h1>
          <p class="text-gray-600 dark:text-gray-400">
            Set up your advertising campaign with our guided wizard
          </p>
        </div>
        
        <div class="flex items-center space-x-4">
          <button 
            @click="saveDraft"
            class="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <i class="fas fa-save mr-2"></i>
            Save Draft
          </button>
          
          <button 
            @click="goBack"
            class="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <i class="fas fa-arrow-left mr-2"></i>
            Back to Overview
          </button>
        </div>
      </div>
    </div>

    <!-- Progress Indicator -->
    <div class="progress-section mb-8">
      <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">
            Campaign Setup Progress
          </h2>
          <span class="text-sm text-gray-500 dark:text-gray-400">
            Step {{ currentStep }} of {{ totalSteps }}
          </span>
        </div>
        
        <div class="flex items-center space-x-4">
          <div 
            v-for="(step, index) in steps"
            :key="step.id"
            class="flex items-center"
          >
            <div class="flex items-center">
              <div 
                class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors"
                :class="getStepClass(index + 1)"
              >
                <i v-if="index + 1 < currentStep" class="fas fa-check text-white"></i>
                <span v-else>{{ index + 1 }}</span>
              </div>
              <div class="ml-2">
                <div class="text-sm font-medium" :class="index + 1 <= currentStep ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'">
                  {{ step.title }}
                </div>
              </div>
            </div>
            
            <div 
              v-if="index < steps.length - 1"
              class="w-16 h-0.5 mx-4 transition-colors"
              :class="index + 1 < currentStep ? 'bg-blue-500' : 'bg-gray-200 dark:bg-gray-700'"
            ></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Campaign Creation Form -->
    <div class="creation-form bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg">
      <!-- Step 1: Campaign Basics -->
      <div v-if="currentStep === 1" class="step-content p-6">
        <h3 class="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Campaign Basics
        </h3>
        
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="space-y-6">
            <!-- Campaign Name -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Campaign Name *
              </label>
              <input
                v-model="campaignData.name"
                type="text"
                placeholder="Enter campaign name"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>
            
            <!-- Campaign Objective -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Campaign Objective *
              </label>
              <select
                v-model="campaignData.objective"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                required
              >
                <option value="">Select objective</option>
                <option value="awareness">Brand Awareness</option>
                <option value="reach">Reach</option>
                <option value="traffic">Traffic</option>
                <option value="engagement">Engagement</option>
                <option value="app_installs">App Installs</option>
                <option value="video_views">Video Views</option>
                <option value="lead_generation">Lead Generation</option>
                <option value="messages">Messages</option>
                <option value="conversions">Conversions</option>
                <option value="catalog_sales">Catalog Sales</option>
                <option value="store_traffic">Store Traffic</option>
              </select>
            </div>
            
            <!-- Campaign Type -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Campaign Type
              </label>
              <div class="grid grid-cols-2 gap-3">
                <label 
                  v-for="type in campaignTypes"
                  :key="type.value"
                  class="flex items-center p-3 border border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  :class="campaignData.type === type.value ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : ''"
                >
                  <input
                    v-model="campaignData.type"
                    type="radio"
                    :value="type.value"
                    class="sr-only"
                  />
                  <div class="flex items-center space-x-3">
                    <i :class="type.icon" class="text-lg" :class="campaignData.type === type.value ? 'text-blue-600' : 'text-gray-400'"></i>
                    <div>
                      <div class="font-medium text-sm" :class="campaignData.type === type.value ? 'text-blue-900 dark:text-blue-200' : 'text-gray-900 dark:text-white'">
                        {{ type.label }}
                      </div>
                      <div class="text-xs text-gray-500 dark:text-gray-400">
                        {{ type.description }}
                      </div>
                    </div>
                  </div>
                </label>
              </div>
            </div>
          </div>
          
          <div class="space-y-6">
            <!-- Campaign Description -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Description
              </label>
              <textarea
                v-model="campaignData.description"
                rows="4"
                placeholder="Describe your campaign goals and strategy"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              ></textarea>
            </div>
            
            <!-- Special Ad Categories -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Special Ad Categories
              </label>
              <div class="space-y-2">
                <label 
                  v-for="category in specialCategories"
                  :key="category.value"
                  class="flex items-center"
                >
                  <input
                    v-model="campaignData.specialCategories"
                    type="checkbox"
                    :value="category.value"
                    class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 rounded"
                  />
                  <span class="ml-2 text-sm text-gray-700 dark:text-gray-300">{{ category.label }}</span>
                </label>
              </div>
            </div>
            
            <!-- Campaign Tags -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tags
              </label>
              <div class="flex flex-wrap gap-2 mb-2">
                <span 
                  v-for="tag in campaignData.tags"
                  :key="tag"
                  class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-200"
                >
                  {{ tag }}
                  <button 
                    @click="removeTag(tag)"
                    class="ml-1 text-blue-600 hover:text-blue-800"
                  >
                    <i class="fas fa-times text-xs"></i>
                  </button>
                </span>
              </div>
              <input
                v-model="newTag"
                @keyup.enter="addTag"
                type="text"
                placeholder="Add tags (press Enter)"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>
        </div>
      </div>
      
      <!-- Step 2: Platform Selection -->
      <div v-if="currentStep === 2" class="step-content p-6">
        <h3 class="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Platform Selection
        </h3>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div 
            v-for="platform in platforms"
            :key="platform.id"
            class="platform-card border border-gray-200 dark:border-gray-600 rounded-lg p-6 cursor-pointer transition-all duration-200 hover:shadow-lg"
            :class="campaignData.selectedPlatforms.includes(platform.id) ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'hover:border-gray-300'"
            @click="togglePlatform(platform.id)"
          >
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center space-x-3">
                <img :src="platform.icon" :alt="platform.name" class="w-8 h-8" />
                <div>
                  <h4 class="font-semibold text-gray-900 dark:text-white">{{ platform.name }}</h4>
                  <p class="text-sm text-gray-500 dark:text-gray-400">{{ platform.type }}</p>
                </div>
              </div>
              <div class="w-5 h-5 rounded border-2 flex items-center justify-center transition-colors"
                   :class="campaignData.selectedPlatforms.includes(platform.id) ? 'border-blue-500 bg-blue-500' : 'border-gray-300 dark:border-gray-600'"
              >
                <i v-if="campaignData.selectedPlatforms.includes(platform.id)" class="fas fa-check text-white text-xs"></i>
              </div>
            </div>
            
            <div class="space-y-3">
              <div class="flex justify-between text-sm">
                <span class="text-gray-600 dark:text-gray-400">Audience Size:</span>
                <span class="font-medium text-gray-900 dark:text-white">{{ platform.audienceSize }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-600 dark:text-gray-400">Avg CPC:</span>
                <span class="font-medium text-gray-900 dark:text-white">${{ platform.avgCPC }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-600 dark:text-gray-400">Best For:</span>
                <span class="font-medium text-gray-900 dark:text-white">{{ platform.bestFor }}</span>
              </div>
            </div>
            
            <!-- Platform-specific settings -->
            <div v-if="campaignData.selectedPlatforms.includes(platform.id)" class="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
              <h5 class="font-medium text-gray-900 dark:text-white mb-3">Platform Settings</h5>
              <div class="space-y-3">
                <div v-if="platform.id === 'facebook'">
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Placement
                  </label>
                  <select class="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white">
                    <option>Automatic Placements</option>
                    <option>Manual Placements</option>
                  </select>
                </div>
                <div v-if="platform.id === 'google'">
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Network
                  </label>
                  <select class="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white">
                    <option>Search Network</option>
                    <option>Display Network</option>
                    <option>Search + Display</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Step 3: Budget & Schedule -->
      <div v-if="currentStep === 3" class="step-content p-6">
        <h3 class="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Budget & Schedule
        </h3>
        
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <!-- Budget Settings -->
          <div class="space-y-6">
            <h4 class="text-lg font-medium text-gray-900 dark:text-white">Budget Settings</h4>
            
            <!-- Budget Type -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Budget Type
              </label>
              <div class="grid grid-cols-2 gap-3">
                <label class="flex items-center p-3 border border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                       :class="campaignData.budget.type === 'daily' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : ''"
                >
                  <input v-model="campaignData.budget.type" type="radio" value="daily" class="sr-only" />
                  <div class="flex items-center space-x-3">
                    <i class="fas fa-calendar-day" :class="campaignData.budget.type === 'daily' ? 'text-blue-600' : 'text-gray-400'"></i>
                    <span class="font-medium" :class="campaignData.budget.type === 'daily' ? 'text-blue-900 dark:text-blue-200' : 'text-gray-900 dark:text-white'">Daily Budget</span>
                  </div>
                </label>
                <label class="flex items-center p-3 border border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                       :class="campaignData.budget.type === 'lifetime' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : ''"
                >
                  <input v-model="campaignData.budget.type" type="radio" value="lifetime" class="sr-only" />
                  <div class="flex items-center space-x-3">
                    <i class="fas fa-calendar-alt" :class="campaignData.budget.type === 'lifetime' ? 'text-blue-600' : 'text-gray-400'"></i>
                    <span class="font-medium" :class="campaignData.budget.type === 'lifetime' ? 'text-blue-900 dark:text-blue-200' : 'text-gray-900 dark:text-white'">Lifetime Budget</span>
                  </div>
                </label>
              </div>
            </div>
            
            <!-- Budget Amount -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {{ campaignData.budget.type === 'daily' ? 'Daily' : 'Lifetime' }} Budget Amount *
              </label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                <input
                  v-model="campaignData.budget.amount"
                  type="number"
                  min="1"
                  placeholder="0.00"
                  class="w-full pl-8 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  required
                />
              </div>
            </div>
            
            <!-- Bid Strategy -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Bid Strategy
              </label>
              <select
                v-model="campaignData.budget.bidStrategy"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="lowest_cost">Lowest Cost</option>
                <option value="cost_cap">Cost Cap</option>
                <option value="bid_cap">Bid Cap</option>
                <option value="target_cost">Target Cost</option>
                <option value="value_optimization">Value Optimization</option>
              </select>
            </div>
          </div>
          
          <!-- Schedule Settings -->
          <div class="space-y-6">
            <h4 class="text-lg font-medium text-gray-900 dark:text-white">Schedule Settings</h4>
            
            <!-- Start Date -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Start Date *
              </label>
              <input
                v-model="campaignData.schedule.startDate"
                type="date"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>
            
            <!-- End Date -->
            <div>
              <label class="flex items-center mb-2">
                <input
                  v-model="campaignData.schedule.hasEndDate"
                  type="checkbox"
                  class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 rounded"
                />
                <span class="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">Set End Date</span>
              </label>
              <input
                v-if="campaignData.schedule.hasEndDate"
                v-model="campaignData.schedule.endDate"
                type="date"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            
            <!-- Timezone -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Timezone
              </label>
              <select
                v-model="campaignData.schedule.timezone"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="UTC">UTC</option>
                <option value="America/New_York">Eastern Time</option>
                <option value="America/Chicago">Central Time</option>
                <option value="America/Denver">Mountain Time</option>
                <option value="America/Los_Angeles">Pacific Time</option>
              </select>
            </div>
            
            <!-- Ad Scheduling -->
            <div>
              <label class="flex items-center mb-2">
                <input
                  v-model="campaignData.schedule.useAdScheduling"
                  type="checkbox"
                  class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 rounded"
                />
                <span class="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">Use Ad Scheduling</span>
              </label>
              
              <div v-if="campaignData.schedule.useAdScheduling" class="mt-3 p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                <p class="text-sm text-gray-600 dark:text-gray-400 mb-3">Select days and hours when your ads should run:</p>
                <div class="grid grid-cols-7 gap-2 text-center text-xs">
                  <div v-for="day in daysOfWeek" :key="day" class="font-medium text-gray-700 dark:text-gray-300">{{ day }}</div>
                </div>
                <div class="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Advanced scheduling options will be available in the next step.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Step 4: Review & Launch -->
      <div v-if="currentStep === 4" class="step-content p-6">
        <h3 class="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Review & Launch
        </h3>
        
        <div class="space-y-6">
          <!-- Campaign Summary -->
          <div class="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
            <h4 class="text-lg font-medium text-gray-900 dark:text-white mb-4">Campaign Summary</h4>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-3">
                <div class="flex justify-between">
                  <span class="text-gray-600 dark:text-gray-400">Campaign Name:</span>
                  <span class="font-medium text-gray-900 dark:text-white">{{ campaignData.name || 'Not set' }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600 dark:text-gray-400">Objective:</span>
                  <span class="font-medium text-gray-900 dark:text-white">{{ getObjectiveLabel(campaignData.objective) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600 dark:text-gray-400">Type:</span>
                  <span class="font-medium text-gray-900 dark:text-white">{{ getCampaignTypeLabel(campaignData.type) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600 dark:text-gray-400">Platforms:</span>
                  <span class="font-medium text-gray-900 dark:text-white">{{ getSelectedPlatformNames() }}</span>
                </div>
              </div>
              
              <div class="space-y-3">
                <div class="flex justify-between">
                  <span class="text-gray-600 dark:text-gray-400">Budget Type:</span>
                  <span class="font-medium text-gray-900 dark:text-white">{{ campaignData.budget.type === 'daily' ? 'Daily' : 'Lifetime' }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600 dark:text-gray-400">Budget Amount:</span>
                  <span class="font-medium text-gray-900 dark:text-white">${{ campaignData.budget.amount || '0' }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600 dark:text-gray-400">Start Date:</span>
                  <span class="font-medium text-gray-900 dark:text-white">{{ campaignData.schedule.startDate || 'Not set' }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600 dark:text-gray-400">End Date:</span>
                  <span class="font-medium text-gray-900 dark:text-white">{{ campaignData.schedule.hasEndDate ? campaignData.schedule.endDate : 'No end date' }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Estimated Performance -->
          <div class="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6">
            <h4 class="text-lg font-medium text-gray-900 dark:text-white mb-4">Estimated Performance</h4>
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div class="text-center">
                <div class="text-2xl font-bold text-blue-600 dark:text-blue-400">{{ estimatedReach }}</div>
                <div class="text-sm text-gray-600 dark:text-gray-400">Estimated Reach</div>
              </div>
              <div class="text-center">
                <div class="text-2xl font-bold text-green-600 dark:text-green-400">{{ estimatedClicks }}</div>
                <div class="text-sm text-gray-600 dark:text-gray-400">Estimated Clicks</div>
              </div>
              <div class="text-center">
                <div class="text-2xl font-bold text-purple-600 dark:text-purple-400">${{ estimatedCPC }}</div>
                <div class="text-sm text-gray-600 dark:text-gray-400">Estimated CPC</div>
              </div>
            </div>
          </div>
          
          <!-- Launch Options -->
          <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
            <h4 class="text-lg font-medium text-gray-900 dark:text-white mb-4">Launch Options</h4>
            
            <div class="space-y-4">
              <label class="flex items-center">
                <input
                  v-model="launchOptions.publishImmediately"
                  type="radio"
                  :value="true"
                  name="launchOption"
                  class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600"
                />
                <span class="ml-2 text-sm text-gray-700 dark:text-gray-300">Publish campaign immediately</span>
              </label>
              
              <label class="flex items-center">
                <input
                  v-model="launchOptions.publishImmediately"
                  type="radio"
                  :value="false"
                  name="launchOption"
                  class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600"
                />
                <span class="ml-2 text-sm text-gray-700 dark:text-gray-300">Save as draft for review</span>
              </label>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Navigation Buttons -->
      <div class="navigation-buttons p-6 border-t border-gray-200 dark:border-gray-700">
        <div class="flex items-center justify-between">
          <button
            v-if="currentStep > 1"
            @click="previousStep"
            class="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <i class="fas fa-arrow-left mr-2"></i>
            Previous
          </button>
          <div v-else></div>
          
          <div class="flex items-center space-x-4">
            <button
              v-if="currentStep < totalSteps"
              @click="nextStep"
              :disabled="!canProceed"
              class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
              <i class="fas fa-arrow-right ml-2"></i>
            </button>
            
            <button
              v-if="currentStep === totalSteps"
              @click="launchCampaign"
              :disabled="!canLaunch"
              class="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <i class="fas fa-rocket mr-2"></i>
              {{ launchOptions.publishImmediately ? 'Launch Campaign' : 'Save Draft' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

// Reactive data
const currentStep = ref(1)
const totalSteps = ref(4)
const newTag = ref('')

// Steps configuration
const steps = ref([
  { id: 1, title: 'Campaign Basics' },
  { id: 2, title: 'Platform Selection' },
  { id: 3, title: 'Budget & Schedule' },
  { id: 4, title: 'Review & Launch' }
])

// Campaign data
const campaignData = ref({
  name: '',
  objective: '',
  type: 'standard',
  description: '',
  specialCategories: [],
  tags: [],
  selectedPlatforms: [],
  budget: {
    type: 'daily',
    amount: '',
    bidStrategy: 'lowest_cost'
  },
  schedule: {
    startDate: '',
    hasEndDate: false,
    endDate: '',
    timezone: 'UTC',
    useAdScheduling: false
  }
})

// Launch options
const launchOptions = ref({
  publishImmediately: true
})

// Static data
const campaignTypes = ref([
  {
    value: 'standard',
    label: 'Standard',
    description: 'Regular campaign',
    icon: 'fas fa-bullhorn'
  },
  {
    value: 'ab_test',
    label: 'A/B Test',
    description: 'Split test campaign',
    icon: 'fas fa-flask'
  },
  {
    value: 'retargeting',
    label: 'Retargeting',
    description: 'Target previous visitors',
    icon: 'fas fa-redo'
  },
  {
    value: 'lookalike',
    label: 'Lookalike',
    description: 'Similar audience targeting',
    icon: 'fas fa-users'
  }
])

const specialCategories = ref([
  { value: 'credit', label: 'Credit' },
  { value: 'employment', label: 'Employment' },
  { value: 'housing', label: 'Housing' },
  { value: 'social_issues', label: 'Social Issues' }
])

const platforms = ref([
  {
    id: 'facebook',
    name: 'Facebook',
    type: 'Social Media',
    icon: '/icons/facebook.svg',
    audienceSize: '2.9B',
    avgCPC: '1.72',
    bestFor: 'Brand Awareness'
  },
  {
    id: 'instagram',
    name: 'Instagram',
    type: 'Social Media',
    icon: '/icons/instagram.svg',
    audienceSize: '2.0B',
    avgCPC: '3.56',
    bestFor: 'Visual Content'
  },
  {
    id: 'google',
    name: 'Google Ads',
    type: 'Search Engine',
    icon: '/icons/google.svg',
    audienceSize: '8.5B',
    avgCPC: '2.69',
    bestFor: 'Intent-based'
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    type: 'Professional',
    icon: '/icons/linkedin.svg',
    audienceSize: '900M',
    avgCPC: '5.26',
    bestFor: 'B2B Marketing'
  },
  {
    id: 'twitter',
    name: 'Twitter',
    type: 'Social Media',
    icon: '/icons/twitter.svg',
    audienceSize: '450M',
    avgCPC: '1.35',
    bestFor: 'Real-time Engagement'
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    type: 'Social Media',
    icon: '/icons/tiktok.svg',
    audienceSize: '1.0B',
    avgCPC: '1.00',
    bestFor: 'Gen Z Audience'
  }
])

const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

// Computed properties
const canProceed = computed(() => {
  switch (currentStep.value) {
    case 1:
      return campaignData.value.name && campaignData.value.objective
    case 2:
      return campaignData.value.selectedPlatforms.length > 0
    case 3:
      return campaignData.value.budget.amount && campaignData.value.schedule.startDate
    case 4:
      return true
    default:
      return false
  }
})

const canLaunch = computed(() => {
  return campaignData.value.name && 
         campaignData.value.objective && 
         campaignData.value.selectedPlatforms.length > 0 && 
         campaignData.value.budget.amount && 
         campaignData.value.schedule.startDate
})

const estimatedReach = computed(() => {
  const baseReach = campaignData.value.selectedPlatforms.length * 100000
  return (baseReach + Math.floor(Math.random() * 50000)).toLocaleString()
})

const estimatedClicks = computed(() => {
  const budget = parseFloat(campaignData.value.budget.amount) || 0
  const avgCPC = 1.5
  return Math.floor(budget / avgCPC).toLocaleString()
})

const estimatedCPC = computed(() => {
  return (1.2 + Math.random() * 0.8).toFixed(2)
})

// Methods
const getStepClass = (step: number) => {
  if (step < currentStep.value) {
    return 'bg-blue-500 text-white'
  } else if (step === currentStep.value) {
    return 'bg-blue-100 text-blue-600 border-2 border-blue-500'
  } else {
    return 'bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
  }
}

const addTag = () => {
  if (newTag.value.trim() && !campaignData.value.tags.includes(newTag.value.trim())) {
    campaignData.value.tags.push(newTag.value.trim())
    newTag.value = ''
  }
}

const removeTag = (tag: string) => {
  const index = campaignData.value.tags.indexOf(tag)
  if (index > -1) {
    campaignData.value.tags.splice(index, 1)
  }
}

const togglePlatform = (platformId: string) => {
  const index = campaignData.value.selectedPlatforms.indexOf(platformId)
  if (index > -1) {
    campaignData.value.selectedPlatforms.splice(index, 1)
  } else {
    campaignData.value.selectedPlatforms.push(platformId)
  }
}

const nextStep = () => {
  if (currentStep.value < totalSteps.value && canProceed.value) {
    currentStep.value++
  }
}

const previousStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
  }
}

const getObjectiveLabel = (objective: string) => {
  const objectives = {
    'awareness': 'Brand Awareness',
    'reach': 'Reach',
    'traffic': 'Traffic',
    'engagement': 'Engagement',
    'app_installs': 'App Installs',
    'video_views': 'Video Views',
    'lead_generation': 'Lead Generation',
    'messages': 'Messages',
    'conversions': 'Conversions',
    'catalog_sales': 'Catalog Sales',
    'store_traffic': 'Store Traffic'
  }
  return objectives[objective as keyof typeof objectives] || objective
}

const getCampaignTypeLabel = (type: string) => {
  const typeObj = campaignTypes.value.find(t => t.value === type)
  return typeObj ? typeObj.label : type
}

const getSelectedPlatformNames = () => {
  return campaignData.value.selectedPlatforms
    .map(id => platforms.value.find(p => p.id === id)?.name)
    .filter(Boolean)
    .join(', ') || 'None selected'
}

const saveDraft = () => {
  console.log('Saving draft:', campaignData.value)
  // Implement save draft logic
}

const launchCampaign = () => {
  console.log('Launching campaign:', campaignData.value)
  console.log('Launch options:', launchOptions.value)
  // Implement campaign launch logic
}

const goBack = () => {
  // Navigate back to campaign overview
  console.log('Going back to overview')
}

// Lifecycle
onMounted(() => {
  // Set default start date to today
  const today = new Date().toISOString().split('T')[0]
  campaignData.value.schedule.startDate = today
})
</script>

<style scoped>
.campaign-creation {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.platform-card {
  transition: all 0.2s ease;
}

.platform-card:hover {
  transform: translateY(-2px);
}

.step-content {
  min-height: 500px;
}

@media (max-width: 768px) {
  .campaign-creation {
    padding: 1rem;
  }
}
</style>


