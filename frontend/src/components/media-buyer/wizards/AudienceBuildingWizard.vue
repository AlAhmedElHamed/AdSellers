<template>
  <div class="audience-building-wizard">
    <!-- Wizard Header -->
    <div class="wizard-header">
      <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        Build Target Audience
      </h2>
      <p class="text-gray-600 dark:text-gray-400 mb-6">
        Step {{ currentStep }} of {{ steps.length }}: {{ steps[currentStep - 1].title }}
      </p>
      
      <!-- Progress Bar -->
      <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-8">
        <div 
          class="bg-blue-600 h-2 rounded-full transition-all duration-300"
          :style="{ width: `${(currentStep / steps.length) * 100}%` }"
        ></div>
      </div>
    </div>

    <!-- Step Content -->
    <div class="wizard-content">
      <!-- Step 1: Audience Type -->
      <div v-if="currentStep === 1" class="step-content">
        <h3 class="text-xl font-semibold mb-6">Select Audience Type</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="type in audienceTypes"
            :key="type.value"
            @click="audienceData.type = type.value"
            class="audience-type-card p-6 border rounded-lg cursor-pointer transition-all"
            :class="{
              'border-blue-500 bg-blue-50 dark:bg-blue-900/20': audienceData.type === type.value,
              'border-gray-300 dark:border-gray-600 hover:border-gray-400': audienceData.type !== type.value
            }"
          >
            <div class="text-center">
              <i :class="type.icon" class="text-3xl mb-4 text-blue-600"></i>
              <h4 class="font-semibold mb-2">{{ type.label }}</h4>
              <p class="text-sm text-gray-600 dark:text-gray-400 mb-3">{{ type.description }}</p>
              <div class="text-xs text-gray-500 dark:text-gray-500">
                {{ type.features.join(' • ') }}
              </div>
            </div>
          </div>
        </div>
        
        <!-- Audience Name -->
        <div v-if="audienceData.type" class="mt-8">
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Audience Name *
          </label>
          <input
            v-model="audienceData.name"
            type="text"
            class="w-full max-w-md px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            placeholder="Enter audience name"
          />
        </div>
      </div>

      <!-- Step 2: Demographics -->
      <div v-if="currentStep === 2" class="step-content">
        <h3 class="text-xl font-semibold mb-6">Demographics</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <!-- Age & Gender -->
          <div>
            <h4 class="text-lg font-semibold mb-4">Age & Gender</h4>
            
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Age Range
                </label>
                <div class="flex items-center space-x-4">
                  <div class="flex-1">
                    <input
                      v-model.number="audienceData.demographics.ageMin"
                      type="number"
                      min="13"
                      max="65"
                      class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="Min age"
                    />
                  </div>
                  <span class="text-gray-500">to</span>
                  <div class="flex-1">
                    <input
                      v-model.number="audienceData.demographics.ageMax"
                      type="number"
                      min="13"
                      max="65"
                      class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="Max age"
                    />
                  </div>
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Gender
                </label>
                <div class="space-y-2">
                  <label v-for="gender in genders" :key="gender.value" class="flex items-center">
                    <input
                      v-model="audienceData.demographics.genders"
                      type="checkbox"
                      :value="gender.value"
                      class="mr-2"
                    />
                    {{ gender.label }}
                  </label>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Location -->
          <div>
            <h4 class="text-lg font-semibold mb-4">Location</h4>
            
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Location Type
                </label>
                <select
                  v-model="audienceData.demographics.locationType"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="countries">Countries</option>
                  <option value="regions">Regions/States</option>
                  <option value="cities">Cities</option>
                  <option value="radius">Radius around location</option>
                </select>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Select Locations
                </label>
                <div class="space-y-2">
                  <div class="flex items-center space-x-2">
                    <input
                      v-model="newLocation"
                      type="text"
                      class="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="Search and add locations"
                      @keyup.enter="addLocation"
                    />
                    <button
                      @click="addLocation"
                      class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      Add
                    </button>
                  </div>
                  
                  <!-- Selected Locations -->
                  <div v-if="audienceData.demographics.locations.length > 0" class="mt-3">
                    <div class="flex flex-wrap gap-2">
                      <span
                        v-for="(location, index) in audienceData.demographics.locations"
                        :key="index"
                        class="inline-flex items-center px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-full text-sm"
                      >
                        {{ location }}
                        <button
                          @click="removeLocation(index)"
                          class="ml-2 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200"
                        >
                          <i class="fas fa-times"></i>
                        </button>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Language
                </label>
                <select
                  v-model="audienceData.demographics.languages"
                  multiple
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  size="4"
                >
                  <option v-for="lang in languages" :key="lang.code" :value="lang.code">
                    {{ lang.name }}
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 3: Interests & Behaviors -->
      <div v-if="currentStep === 3" class="step-content">
        <h3 class="text-xl font-semibold mb-6">Interests & Behaviors</h3>
        
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <!-- Interests -->
          <div>
            <h4 class="text-lg font-semibold mb-4">Interests</h4>
            
            <div class="space-y-4">
              <div>
                <input
                  v-model="interestSearch"
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Search interests..."
                />
              </div>
              
              <!-- Interest Categories -->
              <div class="space-y-3">
                <div v-for="category in filteredInterestCategories" :key="category.name">
                  <h5 class="font-medium text-gray-700 dark:text-gray-300 mb-2">{{ category.name }}</h5>
                  <div class="grid grid-cols-2 gap-2">
                    <label
                      v-for="interest in category.interests"
                      :key="interest"
                      class="flex items-center text-sm"
                    >
                      <input
                        v-model="audienceData.interests.selected"
                        type="checkbox"
                        :value="interest"
                        class="mr-2"
                      />
                      {{ interest }}
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Behaviors -->
          <div>
            <h4 class="text-lg font-semibold mb-4">Behaviors</h4>
            
            <div class="space-y-4">
              <div>
                <h5 class="font-medium text-gray-700 dark:text-gray-300 mb-2">Purchase Behavior</h5>
                <div class="space-y-2">
                  <label v-for="behavior in purchaseBehaviors" :key="behavior" class="flex items-center text-sm">
                    <input
                      v-model="audienceData.behaviors.purchase"
                      type="checkbox"
                      :value="behavior"
                      class="mr-2"
                    />
                    {{ behavior }}
                  </label>
                </div>
              </div>
              
              <div>
                <h5 class="font-medium text-gray-700 dark:text-gray-300 mb-2">Digital Activity</h5>
                <div class="space-y-2">
                  <label v-for="activity in digitalActivities" :key="activity" class="flex items-center text-sm">
                    <input
                      v-model="audienceData.behaviors.digital"
                      type="checkbox"
                      :value="activity"
                      class="mr-2"
                    />
                    {{ activity }}
                  </label>
                </div>
              </div>
              
              <div>
                <h5 class="font-medium text-gray-700 dark:text-gray-300 mb-2">Device Usage</h5>
                <div class="space-y-2">
                  <label v-for="device in deviceUsage" :key="device" class="flex items-center text-sm">
                    <input
                      v-model="audienceData.behaviors.devices"
                      type="checkbox"
                      :value="device"
                      class="mr-2"
                    />
                    {{ device }}
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 4: Custom Audiences -->
      <div v-if="currentStep === 4" class="step-content">
        <h3 class="text-xl font-semibold mb-6">Custom Audiences</h3>
        
        <div class="space-y-6">
          <!-- Existing Custom Audiences -->
          <div>
            <h4 class="text-lg font-semibold mb-4">Include Custom Audiences</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div
                v-for="audience in customAudiences"
                :key="audience.id"
                class="p-4 border border-gray-300 dark:border-gray-600 rounded-lg"
              >
                <div class="flex items-start justify-between">
                  <div class="flex-1">
                    <label class="flex items-center">
                      <input
                        v-model="audienceData.customAudiences.include"
                        type="checkbox"
                        :value="audience.id"
                        class="mr-3"
                      />
                      <div>
                        <div class="font-medium">{{ audience.name }}</div>
                        <div class="text-sm text-gray-600 dark:text-gray-400">{{ audience.description }}</div>
                        <div class="text-xs text-gray-500 dark:text-gray-500 mt-1">
                          {{ audience.size }} people • {{ audience.type }}
                        </div>
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Exclude Audiences -->
          <div>
            <h4 class="text-lg font-semibold mb-4">Exclude Audiences</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div
                v-for="audience in customAudiences"
                :key="audience.id"
                class="p-4 border border-gray-300 dark:border-gray-600 rounded-lg"
              >
                <label class="flex items-center">
                  <input
                    v-model="audienceData.customAudiences.exclude"
                    type="checkbox"
                    :value="audience.id"
                    class="mr-3"
                  />
                  <div>
                    <div class="font-medium">{{ audience.name }}</div>
                    <div class="text-sm text-gray-600 dark:text-gray-400">{{ audience.description }}</div>
                  </div>
                </label>
              </div>
            </div>
          </div>
          
          <!-- Create New Custom Audience -->
          <div class="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
            <h4 class="text-lg font-semibold mb-4">Create New Custom Audience</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Audience Source
                </label>
                <select
                  v-model="newCustomAudience.source"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="">Select source</option>
                  <option value="website">Website Traffic</option>
                  <option value="app">App Activity</option>
                  <option value="customer_list">Customer List</option>
                  <option value="engagement">Engagement</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Audience Name
                </label>
                <input
                  v-model="newCustomAudience.name"
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Enter audience name"
                />
              </div>
            </div>
            <button
              @click="createCustomAudience"
              :disabled="!newCustomAudience.source || !newCustomAudience.name"
              class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Create Audience
            </button>
          </div>
        </div>
      </div>

      <!-- Step 5: Review & Save -->
      <div v-if="currentStep === 5" class="step-content">
        <h3 class="text-xl font-semibold mb-6">Review & Save Audience</h3>
        
        <div class="space-y-6">
          <!-- Audience Summary -->
          <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
            <h4 class="text-lg font-semibold mb-4">Audience Summary</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h5 class="font-medium text-gray-700 dark:text-gray-300 mb-2">Basic Information</h5>
                <div class="space-y-1 text-sm">
                  <div><span class="text-gray-500">Name:</span> {{ audienceData.name }}</div>
                  <div><span class="text-gray-500">Type:</span> {{ getAudienceTypeLabel(audienceData.type) }}</div>
                  <div><span class="text-gray-500">Estimated Size:</span> {{ estimatedAudienceSize }}</div>
                </div>
              </div>
              
              <div>
                <h5 class="font-medium text-gray-700 dark:text-gray-300 mb-2">Demographics</h5>
                <div class="space-y-1 text-sm">
                  <div><span class="text-gray-500">Age:</span> {{ audienceData.demographics.ageMin }}-{{ audienceData.demographics.ageMax }}</div>
                  <div><span class="text-gray-500">Gender:</span> {{ audienceData.demographics.genders.join(', ') || 'All' }}</div>
                  <div><span class="text-gray-500">Locations:</span> {{ audienceData.demographics.locations.length }} selected</div>
                  <div><span class="text-gray-500">Languages:</span> {{ audienceData.demographics.languages.length }} selected</div>
                </div>
              </div>
              
              <div>
                <h5 class="font-medium text-gray-700 dark:text-gray-300 mb-2">Interests</h5>
                <div class="text-sm">
                  <span class="text-gray-500">Selected:</span> {{ audienceData.interests.selected.length }} interests
                </div>
                <div v-if="audienceData.interests.selected.length > 0" class="mt-2">
                  <div class="flex flex-wrap gap-1">
                    <span
                      v-for="interest in audienceData.interests.selected.slice(0, 5)"
                      :key="interest"
                      class="inline-block px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded text-xs"
                    >
                      {{ interest }}
                    </span>
                    <span v-if="audienceData.interests.selected.length > 5" class="text-xs text-gray-500">
                      +{{ audienceData.interests.selected.length - 5 }} more
                    </span>
                  </div>
                </div>
              </div>
              
              <div>
                <h5 class="font-medium text-gray-700 dark:text-gray-300 mb-2">Behaviors</h5>
                <div class="space-y-1 text-sm">
                  <div><span class="text-gray-500">Purchase:</span> {{ audienceData.behaviors.purchase.length }} selected</div>
                  <div><span class="text-gray-500">Digital:</span> {{ audienceData.behaviors.digital.length }} selected</div>
                  <div><span class="text-gray-500">Devices:</span> {{ audienceData.behaviors.devices.length }} selected</div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Custom Audiences -->
          <div v-if="audienceData.customAudiences.include.length > 0 || audienceData.customAudiences.exclude.length > 0" class="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
            <h4 class="text-lg font-semibold mb-4">Custom Audiences</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div v-if="audienceData.customAudiences.include.length > 0">
                <h5 class="font-medium text-green-700 dark:text-green-300 mb-2">Include ({{ audienceData.customAudiences.include.length }})</h5>
                <div class="space-y-1 text-sm">
                  <div v-for="id in audienceData.customAudiences.include" :key="id">
                    {{ getCustomAudienceName(id) }}
                  </div>
                </div>
              </div>
              <div v-if="audienceData.customAudiences.exclude.length > 0">
                <h5 class="font-medium text-red-700 dark:text-red-300 mb-2">Exclude ({{ audienceData.customAudiences.exclude.length }})</h5>
                <div class="space-y-1 text-sm">
                  <div v-for="id in audienceData.customAudiences.exclude" :key="id">
                    {{ getCustomAudienceName(id) }}
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Save Options -->
          <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
            <h4 class="text-lg font-semibold mb-4">Save Options</h4>
            <div class="space-y-3">
              <label class="flex items-center">
                <input
                  v-model="saveOptions.saveToLibrary"
                  type="checkbox"
                  class="mr-2"
                />
                Save to audience library for future use
              </label>
              <label class="flex items-center">
                <input
                  v-model="saveOptions.createLookalike"
                  type="checkbox"
                  class="mr-2"
                />
                Create lookalike audience (1% similarity)
              </label>
              <label class="flex items-center">
                <input
                  v-model="saveOptions.enableTracking"
                  type="checkbox"
                  class="mr-2"
                />
                Enable audience insights tracking
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Wizard Navigation -->
    <div class="wizard-navigation flex justify-between items-center mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
      <button
        @click="previousStep"
        :disabled="currentStep === 1"
        class="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <i class="fas fa-arrow-left mr-2"></i>
        Previous
      </button>
      
      <div class="flex space-x-2">
        <span
          v-for="(step, index) in steps"
          :key="index"
          class="w-3 h-3 rounded-full"
          :class="{
            'bg-blue-600': index + 1 <= currentStep,
            'bg-gray-300 dark:bg-gray-600': index + 1 > currentStep
          }"
        ></span>
      </div>
      
      <button
        v-if="currentStep < steps.length"
        @click="nextStep"
        :disabled="!canProceed"
        class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        Next
        <i class="fas fa-arrow-right ml-2"></i>
      </button>
      
      <button
        v-else
        @click="saveAudience"
        :disabled="!canSave"
        class="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <i class="fas fa-save mr-2"></i>
        Save Audience
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'

