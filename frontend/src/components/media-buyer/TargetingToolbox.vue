<template>
  <div class="targeting-toolbox bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
    <!-- Header -->
    <div class="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
        <i class="fas fa-bullseye text-red-500 mr-2"></i>
        Targeting Toolbox
      </h3>
      <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
        Define and manage audience targeting for your campaigns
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
                ? 'border-red-500 text-red-600 dark:text-red-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
            ]"
          >
            <i :class="[tab.icon, 'mr-2']"></i>
            {{ tab.name }}
          </button>
        </nav>
      </div>

      <!-- Tab Content -->
      <div class="mt-4">
        <!-- Audience Builder -->
        <div v-if="activeTab === 'audience-builder'" class="space-y-6">
          <!-- Audience Name & Description -->
          <div class="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Audience Name</label>
                <input 
                  type="text" 
                  v-model="audience.name" 
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 dark:bg-gray-800 dark:text-white"
                  placeholder="E.g., High-Value Customers"
                >
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Estimated Reach</label>
                <div class="bg-white dark:bg-gray-800 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md text-gray-700 dark:text-gray-300">
                  {{ formatNumber(audienceReach) }} people
                </div>
              </div>
            </div>
            <div class="mt-3">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
              <textarea 
                v-model="audience.description" 
                rows="2"
                class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 dark:bg-gray-800 dark:text-white"
                placeholder="Describe this audience for future reference"
              ></textarea>
            </div>
          </div>

          <!-- Demographics -->
          <div class="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
            <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center">
              <i class="fas fa-users text-gray-500 mr-2"></i>
              Demographics
            </h4>
            <div class="space-y-4">
              <!-- Age Range -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Age Range</label>
                <div class="flex items-center space-x-2">
                  <span class="text-sm text-gray-500 dark:text-gray-400">{{ audience.demographics.ageRange[0] }}</span>
                  <input 
                    type="range" 
                    v-model="audience.demographics.ageRange[0]" 
                    min="13" 
                    max="65" 
                    class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  >
                  <input 
                    type="range" 
                    v-model="audience.demographics.ageRange[1]" 
                    min="13" 
                    max="65" 
                    class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  >
                  <span class="text-sm text-gray-500 dark:text-gray-400">{{ audience.demographics.ageRange[1] }}+</span>
                </div>
              </div>
              
              <!-- Gender -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Gender</label>
                <div class="flex space-x-4">
                  <label class="inline-flex items-center">
                    <input type="checkbox" v-model="audience.demographics.gender.male" class="form-checkbox text-red-600">
                    <span class="ml-2 text-sm text-gray-700 dark:text-gray-300">Male</span>
                  </label>
                  <label class="inline-flex items-center">
                    <input type="checkbox" v-model="audience.demographics.gender.female" class="form-checkbox text-red-600">
                    <span class="ml-2 text-sm text-gray-700 dark:text-gray-300">Female</span>
                  </label>
                  <label class="inline-flex items-center">
                    <input type="checkbox" v-model="audience.demographics.gender.other" class="form-checkbox text-red-600">
                    <span class="ml-2 text-sm text-gray-700 dark:text-gray-300">Other</span>
                  </label>
                </div>
              </div>
              
              <!-- Languages -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Languages</label>
                <div class="relative">
                  <select
                    v-model="selectedLanguage"
                    class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 dark:bg-gray-800 dark:text-white"
                  >
                    <option value="">Select a language</option>
                    <option v-for="lang in availableLanguages" :key="lang.code" :value="lang.code">{{ lang.name }}</option>
                  </select>
                  <button 
                    @click="addLanguage"
                    class="absolute right-2 top-2 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
                    :disabled="!selectedLanguage"
                  >
                    <i class="fas fa-plus-circle"></i>
                  </button>
                </div>
                <div class="flex flex-wrap gap-2 mt-2">
                  <div 
                    v-for="lang in audience.demographics.languages" 
                    :key="lang.code"
                    class="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 text-xs px-2 py-1 rounded-full flex items-center"
                  >
                    {{ lang.name }}
                    <button @click="removeLanguage(lang.code)" class="ml-1 text-red-700 dark:text-red-300 hover:text-red-900 dark:hover:text-red-100">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Location Targeting -->
          <div class="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
            <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center">
              <i class="fas fa-map-marker-alt text-gray-500 mr-2"></i>
              Location
            </h4>
            <div class="space-y-4">
              <!-- Location Type -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Location Type</label>
                <div class="flex space-x-4">
                  <label class="inline-flex items-center">
                    <input 
                      type="radio" 
                      v-model="audience.location.type" 
                      value="countries" 
                      class="form-radio text-red-600"
                    >
                    <span class="ml-2 text-sm text-gray-700 dark:text-gray-300">Countries</span>
                  </label>
                  <label class="inline-flex items-center">
                    <input 
                      type="radio" 
                      v-model="audience.location.type" 
                      value="regions" 
                      class="form-radio text-red-600"
                    >
                    <span class="ml-2 text-sm text-gray-700 dark:text-gray-300">Regions/States</span>
                  </label>
                  <label class="inline-flex items-center">
                    <input 
                      type="radio" 
                      v-model="audience.location.type" 
                      value="cities" 
                      class="form-radio text-red-600"
                    >
                    <span class="ml-2 text-sm text-gray-700 dark:text-gray-300">Cities</span>
                  </label>
                  <label class="inline-flex items-center">
                    <input 
                      type="radio" 
                      v-model="audience.location.type" 
                      value="radius" 
                      class="form-radio text-red-600"
                    >
                    <span class="ml-2 text-sm text-gray-700 dark:text-gray-300">Radius</span>
                  </label>
                </div>
              </div>
              
              <!-- Location Selection -->
              <div v-if="audience.location.type === 'countries'">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Countries</label>
                <div class="relative">
                  <select
                    v-model="selectedCountry"
                    class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 dark:bg-gray-800 dark:text-white"
                  >
                    <option value="">Select a country</option>
                    <option v-for="country in availableCountries" :key="country.code" :value="country.code">{{ country.name }}</option>
                  </select>
                  <button 
                    @click="addCountry"
                    class="absolute right-2 top-2 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
                    :disabled="!selectedCountry"
                  >
                    <i class="fas fa-plus-circle"></i>
                  </button>
                </div>
                <div class="flex flex-wrap gap-2 mt-2">
                  <div 
                    v-for="country in audience.location.countries" 
                    :key="country.code"
                    class="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 text-xs px-2 py-1 rounded-full flex items-center"
                  >
                    {{ country.name }}
                    <button @click="removeCountry(country.code)" class="ml-1 text-red-700 dark:text-red-300 hover:text-red-900 dark:hover:text-red-100">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </div>
              </div>
              
              <div v-if="audience.location.type === 'radius'">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Radius Targeting</label>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <input 
                      type="text" 
                      v-model="audience.location.radius.location" 
                      class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 dark:bg-gray-800 dark:text-white"
                      placeholder="Enter location (e.g., New York, NY)"
                    >
                  </div>
                  <div class="flex items-center space-x-2">
                    <input 
                      type="range" 
                      v-model.number="audience.location.radius.distance" 
                      min="1" 
                      max="50" 
                      class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                    >
                    <span class="text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap">{{ audience.location.radius.distance }} miles</span>
                  </div>
                </div>
                <div class="mt-2 bg-gray-100 dark:bg-gray-700 h-40 rounded-lg flex items-center justify-center">
                  <p class="text-gray-500 dark:text-gray-400 text-sm">[Map Visualization Placeholder]</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Interests & Behaviors -->
          <div class="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
            <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center">
              <i class="fas fa-heart text-gray-500 mr-2"></i>
              Interests & Behaviors
            </h4>
            <div class="space-y-4">
              <!-- Interests -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Interests</label>
                <div class="relative">
                  <input 
                    type="text" 
                    v-model="interestInput"
                    @keydown.enter.prevent="addInterest"
                    class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 dark:bg-gray-800 dark:text-white"
                    placeholder="Type an interest and press Enter"
                  >
                  <button 
                    @click="addInterest"
                    class="absolute right-2 top-2 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
                    :disabled="!interestInput.trim()"
                  >
                    <i class="fas fa-plus-circle"></i>
                  </button>
                </div>
                <div class="flex flex-wrap gap-2 mt-2">
                  <div 
                    v-for="(interest, index) in audience.interests" 
                    :key="index"
                    class="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 text-xs px-2 py-1 rounded-full flex items-center"
                  >
                    {{ interest }}
                    <button @click="removeInterest(index)" class="ml-1 text-red-700 dark:text-red-300 hover:text-red-900 dark:hover:text-red-100">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </div>
              </div>
              
              <!-- Behaviors -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Behaviors</label>
                <div class="space-y-2">
                  <div v-for="(category, index) in behaviorCategories" :key="index">
                    <div class="flex items-center justify-between cursor-pointer" @click="toggleBehaviorCategory(index)">
                      <span class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ category.name }}</span>
                      <i :class="[category.expanded ? 'fas fa-chevron-up' : 'fas fa-chevron-down', 'text-gray-500 dark:text-gray-400']"></i>
                    </div>
                    <div v-if="category.expanded" class="pl-4 mt-1 space-y-1">
                      <label v-for="behavior in category.behaviors" :key="behavior.id" class="flex items-center">
                        <input 
                          type="checkbox" 
                          v-model="audience.behaviors" 
                          :value="behavior.id"
                          class="form-checkbox text-red-600"
                        >
                        <span class="ml-2 text-sm text-gray-600 dark:text-gray-400">{{ behavior.name }}</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Custom Audiences -->
          <div class="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
            <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center">
              <i class="fas fa-user-tag text-gray-500 mr-2"></i>
              Custom Audiences
            </h4>
            <div class="space-y-4">
              <!-- Include/Exclude Existing Audiences -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Include Existing Audiences</label>
                <select
                  v-model="selectedIncludeAudience"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 dark:bg-gray-800 dark:text-white"
                >
                  <option value="">Select an audience to include</option>
                  <option v-for="aud in savedAudiences" :key="aud.id" :value="aud.id">{{ aud.name }}</option>
                </select>
                <div class="flex flex-wrap gap-2 mt-2">
                  <div 
                    v-for="aud in audience.customAudiences.include" 
                    :key="aud.id"
                    class="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 text-xs px-2 py-1 rounded-full flex items-center"
                  >
                    <i class="fas fa-plus-circle mr-1"></i>
                    {{ aud.name }}
                    <button @click="removeIncludeAudience(aud.id)" class="ml-1 text-green-700 dark:text-green-300 hover:text-green-900 dark:hover:text-green-100">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Exclude Audiences</label>
                <select
                  v-model="selectedExcludeAudience"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 dark:bg-gray-800 dark:text-white"
                >
                  <option value="">Select an audience to exclude</option>
                  <option v-for="aud in savedAudiences" :key="aud.id" :value="aud.id">{{ aud.name }}</option>
                </select>
                <div class="flex flex-wrap gap-2 mt-2">
                  <div 
                    v-for="aud in audience.customAudiences.exclude" 
                    :key="aud.id"
                    class="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 text-xs px-2 py-1 rounded-full flex items-center"
                  >
                    <i class="fas fa-minus-circle mr-1"></i>
                    {{ aud.name }}
                    <button @click="removeExcludeAudience(aud.id)" class="ml-1 text-red-700 dark:text-red-300 hover:text-red-900 dark:hover:text-red-100">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </div>
              </div>
              
              <!-- Customer List Upload -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Upload Customer List</label>
                <div class="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-4 text-center">
                  <div class="space-y-2">
                    <i class="fas fa-upload text-gray-400 text-2xl"></i>
                    <p class="text-sm text-gray-500 dark:text-gray-400">Drag and drop a CSV file or click to browse</p>
                    <p class="text-xs text-gray-400 dark:text-gray-500">Supported formats: CSV, TXT (max 10MB)</p>
                    <button class="px-3 py-1 text-sm text-red-600 dark:text-red-400 border border-red-600 dark:border-red-400 rounded-md hover:bg-red-50 dark:hover:bg-red-900/30">
                      Browse Files
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="flex justify-end space-x-3 pt-4">
            <button 
              type="button" 
              class="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              Cancel
            </button>
            <button 
              type="button" 
              class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              @click="saveAudience"
            >
              Save Audience
            </button>
          </div>
        </div>

        <!-- Saved Audiences -->
        <div v-if="activeTab === 'saved-audiences'" class="space-y-4">
          <div class="flex justify-between items-center">
            <h4 class="text-md font-medium text-gray-700 dark:text-gray-300">Saved Audiences</h4>
            <div class="flex space-x-2">
              <input
                type="text"
                v-model="audienceSearch"
                class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
                placeholder="Search audiences"
              >
              <button
                @click="activeTab = 'audience-builder'"
                class="inline-flex items-center px-3 py-1.5 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                <i class="fas fa-plus mr-1"></i>
                New Audience
              </button>
            </div>
          </div>

          <!-- Audiences Table -->
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Size</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Created</th>
                  <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                <tr v-for="aud in filteredSavedAudiences" :key="aud.id">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                      <div class="flex-shrink-0 h-8 w-8 rounded-full bg-red-100 dark:bg-red-900 flex items-center justify-center">
                        <i class="fas fa-users text-red-600 dark:text-red-400"></i>
                      </div>
                      <div class="ml-4">
                        <div class="text-sm font-medium text-gray-900 dark:text-white">{{ aud.name }}</div>
                        <div class="text-sm text-gray-500 dark:text-gray-400">{{ truncate(aud.description, 40) }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-900 dark:text-white">{{ formatNumber(aud.size) }}</div>
                    <div class="text-xs text-gray-500 dark:text-gray-400">Estimated reach</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span
                      :class="[
                        'px-2 inline-flex text-xs leading-5 font-semibold rounded-full',
                        aud.type === 'custom' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                      ]"
                    >
                      {{ capitalize(aud.type) }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {{ formatDate(aud.createdAt) }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button class="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300 mr-3">
                      <i class="fas fa-edit"></i>
                    </button>
                    <button class="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300 mr-3">
                      <i class="fas fa-copy"></i>
                    </button>
                    <button class="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300">
                      <i class="fas fa-trash-alt"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Lookalike Audiences -->
        <div v-if="activeTab === 'lookalike-audiences'" class="space-y-6">
          <div class="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
            <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-3">Create Lookalike Audience</h4>
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Source Audience</label>
                <select
                  v-model="lookalike.sourceAudienceId"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 dark:bg-gray-800 dark:text-white"
                >
                  <option value="">Select a source audience</option>
                  <option v-for="aud in savedAudiences" :key="aud.id" :value="aud.id">{{ aud.name }}</option>
                </select>
                <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Select a high-quality audience that represents your best customers
                </p>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Audience Name</label>
                <input 
                  type="text" 
                  v-model="lookalike.name" 
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 dark:bg-gray-800 dark:text-white"
                  placeholder="E.g., Lookalike of High-Value Customers"
                >
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location</label>
                <select
                  v-model="lookalike.location"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 dark:bg-gray-800 dark:text-white"
                >
                  <option value="">Select location</option>
                  <option v-for="country in availableCountries" :key="country.code" :value="country.code">{{ country.name }}</option>
                </select>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Audience Size</label>
                <div class="flex items-center space-x-2">
                  <input 
                    type="range" 
                    v-model.number="lookalike.percentage" 
                    min="1" 
                    max="10" 
                    step="1"
                    class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  >
                  <span class="text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap">{{ lookalike.percentage }}%</span>
                </div>
                <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  1% represents the users who most closely match your source audience. Increasing the percentage includes more users but reduces similarity.
                </p>
              </div>
              
              <div class="pt-2">
                <button
                  @click="createLookalike"
                  class="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  :disabled="!lookalike.sourceAudienceId || !lookalike.name || !lookalike.location"
                >
                  <i class="fas fa-users mr-2"></i>
                  Create Lookalike Audience
                </button>
              </div>
            </div>
          </div>
          
          <!-- Existing Lookalike Audiences -->
          <div class="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
            <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-3">Existing Lookalike Audiences</h4>
            <div class="space-y-4">
              <div v-for="(la, index) in lookalikeAudiences" :key="index" class="border border-gray-200 dark:border-gray-700 rounded-lg p-3">
                <div class="flex justify-between items-start">
                  <div>
                    <h5 class="text-sm font-medium text-gray-800 dark:text-white">{{ la.name }}</h5>
                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Based on: {{ la.sourceName }}</p>
                  </div>
                  <div class="flex space-x-2">
                    <button class="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300">
                      <i class="fas fa-edit"></i>
                    </button>
                    <button class="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300">
                      <i class="fas fa-trash-alt"></i>
                    </button>
                  </div>
                </div>
                <div class="mt-2 flex items-center justify-between">
                  <div class="flex items-center">
                    <span class="text-xs font-medium text-gray-700 dark:text-gray-300">{{ la.location }}</span>
                    <span class="mx-2 text-gray-400">•</span>
                    <span class="text-xs font-medium text-gray-700 dark:text-gray-300">{{ la.percentage }}% similarity</span>
                  </div>
                  <span class="text-xs text-gray-500 dark:text-gray-400">{{ formatNumber(la.size) }} people</span>
                </div>
              </div>
              
              <div v-if="lookalikeAudiences.length === 0" class="text-center py-4">
                <p class="text-sm text-gray-500 dark:text-gray-400">No lookalike audiences created yet</p>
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

// Tabs
const tabs = [
  { id: 'audience-builder', name: 'Audience Builder', icon: 'fas fa-users-cog' },
  { id: 'saved-audiences', name: 'Saved Audiences', icon: 'fas fa-bookmark' },
  { id: 'lookalike-audiences', name: 'Lookalike Audiences', icon: 'fas fa-clone' }
]
const activeTab = ref('audience-builder')

// Audience Builder
const audience = ref({
  name: '',
  description: '',
  demographics: {
    ageRange: [25, 45],
    gender: {
      male: true,
      female: true,
      other: true
    },
    languages: []
  },
  location: {
    type: 'countries',
    countries: [],
    regions: [],
    cities: [],
    radius: {
      location: '',
      distance: 10
    }
  },
  interests: [],
  behaviors: [],
  customAudiences: {
    include: [],
    exclude: []
  }
})

// Mock data for audience reach calculation
const audienceReach = computed(() => {
  // This would be a complex calculation in a real app
  // Here we're just using a simple algorithm for demo purposes
  let baseReach = 1000000
  
  // Adjust for age range
  const ageSpan = audience.value.demographics.ageRange[1] - audience.value.demographics.ageRange[0]
  baseReach = baseReach * (ageSpan / 50)
  
  // Adjust for gender selection
  const genderCount = Object.values(audience.value.demographics.gender).filter(Boolean).length
  baseReach = baseReach * (genderCount / 3)
  
  // Adjust for location
  if (audience.value.location.type === 'countries') {
    baseReach = baseReach * (audience.value.location.countries.length || 1)
  } else if (audience.value.location.type === 'radius') {
    baseReach = baseReach * (audience.value.location.radius.distance / 25)
  }
  
  // Adjust for interests and behaviors
  if (audience.value.interests.length > 0) {
    baseReach = baseReach * 0.8
  }
  if (audience.value.behaviors.length > 0) {
    baseReach = baseReach * 0.7
  }
  
  return Math.round(baseReach)
})

// Languages
const selectedLanguage = ref('')
const availableLanguages = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
  { code: 'ja', name: 'Japanese' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ar', name: 'Arabic' }
]

const addLanguage = () => {
  if (!selectedLanguage.value) return
  
  const langExists = audience.value.demographics.languages.some(lang => lang.code === selectedLanguage.value)
  if (langExists) return
  
  const lang = availableLanguages.find(lang => lang.code === selectedLanguage.value)
  if (lang) {
    audience.value.demographics.languages.push(lang)
    selectedLanguage.value = ''
  }
}

const removeLanguage = (code) => {
  audience.value.demographics.languages = audience.value.demographics.languages.filter(lang => lang.code !== code)
}

// Countries
const selectedCountry = ref('')
const availableCountries = [
  { code: 'us', name: 'United States' },
  { code: 'ca', name: 'Canada' },
  { code: 'uk', name: 'United Kingdom' },
  { code: 'au', name: 'Australia' },
  { code: 'de', name: 'Germany' },
  { code: 'fr', name: 'France' },
  { code: 'jp', name: 'Japan' },
  { code: 'br', name: 'Brazil' },
  { code: 'in', name: 'India' },
  { code: 'mx', name: 'Mexico' }
]

const addCountry = () => {
  if (!selectedCountry.value) return
  
  const countryExists = audience.value.location.countries.some(country => country.code === selectedCountry.value)
  if (countryExists) return
  
  const country = availableCountries.find(country => country.code === selectedCountry.value)
  if (country) {
    audience.value.location.countries.push(country)
    selectedCountry.value = ''
  }
}

const removeCountry = (code) => {
  audience.value.location.countries = audience.value.location.countries.filter(country => country.code !== code)
}

// Interests
const interestInput = ref('')

const addInterest = () => {
  const interest = interestInput.value.trim()
  if (!interest) return
  
  if (!audience.value.interests.includes(interest)) {
    audience.value.interests.push(interest)
    interestInput.value = ''
  }
}

const removeInterest = (index) => {
  audience.value.interests.splice(index, 1)
}

// Behaviors
const behaviorCategories = ref([
  {
    name: 'Digital Activities',
    expanded: false,
    behaviors: [
      { id: 'online_shopping', name: 'Online Shopping' },
      { id: 'gaming', name: 'Gaming' },
      { id: 'streaming', name: 'Video Streaming' },
      { id: 'social_media', name: 'Heavy Social Media Users' }
    ]
  },
  {
    name: 'Purchase Behavior',
    expanded: false,
    behaviors: [
      { id: 'luxury_shopper', name: 'Luxury Shoppers' },
      { id: 'discount_seeker', name: 'Discount Seekers' },
      { id: 'frequent_traveler', name: 'Frequent Travelers' },
      { id: 'tech_early_adopter', name: 'Technology Early Adopters' }
    ]
  },
  {
    name: 'Life Events',
    expanded: false,
    behaviors: [
      { id: 'recently_moved', name: 'Recently Moved' },
      { id: 'new_job', name: 'New Job' },
      { id: 'engaged', name: 'Recently Engaged' },
      { id: 'new_parent', name: 'New Parents' }
    ]
  }
])

const toggleBehaviorCategory = (index) => {
  behaviorCategories.value[index].expanded = !behaviorCategories.value[index].expanded
}

// Custom Audiences
const selectedIncludeAudience = ref('')
const selectedExcludeAudience = ref('')

// Saved Audiences
const savedAudiences = ref([
  {
    id: 1,
    name: 'High-Value Customers',
    description: 'Customers who have made purchases over $500 in the last 6 months',
    size: 250000,
    type: 'custom',
    createdAt: new Date('2023-05-15')
  },
  {
    id: 2,
    name: 'Website Visitors',
    description: 'People who visited our website in the last 30 days',
    size: 780000,
    type: 'website',
    createdAt: new Date('2023-06-01')
  },
  {
    id: 3,
    name: 'Newsletter Subscribers',
    description: 'Active email newsletter subscribers',
    size: 450000,
    type: 'custom',
    createdAt: new Date('2023-04-20')
  },
  {
    id: 4,
    name: 'Mobile App Users',
    description: 'Users who have installed and used our mobile app',
    size: 320000,
    type: 'app',
    createdAt: new Date('2023-05-28')
  },
  {
    id: 5,
    name: 'Cart Abandoners',
    description: 'Users who added items to cart but didn\'t complete purchase',
    size: 180000,
    type: 'website',
    createdAt: new Date('2023-06-10')
  }
])

const audienceSearch = ref('')

const filteredSavedAudiences = computed(() => {
  if (!audienceSearch.value) return savedAudiences.value
  
  const search = audienceSearch.value.toLowerCase()
  return savedAudiences.value.filter(aud => 
    aud.name.toLowerCase().includes(search) || 
    aud.description.toLowerCase().includes(search)
  )
})

const saveAudience = () => {
  // Validate audience data
  if (!audience.value.name) {
    alert('Please provide an audience name')
    return
  }
  
  // In a real app, this would save to a backend
  const newAudience = {
    id: Date.now(),
    name: audience.value.name,
    description: audience.value.description || 'No description provided',
    size: audienceReach.value,
    type: 'custom',
    createdAt: new Date()
  }
  
  savedAudiences.value.unshift(newAudience)
  
  // Reset form or navigate to saved audiences
  alert('Audience saved successfully!')
  activeTab.value = 'saved-audiences'
}

// Add/remove include/exclude audiences
const addIncludeAudience = () => {
  if (!selectedIncludeAudience.value) return
  
  const audienceExists = audience.value.customAudiences.include.some(aud => aud.id === parseInt(selectedIncludeAudience.value))
  if (audienceExists) return
  
  const aud = savedAudiences.value.find(aud => aud.id === parseInt(selectedIncludeAudience.value))
  if (aud) {
    audience.value.customAudiences.include.push(aud)
    selectedIncludeAudience.value = ''
  }
}

const removeIncludeAudience = (id) => {
  audience.value.customAudiences.include = audience.value.customAudiences.include.filter(aud => aud.id !== id)
}

const addExcludeAudience = () => {
  if (!selectedExcludeAudience.value) return
  
  const audienceExists = audience.value.customAudiences.exclude.some(aud => aud.id === parseInt(selectedExcludeAudience.value))
  if (audienceExists) return
  
  const aud = savedAudiences.value.find(aud => aud.id === parseInt(selectedExcludeAudience.value))
  if (aud) {
    audience.value.customAudiences.exclude.push(aud)
    selectedExcludeAudience.value = ''
  }
}

const removeExcludeAudience = (id) => {
  audience.value.customAudiences.exclude = audience.value.customAudiences.exclude.filter(aud => aud.id !== id)
}

// Lookalike Audiences
const lookalike = ref({
  sourceAudienceId: '',
  name: '',
  location: '',
  percentage: 1
})

const lookalikeAudiences = ref([
  {
    id: 101,
    name: 'Lookalike of High-Value Customers',
    sourceName: 'High-Value Customers',
    location: 'United States',
    percentage: 1,
    size: 2100000
  },
  {
    id: 102,
    name: 'Lookalike of Mobile App Users',
    sourceName: 'Mobile App Users',
    location: 'United Kingdom',
    percentage: 5,
    size: 3500000
  }
])

const createLookalike = () => {
  // Validate lookalike data
  if (!lookalike.value.sourceAudienceId || !lookalike.value.name || !lookalike.value.location) {
    alert('Please fill in all required fields')
    return
  }
  
  // Find source audience
  const sourceAudience = savedAudiences.value.find(aud => aud.id === parseInt(lookalike.value.sourceAudienceId))
  if (!sourceAudience) return
  
  // Find location name
  const location = availableCountries.find(country => country.code === lookalike.value.location)
  if (!location) return
  
  // Calculate estimated size (in a real app this would be more complex)
  const estimatedSize = Math.round(sourceAudience.size * (lookalike.value.percentage * 10))
  
  // Create new lookalike audience
  const newLookalike = {
    id: Date.now(),
    name: lookalike.value.name,
    sourceName: sourceAudience.name,
    location: location.name,
    percentage: lookalike.value.percentage,
    size: estimatedSize
  }
  
  lookalikeAudiences.value.unshift(newLookalike)
  
  // Reset form
  lookalike.value = {
    sourceAudienceId: '',
    name: '',
    location: '',
    percentage: 1
  }
  
  alert('Lookalike audience created successfully!')
}

// Utility functions
const formatNumber = (num) => {
  return new Intl.NumberFormat().format(num)
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const truncate = (str, length) => {
  if (!str) return ''
  if (str.length <= length) return str
  return str.slice(0, length) + '...'
}

const capitalize = (str) => {
  return str.charAt(0).toUpperCase() + str.slice(1)
}
</script>

<style scoped>
/* Additional custom styles can be added here */
.targeting-toolbox {
  max-width: 100%;
  overflow-x: hidden;
}
</style>


