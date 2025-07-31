<template>
  <div class="creative-studio">
    <!-- Header Section -->
    <div class="header-section mb-8">
      <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Creative Studio
          </h1>
          <p class="text-gray-600 dark:text-gray-400">
            Design, manage, and optimize your ad creatives with AI-powered tools
          </p>
        </div>
        
        <div class="flex items-center space-x-4 mt-4 lg:mt-0">
          <button class="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <i class="fas fa-upload mr-2"></i>
            Upload Assets
          </button>
          
          <button class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
            <i class="fas fa-plus mr-2"></i>
            Create New
          </button>
        </div>
      </div>
    </div>

    <!-- Creative Tools Tabs -->
    <div class="creative-tabs mb-8">
      <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg">
        <div class="border-b border-gray-200 dark:border-gray-700">
          <nav class="flex space-x-8 px-6" aria-label="Tabs">
            <button
              v-for="tab in creativeTabs"
              :key="tab.id"
              @click="activeTab = tab.id"
              class="py-4 px-1 border-b-2 font-medium text-sm transition-colors"
              :class="activeTab === tab.id 
                ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'"
            >
              <i :class="tab.icon" class="mr-2"></i>
              {{ tab.name }}
            </button>
          </nav>
        </div>
        
        <!-- Tab Content -->
        <div class="p-6">
          <!-- Creative Library Tab -->
          <div v-if="activeTab === 'library'" class="creative-library">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-semibold text-gray-900 dark:text-white">
                Creative Library
              </h2>
              
              <div class="flex items-center space-x-4">
                <!-- Search -->
                <div class="relative">
                  <input
                    v-model="searchQuery"
                    type="text"
                    placeholder="Search creatives..."
                    class="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                  <i class="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                </div>
                
                <!-- Filter -->
                <select
                  v-model="creativeFilter"
                  class="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="all">All Types</option>
                  <option value="image">Images</option>
                  <option value="video">Videos</option>
                  <option value="carousel">Carousel</option>
                  <option value="collection">Collection</option>
                </select>
                
                <!-- View Toggle -->
                <div class="flex items-center border border-gray-300 dark:border-gray-600 rounded-md">
                  <button
                    @click="viewMode = 'grid'"
                    class="px-3 py-2 text-sm transition-colors"
                    :class="viewMode === 'grid' ? 'bg-blue-500 text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'"
                  >
                    <i class="fas fa-th"></i>
                  </button>
                  <button
                    @click="viewMode = 'list'"
                    class="px-3 py-2 text-sm transition-colors"
                    :class="viewMode === 'list' ? 'bg-blue-500 text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'"
                  >
                    <i class="fas fa-list"></i>
                  </button>
                </div>
              </div>
            </div>
            
            <!-- Grid View -->
            <div v-if="viewMode === 'grid'" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <div
                v-for="creative in filteredCreatives"
                :key="creative.id"
                class="creative-card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                @click="selectCreative(creative)"
              >
                <!-- Creative Preview -->
                <div class="aspect-w-16 aspect-h-9 bg-gray-100 dark:bg-gray-700">
                  <img
                    v-if="creative.type === 'image'"
                    :src="creative.thumbnail"
                    :alt="creative.name"
                    class="w-full h-48 object-cover"
                  />
                  <div
                    v-else-if="creative.type === 'video'"
                    class="w-full h-48 bg-gray-200 dark:bg-gray-600 flex items-center justify-center"
                  >
                    <i class="fas fa-play-circle text-4xl text-gray-400"></i>
                  </div>
                  <div
                    v-else
                    class="w-full h-48 bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center"
                  >
                    <i class="fas fa-images text-4xl text-white"></i>
                  </div>
                  
                  <!-- Type Badge -->
                  <div class="absolute top-2 left-2">
                    <span class="px-2 py-1 bg-black bg-opacity-50 text-white text-xs rounded-full">
                      {{ creative.type.toUpperCase() }}
                    </span>
                  </div>
                  
                  <!-- Performance Badge -->
                  <div v-if="creative.performance" class="absolute top-2 right-2">
                    <span class="px-2 py-1 text-xs rounded-full" :class="getPerformanceBadgeClass(creative.performance)">
                      {{ creative.performance }}
                    </span>
                  </div>
                </div>
                
                <!-- Creative Info -->
                <div class="p-4">
                  <h3 class="font-medium text-gray-900 dark:text-white mb-2 truncate">{{ creative.name }}</h3>
                  
                  <div class="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-3">
                    <span>{{ creative.dimensions }}</span>
                    <span>{{ creative.size }}</span>
                  </div>
                  
                  <!-- Performance Metrics -->
                  <div v-if="creative.metrics" class="grid grid-cols-2 gap-2 text-xs">
                    <div class="text-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                      <div class="font-medium text-gray-900 dark:text-white">{{ creative.metrics.ctr }}%</div>
                      <div class="text-gray-500 dark:text-gray-400">CTR</div>
                    </div>
                    <div class="text-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                      <div class="font-medium text-gray-900 dark:text-white">{{ creative.metrics.engagement }}%</div>
                      <div class="text-gray-500 dark:text-gray-400">Engagement</div>
                    </div>
                  </div>
                  
                  <!-- Actions -->
                  <div class="flex items-center justify-between mt-4">
                    <div class="flex items-center space-x-2">
                      <button
                        @click.stop="editCreative(creative)"
                        class="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                        title="Edit"
                      >
                        <i class="fas fa-edit"></i>
                      </button>
                      <button
                        @click.stop="duplicateCreative(creative)"
                        class="text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300"
                        title="Duplicate"
                      >
                        <i class="fas fa-copy"></i>
                      </button>
                      <button
                        @click.stop="downloadCreative(creative)"
                        class="text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300"
                        title="Download"
                      >
                        <i class="fas fa-download"></i>
                      </button>
                    </div>
                    
                    <span class="text-xs text-gray-500 dark:text-gray-400">{{ creative.lastModified }}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- List View -->
            <div v-else class="space-y-4">
              <div
                v-for="creative in filteredCreatives"
                :key="creative.id"
                class="creative-row flex items-center p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                @click="selectCreative(creative)"
              >
                <!-- Thumbnail -->
                <div class="flex-shrink-0 w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden mr-4">
                  <img
                    v-if="creative.type === 'image'"
                    :src="creative.thumbnail"
                    :alt="creative.name"
                    class="w-full h-full object-cover"
                  />
                  <div
                    v-else
                    class="w-full h-full flex items-center justify-center"
                  >
                    <i :class="getTypeIcon(creative.type)" class="text-gray-400"></i>
                  </div>
                </div>
                
                <!-- Info -->
                <div class="flex-1 min-w-0">
                  <div class="flex items-center justify-between">
                    <h3 class="font-medium text-gray-900 dark:text-white truncate">{{ creative.name }}</h3>
                    <span class="ml-2 px-2 py-1 text-xs rounded-full" :class="getPerformanceBadgeClass(creative.performance)">
                      {{ creative.performance }}
                    </span>
                  </div>
                  
                  <div class="flex items-center space-x-4 mt-1 text-sm text-gray-500 dark:text-gray-400">
                    <span>{{ creative.type.toUpperCase() }}</span>
                    <span>{{ creative.dimensions }}</span>
                    <span>{{ creative.size }}</span>
                    <span>Modified {{ creative.lastModified }}</span>
                  </div>
                </div>
                
                <!-- Metrics -->
                <div v-if="creative.metrics" class="flex items-center space-x-6 mr-6">
                  <div class="text-center">
                    <div class="text-sm font-medium text-gray-900 dark:text-white">{{ creative.metrics.ctr }}%</div>
                    <div class="text-xs text-gray-500 dark:text-gray-400">CTR</div>
                  </div>
                  <div class="text-center">
                    <div class="text-sm font-medium text-gray-900 dark:text-white">{{ creative.metrics.engagement }}%</div>
                    <div class="text-xs text-gray-500 dark:text-gray-400">Engagement</div>
                  </div>
                </div>
                
                <!-- Actions -->
                <div class="flex items-center space-x-2">
                  <button
                    @click.stop="editCreative(creative)"
                    class="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                    title="Edit"
                  >
                    <i class="fas fa-edit"></i>
                  </button>
                  <button
                    @click.stop="duplicateCreative(creative)"
                    class="text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300"
                    title="Duplicate"
                  >
                    <i class="fas fa-copy"></i>
                  </button>
                  <button
                    @click.stop="downloadCreative(creative)"
                    class="text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300"
                    title="Download"
                  >
                    <i class="fas fa-download"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <!-- AI Generator Tab -->
          <div v-if="activeTab === 'generator'" class="ai-generator">
            <div class="max-w-4xl mx-auto">
              <div class="text-center mb-8">
                <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  AI Creative Generator
                </h2>
                <p class="text-gray-600 dark:text-gray-400">
                  Generate high-converting ad creatives using artificial intelligence
                </p>
              </div>
              
              <!-- Generator Form -->
              <div class="bg-gray-50 dark:bg-gray-800 rounded-lg p-6 mb-8">
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <!-- Input Section -->
                  <div class="space-y-6">
                    <div>
                      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Creative Type
                      </label>
                      <select
                        v-model="generatorForm.type"
                        class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="image">Static Image</option>
                        <option value="video">Video Ad</option>
                        <option value="carousel">Carousel</option>
                        <option value="collection">Collection</option>
                      </select>
                    </div>
                    
                    <div>
                      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Industry/Niche
                      </label>
                      <select
                        v-model="generatorForm.industry"
                        class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="ecommerce">E-commerce</option>
                        <option value="saas">SaaS</option>
                        <option value="finance">Finance</option>
                        <option value="healthcare">Healthcare</option>
                        <option value="education">Education</option>
                        <option value="real-estate">Real Estate</option>
                        <option value="travel">Travel</option>
                        <option value="food">Food & Beverage</option>
                      </select>
                    </div>
                    
                    <div>
                      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Campaign Objective
                      </label>
                      <select
                        v-model="generatorForm.objective"
                        class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="awareness">Brand Awareness</option>
                        <option value="traffic">Drive Traffic</option>
                        <option value="conversions">Conversions</option>
                        <option value="engagement">Engagement</option>
                        <option value="app-installs">App Installs</option>
                      </select>
                    </div>
                    
                    <div>
                      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Target Audience
                      </label>
                      <textarea
                        v-model="generatorForm.audience"
                        rows="3"
                        placeholder="Describe your target audience (age, interests, demographics)"
                        class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      ></textarea>
                    </div>
                    
                    <div>
                      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Key Message/USP
                      </label>
                      <textarea
                        v-model="generatorForm.message"
                        rows="3"
                        placeholder="What's your unique selling proposition or key message?"
                        class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      ></textarea>
                    </div>
                  </div>
                  
                  <!-- Options Section -->
                  <div class="space-y-6">
                    <div>
                      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Color Scheme
                      </label>
                      <div class="grid grid-cols-3 gap-3">
                        <label 
                          v-for="color in colorSchemes"
                          :key="color.name"
                          class="flex items-center p-3 border border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                          :class="generatorForm.colorScheme === color.name ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : ''"
                        >
                          <input
                            v-model="generatorForm.colorScheme"
                            type="radio"
                            :value="color.name"
                            class="sr-only"
                          />
                          <div class="flex items-center space-x-2">
                            <div class="flex space-x-1">
                              <div 
                                v-for="colorValue in color.colors"
                                :key="colorValue"
                                class="w-4 h-4 rounded-full"
                                :style="{ backgroundColor: colorValue }"
                              ></div>
                            </div>
                            <span class="text-sm font-medium" :class="generatorForm.colorScheme === color.name ? 'text-blue-900 dark:text-blue-200' : 'text-gray-900 dark:text-white'">
                              {{ color.name }}
                            </span>
                          </div>
                        </label>
                      </div>
                    </div>
                    
                    <div>
                      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Style Preferences
                      </label>
                      <div class="space-y-2">
                        <label 
                          v-for="style in styleOptions"
                          :key="style"
                          class="flex items-center"
                        >
                          <input
                            v-model="generatorForm.styles"
                            type="checkbox"
                            :value="style"
                            class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 rounded"
                          />
                          <span class="ml-2 text-sm text-gray-700 dark:text-gray-300">{{ style }}</span>
                        </label>
                      </div>
                    </div>
                    
                    <div>
                      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Number of Variations
                      </label>
                      <select
                        v-model="generatorForm.variations"
                        class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="3">3 variations</option>
                        <option value="5">5 variations</option>
                        <option value="10">10 variations</option>
                      </select>
                    </div>
                    
                    <div>
                      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Dimensions
                      </label>
                      <select
                        v-model="generatorForm.dimensions"
                        class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="1080x1080">Square (1080x1080)</option>
                        <option value="1200x628">Landscape (1200x628)</option>
                        <option value="1080x1920">Story (1080x1920)</option>
                        <option value="1200x1200">Instagram Post (1200x1200)</option>
                      </select>
                    </div>
                  </div>
                </div>
                
                <div class="mt-6 text-center">
                  <button
                    @click="generateCreatives"
                    :disabled="isGenerating"
                    class="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
                  >
                    <i v-if="isGenerating" class="fas fa-spinner fa-spin mr-2"></i>
                    <i v-else class="fas fa-magic mr-2"></i>
                    {{ isGenerating ? 'Generating...' : 'Generate Creatives' }}
                  </button>
                </div>
              </div>
              
              <!-- Generated Results -->
              <div v-if="generatedCreatives.length > 0" class="generated-results">
                <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Generated Creatives
                </h3>
                
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div
                    v-for="creative in generatedCreatives"
                    :key="creative.id"
                    class="generated-creative bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    <div class="aspect-w-16 aspect-h-9 bg-gray-100 dark:bg-gray-700">
                      <img
                        :src="creative.preview"
                        :alt="creative.name"
                        class="w-full h-48 object-cover"
                      />
                    </div>
                    
                    <div class="p-4">
                      <h4 class="font-medium text-gray-900 dark:text-white mb-2">{{ creative.name }}</h4>
                      
                      <div class="flex items-center justify-between">
                        <div class="flex items-center space-x-2">
                          <button
                            @click="saveGenerated(creative)"
                            class="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                          >
                            Save
                          </button>
                          <button
                            @click="editGenerated(creative)"
                            class="px-3 py-1 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                          >
                            Edit
                          </button>
                        </div>
                        
                        <div class="flex items-center space-x-1">
                          <i class="fas fa-star text-yellow-400"></i>
                          <span class="text-sm text-gray-600 dark:text-gray-400">{{ creative.score }}/10</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Performance Analytics Tab -->
          <div v-if="activeTab === 'analytics'" class="performance-analytics">
            <div class="mb-6">
              <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Creative Performance Analytics
              </h2>
              
              <div class="flex items-center space-x-4">
                <select 
                  v-model="analyticsTimeframe"
                  class="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                  <option value="90d">Last 90 days</option>
                </select>
                
                <select 
                  v-model="analyticsMetric"
                  class="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="ctr">Click-Through Rate</option>
                  <option value="engagement">Engagement Rate</option>
                  <option value="conversions">Conversions</option>
                  <option value="roas">ROAS</option>
                </select>
              </div>
            </div>
            
            <!-- Performance Chart -->
            <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6 mb-8">
              <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-4">
                Performance Trends
              </h3>
              
              <div class="h-64 bg-gray-50 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                <div class="text-center">
                  <i class="fas fa-chart-line text-4xl text-gray-400 mb-4"></i>
                  <p class="text-gray-500 dark:text-gray-400">Performance chart will be displayed here</p>
                </div>
              </div>
            </div>
            
            <!-- Top Performing Creatives -->
            <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
              <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-4">
                Top Performing Creatives
              </h3>
              
              <div class="space-y-4">
                <div
                  v-for="creative in topPerformingCreatives"
                  :key="creative.id"
                  class="flex items-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
                >
                  <div class="flex-shrink-0 w-16 h-16 bg-gray-200 dark:bg-gray-600 rounded-lg overflow-hidden mr-4">
                    <img
                      :src="creative.thumbnail"
                      :alt="creative.name"
                      class="w-full h-full object-cover"
                    />
                  </div>
                  
                  <div class="flex-1">
                    <h4 class="font-medium text-gray-900 dark:text-white">{{ creative.name }}</h4>
                    <p class="text-sm text-gray-500 dark:text-gray-400">{{ creative.campaign }}</p>
                  </div>
                  
                  <div class="grid grid-cols-4 gap-4 text-center">
                    <div>
                      <div class="text-lg font-semibold text-gray-900 dark:text-white">{{ creative.metrics.ctr }}%</div>
                      <div class="text-xs text-gray-500 dark:text-gray-400">CTR</div>
                    </div>
                    <div>
                      <div class="text-lg font-semibold text-gray-900 dark:text-white">{{ creative.metrics.engagement }}%</div>
                      <div class="text-xs text-gray-500 dark:text-gray-400">Engagement</div>
                    </div>
                    <div>
                      <div class="text-lg font-semibold text-gray-900 dark:text-white">{{ creative.metrics.conversions }}</div>
                      <div class="text-xs text-gray-500 dark:text-gray-400">Conversions</div>
                    </div>
                    <div>
                      <div class="text-lg font-semibold text-gray-900 dark:text-white">{{ creative.metrics.roas }}x</div>
                      <div class="text-xs text-gray-500 dark:text-gray-400">ROAS</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

