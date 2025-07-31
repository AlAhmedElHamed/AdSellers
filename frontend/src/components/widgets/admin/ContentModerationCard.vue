<template>
  <div class="content-moderation-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 rounded-lg bg-orange-500">
          <Icon name="shield" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">Content Moderation</h3>
          <p class="text-sm text-gray-500">Review and manage flagged content</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <button 
          @click="refreshData" 
          :disabled="isRefreshing"
          class="p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Icon 
            name="refresh" 
            class="w-4 h-4" 
            :class="{ 'animate-spin': isRefreshing }"
          />
        </button>
        <select 
          v-model="selectedFilter" 
          @change="applyFilter"
          class="text-xs border border-gray-300 rounded px-2 py-1"
        >
          <option value="all">All Content</option>
          <option value="pending">Pending Review</option>
          <option value="flagged">Flagged</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
    </div>

    <!-- Moderation Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="text-center p-4 bg-yellow-50 rounded-lg">
        <div class="text-2xl font-bold text-yellow-600">{{ moderationStats.pendingReview }}</div>
        <div class="text-xs text-yellow-600 font-medium">Pending Review</div>
      </div>
      <div class="text-center p-4 bg-red-50 rounded-lg">
        <div class="text-2xl font-bold text-red-600">{{ moderationStats.flaggedContent }}</div>
        <div class="text-xs text-red-600 font-medium">Flagged</div>
      </div>
      <div class="text-center p-4 bg-green-50 rounded-lg">
        <div class="text-2xl font-bold text-green-600">{{ moderationStats.approvedToday }}</div>
        <div class="text-xs text-green-600 font-medium">Approved Today</div>
      </div>
      <div class="text-center p-4 bg-gray-50 rounded-lg">
        <div class="text-2xl font-bold text-gray-600">{{ moderationStats.rejectedToday }}</div>
        <div class="text-xs text-gray-600 font-medium">Rejected Today</div>
      </div>
    </div>

    <!-- Content Queue -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-3">
        <h4 class="text-sm font-medium text-gray-700">Content Review Queue</h4>
        <div class="flex items-center space-x-2">
          <span class="text-xs text-gray-500">{{ filteredContent.length }} items</span>
          <button class="text-xs text-blue-600 hover:text-blue-800 font-medium">
            Bulk Actions
          </button>
        </div>
      </div>
      
      <div class="space-y-3 max-h-96 overflow-y-auto">
        <div v-for="content in filteredContent" :key="content.id" 
             class="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
          <div class="flex items-start justify-between mb-3">
            <div class="flex items-start space-x-3">
              <div class="p-2 rounded-lg" :class="getContentTypeColor(content.type)">
                <Icon :name="getContentTypeIcon(content.type)" class="w-4 h-4" />
              </div>
              <div class="flex-1">
                <div class="flex items-center space-x-2 mb-1">
                  <h5 class="text-sm font-medium text-gray-900">{{ content.title }}</h5>
                  <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                        :class="getStatusColor(content.status)">
                    {{ content.status.toUpperCase() }}
                  </span>
                </div>
                <p class="text-sm text-gray-600 mb-2">{{ content.description }}</p>
                <div class="flex items-center space-x-4 text-xs text-gray-500">
                  <span>{{ content.author }}</span>
                  <span>{{ formatTime(content.createdAt) }}</span>
                  <span>{{ content.type.replace('-', ' ').toUpperCase() }}</span>
                </div>
              </div>
            </div>
            <div class="flex items-center space-x-2">
              <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                    :class="getPriorityColor(content.priority)">
                {{ content.priority.toUpperCase() }}
              </span>
            </div>
          </div>
          
          <!-- Content Preview -->
          <div v-if="content.preview" class="mb-3 p-3 bg-gray-50 rounded text-sm text-gray-700">
            {{ content.preview }}
          </div>
          
          <!-- Flagging Reasons -->
          <div v-if="content.flagReasons && content.flagReasons.length > 0" class="mb-3">
            <div class="text-xs text-gray-600 mb-1">Flagged for:</div>
            <div class="flex flex-wrap gap-1">
              <span v-for="reason in content.flagReasons" :key="reason"
                    class="inline-flex items-center px-2 py-0.5 rounded text-xs bg-red-100 text-red-800">
                {{ reason }}
              </span>
            </div>
          </div>
          
          <!-- Action Buttons -->
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-2">
              <button 
                @click="approveContent(content.id)"
                class="px-3 py-1 text-xs bg-green-100 text-green-800 rounded hover:bg-green-200 transition-colors"
              >
                Approve
              </button>
              <button 
                @click="rejectContent(content.id)"
                class="px-3 py-1 text-xs bg-red-100 text-red-800 rounded hover:bg-red-200 transition-colors"
              >
                Reject
              </button>
              <button 
                @click="requestChanges(content.id)"
                class="px-3 py-1 text-xs bg-yellow-100 text-yellow-800 rounded hover:bg-yellow-200 transition-colors"
              >
                Request Changes
              </button>
            </div>
            <button 
              @click="viewDetails(content.id)"
              class="text-xs text-blue-600 hover:text-blue-800 font-medium"
            >
              View Details
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="pt-4 border-t border-gray-200">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <button class="text-sm text-blue-600 hover:text-blue-800 font-medium">
            Auto-Approve Low Risk
          </button>
          <button class="text-sm text-orange-600 hover:text-orange-800 font-medium">
            Bulk Review
          </button>
        </div>
        <div class="text-xs text-gray-500">
          Last updated: {{ formatTime(lastUpdated) }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Icon from '@/components/ui/Icon.vue'

interface ContentItem {
  id: string
  title: string
  description: string
  type: 'ad-creative' | 'campaign-copy' | 'user-content' | 'comment'
  status: 'pending' | 'flagged' | 'approved' | 'rejected'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  author: string
  createdAt: string
  preview?: string
  flagReasons?: string[]
}

interface ModerationStats {
  pendingReview: number
  flaggedContent: number
  approvedToday: number
  rejectedToday: number
}

// Props
interface Props {
  refreshInterval?: number
}

const props = withDefaults(defineProps<Props>(), {
  refreshInterval: 60000 // 1 minute
})

// Reactive data
const isRefreshing = ref(false)
const selectedFilter = ref('all')
const lastUpdated = ref(new Date().toISOString())

const moderationStats = ref<ModerationStats>({
  pendingReview: 23,
  flaggedContent: 7,
  approvedToday: 45,
  rejectedToday: 12
})

const contentItems = ref<ContentItem[]>([
  {
    id: '1',
    title: 'Facebook Ad Creative - Summer Sale',
    description: 'Promotional ad creative for summer sale campaign',
    type: 'ad-creative',
    status: 'pending',
    priority: 'medium',
    author: 'john.doe@agency.com',
    createdAt: '2024-01-15T10:30:00Z',
    preview: 'Get ready for summer with our amazing deals! Up to 50% off on all items...'
  },
  {
    id: '2',
    title: 'Campaign Copy - Weight Loss Product',
    description: 'Marketing copy for weight loss supplement campaign',
    type: 'campaign-copy',
    status: 'flagged',
    priority: 'high',
    author: 'jane.smith@company.com',
    createdAt: '2024-01-15T09:45:00Z',
    preview: 'Lose 20 pounds in 2 weeks with our revolutionary supplement...',
    flagReasons: ['Unrealistic Claims', 'Health Misinformation']
  },
  {
    id: '3',
    title: 'User Generated Content',
    description: 'Customer testimonial video',
    type: 'user-content',
    status: 'pending',
    priority: 'low',
    author: 'customer@email.com',
    createdAt: '2024-01-15T08:20:00Z'
  },
  {
    id: '4',
    title: 'Campaign Comment Response',
    description: 'Response to customer inquiry',
    type: 'comment',
    status: 'approved',
    priority: 'low',
    author: 'support@company.com',
    createdAt: '2024-01-15T07:15:00Z'
  }
])

// Computed properties
const filteredContent = computed(() => {
  if (selectedFilter.value === 'all') {
    return contentItems.value
  }
  return contentItems.value.filter(item => item.status === selectedFilter.value)
})

// Methods
const refreshData = async () => {
  isRefreshing.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    lastUpdated.value = new Date().toISOString()
  } catch (error) {
    console.error('Failed to refresh moderation data:', error)
  } finally {
    isRefreshing.value = false
  }
}

