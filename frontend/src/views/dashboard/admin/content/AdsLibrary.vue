<template>
  <div class="ads-library-container">
    <div class="page-header">
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Ads Library</h1>
          <p class="text-gray-600 mt-2">Browse and manage all advertising content across campaigns</p>
        </div>
        <div class="flex space-x-3">
          <button
            @click="uploadAd"
            class="px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
          >
            Upload Ad
          </button>
          <button
            @click="exportLibrary"
            class="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
          >
            Export
          </button>
        </div>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center">
          <div class="p-2 bg-blue-100 rounded-lg">
            <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Total Ads</p>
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
            <p class="text-sm font-medium text-gray-600">Active Ads</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.active }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center">
          <div class="p-2 bg-purple-100 rounded-lg">
            <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Video Ads</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.videos }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center">
          <div class="p-2 bg-yellow-100 rounded-lg">
            <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Top Performing</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.topPerforming }}</p>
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
            placeholder="Search ads..."
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Type</label>
          <select
            v-model="filters.type"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Types</option>
            <option value="image">Image</option>
            <option value="video">Video</option>
            <option value="carousel">Carousel</option>
            <option value="text">Text</option>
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
            <option value="snapchat">Snapchat</option>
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
            <option value="paused">Paused</option>
            <option value="archived">Archived</option>
            <option value="draft">Draft</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Performance</label>
          <select
            v-model="filters.performance"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Performance</option>
            <option value="high">High Performing</option>
            <option value="medium">Medium Performing</option>
            <option value="low">Low Performing</option>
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

    <!-- View Toggle -->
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
      <div class="text-sm text-gray-600">
        {{ filteredAds.length }} ads found
      </div>
    </div>

    <!-- Grid View -->
    <div v-if="viewMode === 'grid'" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-6">
      <div
        v-for="ad in filteredAds"
        :key="ad.id"
        class="bg-white rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
        @click="viewAdDetails(ad.id)"
      >
        <!-- Ad Preview -->
        <div class="aspect-w-16 aspect-h-9 bg-gray-200">
          <img
            v-if="ad.type === 'image' || ad.type === 'carousel'"
            :src="ad.previewUrl"
            :alt="ad.title"
            class="w-full h-48 object-cover"
          />
          <div
            v-else-if="ad.type === 'video'"
            class="w-full h-48 bg-gray-800 flex items-center justify-center"
          >
            <svg class="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h1m4 0h1m6-10V7a3 3 0 11-6 0V4a3 3 0 016 0v3zM9 21v-4a2 2 0 012-2h2a2 2 0 012 2v4" />
            </svg>
          </div>
          <div
            v-else
            class="w-full h-48 bg-gray-100 flex items-center justify-center"
          >
            <svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
        </div>

        <!-- Ad Info -->
        <div class="p-4">
          <div class="flex items-center justify-between mb-2">
            <span
              :class="getStatusClass(ad.status)"
              class="inline-flex px-2 py-1 text-xs font-semibold rounded-full"
            >
              {{ ad.status }}
            </span>
            <span
              :class="getPerformanceClass(ad.performance)"
              class="inline-flex px-2 py-1 text-xs font-semibold rounded-full"
            >
              {{ ad.performance }}
            </span>
          </div>
          <h3 class="font-medium text-gray-900 mb-1">{{ ad.title }}</h3>
          <p class="text-sm text-gray-600 mb-2">{{ ad.campaignName }}</p>
          <div class="flex items-center justify-between text-xs text-gray-500">
            <span>{{ ad.platform }}</span>
            <span>{{ formatDate(ad.createdAt) }}</span>
          </div>
          <div class="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div>
              <span class="text-gray-500">CTR:</span>
              <span class="font-medium ml-1">{{ ad.metrics.ctr }}%</span>
            </div>
            <div>
              <span class="text-gray-500">CPC:</span>
              <span class="font-medium ml-1">${{ ad.metrics.cpc }}</span>
            </div>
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
                Ad
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Campaign
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Platform
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Performance
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Metrics
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="ad in filteredAds"
              :key="ad.id"
              class="hover:bg-gray-50"
            >
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="flex-shrink-0 h-12 w-12">
                    <img
                      v-if="ad.type === 'image' || ad.type === 'carousel'"
                      :src="ad.previewUrl"
                      :alt="ad.title"
                      class="h-12 w-12 rounded-lg object-cover"
                    />
                    <div
                      v-else
                      class="h-12 w-12 bg-gray-200 rounded-lg flex items-center justify-center"
                    >
                      <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </div>
                  </div>
                  <div class="ml-4">
                    <div class="text-sm font-medium text-gray-900">{{ ad.title }}</div>
                    <div class="text-sm text-gray-500">{{ ad.agencyName }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ ad.campaignName }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <img :src="getPlatformIcon(ad.platform)" :alt="ad.platform" class="w-5 h-5 mr-2" />
                  <span class="text-sm text-gray-900 capitalize">{{ ad.platform }}</span>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">
                {{ ad.type }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="getStatusClass(ad.status)"
                  class="inline-flex px-2 py-1 text-xs font-semibold rounded-full"
                >
                  {{ ad.status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="getPerformanceClass(ad.performance)"
                  class="inline-flex px-2 py-1 text-xs font-semibold rounded-full"
                >
                  {{ ad.performance }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <div>CTR: {{ ad.metrics.ctr }}%</div>
                <div>CPC: ${{ ad.metrics.cpc }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex space-x-2">
                  <button
                    @click="viewAdDetails(ad.id)"
                    class="text-blue-600 hover:text-blue-900"
                  >
                    View
                  </button>
                  <button
                    @click="editAd(ad.id)"
                    class="text-green-600 hover:text-green-900"
                  >
                    Edit
                  </button>
                  <button
                    @click="duplicateAd(ad.id)"
                    class="text-purple-600 hover:text-purple-900"
                  >
                    Duplicate
                  </button>
                  <button
                    @click="archiveAd(ad.id)"
                    class="text-red-600 hover:text-red-900"
                  >
                    Archive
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
        Showing {{ (currentPage - 1) * pageSize + 1 }} to {{ Math.min(currentPage * pageSize, totalAds) }} of {{ totalAds }} ads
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
          :disabled="currentPage * pageSize >= totalAds"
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

interface Ad {
  id: string
  title: string
  campaignName: string
  agencyName: string
  platform: string
  type: 'image' | 'video' | 'carousel' | 'text'
  status: 'active' | 'paused' | 'archived' | 'draft'
  performance: 'high' | 'medium' | 'low'
  previewUrl: string
  createdAt: string
  metrics: {
    ctr: number
    cpc: number
    impressions: number
    clicks: number
  }
}

const router = useRouter()
const ads = ref<Ad[]>([])
const viewMode = ref<'grid' | 'list'>('grid')
const currentPage = ref(1)
const pageSize = ref(12)
const totalAds = ref(0)

const filters = reactive({
  search: '',
  type: '',
  platform: '',
  status: '',
  performance: ''
})

const stats = computed(() => {
  const total = ads.value.length
  const active = ads.value.filter(ad => ad.status === 'active').length
  const videos = ads.value.filter(ad => ad.type === 'video').length
  const topPerforming = ads.value.filter(ad => ad.performance === 'high').length
  
  return { total, active, videos, topPerforming }
})

const filteredAds = computed(() => {
  let filtered = ads.value
  
  if (filters.search) {
    filtered = filtered.filter(ad => 
      ad.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      ad.campaignName.toLowerCase().includes(filters.search.toLowerCase()) ||
      ad.agencyName.toLowerCase().includes(filters.search.toLowerCase())
    )
  }
  
  if (filters.type) {
    filtered = filtered.filter(ad => ad.type === filters.type)
  }
  
  if (filters.platform) {
    filtered = filtered.filter(ad => ad.platform === filters.platform)
  }
  
  if (filters.status) {
    filtered = filtered.filter(ad => ad.status === filters.status)
  }
  
  if (filters.performance) {
    filtered = filtered.filter(ad => ad.performance === filters.performance)
  }
  
  return filtered
})

const loadAds = async () => {
  // TODO: Implement API call to load ads
  ads.value = [
    {
      id: '1',
      title: 'Summer Sale Banner',
      campaignName: 'Summer Sale 2024',
      agencyName: 'Digital Marketing Pro',
      platform: 'facebook',
      type: 'image',
      status: 'active',
      performance: 'high',
      previewUrl: '/images/ad1.jpg',
      createdAt: '2024-03-01',
      metrics: {
        ctr: 3.2,
        cpc: 1.25,
        impressions: 50000,
        clicks: 1600
      }
    },
    {
      id: '2',
      title: 'Product Demo Video',
      campaignName: 'Product Launch',
      agencyName: 'Creative Solutions',
      platform: 'youtube',
      type: 'video',
      status: 'active',
      performance: 'medium',
      previewUrl: '/videos/ad2.mp4',
      createdAt: '2024-03-05',
      metrics: {
        ctr: 2.8,
        cpc: 1.50,
        impressions: 30000,
        clicks: 840
      }
    },
    {
      id: '3',
      title: 'Brand Carousel',
      campaignName: 'Brand Awareness Q2',
      agencyName: 'Growth Hackers',
      platform: 'instagram',
      type: 'carousel',
      status: 'paused',
      performance: 'low',
      previewUrl: '/images/ad3.jpg',
      createdAt: '2024-03-10',
      metrics: {
        ctr: 1.5,
        cpc: 2.00,
        impressions: 20000,
        clicks: 300
      }
    }
  ]
  totalAds.value = ads.value.length
}

const getStatusClass = (status: string) => {
  const classes = {
    active: 'bg-green-100 text-green-800',
    paused: 'bg-yellow-100 text-yellow-800',
    archived: 'bg-gray-100 text-gray-800',
    draft: 'bg-blue-100 text-blue-800'
  }
  return classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-800'
}

const getPerformanceClass = (performance: string) => {
  const classes = {
    high: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    low: 'bg-red-100 text-red-800'
  }
  return classes[performance as keyof typeof classes] || 'bg-gray-100 text-gray-800'
}

const getPlatformIcon = (platform: string) => {
  // TODO: Return actual platform icons
  return `/icons/${platform}.svg`
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString()
}

const clearFilters = () => {
  filters.search = ''
  filters.type = ''
  filters.platform = ''
  filters.status = ''
  filters.performance = ''
}

const uploadAd = () => {
  router.push('/admin/ads-library/upload')
}

const exportLibrary = () => {
  // TODO: Implement export functionality
  console.log('Exporting ads library')
}

const viewAdDetails = (adId: string) => {
  router.push(`/admin/ads-library/${adId}`)
}

const editAd = (adId: string) => {
  router.push(`/admin/ads-library/${adId}/edit`)
}

const duplicateAd = async (adId: string) => {
  // TODO: Implement duplicate functionality
  console.log('Duplicating ad:', adId)
}

const archiveAd = async (adId: string) => {
  if (confirm('Are you sure you want to archive this ad?')) {
    // TODO: Implement archive functionality
    console.log('Archiving ad:', adId)
    const ad = ads.value.find(a => a.id === adId)
    if (ad) {
      ad.status = 'archived'
    }
  }
}

const previousPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

const nextPage = () => {
  if (currentPage.value * pageSize.value < totalAds.value) {
    currentPage.value++
  }
}

onMounted(() => {
  loadAds()
})
</script>

<style scoped>
.ads-library-container {
  padding: 20px;
}
</style>