// Wizard state
const currentStep = ref(1)
const steps = [
  { title: 'Audience Type', description: 'Choose the type of audience to build' },
  { title: 'Demographics', description: 'Define age, gender, location, and language' },
  { title: 'Interests & Behaviors', description: 'Select interests and behavioral targeting' },
  { title: 'Custom Audiences', description: 'Include or exclude custom audiences' },
  { title: 'Review & Save', description: 'Review and save your audience' }
]

// Audience data
const audienceData = reactive({
  name: '',
  type: '',
  demographics: {
    ageMin: 18,
    ageMax: 65,
    genders: [] as string[],
    locationType: 'countries',
    locations: [] as string[],
    languages: [] as string[]
  },
  interests: {
    selected: [] as string[]
  },
  behaviors: {
    purchase: [] as string[],
    digital: [] as string[],
    devices: [] as string[]
  },
  customAudiences: {
    include: [] as string[],
    exclude: [] as string[]
  }
})

// Save options
const saveOptions = reactive({
  saveToLibrary: true,
  createLookalike: false,
  enableTracking: true
})

// Form state
const newLocation = ref('')
const interestSearch = ref('')
const newCustomAudience = reactive({
  source: '',
  name: ''
})

// Mock data
const audienceTypes = [
  {
    value: 'core',
    label: 'Core Audience',
    description: 'Target based on demographics, interests, and behaviors',
    icon: 'fas fa-users',
    features: ['Demographics', 'Interests', 'Behaviors']
  },
  {
    value: 'custom',
    label: 'Custom Audience',
    description: 'Target people who already know your business',
    icon: 'fas fa-user-friends',
    features: ['Website visitors', 'Customer lists', 'App users']
  },
  {
    value: 'lookalike',
    label: 'Lookalike Audience',
    description: 'Find people similar to your best customers',
    icon: 'fas fa-clone',
    features: ['Similar customers', 'Expanded reach', 'AI-powered']
  }
]

