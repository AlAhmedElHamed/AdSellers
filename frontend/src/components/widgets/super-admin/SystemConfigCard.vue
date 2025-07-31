<template>
  <div class="system-config-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 bg-purple-500 rounded-lg">
          <Icon name="settings" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">System Configuration</h3>
          <p class="text-sm text-gray-500">Manage system settings and configurations</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <div 
          class="flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium"
          :class="systemStatus.healthy ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
        >
          <div 
            class="w-2 h-2 rounded-full"
            :class="systemStatus.healthy ? 'bg-green-500' : 'bg-red-500'"
          ></div>
          {{ systemStatus.label }}
        </div>
        <button 
          @click="refreshSystemData" 
          :disabled="isRefreshing"
          class="p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Icon 
            name="refresh" 
            class="w-4 h-4" 
            :class="{ 'animate-spin': isRefreshing }"
          />
        </button>
      </div>
    </div>

    <!-- System Overview -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <div class="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white">
        <div class="flex items-center justify-between mb-2">
          <Icon name="server" class="w-5 h-5" />
          <span class="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">
            {{ systemMetrics.uptime }}%
          </span>
        </div>
        <div class="text-2xl font-bold mb-1">{{ systemMetrics.servers }}</div>
        <div class="text-sm opacity-90">Active Servers</div>
      </div>
      
      <div class="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white">
        <div class="flex items-center justify-between mb-2">
          <Icon name="database" class="w-5 h-5" />
          <span class="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">
            {{ systemMetrics.dbHealth }}%
          </span>
        </div>
        <div class="text-2xl font-bold mb-1">{{ formatSize(systemMetrics.storage) }}</div>
        <div class="text-sm opacity-90">Storage Used</div>
      </div>
      
      <div class="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
        <div class="flex items-center justify-between mb-2">
          <Icon name="activity" class="w-5 h-5" />
          <span class="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">
            Live
          </span>
        </div>
        <div class="text-2xl font-bold mb-1">{{ systemMetrics.apiCalls }}</div>
        <div class="text-sm opacity-90">API Calls/min</div>
      </div>
      
      <div class="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-lg p-4 text-white">
        <div class="flex items-center justify-between mb-2">
          <Icon name="zap" class="w-5 h-5" />
          <span class="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">
            {{ systemMetrics.performance }}ms
          </span>
        </div>
        <div class="text-2xl font-bold mb-1">{{ systemMetrics.responseTime }}</div>
        <div class="text-sm opacity-90">Avg Response</div>
      </div>
    </div>

    <!-- Configuration Categories -->
    <div class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">Configuration Categories</h4>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div 
          v-for="category in configCategories" 
          :key="category.name"
          class="p-4 border border-gray-200 rounded-lg hover:border-purple-300 transition-colors cursor-pointer"
          @click="selectCategory(category.name)"
        >
          <div class="flex items-center space-x-3 mb-3">
            <div 
              class="p-2 rounded-lg"
              :style="{ backgroundColor: category.color + '20', color: category.color }"
            >
              <Icon :name="category.icon" class="w-5 h-5" />
            </div>
            <div>
              <h5 class="text-sm font-medium text-gray-900">{{ category.name }}</h5>
              <p class="text-xs text-gray-500">{{ category.description }}</p>
            </div>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-xs text-gray-600">{{ category.settings }} settings</span>
            <span 
              class="text-xs px-2 py-1 rounded-full font-medium"
              :class="category.status === 'configured' ? 'bg-green-100 text-green-800' : 
                      category.status === 'partial' ? 'bg-yellow-100 text-yellow-800' : 
                      'bg-red-100 text-red-800'"
            >
              {{ category.status }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Current Configuration -->
    <div v-if="selectedCategory" class="mb-6">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-sm font-medium text-gray-700">{{ selectedCategory }} Settings</h4>
        <div class="flex space-x-2">
          <button 
            @click="resetCategorySettings"
            class="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Reset to Default
          </button>
          <button 
            @click="saveCategorySettings"
            class="px-3 py-1 text-xs bg-purple-500 text-white rounded hover:bg-purple-600 transition-colors"
          >
            Save Changes
          </button>
        </div>
      </div>
      
      <div class="space-y-4">
        <div 
          v-for="setting in currentCategorySettings" 
          :key="setting.key"
          class="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
        >
          <div class="flex-1">
            <div class="flex items-center space-x-2 mb-1">
              <label class="text-sm font-medium text-gray-900">{{ setting.name }}</label>
              <span 
                v-if="setting.required"
                class="text-xs text-red-500"
              >
                *
              </span>
            </div>
            <p class="text-xs text-gray-600 mb-2">{{ setting.description }}</p>
            
            <!-- Different input types based on setting type -->
            <div v-if="setting.type === 'boolean'" class="flex items-center space-x-2">
              <input 
                :id="setting.key"
                v-model="setting.value"
                type="checkbox"
                class="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
              />
              <label :for="setting.key" class="text-sm text-gray-700">
                {{ setting.value ? 'Enabled' : 'Disabled' }}
              </label>
            </div>
            
            <div v-else-if="setting.type === 'select'" class="w-full max-w-xs">
              <select 
                v-model="setting.value"
                class="w-full text-sm border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option 
                  v-for="option in setting.options" 
                  :key="option.value" 
                  :value="option.value"
                >
                  {{ option.label }}
                </option>
              </select>
            </div>
            
            <div v-else-if="setting.type === 'number'" class="w-full max-w-xs">
              <input 
                v-model.number="setting.value"
                type="number"
                :min="setting.min"
                :max="setting.max"
                class="w-full text-sm border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            
            <div v-else class="w-full max-w-xs">
              <input 
                v-model="setting.value"
                type="text"
                class="w-full text-sm border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>
          
          <div class="flex items-center space-x-2 ml-4">
            <button 
              v-if="setting.hasChanged"
              @click="revertSetting(setting.key)"
              class="p-1 text-gray-400 hover:text-yellow-600 transition-colors"
              title="Revert to original value"
            >
              <Icon name="rotate-ccw" class="w-4 h-4" />
            </button>
            <div 
              class="w-2 h-2 rounded-full"
              :class="setting.hasChanged ? 'bg-yellow-500' : 'bg-green-500'"
              :title="setting.hasChanged ? 'Modified' : 'Saved'"
            ></div>
          </div>
        </div>
      </div>
    </div>

    <!-- System Environment Variables -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-sm font-medium text-gray-700">Environment Variables</h4>
        <button 
          @click="showAddEnvModal = true"
          class="px-3 py-1 text-xs bg-purple-500 text-white rounded hover:bg-purple-600 transition-colors"
        >
          Add Variable
        </button>
      </div>
      
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left font-medium text-gray-700">Variable</th>
              <th class="px-4 py-3 text-left font-medium text-gray-700">Value</th>
              <th class="px-4 py-3 text-left font-medium text-gray-700">Environment</th>
              <th class="px-4 py-3 text-left font-medium text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr 
              v-for="envVar in environmentVariables.slice(0, 5)" 
              :key="envVar.key"
              class="hover:bg-gray-50 transition-colors"
            >
              <td class="px-4 py-3 font-mono text-gray-900">{{ envVar.key }}</td>
              <td class="px-4 py-3">
                <span 
                  v-if="envVar.sensitive"
                  class="text-gray-400 font-mono"
                >
                  ••••••••
                </span>
                <span v-else class="font-mono text-gray-900">{{ envVar.value }}</span>
              </td>
              <td class="px-4 py-3">
                <span 
                  class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                  :class="envVar.environment === 'production' ? 'bg-red-100 text-red-800' : 
                          envVar.environment === 'staging' ? 'bg-yellow-100 text-yellow-800' : 
                          'bg-blue-100 text-blue-800'"
                >
                  {{ envVar.environment }}
                </span>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center space-x-2">
                  <button 
                    @click="editEnvVar(envVar)"
                    class="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                  >
                    <Icon name="edit" class="w-4 h-4" />
                  </button>
                  <button 
                    @click="deleteEnvVar(envVar.key)"
                    class="p-1 text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Icon name="trash" class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- System Maintenance -->
    <div class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">System Maintenance</h4>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div 
          v-for="task in maintenanceTasks" 
          :key="task.name"
          class="p-4 border border-gray-200 rounded-lg"
        >
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center space-x-2">
              <Icon :name="task.icon" class="w-5 h-5 text-gray-600" />
              <h5 class="text-sm font-medium text-gray-900">{{ task.name }}</h5>
            </div>
            <span 
              class="text-xs px-2 py-1 rounded-full font-medium"
              :class="task.status === 'completed' ? 'bg-green-100 text-green-800' : 
                      task.status === 'running' ? 'bg-blue-100 text-blue-800' : 
                      task.status === 'scheduled' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'"
            >
              {{ task.status }}
            </span>
          </div>
          <p class="text-xs text-gray-600 mb-3">{{ task.description }}</p>
          <div class="flex items-center justify-between">
            <span class="text-xs text-gray-500">Last run: {{ task.lastRun }}</span>
            <button 
              @click="runMaintenanceTask(task.name)"
              :disabled="task.status === 'running'"
              class="px-3 py-1 text-xs bg-purple-100 text-purple-700 rounded hover:bg-purple-200 transition-colors disabled:opacity-50"
            >
              {{ task.status === 'running' ? 'Running...' : 'Run Now' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Configuration Backup -->
    <div class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">Configuration Backup</h4>
      <div class="bg-gray-50 rounded-lg p-4">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h5 class="text-sm font-medium text-gray-900">Automatic Backups</h5>
            <p class="text-xs text-gray-600">System configurations are backed up daily</p>
          </div>
          <div class="flex space-x-2">
            <button 
              @click="createBackup"
              class="px-3 py-1 text-xs bg-purple-500 text-white rounded hover:bg-purple-600 transition-colors"
            >
              Create Backup
            </button>
            <button 
              @click="viewBackups"
              class="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
            >
              View Backups
            </button>
          </div>
        </div>
        
        <div class="space-y-2">
          <div 
            v-for="backup in recentBackups" 
            :key="backup.id"
            class="flex items-center justify-between p-2 bg-white rounded border"
          >
            <div class="flex items-center space-x-3">
              <Icon name="archive" class="w-4 h-4 text-gray-600" />
              <div>
                <div class="text-sm font-medium text-gray-900">{{ backup.name }}</div>
                <div class="text-xs text-gray-500">{{ backup.size }} • {{ backup.date }}</div>
              </div>
            </div>
            <div class="flex space-x-2">
              <button 
                @click="downloadBackup(backup.id)"
                class="p-1 text-gray-400 hover:text-blue-600 transition-colors"
              >
                <Icon name="download" class="w-4 h-4" />
              </button>
              <button 
                @click="restoreBackup(backup.id)"
                class="p-1 text-gray-400 hover:text-green-600 transition-colors"
              >
                <Icon name="rotate-ccw" class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="pt-4 border-t border-gray-200">
      <div class="flex items-center justify-between">
        <div class="text-sm text-gray-600">
          <Icon name="clock" class="w-4 h-4 inline mr-1" />
          Last updated: {{ lastUpdated }}
        </div>
        <div class="flex space-x-2">
          <button 
            @click="exportConfiguration"
            class="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Export Config
          </button>
          <button 
            @click="importConfiguration"
            class="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
          >
            Import Config
          </button>
          <button 
            @click="restartSystem"
            class="px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
          >
            Restart System
          </button>
        </div>
      </div>
    </div>

    <!-- Add Environment Variable Modal -->
    <div 
      v-if="showAddEnvModal" 
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="showAddEnvModal = false"
    >
      <div 
        class="bg-white rounded-lg p-6 w-full max-w-md"
        @click.stop
      >
        <h3 class="text-lg font-semibold mb-4">Add Environment Variable</h3>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Variable Name</label>
            <input 
              v-model="newEnvVar.key"
              type="text" 
              class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="VARIABLE_NAME"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Value</label>
            <input 
              v-model="newEnvVar.value"
              type="text" 
              class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Variable value"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Environment</label>
            <select 
              v-model="newEnvVar.environment"
              class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="development">Development</option>
              <option value="staging">Staging</option>
              <option value="production">Production</option>
            </select>
          </div>
          <div class="flex items-center space-x-2">
            <input 
              v-model="newEnvVar.sensitive"
              type="checkbox"
              id="sensitive"
              class="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <label for="sensitive" class="text-sm text-gray-700">Sensitive (hide value)</label>
          </div>
        </div>
        <div class="flex justify-end space-x-2 mt-6">
          <button 
            @click="showAddEnvModal = false"
            class="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
          >
            Cancel
          </button>
          <button 
            @click="addEnvVar"
            class="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
          >
            Add Variable
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
import Icon from '@/components/ui/Icon.vue'

interface SystemStatus {
  healthy: boolean
  label: string
}

interface SystemMetrics {
  servers: number
  uptime: number
  storage: number
  dbHealth: number
  apiCalls: number
  responseTime: number
  performance: number
}

interface ConfigCategory {
  name: string
  description: string
  icon: string
  color: string
  settings: number
  status: 'configured' | 'partial' | 'not-configured'
}

interface ConfigSetting {
  key: string
  name: string
  description: string
  type: 'text' | 'number' | 'boolean' | 'select'
  value: any
  originalValue: any
  required: boolean
  options?: { label: string; value: any }[]
  min?: number
  max?: number
  hasChanged: boolean
}

interface EnvironmentVariable {
  key: string
  value: string
  environment: 'development' | 'staging' | 'production'
  sensitive: boolean
}

interface MaintenanceTask {
  name: string
  description: string
  icon: string
  status: 'pending' | 'running' | 'completed' | 'scheduled'
  lastRun: string
}

interface ConfigBackup {
  id: string
  name: string
  size: string
  date: string
}

// Reactive data
const isRefreshing = ref(false)
const lastUpdated = ref(new Date().toLocaleTimeString())
const selectedCategory = ref('')
const showAddEnvModal = ref(false)

const systemStatus = ref<SystemStatus>({
  healthy: true,
  label: 'System Healthy'
})

const systemMetrics = ref<SystemMetrics>({
  servers: 12,
  uptime: 99.9,
  storage: 2847650000, // bytes
  dbHealth: 98,
  apiCalls: 1247,
  responseTime: 145,
  performance: 145
})

const configCategories = ref<ConfigCategory[]>([
  {
    name: 'Database',
    description: 'Database connection and performance settings',
    icon: 'database',
    color: '#3B82F6',
    settings: 8,
    status: 'configured'
  },
  {
    name: 'Security',
    description: 'Authentication and security configurations',
    icon: 'shield',
    color: '#EF4444',
    settings: 12,
    status: 'partial'
  },
  {
    name: 'Email',
    description: 'SMTP and email notification settings',
    icon: 'mail',
    color: '#10B981',
    settings: 6,
    status: 'configured'
  },
  {
    name: 'API',
    description: 'API rate limiting and access controls',
    icon: 'globe',
    color: '#F59E0B',
    settings: 10,
    status: 'configured'
  },
  {
    name: 'Storage',
    description: 'File storage and CDN configurations',
    icon: 'hard-drive',
    color: '#8B5CF6',
    settings: 7,
    status: 'not-configured'
  },
  {
    name: 'Monitoring',
    description: 'Logging and monitoring configurations',
    icon: 'activity',
    color: '#06B6D4',
    settings: 9,
    status: 'partial'
  }
])

const currentCategorySettings = ref<ConfigSetting[]>([])

const environmentVariables = ref<EnvironmentVariable[]>([
  {
    key: 'DATABASE_URL',
    value: 'postgresql://user:pass@localhost:5432/adsellers',
    environment: 'production',
    sensitive: true
  },
  {
    key: 'API_BASE_URL',
    value: 'https://api.adsellers.com',
    environment: 'production',
    sensitive: false
  },
  {
    key: 'JWT_SECRET',
    value: 'super-secret-key-12345',
    environment: 'production',
    sensitive: true
  },
  {
    key: 'REDIS_URL',
    value: 'redis://localhost:6379',
    environment: 'production',
    sensitive: false
  },
  {
    key: 'SMTP_HOST',
    value: 'smtp.adsellers.com',
    environment: 'production',
    sensitive: false
  }
])

const maintenanceTasks = ref<MaintenanceTask[]>([
  {
    name: 'Database Cleanup',
    description: 'Remove old logs and optimize database',
    icon: 'database',
    status: 'completed',
    lastRun: '2 hours ago'
  },
  {
    name: 'Cache Clear',
    description: 'Clear application and Redis cache',
    icon: 'refresh',
    status: 'pending',
    lastRun: '1 day ago'
  },
  {
    name: 'Log Rotation',
    description: 'Archive and compress old log files',
    icon: 'file-text',
    status: 'scheduled',
    lastRun: '6 hours ago'
  },
  {
    name: 'Security Scan',
    description: 'Run automated security vulnerability scan',
    icon: 'shield',
    status: 'pending',
    lastRun: '3 days ago'
  }
])

const recentBackups = ref<ConfigBackup[]>([
  {
    id: '1',
    name: 'config-backup-2024-01-15.tar.gz',
    size: '2.4 MB',
    date: '2 hours ago'
  },
  {
    id: '2',
    name: 'config-backup-2024-01-14.tar.gz',
    size: '2.3 MB',
    date: '1 day ago'
  },
  {
    id: '3',
    name: 'config-backup-2024-01-13.tar.gz',
    size: '2.2 MB',
    date: '2 days ago'
  }
])

const newEnvVar = ref<EnvironmentVariable>({
  key: '',
  value: '',
  environment: 'development',
  sensitive: false
})

const notificationStore = useNotificationStore()

// Methods
const formatSize = (bytes: number): string => {
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  if (bytes === 0) return '0 B'
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
}

const selectCategory = (categoryName: string) => {
  selectedCategory.value = categoryName
  loadCategorySettings(categoryName)
}

const loadCategorySettings = (categoryName: string) => {
  // Mock settings for different categories
  const mockSettings: Record<string, ConfigSetting[]> = {
    'Database': [
      {
        key: 'db_host',
        name: 'Database Host',
        description: 'Database server hostname or IP address',
        type: 'text',
        value: 'localhost',
        originalValue: 'localhost',
        required: true,
        hasChanged: false
      },
      {
        key: 'db_port',
        name: 'Database Port',
        description: 'Database server port number',
        type: 'number',
        value: 5432,
        originalValue: 5432,
        required: true,
        min: 1,
        max: 65535,
        hasChanged: false
      },
      {
        key: 'db_ssl',
        name: 'SSL Connection',
        description: 'Use SSL for database connections',
        type: 'boolean',
        value: true,
        originalValue: true,
        required: false,
        hasChanged: false
      }
    ],
    'Security': [
      {
        key: 'session_timeout',
        name: 'Session Timeout',
        description: 'User session timeout in minutes',
        type: 'number',
        value: 30,
        originalValue: 30,
        required: true,
        min: 5,
        max: 480,
        hasChanged: false
      },
      {
        key: 'password_policy',
        name: 'Password Policy',
        description: 'Password complexity requirements',
        type: 'select',
        value: 'strong',
        originalValue: 'strong',
        required: true,
        options: [
          { label: 'Basic', value: 'basic' },
          { label: 'Medium', value: 'medium' },
          { label: 'Strong', value: 'strong' }
        ],
        hasChanged: false
      }
    ]
  }
  
  currentCategorySettings.value = mockSettings[categoryName] || []
}

const refreshSystemData = async () => {
  isRefreshing.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    lastUpdated.value = new Date().toLocaleTimeString()
    
    notificationStore.addNotification({
      type: 'success',
      title: 'System Data Refreshed',
      message: 'System configuration data has been updated'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Refresh Failed',
      message: 'Unable to refresh system data'
    })
  } finally {
    isRefreshing.value = false
  }
}

const saveCategorySettings = () => {
  console.log('Saving category settings for:', selectedCategory.value)
  
  // Mark all settings as saved
  currentCategorySettings.value.forEach(setting => {
    setting.originalValue = setting.value
    setting.hasChanged = false
  })
  
  notificationStore.addNotification({
    type: 'success',
    title: 'Settings Saved',
    message: `${selectedCategory.value} settings have been saved`
  })
}

const resetCategorySettings = () => {
  currentCategorySettings.value.forEach(setting => {
    setting.value = setting.originalValue
    setting.hasChanged = false
  })
  
  notificationStore.addNotification({
    type: 'info',
    title: 'Settings Reset',
    message: `${selectedCategory.value} settings have been reset to default values`
  })
}

const revertSetting = (settingKey: string) => {
  const setting = currentCategorySettings.value.find(s => s.key === settingKey)
  if (setting) {
    setting.value = setting.originalValue
    setting.hasChanged = false
  }
}

const addEnvVar = () => {
  if (newEnvVar.value.key && newEnvVar.value.value) {
    environmentVariables.value.push({ ...newEnvVar.value })
    
    // Reset form
    newEnvVar.value = {
      key: '',
      value: '',
      environment: 'development',
      sensitive: false
    }
    
    showAddEnvModal.value = false
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Environment Variable Added',
      message: 'New environment variable has been created'
    })
  }
}

