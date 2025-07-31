<template>
  <div class="ab-testing-tool bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
    <!-- Header -->
    <div class="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
        <i class="fas fa-flask text-purple-500 mr-2"></i>
        A/B Testing Tool
      </h3>
      <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
        Create, manage, and analyze A/B tests for your campaigns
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
                ? 'border-purple-500 text-purple-600 dark:text-purple-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:border-gray-600'
            ]"
          >
            <i :class="[tab.icon, 'mr-1']"></i>
            {{ tab.name }}
          </button>
        </nav>
      </div>

      <!-- Active Tests Tab -->
      <div v-if="activeTab === 'active'" class="py-4">
        <!-- Filter Controls -->
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div class="flex flex-wrap items-center gap-3">
            <!-- Campaign Selector -->
            <select
              v-model="selectedCampaign"
              class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
            >
              <option value="all">All Campaigns</option>
              <option v-for="campaign in campaigns" :key="campaign.id" :value="campaign.id">{{ campaign.name }}</option>
            </select>
            
            <!-- Platform Filter -->
            <select
              v-model="selectedPlatform"
              class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
            >
              <option value="all">All Platforms</option>
              <option v-for="platform in platforms" :key="platform.id" :value="platform.id">{{ platform.name }}</option>
            </select>
            
            <!-- Test Type Filter -->
            <select
              v-model="selectedTestType"
              class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
            >
              <option value="all">All Test Types</option>
              <option v-for="type in testTypes" :key="type.id" :value="type.id">{{ type.name }}</option>
            </select>
          </div>
          
          <!-- Create New Test Button -->
          <button 
            @click="showNewTestModal = true"
            class="inline-flex items-center px-3 py-1.5 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-800"
          >
            <i class="fas fa-plus mr-1"></i>
            Create New Test
          </button>
        </div>

        <!-- Active Tests List -->
        <div v-if="filteredActiveTests.length > 0" class="space-y-4">
          <div 
            v-for="test in filteredActiveTests" 
            :key="test.id"
            class="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden"
          >
            <!-- Test Header -->
            <div class="bg-gray-50 dark:bg-gray-900 px-4 py-3 flex items-center justify-between">
              <div>
                <h4 class="text-sm font-medium text-gray-900 dark:text-white flex items-center">
                  {{ test.name }}
                  <span 
                    :class="[
                      'ml-2 px-2 py-0.5 text-xs rounded-full',
                      test.status === 'running' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 
                      test.status === 'scheduled' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' : 
                      'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                    ]"
                  >
                    {{ capitalize(test.status) }}
                  </span>
                </h4>
                <div class="mt-1 flex items-center text-xs text-gray-500 dark:text-gray-400">
                  <span class="mr-3">{{ test.campaign }}</span>
                  <span class="mr-3">{{ test.platform }}</span>
                  <span>{{ test.testType }}</span>
                </div>
              </div>
              <div class="flex items-center space-x-2">
                <button 
                  v-if="test.status === 'running'"
                  class="text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                  <i class="fas fa-pause mr-1"></i>
                  Pause
                </button>
                <button 
                  v-if="test.status === 'paused'"
                  class="text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                  <i class="fas fa-play mr-1"></i>
                  Resume
                </button>
                <button 
                  class="text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                  <i class="fas fa-cog mr-1"></i>
                  Settings
                </button>
                <button 
                  class="text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                  <i class="fas fa-chart-bar mr-1"></i>
                  Results
                </button>
              </div>
            </div>
            
            <!-- Test Content -->
            <div class="p-4">
              <!-- Test Progress -->
              <div class="mb-4">
                <div class="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                  <span>Progress: {{ test.progress }}%</span>
                  <span>{{ test.daysRemaining }} days remaining</span>
                </div>
                <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    class="bg-purple-600 h-2 rounded-full" 
                    :style="{ width: `${test.progress}%` }"
                  ></div>
                </div>
              </div>
              
              <!-- Test Variants -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div 
                  v-for="(variant, index) in test.variants" 
                  :key="index"
                  class="border border-gray-200 dark:border-gray-700 rounded-lg p-3"
                >
                  <div class="flex items-center justify-between mb-2">
                    <h5 class="text-sm font-medium text-gray-800 dark:text-white">{{ variant.name }}</h5>
                    <span class="text-xs text-gray-500 dark:text-gray-400">{{ variant.traffic }}% traffic</span>
                  </div>
                  
                  <!-- Variant Preview -->
                  <div class="bg-gray-100 dark:bg-gray-900 rounded-lg p-2 mb-3">
                    <div class="text-xs text-gray-500 dark:text-gray-400 mb-1">Preview:</div>
                    <div class="text-sm text-gray-800 dark:text-white">
                      <div v-if="test.testType === 'Ad Creative'" class="flex items-center">
                        <img :src="variant.previewImage" alt="Ad Preview" class="h-12 w-12 object-cover rounded mr-2">
                        <div>
                          <div class="font-medium">{{ variant.headline }}</div>
                          <div class="text-xs">{{ variant.description }}</div>
                        </div>
                      </div>
                      <div v-else-if="test.testType === 'Audience Targeting'">
                        <div class="text-xs">{{ variant.targetingDescription }}</div>
                      </div>
                      <div v-else-if="test.testType === 'Bidding Strategy'">
                        <div class="text-xs">{{ variant.biddingDescription }}</div>
                      </div>
                      <div v-else>
                        <div class="text-xs">{{ variant.description }}</div>
                      </div>
                    </div>
                  </div>
                  
                  <!-- Variant Performance -->
                  <div class="grid grid-cols-2 gap-2 text-xs">
                    <div class="bg-gray-50 dark:bg-gray-800 p-2 rounded">
                      <div class="text-gray-500 dark:text-gray-400">Impressions</div>
                      <div class="font-medium text-gray-900 dark:text-white">{{ formatNumber(variant.impressions) }}</div>
                    </div>
                    <div class="bg-gray-50 dark:bg-gray-800 p-2 rounded">
                      <div class="text-gray-500 dark:text-gray-400">Clicks</div>
                      <div class="font-medium text-gray-900 dark:text-white">{{ formatNumber(variant.clicks) }}</div>
                    </div>
                    <div class="bg-gray-50 dark:bg-gray-800 p-2 rounded">
                      <div class="text-gray-500 dark:text-gray-400">CTR</div>
                      <div class="font-medium text-gray-900 dark:text-white">{{ (variant.clicks / variant.impressions * 100).toFixed(2) }}%</div>
                    </div>
                    <div class="bg-gray-50 dark:bg-gray-800 p-2 rounded">
                      <div class="text-gray-500 dark:text-gray-400">Conv. Rate</div>
                      <div class="font-medium text-gray-900 dark:text-white">{{ (variant.conversions / variant.clicks * 100).toFixed(2) }}%</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Statistical Significance -->
              <div class="mt-4 p-3 rounded-lg" :class="getSignificanceClass(test.significance)">
                <div class="flex items-start">
                  <i :class="[getSignificanceIcon(test.significance), 'mt-0.5 text-lg']"></i>
                  <div class="ml-2">
                    <h5 class="text-sm font-medium">{{ getSignificanceTitle(test.significance) }}</h5>
                    <p class="mt-1 text-xs">{{ test.significanceMessage }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- No Tests Message -->
        <div v-else class="py-12 text-center">
          <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
            <i class="fas fa-flask text-gray-400 text-2xl"></i>
          </div>
          <h3 class="text-sm font-medium text-gray-900 dark:text-white">No active tests</h3>
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Get started by creating your first A/B test</p>
          <div class="mt-4">
            <button 
              @click="showNewTestModal = true"
              class="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-800"
            >
              <i class="fas fa-plus mr-1"></i>
              Create New Test
            </button>
          </div>
        </div>
      </div>

      <!-- Completed Tests Tab -->
      <div v-if="activeTab === 'completed'" class="py-4">
        <!-- Filter Controls -->
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div class="flex flex-wrap items-center gap-3">
            <!-- Campaign Selector -->
            <select
              v-model="selectedCampaign"
              class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
            >
              <option value="all">All Campaigns</option>
              <option v-for="campaign in campaigns" :key="campaign.id" :value="campaign.id">{{ campaign.name }}</option>
            </select>
            
            <!-- Platform Filter -->
            <select
              v-model="selectedPlatform"
              class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
            >
              <option value="all">All Platforms</option>
              <option v-for="platform in platforms" :key="platform.id" :value="platform.id">{{ platform.name }}</option>
            </select>
            
            <!-- Test Type Filter -->
            <select
              v-model="selectedTestType"
              class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
            >
              <option value="all">All Test Types</option>
              <option v-for="type in testTypes" :key="type.id" :value="type.id">{{ type.name }}</option>
            </select>
          </div>
          
          <!-- Sort By -->
          <select
            v-model="sortBy"
            class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
          >
            <option value="date">Sort by Date</option>
            <option value="name">Sort by Name</option>
            <option value="improvement">Sort by Improvement</option>
          </select>
        </div>

        <!-- Completed Tests List -->
        <div class="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
          <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead class="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Test Name</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Campaign</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Platform</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Test Type</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Duration</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Winner</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Improvement</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Confidence</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              <tr v-for="test in filteredCompletedTests" :key="test.id">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{{ test.name }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{{ test.campaign }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{{ test.platform }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{{ test.testType }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{{ test.duration }} days</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ test.winner }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    :class="[
                      'px-2 inline-flex text-xs leading-5 font-semibold rounded-full',
                      test.improvement > 0 ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 
                      test.improvement === 0 ? 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200' : 
                      'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    ]"
                  >
                    {{ test.improvement > 0 ? '+' : '' }}{{ test.improvement }}%
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{{ test.confidence }}%</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  <button class="text-purple-600 hover:text-purple-900 dark:text-purple-400 dark:hover:text-purple-300">
                    <i class="fas fa-chart-bar"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Create Test Tab -->
      <div v-if="activeTab === 'create'" class="py-4">
        <div class="max-w-3xl mx-auto">
          <h4 class="text-lg font-medium text-gray-900 dark:text-white mb-4">Create New A/B Test</h4>
          
          <!-- Test Setup Form -->
          <div class="space-y-6">
            <!-- Basic Information -->
            <div class="bg-white dark:bg-gray-800 shadow overflow-hidden rounded-lg">
              <div class="px-4 py-5 sm:p-6">
                <h5 class="text-md font-medium text-gray-900 dark:text-white mb-4">Basic Information</h5>
                <div class="grid grid-cols-1 gap-4">
                  <div>
                    <label for="test-name" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Test Name</label>
                    <input 
                      type="text" 
                      id="test-name" 
                      v-model="newTest.name"
                      class="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                      placeholder="Enter a descriptive name for your test"
                    >
                  </div>
                  <div>
                    <label for="test-description" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                    <textarea 
                      id="test-description" 
                      v-model="newTest.description"
                      rows="3"
                      class="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                      placeholder="Describe the purpose of this test"
                    ></textarea>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label for="test-campaign" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Campaign</label>
                      <select 
                        id="test-campaign" 
                        v-model="newTest.campaignId"
                        class="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                      >
                        <option value="">Select a campaign</option>
                        <option v-for="campaign in campaigns" :key="campaign.id" :value="campaign.id">{{ campaign.name }}</option>
                      </select>
                    </div>
                    <div>
                      <label for="test-platform" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Platform</label>
                      <select 
                        id="test-platform" 
                        v-model="newTest.platformId"
                        class="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                      >
                        <option value="">Select a platform</option>
                        <option v-for="platform in platforms" :key="platform.id" :value="platform.id">{{ platform.name }}</option>
                      </select>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label for="test-type" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Test Type</label>
                      <select 
                        id="test-type" 
                        v-model="newTest.testTypeId"
                        class="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                      >
                        <option value="">Select test type</option>
                        <option v-for="type in testTypes" :key="type.id" :value="type.id">{{ type.name }}</option>
                      </select>
                    </div>
                    <div>
                      <label for="test-goal" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Primary Goal</label>
                      <select 
                        id="test-goal" 
                        v-model="newTest.goalId"
                        class="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                      >
                        <option value="">Select primary goal</option>
                        <option v-for="goal in testGoals" :key="goal.id" :value="goal.id">{{ goal.name }}</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Test Configuration -->
            <div class="bg-white dark:bg-gray-800 shadow overflow-hidden rounded-lg">
              <div class="px-4 py-5 sm:p-6">
                <h5 class="text-md font-medium text-gray-900 dark:text-white mb-4">Test Configuration</h5>
                <div class="grid grid-cols-1 gap-4">
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label for="test-start-date" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Start Date</label>
                      <input 
                        type="date" 
                        id="test-start-date" 
                        v-model="newTest.startDate"
                        class="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                      >
                    </div>
                    <div>
                      <label for="test-duration" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Duration (days)</label>
                      <input 
                        type="number" 
                        id="test-duration" 
                        v-model="newTest.duration"
                        min="1"
                        class="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                      >
                    </div>
                  </div>
                  <div>
                    <label for="test-traffic" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Traffic Allocation</label>
                    <div class="mt-1">
                      <input 
                        type="range" 
                        id="test-traffic" 
                        v-model="newTest.trafficAllocation"
                        min="10" 
                        max="100" 
                        step="10"
                        class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                      >
                      <div class="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                        <span>10%</span>
                        <span>50%</span>
                        <span>100%</span>
                      </div>
                    </div>
                    <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">{{ newTest.trafficAllocation }}% of traffic will be included in this test</p>
                  </div>
                  <div>
                    <label for="test-confidence" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Minimum Statistical Confidence</label>
                    <select 
                      id="test-confidence" 
                      v-model="newTest.minConfidence"
                      class="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                    >
                      <option value="90">90% (Recommended)</option>
                      <option value="95">95%</option>
                      <option value="99">99%</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Test Variants -->
            <div class="bg-white dark:bg-gray-800 shadow overflow-hidden rounded-lg">
              <div class="px-4 py-5 sm:p-6">
                <div class="flex items-center justify-between mb-4">
                  <h5 class="text-md font-medium text-gray-900 dark:text-white">Test Variants</h5>
                  <button 
                    @click="addVariant"
                    class="inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded text-purple-700 bg-purple-100 hover:bg-purple-200 dark:bg-purple-900 dark:text-purple-200 dark:hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-800"
                  >
                    <i class="fas fa-plus mr-1"></i>
                    Add Variant
                  </button>
                </div>
                
                <div class="space-y-4">
                  <div 
                    v-for="(variant, index) in newTest.variants" 
                    :key="index"
                    class="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                  >
                    <div class="flex items-center justify-between mb-3">
                      <h6 class="text-sm font-medium text-gray-900 dark:text-white">
                        {{ index === 0 ? 'Control' : `Variant ${index}` }}
                      </h6>
                      <button 
                        v-if="index > 0"
                        @click="removeVariant(index)"
                        class="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                      >
                        <i class="fas fa-trash"></i>
                      </button>
                    </div>
                    
                    <div class="grid grid-cols-1 gap-3">
                      <div>
                        <label :for="`variant-name-${index}`" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                        <input 
                          :id="`variant-name-${index}`" 
                          v-model="variant.name"
                          class="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                          :placeholder="index === 0 ? 'Control' : `Variant ${index}`"
                        >
                      </div>
                      
                      <!-- Ad Creative Test Fields -->
                      <template v-if="newTest.testTypeId === 'ad_creative'">
                        <div>
                          <label :for="`variant-headline-${index}`" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Headline</label>
                          <input 
                            :id="`variant-headline-${index}`" 
                            v-model="variant.headline"
                            class="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                            placeholder="Enter ad headline"
                          >
                        </div>
                        <div>
                          <label :for="`variant-description-${index}`" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                          <textarea 
                            :id="`variant-description-${index}`" 
                            v-model="variant.description"
                            rows="2"
                            class="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                            placeholder="Enter ad description"
                          ></textarea>
                        </div>
                        <div>
                          <label :for="`variant-image-${index}`" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Image URL</label>
                          <input 
                            :id="`variant-image-${index}`" 
                            v-model="variant.imageUrl"
                            class="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                            placeholder="Enter image URL"
                          >
                        </div>
                      </template>
                      
                      <!-- Audience Targeting Test Fields -->
                      <template v-else-if="newTest.testTypeId === 'audience_targeting'">
                        <div>
                          <label :for="`variant-targeting-${index}`" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Targeting Description</label>
                          <textarea 
                            :id="`variant-targeting-${index}`" 
                            v-model="variant.targetingDescription"
                            rows="3"
                            class="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                            placeholder="Describe the audience targeting for this variant"
                          ></textarea>
                        </div>
                      </template>
                      
                      <!-- Bidding Strategy Test Fields -->
                      <template v-else-if="newTest.testTypeId === 'bidding_strategy'">
                        <div>
                          <label :for="`variant-bidding-${index}`" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Bidding Strategy</label>
                          <textarea 
                            :id="`variant-bidding-${index}`" 
                            v-model="variant.biddingDescription"
                            rows="3"
                            class="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                            placeholder="Describe the bidding strategy for this variant"
                          ></textarea>
                        </div>
                      </template>
                      
                      <!-- Generic Test Fields -->
                      <template v-else>
                        <div>
                          <label :for="`variant-description-${index}`" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                          <textarea 
                            :id="`variant-description-${index}`" 
                            v-model="variant.description"
                            rows="3"
                            class="mt-1 block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                            placeholder="Describe this variant"
                          ></textarea>
                        </div>
                      </template>
                      
                      <div>
                        <label :for="`variant-traffic-${index}`" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Traffic Split</label>
                        <div class="mt-1 flex items-center">
                          <input 
                            :id="`variant-traffic-${index}`" 
                            v-model="variant.trafficSplit"
                            type="number"
                            min="1"
                            max="99"
                            class="block w-20 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white sm:text-sm"
                          >
                          <span class="ml-2 text-sm text-gray-500 dark:text-gray-400">%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div class="mt-4">
                  <div class="text-sm text-gray-500 dark:text-gray-400 mb-2">Traffic Split Preview</div>
                  <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 overflow-hidden">
                    <div class="flex h-full">
                      <div 
                        v-for="(variant, index) in newTest.variants" 
                        :key="index"
                        :style="{ width: `${variant.trafficSplit}%` }"
                        :class="[
                          'h-full',
                          index === 0 ? 'bg-blue-500' : 
                          index === 1 ? 'bg-green-500' : 
                          index === 2 ? 'bg-yellow-500' : 
                          index === 3 ? 'bg-red-500' : 
                          'bg-purple-500'
                        ]"
                      ></div>
                    </div>
                  </div>
                  <div class="flex mt-1">
                    <div 
                      v-for="(variant, index) in newTest.variants" 
                      :key="index"
                      :style="{ width: `${variant.trafficSplit}%` }"
                      class="text-xs text-center truncate px-1"
                    >
                      {{ variant.name || (index === 0 ? 'Control' : `Variant ${index}`) }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Form Actions -->
            <div class="flex justify-end space-x-3">
              <button 
                type="button"
                class="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-800"
              >
                Cancel
              </button>
              <button 
                type="button"
                class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-800"
              >
                Create Test
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- New Test Modal -->
      <div v-if="showNewTestModal" class="fixed inset-0 z-10 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
        <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <!-- Background overlay -->
          <div class="fixed inset-0 bg-gray-500 bg-opacity-75 dark:bg-gray-900 dark:bg-opacity-75 transition-opacity" aria-hidden="true"></div>

          <!-- Modal panel -->
          <div class="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
            <div class="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div class="sm:flex sm:items-start">
                <div class="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-purple-100 dark:bg-purple-900 sm:mx-0 sm:h-10 sm:w-10">
                  <i class="fas fa-flask text-purple-600 dark:text-purple-400"></i>
                </div>
                <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                  <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white" id="modal-title">Create New A/B Test</h3>
                  <div class="mt-2">
                    <p class="text-sm text-gray-500 dark:text-gray-400">Choose a test type to get started:</p>
                    <div class="mt-4 grid grid-cols-1 gap-3">
                      <button 
                        v-for="type in testTypes" 
                        :key="type.id"
                        @click="selectTestType(type.id)"
                        class="flex items-center p-3 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        <div class="flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-full bg-purple-100 dark:bg-purple-900">
                          <i :class="[type.icon, 'text-purple-600 dark:text-purple-400']"></i>
                        </div>
                        <div class="ml-4">
                          <h4 class="text-sm font-medium text-gray-900 dark:text-white">{{ type.name }}</h4>
                          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">{{ type.description }}</p>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="bg-gray-50 dark:bg-gray-900 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button 
                type="button" 
                @click="showNewTestModal = false"
                class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-800 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 dark:focus:ring-offset-gray-900 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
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
  { id: 'active', name: 'Active Tests', icon: 'fas fa-play-circle' },
  { id: 'completed', name: 'Completed Tests', icon: 'fas fa-check-circle' },
  { id: 'create', name: 'Create Test', icon: 'fas fa-plus-circle' }
]
const activeTab = ref('active')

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

// Test Types
const testTypes = [
  { 
    id: 'ad_creative', 
    name: 'Ad Creative', 
    icon: 'fas fa-paint-brush',
    description: 'Test different ad creatives, headlines, images, or copy to see which performs better.'
  },
  { 
    id: 'audience_targeting', 
    name: 'Audience Targeting', 
    icon: 'fas fa-users',
    description: 'Test different audience segments to identify which responds best to your ads.'
  },
  { 
    id: 'bidding_strategy', 
    name: 'Bidding Strategy', 
    icon: 'fas fa-hand-holding-usd',
    description: 'Test different bidding strategies to optimize your ad spend and performance.'
  },
  { 
    id: 'landing_page', 
    name: 'Landing Page', 
    icon: 'fas fa-file-alt',
    description: 'Test different landing pages to see which drives better conversion rates.'
  },
  { 
    id: 'ad_placement', 
    name: 'Ad Placement', 
    icon: 'fas fa-map-marker-alt',
    description: 'Test different ad placements to find the most effective locations for your ads.'
  }
]

// Test Goals
const testGoals = [
  { id: 'ctr', name: 'Click-Through Rate (CTR)' },
  { id: 'conversion_rate', name: 'Conversion Rate' },
  { id: 'cpa', name: 'Cost Per Acquisition (CPA)' },
  { id: 'roas', name: 'Return On Ad Spend (ROAS)' },
  { id: 'engagement', name: 'Engagement Rate' }
]

// Filters
const selectedCampaign = ref('all')
const selectedPlatform = ref('all')
const selectedTestType = ref('all')
const sortBy = ref('date')

// Active Tests
const activeTests = [
  {
    id: 1,
    name: 'Summer Sale - Headline Test',
    campaign: 'Summer Sale Promotion',
    platform: 'Facebook',
    testType: 'Ad Creative',
    status: 'running',
    progress: 65,
    daysRemaining: 7,
    significance: 'inconclusive',
    significanceMessage: 'Not enough data yet to determine a winner. Continue running the test.',
    variants: [
      {
        name: 'Original Headline',
        headline: 'Summer Sale - Up to 50% Off',
        description: 'Shop our biggest sale of the season with discounts on all summer items.',
        previewImage: '/assets/ad-previews/summer-sale-1.jpg',
        traffic: 50,
        impressions: 12500,
        clicks: 625,
        conversions: 31
      },
      {
        name: 'New Headline',
        headline: 'Last Chance: Summer Clearance Event',
        description: 'Final days to save up to 50% on all summer essentials. Shop now!',
        previewImage: '/assets/ad-previews/summer-sale-2.jpg',
        traffic: 50,
        impressions: 12300,
        clicks: 738,
        conversions: 44
      }
    ]
  },
  {
    id: 2,
    name: 'Product Launch - Audience Test',
    campaign: 'Product Launch',
    platform: 'Google',
    testType: 'Audience Targeting',
    status: 'running',
    progress: 45,
    daysRemaining: 11,
    significance: 'trending',
    significanceMessage: 'Variant B is trending toward better performance with 82% confidence. Continue running the test to confirm.',
    variants: [
      {
        name: 'Broad Interest Targeting',
        targetingDescription: 'Users interested in technology, gadgets, and innovation',
        traffic: 50,
        impressions: 18700,
        clicks: 748,
        conversions: 22
      },
      {
        name: 'Competitor Audience',
        targetingDescription: 'Users who have shown interest in competitor products',
        traffic: 50,
        impressions: 17900,
        clicks: 805,
        conversions: 31
      }
    ]
  },
  {
    id: 3,
    name: 'Retargeting - Bidding Test',
    campaign: 'Retargeting Campaign',
    platform: 'Facebook',
    testType: 'Bidding Strategy',
    status: 'paused',
    progress: 30,
    daysRemaining: 14,
    significance: 'inconclusive',
    significanceMessage: 'Test paused. Not enough data collected yet to determine a winner.',
    variants: [
      {
        name: 'Cost Per Click (CPC)',
        biddingDescription: 'Manual CPC bidding with $1.50 max CPC',
        traffic: 50,
        impressions: 8500,
        clicks: 340,
        conversions: 17
      },
      {
        name: 'Target CPA',
        biddingDescription: 'Automated bidding with $25 target CPA',
        traffic: 50,
        impressions: 9200,
        clicks: 276,
        conversions: 19
      }
    ]
  },
  {
    id: 4,
    name: 'Holiday Special - Image Test',
    campaign: 'Holiday Special',
    platform: 'Instagram',
    testType: 'Ad Creative',
    status: 'scheduled',
    progress: 0,
    daysRemaining: 30,
    significance: 'not_started',
    significanceMessage: 'Test scheduled to start on November 1st.',
    variants: [
      {
        name: 'Product-focused Image',
        headline: 'Holiday Gift Guide',
        description: 'Find the perfect gift for everyone on your list.',
        previewImage: '/assets/ad-previews/holiday-1.jpg',
        traffic: 50,
        impressions: 0,
        clicks: 0,
        conversions: 0
      },
      {
        name: 'Lifestyle Image',
        headline: 'Holiday Gift Guide',
        description: 'Find the perfect gift for everyone on your list.',
        previewImage: '/assets/ad-previews/holiday-2.jpg',
        traffic: 50,
        impressions: 0,
        clicks: 0,
        conversions: 0
      }
    ]
  }
]

// Completed Tests
const completedTests = [
  {
    id: 101,
    name: 'Spring Collection - Headline Test',
    campaign: 'Spring Collection Launch',
    platform: 'Facebook',
    testType: 'Ad Creative',
    duration: 14,
    winner: 'Variant B',
    improvement: 28,
    confidence: 95
  },
  {
    id: 102,
    name: 'Brand Awareness - Audience Test',
    campaign: 'Brand Awareness Campaign',
    platform: 'Google',
    testType: 'Audience Targeting',
    duration: 21,
    winner: 'Variant A',
    improvement: 12,
    confidence: 92
  },
  {
    id: 103,
    name: 'Product Demo - Video Length Test',
    campaign: 'Product Launch',
    platform: 'YouTube',
    testType: 'Ad Creative',
    duration: 30,
    winner: 'Variant B',
    improvement: 45,
    confidence: 99
  },
  {
    id: 104,
    name: 'Winter Sale - Bidding Strategy Test',
    campaign: 'Winter Sale Promotion',
    platform: 'Facebook',
    testType: 'Bidding Strategy',
    duration: 10,
    winner: 'Variant A',
    improvement: 8,
    confidence: 91
  },
  {
    id: 105,
    name: 'New Customer - Landing Page Test',
    campaign: 'New Customer Acquisition',
    platform: 'Google',
    testType: 'Landing Page',
    duration: 14,
    winner: 'Variant B',
    improvement: 32,
    confidence: 97
  },
  {
    id: 106,
    name: 'Mobile App - Ad Placement Test',
    campaign: 'Mobile App Promotion',
    platform: 'Facebook',
    testType: 'Ad Placement',
    duration: 7,
    winner: 'No Clear Winner',
    improvement: 0,
    confidence: 60
  },
  {
    id: 107,
    name: 'Email Signup - CTA Test',
    campaign: 'Lead Generation',
    platform: 'Instagram',
    testType: 'Ad Creative',
    duration: 14,
    winner: 'Variant A',
    improvement: -5,
    confidence: 90
  }
]

// Filtered Tests
const filteredActiveTests = computed(() => {
  return activeTests.filter(test => {
    const campaignMatch = selectedCampaign.value === 'all' || test.campaign.includes(campaigns.find(c => c.id.toString() === selectedCampaign.value)?.name || '')
    const platformMatch = selectedPlatform.value === 'all' || test.platform.includes(platforms.find(p => p.id === selectedPlatform.value)?.name || '')
    const testTypeMatch = selectedTestType.value === 'all' || test.testType.includes(testTypes.find(t => t.id === selectedTestType.value)?.name || '')
    return campaignMatch && platformMatch && testTypeMatch
  })
})

const filteredCompletedTests = computed(() => {
  let filtered = completedTests.filter(test => {
    const campaignMatch = selectedCampaign.value === 'all' || test.campaign.includes(campaigns.find(c => c.id.toString() === selectedCampaign.value)?.name || '')
    const platformMatch = selectedPlatform.value === 'all' || test.platform.includes(platforms.find(p => p.id === selectedPlatform.value)?.name || '')
    const testTypeMatch = selectedTestType.value === 'all' || test.testType.includes(testTypes.find(t => t.id === selectedTestType.value)?.name || '')
    return campaignMatch && platformMatch && testTypeMatch
  })
  
  // Sort filtered tests
  if (sortBy.value === 'date') {
    filtered.sort((a, b) => b.id - a.id) // Sort by ID (newest first)
  } else if (sortBy.value === 'name') {
    filtered.sort((a, b) => a.name.localeCompare(b.name))
  } else if (sortBy.value === 'improvement') {
    filtered.sort((a, b) => b.improvement - a.improvement)
  }
  
  return filtered
})

// New Test Modal
const showNewTestModal = ref(false)

// New Test Form
const newTest = ref({
  name: '',
  description: '',
  campaignId: '',
  platformId: '',
  testTypeId: '',
  goalId: '',
  startDate: '',
  duration: 14,
  trafficAllocation: 50,
  minConfidence: '95',
  variants: [
    {
      name: 'Control',
      trafficSplit: 50,
      headline: '',
      description: '',
      imageUrl: '',
      targetingDescription: '',
      biddingDescription: ''
    },
    {
      name: 'Variant 1',
      trafficSplit: 50,
      headline: '',
      description: '',
      imageUrl: '',
      targetingDescription: '',
      biddingDescription: ''
    }
  ]
})

// Helper Functions
function selectTestType(typeId) {
  newTest.value.testTypeId = typeId
  showNewTestModal.value = false
  activeTab.value = 'create'
}

function addVariant() {
  if (newTest.value.variants.length < 5) {
    newTest.value.variants.push({
      name: `Variant ${newTest.value.variants.length}`,
      trafficSplit: Math.floor(100 / (newTest.value.variants.length + 1)),
      headline: '',
      description: '',
      imageUrl: '',
      targetingDescription: '',
      biddingDescription: ''
    })
    
    // Redistribute traffic splits
    const splitValue = Math.floor(100 / newTest.value.variants.length)
    newTest.value.variants.forEach(variant => {
      variant.trafficSplit = splitValue
    })
    
    // Adjust for rounding errors
    const totalSplit = newTest.value.variants.reduce((sum, variant) => sum + variant.trafficSplit, 0)
    if (totalSplit < 100) {
      newTest.value.variants[0].trafficSplit += (100 - totalSplit)
    }
  }
}

function removeVariant(index) {
  if (newTest.value.variants.length > 2) {
    newTest.value.variants.splice(index, 1)
    
    // Redistribute traffic splits
    const splitValue = Math.floor(100 / newTest.value.variants.length)
    newTest.value.variants.forEach(variant => {
      variant.trafficSplit = splitValue
    })
    
    // Adjust for rounding errors
    const totalSplit = newTest.value.variants.reduce((sum, variant) => sum + variant.trafficSplit, 0)
    if (totalSplit < 100) {
      newTest.value.variants[0].trafficSplit += (100 - totalSplit)
    }
  }
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

function formatNumber(num) {
  return num.toLocaleString()
}

function getSignificanceClass(significance) {
  switch (significance) {
    case 'significant':
      return 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
    case 'trending':
      return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
    case 'inconclusive':
      return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
    case 'not_started':
      return 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200'
    default:
      return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
  }
}

function getSignificanceIcon(significance) {
  switch (significance) {
    case 'significant':
      return 'fas fa-check-circle text-green-500 dark:text-green-400'
    case 'trending':
      return 'fas fa-arrow-trend-up text-yellow-500 dark:text-yellow-400'
    case 'inconclusive':
      return 'fas fa-question-circle text-gray-500 dark:text-gray-400'
    case 'not_started':
      return 'fas fa-clock text-blue-500 dark:text-blue-400'
    default:
      return 'fas fa-info-circle text-gray-500 dark:text-gray-400'
  }
}

function getSignificanceTitle(significance) {
  switch (significance) {
    case 'significant':
      return 'Statistically Significant Result'
    case 'trending':
      return 'Trending Toward Significance'
    case 'inconclusive':
      return 'Inconclusive Results'
    case 'not_started':
      return 'Test Not Started'
    default:
      return 'Test Status'
  }
}
</script>