const genders = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'non_binary', label: 'Non-binary' }
]

const languages = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'zh', name: 'Chinese' }
]

const interestCategories = [
  {
    name: 'Technology',
    interests: ['Smartphones', 'Laptops', 'Gaming', 'Software', 'AI & Machine Learning', 'Cybersecurity']
  },
  {
    name: 'Fashion & Beauty',
    interests: ['Fashion', 'Makeup', 'Skincare', 'Jewelry', 'Luxury brands', 'Sustainable fashion']
  },
  {
    name: 'Health & Fitness',
    interests: ['Fitness', 'Nutrition', 'Yoga', 'Running', 'Weight training', 'Mental health']
  },
  {
    name: 'Travel & Lifestyle',
    interests: ['Travel', 'Adventure', 'Luxury travel', 'Budget travel', 'Food & dining', 'Photography']
  },
  {
    name: 'Business & Finance',
    interests: ['Entrepreneurship', 'Investing', 'Real estate', 'Cryptocurrency', 'Personal finance', 'Marketing']
  },
  {
    name: 'Entertainment',
    interests: ['Movies', 'Music', 'TV shows', 'Books', 'Podcasts', 'Streaming services']
  }
]

const purchaseBehaviors = [
  'Online shoppers',
  'Frequent buyers',
  'Luxury shoppers',
  'Bargain hunters',
  'Mobile commerce users',
  'Subscription service users'
]