const editEnvVar = (envVar: EnvironmentVariable) => {
  console.log('Editing environment variable:', envVar.key)
}

const deleteEnvVar = (key: string) => {
  const index = environmentVariables.value.findIndex(env => env.key === key)
  if (index > -1) {
    environmentVariables.value.splice(index, 1)
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Environment Variable Deleted',
      message: `Variable ${key} has been removed`
    })
  }
}

const runMaintenanceTask = async (taskName: string) => {
  const task = maintenanceTasks.value.find(t => t.name === taskName)
  if (task) {
    task.status = 'running'
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      task.status = 'completed'
      task.lastRun = 'Just now'
      
      notificationStore.addNotification({
        type: 'success',
        title: 'Maintenance Complete',
        message: `${taskName} has been completed successfully`
      })
    } catch (error) {
      task.status = 'pending'
      
      notificationStore.addNotification({
        type: 'error',
        title: 'Maintenance Failed',
        message: `${taskName} could not be completed`
      })
    }
  }
}

const createBackup = () => {
  console.log('Creating configuration backup...')
  notificationStore.addNotification({
    type: 'info',
    title: 'Backup Started',
    message: 'Configuration backup is being created'
  })
}

const viewBackups = () => {
  console.log('Navigating to backup management...')
}

const downloadBackup = (backupId: string) => {
  console.log('Downloading backup:', backupId)
  notificationStore.addNotification({
    type: 'info',
    title: 'Download Started',
    message: 'Backup download has been initiated'
  })
}

