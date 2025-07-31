<template>
  <div class="ad-creative-generator bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
    <!-- Header -->
    <div class="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
        <i class="fas fa-paint-brush text-indigo-500 mr-2"></i>
        Ad Creative Generator
      </h3>
      <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
        Create and manage ad creatives for your campaigns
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
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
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
        <!-- Template Gallery -->
        <div v-if="activeTab === 'templates'" class="space-y-4">
          <div class="flex justify-between items-center">
            <h4 class="text-md font-medium text-gray-700 dark:text-gray-300">Ad Templates</h4>
            <div class="flex space-x-2">
              <select
                v-model="templateFilter"
                class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
              >
                <option value="all">All Formats</option>
                <option value="image">Image Ads</option>
                <option value="video">Video Ads</option>
                <option value="carousel">Carousel Ads</option>
                <option value="story">Story Ads</option>
              </select>
              <select
                v-model="platformFilter"
                class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
              >
                <option value="all">All Platforms</option>
                <option value="facebook">Facebook</option>
                <option value="instagram">Instagram</option>
                <option value="google">Google</option>
                <option value="tiktok">TikTok</option>
              </select>
            </div>
          </div>

          <!-- Templates Grid -->
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div
              v-for="template in filteredTemplates"
              :key="template.id"
              class="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden hover:shadow-md transition-shadow duration-200 cursor-pointer"
              @click="selectTemplate(template)"
            >
              <div class="relative aspect-video bg-gray-100 dark:bg-gray-900">
                <img :src="template.thumbnail" :alt="template.name" class="w-full h-full object-cover">
                <div class="absolute top-2 right-2 bg-gray-800 bg-opacity-75 text-white text-xs px-2 py-1 rounded">
                  {{ template.format }}
                </div>
              </div>
              <div class="p-3">
                <h5 class="font-medium text-gray-800 dark:text-white text-sm">{{ template.name }}</h5>
                <div class="flex items-center justify-between mt-2">
                  <span class="text-xs text-gray-500 dark:text-gray-400 flex items-center">
                    <img :src="`/assets/platforms/${template.platform}.svg`" :alt="template.platform" class="h-4 w-4 mr-1">
                    {{ capitalize(template.platform) }}
                  </span>
                  <span class="text-xs text-blue-600 dark:text-blue-400">Use Template</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- AI Generator -->
        <div v-if="activeTab === 'ai-generator'" class="space-y-4">
          <div class="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
            <h4 class="text-md font-medium text-gray-700 dark:text-gray-300 mb-3">AI Creative Generator</h4>
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Ad Format</label>
                <select
                  v-model="aiGenerator.format"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                >
                  <option value="image">Image Ad</option>
                  <option value="video">Video Ad</option>
                  <option value="carousel">Carousel Ad</option>
                  <option value="story">Story Ad</option>
                </select>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target Platform</label>
                <select
                  v-model="aiGenerator.platform"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                >
                  <option value="facebook">Facebook</option>
                  <option value="instagram">Instagram</option>
                  <option value="google">Google</option>
                  <option value="tiktok">TikTok</option>
                </select>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product/Service Description</label>
                <textarea
                  v-model="aiGenerator.description"
                  rows="3"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                  placeholder="Describe your product or service in detail..."
                ></textarea>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target Audience</label>
                <input
                  type="text"
                  v-model="aiGenerator.audience"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                  placeholder="E.g., 25-34 year old professionals interested in fitness"
                >
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tone & Style</label>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div
                    v-for="tone in toneOptions"
                    :key="tone"
                    @click="toggleTone(tone)"
                    :class="[
                      'text-center py-2 px-3 rounded-md text-sm cursor-pointer transition-colors duration-200',
                      aiGenerator.tones.includes(tone)
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                        : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    ]"
                  >
                    {{ tone }}
                  </div>
                </div>
              </div>
              
              <div class="pt-2">
                <button
                  @click="generateAICreatives"
                  class="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  :disabled="isGenerating"
                >
                  <i class="fas fa-magic mr-2"></i>
                  {{ isGenerating ? 'Generating...' : 'Generate AI Creatives' }}
                </button>
              </div>
            </div>
          </div>
          
          <!-- AI Generated Results -->
          <div v-if="aiResults.length > 0" class="space-y-4">
            <h4 class="text-md font-medium text-gray-700 dark:text-gray-300">Generated Creatives</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div
                v-for="(result, index) in aiResults"
                :key="index"
                class="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden"
              >
                <div class="relative aspect-video bg-gray-100 dark:bg-gray-900">
                  <img :src="result.imageUrl" :alt="`Generated creative ${index + 1}`" class="w-full h-full object-cover">
                </div>
                <div class="p-3">
                  <h5 class="font-medium text-gray-800 dark:text-white text-sm">{{ result.headline }}</h5>
                  <p class="text-xs text-gray-600 dark:text-gray-400 mt-1">{{ result.description }}</p>
                  <div class="flex justify-between items-center mt-3">
                    <button
                      class="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                      @click="editCreative(result)"
                    >
                      Edit
                    </button>
                    <button
                      class="text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 px-2 py-1 rounded"
                      @click="saveCreative(result)"
                    >
                      Use This
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- My Creatives -->
        <div v-if="activeTab === 'my-creatives'" class="space-y-4">
          <div class="flex justify-between items-center">
            <h4 class="text-md font-medium text-gray-700 dark:text-gray-300">My Ad Creatives</h4>
            <div class="flex space-x-2">
              <select
                v-model="myCreativesFilter"
                class="text-sm border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white px-3 py-1.5"
              >
                <option value="all">All Creatives</option>
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
              <button
                class="inline-flex items-center px-3 py-1.5 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <i class="fas fa-plus mr-1"></i>
                New Creative
              </button>
            </div>
          </div>

          <!-- Creatives Table -->
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Creative</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Format</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Platform</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Created</th>
                  <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                <tr v-for="creative in filteredMyCreatives" :key="creative.id">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                      <div class="flex-shrink-0 h-10 w-10 rounded overflow-hidden bg-gray-100 dark:bg-gray-700">
                        <img :src="creative.thumbnail" :alt="creative.name" class="h-10 w-10 object-cover">
                      </div>
                      <div class="ml-4">
                        <div class="text-sm font-medium text-gray-900 dark:text-white">{{ creative.name }}</div>
                        <div class="text-sm text-gray-500 dark:text-gray-400">{{ truncate(creative.headline, 30) }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-900 dark:text-white capitalize">{{ creative.format }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center text-sm text-gray-900 dark:text-white">
                      <img :src="`/assets/platforms/${creative.platform}.svg`" :alt="creative.platform" class="h-4 w-4 mr-1">
                      {{ capitalize(creative.platform) }}
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span
                      :class="[
                        'px-2 inline-flex text-xs leading-5 font-semibold rounded-full',
                        statusClasses[creative.status]
                      ]"
                    >
                      {{ capitalize(creative.status) }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {{ formatDate(creative.createdAt) }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button class="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 mr-3">
                      <i class="fas fa-edit"></i>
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
      </div>
    </div>

    <!-- Template Preview Modal -->
    <div v-if="selectedTemplatePreview" class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" @click="closeTemplatePreview"></div>
        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        <div class="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div class="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white" id="modal-title">
                  {{ selectedTemplatePreview.name }}
                </h3>
                <div class="mt-4">
                  <div class="aspect-video bg-gray-100 dark:bg-gray-900 rounded-lg overflow-hidden">
                    <img :src="selectedTemplatePreview.thumbnail" :alt="selectedTemplatePreview.name" class="w-full h-full object-cover">
                  </div>
                  <div class="mt-4 space-y-3">
                    <div>
                      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Headline</label>
                      <input
                        type="text"
                        v-model="templateForm.headline"
                        class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                        placeholder="Enter headline"
                      >
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                      <textarea
                        v-model="templateForm.description"
                        rows="2"
                        class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                        placeholder="Enter ad description"
                      ></textarea>
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Call to Action</label>
                      <select
                        v-model="templateForm.cta"
                        class="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                      >
                        <option value="Learn More">Learn More</option>
                        <option value="Shop Now">Shop Now</option>
                        <option value="Sign Up">Sign Up</option>
                        <option value="Download">Download</option>
                        <option value="Get Offer">Get Offer</option>
                        <option value="Contact Us">Contact Us</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 dark:bg-gray-900 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
              @click="useTemplate"
            >
              Use Template
            </button>
            <button
              type="button"
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-800 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              @click="closeTemplatePreview"
            >
              Cancel
            </button>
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
  { id: 'templates', name: 'Templates', icon: 'fas fa-th-large' },
  { id: 'ai-generator', name: 'AI Generator', icon: 'fas fa-magic' },
  { id: 'my-creatives', name: 'My Creatives', icon: 'fas fa-images' }
]
const activeTab = ref('templates')

// Template Gallery
const templateFilter = ref('all')
const platformFilter = ref('all')

// Mock templates data
const templates = [
  {
    id: 1,
    name: 'Product Showcase',
    format: 'image',
    platform: 'facebook',
    thumbnail: '/assets/templates/product-showcase.jpg'
  },
  {
    id: 2,
    name: 'Video Testimonial',
    format: 'video',
    platform: 'facebook',
    thumbnail: '/assets/templates/video-testimonial.jpg'
  },
  {
    id: 3,
    name: 'Product Carousel',
    format: 'carousel',
    platform: 'instagram',
    thumbnail: '/assets/templates/product-carousel.jpg'
  },
  {
    id: 4,
    name: 'Brand Story',
    format: 'story',
    platform: 'instagram',
    thumbnail: '/assets/templates/brand-story.jpg'
  },
  {
    id: 5,
    name: 'Promotion Banner',
    format: 'image',
    platform: 'google',
    thumbnail: '/assets/templates/promotion-banner.jpg'
  },
  {
    id: 6,
    name: 'TikTok Challenge',
    format: 'video',
    platform: 'tiktok',
    thumbnail: '/assets/templates/tiktok-challenge.jpg'
  }
]

const filteredTemplates = computed(() => {
  return templates.filter(template => {
    const formatMatch = templateFilter.value === 'all' || template.format === templateFilter.value
    const platformMatch = platformFilter.value === 'all' || template.platform === platformFilter.value
    return formatMatch && platformMatch
  })
})

// Template Preview
const selectedTemplatePreview = ref(null)
const templateForm = ref({
  headline: '',
  description: '',
  cta: 'Learn More'
})

const selectTemplate = (template) => {
  selectedTemplatePreview.value = template
  templateForm.value = {
    headline: `Try our amazing ${template.name}`,
    description: 'This is a sample description for your ad. Customize it to highlight your product benefits.',
    cta: 'Learn More'
  }
}

const closeTemplatePreview = () => {
  selectedTemplatePreview.value = null
}

const useTemplate = () => {
  // Here you would save the template with customizations
  console.log('Using template:', selectedTemplatePreview.value, 'with customizations:', templateForm.value)
  
  // Add to my creatives
  myCreatives.value.push({
    id: Date.now(),
    name: selectedTemplatePreview.value.name,
    format: selectedTemplatePreview.value.format,
    platform: selectedTemplatePreview.value.platform,
    thumbnail: selectedTemplatePreview.value.thumbnail,
    headline: templateForm.value.headline,
    description: templateForm.value.description,
    cta: templateForm.value.cta,
    status: 'draft',
    createdAt: new Date()
  })
  
  closeTemplatePreview()
  activeTab.value = 'my-creatives'
}

// AI Generator
const aiGenerator = ref({
  format: 'image',
  platform: 'facebook',
  description: '',
  audience: '',
  tones: ['Professional']
})

const toneOptions = ['Professional', 'Casual', 'Humorous', 'Serious', 'Inspirational', 'Emotional', 'Minimalist', 'Bold']

const toggleTone = (tone) => {
  const index = aiGenerator.value.tones.indexOf(tone)
  if (index === -1) {
    aiGenerator.value.tones.push(tone)
  } else {
    aiGenerator.value.tones.splice(index, 1)
  }
}

const isGenerating = ref(false)
const aiResults = ref([])

const generateAICreatives = () => {
  // Validate inputs
  if (!aiGenerator.value.description) {
    alert('Please provide a product/service description')
    return
  }
  
  isGenerating.value = true
  
  // Simulate AI generation with a timeout
  setTimeout(() => {
    // Mock AI generated results
    aiResults.value = [
      {
        imageUrl: '/assets/ai-generated/creative1.jpg',
        headline: 'Transform Your Experience Today',
        description: 'Discover how our product can revolutionize your daily routine with innovative features.'
      },
      {
        imageUrl: '/assets/ai-generated/creative2.jpg',
        headline: 'The Solution You've Been Waiting For',
        description: 'Say goodbye to common problems with our easy-to-use, effective solution.'
      },
      {
        imageUrl: '/assets/ai-generated/creative3.jpg',
        headline: 'Elevate Your Performance',
        description: 'Join thousands of satisfied customers who have improved their results with our product.'
      },
      {
        imageUrl: '/assets/ai-generated/creative4.jpg',
        headline: 'Limited Time Offer - Act Now',
        description: 'Don't miss this exclusive opportunity to transform your experience at a special price.'
      }
    ]
    
    isGenerating.value = false
  }, 2000)
}

const editCreative = (creative) => {
  console.log('Editing creative:', creative)
  // In a real app, this would open an editor for the creative
}

const saveCreative = (creative) => {
  // Add to my creatives
  myCreatives.value.push({
    id: Date.now(),
    name: 'AI Generated Creative',
    format: aiGenerator.value.format,
    platform: aiGenerator.value.platform,
    thumbnail: creative.imageUrl,
    headline: creative.headline,
    description: creative.description,
    cta: 'Learn More',
    status: 'draft',
    createdAt: new Date()
  })
  
  alert('Creative saved to My Creatives')
  activeTab.value = 'my-creatives'
}

// My Creatives
const myCreativesFilter = ref('all')

// Mock my creatives data
const myCreatives = ref([
  {
    id: 101,
    name: 'Summer Sale Promotion',
    format: 'image',
    platform: 'facebook',
    thumbnail: '/assets/my-creatives/summer-sale.jpg',
    headline: 'Summer Sale - Up to 50% Off',
    description: 'Shop our biggest sale of the season with discounts on all summer essentials.',
    cta: 'Shop Now',
    status: 'active',
    createdAt: new Date('2023-06-15')
  },
  {
    id: 102,
    name: 'Product Demo Video',
    format: 'video',
    platform: 'instagram',
    thumbnail: '/assets/my-creatives/product-demo.jpg',
    headline: 'See How It Works',
    description: 'Watch our quick demo to see all the amazing features in action.',
    cta: 'Learn More',
    status: 'active',
    createdAt: new Date('2023-06-10')
  },
  {
    id: 103,
    name: 'New Collection Announcement',
    format: 'carousel',
    platform: 'facebook',
    thumbnail: '/assets/my-creatives/new-collection.jpg',
    headline: 'Introducing Our Fall Collection',
    description: 'Explore our latest designs created for the upcoming season.',
    cta: 'Shop Collection',
    status: 'draft',
    createdAt: new Date('2023-06-05')
  },
  {
    id: 104,
    name: 'Limited Offer',
    format: 'image',
    platform: 'google',
    thumbnail: '/assets/my-creatives/limited-offer.jpg',
    headline: 'Flash Sale - 24 Hours Only',
    description: 'Don't miss out on these exclusive deals available for a limited time.',
    cta: 'Get Offer',
    status: 'archived',
    createdAt: new Date('2023-05-20')
  }
])

const filteredMyCreatives = computed(() => {
  if (myCreativesFilter.value === 'all') {
    return myCreatives.value
  }
  return myCreatives.value.filter(creative => creative.status === myCreativesFilter.value)
})

// Status classes for styling
const statusClasses = {
  active: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  draft: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  archived: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
}

// Utility functions
const capitalize = (str) => {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

const truncate = (str, length) => {
  if (str.length <= length) return str
  return str.slice(0, length) + '...'
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}
</script>

<style scoped>
/* Additional custom styles can be added here */
.ad-creative-generator {
  max-width: 100%;
  overflow-x: hidden;
}
</style>


