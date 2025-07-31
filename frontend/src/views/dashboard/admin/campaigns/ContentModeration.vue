<template>
  <div class="content-moderation-container">
    <div class="page-header">
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Content Moderation</h1>
          <p class="text-gray-600 mt-2">Review and moderate campaign content for compliance</p>
        </div>
        <div class="flex space-x-3">
          <button
            @click="bulkApprove"
            :disabled="selectedItems.length === 0"
            class="px-4 py-2 text-white bg-green-600 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Bulk Approve ({{ selectedItems.length }})
          </button>
          <button
            @click="bulkReject"
            :disabled="selectedItems.length === 0"
            class="px-4 py-2 text-white bg-red-600 rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Bulk Reject ({{ selectedItems.length }})
          </button>
        </div>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center">
          <div class="p-2 bg-yellow-100 rounded-lg">
            <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Pending Review</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.pending }}</p>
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
            <p class="text-sm font-medium text-gray-600">Approved Today</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.approvedToday }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center">
          <div class="p-2 bg-red-100 rounded-lg">
            <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Rejected Today</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.rejectedToday }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center">
          <div class="p-2 bg-blue-100 rounded-lg">
            <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Approval Rate</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.approvalRate }}%</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-lg shadow-sm border p-4 mt-6">
      <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Search</label>
          <input
            v-model="filters.search"
            type="text"
            placeholder="Search content..."
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Status</label>
          <select
            v-model="filters.status"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending Review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="flagged">Flagged</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Content Type</label>
          <select
            v-model="filters.contentType"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Types</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
            <option value="text">Text Ads</option>
            <option value="carousel">Carousel</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Priority</label>
          <select
            v-model="filters.priority"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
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

    <!-- Content Items -->
    <div class="mt-6">
      <div class="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-200 flex items-center">
          <input
            type="checkbox"
            :checked="allSelected"
            @change="toggleSelectAll"
            class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <span class="ml-3 text-sm font-medium text-gray-700">Select All</span>
        </div>
        <div class="divide-y divide-gray-200">
          <div
            v-for="item in filteredContent"
            :key="item.id"
            class="p-6 hover:bg-gray-50"
          >
            <div class="flex items-start space-x-4">
              <input
                type="checkbox"
                :value="item.id"
                v-model="selectedItems"
                class="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              
              <!-- Content Preview -->
              <div class="flex-shrink-0">
                <div v-if="item.contentType === 'image'" class="w-24 h-24 bg-gray-200 rounded-lg overflow-hidden">
                  <img :src="item.previewUrl" :alt="item.title" class="w-full h-full object-cover" />
                </div>
                <div v-else-if="item.contentType === 'video'" class="w-24 h-24 bg-gray-200 rounded-lg flex items-center justify-center">
                  <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h1m4 0h1m6-10V7a3 3 0 11-6 0V4a3 3 0 016 0v3zM9 21v-4a2 2 0 012-2h2a2 2 0 012 2v4" />
                  </svg>
                </div>
                <div v-else class="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center">
                  <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              </div>

              <!-- Content Details -->
              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between">
                  <div>
                    <h4 class="text-lg font-medium text-gray-900">{{ item.title }}</h4>
                    <p class="text-sm text-gray-600">{{ item.campaignName }} • {{ item.agencyName }}</p>
                  </div>
                  <div class="flex items-center space-x-2">
                    <span
                      :class="getPriorityClass(item.priority)"
                      class="inline-flex px-2 py-1 text-xs font-semibold rounded-full"
                    >
                      {{ item.priority }} priority
                    </span>
                    <span
                      :class="getStatusClass(item.status)"
                      class="inline-flex px-2 py-1 text-xs font-semibold rounded-full"
                    >
                      {{ item.status }}
                    </span>
                  </div>
                </div>
                
                <div class="mt-2">
                  <p class="text-sm text-gray-700">{{ item.description }}</p>
                  <div class="mt-2 flex items-center text-xs text-gray-500">
                    <span>{{ item.contentType.toUpperCase() }}</span>
                    <span class="mx-2">•</span>
                    <span>Submitted {{ formatDate(item.submittedAt) }}</span>
                    <span class="mx-2">•</span>
                    <span>Platform: {{ item.platform }}</span>
                  </div>
                </div>

                <!-- Compliance Issues -->
                <div v-if="item.complianceIssues.length > 0" class="mt-3">
                  <p class="text-sm font-medium text-red-600 mb-1">Compliance Issues:</p>
                  <div class="flex flex-wrap gap-1">
                    <span
                      v-for="issue in item.complianceIssues"
                      :key="issue"
                      class="inline-flex px-2 py-1 text-xs bg-red-100 text-red-800 rounded"
                    >
                      {{ issue }}
                    </span>
                  </div>
                </div>

                <!-- Action Buttons -->
                <div class="mt-4 flex space-x-3">
                  <button
                    @click="viewDetails(item.id)"
                    class="text-blue-600 hover:text-blue-900 text-sm font-medium"
                  >
                    View Details
                  </button>
                  <button
                    v-if="item.status === 'pending'"
                    @click="approveContent(item.id)"
                    class="text-green-600 hover:text-green-900 text-sm font-medium"
                  >
                    Approve
                  </button>
                  <button
                    v-if="item.status === 'pending'"
                    @click="rejectContent(item.id)"
                    class="text-red-600 hover:text-red-900 text-sm font-medium"
                  >
                    Reject
                  </button>
                  <button
                    v-if="item.status === 'pending'"
                    @click="flagContent(item.id)"
                    class="text-yellow-600 hover:text-yellow-900 text-sm font-medium"
                  >
                    Flag for Review
                  </button>
                  <button
                    @click="addComment(item.id)"
                    class="text-gray-600 hover:text-gray-900 text-sm font-medium"
                  >
                    Add Comment
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div class="flex justify-between items-center mt-6">
      <div class="text-sm text-gray-700">
        Showing {{ (currentPage - 1) * pageSize + 1 }} to {{ Math.min(currentPage * pageSize, totalItems) }} of {{ totalItems }} items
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
          :disabled="currentPage * pageSize >= totalItems"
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