// Reactive data
const activeTab = ref('library')
const searchQuery = ref('')
const creativeFilter = ref('all')
const viewMode = ref('grid')
const analyticsTimeframe = ref('30d')
const analyticsMetric = ref('ctr')
const isGenerating = ref(false)

// Creative tabs
const creativeTabs = ref([
  { id: 'library', name: 'Creative Library', icon: 'fas fa-folder' },
  { id: 'generator', name: 'AI Generator', icon: 'fas fa-magic' },
  { id: 'analytics', name: 'Performance Analytics', icon: 'fas fa-chart-bar' }
])

// Generator form
const generatorForm = ref({
  type: 'image',
  industry: 'ecommerce',
  objective: 'conversions',
  audience: '',
  message: '',
  colorScheme: 'Modern',
  styles: [],
  variations: '5',
  dimensions: '1080x1080'
})

// Color schemes
const colorSchemes = ref([
  { name: 'Modern', colors: ['#3B82F6', '#1F2937', '#F3F4F6'] },
  { name: 'Vibrant', colors: ['#EF4444', '#F59E0B', '#10B981'] },
  { name: 'Elegant', colors: ['#6366F1', '#8B5CF6', '#EC4899'] },
  { name: 'Natural', colors: ['#059669', '#0D9488', '#84CC16'] },
  { name: 'Warm', colors: ['#F59E0B', '#EF4444', '#F97316'] },
  { name: 'Cool', colors: ['#3B82F6', '#06B6D4', '#8B5CF6'] }
])

