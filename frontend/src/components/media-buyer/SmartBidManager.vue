<template>
  <div class="smart-bid-manager bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
    <!-- Header -->
    <div class="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
        <i class="fas fa-hand-holding-usd text-green-500 mr-2"></i>
        Smart Bid Manager
      </h3>
      <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
        Advanced bidding strategies and optimization tools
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

      <!-- Bid Strategy Overview Tab -->
      <div v-if="activeTab === 'overview'" class="py-4">
        <!-- Filter Controls -->
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div class="flex flex-wrap items-center gap-3">
            <select
              v-model="selectedPlatform"
              class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
            >
              <option value="all">All Platforms</option>
              <option v-for="platform in platforms" :key="platform.id" :value="platform.id">{{ platform.name }}</option>
            </select>
            
            <select
              v-model="selectedCampaignType"
              class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
            >
              <option value="all">All Campaign Types</option>
              <option value="awareness">Brand Awareness</option>
              <option value="consideration">Consideration</option>
              <option value="conversion">Conversion</option>
            </select>
          </div>
          
          <div class="flex items-center space-x-2">
            <button 
              class="inline-flex items-center px-3 py-1.5 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-gray-800"
              @click="refreshBidData"
            >
              <i class="fas fa-sync-alt mr-1"></i>
              Refresh Data
            </button>
          </div>
        </div>

        <!-- Strategy Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <div 
            v-for="strategy in bidStrategies" 
            :key="strategy.id"
            class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200"
          >
            <div class="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
              <div class="flex items-center justify-between">
                <h4 class="text-base font-medium text-gray-900 dark:text-white flex items-center">
                  <i :class="[strategy.icon, 'mr-2', `text-${strategy.color}-500`]"></i>
                  {{ strategy.name }}
                </h4>
                <span 
                  :class="[
                    'px-2 py-1 text-xs rounded-full',
                    strategy.active ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                  ]"
                >
                  {{ strategy.active ? 'Active' : 'Inactive' }}
                </span>
              </div>
              <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">{{ strategy.description }}</p>
            </div>
            
            <div class="p-4">
              <!-- Strategy Stats -->
              <div class="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p class="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Campaigns Using</p>
                  <p class="text-lg font-semibold text-gray-900 dark:text-white">{{ strategy.campaignsCount }}</p>
                </div>
                <div>
                  <p class="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Avg. Performance</p>
                  <div class="flex items-center">
                    <span 
                      class="text-lg font-semibold"
                      :class="strategy.performance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
                    >
                      {{ strategy.performance >= 0 ? '+' : '' }}{{ strategy.performance }}%
                    </span>
                    <i 
                      :class="[
                        strategy.performance >= 0 ? 'fas fa-arrow-up text-green-600 dark:text-green-400' : 'fas fa-arrow-down text-red-600 dark:text-red-400',
                        'ml-1'
                      ]"
                    ></i>
                  </div>
                </div>
              </div>
              
              <!-- Strategy Actions -->
              <div class="flex justify-between">
                <button 
                  class="inline-flex items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-gray-900"
                  @click="viewStrategyDetails(strategy)"
                >
                  View Details
                </button>
                <button 
                  :class="[
                    'inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-900',
                    strategy.active ? 'bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-500' : 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
                  ]"
                  @click="toggleStrategyStatus(strategy)"
                >
                  {{ strategy.active ? 'Deactivate' : 'Activate' }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Performance Metrics -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden shadow-sm mb-6">
          <div class="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <h4 class="text-base font-medium text-gray-900 dark:text-white">Bid Strategy Performance</h4>
          </div>
          
          <div class="p-4">
            <div class="flex flex-wrap items-center justify-end gap-3 mb-4">
              <div class="flex items-center space-x-2">
                <span class="text-sm text-gray-500 dark:text-gray-400">Time Period:</span>
                <select
                  v-model="selectedTimePeriod"
                  class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
                >
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                  <option value="90d">Last 90 Days</option>
                </select>
              </div>
            </div>
            
            <!-- Performance Chart (placeholder) -->
            <div class="h-64 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center">
              <div class="text-center">
                <i class="fas fa-chart-line text-gray-300 dark:text-gray-600 text-4xl mb-3"></i>
                <p class="text-sm text-gray-500 dark:text-gray-400">Performance chart would be displayed here</p>
              </div>
            </div>
            
            <!-- Metrics Table -->
            <div class="mt-6 overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead class="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Strategy</th>
                    <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Avg. CPC</th>
                    <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Avg. CTR</th>
                    <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Conv. Rate</th>
                    <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">ROAS</th>
                    <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Change</th>
                  </tr>
                </thead>
                <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  <tr v-for="strategy in bidStrategies" :key="strategy.id" class="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="flex items-center">
                        <i :class="[strategy.icon, 'mr-2', `text-${strategy.color}-500`]"></i>
                        <span class="text-sm font-medium text-gray-900 dark:text-white">{{ strategy.name }}</span>
                      </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      ${{ strategy.metrics.cpc.toFixed(2) }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {{ (strategy.metrics.ctr * 100).toFixed(2) }}%
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {{ (strategy.metrics.convRate * 100).toFixed(2) }}%
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {{ strategy.metrics.roas.toFixed(2) }}x
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="flex items-center">
                        <span 
                          class="text-sm font-medium"
                          :class="strategy.performance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
                        >
                          {{ strategy.performance >= 0 ? '+' : '' }}{{ strategy.performance }}%
                        </span>
                        <i 
                          :class="[
                            strategy.performance >= 0 ? 'fas fa-arrow-up text-green-600 dark:text-green-400' : 'fas fa-arrow-down text-red-600 dark:text-red-400',
                            'ml-1'
                          ]"
                        ></i>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Campaign Bidding Tab -->
      <div v-if="activeTab === 'campaigns'" class="py-4">
        <!-- Filter Controls -->
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div class="flex flex-wrap items-center gap-3">
            <select
              v-model="campaignFilter"
              class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
            >
              <option value="all">All Campaigns</option>
              <option value="manual">Manual Bidding</option>
              <option value="auto">Automated Bidding</option>
            </select>
            
            <select
              v-model="campaignPerformanceFilter"
              class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
            >
              <option value="all">All Performance</option>
              <option value="underperforming">Underperforming</option>
              <option value="performing">Meeting Goals</option>
              <option value="overperforming">Exceeding Goals</option>
            </select>
          </div>
          
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <i class="fas fa-search text-gray-400"></i>
            </div>
            <input
              type="text"
              v-model="campaignSearchQuery"
              placeholder="Search campaigns"
              class="block w-full pl-10 pr-3 py-1.5 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:text-white text-sm"
            >
          </div>
        </div>

        <!-- Campaigns Table -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden shadow-sm">
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Campaign</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Platform</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Bid Strategy</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Current Bid</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Performance</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Recommendation</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                <tr v-for="campaign in filteredCampaigns" :key="campaign.id" class="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div>
                      <p class="text-sm font-medium text-gray-900 dark:text-white">{{ campaign.name }}</p>
                      <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{{ campaign.objective }}</p>
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                      <i :class="[getPlatformIcon(campaign.platform), 'mr-1.5', getPlatformColor(campaign.platform)]"></i>
                      <span class="text-sm text-gray-500 dark:text-gray-400">{{ getPlatformName(campaign.platform) }}</span>
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span 
                      :class="[
                        'px-2 py-1 text-xs rounded-full',
                        campaign.bidType === 'manual' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                      ]"
                    >
                      {{ campaign.bidStrategy }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    <div>
                      <p>${{ campaign.currentBid.toFixed(2) }} <span class="text-xs">{{ getBidUnit(campaign) }}</span></p>
                      <p class="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{{ getBidType(campaign) }}</p>
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                      <span 
                        :class="[
                          'w-2 h-2 rounded-full mr-2',
                          getPerformanceStatusColor(campaign.performanceStatus)
                        ]"
                      ></span>
                      <span class="text-sm text-gray-500 dark:text-gray-400">{{ getPerformanceLabel(campaign) }}</span>
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm">
                    <div 
                      :class="[
                        campaign.recommendation.type === 'increase' ? 'text-green-600 dark:text-green-400' :
                        campaign.recommendation.type === 'decrease' ? 'text-red-600 dark:text-red-400' :
                        'text-gray-500 dark:text-gray-400'
                      ]"
                    >
                      <div class="flex items-center">
                        <i 
                          :class="[
                            getRecommendationIcon(campaign.recommendation.type),
                            'mr-1.5'
                          ]"
                        ></i>
                        <span>{{ campaign.recommendation.text }}</span>
                      </div>
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    <button 
                      class="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 mr-3"
                      @click="editCampaignBid(campaign)"
                    >
                      <i class="fas fa-edit"></i>
                    </button>
                    <button 
                      class="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                      @click="applyRecommendation(campaign)"
                      :disabled="campaign.recommendation.type === 'maintain'"
                      :class="campaign.recommendation.type === 'maintain' ? 'opacity-50 cursor-not-allowed' : ''"
                    >
                      <i class="fas fa-magic"></i>
                    </button>
                  </td>
                </tr>
                
                <!-- Empty state -->
                <tr v-if="filteredCampaigns.length === 0">
                  <td colspan="7" class="px-6 py-10 text-center text-sm text-gray-500 dark:text-gray-400">
                    <div class="flex flex-col items-center">
                      <i class="fas fa-search text-gray-300 dark:text-gray-600 text-4xl mb-3"></i>
                      <p>No campaigns found matching your filters.</p>
                      <button 
                        class="mt-2 inline-flex items-center px-3 py-1.5 border border-transparent text-sm leading-4 font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 dark:bg-green-900 dark:text-green-200 dark:hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-gray-900"
                        @click="resetCampaignFilters"
                      >
                        Reset Filters
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Bid Simulator Tab -->
      <div v-if="activeTab === 'simulator'" class="py-4">
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden shadow-sm">
          <div class="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <h4 class="text-base font-medium text-gray-900 dark:text-white">Bid Simulator</h4>
            <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">Estimate performance changes based on different bid strategies and amounts</p>
          </div>
          
          <div class="p-4">
            <!-- Simulator Controls -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <label for="simulator-campaign" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Campaign</label>
                <select
                  id="simulator-campaign"
                  v-model="simulator.campaignId"
                  class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
                  @change="updateSimulatorCampaign"
                >
                  <option v-for="campaign in campaigns" :key="campaign.id" :value="campaign.id">{{ campaign.name }}</option>
                </select>
              </div>
              
              <div>
                <label for="simulator-strategy" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bid Strategy</label>
                <select
                  id="simulator-strategy"
                  v-model="simulator.bidStrategy"
                  class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
                >
                  <option value="manual-cpc">Manual CPC</option>
                  <option value="target-cpa">Target CPA</option>
                  <option value="target-roas">Target ROAS</option>
                  <option value="maximize-conversions">Maximize Conversions</option>
                  <option value="maximize-clicks">Maximize Clicks</option>
                </select>
              </div>
              
              <div>
                <label for="simulator-bid" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bid Amount</label>
                <div class="mt-1 relative rounded-md shadow-sm">
                  <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span class="text-gray-500 dark:text-gray-400 sm:text-sm">$</span>
                  </div>
                  <input
                    type="number"
                    id="simulator-bid"
                    v-model="simulator.bidAmount"
                    min="0"
                    step="0.01"
                    class="focus:ring-green-500 focus:border-green-500 block w-full pl-7 pr-12 sm:text-sm border-gray-300 dark:border-gray-700 rounded-md dark:bg-gray-800 dark:text-white"
                    placeholder="0.00"
                  >
                  <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span class="text-gray-500 dark:text-gray-400 sm:text-sm">{{ getSimulatorBidUnit() }}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="flex justify-center mb-6">
              <button 
                class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-gray-900"
                @click="runSimulation"
              >
                <i class="fas fa-play mr-1.5"></i>
                Run Simulation
              </button>
            </div>
            
            <!-- Simulation Results -->
            <div v-if="simulator.resultsVisible" class="border-t border-gray-200 dark:border-gray-700 pt-6">
              <h5 class="text-base font-medium text-gray-900 dark:text-white mb-4">Simulation Results</h5>
              
              <!-- Metrics Comparison -->
              <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div class="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
                  <p class="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Estimated Clicks</p>
                  <div class="flex items-end justify-between">
                    <p class="text-lg font-semibold text-gray-900 dark:text-white">{{ simulator.results.clicks.toLocaleString() }}</p>
                    <div class="flex items-center">
                      <span 
                        class="text-sm"
                        :class="simulator.results.clicksChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
                      >
                        {{ simulator.results.clicksChange >= 0 ? '+' : '' }}{{ simulator.results.clicksChange }}%
                      </span>
                      <i 
                        :class="[
                          simulator.results.clicksChange >= 0 ? 'fas fa-arrow-up text-green-600 dark:text-green-400' : 'fas fa-arrow-down text-red-600 dark:text-red-400',
                          'ml-1'
                        ]"
                      ></i>
                    </div>
                  </div>
                </div>
                
                <div class="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
                  <p class="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Estimated Conversions</p>
                  <div class="flex items-end justify-between">
                    <p class="text-lg font-semibold text-gray-900 dark:text-white">{{ simulator.results.conversions.toLocaleString() }}</p>
                    <div class="flex items-center">
                      <span 
                        class="text-sm"
                        :class="simulator.results.conversionsChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
                      >
                        {{ simulator.results.conversionsChange >= 0 ? '+' : '' }}{{ simulator.results.conversionsChange }}%
                      </span>
                      <i 
                        :class="[
                          simulator.results.conversionsChange >= 0 ? 'fas fa-arrow-up text-green-600 dark:text-green-400' : 'fas fa-arrow-down text-red-600 dark:text-red-400',
                          'ml-1'
                        ]"
                      ></i>
                    </div>
                  </div>
                </div>
                
                <div class="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
                  <p class="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Estimated Cost</p>
                  <div class="flex items-end justify-between">
                    <p class="text-lg font-semibold text-gray-900 dark:text-white">${{ simulator.results.cost.toLocaleString() }}</p>
                    <div class="flex items-center">
                      <span 
                        class="text-sm"
                        :class="simulator.results.costChange <= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
                      >
                        {{ simulator.results.costChange >= 0 ? '+' : '' }}{{ simulator.results.costChange }}%
                      </span>
                      <i 
                        :class="[
                          simulator.results.costChange <= 0 ? 'fas fa-arrow-down text-green-600 dark:text-green-400' : 'fas fa-arrow-up text-red-600 dark:text-red-400',
                          'ml-1'
                        ]"
                      ></i>
                    </div>
                  </div>
                </div>
                
                <div class="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
                  <p class="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Estimated ROAS</p>
                  <div class="flex items-end justify-between">
                    <p class="text-lg font-semibold text-gray-900 dark:text-white">{{ simulator.results.roas.toFixed(2) }}x</p>
                    <div class="flex items-center">
                      <span 
                        class="text-sm"
                        :class="simulator.results.roasChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
                      >
                        {{ simulator.results.roasChange >= 0 ? '+' : '' }}{{ simulator.results.roasChange }}%
                      </span>
                      <i 
                        :class="[
                          simulator.results.roasChange >= 0 ? 'fas fa-arrow-up text-green-600 dark:text-green-400' : 'fas fa-arrow-down text-red-600 dark:text-red-400',
                          'ml-1'
                        ]"
                      ></i>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Simulation Chart (placeholder) -->
              <div class="h-64 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center mb-6">
                <div class="text-center">
                  <i class="fas fa-chart-line text-gray-300 dark:text-gray-600 text-4xl mb-3"></i>
                  <p class="text-sm text-gray-500 dark:text-gray-400">Bid simulation chart would be displayed here</p>
                </div>
              </div>
              
              <!-- Recommendation -->
              <div 
                class="p-4 rounded-lg mb-4"
                :class="simulator.results.recommended ? 'bg-green-50 dark:bg-green-900 dark:bg-opacity-20 border border-green-200 dark:border-green-800' : 'bg-yellow-50 dark:bg-yellow-900 dark:bg-opacity-20 border border-yellow-200 dark:border-yellow-800'"
              >
                <div class="flex">
                  <div class="flex-shrink-0">
                    <i 
                      :class="[
                        simulator.results.recommended ? 'fas fa-check-circle text-green-600 dark:text-green-400' : 'fas fa-exclamation-triangle text-yellow-600 dark:text-yellow-400',
                        'text-lg'
                      ]"
                    ></i>
                  </div>
                  <div class="ml-3">
                    <h6 
                      class="text-sm font-medium"
                      :class="simulator.results.recommended ? 'text-green-800 dark:text-green-200' : 'text-yellow-800 dark:text-yellow-200'"
                    >
                      {{ simulator.results.recommended ? 'Recommended Bid Strategy' : 'Not Recommended' }}
                    </h6>
                    <p 
                      class="text-sm mt-1"
                      :class="simulator.results.recommended ? 'text-green-700 dark:text-green-300' : 'text-yellow-700 dark:text-yellow-300'"
                    >
                      {{ simulator.results.recommendation }}
                    </p>
                  </div>
                </div>
              </div>
              
              <!-- Action Buttons -->
              <div class="flex justify-end space-x-3">
                <button 
                  class="inline-flex items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-gray-900"
                  @click="simulator.resultsVisible = false"
                >
                  Discard
                </button>
                <button 
                  class="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-gray-900"
                  @click="applySimulation"
                >
                  Apply Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Edit Campaign Bid Modal -->
      <div v-if="showEditBidModal" class="fixed inset-0 z-10 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
        <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <!-- Background overlay -->
          <div class="fixed inset-0 bg-gray-500 bg-opacity-75 dark:bg-gray-900 dark:bg-opacity-75 transition-opacity" aria-hidden="true"></div>

          <!-- Modal panel -->
          <div class="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
            <div class="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div class="sm:flex sm:items-start">
                <div class="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-green-100 dark:bg-green-900 sm:mx-0 sm:h-10 sm:w-10">
                  <i class="fas fa-hand-holding-usd text-green-600 dark:text-green-400"></i>
                </div>
                <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                  <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white" id="modal-title">Edit Campaign Bid</h3>
                  
                  <div class="mt-4 space-y-4">
                    <div>
                      <p class="text-sm text-gray-500 dark:text-gray-400">Campaign: <span class="font-medium text-gray-900 dark:text-white">{{ selectedCampaign?.name }}</span></p>
                      <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Current Bid: <span class="font-medium text-gray-900 dark:text-white">${{ selectedCampaign?.currentBid.toFixed(2) }} {{ getBidUnit(selectedCampaign) }}</span></p>
                    </div>
                    
                    <div>
                      <label for="bid-strategy" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Bid Strategy</label>
                      <select 
                        id="bid-strategy" 
                        v-model="editBidForm.strategy"
                        class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
                      >
                        <option value="manual-cpc">Manual CPC</option>
                        <option value="target-cpa">Target CPA</option>
                        <option value="target-roas">Target ROAS</option>
                        <option value="maximize-conversions">Maximize Conversions</option>
                        <option value="maximize-clicks">Maximize Clicks</option>
                      </select>
                    </div>
                    
                    <div>
                      <label for="bid-amount" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Bid Amount</label>
                      <div class="mt-1 relative rounded-md shadow-sm">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <span class="text-gray-500 dark:text-gray-400 sm:text-sm">$</span>
                        </div>
                        <input
                          type="number"
                          id="bid-amount"
                          v-model="editBidForm.amount"
                          min="0"
                          step="0.01"
                          class="focus:ring-green-500 focus:border-green-500 block w-full pl-7 pr-12 sm:text-sm border-gray-300 dark:border-gray-700 rounded-md dark:bg-gray-800 dark:text-white"
                          placeholder="0.00"
                        >
                        <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                          <span class="text-gray-500 dark:text-gray-400 sm:text-sm">{{ getEditBidUnit() }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="bg-gray-50 dark:bg-gray-900 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button 
                type="button" 
                class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-gray-900 sm:ml-3 sm:w-auto sm:text-sm"
                @click="saveCampaignBid"
              >
                Save Changes
              </button>
              <button 
                type="button" 
                class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-800 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-gray-900 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                @click="showEditBidModal = false"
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
import { ref, computed, onMounted } from 'vue'

// Tabs
const tabs = [
  { id: 'overview', name: 'Bid Strategy Overview', icon: 'fas fa-chart-pie' },
  { id: 'campaigns', name: 'Campaign Bidding', icon: 'fas fa-bullseye' },
  { id: 'simulator', name: 'Bid Simulator', icon: 'fas fa-calculator' }
]
const activeTab = ref('overview')

// Platforms
const platforms = [
  { id: 'google', name: 'Google Ads', icon: 'fab fa-google', color: 'text-blue-500' },
  { id: 'facebook', name: 'Facebook Ads', icon: 'fab fa-facebook', color: 'text-indigo-500' },
  { id: 'instagram', name: 'Instagram Ads', icon: 'fab fa-instagram', color: 'text-pink-500' },
  { id: 'linkedin', name: 'LinkedIn Ads', icon: 'fab fa-linkedin', color: 'text-blue-700' },
  { id: 'twitter', name: 'Twitter Ads', icon: 'fab fa-twitter', color: 'text-blue-400' },
  { id: 'tiktok', name: 'TikTok Ads', icon: 'fab fa-tiktok', color: 'text-black dark:text-white' }
]

// Filters
const selectedPlatform = ref('all')
const selectedCampaignType = ref('all')
const selectedTimePeriod = ref('30d')
const campaignFilter = ref('all')
const campaignPerformanceFilter = ref('all')
const campaignSearchQuery = ref('')

// Bid Strategies
const bidStrategies = ref([
  {
    id: 1,
    name: 'Manual CPC',
    description: 'Set bids manually for each campaign or ad group',
    icon: 'fas fa-hand-pointer',
    color: 'blue',
    active: true,
    campaignsCount: 12,
    performance: 5.2,
    metrics: {
      cpc: 0.85,
      ctr: 0.032,
      convRate: 0.025,
      roas: 3.2
    }
  },
  {
    id: 2,
    name: 'Target CPA',
    description: 'Automatically set bids to get as many conversions as possible at your target cost per acquisition',
    icon: 'fas fa-bullseye',
    color: 'green',
    active: true,
    campaignsCount: 8,
    performance: 12.7,
    metrics: {
      cpc: 1.25,
      ctr: 0.028,
      convRate: 0.035,
      roas: 4.1
    }
  },
  {
    id: 3,
    name: 'Target ROAS',
    description: 'Automatically set bids to maximize conversion value while targeting a specific return on ad spend',
    icon: 'fas fa-chart-line',
    color: 'purple',
    active: true,
    campaignsCount: 5,
    performance: 8.3,
    metrics: {
      cpc: 1.45,
      ctr: 0.025,
      convRate: 0.032,
      roas: 5.2
    }
  },
  {
    id: 4,
    name: 'Maximize Conversions',
    description: 'Automatically set bids to get the most conversions within your budget',
    icon: 'fas fa-trophy',
    color: 'orange',
    active: false,
    campaignsCount: 3,
    performance: -2.1,
    metrics: {
      cpc: 1.65,
      ctr: 0.022,
      convRate: 0.018,
      roas: 2.8
    }
  },
  {
    id: 5,
    name: 'Maximize Clicks',
    description: 'Automatically set bids to get the most clicks within your budget',
    icon: 'fas fa-mouse-pointer',
    color: 'red',
    active: false,
    campaignsCount: 2,
    performance: -4.5,
    metrics: {
      cpc: 0.55,
      ctr: 0.042,
      convRate: 0.012,
      roas: 1.9
    }
  },
  {
    id: 6,
    name: 'Enhanced CPC',
    description: 'Automatically adjust your manual bids to maximize conversions',
    icon: 'fas fa-bolt',
    color: 'indigo',
    active: true,
    campaignsCount: 7,
    performance: 3.8,
    metrics: {
      cpc: 0.95,
      ctr: 0.029,
      convRate: 0.022,
      roas: 3.5
    }
  }
])

// Campaigns
const campaigns = ref([
  {
    id: 1,
    name: 'Summer Sale 2023',
    objective: 'Conversions',
    platform: 'facebook',
    bidType: 'auto',
    bidStrategy: 'Target CPA',
    currentBid: 12.50,
    performanceStatus: 'performing',
    performanceMetrics: {
      ctr: 0.028,
      convRate: 0.032,
      cpa: 15.20,
      roas: 3.8
    },
    recommendation: {
      type: 'maintain',
      text: 'Maintain current bid'
    }
  },
  {
    id: 2,
    name: 'Brand Awareness Campaign',
    objective: 'Awareness',
    platform: 'google',
    bidType: 'manual',
    bidStrategy: 'Manual CPC',
    currentBid: 0.75,
    performanceStatus: 'underperforming',
    performanceMetrics: {
      ctr: 0.018,
      convRate: 0.008,
      cpa: 28.50,
      roas: 1.2
    },
    recommendation: {
      type: 'increase',
      text: 'Increase bid by 20%'
    }
  },
  {
    id: 3,
    name: 'Retargeting Campaign',
    objective: 'Conversions',
    platform: 'google',
    bidType: 'auto',
    bidStrategy: 'Target ROAS',
    currentBid: 4.00,
    performanceStatus: 'overperforming',
    performanceMetrics: {
      ctr: 0.042,
      convRate: 0.055,
      cpa: 12.80,
      roas: 6.2
    },
    recommendation: {
      type: 'increase',
      text: 'Increase budget by 30%'
    }
  },
  {
    id: 4,
    name: 'New Product Launch',
    objective: 'Consideration',
    platform: 'instagram',
    bidType: 'auto',
    bidStrategy: 'Maximize Conversions',
    currentBid: 0.00,
    performanceStatus: 'performing',
    performanceMetrics: {
      ctr: 0.032,
      convRate: 0.022,
      cpa: 18.50,
      roas: 2.8
    },
    recommendation: {
      type: 'maintain',
      text: 'Maintain current strategy'
    }
  },
  {
    id: 5,
    name: 'B2B Lead Generation',
    objective: 'Conversions',
    platform: 'linkedin',
    bidType: 'manual',
    bidStrategy: 'Enhanced CPC',
    currentBid: 3.25,
    performanceStatus: 'underperforming',
    performanceMetrics: {
      ctr: 0.015,
      convRate: 0.012,
      cpa: 85.20,
      roas: 1.5
    },
    recommendation: {
      type: 'decrease',
      text: 'Decrease bid by 15%'
    }
  },
  {
    id: 6,
    name: 'App Install Campaign',
    objective: 'Conversions',
    platform: 'tiktok',
    bidType: 'auto',
    bidStrategy: 'Target CPA',
    currentBid: 4.50,
    performanceStatus: 'overperforming',
    performanceMetrics: {
      ctr: 0.038,
      convRate: 0.042,
      cpa: 3.80,
      roas: 5.2
    },
    recommendation: {
      type: 'increase',
      text: 'Increase target CPA by 25%'
    }
  },
  {
    id: 7,
    name: 'Competitor Keywords',
    objective: 'Consideration',
    platform: 'google',
    bidType: 'manual',
    bidStrategy: 'Manual CPC',
    currentBid: 2.15,
    performanceStatus: 'performing',
    performanceMetrics: {
      ctr: 0.022,
      convRate: 0.018,
      cpa: 22.50,
      roas: 2.2
    },
    recommendation: {
      type: 'maintain',
      text: 'Maintain current bid'
    }
  }
])

// Filtered campaigns
const filteredCampaigns = computed(() => {
  return campaigns.value.filter(campaign => {
    // Filter by bid type
    if (campaignFilter.value !== 'all' && campaign.bidType !== campaignFilter.value) {
      return false
    }
    
    // Filter by performance status
    if (campaignPerformanceFilter.value !== 'all' && campaign.performanceStatus !== campaignPerformanceFilter.value) {
      return false
    }
    
    // Filter by search query
    if (campaignSearchQuery.value && !campaign.name.toLowerCase().includes(campaignSearchQuery.value.toLowerCase())) {
      return false
    }
    
    return true
  })
})

// Platform helpers
const getPlatformIcon = (platformId) => {
  const platform = platforms.find(p => p.id === platformId)
  return platform ? platform.icon : 'fas fa-ad'
}

const getPlatformColor = (platformId) => {
  const platform = platforms.find(p => p.id === platformId)
  return platform ? platform.color : 'text-gray-500'
}

const getPlatformName = (platformId) => {
  const platform = platforms.find(p => p.id === platformId)
  return platform ? platform.name : 'Unknown Platform'
}

// Bid helpers
const getBidUnit = (campaign) => {
  if (!campaign) return ''
  
  if (campaign.bidStrategy === 'Target CPA') {
    return 'per acquisition'
  } else if (campaign.bidStrategy === 'Target ROAS') {
    return 'ROAS'
  } else {
    return 'per click'
  }
}

const getBidType = (campaign) => {
  if (!campaign) return ''
  
  if (campaign.bidType === 'auto') {
    return 'Automated bidding'
  } else {
    return 'Manual bidding'
  }
}

// Performance helpers
const getPerformanceStatusColor = (status) => {
  switch (status) {
    case 'overperforming':
      return 'bg-green-500'
    case 'performing':
      return 'bg-blue-500'
    case 'underperforming':
      return 'bg-red-500'
    default:
      return 'bg-gray-500'
  }
}

const getPerformanceLabel = (campaign) => {
  if (!campaign) return ''
  
  switch (campaign.performanceStatus) {
    case 'overperforming':
      return `Exceeding goals (ROAS: ${campaign.performanceMetrics.roas.toFixed(1)}x)`
    case 'performing':
      return `Meeting goals (ROAS: ${campaign.performanceMetrics.roas.toFixed(1)}x)`
    case 'underperforming':
      return `Below goals (ROAS: ${campaign.performanceMetrics.roas.toFixed(1)}x)`
    default:
      return 'No data available'
  }
}

const getRecommendationIcon = (type) => {
  switch (type) {
    case 'increase':
      return 'fas fa-arrow-up'
    case 'decrease':
      return 'fas fa-arrow-down'
    case 'maintain':
      return 'fas fa-equals'
    default:
      return 'fas fa-question-circle'
  }
}

// Strategy actions
const viewStrategyDetails = (strategy) => {
  // In a real app, this would show detailed strategy information
  console.log('View strategy details:', strategy)
}

const toggleStrategyStatus = (strategy) => {
  strategy.active = !strategy.active
}

const refreshBidData = () => {
  // In a real app, this would refresh data from the API
  console.log('Refreshing bid data...')
}

// Campaign bid editing
const showEditBidModal = ref(false)
const selectedCampaign = ref(null)
const editBidForm = ref({
  strategy: '',
  amount: 0
})

const editCampaignBid = (campaign) => {
  selectedCampaign.value = campaign
  editBidForm.value.strategy = campaign.bidStrategy.toLowerCase().replace(' ', '-')
  editBidForm.value.amount = campaign.currentBid
  showEditBidModal.value = true
}

const saveCampaignBid = () => {
  if (selectedCampaign.value) {
    // In a real app, this would save to the API
    selectedCampaign.value.bidStrategy = editBidForm.value.strategy
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
    selectedCampaign.value.currentBid = parseFloat(editBidForm.value.amount)
    selectedCampaign.value.bidType = ['manual-cpc', 'enhanced-cpc'].includes(editBidForm.value.strategy) ? 'manual' : 'auto'
  }
  showEditBidModal.value = false
}

const getEditBidUnit = () => {
  if (!editBidForm.value.strategy) return ''
  
  if (editBidForm.value.strategy === 'target-cpa') {
    return 'per acquisition'
  } else if (editBidForm.value.strategy === 'target-roas') {
    return 'ROAS'
  } else {
    return 'per click'
  }
}

const applyRecommendation = (campaign) => {
  if (campaign.recommendation.type === 'maintain') return
  
  // In a real app, this would apply the recommendation via API
  if (campaign.recommendation.type === 'increase') {
    const percentage = parseInt(campaign.recommendation.text.match(/\d+/)[0]) / 100
    campaign.currentBid = parseFloat((campaign.currentBid * (1 + percentage)).toFixed(2))
  } else if (campaign.recommendation.type === 'decrease') {
    const percentage = parseInt(campaign.recommendation.text.match(/\d+/)[0]) / 100
    campaign.currentBid = parseFloat((campaign.currentBid * (1 - percentage)).toFixed(2))
  }
  
  // Update recommendation
  campaign.recommendation = {
    type: 'maintain',
    text: 'Maintain current bid'
  }
}

const resetCampaignFilters = () => {
  campaignFilter.value = 'all'
  campaignPerformanceFilter.value = 'all'
  campaignSearchQuery.value = ''
}

// Bid Simulator
const simulator = ref({
  campaignId: 1,
  bidStrategy: 'manual-cpc',
  bidAmount: 0,
  resultsVisible: false,
  results: {
    clicks: 0,
    clicksChange: 0,
    conversions: 0,
    conversionsChange: 0,
    cost: 0,
    costChange: 0,
    roas: 0,
    roasChange: 0,
    recommended: false,
    recommendation: ''
  }
})

const updateSimulatorCampaign = () => {
  const campaign = campaigns.value.find(c => c.id === simulator.value.campaignId)
  if (campaign) {
    simulator.value.bidStrategy = campaign.bidStrategy.toLowerCase().replace(' ', '-')
    simulator.value.bidAmount = campaign.currentBid
  }
}

const getSimulatorBidUnit = () => {
  if (simulator.value.bidStrategy === 'target-cpa') {
    return 'per acquisition'
  } else if (simulator.value.bidStrategy === 'target-roas') {
    return 'ROAS'
  } else {
    return 'per click'
  }
}

const runSimulation = () => {
  const campaign = campaigns.value.find(c => c.id === simulator.value.campaignId)
  if (!campaign) return
  
  // In a real app, this would call an API to get simulation results
  // Here we're generating mock results
  const currentBid = campaign.currentBid
  const newBid = parseFloat(simulator.value.bidAmount)
  const bidDiff = newBid - currentBid
  const bidPercentChange = currentBid > 0 ? (bidDiff / currentBid) * 100 : 0
  
  // Generate simulated results based on bid changes
  let clicksChange, conversionsChange, costChange, roasChange
  
  if (simulator.value.bidStrategy === 'manual-cpc' || simulator.value.bidStrategy === 'enhanced-cpc') {
    // For CPC bidding, higher bids generally mean more clicks but higher costs
    clicksChange = bidPercentChange * 0.7 // Clicks don't increase linearly with bid
    costChange = bidPercentChange * 1.2 // Cost increases faster than bid
    conversionsChange = clicksChange * 0.8 // Conversions increase with clicks but at diminishing returns
    roasChange = -costChange * 0.5 + conversionsChange * 0.5 // ROAS is affected by both cost and conversions
  } else if (simulator.value.bidStrategy === 'target-cpa') {
    // For CPA bidding, higher target CPA means more conversions but potentially higher cost
    clicksChange = bidPercentChange * 0.5
    conversionsChange = bidPercentChange * 0.9
    costChange = bidPercentChange * 0.8
    roasChange = conversionsChange * 0.6 - costChange * 0.4
  } else if (simulator.value.bidStrategy === 'target-roas') {
    // For ROAS bidding, higher target ROAS means more selective bidding
    clicksChange = -bidPercentChange * 0.3
    conversionsChange = -bidPercentChange * 0.1
    costChange = -bidPercentChange * 0.5
    roasChange = bidPercentChange * 0.9
  } else {
    // For maximize conversions/clicks, there's no direct bid amount
    clicksChange = 15
    conversionsChange = 12
    costChange = 18
    roasChange = -3
  }
  
  // Calculate absolute values
  const baseClicks = Math.round(campaign.performanceMetrics.ctr * 10000) // Assuming 10,000 impressions
  const baseConversions = Math.round(baseClicks * campaign.performanceMetrics.convRate)
  const baseCost = parseFloat((baseClicks * campaign.currentBid).toFixed(2))
  const baseRoas = campaign.performanceMetrics.roas
  
  simulator.value.results = {
    clicks: Math.round(baseClicks * (1 + clicksChange / 100)),
    clicksChange: Math.round(clicksChange),
    conversions: Math.round(baseConversions * (1 + conversionsChange / 100)),
    conversionsChange: Math.round(conversionsChange),
    cost: parseFloat((baseCost * (1 + costChange / 100)).toFixed(2)),
    costChange: Math.round(costChange),
    roas: parseFloat((baseRoas * (1 + roasChange / 100)).toFixed(2)),
    roasChange: Math.round(roasChange),
    recommended: roasChange > 0,
    recommendation: generateRecommendation(roasChange, simulator.value.bidStrategy)
  }
  
  simulator.value.resultsVisible = true
}

const generateRecommendation = (roasChange, strategy) => {
  if (roasChange > 5) {
    return `This ${formatBidStrategy(strategy)} is highly recommended as it's projected to significantly improve your ROAS by approximately ${Math.round(roasChange)}%.`
  } else if (roasChange > 0) {
    return `This ${formatBidStrategy(strategy)} is projected to slightly improve your ROAS by approximately ${Math.round(roasChange)}%.`
  } else if (roasChange > -5) {
    return `This ${formatBidStrategy(strategy)} is projected to slightly decrease your ROAS by approximately ${Math.abs(Math.round(roasChange))}%. Consider testing with a smaller adjustment.`
  } else {
    return `This ${formatBidStrategy(strategy)} is not recommended as it's projected to significantly decrease your ROAS by approximately ${Math.abs(Math.round(roasChange))}%.`
  }
}

const formatBidStrategy = (strategy) => {
  return strategy
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
    .replace('Cpc', 'CPC')
    .replace('Cpa', 'CPA')
    .replace('Roas', 'ROAS')
}

const applySimulation = () => {
  const campaign = campaigns.value.find(c => c.id === simulator.value.campaignId)
  if (!campaign) return
  
  // Apply the simulated changes to the campaign
  campaign.bidStrategy = formatBidStrategy(simulator.value.bidStrategy)
  campaign.currentBid = parseFloat(simulator.value.bidAmount)
  campaign.bidType = ['manual-cpc', 'enhanced-cpc'].includes(simulator.value.bidStrategy) ? 'manual' : 'auto'
  
  // Update recommendation based on simulation results
  if (simulator.value.results.roasChange > 0) {
    campaign.recommendation = {
      type: 'maintain',
      text: 'Maintain current bid'
    }
  } else {
    campaign.recommendation = {
      type: simulator.value.results.roasChange < 0 ? 'increase' : 'decrease',
      text: `${simulator.value.results.roasChange < 0 ? 'Increase' : 'Decrease'} bid by ${Math.abs(Math.round(simulator.value.results.roasChange / 2))}%`
    }
  }
  
  simulator.value.resultsVisible = false
}

// Initialize
onMounted(() => {
  updateSimulatorCampaign()
})


