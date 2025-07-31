<template>
  <div class="keyword-research-tool bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
    <!-- Header -->
    <div class="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
        <i class="fas fa-search text-blue-500 mr-2"></i>
        Keyword Research Tool
      </h3>
      <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
        Discover, analyze, and manage keywords for your campaigns
      </p>
    </div>

    <!-- Main Content -->
    <div class="p-4">
      <!-- Search Bar -->
      <div class="mb-6">
        <div class="flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-3">
          <div class="flex-grow relative">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <i class="fas fa-search text-gray-400"></i>
            </div>
            <input
              type="text"
              v-model="searchQuery"
              placeholder="Enter a keyword or phrase to research"
              class="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white text-sm"
              @keyup.enter="searchKeywords"
            >
          </div>
          <div class="flex space-x-2">
            <button 
              class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
              @click="searchKeywords"
            >
              <i class="fas fa-search mr-1.5"></i>
              Search
            </button>
            <button 
              class="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
              @click="clearSearch"
            >
              <i class="fas fa-times mr-1.5"></i>
              Clear
            </button>
          </div>
        </div>
        
        <!-- Advanced Options -->
        <div class="mt-3">
          <button 
            class="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 flex items-center"
            @click="showAdvancedOptions = !showAdvancedOptions"
          >
            <i :class="[showAdvancedOptions ? 'fas fa-chevron-down' : 'fas fa-chevron-right', 'mr-1.5']"></i>
            Advanced Options
          </button>
          
          <div v-if="showAdvancedOptions" class="mt-3 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label for="match-type" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Match Type</label>
              <select
                id="match-type"
                v-model="advancedOptions.matchType"
                class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
              >
                <option value="broad">Broad Match</option>
                <option value="phrase">Phrase Match</option>
                <option value="exact">Exact Match</option>
              </select>
            </div>
            
            <div>
              <label for="location" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location</label>
              <select
                id="location"
                v-model="advancedOptions.location"
                class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
              >
                <option value="us">United States</option>
                <option value="uk">United Kingdom</option>
                <option value="ca">Canada</option>
                <option value="au">Australia</option>
                <option value="global">Global</option>
              </select>
            </div>
            
            <div>
              <label for="language" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Language</label>
              <select
                id="language"
                v-model="advancedOptions.language"
                class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
                <option value="zh">Chinese</option>
              </select>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Tabs -->
      <div class="border-b border-gray-200 dark:border-gray-700 mb-4">
        <nav class="-mb-px flex space-x-6" aria-label="Tabs">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="activeTab = tab.id"
            :class="[
              'py-2 px-1 text-sm font-medium border-b-2 whitespace-nowrap',
              activeTab === tab.id
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:border-gray-600'
            ]"
          >
            <i :class="[tab.icon, 'mr-1']"></i>
            {{ tab.name }}
          </button>
        </nav>
      </div>
      
      <!-- Search Results Tab -->
      <div v-if="activeTab === 'results'" class="space-y-6">
        <!-- Loading State -->
        <div v-if="isLoading" class="flex justify-center items-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
        
        <!-- Empty State -->
        <div v-else-if="!searchPerformed" class="text-center py-12">
          <div class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-blue-100 dark:bg-blue-900 mb-4">
            <i class="fas fa-search text-blue-600 dark:text-blue-400 text-2xl"></i>
          </div>
          <h3 class="text-lg font-medium text-gray-900 dark:text-white">Start your keyword research</h3>
          <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Enter a keyword or phrase above to discover related keywords, search volumes, and competition metrics.
          </p>
        </div>
        
        <!-- No Results State -->
        <div v-else-if="keywordResults.length === 0" class="text-center py-12">
          <div class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-yellow-100 dark:bg-yellow-900 mb-4">
            <i class="fas fa-exclamation-triangle text-yellow-600 dark:text-yellow-400 text-2xl"></i>
          </div>
          <h3 class="text-lg font-medium text-gray-900 dark:text-white">No keywords found</h3>
          <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Try broadening your search or using different terms.
          </p>
        </div>
        
        <!-- Results Table -->
        <div v-else>
          <!-- Results Summary -->
          <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p class="text-sm text-gray-500 dark:text-gray-400">
              Found <span class="font-medium text-gray-900 dark:text-white">{{ keywordResults.length }}</span> keywords related to <span class="font-medium text-gray-900 dark:text-white">"{{ searchQuery }}"</span>
            </p>
            
            <div class="flex items-center space-x-3">
              <div class="relative">
                <select
                  v-model="sortBy"
                  class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white px-3 py-1.5 pr-8"
                >
                  <option value="relevance">Sort by: Relevance</option>
                  <option value="volume">Sort by: Search Volume</option>
                  <option value="competition">Sort by: Competition</option>
                  <option value="cpc">Sort by: CPC</option>
                </select>
              </div>
              
              <button 
                class="inline-flex items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
                @click="exportKeywords"
              >
                <i class="fas fa-download mr-1.5"></i>
                Export
              </button>
            </div>
          </div>
          
          <!-- Table -->
          <div class="overflow-x-auto bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
            <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    <div class="flex items-center">
                      <input
                        type="checkbox"
                        v-model="selectAll"
                        @change="toggleSelectAll"
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-700 rounded"
                      >
                    </div>
                  </th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Keyword</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Search Volume</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Competition</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">CPC</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Trend</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                <tr v-for="keyword in sortedKeywords" :key="keyword.id" class="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                      <input
                        type="checkbox"
                        v-model="keyword.selected"
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-700 rounded"
                      >
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900 dark:text-white">{{ keyword.text }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-500 dark:text-gray-400">{{ formatNumber(keyword.volume) }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                      <div 
                        class="w-16 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mr-2"
                      >
                        <div 
                          class="h-full rounded-full"
                          :class="getCompetitionColor(keyword.competition)"
                          :style="{ width: `${keyword.competition * 100}%` }"
                        ></div>
                      </div>
                      <span class="text-sm text-gray-500 dark:text-gray-400">{{ formatCompetition(keyword.competition) }}</span>
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-500 dark:text-gray-400">${{ keyword.cpc.toFixed(2) }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <!-- Trend Sparkline (placeholder) -->
                    <div class="flex items-center">
                      <div class="w-16 h-8 flex items-end space-x-0.5">
                        <div 
                          v-for="(point, index) in keyword.trend" 
                          :key="index"
                          class="w-1 bg-blue-500 dark:bg-blue-400"
                          :style="{ height: `${(point / 100) * 32}px` }"
                        ></div>
                      </div>
                      <span 
                        class="ml-2 text-sm"
                        :class="keyword.trendDirection === 'up' ? 'text-green-600 dark:text-green-400' : keyword.trendDirection === 'down' ? 'text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'"
                      >
                        <i :class="getTrendIcon(keyword.trendDirection)"></i>
                      </span>
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    <button 
                      class="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 mr-3"
                      @click="addToSavedKeywords(keyword)"
                      :disabled="isSaved(keyword)"
                      :class="isSaved(keyword) ? 'opacity-50 cursor-not-allowed' : ''"
                    >
                      <i class="fas fa-bookmark"></i>
                    </button>
                    <button 
                      class="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                      @click="addToCampaign(keyword)"
                    >
                      <i class="fas fa-plus-circle"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <!-- Bulk Actions -->
          <div class="mt-4 flex justify-between items-center">
            <div>
              <span class="text-sm text-gray-500 dark:text-gray-400">
                {{ selectedKeywordsCount }} keywords selected
              </span>
            </div>
            
            <div class="flex space-x-2">
              <button 
                class="inline-flex items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
                @click="addSelectedToSaved"
                :disabled="selectedKeywordsCount === 0"
                :class="selectedKeywordsCount === 0 ? 'opacity-50 cursor-not-allowed' : ''"
              >
                <i class="fas fa-bookmark mr-1.5"></i>
                Save Selected
              </button>
              <button 
                class="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
                @click="addSelectedToCampaign"
                :disabled="selectedKeywordsCount === 0"
                :class="selectedKeywordsCount === 0 ? 'opacity-50 cursor-not-allowed' : ''"
              >
                <i class="fas fa-plus-circle mr-1.5"></i>
                Add to Campaign
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Saved Keywords Tab -->
      <div v-if="activeTab === 'saved'" class="space-y-6">
        <!-- Empty State -->
        <div v-if="savedKeywords.length === 0" class="text-center py-12">
          <div class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-blue-100 dark:bg-blue-900 mb-4">
            <i class="fas fa-bookmark text-blue-600 dark:text-blue-400 text-2xl"></i>
          </div>
          <h3 class="text-lg font-medium text-gray-900 dark:text-white">No saved keywords</h3>
          <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Save keywords from your research to access them quickly later.
          </p>
        </div>
        
        <!-- Saved Keywords List -->
        <div v-else>
          <!-- Saved Keywords Controls -->
          <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p class="text-sm text-gray-500 dark:text-gray-400">
              <span class="font-medium text-gray-900 dark:text-white">{{ savedKeywords.length }}</span> saved keywords
            </p>
            
            <div class="flex items-center space-x-3">
              <div class="relative">
                <select
                  v-model="savedKeywordsGroup"
                  class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white px-3 py-1.5 pr-8"
                >
                  <option value="all">All Groups</option>
                  <option v-for="group in keywordGroups" :key="group.id" :value="group.id">{{ group.name }}</option>
                </select>
              </div>
              
              <button 
                class="inline-flex items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
                @click="showCreateGroupModal = true"
              >
                <i class="fas fa-folder-plus mr-1.5"></i>
                New Group
              </button>
            </div>
          </div>
          
          <!-- Table -->
          <div class="overflow-x-auto bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
            <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    <div class="flex items-center">
                      <input
                        type="checkbox"
                        v-model="selectAllSaved"
                        @change="toggleSelectAllSaved"
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-700 rounded"
                      >
                    </div>
                  </th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Keyword</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Search Volume</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Competition</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">CPC</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Group</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                <tr v-for="keyword in filteredSavedKeywords" :key="keyword.id" class="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                      <input
                        type="checkbox"
                        v-model="keyword.selected"
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-700 rounded"
                      >
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900 dark:text-white">{{ keyword.text }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-500 dark:text-gray-400">{{ formatNumber(keyword.volume) }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                      <div 
                        class="w-16 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mr-2"
                      >
                        <div 
                          class="h-full rounded-full"
                          :class="getCompetitionColor(keyword.competition)"
                          :style="{ width: `${keyword.competition * 100}%` }"
                        ></div>
                      </div>
                      <span class="text-sm text-gray-500 dark:text-gray-400">{{ formatCompetition(keyword.competition) }}</span>
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-500 dark:text-gray-400">${{ keyword.cpc.toFixed(2) }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <select
                      v-model="keyword.groupId"
                      class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white px-2 py-1 pr-6"
                      @change="updateKeywordGroup(keyword)"
                    >
                      <option value="">No Group</option>
                      <option v-for="group in keywordGroups" :key="group.id" :value="group.id">{{ group.name }}</option>
                    </select>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    <button 
                      class="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 mr-3"
                      @click="addToCampaign(keyword)"
                    >
                      <i class="fas fa-plus-circle"></i>
                    </button>
                    <button 
                      class="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                      @click="removeFromSaved(keyword)"
                    >
                      <i class="fas fa-trash-alt"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <!-- Bulk Actions -->
          <div class="mt-4 flex justify-between items-center">
            <div>
              <span class="text-sm text-gray-500 dark:text-gray-400">
                {{ selectedSavedKeywordsCount }} keywords selected
              </span>
            </div>
            
            <div class="flex space-x-2">
              <button 
                class="inline-flex items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
                @click="showAssignGroupModal = true"
                :disabled="selectedSavedKeywordsCount === 0"
                :class="selectedSavedKeywordsCount === 0 ? 'opacity-50 cursor-not-allowed' : ''"
              >
                <i class="fas fa-folder mr-1.5"></i>
                Assign to Group
              </button>
              <button 
                class="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
                @click="addSelectedToCampaign"
                :disabled="selectedSavedKeywordsCount === 0"
                :class="selectedSavedKeywordsCount === 0 ? 'opacity-50 cursor-not-allowed' : ''"
              >
                <i class="fas fa-plus-circle mr-1.5"></i>
                Add to Campaign
              </button>
              <button 
                class="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 dark:focus:ring-offset-gray-900"
                @click="removeSelectedFromSaved"
                :disabled="selectedSavedKeywordsCount === 0"
                :class="selectedSavedKeywordsCount === 0 ? 'opacity-50 cursor-not-allowed' : ''"
              >
                <i class="fas fa-trash-alt mr-1.5"></i>
                Delete Selected
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Negative Keywords Tab -->
      <div v-if="activeTab === 'negative'" class="space-y-6">
        <!-- Add Negative Keyword Form -->
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm p-4 mb-6">
          <h4 class="text-base font-medium text-gray-900 dark:text-white mb-3">Add Negative Keywords</h4>
          
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="col-span-2">
              <label for="negative-keyword" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Keyword</label>
              <input
                type="text"
                id="negative-keyword"
                v-model="negativeKeywordForm.text"
                placeholder="Enter a negative keyword"
                class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white text-sm"
              >
            </div>
            
            <div>
              <label for="negative-match-type" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Match Type</label>
              <select
                id="negative-match-type"
                v-model="negativeKeywordForm.matchType"
                class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
              >
                <option value="broad">Broad Match</option>
                <option value="phrase">Phrase Match</option>
                <option value="exact">Exact Match</option>
              </select>
            </div>
          </div>
          
          <div class="mt-3 flex justify-end">
            <button 
              class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
              @click="addNegativeKeyword"
              :disabled="!negativeKeywordForm.text"
              :class="!negativeKeywordForm.text ? 'opacity-50 cursor-not-allowed' : ''"
            >
              <i class="fas fa-plus mr-1.5"></i>
              Add Negative Keyword
            </button>
          </div>
        </div>
        
        <!-- Negative Keywords List -->
        <div>
          <!-- Empty State -->
          <div v-if="negativeKeywords.length === 0" class="text-center py-12">
            <div class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 dark:bg-red-900 mb-4">
              <i class="fas fa-ban text-red-600 dark:text-red-400 text-2xl"></i>
            </div>
            <h3 class="text-lg font-medium text-gray-900 dark:text-white">No negative keywords</h3>
            <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Add negative keywords to exclude unwanted traffic from your campaigns.
            </p>
          </div>
          
          <!-- Table -->
          <div v-else class="overflow-x-auto bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
            <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    <div class="flex items-center">
                      <input
                        type="checkbox"
                        v-model="selectAllNegative"
                        @change="toggleSelectAllNegative"
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-700 rounded"
                      >
                    </div>
                  </th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Keyword</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Match Type</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Added Date</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Applied To</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                <tr v-for="keyword in negativeKeywords" :key="keyword.id" class="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                      <input
                        type="checkbox"
                        v-model="keyword.selected"
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-700 rounded"
                      >
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900 dark:text-white">{{ keyword.text }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span 
                      class="px-2 py-1 text-xs rounded-full"
                      :class="getMatchTypeClass(keyword.matchType)"
                    >
                      {{ formatMatchType(keyword.matchType) }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-500 dark:text-gray-400">{{ formatDate(keyword.addedDate) }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-500 dark:text-gray-400">
                      {{ keyword.appliedTo.length }} campaign{{ keyword.appliedTo.length !== 1 ? 's' : '' }}
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    <button 
                      class="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 mr-3"
                      @click="editNegativeKeyword(keyword)"
                    >
                      <i class="fas fa-edit"></i>
                    </button>
                    <button 
                      class="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                      @click="removeNegativeKeyword(keyword)"
                    >
                      <i class="fas fa-trash-alt"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <!-- Bulk Actions -->
          <div v-if="negativeKeywords.length > 0" class="mt-4 flex justify-between items-center">
            <div>
              <span class="text-sm text-gray-500 dark:text-gray-400">
                {{ selectedNegativeKeywordsCount }} keywords selected
              </span>
            </div>
            
            <div class="flex space-x-2">
              <button 
                class="inline-flex items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
                @click="applyNegativeKeywordsToCampaign"
                :disabled="selectedNegativeKeywordsCount === 0"
                :class="selectedNegativeKeywordsCount === 0 ? 'opacity-50 cursor-not-allowed' : ''"
              >
                <i class="fas fa-link mr-1.5"></i>
                Apply to Campaign
              </button>
              <button 
                class="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 dark:focus:ring-offset-gray-900"
                @click="removeSelectedNegativeKeywords"
                :disabled="selectedNegativeKeywordsCount === 0"
                :class="selectedNegativeKeywordsCount === 0 ? 'opacity-50 cursor-not-allowed' : ''"
              >
                <i class="fas fa-trash-alt mr-1.5"></i>
                Delete Selected
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Create Keyword Group Modal -->
    <div v-if="showCreateGroupModal" class="fixed inset-0 z-10 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <!-- Background overlay -->
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 dark:bg-gray-900 dark:bg-opacity-75 transition-opacity" aria-hidden="true"></div>

        <!-- Modal panel -->
        <div class="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div class="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900 sm:mx-0 sm:h-10 sm:w-10">
                <i class="fas fa-folder-plus text-blue-600 dark:text-blue-400"></i>
              </div>
              <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white" id="modal-title">Create Keyword Group</h3>
                
                <div class="mt-4">
                  <label for="group-name" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Group Name</label>
                  <input
                    type="text"
                    id="group-name"
                    v-model="newGroupForm.name"
                    placeholder="Enter group name"
                    class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white text-sm"
                  >
                </div>
                
                <div class="mt-4">
                  <label for="group-description" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description (Optional)</label>
                  <textarea
                    id="group-description"
                    v-model="newGroupForm.description"
                    placeholder="Enter group description"
                    rows="3"
                    class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white text-sm"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 dark:bg-gray-900 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button 
              type="button" 
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900 sm:ml-3 sm:w-auto sm:text-sm"
              @click="createKeywordGroup"
              :disabled="!newGroupForm.name"
              :class="!newGroupForm.name ? 'opacity-50 cursor-not-allowed' : ''"
            >
              Create Group
            </button>
            <button 
              type="button" 
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-800 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              @click="showCreateGroupModal = false"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Assign to Group Modal -->
    <div v-if="showAssignGroupModal" class="fixed inset-0 z-10 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <!-- Background overlay -->
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 dark:bg-gray-900 dark:bg-opacity-75 transition-opacity" aria-hidden="true"></div>

        <!-- Modal panel -->
        <div class="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div class="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900 sm:mx-0 sm:h-10 sm:w-10">
                <i class="fas fa-folder text-blue-600 dark:text-blue-400"></i>
              </div>
              <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white" id="modal-title">Assign to Group</h3>
                
                <div class="mt-4">
                  <p class="text-sm text-gray-500 dark:text-gray-400 mb-3">
                    Assign {{ selectedSavedKeywordsCount }} selected keywords to a group:
                  </p>
                  
                  <div class="space-y-2">
                    <div class="flex items-center">
                      <input
                        id="no-group"
                        type="radio"
                        v-model="assignGroupId"
                        value=""
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-700"
                      >
                      <label for="no-group" class="ml-2 block text-sm text-gray-700 dark:text-gray-300">
                        No Group
                      </label>
                    </div>
                    
                    <div v-for="group in keywordGroups" :key="group.id" class="flex items-center">
                      <input
                        :id="`group-${group.id}`"
                        type="radio"
                        v-model="assignGroupId"
                        :value="group.id"
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-700"
                      >
                      <label :for="`group-${group.id}`" class="ml-2 block text-sm text-gray-700 dark:text-gray-300">
                        {{ group.name }}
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
              @click="assignToGroup"
            >
              Assign
            </button>
            <button 
              type="button" 
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-800 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              @click="showAssignGroupModal = false"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Add to Campaign Modal -->
    <div v-if="showAddToCampaignModal" class="fixed inset-0 z-10 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <!-- Background overlay -->
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 dark:bg-gray-900 dark:bg-opacity-75 transition-opacity" aria-hidden="true"></div>

        <!-- Modal panel -->
        <div class="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div class="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-green-100 dark:bg-green-900 sm:mx-0 sm:h-10 sm:w-10">
                <i class="fas fa-plus-circle text-green-600 dark:text-green-400"></i>
              </div>
              <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white" id="modal-title">Add to Campaign</h3>
                
                <div class="mt-4">
                  <p class="text-sm text-gray-500 dark:text-gray-400 mb-3">
                    Select a campaign to add {{ keywordsToAddCount }} keywords:
                  </p>
                  
                  <div>
                    <label for="campaign-select" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Campaign</label>
                    <select
                      id="campaign-select"
                      v-model="selectedCampaignId"
                      class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
                    >
                      <option v-for="campaign in campaigns" :key="campaign.id" :value="campaign.id">{{ campaign.name }}</option>
                    </select>
                  </div>
                  
                  <div class="mt-4">
                    <label for="ad-group-select" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Ad Group</label>
                    <select
                      id="ad-group-select"
                      v-model="selectedAdGroupId"
                      class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
                    >
                      <option v-for="adGroup in filteredAdGroups" :key="adGroup.id" :value="adGroup.id">{{ adGroup.name }}</option>
                    </select>
                  </div>
                  
                  <div class="mt-4">
                    <label for="match-type-select" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Match Type</label>
                    <select
                      id="match-type-select"
                      v-model="addToCampaignMatchType"
                      class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md dark:bg-gray-800 dark:text-white"
                    >
                      <option value="broad">Broad Match</option>
                      <option value="phrase">Phrase Match</option>
                      <option value="exact">Exact Match</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 dark:bg-gray-900 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button 
              type="button" 
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-gray-900 sm:ml-3 sm:w-auto sm:text-sm"
              @click="confirmAddToCampaign"
              :disabled="!selectedCampaignId || !selectedAdGroupId"
              :class="!selectedCampaignId || !selectedAdGroupId ? 'opacity-50 cursor-not-allowed' : ''"
            >
              Add Keywords
            </button>
            <button 
              type="button" 
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-800 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              @click="showAddToCampaignModal = false"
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
  name: 'KeywordResearchTool',
  data() {
    return {
      // Search state
      searchQuery: '',
      searchPerformed: false,
      isLoading: false,
      showAdvancedOptions: false,
      advancedOptions: {
        matchType: 'broad',
        location: 'us',
        language: 'en'
      },
      
      // Tabs
      activeTab: 'results',
      tabs: [
        { id: 'results', name: 'Search Results', icon: 'fas fa-search' },
        { id: 'saved', name: 'Saved Keywords', icon: 'fas fa-bookmark' },
        { id: 'negative', name: 'Negative Keywords', icon: 'fas fa-ban' }
      ],
      
      // Keywords data
      keywordResults: [],
      savedKeywords: [],
      negativeKeywords: [],
      keywordGroups: [],
      
      // Selection state
      selectAll: false,
      selectAllSaved: false,
      selectAllNegative: false,
      
      // Sorting and filtering
      sortBy: 'relevance',
      savedKeywordsGroup: 'all',
      
      // Forms
      negativeKeywordForm: {
        text: '',
        matchType: 'broad'
      },
      newGroupForm: {
        name: '',
        description: ''
      },
      
      // Modals
      showCreateGroupModal: false,
      showAssignGroupModal: false,
      showAddToCampaignModal: false,
      assignGroupId: '',
      
      // Campaign data
      selectedCampaignId: '',
      selectedAdGroupId: '',
      addToCampaignMatchType: 'broad',
      keywordsToAdd: [],
      
      // Mock data for campaigns and ad groups
      campaigns: [
        { id: 'camp1', name: 'Summer Sale 2023' },
        { id: 'camp2', name: 'Product Launch - Q3' },
        { id: 'camp3', name: 'Holiday Promotion' }
      ],
      adGroups: [
        { id: 'adg1', name: 'Electronics', campaignId: 'camp1' },
        { id: 'adg2', name: 'Apparel', campaignId: 'camp1' },
        { id: 'adg3', name: 'Home Goods', campaignId: 'camp2' },
        { id: 'adg4', name: 'Outdoor', campaignId: 'camp2' },
        { id: 'adg5', name: 'Gifts', campaignId: 'camp3' },
        { id: 'adg6', name: 'Seasonal', campaignId: 'camp3' }
      ]
    };
  },
  
  computed: {
    // Get sorted keywords based on sort selection
    sortedKeywords() {
      if (this.sortBy === 'volume') {
        return [...this.keywordResults].sort((a, b) => b.volume - a.volume);
      } else if (this.sortBy === 'competition') {
        return [...this.keywordResults].sort((a, b) => b.competition - a.competition);
      } else if (this.sortBy === 'cpc') {
        return [...this.keywordResults].sort((a, b) => b.cpc - a.cpc);
      }
      // Default: sort by relevance (as returned by API)
      return this.keywordResults;
    },
    
    // Filter saved keywords by selected group
    filteredSavedKeywords() {
      if (this.savedKeywordsGroup === 'all') {
        return this.savedKeywords;
      }
      return this.savedKeywords.filter(keyword => keyword.groupId === this.savedKeywordsGroup);
    },
    
    // Count of selected keywords
    selectedKeywordsCount() {
      return this.keywordResults.filter(keyword => keyword.selected).length;
    },
    
    // Count of selected saved keywords
    selectedSavedKeywordsCount() {
      return this.savedKeywords.filter(keyword => keyword.selected).length;
    },
    
    // Count of selected negative keywords
    selectedNegativeKeywordsCount() {
      return this.negativeKeywords.filter(keyword => keyword.selected).length;
    },
    
    // Count of keywords to add to campaign
    keywordsToAddCount() {
      return this.keywordsToAdd.length;
    },
    
    // Filter ad groups by selected campaign
    filteredAdGroups() {
      return this.adGroups.filter(adGroup => adGroup.campaignId === this.selectedCampaignId);
    }
  },
  
  methods: {
    // Search for keywords
    searchKeywords() {
      if (!this.searchQuery) return;
      
      this.isLoading = true;
      this.searchPerformed = true;
      
      // Simulate API call with timeout
      setTimeout(() => {
        // Generate mock results
        this.keywordResults = this.generateMockKeywordResults();
        this.isLoading = false;
      }, 1500);
    },
    
    // Generate mock keyword results based on search query
    generateMockKeywordResults() {
      const baseKeywords = [
        { text: this.searchQuery, volume: Math.floor(Math.random() * 10000) + 5000 },
        { text: `best ${this.searchQuery}`, volume: Math.floor(Math.random() * 5000) + 2000 },
        { text: `${this.searchQuery} online`, volume: Math.floor(Math.random() * 4000) + 1000 },
        { text: `cheap ${this.searchQuery}`, volume: Math.floor(Math.random() * 3000) + 500 },
        { text: `${this.searchQuery} near me`, volume: Math.floor(Math.random() * 8000) + 3000 },
        { text: `${this.searchQuery} review`, volume: Math.floor(Math.random() * 2000) + 1000 },
        { text: `${this.searchQuery} price`, volume: Math.floor(Math.random() * 3000) + 1500 },
        { text: `buy ${this.searchQuery}`, volume: Math.floor(Math.random() * 6000) + 2000 },
        { text: `${this.searchQuery} comparison`, volume: Math.floor(Math.random() * 1500) + 500 },
        { text: `top ${this.searchQuery}`, volume: Math.floor(Math.random() * 4000) + 1000 }
      ];
      
      return baseKeywords.map((keyword, index) => {
        // Generate random trend data (6 points)
        const trend = Array.from({ length: 6 }, () => Math.floor(Math.random() * 100));
        
        // Determine trend direction
        const trendStart = trend[0];
        const trendEnd = trend[trend.length - 1];
        let trendDirection = 'stable';
        if (trendEnd > trendStart * 1.1) trendDirection = 'up';
        if (trendEnd < trendStart * 0.9) trendDirection = 'down';
        
        return {
          id: `kw-${index}`,
          text: keyword.text,
          volume: keyword.volume,
          competition: Math.random().toFixed(2),
          cpc: (Math.random() * 5 + 0.5).toFixed(2),
          trend,
          trendDirection,
          selected: false
        };
      });
    },
    
    // Clear search
    clearSearch() {
      this.searchQuery = '';
      this.keywordResults = [];
      this.searchPerformed = false;
      this.selectAll = false;
    },
    
    // Toggle select all keywords
    toggleSelectAll() {
      this.keywordResults.forEach(keyword => {
        keyword.selected = this.selectAll;
      });
    },
    
    // Toggle select all saved keywords
    toggleSelectAllSaved() {
      this.savedKeywords.forEach(keyword => {
        keyword.selected = this.selectAllSaved;
      });
    },
    
    // Toggle select all negative keywords
    toggleSelectAllNegative() {
      this.negativeKeywords.forEach(keyword => {
        keyword.selected = this.selectAllNegative;
      });
    },
    
    // Add a keyword to saved keywords
    addToSavedKeywords(keyword) {
      if (this.isSaved(keyword)) return;
      
      const savedKeyword = { ...keyword, groupId: '' };
      this.savedKeywords.push(savedKeyword);
      
      // Show success notification
      this.$toast.success(`Keyword "${keyword.text}" saved successfully`);
    },
    
    // Check if a keyword is already saved
    isSaved(keyword) {
      return this.savedKeywords.some(saved => saved.text === keyword.text);
    },
    
    // Add selected keywords to saved keywords
    addSelectedToSaved() {
      const selectedKeywords = this.keywordResults.filter(keyword => keyword.selected);
      
      selectedKeywords.forEach(keyword => {
        if (!this.isSaved(keyword)) {
          const savedKeyword = { ...keyword, groupId: '' };
          this.savedKeywords.push(savedKeyword);
        }
      });
      
      // Show success notification
      this.$toast.success(`${selectedKeywords.length} keywords saved successfully`);
      
      // Reset selection
      this.selectAll = false;
      this.keywordResults.forEach(keyword => {
        keyword.selected = false;
      });
    },
    
    // Remove a keyword from saved keywords
    removeFromSaved(keyword) {
      const index = this.savedKeywords.findIndex(saved => saved.id === keyword.id);
      if (index !== -1) {
        this.savedKeywords.splice(index, 1);
        this.$toast.success(`Keyword "${keyword.text}" removed from saved`);
      }
    },
    
    // Remove selected keywords from saved keywords
    removeSelectedFromSaved() {
      const selectedKeywords = this.savedKeywords.filter(keyword => keyword.selected);
      const selectedCount = selectedKeywords.length;
      
      selectedKeywords.forEach(keyword => {
        const index = this.savedKeywords.findIndex(saved => saved.id === keyword.id);
        if (index !== -1) {
          this.savedKeywords.splice(index, 1);
        }
      });
      
      this.$toast.success(`${selectedCount} keywords removed from saved`);
      this.selectAllSaved = false;
    },
    
    // Create a new keyword group
    createKeywordGroup() {
      if (!this.newGroupForm.name) return;
      
      const newGroup = {
        id: `group-${Date.now()}`,
        name: this.newGroupForm.name,
        description: this.newGroupForm.description,
        createdAt: new Date()
      };
      
      this.keywordGroups.push(newGroup);
      this.$toast.success(`Group "${newGroup.name}" created successfully`);
      
      // Reset form and close modal
      this.newGroupForm.name = '';
      this.newGroupForm.description = '';
      this.showCreateGroupModal = false;
    },
    
    // Update a keyword's group
    updateKeywordGroup(keyword) {
      this.$toast.success(`Keyword "${keyword.text}" assigned to group`);
    },
    
    // Assign selected keywords to a group
    assignToGroup() {
      const selectedKeywords = this.savedKeywords.filter(keyword => keyword.selected);
      
      selectedKeywords.forEach(keyword => {
        keyword.groupId = this.assignGroupId;
      });
      
      const groupName = this.assignGroupId 
        ? this.keywordGroups.find(group => group.id === this.assignGroupId).name 
        : 'No Group';
      
      this.$toast.success(`${selectedKeywords.length} keywords assigned to ${groupName}`);
      this.showAssignGroupModal = false;
      this.selectAllSaved = false;
      
      // Reset selection
      this.savedKeywords.forEach(keyword => {
        keyword.selected = false;
      });
    },
    
    // Add a keyword to campaign
    addToCampaign(keyword) {
      this.keywordsToAdd = [keyword];
      this.showAddToCampaignModal = true;
      
      // Set default campaign and ad group if not already set
      if (!this.selectedCampaignId && this.campaigns.length > 0) {
        this.selectedCampaignId = this.campaigns[0].id;
      }
      
      if (this.filteredAdGroups.length > 0) {
        this.selectedAdGroupId = this.filteredAdGroups[0].id;
      }
    },
    
    // Add selected keywords to campaign
    addSelectedToCampaign() {
      // Determine which tab we're on and get selected keywords
      let selectedKeywords = [];
      
      if (this.activeTab === 'results') {
        selectedKeywords = this.keywordResults.filter(keyword => keyword.selected);
      } else if (this.activeTab === 'saved') {
        selectedKeywords = this.savedKeywords.filter(keyword => keyword.selected);
      }
      
      if (selectedKeywords.length === 0) return;
      
      this.keywordsToAdd = selectedKeywords;
      this.showAddToCampaignModal = true;
      
      // Set default campaign and ad group if not already set
      if (!this.selectedCampaignId && this.campaigns.length > 0) {
        this.selectedCampaignId = this.campaigns[0].id;
      }
      
      if (this.filteredAdGroups.length > 0) {
        this.selectedAdGroupId = this.filteredAdGroups[0].id;
      }
    },
    
    // Confirm adding keywords to campaign
    confirmAddToCampaign() {
      if (!this.selectedCampaignId || !this.selectedAdGroupId) return;
      
      const campaignName = this.campaigns.find(c => c.id === this.selectedCampaignId).name;
      const adGroupName = this.adGroups.find(a => a.id === this.selectedAdGroupId).name;
      
      this.$toast.success(`${this.keywordsToAdd.length} keywords added to ${campaignName} / ${adGroupName}`);
      
      // Reset selection and close modal
      if (this.activeTab === 'results') {
        this.selectAll = false;
        this.keywordResults.forEach(keyword => {
          keyword.selected = false;
        });
      } else if (this.activeTab === 'saved') {
        this.selectAllSaved = false;
        this.savedKeywords.forEach(keyword => {
          keyword.selected = false;
        });
      }
      
      this.showAddToCampaignModal = false;
      this.keywordsToAdd = [];
    },
    
    // Add a negative keyword
    addNegativeKeyword() {
      if (!this.negativeKeywordForm.text) return;
      
      const newNegativeKeyword = {
        id: `neg-${Date.now()}`,
        text: this.negativeKeywordForm.text,
        matchType: this.negativeKeywordForm.matchType,
        addedDate: new Date(),
        appliedTo: [],
        selected: false
      };
      
      this.negativeKeywords.push(newNegativeKeyword);
      this.$toast.success(`Negative keyword "${newNegativeKeyword.text}" added successfully`);
      
      // Reset form
      this.negativeKeywordForm.text = '';
    },
    
    // Edit a negative keyword
    editNegativeKeyword(keyword) {
      // In a real app, this would open an edit modal
      this.$toast.info(`Edit functionality would be implemented here`);
    },
    
    // Remove a negative keyword
    removeNegativeKeyword(keyword) {
      const index = this.negativeKeywords.findIndex(neg => neg.id === keyword.id);
      if (index !== -1) {
        this.negativeKeywords.splice(index, 1);
        this.$toast.success(`Negative keyword "${keyword.text}" removed successfully`);
      }
    },
    
    // Remove selected negative keywords
    removeSelectedNegativeKeywords() {
      const selectedKeywords = this.negativeKeywords.filter(keyword => keyword.selected);
      const selectedCount = selectedKeywords.length;
      
      selectedKeywords.forEach(keyword => {
        const index = this.negativeKeywords.findIndex(neg => neg.id === keyword.id);
        if (index !== -1) {
          this.negativeKeywords.splice(index, 1);
        }
      });
      
      this.$toast.success(`${selectedCount} negative keywords removed successfully`);
      this.selectAllNegative = false;
    },
    
    // Apply negative keywords to campaign
    applyNegativeKeywordsToCampaign() {
      const selectedKeywords = this.negativeKeywords.filter(keyword => keyword.selected);
      if (selectedKeywords.length === 0) return;
      
      // In a real app, this would open a modal to select campaigns
      this.$toast.info(`Apply to campaign functionality would be implemented here`);
      
      // Reset selection
      this.selectAllNegative = false;
      this.negativeKeywords.forEach(keyword => {
        keyword.selected = false;
      });
    },
    
    // Export keywords to CSV
    exportKeywords() {
      // In a real app, this would generate and download a CSV file
      this.$toast.info(`Export functionality would be implemented here`);
    },
    
    // Format number with commas
    formatNumber(num) {
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    },
    
    // Format competition level
    formatCompetition(value) {
      const val = parseFloat(value);
      if (val < 0.3) return 'Low';
      if (val < 0.7) return 'Medium';
      return 'High';
    },
    
    // Get competition color class
    getCompetitionColor(value) {
      const val = parseFloat(value);
      if (val < 0.3) return 'bg-green-500 dark:bg-green-400';
      if (val < 0.7) return 'bg-yellow-500 dark:bg-yellow-400';
      return 'bg-red-500 dark:bg-red-400';
    },
    
    // Get trend icon
    getTrendIcon(direction) {
      if (direction === 'up') return 'fas fa-arrow-up';
      if (direction === 'down') return 'fas fa-arrow-down';
      return 'fas fa-minus';
    },
    
    // Format match type
    formatMatchType(type) {
      return type.charAt(0).toUpperCase() + type.slice(1);
    },
    
    // Get match type class
    getMatchTypeClass(type) {
      if (type === 'broad') return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      if (type === 'phrase') return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      if (type === 'exact') return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      return '';
    },
    
    // Format date
    formatDate(date) {
      return new Date(date).toLocaleDateString();
    }
  },
  
  mounted() {
    // Initialize with some mock data
    this.keywordGroups = [
      { id: 'group1', name: 'Brand Terms', description: 'Keywords related to our brand', createdAt: new Date() },
      { id: 'group2', name: 'Competitors', description: 'Keywords related to competitors', createdAt: new Date() },
      { id: 'group3', name: 'Product Features', description: 'Keywords highlighting product features', createdAt: new Date() }
    ];
    
    // Add some mock negative keywords
    this.negativeKeywords = [
      { 
        id: 'neg1', 
        text: 'free', 
        matchType: 'broad', 
        addedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), 
        appliedTo: ['camp1', 'camp2'],
        selected: false
      },
      { 
        id: 'neg2', 
        text: 'cheap', 
        matchType: 'phrase', 
        addedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), 
        appliedTo: ['camp1'],
        selected: false
      },
      { 
        id: 'neg3', 
        text: 'discount', 
        matchType: 'exact', 
        addedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), 
        appliedTo: ['camp3'],
        selected: false
      }
    ];
  }
};
</script>

<style scoped>
/* Additional component-specific styles can be added here */
</style>