const digitalActivities = [
  'Social media users',
  'Video watchers',
  'Gamers',
  'App downloaders',
  'Email subscribers',
  'Content creators'
]

const deviceUsage = [
  'Mobile users',
  'Desktop users',
  'Tablet users',
  'Smart TV users',
  'Wearable device users',
  'Voice assistant users'
]

const customAudiences = [
  {
    id: 'website_visitors',
    name: 'Website Visitors (30 days)',
    description: 'People who visited your website in the last 30 days',
    size: '12,500',
    type: 'Website Traffic'
  },
  {
    id: 'email_subscribers',
    name: 'Email Subscribers',
    description: 'Your email newsletter subscribers',
    size: '8,200',
    type: 'Customer List'
  },
  {
    id: 'app_users',
    name: 'Mobile App Users',
    description: 'People who have used your mobile app',
    size: '5,800',
    type: 'App Activity'
  },
  {
    id: 'video_viewers',
    name: 'Video Viewers',
    description: 'People who watched your video content',
    size: '15,600',
    type: 'Engagement'
  }
]

// Computed properties
const canProceed = computed(() => {
  switch (currentStep.value) {
    case 1:
      return audienceData.type && audienceData.name
    case 2:
      return audienceData.demographics.ageMin && audienceData.demographics.ageMax
    case 3:
    case 4:
    case 5:
      return true
    default:
      return false
  }
})

