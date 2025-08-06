<template>
  <div class="budget-optimizer bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
    <!-- Header -->
    <div class="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
        <i class="fas fa-money-bill-wave text-green-500 mr-2"></i>
        Budget Optimizer
      </h3>
      <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
        Optimize your campaign budgets for maximum ROI
      </p>
    </div>

    <!-- Main Content -->
    <div class="p-4">
      <!-- Tabs -->
      <div class="border-b border-gray-200 dark:border-gray-700">
        <nav class="-mb-px flex space-x-6" aria-label="Tabs">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="activeTab = tab.id"
            :class="[
              'py-2 px-1 text-sm font-medium border-b-2 whitespace-nowrap',
              activeTab === tab.id
                ? 'border-green-500 text-green-600 dark:text-green-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:border-gray-600'
            ]"
          >
            <i :class="[tab.icon, 'mr-1']"></i>
            {{ tab.name }}
          </button>
        </nav>
      </div>

      <!-- Budget Overview Tab -->
      <div v-if="activeTab === 'overview'" class="py-4">
        <!-- Filter Controls -->
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div class="flex flex-wrap items-center gap-3">
            <!-- Date Range Selector -->
            <select
              v-model="selectedDateRange"
              class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="custom">Custom range</option>
            </select>
            
            <!-- Platform Filter -->
            <select
              v-model="selectedPlatform"
              class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
            >
              <option value="all">All Platforms</option>
              <option v-for="platform in platforms" :key="platform.id" :value="platform.id">{{ platform.name }}</option>
            </select>
          </div>
          
          <!-- Refresh Button -->
          <button 
            class="inline-flex items-center px-3 py-1.5 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-gray-800"
          >
            <i class="fas fa-sync-alt mr-1"></i>
            Refresh Data
          </button>
        </div>

        <!-- Budget Summary Cards -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <!-- Total Budget Card -->
          <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <div class="flex items-center justify-between">
              <h4 class="text-sm font-medium text-gray-500 dark:text-gray-400">Total Budget</h4>
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                {{ selectedDateRange === 'custom' ? 'Custom' : `Last ${selectedDateRange} days` }}
              </span>
            </div>
            <div class="mt-2 flex items-baseline">
              <p class="text-2xl font-semibold text-gray-900 dark:text-white">
                ${{ formatNumber(totalBudget) }}
              </p>
              <p class="ml-2 text-sm font-medium text-gray-500 dark:text-gray-400">
                across {{ activeCampaigns.length }} campaigns
              </p>
            </div>
            <div class="mt-4">
              <div class="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                <span>Budget Utilization</span>
                <span>{{ Math.round(totalSpent / totalBudget * 100) }}%</span>
              </div>
              <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  class="bg-green-500 h-2 rounded-full" 
                  :style="{ width: `${Math.min(Math.round(totalSpent / totalBudget * 100), 100)}%` }"
                ></div>
              </div>
            </div>
          </div>
          
          <!-- Total Spent Card -->
          <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <div class="flex items-center justify-between">
              <h4 class="text-sm font-medium text-gray-500 dark:text-gray-400">Total Spent</h4>
              <span 
                :class="[
                  'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium',
                  spentVsBudgetPercentage < 80 ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                  spentVsBudgetPercentage < 100 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                  'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                ]"
              >
                {{ Math.round(spentVsBudgetPercentage) }}% of budget
              </span>
            </div>
            <div class="mt-2 flex items-baseline">
              <p class="text-2xl font-semibold text-gray-900 dark:text-white">
                ${{ formatNumber(totalSpent) }}
              </p>
              <p 
                class="ml-2 text-sm font-medium"
                :class="totalSpentChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
              >
                <i :class="totalSpentChange >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                {{ Math.abs(totalSpentChange) }}%
              </p>
            </div>
            <div class="mt-4">
              <div class="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                <span>Daily Spend Rate</span>
                <span>${{ formatNumber(dailySpendRate) }}/day</span>
              </div>
              <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  :class="[
                    'h-2 rounded-full',
                    dailySpendRate < dailyBudgetTarget * 0.8 ? 'bg-yellow-500' :
                    dailySpendRate > dailyBudgetTarget * 1.1 ? 'bg-red-500' :
                    'bg-green-500'
                  ]"
                  :style="{ width: `${Math.min(Math.round(dailySpendRate / dailyBudgetTarget * 100), 100)}%` }"
                ></div>
              </div>
            </div>
          </div>
          
          <!-- Performance Card -->
          <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <div class="flex items-center justify-between">
              <h4 class="text-sm font-medium text-gray-500 dark:text-gray-400">Performance</h4>
              <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                ROAS: {{ overallROAS.toFixed(2) }}x
              </span>
            </div>
            <div class="mt-2 flex items-baseline">
              <p class="text-2xl font-semibold text-gray-900 dark:text-white">
                ${{ formatNumber(totalRevenue) }}
              </p>
              <p class="ml-2 text-sm font-medium text-gray-500 dark:text-gray-400">
                revenue generated
              </p>
            </div>
            <div class="mt-4 grid grid-cols-2 gap-2">
              <div>
                <p class="text-xs text-gray-500 dark:text-gray-400">Conversions</p>
                <p class="text-sm font-medium text-gray-900 dark:text-white">
                  {{ formatNumber(totalConversions) }}
                  <span 
                    class="text-xs"
                    :class="conversionRateChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
                  >
                    <i :class="conversionRateChange >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                    {{ Math.abs(conversionRateChange) }}%
                  </span>
                </p>
              </div>
              <div>
                <p class="text-xs text-gray-500 dark:text-gray-400">Cost per Conv.</p>
                <p class="text-sm font-medium text-gray-900 dark:text-white">
                  ${{ (totalSpent / totalConversions).toFixed(2) }}
                  <span 
                    class="text-xs"
                    :class="cpaChange <= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
                  >
                    <i :class="cpaChange <= 0 ? 'fas fa-arrow-down' : 'fas fa-arrow-up'"></i>
                    {{ Math.abs(cpaChange) }}%
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Budget Allocation Chart -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-6">
          <h4 class="text-sm font-medium text-gray-900 dark:text-white mb-4">Budget Allocation by Platform</h4>
          <div class="h-64 flex items-center justify-center">
            <!-- Placeholder for chart - in a real app, use a chart library like Chart.js -->
            <div class="w-full h-full flex">
              <div v-for="(platform, index) in platformSpendData" :key="platform.id" class="h-full relative" :style="{ width: `${platform.percentage}%` }">
                <div 
                  class="absolute inset-x-0 bottom-0 rounded-t-sm" 
                  :class="getPlatformColorClass(index)"
                  :style="{ height: `${platform.percentage}%` }"
                ></div>
                <div class="absolute inset-x-0 bottom-0 flex flex-col items-center justify-end pb-2" :style="{ height: `${platform.percentage}%` }">
                  <span class="text-xs font-medium text-white">{{ platform.percentage }}%</span>
                </div>
              </div>
            </div>
          </div>
          <div class="mt-4 flex flex-wrap justify-center gap-4">
            <div v-for="(platform, index) in platformSpendData" :key="platform.id" class="flex items-center">
              <span :class="[getPlatformColorClass(index), 'w-3 h-3 rounded-full mr-1']"></span>
              <span class="text-xs text-gray-700 dark:text-gray-300">{{ platform.name }}: ${{ formatNumber(platform.spent) }}</span>
            </div>
          </div>
        </div>

        <!-- Campaign Budget Table -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          <div class="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
            <h4 class="text-sm font-medium text-gray-900 dark:text-white">Campaign Budgets</h4>
          </div>
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Campaign</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Platform</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Budget</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Spent</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Utilization</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">ROAS</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                <tr v-for="campaign in filteredCampaigns" :key="campaign.id" class="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{{ campaign.name }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    <div class="flex items-center">
                      <i :class="[getPlatformIcon(campaign.platform), 'mr-1.5']"></i>
                      {{ campaign.platform }}
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    ${{ formatNumber(campaign.budget) }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    ${{ formatNumber(campaign.spent) }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                      <div class="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2 mr-2">
                        <div 
                          :class="[
                            'h-2 rounded-full',
                            campaign.spent / campaign.budget < 0.8 ? 'bg-yellow-500' :
                            campaign.spent / campaign.budget > 1 ? 'bg-red-500' :
                            'bg-green-500'
                          ]"
                          :style="{ width: `${Math.min(Math.round(campaign.spent / campaign.budget * 100), 100)}%` }"
                        ></div>
                      </div>
                      <span class="text-xs text-gray-500 dark:text-gray-400">{{ Math.round(campaign.spent / campaign.budget * 100) }}%</span>
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    <span 
                      :class="[
                        'px-2 py-1 text-xs rounded-full',
                        campaign.roas >= 3 ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                        campaign.roas >= 1 ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                        'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                      ]"
                    >
                      {{ campaign.roas.toFixed(2) }}x
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span 
                      :class="[
                        'px-2 py-1 text-xs rounded-full',
                        campaign.status === 'Optimal' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                        campaign.status === 'Underspending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                        campaign.status === 'Overspending' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                        'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                      ]"
                    >
                      {{ campaign.status }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    <button 
                      class="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 mr-3"
                      @click="showOptimizationModal(campaign)"
                    >
                      <i class="fas fa-magic"></i>
                    </button>
                    <button class="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300">
                      <i class="fas fa-edit"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Recommendations Tab -->
      <div v-if="activeTab === 'recommendations'" class="py-4">
        <div class="mb-4">
          <h4 class="text-sm font-medium text-gray-900 dark:text-white mb-2">Budget Optimization Recommendations</h4>
          <p class="text-sm text-gray-500 dark:text-gray-400">
            Based on your campaign performance, we recommend the following budget adjustments to maximize your ROI.
          </p>
        </div>

        <!-- Recommendations List -->
        <div class="space-y-4">
          <div 
            v-for="recommendation in budgetRecommendations" 
            :key="recommendation.id"
            class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden"
          >
            <div class="px-4 py-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div class="flex items-center">
                <i :class="[getRecommendationIcon(recommendation.type), 'mr-2']"></i>
                <h5 class="text-sm font-medium text-gray-900 dark:text-white">{{ recommendation.title }}</h5>
              </div>
              <span 
                :class="[
                  'px-2 py-1 text-xs rounded-full',
                  recommendation.priority === 'High' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                  recommendation.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                  'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                ]"
              >
                {{ recommendation.priority }} Priority
              </span>
            </div>
            <div class="p-4">
              <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">{{ recommendation.description }}</p>
              
              <!-- Campaign Details -->
              <div class="mb-4">
                <div class="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-2">
                  <i class="fas fa-bullhorn mr-1.5"></i>
                  <span class="font-medium text-gray-900 dark:text-white">{{ recommendation.campaign }}</span>
                  <span class="mx-2">•</span>
                  <i :class="[getPlatformIcon(recommendation.platform), 'mr-1.5']"></i>
                  <span>{{ recommendation.platform }}</span>
                </div>
                
                <!-- Current vs Recommended Budget -->
                <div class="grid grid-cols-2 gap-4 mb-4">
                  <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                    <p class="text-xs text-gray-500 dark:text-gray-400 mb-1">Current Budget</p>
                    <p class="text-sm font-medium text-gray-900 dark:text-white">${{ formatNumber(recommendation.currentBudget) }}</p>
                  </div>
                  <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                    <p class="text-xs text-gray-500 dark:text-gray-400 mb-1">Recommended Budget</p>
                    <p class="text-sm font-medium text-gray-900 dark:text-white">
                      ${{ formatNumber(recommendation.recommendedBudget) }}
                      <span 
                        class="text-xs ml-1"
                        :class="recommendation.recommendedBudget > recommendation.currentBudget ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
                      >
                        <i :class="recommendation.recommendedBudget > recommendation.currentBudget ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                        {{ Math.abs(Math.round((recommendation.recommendedBudget - recommendation.currentBudget) / recommendation.currentBudget * 100)) }}%
                      </span>
                    </p>
                  </div>
                </div>
                
                <!-- Performance Metrics -->
                <div class="grid grid-cols-3 gap-2 mb-4">
                  <div class="bg-gray-50 dark:bg-gray-900 rounded p-2">
                    <p class="text-xs text-gray-500 dark:text-gray-400">Current ROAS</p>
                    <p class="text-sm font-medium text-gray-900 dark:text-white">{{ recommendation.currentRoas.toFixed(2) }}x</p>
                  </div>
                  <div class="bg-gray-50 dark:bg-gray-900 rounded p-2">
                    <p class="text-xs text-gray-500 dark:text-gray-400">Projected ROAS</p>
                    <p class="text-sm font-medium text-gray-900 dark:text-white">{{ recommendation.projectedRoas.toFixed(2) }}x</p>
                  </div>
                  <div class="bg-gray-50 dark:bg-gray-900 rounded p-2">
                    <p class="text-xs text-gray-500 dark:text-gray-400">Est. Revenue Impact</p>
                    <p 
                      class="text-sm font-medium"
                      :class="recommendation.revenueImpact >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
                    >
                      {{ recommendation.revenueImpact >= 0 ? '+' : '' }}${{ formatNumber(recommendation.revenueImpact) }}
                    </p>
                  </div>
                </div>
              </div>
              
              <!-- Reasoning -->
              <div class="mb-4">
                <h6 class="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Reasoning:</h6>
                <ul class="text-sm text-gray-600 dark:text-gray-400 space-y-1 pl-5 list-disc">
                  <li v-for="(reason, index) in recommendation.reasoning" :key="index">{{ reason }}</li>
                </ul>
              </div>
              
              <!-- Actions -->
              <div class="flex justify-end space-x-3">
                <button class="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                  Dismiss
                </button>
                <button class="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300">
                  View Details
                </button>
                <button 
                  class="inline-flex items-center px-3 py-1.5 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-gray-800"
                >
                  Apply Recommendation
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Budget Planner Tab -->
      <div v-if="activeTab === 'planner'" class="py-4">
        <div class="mb-6">
          <h4 class="text-sm font-medium text-gray-900 dark:text-white mb-2">Budget Planning Tool</h4>
          <p class="text-sm text-gray-500 dark:text-gray-400">
            Plan and allocate your advertising budget across campaigns and platforms to achieve your marketing goals.
          </p>
        </div>

        <!-- Budget Planning Form -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden mb-6">
          <div class="px-4 py-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
            <h5 class="text-sm font-medium text-gray-900 dark:text-white">Budget Parameters</h5>
          </div>
          <div class="p-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label for="total-budget" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Total Budget</label>
                <div class="mt-1 relative rounded-md shadow-sm">
                  <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span class="text-gray-500 dark:text-gray-400 sm:text-sm">$</span>
                  </div>
                  <input 
                    type="number" 
                    id="total-budget" 
                    v-model="plannerData.totalBudget"
                    class="focus:ring-green-500 focus:border-green-500 block w-full pl-7 pr-12 sm:text-sm border-gray-300 dark:border-gray-700 rounded-md dark:bg-gray-800 dark:text-white"
                    placeholder="0.00"
                  >
                </div>
              </div>
              <div>
                <label for="budget-period" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Budget Period</label>
                <select 
                  id="budget-period" 
                  v-model="plannerData.budgetPeriod"
                  class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                </select>
              </div>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label for="primary-goal" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Primary Goal</label>
                <select 
                  id="primary-goal" 
                  v-model="plannerData.primaryGoal"
                  class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
                >
                  <option value="roas">Maximize ROAS</option>
                  <option value="conversions">Maximize Conversions</option>
                  <option value="reach">Maximize Reach</option>
                  <option value="awareness">Brand Awareness</option>
                </select>
              </div>
              <div>
                <label for="target-roas" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target ROAS</label>
                <div class="mt-1 relative rounded-md shadow-sm">
                  <input 
                    type="number" 
                    id="target-roas" 
                    v-model="plannerData.targetRoas"
                    class="focus:ring-green-500 focus:border-green-500 block w-full pr-12 sm:text-sm border-gray-300 dark:border-gray-700 rounded-md dark:bg-gray-800 dark:text-white"
                    placeholder="2.0"
                    step="0.1"
                    min="0"
                  >
                  <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span class="text-gray-500 dark:text-gray-400 sm:text-sm">x</span>
                  </div>
                </div>
              </div>
              <div>
                <label for="target-cpa" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target CPA</label>
                <div class="mt-1 relative rounded-md shadow-sm">
                  <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span class="text-gray-500 dark:text-gray-400 sm:text-sm">$</span>
                  </div>
                  <input 
                    type="number" 
                    id="target-cpa" 
                    v-model="plannerData.targetCpa"
                    class="focus:ring-green-500 focus:border-green-500 block w-full pl-7 sm:text-sm border-gray-300 dark:border-gray-700 rounded-md dark:bg-gray-800 dark:text-white"
                    placeholder="50.00"
                    step="0.01"
                    min="0"
                  >
                </div>
              </div>
            </div>
            
            <div class="flex justify-end">
              <button 
                class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-gray-800"
                @click="generateBudgetPlan"
              >
                <i class="fas fa-calculator mr-1.5"></i>
                Generate Budget Plan
              </button>
            </div>
          </div>
        </div>

        <!-- Budget Allocation Table -->
        <div v-if="showBudgetPlan" class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden mb-6">
          <div class="px-4 py-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <h5 class="text-sm font-medium text-gray-900 dark:text-white">Recommended Budget Allocation</h5>
            <div class="flex items-center space-x-2">
              <button class="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                <i class="fas fa-download mr-1"></i>
                Export
              </button>
              <button class="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                <i class="fas fa-share-alt mr-1"></i>
                Share
              </button>
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Campaign</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Platform</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Current Budget</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Recommended Budget</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Change</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Projected ROAS</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                <tr v-for="allocation in budgetPlan" :key="allocation.id" class="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{{ allocation.campaign }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    <div class="flex items-center">
                      <i :class="[getPlatformIcon(allocation.platform), 'mr-1.5']"></i>
                      {{ allocation.platform }}
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    ${{ formatNumber(allocation.currentBudget) }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    <div class="flex items-center">
                      <input 
                        type="number" 
                        v-model="allocation.recommendedBudget"
                        class="w-24 border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:text-white text-sm"
                        step="10"
                        min="0"
                      >
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm">
                    <span 
                      :class="[
                        allocation.recommendedBudget > allocation.currentBudget ? 'text-green-600 dark:text-green-400' : 
                        allocation.recommendedBudget < allocation.currentBudget ? 'text-red-600 dark:text-red-400' : 
                        'text-gray-500 dark:text-gray-400'
                      ]"
                    >
                      <i 
                        v-if="allocation.recommendedBudget !== allocation.currentBudget"
                        :class="allocation.recommendedBudget > allocation.currentBudget ? 'fas fa-arrow-up mr-1' : 'fas fa-arrow-down mr-1'"
                      ></i>
                      {{ allocation.recommendedBudget > allocation.currentBudget ? '+' : '' }}
                      {{ Math.round((allocation.recommendedBudget - allocation.currentBudget) / allocation.currentBudget * 100) }}%
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {{ allocation.projectedRoas.toFixed(2) }}x
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    <button class="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300">
                      <i class="fas fa-check"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
              <tfoot class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <td colspan="2" class="px-6 py-3 text-sm font-medium text-gray-900 dark:text-white">Total</td>
                  <td class="px-6 py-3 text-sm font-medium text-gray-900 dark:text-white">
                    ${{ formatNumber(getTotalCurrentBudget()) }}
                  </td>
                  <td class="px-6 py-3 text-sm font-medium text-gray-900 dark:text-white">
                    ${{ formatNumber(getTotalRecommendedBudget()) }}
                  </td>
                  <td class="px-6 py-3 text-sm font-medium">
                    <span 
                      :class="[
                        getTotalRecommendedBudget() > getTotalCurrentBudget() ? 'text-green-600 dark:text-green-400' : 
                        getTotalRecommendedBudget() < getTotalCurrentBudget() ? 'text-red-600 dark:text-red-400' : 
                        'text-gray-900 dark:text-white'
                      ]"
                    >
                      {{ getTotalRecommendedBudget() > getTotalCurrentBudget() ? '+' : '' }}
                      {{ Math.round((getTotalRecommendedBudget() - getTotalCurrentBudget()) / getTotalCurrentBudget() * 100) }}%
                    </span>
                  </td>
                  <td class="px-6 py-3 text-sm font-medium text-gray-900 dark:text-white">
                    {{ getAverageProjectedRoas().toFixed(2) }}x
                  </td>
                  <td class="px-6 py-3"></td>
                </tr>
              </tfoot>
            </table>
          </div>
          <div class="px-4 py-3 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 flex justify-end">
            <button 
              class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-gray-800"
            >
              Apply Budget Changes
            </button>
          </div>
        </div>

        <!-- Budget Impact Projection -->
        <div v-if="showBudgetPlan" class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          <div class="px-4 py-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
            <h5 class="text-sm font-medium text-gray-900 dark:text-white">Projected Performance Impact</h5>
          </div>
          <div class="p-4">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                <h6 class="text-xs text-gray-500 dark:text-gray-400 mb-1">Projected Revenue</h6>
                <p class="text-xl font-semibold text-gray-900 dark:text-white">
                  ${{ formatNumber(projectedRevenue) }}
                  <span 
                    class="text-sm ml-1"
                    :class="revenueChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
                  >
                    <i :class="revenueChange >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                    {{ Math.abs(revenueChange) }}%
                  </span>
                </p>
              </div>
              <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                <h6 class="text-xs text-gray-500 dark:text-gray-400 mb-1">Projected ROAS</h6>
                <p class="text-xl font-semibold text-gray-900 dark:text-white">
                  {{ projectedRoas.toFixed(2) }}x
                  <span 
                    class="text-sm ml-1"
                    :class="roasChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
                  >
                    <i :class="roasChange >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                    {{ Math.abs(roasChange) }}%
                  </span>
                </p>
              </div>
              <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                <h6 class="text-xs text-gray-500 dark:text-gray-400 mb-1">Projected Conversions</h6>
                <p class="text-xl font-semibold text-gray-900 dark:text-white">
                  {{ formatNumber(projectedConversions) }}
                  <span 
                    class="text-sm ml-1"
                    :class="conversionsChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
                  >
                    <i :class="conversionsChange >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                    {{ Math.abs(conversionsChange) }}%
                  </span>
                </p>
              </div>
            </div>
            
            <!-- Placeholder for projection chart -->
            <div class="h-64 bg-gray-50 dark:bg-gray-900 rounded-lg flex items-center justify-center mb-4">
              <p class="text-sm text-gray-500 dark:text-gray-400">Performance projection chart would appear here</p>
            </div>
            
            <div class="text-sm text-gray-500 dark:text-gray-400">
              <p class="mb-2"><strong>Note:</strong> These projections are based on historical performance data and may vary based on market conditions, seasonality, and other factors.</p>
              <p>For the most accurate results, we recommend implementing the budget changes and monitoring performance closely for at least 2 weeks before making additional adjustments.</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Budget Optimization Modal -->
      <div v-if="showOptimizationModalFlag" class="fixed inset-0 z-10 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
        <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <!-- Background overlay -->
          <div class="fixed inset-0 bg-gray-500 bg-opacity-75 dark:bg-gray-900 dark:bg-opacity-75 transition-opacity" aria-hidden="true"></div>

          <!-- Modal panel -->
          <div class="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
            <div class="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div class="sm:flex sm:items-start">
                <div class="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-green-100 dark:bg-green-900 sm:mx-0 sm:h-10 sm:w-10">
                  <i class="fas fa-magic text-green-600 dark:text-green-400"></i>
                </div>
                <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                  <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white" id="modal-title">Optimize Budget for {{ selectedCampaign?.name }}</h3>
                  <div class="mt-2">
                    <p class="text-sm text-gray-500 dark:text-gray-400">Adjust the budget for this campaign to optimize performance.</p>
                  </div>
                </div>
              </div>
              
              <div class="mt-4">
                <div class="mb-4">
                  <label for="current-budget" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Current Budget</label>
                  <div class="mt-1 relative rounded-md shadow-sm">
                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span class="text-gray-500 dark:text-gray-400 sm:text-sm">$</span>
                    </div>
                    <input 
                      type="text" 
                      id="current-budget" 
                      :value="selectedCampaign ? formatNumber(selectedCampaign.budget) : ''"
                      disabled
                      class="bg-gray-100 dark:bg-gray-700 focus:ring-green-500 focus:border-green-500 block w-full pl-7 pr-12 sm:text-sm border-gray-300 dark:border-gray-600 rounded-md dark:text-white"
                    >
                  </div>
                </div>
                
                <div class="mb-4">
                  <label for="new-budget" class="block text-sm font-medium text-gray-700 dark:text-gray-300">New Budget</label>
                  <div class="mt-1 relative rounded-md shadow-sm">
                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span class="text-gray-500 dark:text-gray-400 sm:text-sm">$</span>
                    </div>
                    <input 
                      type="number" 
                      id="new-budget" 
                      v-model="newBudget"
                      class="focus:ring-green-500 focus:border-green-500 block w-full pl-7 pr-12 sm:text-sm border-gray-300 dark:border-gray-700 rounded-md dark:bg-gray-800 dark:text-white"
                      placeholder="0.00"
                      step="10"
                      min="0"
                    >
                  </div>
                </div>
                
                <div class="mb-4">
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Budget Change</label>
                  <div class="flex items-center">
                    <input 
                      type="range" 
                      v-model="budgetChangePercentage"
                      min="-50" 
                      max="100" 
                      step="5"
                      class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                      @input="updateNewBudgetFromPercentage"
                    >
                  </div>
                  <div class="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                    <span>-50%</span>
                    <span>0%</span>
                    <span>+100%</span>
                  </div>
                  <div class="text-center mt-2">
                    <span 
                      :class="[
                        'px-2 py-1 text-xs rounded-full',
                        budgetChangePercentage > 0 ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                        budgetChangePercentage < 0 ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                        'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                      ]"
                    >
                      {{ budgetChangePercentage > 0 ? '+' : '' }}{{ budgetChangePercentage }}%
                    </span>
                  </div>
                </div>
                
                <div class="mb-4">
                  <h6 class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Projected Impact</h6>
                  <div class="grid grid-cols-3 gap-2">
                    <div class="bg-gray-50 dark:bg-gray-900 rounded p-2">
                      <p class="text-xs text-gray-500 dark:text-gray-400">ROAS</p>
                      <p class="text-sm font-medium text-gray-900 dark:text-white">
                        {{ (selectedCampaign?.roas || 0).toFixed(2) }}x → {{ projectedCampaignRoas.toFixed(2) }}x
                      </p>
                    </div>
                    <div class="bg-gray-50 dark:bg-gray-900 rounded p-2">
                      <p class="text-xs text-gray-500 dark:text-gray-400">Conversions</p>
                      <p class="text-sm font-medium text-gray-900 dark:text-white">
                        {{ selectedCampaign?.conversions || 0 }} → {{ projectedCampaignConversions }}
                      </p>
                    </div>
                    <div class="bg-gray-50 dark:bg-gray-900 rounded p-2">
                      <p class="text-xs text-gray-500 dark:text-gray-400">Revenue</p>
                      <p class="text-sm font-medium text-gray-900 dark:text-white">
                        ${{ formatNumber(selectedCampaign?.revenue || 0) }} → ${{ formatNumber(projectedCampaignRevenue) }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="bg-gray-50 dark:bg-gray-900 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button 
                type="button" 
                class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-gray-900 sm:ml-3 sm:w-auto sm:text-sm"
                @click="applyBudgetChange"
              >
                Apply Changes
              </button>
              <button 
                type="button" 
                class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-800 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-gray-900 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                @click="showOptimizationModalFlag = false"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

// Tabs
const tabs = [
  { id: 'overview', name: 'Budget Overview', icon: 'fas fa-chart-pie' },
  { id: 'recommendations', name: 'Recommendations', icon: 'fas fa-lightbulb' },
  { id: 'planner', name: 'Budget Planner', icon: 'fas fa-calculator' }
]
const activeTab = ref('overview')

// Filters
const selectedDateRange = ref('30')
const selectedPlatform = ref('all')

// Platforms
const platforms = [
  { id: 'facebook', name: 'Facebook Ads' },
  { id: 'google', name: 'Google Ads' },
  { id: 'instagram', name: 'Instagram' },
  { id: 'tiktok', name: 'TikTok' },
  { id: 'linkedin', name: 'LinkedIn' },
  { id: 'twitter', name: 'Twitter' }
]

// Mock Data
const totalBudget = ref(25000)
const totalSpent = ref(18750)
const totalRevenue = ref(56250)
const totalConversions = ref(750)
const activeCampaigns = ref([
  { id: 1, name: 'Summer Sale 2023', platform: 'Facebook Ads', budget: 8000, spent: 6400, roas: 3.2, status: 'Optimal', conversions: 250, revenue: 20480 },
  { id: 2, name: 'Product Launch', platform: 'Google Ads', budget: 6000, spent: 5400, roas: 2.8, status: 'Optimal', conversions: 180, revenue: 15120 },
  { id: 3, name: 'Retargeting Campaign', platform: 'Instagram', budget: 4000, spent: 3800, roas: 3.5, status: 'Optimal', conversions: 133, revenue: 13300 },
  { id: 4, name: 'Brand Awareness', platform: 'TikTok', budget: 3000, spent: 1500, roas: 1.8, status: 'Underspending', conversions: 75, revenue: 2700 },
  { id: 5, name: 'B2B Lead Gen', platform: 'LinkedIn', budget: 2500, spent: 1250, roas: 2.1, status: 'Underspending', conversions: 42, revenue: 2625 },
  { id: 6, name: 'Engagement Campaign', platform: 'Twitter', budget: 1500, spent: 400, roas: 1.5, status: 'Underspending', conversions: 20, revenue: 600 }
])

// Computed values
const spentVsBudgetPercentage = computed(() => (totalSpent.value / totalBudget.value) * 100)
const totalSpentChange = ref(12) // Mock data: 12% increase from previous period
const dailySpendRate = ref(625) // Mock data: $625/day
const dailyBudgetTarget = ref(833) // Mock data: $833/day (25000/30)
const overallROAS = computed(() => totalRevenue.value / totalSpent.value)
const conversionRateChange = ref(8) // Mock data: 8% increase from previous period
const cpaChange = ref(-5) // Mock data: 5% decrease in cost per acquisition

// Platform spend data
const platformSpendData = computed(() => {
  const platformData = {}
  activeCampaigns.value.forEach(campaign => {
    if (!platformData[campaign.platform]) {
      platformData[campaign.platform] = {
        id: platforms.find(p => p.name === campaign.platform)?.id || 'other',
        name: campaign.platform,
        spent: 0,
        budget: 0
      }
    }
    platformData[campaign.platform].spent += campaign.spent
    platformData[campaign.platform].budget += campaign.budget
  })
  
  // Convert to array and calculate percentages
  const result = Object.values(platformData)
  const totalSpent = result.reduce((sum, platform) => sum + platform.spent, 0)
  
  return result.map(platform => ({
    ...platform,
    percentage: Math.round((platform.spent / totalSpent) * 100)
  }))
})

// Filtered campaigns based on selected platform
const filteredCampaigns = computed(() => {
  if (selectedPlatform.value === 'all') {
    return activeCampaigns.value
  }
  return activeCampaigns.value.filter(campaign => {
    const platformObj = platforms.find(p => p.name === campaign.platform)
    return platformObj && platformObj.id === selectedPlatform.value
  })
})

// Budget recommendations
const budgetRecommendations = [
  {
    id: 1,
    title: 'Increase budget for high-performing campaign',
    type: 'increase',
    priority: 'High',
    description: 'This campaign is performing exceptionally well with a high ROAS. Increasing the budget could drive more conversions while maintaining efficiency.',
    campaign: 'Summer Sale 2023',
    platform: 'Facebook Ads',
    currentBudget: 8000,
    recommendedBudget: 10000,
    currentRoas: 3.2,
    projectedRoas: 3.0,
    revenueImpact: 6000,
    reasoning: [
      'Campaign has maintained ROAS above 3.0 for the past 30 days',
      'Ad frequency is still below saturation threshold',
      'Audience reach potential is only 45% utilized',
      'Similar campaigns have shown scalability at higher budgets'
    ]
  },
  {
    id: 2,
    title: 'Reallocate budget from underperforming campaign',
    type: 'decrease',
    priority: 'Medium',
    description: 'This campaign has been consistently underperforming. We recommend reducing its budget and reallocating funds to better-performing campaigns.',
    campaign: 'Brand Awareness',
    platform: 'TikTok',
    currentBudget: 3000,
    recommendedBudget: 2000,
    currentRoas: 1.8,
    projectedRoas: 2.1,
    revenueImpact: 600,
    reasoning: [
      'Campaign has maintained below-target ROAS for 14+ days',
      'Current CPM is 35% higher than platform average',
      'Creative fatigue indicators are present',
      'Audience overlap with better-performing campaigns'
    ]
  },
  {
    id: 3,
    title: 'Optimize budget allocation across platforms',
    type: 'reallocation',
    priority: 'Low',
    description: 'Based on cross-platform performance analysis, we recommend shifting some budget from Twitter to Instagram to improve overall portfolio performance.',
    campaign: 'Engagement Campaign',
    platform: 'Twitter',
    currentBudget: 1500,
    recommendedBudget: 1000,
    currentRoas: 1.5,
    projectedRoas: 1.7,
    revenueImpact: 300,
    reasoning: [
      'Instagram campaigns are showing 40% higher engagement rates',
      'Cost per conversion on Twitter is 25% higher than Instagram',
      'Audience targeting options are more refined on Instagram',
      'Historical performance shows better scaling on Instagram'
    ]
  }
]

// Budget Planner
const plannerData = ref({
  totalBudget: 25000,
  budgetPeriod: 'monthly',
  primaryGoal: 'roas',
  targetRoas: 2.5,
  targetCpa: 50
})

const showBudgetPlan = ref(false)
const budgetPlan = ref([])

// Projected metrics
const projectedRevenue = ref(0)
const projectedRoas = ref(0)
const projectedConversions = ref(0)
const revenueChange = ref(0)
const roasChange = ref(0)
const conversionsChange = ref(0)

// Generate budget plan
const generateBudgetPlan = () => {
  // In a real app, this would call an API or use a more sophisticated algorithm
  // For demo purposes, we'll create a simple allocation based on current performance
  budgetPlan.value = activeCampaigns.value.map(campaign => {
    let recommendedBudget = campaign.budget
    let multiplier = 1
    
    // Adjust based on ROAS
    if (campaign.roas > plannerData.value.targetRoas * 1.2) {
      // High performing - increase budget
      multiplier = 1.25
    } else if (campaign.roas < plannerData.value.targetRoas * 0.8) {
      // Low performing - decrease budget
      multiplier = 0.75
    }
    
    recommendedBudget = Math.round(campaign.budget * multiplier / 100) * 100 // Round to nearest 100
    
    // Calculate projected ROAS (simplified model)
    // In reality, this would use a more complex model considering diminishing returns
    const projectedRoas = campaign.roas * (1 - (multiplier - 1) * 0.2) // Assume some efficiency loss with scale
    
    return {
      id: campaign.id,
      campaign: campaign.name,
      platform: campaign.platform,
      currentBudget: campaign.budget,
      recommendedBudget,
      projectedRoas
    }
  })
  
  // Calculate projected metrics
  const currentRevenue = activeCampaigns.value.reduce((sum, campaign) => sum + campaign.revenue, 0)
  const currentRoas = currentRevenue / totalSpent.value
  const currentConversions = activeCampaigns.value.reduce((sum, campaign) => sum + campaign.conversions, 0)
  
  const newTotalBudget = budgetPlan.value.reduce((sum, item) => sum + item.recommendedBudget, 0)
  const newRevenue = budgetPlan.value.reduce((sum, item) => sum + (item.recommendedBudget * item.projectedRoas), 0)
  const newRoas = newRevenue / newTotalBudget
  const newConversions = Math.round(currentConversions * (newTotalBudget / totalBudget.value) * 0.95) // Assume slight efficiency loss
  
  projectedRevenue.value = Math.round(newRevenue)
  projectedRoas.value = newRoas
  projectedConversions.value = newConversions
  
  revenueChange.value = Math.round((newRevenue - currentRevenue) / currentRevenue * 100)
  roasChange.value = Math.round((newRoas - currentRoas) / currentRoas * 100)
  conversionsChange.value = Math.round((newConversions - currentConversions) / currentConversions * 100)
  
  showBudgetPlan.value = true
}

// Helper functions for budget planner
const getTotalCurrentBudget = () => {
  return budgetPlan.value.reduce((sum, item) => sum + item.currentBudget, 0)
}

const getTotalRecommendedBudget = () => {
  return budgetPlan.value.reduce((sum, item) => sum + item.recommendedBudget, 0)
}

const getAverageProjectedRoas = () => {
  const total = budgetPlan.value.reduce((sum, item) => sum + (item.recommendedBudget * item.projectedRoas), 0)
  return total / getTotalRecommendedBudget()
}

// Budget Optimization Modal
const showOptimizationModalFlag = ref(false)
const selectedCampaign = ref(null)
const newBudget = ref(0)
const budgetChangePercentage = ref(0)
const projectedCampaignRoas = ref(0)
const projectedCampaignConversions = ref(0)
const projectedCampaignRevenue = ref(0)

const showOptimizationModal = (campaign) => {
  selectedCampaign.value = campaign
  newBudget.value = campaign.budget
  budgetChangePercentage.value = 0
  updateProjectedMetrics()
  showOptimizationModalFlag.value = true
}

const updateNewBudgetFromPercentage = () => {
  if (!selectedCampaign.value) return
  
  const change = budgetChangePercentage.value / 100
  newBudget.value = Math.round(selectedCampaign.value.budget * (1 + change))
  updateProjectedMetrics()
}

const updateProjectedMetrics = () => {
  if (!selectedCampaign.value) return
  
  // Simple projection model (in a real app, this would be more sophisticated)
  const budgetRatio = newBudget.value / selectedCampaign.value.budget
  
  // Assume some efficiency loss with scale
  const roasMultiplier = budgetRatio > 1 ? 1 - (budgetRatio - 1) * 0.1 : 1 + (1 - budgetRatio) * 0.05
  projectedCampaignRoas.value = selectedCampaign.value.roas * roasMultiplier
  
  // Estimate new conversions and revenue
  projectedCampaignConversions.value = Math.round(selectedCampaign.value.conversions * budgetRatio * 0.95)
  projectedCampaignRevenue.value = Math.round(newBudget.value * projectedCampaignRoas.value)
}

const applyBudgetChange = () => {
  // In a real app, this would call an API to update the campaign budget
  // For demo purposes, we'll just update the local state
  const index = activeCampaigns.value.findIndex(c => c.id === selectedCampaign.value.id)
  if (index !== -1) {
    activeCampaigns.value[index].budget = newBudget.value
    // Update other metrics accordingly
    activeCampaigns.value[index].roas = projectedCampaignRoas.value
    activeCampaigns.value[index].conversions = projectedCampaignConversions.value
    activeCampaigns.value[index].revenue = projectedCampaignRevenue.value
    
    // Update status based on new budget vs spent
    const spent = activeCampaigns.value[index].spent
    const budget = newBudget.value
    if (spent / budget < 0.8) {
      activeCampaigns.value[index].status = 'Underspending'
    } else if (spent / budget > 1) {
      activeCampaigns.value[index].status = 'Overspending'
    } else {
      activeCampaigns.value[index].status = 'Optimal'
    }
  }
  
  showOptimizationModalFlag.value = false
}

// Utility functions
const formatNumber = (num) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  } else {
    return num.toString()
  }
}