interface ContentItem {
  id: string
  title: string
  description: string
  campaignName: string
  agencyName: string
  contentType: 'image' | 'video' | 'text' | 'carousel'
  platform: string
  status: 'pending' | 'approved' | 'rejected' | 'flagged'
  priority: 'high' | 'medium' | 'low'
  previewUrl: string
  submittedAt: string
  complianceIssues: string[]
}

const router = useRouter()
const contentItems = ref<ContentItem[]>([])
const selectedItems = ref<string[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const totalItems = ref(0)

const filters = reactive({
  search: '',
  status: '',
  contentType: '',
  priority: ''
})

const stats = reactive({
  pending: 24,
  approvedToday: 18,
  rejectedToday: 3,
  approvalRate: 85
})

const allSelected = computed(() => {
  return filteredContent.value.length > 0 && selectedItems.value.length === filteredContent.value.length
})

const filteredContent = computed(() => {
  let filtered = contentItems.value
  
  if (filters.search) {
    filtered = filtered.filter(item => 
      item.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      item.campaignName.toLowerCase().includes(filters.search.toLowerCase()) ||
      item.agencyName.toLowerCase().includes(filters.search.toLowerCase())
    )
  }
  
  if (filters.status) {
    filtered = filtered.filter(item => item.status === filters.status)
  }
  
  if (filters.contentType) {
    filtered = filtered.filter(item => item.contentType === filters.contentType)
  }
  
  if (filters.priority) {
    filtered = filtered.filter(item => item.priority === filters.priority)
  }
  
  return filtered
})

const loadContent = async () => {
  // TODO: Implement API call to load content items
  contentItems.value = [
    {
      id: '1',
      title: 'Summer Sale Banner',
      description: 'Promotional banner for summer sale campaign featuring 50% off deals',
      campaignName: 'Summer Sale 2024',
      agencyName: 'Digital Marketing Pro',
      contentType: 'image',
      platform: 'Facebook',
      status: 'pending',
      priority: 'high',
      previewUrl: '/images/preview1.jpg',
      submittedAt: '2024-03-15T10:30:00Z',
      complianceIssues: ['Missing disclaimer text']
    },
    {
      id: '2',
      title: 'Product Demo Video',
      description: 'Video demonstration of new product features and benefits',
      campaignName: 'Product Launch',
      agencyName: 'Creative Solutions',
      contentType: 'video',
      platform: 'YouTube',
      status: 'pending',
      priority: 'medium',
      previewUrl: '/videos/preview2.mp4',
      submittedAt: '2024-03-15T09:15:00Z',
      complianceIssues: []
    },
    {
      id: '3',
      title: 'Brand Awareness Text Ad',
      description: 'Text-based advertisement focusing on brand recognition and values',
      campaignName: 'Brand Awareness Q2',
      agencyName: 'Growth Hackers',
      contentType: 'text',
      platform: 'Google Ads',
      status: 'approved',
      priority: 'low',
      previewUrl: '',
      submittedAt: '2024-03-14T16:45:00Z',
      complianceIssues: []
    }
  ]
  totalItems.value = contentItems.value.length
}

const getStatusClass = (status: string) => {
  const classes = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    flagged: 'bg-orange-100 text-orange-800'
  }
  return classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-800'
}

