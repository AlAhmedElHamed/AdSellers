<template>
  <div class="competitor-analyzer bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
    <!-- Header -->
    <div class="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
        <i class="fas fa-search text-orange-500 mr-2"></i>
        Competitor Analyzer
      </h3>
      <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
        Monitor and analyze competitor advertising strategies across platforms
      </p>
    </div>

    <!-- Main Content -->
    <div class="p-4">
      <!-- Search and Filters -->
      <div class="mb-6 bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div class="md:col-span-2">
            <label for="competitor-search" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Search Competitors</label>
            <div class="relative">
              <input
                type="text"
                id="competitor-search"
                v-model="searchQuery"
                placeholder="Enter competitor name, domain, or keywords..."
                class="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md leading-5 bg-white dark:bg-gray-800 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:placeholder-gray-400 dark:focus:placeholder-gray-500 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:text-white sm:text-sm"
                @keyup.enter="searchCompetitors"
              >
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i class="fas fa-search text-gray-400"></i>
              </div>
            </div>
          </div>
          
          <div>
            <label for="platform-filter" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Platform</label>
            <select
              id="platform-filter"
              v-model="filters.platform"
              class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
            >
              <option value="all">All Platforms</option>
              <option v-for="platform in platforms" :key="platform.id" :value="platform.id">{{ platform.name }}</option>
            </select>
          </div>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label for="industry-filter" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Industry</label>
            <select
              id="industry-filter"
              v-model="filters.industry"
              class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
            >
              <option value="">All Industries</option>
              <option v-for="industry in industries" :key="industry" :value="industry">{{ industry }}</option>
            </select>
          </div>
          
          <div>
            <label for="ad-type-filter" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Ad Type</label>
            <select
              id="ad-type-filter"
              v-model="filters.adType"
              class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
            >
              <option value="">All Ad Types</option>
              <option value="image">Image</option>
              <option value="video">Video</option>
              <option value="carousel">Carousel</option>
              <option value="text">Text</option>
            </select>
          </div>
          
          <div>
            <label for="date-range-filter" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date Range</label>
            <select
              id="date-range-filter"
              v-model="filters.dateRange"
              class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
            >
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
              <option value="90">Last 90 Days</option>
            </select>
          </div>
          
          <div class="flex items-end">
            <button 
              class="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
              @click="searchCompetitors"
            >
              <i class="fas fa-search mr-1.5"></i>
              Search
            </button>
          </div>
        </div>
      </div>
      
      <!-- Tabs -->
      <div class="mb-6">
        <nav class="flex space-x-8" aria-label="Tabs">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="activeTab = tab.id"
            :class="[
              activeTab === tab.id
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600',
              'whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm'
            ]"
          >
            <i :class="`fas ${tab.icon} mr-1.5`"></i>
            {{ tab.name }}
          </button>
        </nav>
      </div>
      
      <!-- Tab Content -->
      <div class="tab-content">
        <!-- Competitor Overview Tab -->
        <div v-if="activeTab === 'overview'">
          <!-- Competitor Cards -->
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <div 
              v-for="competitor in competitors" 
              :key="competitor.id"
              class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
              @click="selectCompetitor(competitor)"
            >
              <!-- Competitor Header -->
              <div class="p-4 border-b border-gray-200 dark:border-gray-700">
                <div class="flex items-center">
                  <div class="flex-shrink-0 h-12 w-12 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                    <img 
                      v-if="competitor.logo" 
                      :src="competitor.logo" 
                      :alt="competitor.name"
                      class="h-10 w-10 rounded-full object-cover"
                    >
                    <i v-else class="fas fa-building text-gray-400 text-xl"></i>
                  </div>
                  <div class="ml-3">
                    <h4 class="text-sm font-medium text-gray-900 dark:text-white">{{ competitor.name }}</h4>
                    <p class="text-xs text-gray-500 dark:text-gray-400">{{ competitor.domain }}</p>
                  </div>
                </div>
              </div>
              
              <!-- Competitor Stats -->
              <div class="p-4">
                <div class="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p class="text-gray-500 dark:text-gray-400">Active Ads</p>
                    <p class="font-medium text-gray-900 dark:text-white">{{ competitor.stats.activeAds }}</p>
                  </div>
                  <div>
                    <p class="text-gray-500 dark:text-gray-400">Est. Spend</p>
                    <p class="font-medium text-gray-900 dark:text-white">${{ formatNumber(competitor.stats.estimatedSpend) }}</p>
                  </div>
                  <div>
                    <p class="text-gray-500 dark:text-gray-400">Platforms</p>
                    <p class="font-medium text-gray-900 dark:text-white">{{ competitor.stats.platforms }}</p>
                  </div>
                  <div>
                    <p class="text-gray-500 dark:text-gray-400">Last Seen</p>
                    <p class="font-medium text-gray-900 dark:text-white">{{ competitor.stats.lastSeen }}</p>
                  </div>
                </div>
                
                <!-- Activity Indicator -->
                <div class="mt-3 flex items-center">
                  <div 
                    class="w-2 h-2 rounded-full mr-2"
                    :class="getActivityColor(competitor.stats.activityLevel)"
                  ></div>
                  <span 
                    class="text-xs font-medium"
                    :class="getActivityTextColor(competitor.stats.activityLevel)"
                  >
                    {{ getActivityLabel(competitor.stats.activityLevel) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Load More Button -->
          <div v-if="hasMoreCompetitors" class="text-center">
            <button 
              class="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
              @click="loadMoreCompetitors"
            >
              <i class="fas fa-plus mr-1.5"></i>
              Load More
            </button>
          </div>
        </div>
        
        <!-- Ad Library Tab -->
        <div v-if="activeTab === 'ads'">
          <!-- Ad Filters -->
          <div class="mb-4 flex flex-wrap items-center justify-between">
            <div class="flex items-center space-x-4">
              <div>
                <label for="sort-ads" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mr-2">Sort by:</label>
                <select
                  id="sort-ads"
                  v-model="adSortBy"
                  class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white px-3 py-1.5 pr-8"
                >
                  <option value="recent">Most Recent</option>
                  <option value="engagement">Highest Engagement</option>
                  <option value="duration">Longest Running</option>
                </select>
              </div>
              
              <div class="flex items-center space-x-2">
                <button 
                  v-for="viewType in viewTypes" 
                  :key="viewType.id"
                  @click="adViewType = viewType.id"
                  :class="[
                    'p-2 rounded-md',
                    adViewType === viewType.id
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
                      : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                  ]"
                >
                  <i :class="`fas ${viewType.icon}`"></i>
                </button>
              </div>
            </div>
            
            <div class="flex items-center space-x-2">
              <button 
                class="inline-flex items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
                @click="exportAds"
              >
                <i class="fas fa-download mr-1.5"></i>
                Export
              </button>
              <button 
                class="inline-flex items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
                @click="saveToCollection"
              >
                <i class="fas fa-bookmark mr-1.5"></i>
                Save Collection
              </button>
            </div>
          </div>
          
          <!-- Ads Grid/List -->
          <div 
            :class="[
              adViewType === 'grid' 
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' 
                : 'space-y-4'
            ]"
          >
            <div 
              v-for="ad in sortedAds" 
              :key="ad.id"
              :class="[
                'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm overflow-hidden',
                adViewType === 'list' ? 'flex' : ''
              ]"
            >
              <!-- Ad Preview -->
              <div :class="adViewType === 'list' ? 'w-48 flex-shrink-0' : ''">
                <div class="relative bg-gray-100 dark:bg-gray-900 h-48 flex items-center justify-center overflow-hidden">
                  <!-- Image Ad -->
                  <img 
                    v-if="ad.type === 'image'"
                    :src="ad.previewUrl" 
                    :alt="ad.headline"
                    class="w-full h-full object-cover"
                  >
                  
                  <!-- Video Ad -->
                  <div v-else-if="ad.type === 'video'" class="relative w-full h-full">
                    <div class="absolute inset-0 flex items-center justify-center">
                      <i class="fas fa-play-circle text-white text-4xl opacity-80"></i>
                    </div>
                    <img 
                      :src="ad.thumbnailUrl" 
                      :alt="ad.headline"
                      class="w-full h-full object-cover"
                    >
                  </div>
                  
                  <!-- Text Ad -->
                  <div v-else-if="ad.type === 'text'" class="p-4 text-center">
                    <p class="text-gray-900 dark:text-white font-medium text-sm">{{ ad.headline }}</p>
                    <p class="text-gray-500 dark:text-gray-400 text-xs mt-2">{{ ad.description }}</p>
                  </div>
                  
                  <!-- Platform Badge -->
                  <div class="absolute top-2 left-2 px-2 py-1 rounded text-white text-xs font-medium"
                    :class="getPlatformColor(ad.platform)"
                  >
                    {{ getPlatformName(ad.platform) }}
                  </div>
                  
                  <!-- Ad Type Badge -->
                  <div class="absolute top-2 right-2 px-2 py-1 bg-gray-900 bg-opacity-70 rounded text-white text-xs font-medium">
                    {{ formatAdType(ad.type) }}
                  </div>
                </div>
              </div>
              
              <!-- Ad Info -->
              <div class="p-4 flex-1">
                <div class="flex items-start justify-between mb-2">
                  <div class="flex-1">
                    <h5 class="font-medium text-gray-900 dark:text-white text-sm mb-1">{{ ad.headline }}</h5>
                    <p class="text-xs text-gray-500 dark:text-gray-400 mb-2">{{ ad.description }}</p>
                    
                    <!-- Competitor Info -->
                    <div class="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-2">
                      <i class="fas fa-building mr-1"></i>
                      {{ getCompetitorName(ad.competitorId) }}
                    </div>
                  </div>
                  
                  <div class="ml-2 flex space-x-1">
                    <button 
                      class="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                      @click="viewAdDetails(ad)"
                      title="View Details"
                    >
                      <i class="fas fa-eye"></i>
                    </button>
                    <button 
                      class="p-1.5 text-gray-400 hover:text-green-600 dark:hover:text-green-400"
                      @click="saveAd(ad)"
                      title="Save Ad"
                    >
                      <i class="fas fa-bookmark"></i>
                    </button>
                  </div>
                </div>
                
                <!-- Ad Metrics -->
                <div class="grid grid-cols-3 gap-2 text-xs mb-3">
                  <div>
                    <p class="text-gray-500 dark:text-gray-400">Running</p>
                    <p class="font-medium text-gray-900 dark:text-white">{{ ad.metrics.runningDays }} days</p>
                  </div>
                  <div>
                    <p class="text-gray-500 dark:text-gray-400">Est. Reach</p>
                    <p class="font-medium text-gray-900 dark:text-white">{{ formatNumber(ad.metrics.estimatedReach) }}</p>
                  </div>
                  <div>
                    <p class="text-gray-500 dark:text-gray-400">Engagement</p>
                    <p class="font-medium text-gray-900 dark:text-white">{{ ad.metrics.engagementRate }}%</p>
                  </div>
                </div>
                
                <!-- Call to Action -->
                <div v-if="ad.callToAction" class="mb-2">
                  <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                    {{ ad.callToAction }}
                  </span>
                </div>
                
                <!-- Ad Status -->
                <div class="flex items-center justify-between">
                  <div class="flex items-center">
                    <div 
                      class="w-2 h-2 rounded-full mr-2"
                      :class="getAdStatusColor(ad.status)"
                    ></div>
                    <span 
                      class="text-xs font-medium"
                      :class="getAdStatusTextColor(ad.status)"
                    >
                      {{ getAdStatusLabel(ad.status) }}
                    </span>
                  </div>
                  
                  <span class="text-xs text-gray-500 dark:text-gray-400">
                    {{ formatDate(ad.firstSeen) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Load More Ads -->
          <div v-if="hasMoreAds" class="mt-6 text-center">
            <button 
              class="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
              @click="loadMoreAds"
            >
              <i class="fas fa-plus mr-1.5"></i>
              Load More Ads
            </button>
          </div>
        </div>
        
        <!-- Insights Tab -->
        <div v-if="activeTab === 'insights'">
          <!-- Market Trends -->
          <div class="mb-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm">
            <h4 class="text-base font-medium text-gray-900 dark:text-white mb-4">Market Trends</h4>
            
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div v-for="trend in marketTrends" :key="trend.id" class="text-center">
                <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full mb-3"
                  :class="trend.color"
                >
                  <i :class="`fas ${trend.icon} text-white`"></i>
                </div>
                <h5 class="text-sm font-medium text-gray-900 dark:text-white mb-1">{{ trend.title }}</h5>
                <p class="text-xs text-gray-500 dark:text-gray-400">{{ trend.description }}</p>
                <div class="mt-2 flex items-center justify-center">
                  <span 
                    :class="trend.change >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
                    class="text-sm font-medium flex items-center"
                  >
                    <i :class="`fas ${trend.change >= 0 ? 'fa-arrow-up' : 'fa-arrow-down'} mr-1`"></i>
                    {{ Math.abs(trend.change) }}%
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Top Performing Strategies -->
          <div class="mb-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm">
            <h4 class="text-base font-medium text-gray-900 dark:text-white mb-4">Top Performing Strategies</h4>
            
            <div class="space-y-4">
              <div v-for="strategy in topStrategies" :key="strategy.id" class="flex items-start">
                <div class="flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center mr-3"
                  :class="strategy.color"
                >
                  <i :class="`fas ${strategy.icon} text-white`"></i>
                </div>
                <div class="flex-1">
                  <h5 class="text-sm font-medium text-gray-900 dark:text-white">{{ strategy.title }}</h5>
                  <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">{{ strategy.description }}</p>
                  <div class="mt-2 flex items-center space-x-4">
                    <span class="text-xs text-gray-500 dark:text-gray-400">
                      Used by {{ strategy.competitorCount }} competitors
                    </span>
                    <span class="text-xs font-medium text-green-600 dark:text-green-400">
                      +{{ strategy.effectiveness }}% effectiveness
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Competitive Gaps -->
          <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm">
            <h4 class="text-base font-medium text-gray-900 dark:text-white mb-4">Competitive Gaps & Opportunities</h4>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <!-- Opportunities -->
              <div>
                <h5 class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center">
                  <i class="fas fa-lightbulb text-yellow-500 mr-2"></i>
                  Opportunities
                </h5>
                
                <div class="space-y-3">
                  <div v-for="opportunity in opportunities" :key="opportunity.id" class="p-3 bg-yellow-50 dark:bg-yellow-900 dark:bg-opacity-20 rounded-lg">
                    <h6 class="text-sm font-medium text-gray-900 dark:text-white">{{ opportunity.title }}</h6>
                    <p class="text-xs text-gray-600 dark:text-gray-400 mt-1">{{ opportunity.description }}</p>
                    <div class="mt-2 flex items-center">
                      <span class="text-xs font-medium text-yellow-700 dark:text-yellow-400">
                        Potential Impact: {{ opportunity.impact }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Threats -->
              <div>
                <h5 class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center">
                  <i class="fas fa-exclamation-triangle text-red-500 mr-2"></i>
                  Threats
                </h5>
                
                <div class="space-y-3">
                  <div v-for="threat in threats" :key="threat.id" class="p-3 bg-red-50 dark:bg-red-900 dark:bg-opacity-20 rounded-lg">
                    <h6 class="text-sm font-medium text-gray-900 dark:text-white">{{ threat.title }}</h6>
                    <p class="text-xs text-gray-600 dark:text-gray-400 mt-1">{{ threat.description }}</p>
                    <div class="mt-2 flex items-center">
                      <span class="text-xs font-medium text-red-700 dark:text-red-400">
                        Risk Level: {{ threat.riskLevel }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Monitoring Tab -->
        <div v-if="activeTab === 'monitoring'">
          <!-- Alert Settings -->
          <div class="mb-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm">
            <div class="flex items-center justify-between mb-4">
              <h4 class="text-base font-medium text-gray-900 dark:text-white">Alert Settings</h4>
              <button 
                class="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
                @click="showAlertModal = true"
              >
                <i class="fas fa-plus mr-1.5"></i>
                New Alert
              </button>
            </div>
            
            <div class="space-y-3">
              <div v-for="alert in alerts" :key="alert.id" class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                <div class="flex items-center">
                  <div class="flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center mr-3"
                    :class="getAlertTypeColor(alert.type)"
                  >
                    <i :class="`fas ${getAlertTypeIcon(alert.type)} text-white text-sm`"></i>
                  </div>
                  <div>
                    <h5 class="text-sm font-medium text-gray-900 dark:text-white">{{ alert.name }}</h5>
                    <p class="text-xs text-gray-500 dark:text-gray-400">{{ alert.description }}</p>
                  </div>
                </div>
                
                <div class="flex items-center space-x-2">
                  <div class="flex items-center">
                    <input
                      :id="`alert-${alert.id}`"
                      type="checkbox"
                      v-model="alert.enabled"
                      class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-700 rounded"
                    >
                    <label :for="`alert-${alert.id}`" class="ml-2 text-sm text-gray-700 dark:text-gray-300">
                      {{ alert.enabled ? 'Enabled' : 'Disabled' }}
                    </label>
                  </div>
                  
                  <button 
                    class="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                    @click="deleteAlert(alert.id)"
                    title="Delete Alert"
                  >
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Recent Alerts -->
          <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm">
            <h4 class="text-base font-medium text-gray-900 dark:text-white mb-4">Recent Alerts</h4>
            
            <div class="space-y-3">
              <div v-for="recentAlert in recentAlerts" :key="recentAlert.id" class="flex items-start p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                <div class="flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center mr-3"
                  :class="getAlertSeverityColor(recentAlert.severity)"
                >
                  <i :class="`fas ${getAlertSeverityIcon(recentAlert.severity)} text-white text-sm`"></i>
                </div>
                <div class="flex-1">
                  <h5 class="text-sm font-medium text-gray-900 dark:text-white">{{ recentAlert.title }}</h5>
                  <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">{{ recentAlert.message }}</p>
                  <div class="mt-2 flex items-center justify-between">
                    <span class="text-xs text-gray-500 dark:text-gray-400">
                      {{ formatDate(recentAlert.timestamp) }}
                    </span>
                    <button 
                      v-if="!recentAlert.read"
                      class="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                      @click="markAlertAsRead(recentAlert.id)"
                    >
                      Mark as Read
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Empty State -->
            <div v-if="recentAlerts.length === 0" class="text-center py-8">
              <div class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-gray-100 dark:bg-gray-700 mb-4">
                <i class="fas fa-bell text-gray-400 text-2xl"></i>
              </div>
              <h3 class="text-lg font-medium text-gray-900 dark:text-white">No recent alerts</h3>
              <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Set up alerts to monitor competitor activities and market changes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Alert Modal -->
    <div v-if="showAlertModal" class="fixed inset-0 z-10 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <!-- Background overlay -->
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 dark:bg-gray-900 dark:bg-opacity-75 transition-opacity" aria-hidden="true"></div>

        <!-- Modal panel -->
        <div class="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div class="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900 sm:mx-0 sm:h-10 sm:w-10">
                <i class="fas fa-bell text-blue-600 dark:text-blue-400"></i>
              </div>
              <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white" id="modal-title">Create New Alert</h3>
                
                <div class="mt-4 space-y-4">
                  <div>
                    <label for="alert-name" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Alert Name</label>
                    <input
                      type="text"
                      id="alert-name"
                      v-model="newAlert.name"
                      placeholder="Enter alert name..."
                      class="block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white sm:text-sm px-3 py-2"
                    >
                  </div>
                  
                  <div>
                    <label for="alert-type" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Alert Type</label>
                    <select
                      id="alert-type"
                      v-model="newAlert.type"
                      class="block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white sm:text-sm px-3 py-2"
                    >
                      <option value="new_competitor">New Competitor</option>
                      <option value="new_ad">New Ad Launch</option>
                      <option value="budget_change">Budget Change</option>
                      <option value="keyword_bid">Keyword Bid Change</option>
                      <option value="creative_update">Creative Update</option>
                    </select>
                  </div>
                  
                  <div>
                    <label for="alert-description" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                    <textarea
                      id="alert-description"
                      v-model="newAlert.description"
                      rows="3"
                      placeholder="Describe what this alert monitors..."
                      class="block w-full border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white sm:text-sm px-3 py-2"
                    ></textarea>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 dark:bg-gray-900 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button 
              type="button" 
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900 sm:ml-3 sm:w-auto sm:text-sm"
              @click="createAlert"
            >
              Create Alert
            </button>
            <button 
              type="button" 
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-800 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              @click="showAlertModal = false"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CompetitorAnalyzer',
  data() {
    return {
      // Search and filters
      searchQuery: '',
      filters: {
        platform: 'all',
        industry: '',
        adType: '',
        dateRange: '30'
      },
      
      // Tabs
      activeTab: 'overview',
      tabs: [
        { id: 'overview', name: 'Overview', icon: 'fa-chart-bar' },
        { id: 'ads', name: 'Ad Library', icon: 'fa-images' },
        { id: 'insights', name: 'Insights', icon: 'fa-lightbulb' },
        { id: 'monitoring', name: 'Monitoring', icon: 'fa-bell' }
      ],
      
      // Ad view settings
      adSortBy: 'recent',
      adViewType: 'grid',
      viewTypes: [
        { id: 'grid', icon: 'fa-th' },
        { id: 'list', icon: 'fa-list' }
      ],
      
      // Modal states
      showAlertModal: false,
      
      // New alert form
      newAlert: {
        name: '',
        type: 'new_competitor',
        description: ''
      },
      
      // Mock data
      platforms: [
        { id: 'facebook', name: 'Facebook', color: 'bg-blue-600' },
        { id: 'instagram', name: 'Instagram', color: 'bg-pink-600' },
        { id: 'google', name: 'Google Ads', color: 'bg-yellow-600' },
        { id: 'tiktok', name: 'TikTok', color: 'bg-black' },
        { id: 'linkedin', name: 'LinkedIn', color: 'bg-blue-800' }
      ],
      industries: [
        'E-commerce',
        'Technology',
        'Healthcare',
        'Finance',
        'Education',
        'Travel',
        'Food & Beverage',
        'Fashion',
        'Real Estate',
        'Automotive'
      ],
      competitors: [],
      ads: [],
      alerts: [],
      recentAlerts: [],
      marketTrends: [
        {
          id: 1,
          title: 'Video Content',
          description: 'Increased video ad adoption',
          change: 23.5,
          icon: 'fa-video',
          color: 'bg-purple-500'
        },
        {
          id: 2,
          title: 'Mobile Targeting',
          description: 'Mobile-first strategies',
          change: 18.2,
          icon: 'fa-mobile-alt',
          color: 'bg-blue-500'
        },
        {
          id: 3,
          title: 'Personalization',
          description: 'Dynamic ad personalization',
          change: 31.7,
          icon: 'fa-user-cog',
          color: 'bg-green-500'
        },
        {
          id: 4,
          title: 'Automation',
          description: 'AI-driven campaign optimization',
          change: 42.1,
          icon: 'fa-robot',
          color: 'bg-orange-500'
        }
      ],
      topStrategies: [
        {
          id: 1,
          title: 'User-Generated Content',
          description: 'Leveraging customer testimonials and reviews in ad creatives',
          competitorCount: 12,
          effectiveness: 34,
          icon: 'fa-users',
          color: 'bg-blue-500'
        },
        {
          id: 2,
          title: 'Seasonal Campaigns',
          description: 'Timing campaigns around holidays and events',
          competitorCount: 8,
          effectiveness: 28,
          icon: 'fa-calendar',
          color: 'bg-green-500'
        },
        {
          id: 3,
          title: 'Retargeting Funnels',
          description: 'Multi-stage retargeting with progressive messaging',
          competitorCount: 15,
          effectiveness: 45,
          icon: 'fa-funnel-dollar',
          color: 'bg-purple-500'
        }
      ],
      opportunities: [
        {
          id: 1,
          title: 'Untapped Keywords',
          description: 'High-volume keywords with low competition in your industry',
          impact: 'High'
        },
        {
          id: 2,
          title: 'Platform Expansion',
          description: 'Competitors are not active on TikTok - opportunity for early adoption',
          impact: 'Medium'
        },
        {
          id: 3,
          title: 'Creative Formats',
          description: 'Interactive ad formats are underutilized by competitors',
          impact: 'High'
        }
      ],
      threats: [
        {
          id: 1,
          title: 'Increased Competition',
          description: '3 new competitors entered the market this quarter',
          riskLevel: 'Medium'
        },
        {
          id: 2,
          title: 'Budget Wars',
          description: 'Competitors are increasing bids on your top keywords',
          riskLevel: 'High'
        },
        {
          id: 3,
          title: 'Creative Saturation',
          description: 'Similar ad creatives are becoming less effective',
          riskLevel: 'Low'
        }
      ],
      hasMoreCompetitors: true,
      hasMoreAds: true
    };
  },
  
  computed: {
    // Sort ads based on selected criteria
    sortedAds() {
      return [...this.ads].sort((a, b) => {
        switch (this.adSortBy) {
          case 'recent':
            return new Date(b.firstSeen) - new Date(a.firstSeen);
          case 'engagement':
            return b.metrics.engagementRate - a.metrics.engagementRate;
          case 'duration':
            return b.metrics.runningDays - a.metrics.runningDays;
          default:
            return 0;
        }
      });
    }
  },
  
  methods: {
    // Search competitors
    searchCompetitors() {
      // In a real app, this would make an API call
      this.generateMockCompetitors();
      this.generateMockAds();
    },
    
    // Select competitor for detailed view
    selectCompetitor(competitor) {
      // In a real app, this would navigate to competitor details or open a modal
      this.$toast.info(`Viewing details for "${competitor.name}" would be implemented here`);
    },
    
    // Load more competitors
    loadMoreCompetitors() {
      this.generateMockCompetitors(true);
      if (this.competitors.length > 15) {
        this.hasMoreCompetitors = false;
      }
    },
    
    // Load more ads
    loadMoreAds() {
      this.generateMockAds(true);
      if (this.ads.length > 20) {
        this.hasMoreAds = false;
      }
    },
    
    // Export ads
    exportAds() {
      this.$toast.info('Exporting ads data would be implemented here');
    },
    
    // Save to collection
    saveToCollection() {
      this.$toast.info('Saving ads to collection would be implemented here');
    },
    
    // View ad details
    viewAdDetails(ad) {
      this.$toast.info(`Viewing details for ad "${ad.headline}" would be implemented here`);
    },
    
    // Save ad
    saveAd(ad) {
      this.$toast.success(`Ad "${ad.headline}" saved to your collection`);
    },
    
    // Create new alert
    createAlert() {
      if (!this.newAlert.name || !this.newAlert.description) {
        this.$toast.error('Please fill in all required fields');
        return;
      }
      
      const alert = {
        id: Date.now(),
        name: this.newAlert.name,
        type: this.newAlert.type,
        description: this.newAlert.description,
        enabled: true
      };
      
      this.alerts.push(alert);
      this.showAlertModal = false;
      this.newAlert = { name: '', type: 'new_competitor', description: '' };
      this.$toast.success('Alert created successfully');
    },
    
    // Delete alert
    deleteAlert(alertId) {
      this.alerts = this.alerts.filter(alert => alert.id !== alertId);
      this.$toast.success('Alert deleted successfully');
    },
    
    // Mark alert as read
    markAlertAsRead(alertId) {
      const alert = this.recentAlerts.find(a => a.id === alertId);
      if (alert) {
        alert.read = true;
      }
    },
    
    // Format number with commas
    formatNumber(num) {
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    },
    
    // Format date
    formatDate(dateString) {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
      });
    },
    
    // Format ad type
    formatAdType(type) {
      const types = {
        'image': 'Image',
        'video': 'Video',
        'carousel': 'Carousel',
        'text': 'Text'
      };
      return types[type] || type;
    },
    
    // Get platform name
    getPlatformName(platformId) {
      const platform = this.platforms.find(p => p.id === platformId);
      return platform ? platform.name : 'Unknown';
    },
    
    // Get platform color
    getPlatformColor(platformId) {
      const platform = this.platforms.find(p => p.id === platformId);
      return platform ? platform.color : 'bg-gray-600';
    },
    
    // Get competitor name
    getCompetitorName(competitorId) {
      const competitor = this.competitors.find(c => c.id === competitorId);
      return competitor ? competitor.name : 'Unknown';
    },
    
    // Get activity label
    getActivityLabel(level) {
      const labels = {
        'high': 'Very Active',
        'medium': 'Moderately Active',
        'low': 'Less Active'
      };
      return labels[level] || 'Unknown';
    },
    
    // Get activity color
    getActivityColor(level) {
      const colors = {
        'high': 'bg-green-500',
        'medium': 'bg-yellow-500',
        'low': 'bg-red-500'
      };
      return colors[level] || 'bg-gray-500';
    },
    
    // Get activity text color
    getActivityTextColor(level) {
      const colors = {
        'high': 'text-green-600 dark:text-green-400',
        'medium': 'text-yellow-600 dark:text-yellow-400',
        'low': 'text-red-600 dark:text-red-400'
      };
      return colors[level] || 'text-gray-600 dark:text-gray-400';
    },
    
    // Get ad status label
    getAdStatusLabel(status) {
      const labels = {
        'active': 'Active',
        'paused': 'Paused',
        'ended': 'Ended'
      };
      return labels[status] || 'Unknown';
    },
    
    // Get ad status color
    getAdStatusColor(status) {
      const colors = {
        'active': 'bg-green-500',
        'paused': 'bg-yellow-500',
        'ended': 'bg-red-500'
      };
      return colors[status] || 'bg-gray-500';
    },
    
    // Get ad status text color
    getAdStatusTextColor(status) {
      const colors = {
        'active': 'text-green-600 dark:text-green-400',
        'paused': 'text-yellow-600 dark:text-yellow-400',
        'ended': 'text-red-600 dark:text-red-400'
      };
      return colors[status] || 'text-gray-600 dark:text-gray-400';
    },
    
    // Get alert type color
    getAlertTypeColor(type) {
      const colors = {
        'new_competitor': 'bg-blue-500',
        'new_ad': 'bg-green-500',
        'budget_change': 'bg-yellow-500',
        'keyword_bid': 'bg-purple-500',
        'creative_update': 'bg-orange-500'
      };
      return colors[type] || 'bg-gray-500';
    },
    
    // Get alert type icon
    getAlertTypeIcon(type) {
      const icons = {
        'new_competitor': 'fa-user-plus',
        'new_ad': 'fa-plus-circle',
        'budget_change': 'fa-dollar-sign',
        'keyword_bid': 'fa-search',
        'creative_update': 'fa-edit'
      };
      return icons[type] || 'fa-bell';
    },
    
    // Get alert severity color
    getAlertSeverityColor(severity) {
      const colors = {
        'high': 'bg-red-500',
        'medium': 'bg-yellow-500',
        'low': 'bg-blue-500'
      };
      return colors[severity] || 'bg-gray-500';
    },
    
    // Get alert severity icon
    getAlertSeverityIcon(severity) {
      const icons = {
        'high': 'fa-exclamation-triangle',
        'medium': 'fa-exclamation-circle',
        'low': 'fa-info-circle'
      };
      return icons[severity] || 'fa-bell';
    },
    
    // Generate mock competitors
    generateMockCompetitors(append = false) {
      const newCompetitors = [];
      const activityLevels = ['high', 'medium', 'low'];
      
      for (let i = 0; i < 6; i++) {
        const id = `competitor-${Date.now()}-${i}`;
        const activityLevel = activityLevels[Math.floor(Math.random() * activityLevels.length)];
        
        const competitor = {
          id,
          name: `Competitor ${i + 1}`,
          domain: `competitor${i + 1}.com`,
          logo: `https://picsum.photos/seed/${id}/100/100`,
          industry: this.industries[Math.floor(Math.random() * this.industries.length)],
          stats: {
            activeAds: Math.floor(Math.random() * 50) + 10,
            estimatedSpend: Math.floor(Math.random() * 100000) + 10000,
            platforms: Math.floor(Math.random() * 3) + 2,
            lastSeen: `${Math.floor(Math.random() * 7) + 1}d ago`,
            activityLevel
          }
        };
        
        newCompetitors.push(competitor);
      }
      
      if (append) {
        this.competitors = [...this.competitors, ...newCompetitors];
      } else {
        this.competitors = newCompetitors;
      }
    },
    
    // Generate mock ads
    generateMockAds(append = false) {
      const newAds = [];
      const types = ['image', 'video', 'carousel', 'text'];
      const statuses = ['active', 'paused', 'ended'];
      const callToActions = ['Shop Now', 'Learn More', 'Sign Up', 'Download', 'Get Quote'];
      
      for (let i = 0; i < 8; i++) {
        const id = `ad-${Date.now()}-${i}`;
        const type = types[Math.floor(Math.random() * types.length)];
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        const platform = this.platforms[Math.floor(Math.random() * this.platforms.length)].id;
        const competitorId = this.competitors.length > 0 ? this.competitors[Math.floor(Math.random() * this.competitors.length)].id : 'unknown';
        
        const ad = {
          id,
          type,
          platform,
          competitorId,
          status,
          headline: `Amazing Product ${i + 1} - Limited Time Offer`,
          description: 'Discover our latest collection with exclusive discounts. High-quality products at unbeatable prices.',
          callToAction: callToActions[Math.floor(Math.random() * callToActions.length)],
          firstSeen: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
          metrics: {
            runningDays: Math.floor(Math.random() * 30) + 1,
            estimatedReach: Math.floor(Math.random() * 100000) + 10000,
            engagementRate: (Math.random() * 5 + 1).toFixed(1)
          }
        };
        
        // Add type-specific properties
        if (type === 'image') {
          ad.previewUrl = `https://picsum.photos/seed/${id}/600/400`;
        } else if (type === 'video') {
          ad.thumbnailUrl = `https://picsum.photos/seed/${id}/600/400`;
          ad.duration = `0:${Math.floor(Math.random() * 50) + 10}`;
        } else if (type === 'carousel') {
          ad.slides = Array.from({ length: 3 + Math.floor(Math.random() * 3) }, (_, index) => ({
            imageUrl: `https://picsum.photos/seed/${id}-${index}/300/300`
          }));
        }
        
        newAds.push(ad);
      }
      
      if (append) {
        this.ads = [...this.ads, ...newAds];
      } else {
        this.ads = newAds;
      }
    },
    
    // Generate mock alerts
    generateMockAlerts() {
      this.alerts = [
        {
          id: 1,
          name: 'New Competitor Alert',
          type: 'new_competitor',
          description: 'Notify when new competitors enter the market',
          enabled: true
        },
        {
          id: 2,
          name: 'Ad Launch Monitor',
          type: 'new_ad',
          description: 'Track when competitors launch new ad campaigns',
          enabled: true
        },
        {
          id: 3,
          name: 'Budget Change Tracker',
          type: 'budget_change',
          description: 'Monitor significant budget increases by competitors',
          enabled: false
        }
      ];
      
      this.recentAlerts = [
        {
          id: 1,
          title: 'New Competitor Detected',
          message: 'TechCorp has started advertising in your target keywords',
          severity: 'high',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          read: false
        },
        {
          id: 2,
          title: 'Budget Increase Alert',
          message: 'Competitor A increased their ad spend by 40% this week',
          severity: 'medium',
          timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
          read: false
        },
        {
          id: 3,
          title: 'New Creative Format',
          message: 'Competitor B launched video ads for the first time',
          severity: 'low',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          read: true
        }
      ];
    }
  },
  
  mounted() {
    // Initialize with mock data
    this.generateMockCompetitors();
    this.generateMockAds();
    this.generateMockAlerts();
  }
};
</script>

<style scoped>
/* Additional component-specific styles can be added here */
</style>


