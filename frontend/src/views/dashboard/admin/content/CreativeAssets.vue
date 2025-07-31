<template>
  <div class="creative-assets-container">
    <div class="page-header">
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Creative Assets</h1>
          <p class="text-gray-600 mt-2">Manage and organize creative assets for campaigns</p>
        </div>
        <div class="flex space-x-3">
          <button
            @click="uploadAsset"
            class="px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
          >
            Upload Asset
          </button>
          <button
            @click="createFolder"
            class="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
          >
            Create Folder
          </button>
        </div>
      </div>
    </div>

    <!-- Storage Stats -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center">
          <div class="p-2 bg-blue-100 rounded-lg">
            <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Total Assets</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.totalAssets }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center">
          <div class="p-2 bg-green-100 rounded-lg">
            <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Images</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.images }}</p>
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
            <p class="text-sm font-medium text-gray-600">Videos</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.videos }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center">
          <div class="p-2 bg-yellow-100 rounded-lg">
            <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Storage Used</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.storageUsed }}GB</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters and Search -->
    <div class="bg-white rounded-lg shadow-sm border p-4 mt-6">
      <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Search</label>
          <input
            v-model="filters.search"
            type="text"
            placeholder="Search assets..."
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
            <option value="image">Images</option>
            <option value="video">Videos</option>
            <option value="audio">Audio</option>
            <option value="document">Documents</option>
            <option value="font">Fonts</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Category</label>
          <select
            v-model="filters.category"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Categories</option>
            <option value="logos">Logos</option>
            <option value="banners">Banners</option>
            <option value="backgrounds">Backgrounds</option>
            <option value="icons">Icons</option>
            <option value="templates">Templates</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Size</label>
          <select
            v-model="filters.size"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Sizes</option>
            <option value="small">Small (< 1MB)</option>
            <option value="medium">Medium (1-10MB)</option>
            <option value="large">Large (> 10MB)</option>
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

    <!-- Breadcrumb Navigation -->
    <div class="flex items-center space-x-2 mt-6 text-sm text-gray-600">
      <button
        @click="navigateToFolder('')"
        class="hover:text-blue-600"
      >
        Root
      </button>
      <span v-for="(folder, index) in breadcrumbs" :key="index" class="flex items-center space-x-2">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
        <button
          @click="navigateToFolder(folder.path)"
          class="hover:text-blue-600"
        >
          {{ folder.name }}
        </button>
      </span>
    </div>

    <!-- View Toggle -->
    <div class="flex justify-between items-center mt-4">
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
          {{ filteredAssets.length }} items
        </div>
        <select
          v-model="sortBy"
          @change="sortAssets"
          class="px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="name">Sort by Name</option>
          <option value="date">Sort by Date</option>
          <option value="size">Sort by Size</option>
          <option value="type">Sort by Type</option>
        </select>
      </div>
    </div>

    <!-- Grid View -->
    <div v-if="viewMode === 'grid'" class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4 mt-6">
      <!-- Folders -->
      <div
        v-for="folder in currentFolders"
        :key="folder.id"
        @click="navigateToFolder(folder.path)"
        class="bg-white rounded-lg shadow-sm border p-4 hover:shadow-md transition-shadow cursor-pointer"
      >
        <div class="flex flex-col items-center">
          <svg class="w-12 h-12 text-blue-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
          <span class="text-sm font-medium text-gray-900 text-center truncate w-full">{{ folder.name }}</span>
          <span class="text-xs text-gray-500">{{ folder.itemCount }} items</span>
        </div>
      </div>

      <!-- Assets -->
      <div
        v-for="asset in filteredAssets"
        :key="asset.id"
        @click="selectAsset(asset)"
        :class="[
          'bg-white rounded-lg shadow-sm border p-2 hover:shadow-md transition-shadow cursor-pointer',
          selectedAssets.includes(asset.id) ? 'ring-2 ring-blue-500' : ''
        ]"
      >
        <div class="aspect-w-1 aspect-h-1 mb-2">
          <img
            v-if="asset.type === 'image'"
            :src="asset.thumbnailUrl"
            :alt="asset.name"
            class="w-full h-24 object-cover rounded"
          />
          <div
            v-else-if="asset.type === 'video'"
            class="w-full h-24 bg-gray-800 rounded flex items-center justify-center"
          >
            <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h1m4 0h1m6-10V7a3 3 0 11-6 0V4a3 3 0 016 0v3zM9 21v-4a2 2 0 012-2h2a2 2 0 012 2v4" />
            </svg>
          </div>
          <div
            v-else
            class="w-full h-24 bg-gray-100 rounded flex items-center justify-center"
          >
            <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
        </div>
        <div class="text-xs">
          <p class="font-medium text-gray-900 truncate">{{ asset.name }}</p>
          <p class="text-gray-500">{{ formatFileSize(asset.size) }}</p>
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
                <input
                  type="checkbox"
                  @change="toggleSelectAll"
                  class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Size
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Modified
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <!-- Folders -->
            <tr
              v-for="folder in currentFolders"
              :key="folder.id"
              @click="navigateToFolder(folder.path)"
              class="hover:bg-gray-50 cursor-pointer"
            >
              <td class="px-6 py-4 whitespace-nowrap">
                <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                </svg>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">{{ folder.name }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                Folder
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ folder.itemCount }} items
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ formatDate(folder.modifiedAt) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button
                  @click.stop="renameFolder(folder.id)"
                  class="text-blue-600 hover:text-blue-900 mr-3"
                >
                  Rename
                </button>
                <button
                  @click.stop="deleteFolder(folder.id)"
                  class="text-red-600 hover:text-red-900"
                >
                  Delete
                </button>
              </td>
            </tr>

            <!-- Assets -->
            <tr
              v-for="asset in filteredAssets"
              :key="asset.id"
              class="hover:bg-gray-50"
            >
              <td class="px-6 py-4 whitespace-nowrap">
                <input
                  type="checkbox"
                  :value="asset.id"
                  v-model="selectedAssets"
                  class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="flex-shrink-0 h-10 w-10">
                    <img
                      v-if="asset.type === 'image'"
                      :src="asset.thumbnailUrl"
                      :alt="asset.name"
                      class="h-10 w-10 rounded object-cover"
                    />
                    <div
                      v-else
                      class="h-10 w-10 bg-gray-200 rounded flex items-center justify-center"
                    >
                      <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                  </div>
                  <div class="ml-4">
                    <div class="text-sm font-medium text-gray-900">{{ asset.name }}</div>
                    <div class="text-sm text-gray-500">{{ asset.category }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                {{ asset.type }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ formatFileSize(asset.size) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ formatDate(asset.modifiedAt) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex space-x-2">
                  <button
                    @click="previewAsset(asset.id)"
                    class="text-blue-600 hover:text-blue-900"
                  >
                    Preview
                  </button>
                  <button
                    @click="downloadAsset(asset.id)"
                    class="text-green-600 hover:text-green-900"
                  >
                    Download
                  </button>
                  <button
                    @click="deleteAsset(asset.id)"
                    class="text-red-600 hover:text-red-900"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Bulk Actions -->
    <div v-if="selectedAssets.length > 0" class="fixed bottom-6 left-1/2 transform -translate-x-1/2">
      <div class="bg-white rounded-lg shadow-lg border p-4 flex items-center space-x-4">
        <span class="text-sm text-gray-600">{{ selectedAssets.length }} selected</span>
        <button
          @click="bulkDownload"
          class="px-3 py-2 text-sm text-blue-600 hover:text-blue-900"
        >
          Download
        </button>
        <button
          @click="bulkMove"
          class="px-3 py-2 text-sm text-green-600 hover:text-green-900"
        >
          Move
        </button>
        <button
          @click="bulkDelete"
          class="px-3 py-2 text-sm text-red-600 hover:text-red-900"
        >
          Delete
        </button>
        <button
          @click="selectedAssets = []"
          class="px-3 py-2 text-sm text-gray-600 hover:text-gray-900"
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

interface Asset {
  id: string
  name: string
  type: 'image' | 'video' | 'audio' | 'document' | 'font'
  category: string
  size: number
  thumbnailUrl: string
  url: string
  modifiedAt: string
  folder: string
}

interface Folder {
  id: string
  name: string
  path: string
  itemCount: number
  modifiedAt: string
}

const router = useRouter()
const assets = ref<Asset[]>([])
const folders = ref<Folder[]>([])
const selectedAssets = ref<string[]>([])
const currentFolder = ref('')
const viewMode = ref<'grid' | 'list'>('grid')
const sortBy = ref('name')

const filters = reactive({
  search: '',
  type: '',
  category: '',
  size: ''
})

const stats = computed(() => {
  const totalAssets = assets.value.length
  const images = assets.value.filter(asset => asset.type === 'image').length
  const videos = assets.value.filter(asset => asset.type === 'video').length
  const storageUsed = assets.value.reduce((total, asset) => total + asset.size, 0) / (1024 * 1024 * 1024) // Convert to GB
  
  return {
    totalAssets,
    images,
    videos,
    storageUsed: storageUsed.toFixed(1)
  }
})

const currentFolders = computed(() => {
  return folders.value.filter(folder => {
    const folderParent = folder.path.substring(0, folder.path.lastIndexOf('/'))
    return folderParent === currentFolder.value
  })
})

const filteredAssets = computed(() => {
  let filtered = assets.value.filter(asset => asset.folder === currentFolder.value)
  
  if (filters.search) {
    filtered = filtered.filter(asset => 
      asset.name.toLowerCase().includes(filters.search.toLowerCase())
    )
  }
  
  if (filters.type) {
    filtered = filtered.filter(asset => asset.type === filters.type)
  }
  
  if (filters.category) {
    filtered = filtered.filter(asset => asset.category === filters.category)
  }
  
  if (filters.size) {
    filtered = filtered.filter(asset => {
      const sizeMB = asset.size / (1024 * 1024)
      switch (filters.size) {
        case 'small': return sizeMB < 1
        case 'medium': return sizeMB >= 1 && sizeMB <= 10
        case 'large': return sizeMB > 10
        default: return true
      }
    })
  }
  
  return filtered
})

const breadcrumbs = computed(() => {
  if (!currentFolder.value) return []
  
  const parts = currentFolder.value.split('/').filter(Boolean)
  return parts.map((part, index) => ({
    name: part,
    path: parts.slice(0, index + 1).join('/')
  }))
})

const loadAssets = async () => {
  // TODO: Implement API call to load assets
  assets.value = [
    {
      id: '1',
      name: 'summer-banner.jpg',
      type: 'image',
      category: 'banners',
      size: 2048576, // 2MB
      thumbnailUrl: '/images/summer-banner-thumb.jpg',
      url: '/images/summer-banner.jpg',
      modifiedAt: '2024-03-15T10:30:00Z',
      folder: ''
    },
    {
      id: '2',
      name: 'product-demo.mp4',
      type: 'video',
      category: 'demos',
      size: 15728640, // 15MB
      thumbnailUrl: '/images/product-demo-thumb.jpg',
      url: '/videos/product-demo.mp4',
      modifiedAt: '2024-03-14T16:45:00Z',
      folder: ''
    },
    {
      id: '3',
      name: 'logo-primary.svg',
      type: 'image',
      category: 'logos',
      size: 51200, // 50KB
      thumbnailUrl: '/images/logo-primary-thumb.jpg',
      url: '/images/logo-primary.svg',
      modifiedAt: '2024-03-13T09:15:00Z',
      folder: 'brand-assets'
    }
  ]
}

const loadFolders = async () => {
  // TODO: Implement API call to load folders
  folders.value = [
    {
      id: '1',
      name: 'Brand Assets',
      path: 'brand-assets',
      itemCount: 12,
      modifiedAt: '2024-03-15T10:30:00Z'
    },
    {
      id: '2',
      name: 'Campaign Materials',
      path: 'campaign-materials',
      itemCount: 8,
      modifiedAt: '2024-03-14T16:45:00Z'
    }
  ]
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString()
}

const clearFilters = () => {
  filters.search = ''
  filters.type = ''
  filters.category = ''
  filters.size = ''
}

const navigateToFolder = (folderPath: string) => {
  currentFolder.value = folderPath
}

const selectAsset = (asset: Asset) => {
  const index = selectedAssets.value.indexOf(asset.id)
  if (index > -1) {
    selectedAssets.value.splice(index, 1)
  } else {
    selectedAssets.value.push(asset.id)
  }
}

const toggleSelectAll = () => {
  if (selectedAssets.value.length === filteredAssets.value.length) {
    selectedAssets.value = []
  } else {
    selectedAssets.value = filteredAssets.value.map(asset => asset.id)
  }
}

const sortAssets = () => {
  // TODO: Implement sorting logic
  console.log('Sorting by:', sortBy.value)
}

const uploadAsset = () => {
  // TODO: Implement upload functionality
  console.log('Opening upload dialog')
}

const createFolder = () => {
  const folderName = prompt('Enter folder name:')
  if (folderName) {
    // TODO: Implement create folder API call
    console.log('Creating folder:', folderName)
  }
}

const previewAsset = (assetId: string) => {
  // TODO: Implement preview functionality
  console.log('Previewing asset:', assetId)
}

const downloadAsset = (assetId: string) => {
  // TODO: Implement download functionality
  console.log('Downloading asset:', assetId)
}

const deleteAsset = async (assetId: string) => {
  if (confirm('Are you sure you want to delete this asset?')) {
    // TODO: Implement delete API call
    console.log('Deleting asset:', assetId)
    assets.value = assets.value.filter(asset => asset.id !== assetId)
  }
}

const renameFolder = (folderId: string) => {
  const folder = folders.value.find(f => f.id === folderId)
  if (folder) {
    const newName = prompt('Enter new folder name:', folder.name)
    if (newName && newName !== folder.name) {
      // TODO: Implement rename folder API call
      console.log('Renaming folder:', folderId, 'to:', newName)
      folder.name = newName
    }
  }
}

const deleteFolder = async (folderId: string) => {
  if (confirm('Are you sure you want to delete this folder and all its contents?')) {
    // TODO: Implement delete folder API call
    console.log('Deleting folder:', folderId)
    folders.value = folders.value.filter(folder => folder.id !== folderId)
  }
}

const bulkDownload = () => {
  // TODO: Implement bulk download
  console.log('Bulk downloading:', selectedAssets.value)
}

const bulkMove = () => {
  // TODO: Implement bulk move
  console.log('Bulk moving:', selectedAssets.value)
}

const bulkDelete = async () => {
  if (confirm(`Are you sure you want to delete ${selectedAssets.value.length} assets?`)) {
    // TODO: Implement bulk delete API call
    console.log('Bulk deleting:', selectedAssets.value)
    assets.value = assets.value.filter(asset => !selectedAssets.value.includes(asset.id))
    selectedAssets.value = []
  }
}

onMounted(() => {
  loadAssets()
  loadFolders()
})
</script>

<style scoped>
.creative-assets-container {
  padding: 20px;
}
</style>


