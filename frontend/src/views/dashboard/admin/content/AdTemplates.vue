<template>
  <div class="ad-templates-container">
    <div class="page-header">
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Ad Templates</h1>
          <p class="text-gray-600 mt-2">Create and manage reusable ad templates for campaigns</p>
        </div>
        <div class="flex space-x-3">
          <button
            @click="createTemplate"
            class="px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
          >
            Create Template
          </button>
          <button
            @click="importTemplates"
            class="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
          >
            Import Templates
          </button>
        </div>
      </div>
    </div>

    <!-- Template Stats -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center">
          <div class="p-2 bg-blue-100 rounded-lg">
            <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Total Templates</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.total }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center">
          <div class="p-2 bg-green-100 rounded-lg">
            <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Active Templates</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.active }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center">
          <div class="p-2 bg-purple-100 rounded-lg">
            <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Most Used</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.mostUsed }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center">
          <div class="p-2 bg-yellow-100 rounded-lg">
            <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Avg Rating</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.avgRating }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters and Search -->
    <div class="bg-white rounded-lg shadow-sm border p-4 mt-6">
      <div class="grid grid-cols-1 md:grid-cols-6 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Search</label>
          <input
            v-model="filters.search"
            type="text"
            placeholder="Search templates..."
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Category</label>
          <select
            v-model="filters.category"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Categories</option>
            <option value="social-media">Social Media</option>
            <option value="display">Display Ads</option>
            <option value="video">Video Ads</option>
            <option value="email">Email Marketing</option>
            <option value="print">Print Media</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Platform</label>
          <select
            v-model="filters.platform"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Platforms</option>
            <option value="facebook">Facebook</option>
            <option value="instagram">Instagram</option>
            <option value="google">Google Ads</option>
            <option value="tiktok">TikTok</option>
            <option value="linkedin">LinkedIn</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Industry</label>
          <select
            v-model="filters.industry"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Industries</option>
            <option value="ecommerce">E-commerce</option>
            <option value="healthcare">Healthcare</option>
            <option value="finance">Finance</option>
            <option value="technology">Technology</option>
            <option value="education">Education</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Status</label>
          <select
            v-model="filters.status"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <div class="flex items-end">
          <button
            @click="clearFilters"
            class="w-full px-3 py-2 text-gray-600 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      </div>
    </div>

    <!-- View Toggle and Sort -->
    <div class="flex justify-between items-center mt-6">
      <div class="flex space-x-2">
        <button
          @click="viewMode = 'grid'"
          :class="[
            'px-3 py-2 text-sm rounded-md transition-colors',
            viewMode === 'grid'
              ? 'bg-blue-100 text-blue-700'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          ]"
        >
          Grid View
        </button>
        <button
          @click="viewMode = 'list'"
          :class="[
            'px-3 py-2 text-sm rounded-md transition-colors',
            viewMode === 'list'
              ? 'bg-blue-100 text-blue-700'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          ]"
        >
          List View
        </button>
      </div>
      <div class="flex items-center space-x-4">
        <div class="text-sm text-gray-600">
          {{ filteredTemplates.length }} templates
        </div>
        <select
          v-model="sortBy"
          @change="sortTemplates"
          class="px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="name">Sort by Name</option>
          <option value="date">Sort by Date</option>
          <option value="usage">Sort by Usage</option>
          <option value="rating">Sort by Rating</option>
        </select>
      </div>
    </div>

    <!-- Grid View -->
    <div v-if="viewMode === 'grid'" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-6">
      <div
        v-for="template in filteredTemplates"
        :key="template.id"
        class="bg-white rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition-shadow"
      >
        <!-- Template Preview -->
        <div class="aspect-w-16 aspect-h-9 bg-gray-200">
          <img
            :src="template.previewUrl"
            :alt="template.name"
            class="w-full h-48 object-cover"
          />
          <div class="absolute top-2 right-2">
            <span
              :class="getStatusClass(template.status)"
              class="inline-flex px-2 py-1 text-xs font-semibold rounded-full"
            >
              {{ template.status }}
            </span>
          </div>
        </div>

        <!-- Template Info -->
        <div class="p-4">
          <div class="flex items-center justify-between mb-2">
            <h3 class="font-medium text-gray-900 truncate">{{ template.name }}</h3>
            <div class="flex items-center">
              <svg class="w-4 h-4 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span class="text-sm text-gray-600">{{ template.rating }}</span>
            </div>
          </div>
          <p class="text-sm text-gray-600 mb-2">{{ template.description }}</p>
          <div class="flex items-center justify-between text-xs text-gray-500 mb-3">
            <span class="capitalize">{{ template.category }}</span>
            <span>{{ template.usageCount }} uses</span>
          </div>
          <div class="flex flex-wrap gap-1 mb-3">
            <span
              v-for="platform in template.platforms"
              :key="platform"
              class="inline-flex px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded capitalize"
            >
              {{ platform }}
            </span>
          </div>
          <div class="flex space-x-2">
            <button
              @click="previewTemplate(template.id)"
              class="flex-1 px-3 py-2 text-sm text-blue-600 border border-blue-600 rounded-md hover:bg-blue-50 transition-colors"
            >
              Preview
            </button>
            <button
              @click="useTemplate(template.id)"
              class="flex-1 px-3 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
            >
              Use Template
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- List View -->
    <div v-else class="bg-white rounded-lg shadow-sm border mt-6 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Template
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Platforms
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Industry
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Usage
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rating
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="template in filteredTemplates"
              :key="template.id"
              class="hover:bg-gray-50"
            >
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="flex-shrink-0 h-12 w-12">
                    <img
                      :src="template.previewUrl"
                      :alt="template.name"
                      class="h-12 w-12 rounded object-cover"
                    />
                  </div>
                  <div class="ml-4">
                    <div class="text-sm font-medium text-gray-900">{{ template.name }}</div>
                    <div class="text-sm text-gray-500">{{ template.description }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">
                {{ template.category }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex flex-wrap gap-1">
                  <span
                    v-for="platform in template.platforms.slice(0, 2)"
                    :key="platform"
                    class="inline-flex px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded capitalize"
                  >
                    {{ platform }}
                  </span>
                  <span
                    v-if="template.platforms.length > 2"
                    class="inline-flex px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded"
                  >
                    +{{ template.platforms.length - 2 }}
                  </span>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">
                {{ template.industry }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ template.usageCount }} uses
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <svg class="w-4 h-4 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span class="text-sm text-gray-900">{{ template.rating }}</span>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="getStatusClass(template.status)"
                  class="inline-flex px-2 py-1 text-xs font-semibold rounded-full"
                >
                  {{ template.status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex space-x-2">
                  <button
                    @click="previewTemplate(template.id)"
                    class="text-blue-600 hover:text-blue-900"
                  >
                    Preview
                  </button>
                  <button
                    @click="useTemplate(template.id)"
                    class="text-green-600 hover:text-green-900"
                  >
                    Use
                  </button>
                  <button
                    @click="editTemplate(template.id)"
                    class="text-yellow-600 hover:text-yellow-900"
                  >
                    Edit
                  </button>
                  <button
                    @click="duplicateTemplate(template.id)"
                    class="text-purple-600 hover:text-purple-900"
                  >
                    Duplicate
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Pagination -->
    <div class="flex justify-between items-center mt-6">
      <div class="text-sm text-gray-700">
        Showing {{ (currentPage - 1) * pageSize + 1 }} to {{ Math.min(currentPage * pageSize, totalTemplates) }} of {{ totalTemplates }} templates
      </div>
      <div class="flex space-x-2">
        <button
          @click="previousPage"
          :disabled="currentPage === 1"
          class="px-3 py-2 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
        >
          Previous
        </button>
        <button
          @click="nextPage"
          :disabled="currentPage * pageSize >= totalTemplates"
          class="px-3 py-2 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

interface Template {
  id: string
  name: string
  description: string
  category: string
  industry: string
  platforms: string[]
  status: 'active' | 'draft' | 'archived'
  previewUrl: string
  usageCount: number
  rating: number
  createdAt: string
  updatedAt: string
}

const router = useRouter()
const templates = ref<Template[]>([])
const viewMode = ref<'grid' | 'list'>('grid')
const sortBy = ref('name')
const currentPage = ref(1)
const pageSize = ref(12)
const totalTemplates = ref(0)

const filters = reactive({
  search: '',
  category: '',
  platform: '',
  industry: '',
  status: ''
})

const stats = computed(() => {
  const total = templates.value.length
  const active = templates.value.filter(t => t.status === 'active').length
  const mostUsed = Math.max(...templates.value.map(t => t.usageCount), 0)
  const avgRating = templates.value.length > 0 
    ? (templates.value.reduce((sum, t) => sum + t.rating, 0) / templates.value.length).toFixed(1)
    : '0.0'
  
  return { total, active, mostUsed, avgRating }
})

const filteredTemplates = computed(() => {
  let filtered = templates.value
  
  if (filters.search) {
    filtered = filtered.filter(template => 
      template.name.toLowerCase().includes(filters.search.toLowerCase()) ||
      template.description.toLowerCase().includes(filters.search.toLowerCase())
    )
  }
  
  if (filters.category) {
    filtered = filtered.filter(template => template.category === filters.category)
  }
  
  if (filters.platform) {
    filtered = filtered.filter(template => template.platforms.includes(filters.platform))
  }
  
  if (filters.industry) {
    filtered = filtered.filter(template => template.industry === filters.industry)
  }
  
  if (filters.status) {
    filtered = filtered.filter(template => template.status === filters.status)
  }
  
  return filtered
})

const loadTemplates = async () => {
  // TODO: Implement API call to load templates
  templates.value = [
    {
      id: '1',
      name: 'E-commerce Sale Banner',
      description: 'Modern banner template for e-commerce sales and promotions',
      category: 'social-media',
      industry: 'ecommerce',
      platforms: ['facebook', 'instagram', 'google'],
      status: 'active',
      previewUrl: '/images/template1.jpg',
      usageCount: 45,
      rating: 4.8,
      createdAt: '2024-03-01T10:00:00Z',
      updatedAt: '2024-03-15T14:30:00Z'
    },
    {
      id: '2',
      name: 'Healthcare Video Ad',
      description: 'Professional video template for healthcare services',
      category: 'video',
      industry: 'healthcare',
      platforms: ['youtube', 'facebook', 'linkedin'],
      status: 'active',
      previewUrl: '/images/template2.jpg',
      usageCount: 23,
      rating: 4.5,
      createdAt: '2024-02-15T09:00:00Z',
      updatedAt: '2024-03-10T11:20:00Z'
    },
    {
      id: '3',
      name: 'Tech Product Display',
      description: 'Clean and modern template for technology product showcases',
      category: 'display',
      industry: 'technology',
      platforms: ['google', 'linkedin', 'twitter'],
      status: 'active',
      previewUrl: '/images/template3.jpg',
      usageCount: 67,
      rating: 4.9,
      createdAt: '2024-01-20T15:30:00Z',
      updatedAt: '2024-03-12T16:45:00Z'
    },
    {
      id: '4',
      name: 'Financial Services Email',
      description: 'Professional email template for financial service providers',
      category: 'email',
      industry: 'finance',
      platforms: ['email'],
      status: 'draft',
      previewUrl: '/images/template4.jpg',
      usageCount: 12,
      rating: 4.2,
      createdAt: '2024-03-05T12:00:00Z',
      updatedAt: '2024-03-14T10:15:00Z'
    }
  ]
  totalTemplates.value = templates.value.length
}

const getStatusClass = (status: string) => {
  const classes = {
    active: 'bg-green-100 text-green-800',
    draft: 'bg-yellow-100 text-yellow-800',
    archived: 'bg-gray-100 text-gray-800'
  }
  return classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-800'
}

const clearFilters = () => {
  filters.search = ''
  filters.category = ''
  filters.platform = ''
  filters.industry = ''
  filters.status = ''
}

const sortTemplates = () => {
  // TODO: Implement sorting logic
  console.log('Sorting by:', sortBy.value)
}

const createTemplate = () => {
  router.push('/admin/ad-templates/create')
}

const importTemplates = () => {
  // TODO: Implement import functionality
  console.log('Opening import dialog')
}

const previewTemplate = (templateId: string) => {
  // TODO: Implement preview functionality
  console.log('Previewing template:', templateId)
}

const useTemplate = (templateId: string) => {
  router.push(`/admin/campaigns/create?template=${templateId}`)
}

const editTemplate = (templateId: string) => {
  router.push(`/admin/ad-templates/${templateId}/edit`)
}

const duplicateTemplate = async (templateId: string) => {
  // TODO: Implement duplicate functionality
  console.log('Duplicating template:', templateId)
}

const previousPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

const nextPage = () => {
  if (currentPage.value * pageSize.value < totalTemplates.value) {
    currentPage.value++
  }
}

onMounted(() => {
  loadTemplates()
})
</script>

<style scoped>
.ad-templates-container {
  padding: 20px;
}
</style>