// Style options
const styleOptions = ref([
  'Minimalist',
  'Bold & Dramatic',
  'Professional',
  'Playful',
  'Luxury',
  'Retro/Vintage',
  'Tech/Futuristic',
  'Hand-drawn/Artistic'
])

// Mock creative data
const creatives = ref([
  {
    id: 1,
    name: 'Summer Sale Banner',
    type: 'image',
    dimensions: '1200x628',
    size: '245 KB',
    thumbnail: '/images/creative1.jpg',
    performance: 'High',
    lastModified: '2 hours ago',
    metrics: { ctr: 3.2, engagement: 4.8 }
  },
  {
    id: 2,
    name: 'Product Demo Video',
    type: 'video',
    dimensions: '1920x1080',
    size: '12.3 MB',
    thumbnail: '/images/creative2.jpg',
    performance: 'Medium',
    lastModified: '1 day ago',
    metrics: { ctr: 2.1, engagement: 3.4 }
  },
  {
    id: 3,
    name: 'Feature Carousel',
    type: 'carousel',
    dimensions: '1080x1080',
    size: '1.2 MB',
    thumbnail: '/images/creative3.jpg',
    performance: 'High',
    lastModified: '3 days ago',
    metrics: { ctr: 4.1, engagement: 5.2 }
  },
  {
    id: 4,
    name: 'Brand Story Collection',
    type: 'collection',
    dimensions: '1200x1200',
    size: '2.8 MB',
    thumbnail: '/images/creative4.jpg',
    performance: 'Low',
    lastModified: '1 week ago',
    metrics: { ctr: 1.3, engagement: 2.1 }
  },
  {
    id: 5,
    name: 'Holiday Promotion',
    type: 'image',
    dimensions: '1080x1920',
    size: '567 KB',
    thumbnail: '/images/creative5.jpg',
    performance: 'Medium',
    lastModified: '2 weeks ago',
    metrics: { ctr: 2.8, engagement: 3.9 }
  },
  {
    id: 6,
    name: 'App Install Video',
    type: 'video',
    dimensions: '1080x1080',
    size: '8.7 MB',
    thumbnail: '/images/creative6.jpg',
    performance: 'High',
    lastModified: '3 weeks ago',
    metrics: { ctr: 3.7, engagement: 4.5 }
  }
])

