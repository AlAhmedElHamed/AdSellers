<template>
  <div class="creative-development-wizard">
    <!-- Wizard Header -->
    <div class="wizard-header">
      <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        Creative Development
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
      <!-- Step 1: Creative Type & Format -->
      <div v-if="currentStep === 1" class="step-content">
        <h3 class="text-xl font-semibold mb-6">Creative Type & Format</h3>
        
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <!-- Creative Type -->
          <div>
            <h4 class="text-lg font-semibold mb-4">Select Creative Type</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div
                v-for="type in creativeTypes"
                :key="type.value"
                @click="creativeData.type = type.value"
                class="creative-type-card p-4 border rounded-lg cursor-pointer transition-all"
                :class="{
                  'border-blue-500 bg-blue-50 dark:bg-blue-900/20': creativeData.type === type.value,
                  'border-gray-300 dark:border-gray-600 hover:border-gray-400': creativeData.type !== type.value
                }"
              >
                <div class="text-center">
                  <i :class="type.icon" class="text-2xl mb-3 text-blue-600"></i>
                  <h5 class="font-semibold mb-2">{{ type.label }}</h5>
                  <p class="text-sm text-gray-600 dark:text-gray-400">{{ type.description }}</p>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Format Selection -->
          <div v-if="creativeData.type">
            <h4 class="text-lg font-semibold mb-4">Choose Format</h4>
            <div class="space-y-3">
              <div
                v-for="format in getAvailableFormats(creativeData.type)"
                :key="format.value"
                @click="creativeData.format = format.value"
                class="p-3 border rounded-lg cursor-pointer transition-all"
                :class="{
                  'border-blue-500 bg-blue-50 dark:bg-blue-900/20': creativeData.format === format.value,
                  'border-gray-300 dark:border-gray-600 hover:border-gray-400': creativeData.format !== format.value
                }"
              >
                <div class="flex items-center justify-between">
                  <div>
                    <div class="font-medium">{{ format.label }}</div>
                    <div class="text-sm text-gray-600 dark:text-gray-400">{{ format.dimensions }}</div>
                  </div>
                  <div class="text-sm text-gray-500">{{ format.platforms.join(', ') }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Creative Name -->
        <div v-if="creativeData.type && creativeData.format" class="mt-8">
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Creative Name *
          </label>
          <input
            v-model="creativeData.name"
            type="text"
            class="w-full max-w-md px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            placeholder="Enter creative name"
          />
        </div>
      </div>

      <!-- Step 2: Content & Messaging -->
      <div v-if="currentStep === 2" class="step-content">
        <h3 class="text-xl font-semibold mb-6">Content & Messaging</h3>
        
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <!-- Text Content -->
          <div>
            <h4 class="text-lg font-semibold mb-4">Text Content</h4>
            
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Headline *
                </label>
                <input
                  v-model="creativeData.content.headline"
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Enter compelling headline"
                  :maxlength="getTextLimits().headline"
                />
                <div class="text-xs text-gray-500 mt-1">
                  {{ creativeData.content.headline.length }}/{{ getTextLimits().headline }} characters
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Primary Text
                </label>
                <textarea
                  v-model="creativeData.content.primaryText"
                  rows="4"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Enter primary text content"
                  :maxlength="getTextLimits().primaryText"
                ></textarea>
                <div class="text-xs text-gray-500 mt-1">
                  {{ creativeData.content.primaryText.length }}/{{ getTextLimits().primaryText }} characters
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  v-model="creativeData.content.description"
                  rows="3"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Enter description"
                  :maxlength="getTextLimits().description"
                ></textarea>
                <div class="text-xs text-gray-500 mt-1">
                  {{ creativeData.content.description.length }}/{{ getTextLimits().description }} characters
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Call-to-Action
                </label>
                <select
                  v-model="creativeData.content.cta"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="">Select CTA</option>
                  <option v-for="cta in ctaOptions" :key="cta.value" :value="cta.value">
                    {{ cta.label }}
                  </option>
                </select>
              </div>
            </div>
          </div>
          
          <!-- Messaging Strategy -->
          <div>
            <h4 class="text-lg font-semibold mb-4">Messaging Strategy</h4>
            
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Tone of Voice
                </label>
                <select
                  v-model="creativeData.messaging.tone"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="">Select tone</option>
                  <option v-for="tone in toneOptions" :key="tone.value" :value="tone.value">
                    {{ tone.label }}
                  </option>
                </select>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Key Messages
                </label>
                <div class="space-y-2">
                  <div class="flex items-center space-x-2">
                    <input
                      v-model="newKeyMessage"
                      type="text"
                      class="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="Add key message"
                      @keyup.enter="addKeyMessage"
                    />
                    <button
                      @click="addKeyMessage"
                      class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      Add
                    </button>
                  </div>
                  
                  <div v-if="creativeData.messaging.keyMessages.length > 0" class="space-y-1">
                    <div
                      v-for="(message, index) in creativeData.messaging.keyMessages"
                      :key="index"
                      class="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded"
                    >
                      <span class="text-sm">{{ message }}</span>
                      <button
                        @click="removeKeyMessage(index)"
                        class="text-red-500 hover:text-red-700"
                      >
                        <i class="fas fa-times"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Target Emotion
                </label>
                <div class="grid grid-cols-2 gap-2">
                  <label v-for="emotion in emotions" :key="emotion" class="flex items-center text-sm">
                    <input
                      v-model="creativeData.messaging.emotions"
                      type="checkbox"
                      :value="emotion"
                      class="mr-2"
                    />
                    {{ emotion }}
                  </label>
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Value Proposition
                </label>
                <textarea
                  v-model="creativeData.messaging.valueProposition"
                  rows="3"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="What unique value do you offer?"
                ></textarea>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 3: Visual Assets -->
      <div v-if="currentStep === 3" class="step-content">
        <h3 class="text-xl font-semibold mb-6">Visual Assets</h3>
        
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <!-- Asset Upload -->
          <div>
            <h4 class="text-lg font-semibold mb-4">Upload Assets</h4>
            
            <div class="space-y-4">
              <!-- Image/Video Upload -->
              <div class="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
                <i class="fas fa-cloud-upload-alt text-3xl text-gray-400 mb-4"></i>
                <p class="text-gray-600 dark:text-gray-400 mb-4">
                  Drag and drop your {{ creativeData.type === 'video' ? 'video' : 'images' }} here, or click to browse
                </p>
                <button class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                  Choose Files
                </button>
                <p class="text-xs text-gray-500 mt-2">
                  {{ getAssetRequirements() }}
                </p>
              </div>
              
              <!-- Uploaded Assets -->
              <div v-if="creativeData.assets.uploaded.length > 0">
                <h5 class="font-medium mb-2">Uploaded Assets</h5>
                <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div
                    v-for="(asset, index) in creativeData.assets.uploaded"
                    :key="index"
                    class="relative group"
                  >
                    <div class="aspect-square bg-gray-200 dark:bg-gray-700 rounded-lg overflow-hidden">
                      <img
                        v-if="asset.type === 'image'"
                        :src="asset.url"
                        :alt="asset.name"
                        class="w-full h-full object-cover"
                      />
                      <div v-else class="w-full h-full flex items-center justify-center">
                        <i class="fas fa-play-circle text-3xl text-gray-400"></i>
                      </div>
                    </div>
                    <button
                      @click="removeAsset(index)"
                      class="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <i class="fas fa-times text-xs"></i>
                    </button>
                    <p class="text-xs text-gray-600 dark:text-gray-400 mt-1 truncate">{{ asset.name }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Design Options -->
          <div>
            <h4 class="text-lg font-semibold mb-4">Design Options</h4>
            
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Brand Colors
                </label>
                <div class="flex space-x-2">
                  <div
                    v-for="(color, index) in creativeData.design.colors"
                    :key="index"
                    class="w-10 h-10 rounded border border-gray-300 dark:border-gray-600 cursor-pointer"
                    :style="{ backgroundColor: color }"
                    @click="editColor(index)"
                  ></div>
                  <button
                    @click="addColor"
                    class="w-10 h-10 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded flex items-center justify-center text-gray-400 hover:text-gray-600"
                  >
                    <i class="fas fa-plus"></i>
                  </button>
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Typography
                </label>
                <select
                  v-model="creativeData.design.font"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="">Select font</option>
                  <option v-for="font in fontOptions" :key="font.value" :value="font.value">
                    {{ font.label }}
                  </option>
                </select>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Layout Style
                </label>
                <div class="grid grid-cols-2 gap-3">
                  <div
                    v-for="layout in layoutOptions"
                    :key="layout.value"
                    @click="creativeData.design.layout = layout.value"
                    class="p-3 border rounded-lg cursor-pointer transition-all text-center"
                    :class="{
                      'border-blue-500 bg-blue-50 dark:bg-blue-900/20': creativeData.design.layout === layout.value,
                      'border-gray-300 dark:border-gray-600 hover:border-gray-400': creativeData.design.layout !== layout.value
                    }"
                  >
                    <i :class="layout.icon" class="text-xl mb-2"></i>
                    <div class="text-sm font-medium">{{ layout.label }}</div>
                  </div>
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Logo Placement
                </label>
                <select
                  v-model="creativeData.design.logoPlacement"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="top-left">Top Left</option>
                  <option value="top-right">Top Right</option>
                  <option value="bottom-left">Bottom Left</option>
                  <option value="bottom-right">Bottom Right</option>
                  <option value="center">Center</option>
                  <option value="none">No Logo</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 4: AI Enhancement -->
      <div v-if="currentStep === 4" class="step-content">
        <h3 class="text-xl font-semibold mb-6">AI Enhancement</h3>
        
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <!-- AI Suggestions -->
          <div>
            <h4 class="text-lg font-semibold mb-4">AI Suggestions</h4>
            
            <div class="space-y-4">
              <!-- Headline Suggestions -->
              <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div class="flex items-center justify-between mb-3">
                  <h5 class="font-medium">Headline Variations</h5>
                  <button
                    @click="generateHeadlines"
                    class="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                  >
                    <i class="fas fa-magic mr-1"></i>
                    Generate
                  </button>
                </div>
                <div class="space-y-2">
                  <div
                    v-for="(headline, index) in aiSuggestions.headlines"
                    :key="index"
                    @click="useHeadline(headline)"
                    class="p-2 bg-gray-50 dark:bg-gray-800 rounded cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div class="text-sm">{{ headline.text }}</div>
                    <div class="text-xs text-gray-500">Score: {{ headline.score }}/100</div>
                  </div>
                </div>
              </div>
              
              <!-- Color Palette Suggestions -->
              <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div class="flex items-center justify-between mb-3">
                  <h5 class="font-medium">Color Palettes</h5>
                  <button
                    @click="generatePalettes"
                    class="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                  >
                    <i class="fas fa-palette mr-1"></i>
                    Generate
                  </button>
                </div>
                <div class="space-y-2">
                  <div
                    v-for="(palette, index) in aiSuggestions.colorPalettes"
                    :key="index"
                    @click="usePalette(palette)"
                    class="p-2 bg-gray-50 dark:bg-gray-800 rounded cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div class="flex items-center space-x-2 mb-1">
                      <div
                        v-for="color in palette.colors"
                        :key="color"
                        class="w-4 h-4 rounded"
                        :style="{ backgroundColor: color }"
                      ></div>
                    </div>
                    <div class="text-xs text-gray-500">{{ palette.name }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Performance Optimization -->
          <div>
            <h4 class="text-lg font-semibold mb-4">Performance Optimization</h4>
            
            <div class="space-y-4">
              <!-- A/B Test Variants -->
              <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <h5 class="font-medium mb-3">A/B Test Variants</h5>
                <div class="space-y-3">
                  <label class="flex items-center">
                    <input
                      v-model="aiEnhancements.createVariants"
                      type="checkbox"
                      class="mr-2"
                    />
                    Create multiple headline variants
                  </label>
                  <label class="flex items-center">
                    <input
                      v-model="aiEnhancements.createImageVariants"
                      type="checkbox"
                      class="mr-2"
                    />
                    Generate image variations
                  </label>
                  <label class="flex items-center">
                    <input
                      v-model="aiEnhancements.createCtaVariants"
                      type="checkbox"
                      class="mr-2"
                    />
                    Test different CTAs
                  </label>
                </div>
              </div>
              
              <!-- Optimization Settings -->
              <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <h5 class="font-medium mb-3">Optimization Settings</h5>
                <div class="space-y-3">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Optimization Goal
                    </label>
                    <select
                      v-model="aiEnhancements.optimizationGoal"
                      class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="ctr">Click-Through Rate</option>
                      <option value="engagement">Engagement</option>
                      <option value="conversions">Conversions</option>
                      <option value="reach">Reach</option>
                    </select>
                  </div>
                  
                  <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Target Audience Segment
                    </label>
                    <select
                      v-model="aiEnhancements.targetSegment"
                      class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="broad">Broad Audience</option>
                      <option value="lookalike">Lookalike Audience</option>
                      <option value="custom">Custom Audience</option>
                      <option value="retargeting">Retargeting</option>
                    </select>
                  </div>
                </div>
              </div>
              
              <!-- Performance Predictions -->
              <div class="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <h5 class="font-medium text-green-800 dark:text-green-200 mb-3">
                  <i class="fas fa-chart-line mr-2"></i>
                  Performance Predictions
                </h5>
                <div class="space-y-2 text-sm">
                  <div class="flex justify-between">
                    <span class="text-green-700 dark:text-green-300">Expected CTR:</span>
                    <span class="font-medium">{{ performancePredictions.ctr }}%</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-green-700 dark:text-green-300">Engagement Score:</span>
                    <span class="font-medium">{{ performancePredictions.engagement }}/100</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-green-700 dark:text-green-300">Conversion Potential:</span>
                    <span class="font-medium">{{ performancePredictions.conversion }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 5: Review & Generate -->
      <div v-if="currentStep === 5" class="step-content">
        <h3 class="text-xl font-semibold mb-6">Review & Generate</h3>
        
        <div class="space-y-6">
          <!-- Creative Preview -->
          <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
            <h4 class="text-lg font-semibold mb-4">Creative Preview</h4>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <!-- Preview Area -->
              <div class="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 text-center">
                <div class="aspect-square bg-gray-200 dark:bg-gray-700 rounded-lg mb-4 flex items-center justify-center">
                  <i class="fas fa-image text-4xl text-gray-400"></i>
                </div>
                <div class="text-sm text-gray-600 dark:text-gray-400">
                  {{ creativeData.format ? getFormatLabel(creativeData.format) : 'Preview will appear here' }}
                </div>
              </div>
              
              <!-- Content Summary -->
              <div>
                <h5 class="font-medium mb-3">Content Summary</h5>
                <div class="space-y-2 text-sm">
                  <div><span class="text-gray-500">Headline:</span> {{ creativeData.content.headline || 'Not set' }}</div>
                  <div><span class="text-gray-500">Primary Text:</span> {{ creativeData.content.primaryText || 'Not set' }}</div>
                  <div><span class="text-gray-500">CTA:</span> {{ getCtaLabel(creativeData.content.cta) || 'Not set' }}</div>
                  <div><span class="text-gray-500">Tone:</span> {{ getToneLabel(creativeData.messaging.tone) || 'Not set' }}</div>
                  <div><span class="text-gray-500">Assets:</span> {{ creativeData.assets.uploaded.length }} uploaded</div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Generation Options -->
          <div class="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
            <h4 class="text-lg font-semibold mb-4">Generation Options</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h5 class="font-medium mb-3">Output Formats</h5>
                <div class="space-y-2">
                  <label v-for="format in outputFormats" :key="format.value" class="flex items-center">
                    <input
                      v-model="generationOptions.formats"
                      type="checkbox"
                      :value="format.value"
                      class="mr-2"
                    />
                    {{ format.label }}
                  </label>
                </div>
              </div>
              
              <div>
                <h5 class="font-medium mb-3">Additional Options</h5>
                <div class="space-y-2">
                  <label class="flex items-center">
                    <input
                      v-model="generationOptions.includeVariants"
                      type="checkbox"
                      class="mr-2"
                    />
                    Include A/B test variants
                  </label>
                  <label class="flex items-center">
                    <input
                      v-model="generationOptions.optimizeForMobile"
                      type="checkbox"
                      class="mr-2"
                    />
                    Optimize for mobile
                  </label>
                  <label class="flex items-center">
                    <input
                      v-model="generationOptions.addWatermark"
                      type="checkbox"
                      class="mr-2"
                    />
                    Add brand watermark
                  </label>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Generation Status -->
          <div v-if="isGenerating" class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
            <div class="flex items-center justify-center space-x-3">
              <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span class="text-blue-800 dark:text-blue-200">Generating your creative assets...</span>
            </div>
            <div class="mt-4">
              <div class="w-full bg-blue-200 dark:bg-blue-800 rounded-full h-2">
                <div 
                  class="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  :style="{ width: `${generationProgress}%` }"
                ></div>
              </div>
              <div class="text-center text-sm text-blue-700 dark:text-blue-300 mt-2">
                {{ generationProgress }}% Complete
              </div>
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
        @click="generateCreative"
        :disabled="!canGenerate || isGenerating"
        class="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <i class="fas fa-magic mr-2"></i>
        {{ isGenerating ? 'Generating...' : 'Generate Creative' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'

// Wizard state
const currentStep = ref(1)
const isGenerating = ref(false)
const generationProgress = ref(0)

const steps = [
  { title: 'Type & Format', description: 'Choose creative type and format' },
  { title: 'Content & Messaging', description: 'Create compelling content and messaging' },
  { title: 'Visual Assets', description: 'Upload and design visual elements' },
  { title: 'AI Enhancement', description: 'Optimize with AI suggestions' },
  { title: 'Review & Generate', description: 'Review and generate final creative' }
]

// Creative data
const creativeData = reactive({
  name: '',
  type: '',
  format: '',
  content: {
    headline: '',
    primaryText: '',
    description: '',
    cta: ''
  },
  messaging: {
    tone: '',
    keyMessages: [] as string[],
    emotions: [] as string[],
    valueProposition: ''
  },
  assets: {
    uploaded: [] as any[]
  },
  design: {
    colors: ['#1E40AF', '#FFFFFF'],
    font: '',
    layout: '',
    logoPlacement: 'bottom-right'
  }
})

// AI suggestions and enhancements
const aiSuggestions = reactive({
  headlines: [] as any[],
  colorPalettes: [] as any[]
})

const aiEnhancements = reactive({
  createVariants: true,
  createImageVariants: false,
  createCtaVariants: true,
  optimizationGoal: 'ctr',
  targetSegment: 'broad'
})

const generationOptions = reactive({
  formats: ['facebook', 'instagram'],
  includeVariants: true,
  optimizeForMobile: true,
  addWatermark: false
})

// Form state
const newKeyMessage = ref('')

// Mock data
const creativeTypes = [
  {
    value: 'image',
    label: 'Static Image',
    description: 'Single image creative',
    icon: 'fas fa-image'
  },
  {
    value: 'video',
    label: 'Video',
    description: 'Video creative content',
    icon: 'fas fa-video'
  },
  {
    value: 'carousel',
    label: 'Carousel',
    description: 'Multiple images or videos',
    icon: 'fas fa-images'
  },
  {
    value: 'collection',
    label: 'Collection',
    description: 'Product catalog format',
    icon: 'fas fa-th-large'
  }
]

const formats = {
  image: [
    { value: 'square', label: 'Square (1:1)', dimensions: '1080x1080', platforms: ['Instagram', 'Facebook'] },
    { value: 'landscape', label: 'Landscape (16:9)', dimensions: '1920x1080', platforms: ['Facebook', 'YouTube'] },
    { value: 'portrait', label: 'Portrait (4:5)', dimensions: '1080x1350', platforms: ['Instagram', 'Facebook'] },
    { value: 'story', label: 'Story (9:16)', dimensions: '1080x1920', platforms: ['Instagram', 'Facebook'] }
  ],
  video: [
    { value: 'square_video', label: 'Square Video (1:1)', dimensions: '1080x1080', platforms: ['Instagram', 'Facebook'] },
    { value: 'landscape_video', label: 'Landscape Video (16:9)', dimensions: '1920x1080', platforms: ['Facebook', 'YouTube'] },
    { value: 'story_video', label: 'Story Video (9:16)', dimensions: '1080x1920', platforms: ['Instagram', 'Facebook'] }
  ],
  carousel: [
    { value: 'carousel_square', label: 'Carousel Square', dimensions: '1080x1080', platforms: ['Instagram', 'Facebook'] },
    { value: 'carousel_landscape', label: 'Carousel Landscape', dimensions: '1200x628', platforms: ['Facebook'] }
  ]
}

const ctaOptions = [
  { value: 'learn_more', label: 'Learn More' },
  { value: 'shop_now', label: 'Shop Now' },
  { value: 'sign_up', label: 'Sign Up' },
  { value: 'download', label: 'Download' },
  { value: 'get_quote', label: 'Get Quote' },
  { value: 'contact_us', label: 'Contact Us' },
  { value: 'book_now', label: 'Book Now' },
  { value: 'apply_now', label: 'Apply Now' }
]

const toneOptions = [
  { value: 'professional', label: 'Professional' },
  { value: 'friendly', label: 'Friendly' },
  { value: 'urgent', label: 'Urgent' },
  { value: 'playful', label: 'Playful' },
  { value: 'authoritative', label: 'Authoritative' },
  { value: 'empathetic', label: 'Empathetic' },
  { value: 'exciting', label: 'Exciting' },
  { value: 'trustworthy', label: 'Trustworthy' }
]

const emotions = [
  'Joy', 'Trust', 'Excitement', 'Curiosity', 'Security', 'Pride',
  'Urgency', 'Relief', 'Confidence', 'Inspiration', 'Nostalgia', 'Surprise'
]

const fontOptions = [
  { value: 'modern', label: 'Modern Sans-serif' },
  { value: 'classic', label: 'Classic Serif' },
  { value: 'bold', label: 'Bold Display' },
  { value: 'elegant', label: 'Elegant Script' },
  { value: 'minimal', label: 'Minimal Clean' }
]

const layoutOptions = [
  { value: 'centered', label: 'Centered', icon: 'fas fa-align-center' },
  { value: 'left_aligned', label: 'Left Aligned', icon: 'fas fa-align-left' },
  { value: 'split', label: 'Split Layout', icon: 'fas fa-columns' },
  { value: 'overlay', label: 'Text Overlay', icon: 'fas fa-layer-group' }
]

const outputFormats = [
  { value: 'facebook', label: 'Facebook Feed' },
  { value: 'instagram', label: 'Instagram Feed' },
  { value: 'instagram_story', label: 'Instagram Stories' },
  { value: 'google_ads', label: 'Google Ads' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'linkedin', label: 'LinkedIn' }
]

const performancePredictions = reactive({
  ctr: '2.8',
  engagement: '85',
  conversion: 'High'
})

// Computed properties
const canProceed = computed(() => {
  switch (currentStep.value) {
    case 1:
      return creativeData.type && creativeData.format && creativeData.name
    case 2:
      return creativeData.content.headline
    case 3:
    case 4:
    case 5:
      return true
    default:
      return false
  }
})

const canGenerate = computed(() => {
  return creativeData.name && creativeData.type && creativeData.format && creativeData.content.headline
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

const getAvailableFormats = (type: string) => {
  return formats[type as keyof typeof formats] || []
}

const getTextLimits = () => {
  const limits: Record<string, Record<string, number>> = {
    facebook: { headline: 40, primaryText: 125, description: 30 },
    instagram: { headline: 40, primaryText: 125, description: 30 },
    google: { headline: 30, primaryText: 90, description: 90 }
  }
  
  const platform = creativeData.format?.includes('facebook') ? 'facebook' : 
                   creativeData.format?.includes('instagram') ? 'instagram' : 'google'
  
  return limits[platform] || { headline: 40, primaryText: 125, description: 30 }
}

const getAssetRequirements = () => {
  if (creativeData.type === 'video') {
    return 'MP4, MOV, AVI up to 100MB. Recommended: 1080p, 30fps'
  }
  return 'JPG, PNG up to 10MB. Recommended: High resolution, RGB color mode'
}

const addKeyMessage = () => {
  if (newKeyMessage.value && !creativeData.messaging.keyMessages.includes(newKeyMessage.value)) {
    creativeData.messaging.keyMessages.push(newKeyMessage.value)
    newKeyMessage.value = ''
  }
}

const removeKeyMessage = (index: number) => {
  creativeData.messaging.keyMessages.splice(index, 1)
}

const addColor = () => {
  const newColor = prompt('Enter hex color (e.g., #FF0000):')
  if (newColor && /^#[0-9A-F]{6}$/i.test(newColor)) {
    creativeData.design.colors.push(newColor)
  }
}

const editColor = (index: number) => {
  const newColor = prompt('Enter hex color (e.g., #FF0000):', creativeData.design.colors[index])
  if (newColor && /^#[0-9A-F]{6}$/i.test(newColor)) {
    creativeData.design.colors[index] = newColor
  }
}

const removeAsset = (index: number) => {
  creativeData.assets.uploaded.splice(index, 1)
}

const generateHeadlines = () => {
  // Mock AI headline generation
  aiSuggestions.headlines = [
    { text: 'Transform Your Business Today', score: 92 },
    { text: 'Discover the Future of Innovation', score: 88 },
    { text: 'Unlock Your Potential Now', score: 85 },
    { text: 'Experience the Difference', score: 82 }
  ]
}

const generatePalettes = () => {
  // Mock AI color palette generation
  aiSuggestions.colorPalettes = [
    { name: 'Modern Blue', colors: ['#1E40AF', '#3B82F6', '#93C5FD', '#FFFFFF'] },
    { name: 'Warm Sunset', colors: ['#F59E0B', '#EF4444', '#FEF3C7', '#FFFFFF'] },
    { name: 'Nature Green', colors: ['#059669', '#10B981', '#A7F3D0', '#FFFFFF'] },
    { name: 'Royal Purple', colors: ['#7C3AED', '#A855F7', '#DDD6FE', '#FFFFFF'] }
  ]
}

const useHeadline = (headline: any) => {
  creativeData.content.headline = headline.text
}

const usePalette = (palette: any) => {
  creativeData.design.colors = [...palette.colors]
}

const getFormatLabel = (format: string) => {
  const allFormats = [...(formats.image || []), ...(formats.video || []), ...(formats.carousel || [])]
  return allFormats.find(f => f.value === format)?.label || format
}

const getCtaLabel = (cta: string) => {
  return ctaOptions.find(c => c.value === cta)?.label || cta
}

const getToneLabel = (tone: string) => {
  return toneOptions.find(t => t.value === tone)?.label || tone
}

const generateCreative = async () => {
  isGenerating.value = true
  generationProgress.value = 0
  
  // Simulate generation progress
  const interval = setInterval(() => {
    generationProgress.value += 10
    if (generationProgress.value >= 100) {
      clearInterval(interval)
      isGenerating.value = false
      
      // Show success message
      alert(`Creative "${creativeData.name}" generated successfully!`)
      
      // Reset or redirect
      // router.push('/dashboard/media-buyer/creatives')
    }
  }, 500)
}

// Initialize
onMounted(() => {
  // Set default values
  generationOptions.formats = ['facebook', 'instagram']
})
</script>

<style scoped>
.creative-development-wizard {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.step-content {
  min-height: 500px;
}

.creative-type-card {
  transition: all 0.2s ease;
}

.creative-type-card:hover {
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
  .creative-development-wizard {
    padding: 1rem;
  }
  
  .step-content {
    min-height: 400px;
  }
}
</style>