const applyFilter = () => {
  // Filter is applied via computed property
}

const approveContent = (contentId: string) => {
  const content = contentItems.value.find(item => item.id === contentId)
  if (content) {
    content.status = 'approved'
    moderationStats.value.approvedToday++
    if (content.status === 'pending') {
      moderationStats.value.pendingReview--
    } else if (content.status === 'flagged') {
      moderationStats.value.flaggedContent--
    }
  }
}

const rejectContent = (contentId: string) => {
  const content = contentItems.value.find(item => item.id === contentId)
  if (content) {
    content.status = 'rejected'
    moderationStats.value.rejectedToday++
    if (content.status === 'pending') {
      moderationStats.value.pendingReview--
    } else if (content.status === 'flagged') {
      moderationStats.value.flaggedContent--
    }
  }
}

const requestChanges = (contentId: string) => {
  // Implementation for requesting changes
  console.log('Requesting changes for content:', contentId)
}

const viewDetails = (contentId: string) => {
  // Implementation for viewing detailed content
  console.log('Viewing details for content:', contentId)
}

const getContentTypeIcon = (type: string): string => {
  const icons = {
    'ad-creative': 'image',
    'campaign-copy': 'file-text',
    'user-content': 'user',
    'comment': 'message-circle'
  }
  return icons[type as keyof typeof icons] || 'file'
}

const getContentTypeColor = (type: string): string => {
  const colors = {
    'ad-creative': 'bg-blue-100 text-blue-600',
    'campaign-copy': 'bg-green-100 text-green-600',
    'user-content': 'bg-purple-100 text-purple-600',
    'comment': 'bg-yellow-100 text-yellow-600'
  }
  return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-600'
}

const getStatusColor = (status: string): string => {
  const colors = {
    'pending': 'bg-yellow-100 text-yellow-800',
    'flagged': 'bg-red-100 text-red-800',
    'approved': 'bg-green-100 text-green-800',
    'rejected': 'bg-gray-100 text-gray-800'
  }
  return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'
}

const getPriorityColor = (priority: string): string => {
  const colors = {
    'low': 'bg-gray-100 text-gray-800',
    'medium': 'bg-blue-100 text-blue-800',
    'high': 'bg-orange-100 text-orange-800',
    'urgent': 'bg-red-100 text-red-800'
  }
  return colors[priority as keyof typeof colors] || 'bg-gray-100 text-gray-800'
}

const formatTime = (timestamp: string): string => {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (days > 0) return `${days}d ago`
  if (hours > 0) return `${hours}h ago`
  if (minutes > 0) return `${minutes}m ago`
  return 'Just now'
}

// Lifecycle
let refreshInterval: NodeJS.Timeout | null = null

onMounted(() => {
  refreshData()
  
  if (props.refreshInterval > 0) {
    refreshInterval = setInterval(refreshData, props.refreshInterval)
  }
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})
</script>

<style scoped>
.content-moderation-card {
  min-height: 600px;
}

.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>


