<template>
  <div class="configuration-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 rounded-lg bg-purple-500">
          <Icon name="settings" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">System Configuration</h3>
          <p class="text-sm text-gray-500">Manage application settings and configurations</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <button 
          @click="refreshConfigs" 
          :disabled="isRefreshing"
          class="p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Icon 
            name="refresh" 
            class="w-4 h-4" 
            :class="{ 'animate-spin': isRefreshing }"
          />
        </button>
        <button 
          @click="showAddConfig = true"
          class="px-3 py-1 bg-purple-600 text-white text-xs rounded-md hover:bg-purple-700 transition-colors"
        >
          Add Config
        </button>
      </div>
    </div>

    <!-- Configuration Categories -->
    <div class="mb-6">
      <div class="flex items-center space-x-1 border-b border-gray-200">
        <button 
          v-for="category in configCategories" 
          :key="category.id"
          @click="selectedCategory = category.id"
          class="px-4 py-2 text-sm font-medium transition-colors"
          :class="selectedCategory === category.id 
            ? 'text-purple-600 border-b-2 border-purple-600' 
            : 'text-gray-500 hover:text-gray-700'"
        >
          {{ category.name }}
          <span class="ml-2 px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
            {{ category.count }}
          </span>
        </button>
      </div>
    </div>

    <!-- Configuration List -->
    <div class="space-y-4 mb-6">
      <div v-for="config in filteredConfigs" :key="config.id" 
           class="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center space-x-3">
            <div class="w-2 h-2 rounded-full" :class="getConfigStatusColor(config.status)"></div>
            <div>
              <h4 class="text-sm font-medium text-gray-900">{{ config.name }}</h4>
              <p class="text-xs text-gray-500">{{ config.description }}</p>
            </div>
          </div>
          <div class="flex items-center space-x-2">
            <span class="text-xs px-2 py-1 rounded-full" :class="getCategoryColor(config.category)">
              {{ config.category }}
            </span>
            <button 
              @click="editConfig(config)"
              class="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Icon name="edit" class="w-4 h-4" />
            </button>
          </div>
        </div>
        
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <div class="text-xs text-gray-600 mb-1">Current Value:</div>
            <div class="text-sm font-mono bg-gray-50 p-2 rounded border">
              {{ formatConfigValue(config.value, config.type) }}
            </div>
          </div>
          <div>
            <div class="text-xs text-gray-600 mb-1">Details:</div>
            <div class="text-xs space-y-1">
              <div><span class="text-gray-500">Type:</span> <span class="font-medium">{{ config.type }}</span></div>
              <div><span class="text-gray-500">Last Modified:</span> <span class="font-medium">{{ formatTime(config.lastModified) }}</span></div>
              <div><span class="text-gray-500">Modified By:</span> <span class="font-medium">{{ config.modifiedBy }}</span></div>
            </div>
          </div>
        </div>
        
        <div v-if="config.requiresRestart" class="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800">
          <Icon name="alert-triangle" class="w-4 h-4 inline mr-1" />
          This configuration requires application restart to take effect
        </div>
      </div>
    </div>

    <!-- Configuration Statistics -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="text-center p-4 bg-blue-50 rounded-lg">
        <div class="text-2xl font-bold text-blue-600">{{ configStats.total }}</div>
        <div class="text-xs text-blue-600 font-medium">Total Configs</div>
      </div>
      <div class="text-center p-4 bg-green-50 rounded-lg">
        <div class="text-2xl font-bold text-green-600">{{ configStats.active }}</div>
        <div class="text-xs text-green-600 font-medium">Active</div>
      </div>
      <div class="text-center p-4 bg-yellow-50 rounded-lg">
        <div class="text-2xl font-bold text-yellow-600">{{ configStats.pending }}</div>
        <div class="text-xs text-yellow-600 font-medium">Pending Restart</div>
      </div>
      <div class="text-center p-4 bg-red-50 rounded-lg">
        <div class="text-2xl font-bold text-red-600">{{ configStats.deprecated }}</div>
        <div class="text-xs text-red-600 font-medium">Deprecated</div>
      </div>
    </div>

    <!-- Recent Configuration Changes -->
    <div class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">Recent Changes</h4>
      <div class="space-y-2">
        <div v-for="change in recentChanges" :key="change.id" 
             class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div class="flex items-center space-x-3">
            <div class="w-2 h-2 rounded-full" :class="getChangeTypeColor(change.type)"></div>
            <div>
              <div class="text-sm font-medium text-gray-900">{{ change.configName }}</div>
              <div class="text-xs text-gray-500">{{ change.description }}</div>
            </div>
          </div>
          <div class="text-right">
            <div class="text-xs text-gray-600">{{ change.user }}</div>
            <div class="text-xs text-gray-500">{{ formatTime(change.timestamp) }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="pt-4 border-t border-gray-200">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <button class="text-sm text-purple-600 hover:text-purple-800 font-medium">
            Export Configuration
          </button>
          <button class="text-sm text-blue-600 hover:text-blue-800 font-medium">
            Import Configuration
          </button>
          <button 
            v-if="configStats.pending > 0"
            class="text-sm text-orange-600 hover:text-orange-800 font-medium"
          >
            Restart Application
          </button>
        </div>
        <div class="text-xs text-gray-500">
          Last updated: {{ formatTime(lastUpdated) }}
        </div>
      </div>
    </div>

    <!-- Add/Edit Configuration Modal -->
    <div v-if="showAddConfig || editingConfig" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-900">
            {{ editingConfig ? 'Edit Configuration' : 'Add Configuration' }}
          </h3>
          <button @click="closeConfigModal" class="text-gray-400 hover:text-gray-600">
            <Icon name="x" class="w-5 h-5" />
          </button>
        </div>
        
        <form @submit.prevent="saveConfig" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input 
              v-model="configForm.name" 
              type="text" 
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea 
              v-model="configForm.description" 
              rows="2"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            ></textarea>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select 
              v-model="configForm.category" 
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">Select category</option>
              <option v-for="category in configCategories" :key="category.id" :value="category.id">
                {{ category.name }}
              </option>
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select 
              v-model="configForm.type" 
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">Select type</option>
              <option value="string">String</option>
              <option value="number">Number</option>
              <option value="boolean">Boolean</option>
              <option value="json">JSON</option>
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Value</label>
            <input 
              v-model="configForm.value" 
              :type="configForm.type === 'number' ? 'number' : 'text'"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          
          <div class="flex items-center">
            <input 
              v-model="configForm.requiresRestart" 
              type="checkbox" 
              id="requiresRestart"
              class="mr-2"
            />
            <label for="requiresRestart" class="text-sm text-gray-700">
              Requires application restart
            </label>
          </div>
          
          <div class="flex items-center justify-end space-x-3 pt-4">
            <button 
              type="button" 
              @click="closeConfigModal"
              class="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              class="px-4 py-2 bg-purple-600 text-white text-sm rounded-md hover:bg-purple-700"
            >
              {{ editingConfig ? 'Update' : 'Create' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Icon from '@/components/ui/Icon.vue'

interface Configuration {
  id: string
  name: string
  description: string
  category: string
  type: 'string' | 'number' | 'boolean' | 'json'
  value: any
  status: 'active' | 'pending' | 'deprecated'
  requiresRestart: boolean
  lastModified: string
  modifiedBy: string
}

interface ConfigCategory {
  id: string
  name: string
  count: number
}

interface ConfigChange {
  id: string
  configName: string
  description: string
  type: 'created' | 'updated' | 'deleted'
  user: string
  timestamp: string
}

interface ConfigStats {
  total: number
  active: number
  pending: number
  deprecated: number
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
const selectedCategory = ref('all')
const showAddConfig = ref(false)
const editingConfig = ref<Configuration | null>(null)
const lastUpdated = ref(new Date().toISOString())

const configForm = ref({
  name: '',
  description: '',
  category: '',
  type: '',
  value: '',
  requiresRestart: false
})

const configCategories = ref<ConfigCategory[]>([
  { id: 'all', name: 'All', count: 24 },
  { id: 'database', name: 'Database', count: 8 },
  { id: 'api', name: 'API', count: 6 },
  { id: 'security', name: 'Security', count: 5 },
  { id: 'performance', name: 'Performance', count: 3 },
  { id: 'ui', name: 'UI/UX', count: 2 }
])

const configurations = ref<Configuration[]>([
  {
    id: '1',
    name: 'DATABASE_CONNECTION_POOL_SIZE',
    description: 'Maximum number of database connections in the pool',
    category: 'database',
    type: 'number',
    value: 20,
    status: 'active',
    requiresRestart: true,
    lastModified: '2024-01-15T09:30:00Z',
    modifiedBy: 'admin@example.com'
  },
  {
    id: '2',
    name: 'API_RATE_LIMIT_PER_MINUTE',
    description: 'Number of API requests allowed per minute per user',
    category: 'api',
    type: 'number',
    value: 1000,
    status: 'active',
    requiresRestart: false,
    lastModified: '2024-01-15T08:45:00Z',
    modifiedBy: 'admin@example.com'
  },
  {
    id: '3',
    name: 'ENABLE_TWO_FACTOR_AUTH',
    description: 'Enable two-factor authentication for all users',
    category: 'security',
    type: 'boolean',
    value: true,
    status: 'active',
    requiresRestart: false,
    lastModified: '2024-01-14T16:20:00Z',
    modifiedBy: 'security@example.com'
  },
  {
    id: '4',
    name: 'CACHE_TTL_SECONDS',
    description: 'Time to live for cached data in seconds',
    category: 'performance',
    type: 'number',
    value: 3600,
    status: 'pending',
    requiresRestart: true,
    lastModified: '2024-01-15T10:15:00Z',
    modifiedBy: 'admin@example.com'
  },
  {
    id: '5',
    name: 'JWT_SECRET_KEY',
    description: 'Secret key for JWT token signing',
    category: 'security',
    type: 'string',
    value: '***HIDDEN***',
    status: 'active',
    requiresRestart: true,
    lastModified: '2024-01-10T12:00:00Z',
    modifiedBy: 'security@example.com'
  },
  {
    id: '6',
    name: 'UI_THEME_CONFIG',
    description: 'Default UI theme configuration',
    category: 'ui',
    type: 'json',
    value: { primaryColor: '#6366f1', darkMode: false },
    status: 'active',
    requiresRestart: false,
    lastModified: '2024-01-12T14:30:00Z',
    modifiedBy: 'design@example.com'
  }
])

const recentChanges = ref<ConfigChange[]>([
  {
    id: '1',
    configName: 'CACHE_TTL_SECONDS',
    description: 'Updated cache TTL from 1800 to 3600 seconds',
    type: 'updated',
    user: 'admin@example.com',
    timestamp: '2024-01-15T10:15:00Z'
  },
  {
    id: '2',
    configName: 'DATABASE_CONNECTION_POOL_SIZE',
    description: 'Increased connection pool size from 15 to 20',
    type: 'updated',
    user: 'admin@example.com',
    timestamp: '2024-01-15T09:30:00Z'
  },
  {
    id: '3',
    configName: 'API_RATE_LIMIT_PER_MINUTE',
    description: 'Reduced rate limit from 1500 to 1000',
    type: 'updated',
    user: 'admin@example.com',
    timestamp: '2024-01-15T08:45:00Z'
  }
])

// Computed
const filteredConfigs = computed(() => {
  if (selectedCategory.value === 'all') {
    return configurations.value
  }
  return configurations.value.filter(config => config.category === selectedCategory.value)
})

const configStats = computed((): ConfigStats => {
  const total = configurations.value.length
  const active = configurations.value.filter(c => c.status === 'active').length
  const pending = configurations.value.filter(c => c.status === 'pending').length
  const deprecated = configurations.value.filter(c => c.status === 'deprecated').length
  
  return { total, active, pending, deprecated }
})

// Methods
const refreshConfigs = async () => {
  isRefreshing.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    lastUpdated.value = new Date().toISOString()
  } catch (error) {
    console.error('Failed to refresh configurations:', error)
  } finally {
    isRefreshing.value = false
  }
}

const getConfigStatusColor = (status: string): string => {
  const colors = {
    'active': 'bg-green-500',
    'pending': 'bg-yellow-500',
    'deprecated': 'bg-red-500'
  }
  return colors[status as keyof typeof colors] || 'bg-gray-500'
}

const getCategoryColor = (category: string): string => {
  const colors = {
    'database': 'bg-blue-100 text-blue-800',
    'api': 'bg-green-100 text-green-800',
    'security': 'bg-red-100 text-red-800',
    'performance': 'bg-yellow-100 text-yellow-800',
    'ui': 'bg-purple-100 text-purple-800'
  }
  return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800'
}

const getChangeTypeColor = (type: string): string => {
  const colors = {
    'created': 'bg-green-500',
    'updated': 'bg-blue-500',
    'deleted': 'bg-red-500'
  }
  return colors[type as keyof typeof colors] || 'bg-gray-500'
}

const formatConfigValue = (value: any, type: string): string => {
  if (type === 'json') {
    return JSON.stringify(value, null, 2)
  }
  if (type === 'boolean') {
    return value ? 'true' : 'false'
  }
  if (typeof value === 'string' && value.includes('***')) {
    return value
  }
  return String(value)
}

const editConfig = (config: Configuration) => {
  editingConfig.value = config
  configForm.value = {
    name: config.name,
    description: config.description,
    category: config.category,
    type: config.type,
    value: formatConfigValue(config.value, config.type),
    requiresRestart: config.requiresRestart
  }
}

const closeConfigModal = () => {
  showAddConfig.value = false
  editingConfig.value = null
  configForm.value = {
    name: '',
    description: '',
    category: '',
    type: '',
    value: '',
    requiresRestart: false
  }
}

const saveConfig = async () => {
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500))
    
    if (editingConfig.value) {
      // Update existing config
      const index = configurations.value.findIndex(c => c.id === editingConfig.value!.id)
      if (index !== -1) {
        configurations.value[index] = {
          ...configurations.value[index],
          ...configForm.value,
          lastModified: new Date().toISOString(),
          modifiedBy: 'current-user@example.com',
          status: configForm.value.requiresRestart ? 'pending' : 'active'
        }
      }
    } else {
      // Create new config
      const newConfig: Configuration = {
        id: Date.now().toString(),
        ...configForm.value,
        status: 'active',
        lastModified: new Date().toISOString(),
        modifiedBy: 'current-user@example.com'
      }
      configurations.value.push(newConfig)
    }
    
    closeConfigModal()
    refreshConfigs()
  } catch (error) {
    console.error('Failed to save configuration:', error)
  }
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
onMounted(() => {
  refreshConfigs()
})
</script>

<style scoped>
.configuration-card {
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