const restoreBackup = (backupId: string) => {
  console.log('Restoring backup:', backupId)
  notificationStore.addNotification({
    type: 'warning',
    title: 'Restore Confirmation',
    message: 'Are you sure you want to restore this backup?'
  })
}

const exportConfiguration = () => {
  console.log('Exporting system configuration...')
  notificationStore.addNotification({
    type: 'info',
    title: 'Export Started',
    message: 'System configuration export is being prepared'
  })
}

const importConfiguration = () => {
  console.log('Importing system configuration...')
  notificationStore.addNotification({
    type: 'info',
    title: 'Import Ready',
    message: 'Select a configuration file to import'
  })
}

const restartSystem = () => {
  console.log('Restarting system...')
  notificationStore.addNotification({
    type: 'warning',
    title: 'System Restart',
    message: 'System restart has been initiated'
  })
}

// Watch for setting changes
const watchSettingChanges = () => {
  currentCategorySettings.value.forEach(setting => {
    if (JSON.stringify(setting.value) !== JSON.stringify(setting.originalValue)) {
      setting.hasChanged = true
    } else {
      setting.hasChanged = false
    }
  })
}

// Lifecycle
onMounted(() => {
  // Auto-select first category
  if (configCategories.value.length > 0) {
    selectCategory(configCategories.value[0].name)
  }
})
</script>

<style scoped>
.system-config-card {
  /* Custom styles for system config card */
}

/* Gradient animations */
.bg-gradient-to-r {
  background-size: 200% 200%;
  animation: gradient-shift 3s ease infinite;
}

@keyframes gradient-shift {
  0%, 100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}
</style>