const getPriorityClass = (priority: string) => {
  const classes = {
    high: 'bg-red-100 text-red-800',
    medium: 'bg-yellow-100 text-yellow-800',
    low: 'bg-green-100 text-green-800'
  }
  return classes[priority as keyof typeof classes] || 'bg-gray-100 text-gray-800'
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString()
}

const toggleSelectAll = () => {
  if (allSelected.value) {
    selectedItems.value = []
  } else {
    selectedItems.value = filteredContent.value.map(item => item.id)
  }
}

const clearFilters = () => {
  filters.search = ''
  filters.status = ''
  filters.contentType = ''
  filters.priority = ''
}

const viewDetails = (itemId: string) => {
  router.push(`/admin/content-moderation/${itemId}`)
}

const approveContent = async (itemId: string) => {
  // TODO: Implement API call to approve content
  console.log('Approving content:', itemId)
  const item = contentItems.value.find(i => i.id === itemId)
  if (item) {
    item.status = 'approved'
  }
}

const rejectContent = async (itemId: string) => {
  if (confirm('Are you sure you want to reject this content?')) {
    // TODO: Implement API call to reject content
    console.log('Rejecting content:', itemId)
    const item = contentItems.value.find(i => i.id === itemId)
    if (item) {
      item.status = 'rejected'
    }
  }
}

const flagContent = async (itemId: string) => {
  // TODO: Implement API call to flag content
  console.log('Flagging content:', itemId)
  const item = contentItems.value.find(i => i.id === itemId)
  if (item) {
    item.status = 'flagged'
  }
}

const addComment = (itemId: string) => {
  // TODO: Implement comment functionality
  console.log('Adding comment to:', itemId)
}

const bulkApprove = async () => {
  if (confirm(`Are you sure you want to approve ${selectedItems.value.length} items?`)) {
    // TODO: Implement bulk approve API call
    console.log('Bulk approving:', selectedItems.value)
    selectedItems.value.forEach(itemId => {
      const item = contentItems.value.find(i => i.id === itemId)
      if (item && item.status === 'pending') {
        item.status = 'approved'
      }
    })
    selectedItems.value = []
  }
}

const bulkReject = async () => {
  if (confirm(`Are you sure you want to reject ${selectedItems.value.length} items?`)) {
    // TODO: Implement bulk reject API call
    console.log('Bulk rejecting:', selectedItems.value)
    selectedItems.value.forEach(itemId => {
      const item = contentItems.value.find(i => i.id === itemId)
      if (item && item.status === 'pending') {
        item.status = 'rejected'
      }
    })
    selectedItems.value = []
  }
}

const previousPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

const nextPage = () => {
  if (currentPage.value * pageSize.value < totalItems.value) {
    currentPage.value++
  }
}

onMounted(() => {
  loadContent()
})
</script>

<style scoped>
.content-moderation-container {
  padding: 20px;
}
</style>


