<template>
  <div class="audience-insights-panel bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
    <!-- Header -->
    <div class="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
        <i class="fas fa-users text-blue-500 mr-2"></i>
        Audience Insights
      </h3>
      <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
        Understand your audience demographics and behaviors
      </p>
    </div>

    <!-- Main Content -->
    <div class="p-4">
      <!-- Filter Controls -->
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div class="flex flex-wrap items-center gap-3">
          <!-- Campaign Selector -->
          <select
            v-model="selectedCampaign"
            class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
          >
            <option value="all">All Campaigns</option>
            <option v-for="campaign in campaigns" :key="campaign.id" :value="campaign.id">{{ campaign.name }}</option>
          </select>
          
          <!-- Platform Filter -->
          <select
            v-model="selectedPlatform"
            class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
          >
            <option value="all">All Platforms</option>
            <option v-for="platform in platforms" :key="platform.id" :value="platform.id">{{ platform.name }}</option>
          </select>
          
          <!-- Date Range Selector -->
          <div class="relative">
            <button 
              @click="toggleDatePicker"
              class="flex items-center text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
            >
              <i class="fas fa-calendar-alt mr-2"></i>
              {{ formatDateRange(dateRange.start, dateRange.end) }}
              <i class="fas fa-chevron-down ml-2"></i>
            </button>
            <!-- Date Picker Dropdown -->
            <div v-if="showDatePicker" class="absolute z-10 mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-lg p-3 w-64">
              <div class="grid grid-cols-2 gap-2 mb-3">
                <div>
                  <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Start Date</label>
                  <input 
                    type="date" 
                    v-model="dateRange.start" 
                    class="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                  >
                </div>
                <div>
                  <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">End Date</label>
                  <input 
                    type="date" 
                    v-model="dateRange.end" 
                    class="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                  >
                </div>
              </div>
              <div class="flex justify-between">
                <div class="flex space-x-2">
                  <button 
                    @click="setDateRange('last7')"
                    class="text-xs px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                  >Last 7 days</button>
                  <button 
                    @click="setDateRange('last30')"
                    class="text-xs px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                  >Last 30 days</button>
                </div>
                <button 
                  @click="toggleDatePicker"
                  class="text-xs px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded hover:bg-blue-200 dark:hover:bg-blue-800"
                >Apply</button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- View Selector -->
        <div class="flex space-x-2">
          <button 
            v-for="view in viewOptions" 
            :key="view.value"
            @click="currentView = view.value"
            :class="[
              'text-xs px-3 py-1.5 rounded-md',
              currentView === view.value
                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            ]"
          >
            <i :class="[view.icon, 'mr-1']"></i>
            {{ view.label }}
          </button>
        </div>
      </div>

      <!-- Demographics View -->
      <div v-if="currentView === 'demographics'" class="space-y-6">
        <!-- Age & Gender Distribution -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-4">Age & Gender Distribution</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Age Distribution Chart -->
            <div>
              <h5 class="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Age Distribution</h5>
              <div class="h-64 w-full">
                <!-- Chart Placeholder - In a real app, this would be a chart component -->
                <div class="w-full h-full bg-gray-50 dark:bg-gray-900 rounded-lg flex items-center justify-center">
                  <p class="text-gray-500 dark:text-gray-400 text-sm">[Age Distribution Chart]</p>
                </div>
              </div>
              <div class="mt-3 grid grid-cols-6 gap-1 text-xs text-center">
                <div v-for="(age, index) in ageGroups" :key="index" class="text-gray-600 dark:text-gray-400">
                  {{ age }}
                </div>
              </div>
            </div>
            
            <!-- Gender Distribution Chart -->
            <div>
              <h5 class="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Gender Distribution</h5>
              <div class="h-64 w-full">
                <!-- Chart Placeholder - In a real app, this would be a chart component -->
                <div class="w-full h-full bg-gray-50 dark:bg-gray-900 rounded-lg flex items-center justify-center">
                  <p class="text-gray-500 dark:text-gray-400 text-sm">[Gender Distribution Chart]</p>
                </div>
              </div>
              <div class="mt-3 grid grid-cols-3 gap-2 text-xs">
                <div class="flex items-center justify-center">
                  <span class="w-3 h-3 rounded-full bg-blue-500 mr-1"></span>
                  <span class="text-gray-600 dark:text-gray-400">Male (48%)</span>
                </div>
                <div class="flex items-center justify-center">
                  <span class="w-3 h-3 rounded-full bg-pink-500 mr-1"></span>
                  <span class="text-gray-600 dark:text-gray-400">Female (51%)</span>
                </div>
                <div class="flex items-center justify-center">
                  <span class="w-3 h-3 rounded-full bg-purple-500 mr-1"></span>
                  <span class="text-gray-600 dark:text-gray-400">Other (1%)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Location Distribution -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-4">Location Distribution</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Map Visualization -->
            <div>
              <h5 class="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Geographic Distribution</h5>
              <div class="h-64 w-full">
                <!-- Map Placeholder - In a real app, this would be a map component -->
                <div class="w-full h-full bg-gray-50 dark:bg-gray-900 rounded-lg flex items-center justify-center">
                  <p class="text-gray-500 dark:text-gray-400 text-sm">[Geographic Map]</p>
                </div>
              </div>
            </div>
            
            <!-- Top Locations Table -->
            <div>
              <h5 class="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Top Locations</h5>
              <div class="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead class="bg-gray-50 dark:bg-gray-900">
                    <tr>
                      <th scope="col" class="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Location</th>
                      <th scope="col" class="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Users</th>
                      <th scope="col" class="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Conversion Rate</th>
                    </tr>
                  </thead>
                  <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    <tr v-for="(location, index) in topLocations" :key="index">
                      <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ location.name }}</td>
                      <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ formatNumber(location.users) }}</td>
                      <td class="px-4 py-2 whitespace-nowrap">
                        <div class="flex items-center">
                          <span class="text-sm text-gray-900 dark:text-white mr-2">{{ location.conversionRate }}%</span>
                          <div class="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                            <div class="bg-blue-600 h-1.5 rounded-full" :style="{ width: `${location.conversionRate}%` }"></div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Devices & Platforms -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-4">Devices & Platforms</h4>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <!-- Device Type -->
            <div>
              <h5 class="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Device Type</h5>
              <div class="h-48 w-full">
                <!-- Chart Placeholder - In a real app, this would be a chart component -->
                <div class="w-full h-full bg-gray-50 dark:bg-gray-900 rounded-lg flex items-center justify-center">
                  <p class="text-gray-500 dark:text-gray-400 text-sm">[Device Type Chart]</p>
                </div>
              </div>
              <div class="mt-2 grid grid-cols-3 gap-1 text-xs text-center">
                <div class="flex flex-col items-center">
                  <span class="w-3 h-3 rounded-full bg-blue-500 mb-1"></span>
                  <span class="text-gray-600 dark:text-gray-400">Mobile (68%)</span>
                </div>
                <div class="flex flex-col items-center">
                  <span class="w-3 h-3 rounded-full bg-green-500 mb-1"></span>
                  <span class="text-gray-600 dark:text-gray-400">Desktop (24%)</span>
                </div>
                <div class="flex flex-col items-center">
                  <span class="w-3 h-3 rounded-full bg-yellow-500 mb-1"></span>
                  <span class="text-gray-600 dark:text-gray-400">Tablet (8%)</span>
                </div>
              </div>
            </div>
            
            <!-- Operating System -->
            <div>
              <h5 class="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Operating System</h5>
              <div class="h-48 w-full">
                <!-- Chart Placeholder - In a real app, this would be a chart component -->
                <div class="w-full h-full bg-gray-50 dark:bg-gray-900 rounded-lg flex items-center justify-center">
                  <p class="text-gray-500 dark:text-gray-400 text-sm">[OS Distribution Chart]</p>
                </div>
              </div>
              <div class="mt-2 grid grid-cols-4 gap-1 text-xs text-center">
                <div class="flex flex-col items-center">
                  <span class="w-3 h-3 rounded-full bg-blue-500 mb-1"></span>
                  <span class="text-gray-600 dark:text-gray-400">iOS (42%)</span>
                </div>
                <div class="flex flex-col items-center">
                  <span class="w-3 h-3 rounded-full bg-green-500 mb-1"></span>
                  <span class="text-gray-600 dark:text-gray-400">Android (38%)</span>
                </div>
                <div class="flex flex-col items-center">
                  <span class="w-3 h-3 rounded-full bg-purple-500 mb-1"></span>
                  <span class="text-gray-600 dark:text-gray-400">Windows (15%)</span>
                </div>
                <div class="flex flex-col items-center">
                  <span class="w-3 h-3 rounded-full bg-yellow-500 mb-1"></span>
                  <span class="text-gray-600 dark:text-gray-400">Mac (5%)</span>
                </div>
              </div>
            </div>
            
            <!-- Browser -->
            <div>
              <h5 class="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Browser</h5>
              <div class="h-48 w-full">
                <!-- Chart Placeholder - In a real app, this would be a chart component -->
                <div class="w-full h-full bg-gray-50 dark:bg-gray-900 rounded-lg flex items-center justify-center">
                  <p class="text-gray-500 dark:text-gray-400 text-sm">[Browser Distribution Chart]</p>
                </div>
              </div>
              <div class="mt-2 grid grid-cols-5 gap-1 text-xs text-center">
                <div class="flex flex-col items-center">
                  <span class="w-3 h-3 rounded-full bg-blue-500 mb-1"></span>
                  <span class="text-gray-600 dark:text-gray-400">Chrome (45%)</span>
                </div>
                <div class="flex flex-col items-center">
                  <span class="w-3 h-3 rounded-full bg-purple-500 mb-1"></span>
                  <span class="text-gray-600 dark:text-gray-400">Safari (30%)</span>
                </div>
                <div class="flex flex-col items-center">
                  <span class="w-3 h-3 rounded-full bg-green-500 mb-1"></span>
                  <span class="text-gray-600 dark:text-gray-400">Firefox (12%)</span>
                </div>
                <div class="flex flex-col items-center">
                  <span class="w-3 h-3 rounded-full bg-red-500 mb-1"></span>
                  <span class="text-gray-600 dark:text-gray-400">Edge (8%)</span>
                </div>
                <div class="flex flex-col items-center">
                  <span class="w-3 h-3 rounded-full bg-gray-500 mb-1"></span>
                  <span class="text-gray-600 dark:text-gray-400">Other (5%)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Interests View -->
      <div v-if="currentView === 'interests'" class="space-y-6">
        <!-- Interest Categories -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-4">Top Interest Categories</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Interest Categories Chart -->
            <div>
              <div class="h-64 w-full">
                <!-- Chart Placeholder - In a real app, this would be a chart component -->
                <div class="w-full h-full bg-gray-50 dark:bg-gray-900 rounded-lg flex items-center justify-center">
                  <p class="text-gray-500 dark:text-gray-400 text-sm">[Interest Categories Chart]</p>
                </div>
              </div>
            </div>
            
            <!-- Top Interest Categories -->
            <div>
              <div class="space-y-3">
                <div v-for="(category, index) in interestCategories" :key="index" class="flex items-center">
                  <div class="w-8 text-sm font-medium text-gray-700 dark:text-gray-300">{{ index + 1 }}.</div>
                  <div class="flex-grow">
                    <div class="text-sm font-medium text-gray-800 dark:text-white">{{ category.name }}</div>
                    <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mt-1">
                      <div 
                        class="bg-blue-600 h-1.5 rounded-full" 
                        :style="{ width: `${category.percentage}%` }"
                      ></div>
                    </div>
                  </div>
                  <div class="w-12 text-right text-sm font-medium text-gray-700 dark:text-gray-300">{{ category.percentage }}%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Specific Interests -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div class="flex items-center justify-between mb-4">
            <h4 class="text-md font-medium text-gray-700 dark:text-gray-300">Specific Interests</h4>
            <div class="relative">
              <input 
                type="text" 
                v-model="interestSearch" 
                placeholder="Search interests"
                class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white px-3 py-1.5 pr-8"
              >
              <i class="fas fa-search absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            </div>
          </div>
          
          <!-- Interest Tags Cloud -->
          <div class="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
            <div class="flex flex-wrap gap-2">
              <div 
                v-for="(interest, index) in filteredInterests" 
                :key="index"
                :class="[
                  'px-3 py-1 rounded-full text-sm font-medium',
                  interestClasses[interest.affinity]
                ]"
              >
                {{ interest.name }}
                <span class="ml-1 opacity-70">({{ interest.percentage }}%)</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Affinity Audiences -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-4">Affinity Audiences</h4>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div 
              v-for="(audience, index) in affinityAudiences" 
              :key="index"
              class="border border-gray-200 dark:border-gray-700 rounded-lg p-3"
            >
              <div class="flex items-center justify-between mb-2">
                <h5 class="text-sm font-medium text-gray-800 dark:text-white">{{ audience.name }}</h5>
                <span 
                  :class="[
                    'text-xs px-2 py-0.5 rounded-full',
                    affinityClasses[audience.affinity]
                  ]"
                >
                  {{ audience.affinity }}
                </span>
              </div>
              <p class="text-xs text-gray-600 dark:text-gray-400 mb-2">{{ audience.description }}</p>
              <div class="flex items-center justify-between text-xs">
                <span class="text-gray-500 dark:text-gray-400">Reach: {{ formatNumber(audience.reach) }}</span>
                <span class="text-gray-500 dark:text-gray-400">Engagement: {{ audience.engagement }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Behavior View -->
      <div v-if="currentView === 'behavior'" class="space-y-6">
        <!-- User Journey -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-4">User Journey</h4>
          <div class="h-64 w-full">
            <!-- Chart Placeholder - In a real app, this would be a chart component -->
            <div class="w-full h-full bg-gray-50 dark:bg-gray-900 rounded-lg flex items-center justify-center">
              <p class="text-gray-500 dark:text-gray-400 text-sm">[User Journey Funnel]</p>
            </div>
          </div>
          <div class="mt-4 grid grid-cols-1 md:grid-cols-5 gap-4">
            <div v-for="(stage, index) in userJourneyStages" :key="index" class="text-center">
              <div class="text-sm font-medium text-gray-800 dark:text-white mb-1">{{ stage.name }}</div>
              <div class="text-lg font-semibold text-gray-900 dark:text-white">{{ formatNumber(stage.users) }}</div>
              <div class="text-xs text-gray-500 dark:text-gray-400">{{ stage.percentage }}% of total</div>
              <div v-if="index < userJourneyStages.length - 1" class="text-xs text-gray-500 dark:text-gray-400">
                <i class="fas fa-arrow-right"></i> {{ stage.dropoff }}% drop-off
              </div>
            </div>
          </div>
        </div>
        
        <!-- Engagement Metrics -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-4">Engagement Metrics</h4>
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div 
              v-for="(metric, index) in engagementMetrics" 
              :key="index"
              class="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg"
            >
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ metric.name }}</span>
                <i :class="[metric.icon, metric.iconColor]"></i>
              </div>
              <div class="mt-2">
                <span class="text-2xl font-semibold text-gray-800 dark:text-white">{{ metric.value }}</span>
              </div>
              <div class="mt-1 text-xs text-gray-500 dark:text-gray-400">{{ metric.description }}</div>
            </div>
          </div>
        </div>
        
        <!-- Time & Frequency -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-4">Time & Frequency</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Active Hours -->
            <div>
              <h5 class="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Active Hours</h5>
              <div class="h-64 w-full">
                <!-- Chart Placeholder - In a real app, this would be a chart component -->
                <div class="w-full h-full bg-gray-50 dark:bg-gray-900 rounded-lg flex items-center justify-center">
                  <p class="text-gray-500 dark:text-gray-400 text-sm">[Active Hours Chart]</p>
                </div>
              </div>
              <div class="mt-2 text-xs text-gray-600 dark:text-gray-400 text-center">
                Peak activity: 8:00 PM - 10:00 PM
              </div>
            </div>
            
            <!-- Active Days -->
            <div>
              <h5 class="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Active Days</h5>
              <div class="h-64 w-full">
                <!-- Chart Placeholder - In a real app, this would be a chart component -->
                <div class="w-full h-full bg-gray-50 dark:bg-gray-900 rounded-lg flex items-center justify-center">
                  <p class="text-gray-500 dark:text-gray-400 text-sm">[Active Days Chart]</p>
                </div>
              </div>
              <div class="mt-2 text-xs text-gray-600 dark:text-gray-400 text-center">
                Most active days: Thursday, Friday, Saturday
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Conversion View -->
      <div v-if="currentView === 'conversion'" class="space-y-6">
        <!-- Conversion Overview -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-4">Conversion Overview</h4>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div 
              v-for="(metric, index) in conversionMetrics" 
              :key="index"
              class="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg"
            >
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ metric.name }}</span>
                <i :class="[metric.icon, metric.iconColor]"></i>
              </div>
              <div class="mt-2 flex items-baseline">
                <span class="text-2xl font-semibold text-gray-800 dark:text-white">{{ metric.value }}</span>
                <span 
                  :class="[
                    'ml-2 text-xs font-medium',
                    metric.change >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                  ]"
                >
                  <i :class="metric.change >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                  {{ Math.abs(metric.change) }}%
                </span>
              </div>
              <div class="mt-1 text-xs text-gray-500 dark:text-gray-400">vs. previous period</div>
            </div>
          </div>
        </div>
        
        <!-- Conversion by Audience Segment -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-4">Conversion by Audience Segment</h4>
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Segment</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Users</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Conversion Rate</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Avg. Order Value</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Revenue</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">ROAS</th>
                </tr>
              </thead>
              <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                <tr v-for="(segment, index) in audienceSegments" :key="index">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900 dark:text-white">{{ segment.name }}</div>
                    <div class="text-xs text-gray-500 dark:text-gray-400">{{ segment.description }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ formatNumber(segment.users) }}</td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                      <span class="text-sm text-gray-900 dark:text-white mr-2">{{ segment.conversionRate }}%</span>
                      <div class="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                        <div 
                          :class="[
                            'h-1.5 rounded-full',
                            segment.conversionRate > 5 ? 'bg-green-600' : 
                            segment.conversionRate > 2 ? 'bg-yellow-600' : 'bg-red-600'
                          ]"
                          :style="{ width: `${segment.conversionRate * 5}%` }"
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ formatCurrency(segment.aov) }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ formatCurrency(segment.revenue) }}</td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span
                      :class="[
                        'px-2 inline-flex text-xs leading-5 font-semibold rounded-full',
                        segment.roas >= 3 ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 
                        segment.roas >= 1 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' : 
                        'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                      ]"
                    >
                      {{ segment.roas.toFixed(1) }}x
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        <!-- Conversion Path Analysis -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-4">Conversion Path Analysis</h4>
          <div class="h-64 w-full mb-4">
            <!-- Chart Placeholder - In a real app, this would be a chart component -->
            <div class="w-full h-full bg-gray-50 dark:bg-gray-900 rounded-lg flex items-center justify-center">
              <p class="text-gray-500 dark:text-gray-400 text-sm">[Conversion Path Visualization]</p>
            </div>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div 
              v-for="(path, index) in conversionPaths" 
              :key="index"
              class="border border-gray-200 dark:border-gray-700 rounded-lg p-3"
            >
              <div class="text-sm font-medium text-gray-800 dark:text-white mb-2">{{ path.name }}</div>
              <div class="flex items-center mb-2">
                <div v-for="(step, stepIndex) in path.steps" :key="stepIndex" class="flex items-center">
                  <div 
                    class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium text-white"
                    :class="stepColors[stepIndex % stepColors.length]"
                  >
                    {{ stepIndex + 1 }}
                  </div>
                  <div v-if="stepIndex < path.steps.length - 1" class="h-px w-8 bg-gray-300 dark:bg-gray-600"></div>
                </div>
              </div>
              <div class="text-xs text-gray-600 dark:text-gray-400 mb-1">{{ path.steps.join(' → ') }}</div>
              <div class="flex justify-between text-xs">
                <span class="text-gray-500 dark:text-gray-400">Frequency: {{ path.frequency }}%</span>
                <span class="text-gray-500 dark:text-gray-400">Conv. Rate: {{ path.conversionRate }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

// Campaigns
const campaigns = [
  { id: 1, name: 'Summer Sale Promotion' },
  { id: 2, name: 'Brand Awareness Campaign' },
  { id: 3, name: 'Product Launch' },
  { id: 4, name: 'Holiday Special' },
  { id: 5, name: 'Retargeting Campaign' }
]

// Platforms
const platforms = [
  { id: 'facebook', name: 'Facebook' },
  { id: 'instagram', name: 'Instagram' },
  { id: 'google', name: 'Google' },
  { id: 'tiktok', name: 'TikTok' },
  { id: 'twitter', name: 'Twitter' }
]

// Filters
const selectedCampaign = ref('all')
const selectedPlatform = ref('all')
const dateRange = ref({
  start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days ago
  end: new Date().toISOString().split('T')[0] // today
})
const showDatePicker = ref(false)

const toggleDatePicker = () => {
  showDatePicker.value = !showDatePicker.value
}

const setDateRange = (range) => {
  const today = new Date()
  const end = today.toISOString().split('T')[0]
  
  let start
  if (range === 'last7') {
    start = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  } else if (range === 'last30') {
    start = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  }
  
  dateRange.value = { start, end }
}

// View Options
const currentView = ref('demographics')
const viewOptions = [
  { value: 'demographics', label: 'Demographics', icon: 'fas fa-users' },
  { value: 'interests', label: 'Interests', icon: 'fas fa-heart' },
  { value: 'behavior', label: 'Behavior', icon: 'fas fa-chart-line' },
  { value: 'conversion', label: 'Conversion', icon: 'fas fa-shopping-cart' }
]

// Demographics Data
const ageGroups = ['18-24', '25-34', '35-44', '45-54', '55-64', '65+'];

const topLocations = [
  { name: 'New York, USA', users: 45678, conversionRate: 4.2 },
  { name: 'Los Angeles, USA', users: 34567, conversionRate: 3.8 },
  { name: 'London, UK', users: 23456, conversionRate: 3.5 },
  { name: 'Toronto, Canada', users: 12345, conversionRate: 3.2 },
  { name: 'Sydney, Australia', users: 9876, conversionRate: 2.9 },
  { name: 'Chicago, USA', users: 8765, conversionRate: 3.1 },
  { name: 'Paris, France', users: 7654, conversionRate: 2.7 },
  { name: 'Berlin, Germany', users: 6543, conversionRate: 2.5 }
]

// Interests Data
const interestSearch = ref('')

const interestCategories = [
  { name: 'Technology & Computing', percentage: 68 },
  { name: 'Travel', percentage: 54 },
  { name: 'Food & Dining', percentage: 47 },
  { name: 'Shopping', percentage: 45 },
  { name: 'Sports', percentage: 42 },
  { name: 'Entertainment', percentage: 38 },
  { name: 'Health & Fitness', percentage: 36 },
  { name: 'Home & Garden', percentage: 29 }
]

const interests = [
  { name: 'Smartphones', percentage: 45, affinity: 'high' },
  { name: 'International Travel', percentage: 38, affinity: 'high' },
  { name: 'Fine Dining', percentage: 32, affinity: 'medium' },
  { name: 'Online Shopping', percentage: 56, affinity: 'high' },
  { name: 'Football', percentage: 28, affinity: 'medium' },
  { name: 'Movies', percentage: 42, affinity: 'high' },
  { name: 'Fitness', percentage: 35, affinity: 'medium' },
  { name: 'Home Decor', percentage: 24, affinity: 'low' },
  { name: 'Laptops', percentage: 37, affinity: 'medium' },
  { name: 'Beach Vacations', percentage: 31, affinity: 'medium' },
  { name: 'Cooking', percentage: 29, affinity: 'medium' },
  { name: 'Fashion', percentage: 44, affinity: 'high' },
  { name: 'Basketball', percentage: 22, affinity: 'low' },
  { name: 'TV Shows', percentage: 39, affinity: 'high' },
  { name: 'Yoga', percentage: 26, affinity: 'medium' },
  { name: 'Gardening', percentage: 18, affinity: 'low' },
  { name: 'Wearable Tech', percentage: 33, affinity: 'medium' },
  { name: 'City Breaks', percentage: 27, affinity: 'medium' },
  { name: 'Coffee', percentage: 36, affinity: 'medium' },
  { name: 'Luxury Brands', percentage: 21, affinity: 'low' }
]

const filteredInterests = computed(() => {
  if (!interestSearch.value) return interests
  
  const search = interestSearch.value.toLowerCase()
  return interests.filter(interest => 
    interest.name.toLowerCase().includes(search)
  )
})

const interestClasses = {
  high: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  medium: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  low: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
}

const affinityAudiences = [
  {
    name: 'Tech Enthusiasts',
    description: 'People interested in the latest technology products and innovations',
    affinity: 'high',
    reach: 1245678,
    engagement: 4.2
  },
  {
    name: 'Frequent Travelers',
    description: 'People who travel often for business or leisure',
    affinity: 'high',
    reach: 987654,
    engagement: 3.8
  },
  {
    name: 'Foodies',
    description: 'People passionate about food, cooking, and dining experiences',
    affinity: 'medium',
    reach: 876543,
    engagement: 3.5
  },
  {
    name: 'Fashion Shoppers',
    description: 'People who regularly shop for clothing and accessories',
    affinity: 'high',
    reach: 765432,
    engagement: 4.1
  },
  {
    name: 'Sports Fans',
    description: 'People who follow and engage with sports content',
    affinity: 'medium',
    reach: 654321,
    engagement: 3.2
  },
  {
    name: 'Movie Buffs',
    description: 'People who enjoy watching and discussing films',
    affinity: 'medium',
    reach: 543210,
    engagement: 3.0
  },
  {
    name: 'Fitness Enthusiasts',
    description: 'People interested in fitness, exercise, and healthy living',
    affinity: 'medium',
    reach: 432109,
    engagement: 3.4
  },
  {
    name: 'Home Decorators',
    description: 'People interested in home decor and interior design',
    affinity: 'low',
    reach: 321098,
    engagement: 2.7
  },
  {
    name: 'Luxury Shoppers',
    description: 'People who purchase high-end and luxury products',
    affinity: 'low',
    reach: 210987,
    engagement: 2.5
  }
]

const affinityClasses = {
  high: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  medium: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  low: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
}

// Behavior Data
const userJourneyStages = [
  { name: 'Awareness', users: 100000, percentage: 100, dropoff: 40 },
  { name: 'Consideration', users: 60000, percentage: 60, dropoff: 33 },
  { name: 'Intent', users: 40000, percentage: 40, dropoff: 25 },
  { name: 'Purchase', users: 30000, percentage: 30, dropoff: 67 },
  { name: 'Loyalty', users: 10000, percentage: 10, dropoff: 0 }
]

const engagementMetrics = [
  {
    name: 'Avg. Session Duration',
    value: '3:24',
    description: 'Average time spent per session',
    icon: 'fas fa-clock',
    iconColor: 'text-blue-500'
  },
  {
    name: 'Pages per Session',
    value: '4.2',
    description: 'Average pages viewed per session',
    icon: 'fas fa-file',
    iconColor: 'text-green-500'
  },
  {
    name: 'Bounce Rate',
    value: '32%',
    description: 'Percentage of single-page sessions',
    icon: 'fas fa-undo',
    iconColor: 'text-yellow-500'
  },
  {
    name: 'Return Visitors',
    value: '45%',
    description: 'Percentage of returning visitors',
    icon: 'fas fa-sync',
    iconColor: 'text-purple-500'
  }
]

// Conversion Data
const conversionMetrics = [
  {
    name: 'Conversion Rate',
    value: '3.2%',
    change: 0.5,
    icon: 'fas fa-exchange-alt',
    iconColor: 'text-blue-500'
  },
  {
    name: 'Avg. Order Value',
    value: '$78.45',
    change: 12.3,
    icon: 'fas fa-shopping-bag',
    iconColor: 'text-green-500'
  },
  {
    name: 'Customer Acquisition Cost',
    value: '$24.32',
    change: -8.7,
    icon: 'fas fa-user-plus',
    iconColor: 'text-purple-500'
  }
]

const audienceSegments = [
  {
    name: 'New Visitors',
    description: 'First-time visitors to the site',
    users: 65432,
    conversionRate: 2.1,
    aov: 65.78,
    revenue: 89765.43,
    roas: 1.8
  },
  {
    name: 'Returning Visitors',
    description: 'Users who have visited before',
    users: 43210,
    conversionRate: 4.5,
    aov: 82.34,
    revenue: 159876.54,
    roas: 3.2
  },
  {
    name: 'Cart Abandoners',
    description: 'Users who added items to cart but didn\'t purchase',
    users: 12345,
    conversionRate: 8.7,
    aov: 75.21,
    revenue: 80432.65,
    roas: 4.5
  },
  {
    name: 'High-Value Customers',
    description: 'Top 10% of customers by spend',
    users: 5432,
    conversionRate: 12.3,
    aov: 145.67,
    revenue: 97654.32,
    roas: 5.8
  },
  {
    name: 'Mobile Users',
    description: 'Users accessing from mobile devices',
    users: 54321,
    conversionRate: 2.8,
    aov: 68.45,
    revenue: 104567.89,
    roas: 2.1
  },
  {
    name: 'Desktop Users',
    description: 'Users accessing from desktop devices',
    users: 32109,
    conversionRate: 3.9,
    aov: 92.76,
    revenue: 116543.21,
    roas: 2.7
  },
  {
    name: 'Social Media Referrals',
    description: 'Users coming from social media platforms',
    users: 21098,
    conversionRate: 3.2,
    aov: 71.54,
    revenue: 48765.43,
    roas: 2.4
  },
  {
    name: 'Search Engine Referrals',
    description: 'Users coming from search engines',
    users: 43210,
    conversionRate: 4.1,
    aov: 84.32,
    revenue: 149876.54,
    roas: 3.5
  }
]

const conversionPaths = [
  {
    name: 'Direct Purchase Path',
    steps: ['Ad Click', 'Product Page', 'Add to Cart', 'Checkout', 'Purchase'],
    frequency: 35,
    conversionRate: 4.2
  },
  {
    name: 'Research Path',
    steps: ['Ad Click', 'Homepage', 'Category Page', 'Product Page', 'Add to Cart', 'Checkout', 'Purchase'],
    frequency: 28,
    conversionRate: 3.1
  },
  {
    name: 'Comparison Path',
    steps: ['Ad Click', 'Product Page', 'Similar Products', 'Reviews', 'Add to Cart', 'Checkout', 'Purchase'],
    frequency: 22,
    conversionRate: 2.8
  }
]

const stepColors = [
  'bg-blue-500',
  'bg-green-500',
  'bg-yellow-500',
  'bg-purple-500',
  'bg-red-500',
  'bg-indigo-500',
  'bg-pink-500'
]

// Utility Functions
const formatDateRange = (start, end) => {
  const startDate = new Date(start)
  const endDate = new Date(end)
  
  const options = { month: 'short', day: 'numeric' }
  return `${startDate.toLocaleDateString('en-US', options)} - ${endDate.toLocaleDateString('en-US', options)}`
}

const formatNumber = (value) => {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`
  } else if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`
  }
  return value.toString()
}

const formatCurrency = (value) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value)
}
</script>

<style scoped>
/* Additional custom styles can be added here */
.audience-insights-panel {
  max-width: 100%;
  overflow-x: hidden;
}
</style>