const canSave = computed(() => {
  return audienceData.name && audienceData.type
})

const filteredInterestCategories = computed(() => {
  if (!interestSearch.value) return interestCategories
  
  return interestCategories.map(category => ({
    ...category,
    interests: category.interests.filter(interest => 
      interest.toLowerCase().includes(interestSearch.value.toLowerCase())
    )
  })).filter(category => category.interests.length > 0)
})

const estimatedAudienceSize = computed(() => {
  // Mock calculation based on selections
  let baseSize = 1000000
  
  // Adjust based on demographics
  const ageRange = audienceData.demographics.ageMax - audienceData.demographics.ageMin
  baseSize *= (ageRange / 47) // 47 is max range (65-18)
  
  // Adjust based on locations
  if (audienceData.demographics.locations.length > 0) {
    baseSize *= 0.3 // Reduce for specific locations
  }
  
  // Adjust based on interests
  if (audienceData.interests.selected.length > 0) {
    baseSize *= Math.max(0.1, 1 - (audienceData.interests.selected.length * 0.1))
  }
  
  // Format the number
  if (baseSize >= 1000000) {
    return `${(baseSize / 1000000).toFixed(1)}M`
  } else if (baseSize >= 1000) {
    return `${(baseSize / 1000).toFixed(0)}K`
  } else {
    return baseSize.toFixed(0)
  }
})