// Generated creatives
const generatedCreatives = ref([])

// Top performing creatives
const topPerformingCreatives = ref([
  {
    id: 1,
    name: 'Summer Sale Banner',
    campaign: 'Summer Campaign 2024',
    thumbnail: '/images/creative1.jpg',
    metrics: { ctr: 3.2, engagement: 4.8, conversions: 127, roas: 4.2 }
  },
  {
    id: 3,
    name: 'Feature Carousel',
    campaign: 'Product Launch',
    thumbnail: '/images/creative3.jpg',
    metrics: { ctr: 4.1, engagement: 5.2, conversions: 89, roas: 3.8 }
  },
  {
    id: 6,
    name: 'App Install Video',
    campaign: 'Mobile App Campaign',
    thumbnail: '/images/creative6.jpg',
    metrics: { ctr: 3.7, engagement: 4.5, conversions: 156, roas: 5.1 }
  }
])

// Computed properties
const filteredCreatives = computed(() => {
  let filtered = creatives.value
  
  if (searchQuery.value) {
    filtered = filtered.filter(creative => 
      creative.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  }
  
  if (creativeFilter.value !== 'all') {
    filtered = filtered.filter(creative => creative.type === creativeFilter.value)
  }
  
  return filtered
})

// Methods
const getPerformanceBadgeClass = (performance: string) => {
  switch (performance) {
    case 'High':
      return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200'
    case 'Medium':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200'
    case 'Low':
      return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-200'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-200'
  }
}

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'video': return 'fas fa-play'
    case 'carousel': return 'fas fa-images'
    case 'collection': return 'fas fa-th-large'
    default: return 'fas fa-image'
  }
}

