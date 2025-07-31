<template>
  <div class="creative-analytics bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
    <!-- Header -->
    <div class="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
        <i class="fas fa-chart-pie text-purple-500 mr-2"></i>
        Creative Analytics
      </h3>
      <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
        Analyze performance metrics for your ad creatives across platforms
      </p>
    </div>

    <!-- Main Content -->
    <div class="p-4">
      <!-- Filter Controls -->
      <div class="mb-6 bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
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
          
          <div>
            <label for="campaign-filter" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Campaign</label>
            <select
              id="campaign-filter"
              v-model="filters.campaignId"
              class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
            >
              <option value="">All Campaigns</option>
              <option v-for="campaign in campaigns" :key="campaign.id" :value="campaign.id">{{ campaign.name }}</option>
            </select>
          </div>
          
          <div>
            <label for="creative-type-filter" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Creative Type</label>
            <select
              id="creative-type-filter"
              v-model="filters.creativeType"
              class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
            >
              <option value="">All Types</option>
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
              <option value="custom">Custom Range</option>
            </select>
          </div>
        </div>
        
        <!-- Custom Date Range (conditionally shown) -->
        <div v-if="filters.dateRange === 'custom'" class="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label for="start-date" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Start Date</label>
            <input
              type="date"
              id="start-date"
              v-model="filters.startDate"
              class="block w-full pl-3 pr-3 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
            >
          </div>
          
          <div>
            <label for="end-date" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">End Date</label>
            <input
              type="date"
              id="end-date"
              v-model="filters.endDate"
              class="block w-full pl-3 pr-3 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
            >
          </div>
        </div>
        
        <!-- Filter Actions -->
        <div class="mt-4 flex justify-end space-x-3">
          <button 
            class="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
            @click="resetFilters"
          >
            <i class="fas fa-undo mr-1.5"></i>
            Reset
          </button>
          <button 
            class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
            @click="applyFilters"
          >
            <i class="fas fa-filter mr-1.5"></i>
            Apply Filters
          </button>
        </div>
      </div>
      
      <!-- Performance Overview -->
      <div class="mb-6">
        <h4 class="text-base font-medium text-gray-900 dark:text-white mb-4">Performance Overview</h4>
        
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Impressions</p>
                <p class="text-2xl font-semibold text-gray-900 dark:text-white mt-1">{{ formatNumber(overviewMetrics.impressions) }}</p>
              </div>
              <div class="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                <i class="fas fa-eye text-blue-600 dark:text-blue-400 text-xl"></i>
              </div>
            </div>
            <div class="mt-2 flex items-center">
              <span 
                :class="overviewMetrics.impressionsChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
                class="text-sm font-medium flex items-center"
              >
                <i :class="`fas ${overviewMetrics.impressionsChange >= 0 ? 'fa-arrow-up' : 'fa-arrow-down'} mr-1`"></i>
                {{ Math.abs(overviewMetrics.impressionsChange) }}%
              </span>
              <span class="text-sm text-gray-500 dark:text-gray-400 ml-1.5">vs previous period</span>
            </div>
          </div>
          
          <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Click-Through Rate</p>
                <p class="text-2xl font-semibold text-gray-900 dark:text-white mt-1">{{ overviewMetrics.ctr }}%</p>
              </div>
              <div class="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                <i class="fas fa-mouse-pointer text-green-600 dark:text-green-400 text-xl"></i>
              </div>
            </div>
            <div class="mt-2 flex items-center">
              <span 
                :class="overviewMetrics.ctrChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
                class="text-sm font-medium flex items-center"
              >
                <i :class="`fas ${overviewMetrics.ctrChange >= 0 ? 'fa-arrow-up' : 'fa-arrow-down'} mr-1`"></i>
                {{ Math.abs(overviewMetrics.ctrChange) }}%
              </span>
              <span class="text-sm text-gray-500 dark:text-gray-400 ml-1.5">vs previous period</span>
            </div>
          </div>
          
          <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Conversion Rate</p>
                <p class="text-2xl font-semibold text-gray-900 dark:text-white mt-1">{{ overviewMetrics.conversionRate }}%</p>
              </div>
              <div class="h-12 w-12 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
                <i class="fas fa-exchange-alt text-purple-600 dark:text-purple-400 text-xl"></i>
              </div>
            </div>
            <div class="mt-2 flex items-center">
              <span 
                :class="overviewMetrics.conversionRateChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
                class="text-sm font-medium flex items-center"
              >
                <i :class="`fas ${overviewMetrics.conversionRateChange >= 0 ? 'fa-arrow-up' : 'fa-arrow-down'} mr-1`"></i>
                {{ Math.abs(overviewMetrics.conversionRateChange) }}%
              </span>
              <span class="text-sm text-gray-500 dark:text-gray-400 ml-1.5">vs previous period</span>
            </div>
          </div>
          
          <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Cost per Conversion</p>
                <p class="text-2xl font-semibold text-gray-900 dark:text-white mt-1">${{ overviewMetrics.costPerConversion }}</p>
              </div>
              <div class="h-12 w-12 rounded-full bg-yellow-100 dark:bg-yellow-900 flex items-center justify-center">
                <i class="fas fa-dollar-sign text-yellow-600 dark:text-yellow-400 text-xl"></i>
              </div>
            </div>
            <div class="mt-2 flex items-center">
              <span 
                :class="overviewMetrics.costPerConversionChange <= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'"
                class="text-sm font-medium flex items-center"
              >
                <i :class="`fas ${overviewMetrics.costPerConversionChange <= 0 ? 'fa-arrow-down' : 'fa-arrow-up'} mr-1`"></i>
                {{ Math.abs(overviewMetrics.costPerConversionChange) }}%
              </span>
              <span class="text-sm text-gray-500 dark:text-gray-400 ml-1.5">vs previous period</span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Creative Performance Chart -->
      <div class="mb-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm">
        <div class="flex flex-wrap items-center justify-between mb-4">
          <h4 class="text-base font-medium text-gray-900 dark:text-white">Creative Performance Trends</h4>
          
          <div class="flex space-x-2">
            <button 
              v-for="metric in chartMetrics" 
              :key="metric.id"
              @click="selectedChartMetric = metric.id"
              :class="[
                'px-3 py-1.5 text-sm font-medium rounded-md',
                selectedChartMetric === metric.id
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
                  : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              ]"
            >
              {{ metric.name }}
            </button>
          </div>
        </div>
        
        <!-- Chart Placeholder -->
        <div class="h-64 w-full bg-gray-50 dark:bg-gray-900 rounded-lg flex items-center justify-center">
          <p class="text-gray-500 dark:text-gray-400 text-sm">
            Chart visualization would be implemented here with a charting library like Chart.js
          </p>
        </div>
      </div>
      
      <!-- Top Performing Creatives -->
      <div class="mb-6">
        <div class="flex flex-wrap items-center justify-between mb-4">
          <h4 class="text-base font-medium text-gray-900 dark:text-white">Top Performing Creatives</h4>
          
          <div class="flex items-center">
            <label for="sort-by" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mr-2">Sort by:</label>
            <select
              id="sort-by"
              v-model="sortBy"
              class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white px-3 py-1.5 pr-8"
            >
              <option value="impressions">Impressions</option>
              <option value="ctr">CTR</option>
              <option value="conversions">Conversions</option>
              <option value="conversionRate">Conversion Rate</option>
              <option value="costPerConversion">Cost per Conversion</option>
            </select>
          </div>
        </div>
        
        <!-- Creatives Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div 
            v-for="creative in sortedCreatives" 
            :key="creative.id"
            class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm overflow-hidden"
          >
            <!-- Creative Preview -->
            <div class="relative bg-gray-100 dark:bg-gray-900 h-48 flex items-center justify-center overflow-hidden">
              <!-- Image Creative -->
              <img 
                v-if="creative.type === 'image'"
                :src="creative.previewUrl" 
                :alt="creative.name"
                class="w-full h-full object-cover"
              >
              
              <!-- Video Creative -->
              <div v-else-if="creative.type === 'video'" class="relative w-full h-full">
                <div class="absolute inset-0 flex items-center justify-center">
                  <i class="fas fa-play-circle text-white text-5xl opacity-80"></i>
                </div>
                <img 
                  :src="creative.thumbnailUrl" 
                  :alt="creative.name"
                  class="w-full h-full object-cover"
                >
              </div>
              
              <!-- Carousel Creative -->
              <div v-else-if="creative.type === 'carousel'" class="w-full h-full flex items-center">
                <div class="flex space-x-2 px-4 overflow-x-auto">
                  <div 
                    v-for="(slide, index) in creative.slides" 
                    :key="index"
                    class="flex-shrink-0 w-32 h-32 bg-gray-200 dark:bg-gray-700 rounded-md overflow-hidden"
                  >
                    <img 
                      :src="slide.imageUrl" 
                      :alt="`Slide ${index + 1}`"
                      class="w-full h-full object-cover"
                    >
                  </div>
                </div>
              </div>
              
              <!-- Text Creative -->
              <div v-else-if="creative.type === 'text'" class="p-4 text-center">
                <p class="text-gray-900 dark:text-white font-medium">{{ creative.headline }}</p>
                <p class="text-gray-500 dark:text-gray-400 text-sm mt-2">{{ creative.description }}</p>
              </div>
              
              <!-- Creative Type Badge -->
              <div class="absolute top-2 left-2 px-2 py-1 bg-gray-900 bg-opacity-70 rounded text-white text-xs font-medium">
                {{ formatCreativeType(creative.type) }}
              </div>
              
              <!-- Platform Badge -->
              <div class="absolute top-2 right-2 px-2 py-1 rounded text-white text-xs font-medium"
                :class="getPlatformColor(creative.platformId)"
              >
                {{ getPlatformName(creative.platformId) }}
              </div>
            </div>
            
            <!-- Creative Info -->
            <div class="p-4">
              <h5 class="font-medium text-gray-900 dark:text-white text-sm mb-2 truncate">{{ creative.name }}</h5>
              
              <div class="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <p class="text-gray-500 dark:text-gray-400">Impressions</p>
                  <p class="font-medium text-gray-900 dark:text-white">{{ formatNumber(creative.metrics.impressions) }}</p>
                </div>
                <div>
                  <p class="text-gray-500 dark:text-gray-400">CTR</p>
                  <p class="font-medium text-gray-900 dark:text-white">{{ creative.metrics.ctr }}%</p>
                </div>
                <div>
                  <p class="text-gray-500 dark:text-gray-400">Conversions</p>
                  <p class="font-medium text-gray-900 dark:text-white">{{ formatNumber(creative.metrics.conversions) }}</p>
                </div>
                <div>
                  <p class="text-gray-500 dark:text-gray-400">Conv. Rate</p>
                  <p class="font-medium text-gray-900 dark:text-white">{{ creative.metrics.conversionRate }}%</p>
                </div>
              </div>
              
              <!-- Performance Indicator -->
              <div class="mt-3 flex items-center">
                <div 
                  class="w-2 h-2 rounded-full mr-2"
                  :class="getPerformanceColor(creative.performanceScore)"
                ></div>
                <span 
                  class="text-xs font-medium"
                  :class="getPerformanceTextColor(creative.performanceScore)"
                >
                  {{ getPerformanceLabel(creative.performanceScore) }}
                </span>
              </div>
              
              <!-- Actions -->
              <div class="mt-3 flex justify-between">
                <button 
                  class="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                  @click="viewCreativeDetails(creative)"
                >
                  View Details
                </button>
                <button 
                  class="text-xs text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-300 font-medium"
                  @click="duplicateCreative(creative)"
                >
                  Duplicate
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Load More Button -->
        <div v-if="hasMoreCreatives" class="mt-4 text-center">
          <button 
            class="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
            @click="loadMoreCreatives"
          >
            <i class="fas fa-plus mr-1.5"></i>
            Load More
          </button>
        </div>
      </div>
      
      <!-- Creative Insights -->
      <div class="mb-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm">
        <h4 class="text-base font-medium text-gray-900 dark:text-white mb-4">Creative Insights</h4>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Best Performing Elements -->
          <div>
            <h5 class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Best Performing Elements</h5>
            
            <div class="space-y-4">
              <div v-for="(insight, index) in bestPerformingElements" :key="index" class="flex items-start">
                <div class="flex-shrink-0 h-8 w-8 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mr-3">
                  <i :class="`fas ${insight.icon} text-green-600 dark:text-green-400`"></i>
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-900 dark:text-white">{{ insight.title }}</p>
                  <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">{{ insight.description }}</p>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Improvement Opportunities -->
          <div>
            <h5 class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Improvement Opportunities</h5>
            
            <div class="space-y-4">
              <div v-for="(insight, index) in improvementOpportunities" :key="index" class="flex items-start">
                <div class="flex-shrink-0 h-8 w-8 rounded-full bg-yellow-100 dark:bg-yellow-900 flex items-center justify-center mr-3">
                  <i :class="`fas ${insight.icon} text-yellow-600 dark:text-yellow-400`"></i>
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-900 dark:text-white">{{ insight.title }}</p>
                  <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">{{ insight.description }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Creative Comparison -->
      <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm">
        <div class="flex flex-wrap items-center justify-between mb-4">
          <h4 class="text-base font-medium text-gray-900 dark:text-white">Creative Comparison</h4>
          
          <button 
            class="inline-flex items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
            @click="showComparisonModal = true"
          >
            <i class="fas fa-plus mr-1.5"></i>
            Compare Creatives
          </button>
        </div>
        
        <!-- Empty State -->
        <div v-if="!hasComparisonData" class="text-center py-12">
          <div class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-blue-100 dark:bg-blue-900 mb-4">
            <i class="fas fa-chart-bar text-blue-600 dark:text-blue-400 text-2xl"></i>
          </div>
          <h3 class="text-lg font-medium text-gray-900 dark:text-white">No comparison data</h3>
          <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Select creatives to compare their performance metrics side by side.
          </p>
        </div>
        
        <!-- Comparison Table -->
        <div v-else class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead>
              <tr>
                <th class="px-6 py-3 bg-gray-50 dark:bg-gray-900 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Metric</th>
                <th 
                  v-for="creative in comparisonCreatives" 
                  :key="creative.id"
                  class="px-6 py-3 bg-gray-50 dark:bg-gray-900 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                >
                  {{ creative.name }}
                </th>
                <th class="px-6 py-3 bg-gray-50 dark:bg-gray-900 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Difference</th>
              </tr>
            </thead>
            <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              <tr v-for="metric in comparisonMetrics" :key="metric.id">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{{ metric.name }}</td>
                <td 
                  v-for="creative in comparisonCreatives" 
                  :key="`${creative.id}-${metric.id}`"
                  class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400"
                >
                  {{ formatMetricValue(creative.metrics[metric.id], metric.format) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <span 
                    v-if="comparisonCreatives.length === 2"
                    :class="getComparisonClass(metric.id, comparisonCreatives[0], comparisonCreatives[1], metric.higherIsBetter)"
                  >
                    {{ calculateDifference(metric.id, comparisonCreatives[0], comparisonCreatives[1], metric.format) }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Creative Comparison Modal -->
    <div v-if="showComparisonModal" class="fixed inset-0 z-10 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <!-- Background overlay -->
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 dark:bg-gray-900 dark:bg-opacity-75 transition-opacity" aria-hidden="true"></div>

        <!-- Modal panel -->
        <div class="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div class="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900 sm:mx-0 sm:h-10 sm:w-10">
                <i class="fas fa-chart-bar text-blue-600 dark:text-blue-400"></i>
              </div>
              <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white" id="modal-title">Compare Creatives</h3>
                
                <div class="mt-4">
                  <p class="text-sm text-gray-500 dark:text-gray-400 mb-3">
                    Select up to 3 creatives to compare:
                  </p>
                  
                  <div class="max-h-60 overflow-y-auto">
                    <div v-for="creative in creatives" :key="creative.id" class="flex items-center py-2">
                      <input
                        :id="`compare-${creative.id}`"
                        type="checkbox"
                        v-model="creative.selectedForComparison"
                        :disabled="getSelectedForComparisonCount() >= 3 && !creative.selectedForComparison"
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-700 rounded"
                      >
                      <label :for="`compare-${creative.id}`" class="ml-2 block text-sm text-gray-700 dark:text-gray-300">
                        {{ creative.name }} ({{ formatCreativeType(creative.type) }})
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 dark:bg-gray-900 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button 
              type="button" 
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900 sm:ml-3 sm:w-auto sm:text-sm"
              @click="confirmComparison"
              :disabled="getSelectedForComparisonCount() < 2"
              :class="getSelectedForComparisonCount() < 2 ? 'opacity-50 cursor-not-allowed' : ''"
            >
              Compare
            </button>
            <button 
              type="button" 
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-800 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              @click="showComparisonModal = false"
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
  name: 'CreativeAnalytics',
  data() {
    return {
      // Filters
      filters: {
        platform: 'all',
        campaignId: '',
        creativeType: '',
        dateRange: '30',
        startDate: '',
        endDate: ''
      },
      
      // Chart
      selectedChartMetric: 'impressions',
      chartMetrics: [
        { id: 'impressions', name: 'Impressions' },
        { id: 'clicks', name: 'Clicks' },
        { id: 'ctr', name: 'CTR' },
        { id: 'conversions', name: 'Conversions' },
        { id: 'conversionRate', name: 'Conversion Rate' },
        { id: 'costPerConversion', name: 'Cost per Conversion' }
      ],
      
      // Sorting
      sortBy: 'impressions',
      
      // Comparison
      showComparisonModal: false,
      comparisonCreatives: [],
      comparisonMetrics: [
        { id: 'impressions', name: 'Impressions', format: 'number', higherIsBetter: true },
        { id: 'clicks', name: 'Clicks', format: 'number', higherIsBetter: true },
        { id: 'ctr', name: 'CTR', format: 'percent', higherIsBetter: true },
        { id: 'conversions', name: 'Conversions', format: 'number', higherIsBetter: true },
        { id: 'conversionRate', name: 'Conversion Rate', format: 'percent', higherIsBetter: true },
        { id: 'costPerClick', name: 'Cost per Click', format: 'currency', higherIsBetter: false },
        { id: 'costPerConversion', name: 'Cost per Conversion', format: 'currency', higherIsBetter: false }
      ],
      
      // Mock data
      platforms: [
        { id: 'facebook', name: 'Facebook', color: 'bg-blue-600' },
        { id: 'instagram', name: 'Instagram', color: 'bg-pink-600' },
        { id: 'google', name: 'Google Ads', color: 'bg-yellow-600' },
        { id: 'tiktok', name: 'TikTok', color: 'bg-black' },
        { id: 'linkedin', name: 'LinkedIn', color: 'bg-blue-800' }
      ],
      campaigns: [
        { id: 'camp1', name: 'Summer Sale 2023' },
        { id: 'camp2', name: 'Product Launch - Q3' },
        { id: 'camp3', name: 'Holiday Promotion' }
      ],
      creatives: [],
      overviewMetrics: {
        impressions: 1245678,
        impressionsChange: 12.5,
        ctr: 2.34,
        ctrChange: -0.8,
        conversionRate: 3.21,
        conversionRateChange: 5.6,
        costPerConversion: 18.45,
        costPerConversionChange: -3.2
      },
      bestPerformingElements: [
        {
          icon: 'fa-image',
          title: 'Product-focused imagery',
          description: 'Creatives showing the product in use have 32% higher CTR than abstract imagery.'
        },
        {
          icon: 'fa-palette',
          title: 'Blue color scheme',
          description: 'Ads with blue as the dominant color have 18% higher conversion rates.'
        },
        {
          icon: 'fa-font',
          title: 'Question headlines',
          description: 'Headlines phrased as questions generate 24% more engagement than statements.'
        },
        {
          icon: 'fa-video',
          title: 'Short-form video',
          description: 'Videos under 15 seconds have 45% higher completion rates than longer videos.'
        }
      ],
      improvementOpportunities: [
        {
          icon: 'fa-mobile-alt',
          title: 'Mobile optimization',
          description: 'Mobile-specific creatives could improve CTR by up to 28% on mobile devices.'
        },
        {
          icon: 'fa-comment',
          title: 'Call-to-action clarity',
          description: '62% of your underperforming ads lack a clear, compelling call-to-action.'
        },
        {
          icon: 'fa-clock',
          title: 'Ad scheduling',
          description: 'Performance drops by 35% on weekends; consider adjusting your ad schedule.'
        },
        {
          icon: 'fa-users',
          title: 'Audience targeting',
          description: 'Narrowing audience targeting could improve relevance scores by up to 40%.'
        }
      ],
      hasMoreCreatives: true
    };
  },
  
  computed: {
    // Sort creatives based on selected metric
    sortedCreatives() {
      return [...this.creatives].sort((a, b) => {
        // For cost metrics, lower is better
        if (this.sortBy === 'costPerConversion') {
          return a.metrics[this.sortBy] - b.metrics[this.sortBy];
        }
        // For all other metrics, higher is better
        return b.metrics[this.sortBy] - a.metrics[this.sortBy];
      });
    },
    
    // Check if we have comparison data
    hasComparisonData() {
      return this.comparisonCreatives.length >= 2;
    }
  },
  
  methods: {
    // Reset filters to default values
    resetFilters() {
      this.filters = {
        platform: 'all',
        campaignId: '',
        creativeType: '',
        dateRange: '30',
        startDate: '',
        endDate: ''
      };
    },
    
    // Apply filters and refresh data
    applyFilters() {
      // In a real app, this would make an API call with the filters
      // For now, we'll just simulate a refresh with a timeout
      setTimeout(() => {
        this.generateMockCreatives();
      }, 500);
    },
    
    // Load more creatives
    loadMoreCreatives() {
      // In a real app, this would load the next page of creatives
      // For now, we'll just add more mock data
      this.generateMockCreatives(true);
      
      // Simulate reaching the end of the list after a few loads
      if (this.creatives.length > 15) {
        this.hasMoreCreatives = false;
      }
    },
    
    // View creative details
    viewCreativeDetails(creative) {
      // In a real app, this would navigate to a detailed view or open a modal
      this.$toast.info(`Viewing details for "${creative.name}" would be implemented here`);
    },
    
    // Duplicate creative
    duplicateCreative(creative) {
      // In a real app, this would create a copy of the creative
      this.$toast.info(`Duplicating "${creative.name}" would be implemented here`);
    },
    
    // Get the count of creatives selected for comparison
    getSelectedForComparisonCount() {
      return this.creatives.filter(c => c.selectedForComparison).length;
    },
    
    // Confirm creative comparison
    confirmComparison() {
      this.comparisonCreatives = this.creatives.filter(c => c.selectedForComparison);
      this.showComparisonModal = false;
    },
    
    // Format number with commas
    formatNumber(num) {
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    },
    
    // Format creative type
    formatCreativeType(type) {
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
    
    // Get performance label based on score
    getPerformanceLabel(score) {
      if (score >= 8) return 'High Performer';
      if (score >= 5) return 'Average';
      return 'Underperforming';
    },
    
    // Get performance color based on score
    getPerformanceColor(score) {
      if (score >= 8) return 'bg-green-500';
      if (score >= 5) return 'bg-yellow-500';
      return 'bg-red-500';
    },
    
    // Get performance text color based on score
    getPerformanceTextColor(score) {
      if (score >= 8) return 'text-green-600 dark:text-green-400';
      if (score >= 5) return 'text-yellow-600 dark:text-yellow-400';
      return 'text-red-600 dark:text-red-400';
    },
    
    // Format metric value based on format type
    formatMetricValue(value, format) {
      if (format === 'number') return this.formatNumber(value);
      if (format === 'percent') return `${value}%`;
      if (format === 'currency') return `$${value.toFixed(2)}`;
      return value;
    },
    
    // Calculate difference between two creatives for a metric
    calculateDifference(metricId, creative1, creative2, format) {
      const value1 = creative1.metrics[metricId];
      const value2 = creative2.metrics[metricId];
      
      let diff;
      if (format === 'percent' || format === 'currency') {
        // Absolute difference for percentages and currency
        diff = Math.abs(value1 - value2).toFixed(2);
        return format === 'percent' ? `${diff}%` : `$${diff}`;
      } else {
        // Percentage difference for numbers
        const percentDiff = ((Math.abs(value1 - value2) / Math.max(value1, value2)) * 100).toFixed(1);
        return `${percentDiff}%`;
      }
    },
    
    // Get comparison class based on which creative is better
    getComparisonClass(metricId, creative1, creative2, higherIsBetter) {
      const value1 = creative1.metrics[metricId];
      const value2 = creative2.metrics[metricId];
      
      // No difference
      if (value1 === value2) return 'text-gray-500 dark:text-gray-400';
      
      // Determine which is better
      const firstIsBetter = higherIsBetter ? value1 > value2 : value1 < value2;
      
      return firstIsBetter 
        ? 'text-green-600 dark:text-green-400' 
        : 'text-red-600 dark:text-red-400';
    },
    
    // Generate mock creatives
    generateMockCreatives(append = false) {
      const newCreatives = [];
      const types = ['image', 'video', 'carousel', 'text'];
      const platforms = this.platforms.map(p => p.id);
      
      // Generate 6 random creatives
      for (let i = 0; i < 6; i++) {
        const id = `creative-${Date.now()}-${i}`;
        const type = types[Math.floor(Math.random() * types.length)];
        const platformId = platforms[Math.floor(Math.random() * platforms.length)];
        
        // Generate random metrics
        const impressions = Math.floor(Math.random() * 100000) + 10000;
        const clicks = Math.floor(impressions * (Math.random() * 0.05 + 0.01));
        const ctr = ((clicks / impressions) * 100).toFixed(2);
        const conversions = Math.floor(clicks * (Math.random() * 0.2 + 0.05));
        const conversionRate = ((conversions / clicks) * 100).toFixed(2);
        const costPerClick = (Math.random() * 2 + 0.5).toFixed(2);
        const costPerConversion = (costPerClick * (clicks / conversions)).toFixed(2);
        
        // Create creative object
        const creative = {
          id,
          name: `Creative ${i + 1} - ${this.formatCreativeType(type)}`,
          type,
          platformId,
          campaignId: this.campaigns[Math.floor(Math.random() * this.campaigns.length)].id,
          performanceScore: Math.floor(Math.random() * 10) + 1,
          selectedForComparison: false,
          metrics: {
            impressions,
            clicks,
            ctr: parseFloat(ctr),
            conversions,
            conversionRate: parseFloat(conversionRate),
            costPerClick: parseFloat(costPerClick),
            costPerConversion: parseFloat(costPerConversion)
          }
        };
        
        // Add type-specific properties
        if (type === 'image') {
          creative.previewUrl = `https://picsum.photos/seed/${id}/600/400`;
        } else if (type === 'video') {
          creative.thumbnailUrl = `https://picsum.photos/seed/${id}/600/400`;
          creative.duration = `0:${Math.floor(Math.random() * 50) + 10}`;
        } else if (type === 'carousel') {
          creative.slides = Array.from({ length: 3 + Math.floor(Math.random() * 3) }, (_, index) => ({
            imageUrl: `https://picsum.photos/seed/${id}-${index}/300/300`
          }));
        } else if (type === 'text') {
          creative.headline = 'Discover Our Latest Products';
          creative.description = 'High-quality products at affordable prices. Limited time offer!';
        }
        
        newCreatives.push(creative);
      }
      
      // Either replace or append the creatives
      if (append) {
        this.creatives = [...this.creatives, ...newCreatives];
      } else {
        this.creatives = newCreatives;
      }
    }
  },
  
  mounted() {
    // Initialize with mock data
    this.generateMockCreatives();
    
    // Set default dates for custom range
    const today = new Date();
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(today.getDate() - 30);
    
    this.filters.startDate = thirtyDaysAgo.toISOString().split('T')[0];
    this.filters.endDate = today.toISOString().split('T')[0];
  }
};
</script>

<style scoped>
/* Additional component-specific styles can be added here */
</style>