const getPlatformIcon = (platform) => {
  switch (platform) {
    case 'Facebook Ads':
      return 'fab fa-facebook text-blue-600 dark:text-blue-400'
    case 'Google Ads':
      return 'fab fa-google text-red-600 dark:text-red-400'
    case 'Instagram':
      return 'fab fa-instagram text-pink-600 dark:text-pink-400'
    case 'TikTok':
      return 'fab fa-tiktok text-black dark:text-white'
    case 'LinkedIn':
      return 'fab fa-linkedin text-blue-800 dark:text-blue-500'
    case 'Twitter':
      return 'fab fa-twitter text-blue-400 dark:text-blue-300'
    default:
      return 'fas fa-ad text-gray-600 dark:text-gray-400'
  }
}

const getPlatformColorClass = (index) => {
  const colors = [
    'bg-blue-500',   // Facebook
    'bg-red-500',    // Google
    'bg-pink-500',   // Instagram
    'bg-gray-800 dark:bg-gray-600',  // TikTok
    'bg-blue-700',   // LinkedIn
    'bg-blue-400',   // Twitter
    'bg-green-500',  // Other
    'bg-yellow-500', // Other
    'bg-purple-500'  // Other
  ]
  return colors[index % colors.length]
}

const getRecommendationIcon = (type) => {
  switch (type) {
    case 'increase':
      return 'fas fa-arrow-up text-green-500'
    case 'decrease':
      return 'fas fa-arrow-down text-red-500'
    case 'reallocation':
      return 'fas fa-exchange-alt text-blue-500'
    default:
      return 'fas fa-lightbulb text-yellow-500'
  }
}
</script>