const selectCreative = (creative: any) => {
  console.log('Select creative:', creative)
}

const editCreative = (creative: any) => {
  console.log('Edit creative:', creative)
}

const duplicateCreative = (creative: any) => {
  console.log('Duplicate creative:', creative)
}

const downloadCreative = (creative: any) => {
  console.log('Download creative:', creative)
}

const generateCreatives = async () => {
  isGenerating.value = true
  
  // Simulate AI generation
  setTimeout(() => {
    generatedCreatives.value = [
      {
        id: 'gen1',
        name: 'AI Generated Creative 1',
        preview: '/images/generated1.jpg',
        score: 8.5
      },
      {
        id: 'gen2',
        name: 'AI Generated Creative 2',
        preview: '/images/generated2.jpg',
        score: 7.8
      },
      {
        id: 'gen3',
        name: 'AI Generated Creative 3',
        preview: '/images/generated3.jpg',
        score: 9.1
      }
    ]
    isGenerating.value = false
  }, 3000)
}

const saveGenerated = (creative: any) => {
  console.log('Save generated creative:', creative)
}

const editGenerated = (creative: any) => {
  console.log('Edit generated creative:', creative)
}

// Lifecycle
onMounted(() => {
  // Initialize creative studio
})
</script>

<style scoped>
.creative-studio {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.creative-card {
  transition: all 0.2s ease;
}

.creative-card:hover {
  transform: translateY(-2px);
}

.creative-row {
  transition: all 0.2s ease;
}

.creative-row:hover {
  transform: translateY(-1px);
}

.generated-creative {
  transition: all 0.2s ease;
}

.generated-creative:hover {
  transform: translateY(-2px);
}

@media (max-width: 768px) {
  .creative-studio {
    padding: 1rem;
  }
}
</style>