// Methods
const nextStep = () => {
  if (canProceed.value && currentStep.value < steps.length) {
    currentStep.value++
  }
}

const previousStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
  }
}

const addLocation = () => {
  if (newLocation.value && !audienceData.demographics.locations.includes(newLocation.value)) {
    audienceData.demographics.locations.push(newLocation.value)
    newLocation.value = ''
  }
}

const removeLocation = (index: number) => {
  audienceData.demographics.locations.splice(index, 1)
}

const createCustomAudience = () => {
  if (newCustomAudience.source && newCustomAudience.name) {
    // Simulate creating custom audience
    console.log('Creating custom audience:', newCustomAudience)
    alert(`Custom audience "${newCustomAudience.name}" created successfully!`)
    
    // Reset form
    newCustomAudience.source = ''
    newCustomAudience.name = ''
  }
}

const getAudienceTypeLabel = (type: string) => {
  return audienceTypes.find(t => t.value === type)?.label || type
}

const getCustomAudienceName = (id: string) => {
  return customAudiences.find(a => a.id === id)?.name || id
}

const saveAudience = async () => {
  try {
    // Simulate API call
    console.log('Saving audience:', audienceData)
    console.log('Save options:', saveOptions)
    
    // Show success message
    alert(`Audience "${audienceData.name}" saved successfully!`)
    
    // Reset form or redirect
    // router.push('/dashboard/media-buyer/audiences')
  } catch (error) {
    console.error('Error saving audience:', error)
    alert('Error saving audience. Please try again.')
  }
}

// Initialize
onMounted(() => {
  // Set default values
  audienceData.demographics.genders = ['male', 'female']
  audienceData.demographics.languages = ['en']
})
</script>

<style scoped>
.audience-building-wizard {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.step-content {
  min-height: 500px;
}

.audience-type-card {
  transition: all 0.2s ease;
}

.audience-type-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.wizard-navigation {
  position: sticky;
  bottom: 0;
  background: white;
  z-index: 10;
}

.dark .wizard-navigation {
  background: rgb(17, 24, 39);
}

@media (max-width: 768px) {
  .audience-building-wizard {
    padding: 1rem;
  }
  
  .step-content {
    min-height: 400px;
  }
}
</style>


