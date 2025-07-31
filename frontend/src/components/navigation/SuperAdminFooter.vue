<template>
  <footer class="bg-white border-t border-gray-200 mt-auto">
    <div class="max-w-7xl mx-auto px-6 py-4">
      <div class="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
        <!-- Left Section - Copyright & Version -->
        <div class="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-6">
          <div class="text-sm text-gray-600">
            © {{ currentYear }} AdSellers. All rights reserved.
          </div>
          <div class="flex items-center space-x-4 text-sm text-gray-500">
            <span>Version {{ appVersion }}</span>
            <span class="hidden md:inline">•</span>
            <span>Build {{ buildNumber }}</span>
          </div>
        </div>

        <!-- Center Section - System Status -->
        <div class="flex items-center space-x-4">
          <div class="flex items-center space-x-2">
            <div 
              class="w-2 h-2 rounded-full"
              :class="systemStatusClass"
            ></div>
            <span class="text-sm text-gray-600">{{ systemStatus }}</span>
          </div>
          
          <div class="hidden md:flex items-center space-x-4 text-sm text-gray-500">
            <span>Uptime: {{ uptime }}</span>
            <span>•</span>
            <span>{{ activeUsers }} active users</span>
          </div>
        </div>

        <!-- Right Section - Links & Actions -->
        <div class="flex items-center space-x-6">
          <!-- Quick Links -->
          <div class="hidden md:flex items-center space-x-4 text-sm">
            <a 
              href="/docs" 
              target="_blank"
              class="text-gray-600 hover:text-gray-800 transition-colors"
            >
              Documentation
            </a>
            <a 
              href="/api-docs" 
              target="_blank"
              class="text-gray-600 hover:text-gray-800 transition-colors"
            >
              API Docs
            </a>
            <button 
              @click="openSupport"
              class="text-gray-600 hover:text-gray-800 transition-colors"
            >
              Support
            </button>
          </div>

          <!-- System Actions -->
          <div class="flex items-center space-x-2">
            <!-- Maintenance Mode Toggle -->
            <button
              v-if="canToggleMaintenance"
              @click="toggleMaintenanceMode"
              class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              :class="{
                'text-orange-600': maintenanceMode,
                'text-gray-600': !maintenanceMode
              }"
              :title="maintenanceMode ? 'Exit Maintenance Mode' : 'Enter Maintenance Mode'"
            >
              <Icon name="wrench" class="w-4 h-4" />
            </button>

            <!-- System Health Check -->
            <button
              @click="runHealthCheck"
              class="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-600"
              :disabled="healthCheckRunning"
              title="Run System Health Check"
            >
              <Icon 
                :name="healthCheckRunning ? 'refresh' : 'heart'" 
                class="w-4 h-4"
                :class="{ 'animate-spin': healthCheckRunning }"
              />
            </button>

            <!-- Emergency Actions -->
            <div class="relative">
              <button
                @click="toggleEmergencyMenu"
                class="p-2 rounded-lg hover:bg-gray-100 transition-colors text-red-600"
                title="Emergency Actions"
              >
                <Icon name="exclamation-triangle" class="w-4 h-4" />
              </button>
              
              <!-- Emergency Menu -->
              <div 
                v-if="showEmergencyMenu"
                class="absolute bottom-full right-0 mb-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50"
              >
                <div class="p-2">
                  <button 
                    @click="emergencyShutdown"
                    class="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors text-red-600"
                  >
                    <Icon name="power" class="w-4 h-4" />
                    <span class="text-sm">Emergency Shutdown</span>
                  </button>
                  <button 
                    @click="forceLogoutAll"
                    class="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors text-red-600"
                  >
                    <Icon name="logout" class="w-4 h-4" />
                    <span class="text-sm">Force Logout All</span>
                  </button>
                  <button 
                    @click="lockSystem"
                    class="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors text-red-600"
                  >
                    <Icon name="lock-closed" class="w-4 h-4" />
                    <span class="text-sm">Lock System</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useSystemStore } from '@/stores/system'
import { useAuthStore } from '@/stores/auth'
import Icon from '@/components/ui/Icon.vue'

const systemStore = useSystemStore()
const authStore = useAuthStore()

// Reactive state
const showEmergencyMenu = ref(false)
const healthCheckRunning = ref(false)
const maintenanceMode = ref(false)
const uptime = ref('99.9%')
const activeUsers = ref(1247)

// Computed properties
const currentYear = computed(() => new Date().getFullYear())
const appVersion = computed(() => import.meta.env.VITE_APP_VERSION || '2.0.0')
const buildNumber = computed(() => import.meta.env.VITE_BUILD_NUMBER || 'dev')
const systemStatus = computed(() => systemStore.status || 'Operational')
const canToggleMaintenance = computed(() => authStore.hasPermission('system.maintenance'))

const systemStatusClass = computed(() => {
  switch (systemStatus.value) {
    case 'Operational':
      return 'bg-green-500'
    case 'Degraded':
      return 'bg-yellow-500'
    case 'Maintenance':
      return 'bg-orange-500'
    case 'Down':
      return 'bg-red-500'
    default:
      return 'bg-gray-500'
  }
})

// Methods
const toggleEmergencyMenu = () => {
  showEmergencyMenu.value = !showEmergencyMenu.value
}

const toggleMaintenanceMode = async () => {
  try {
    if (maintenanceMode.value) {
      await systemStore.exitMaintenanceMode()
    } else {
      await systemStore.enterMaintenanceMode()
    }
    maintenanceMode.value = !maintenanceMode.value
  } catch (error) {
    console.error('Failed to toggle maintenance mode:', error)
  }
}

const runHealthCheck = async () => {
  healthCheckRunning.value = true
  try {
    await systemStore.runHealthCheck()
  } catch (error) {
    console.error('Health check failed:', error)
  } finally {
    healthCheckRunning.value = false
  }
}

const emergencyShutdown = async () => {
  if (confirm('Are you sure you want to perform an emergency shutdown? This will immediately stop all services.')) {
    try {
      await systemStore.emergencyShutdown()
    } catch (error) {
      console.error('Emergency shutdown failed:', error)
    }
  }
  showEmergencyMenu.value = false
}

const forceLogoutAll = async () => {
  if (confirm('Are you sure you want to force logout all users? This will immediately terminate all active sessions.')) {
    try {
      await authStore.forceLogoutAll()
    } catch (error) {
      console.error('Force logout failed:', error)
    }
  }
  showEmergencyMenu.value = false
}

const lockSystem = async () => {
  if (confirm('Are you sure you want to lock the system? This will prevent all new logins.')) {
    try {
      await systemStore.lockSystem()
    } catch (error) {
      console.error('System lock failed:', error)
    }
  }
  showEmergencyMenu.value = false
}

const openSupport = () => {
  // Open support chat or ticket system
  window.open('/support', '_blank')
}

// Update system metrics periodically
const updateMetrics = async () => {
  try {
    const metrics = await systemStore.getSystemMetrics()
    uptime.value = metrics.uptime
    activeUsers.value = metrics.activeUsers
  } catch (error) {
    console.error('Failed to update metrics:', error)
  }
}

// Close emergency menu when clicking outside
const handleClickOutside = (event: Event) => {
  const target = event.target as HTMLElement
  if (!target.closest('.relative')) {
    showEmergencyMenu.value = false
  }
}

let metricsInterval: number

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  updateMetrics()
  // Update metrics every 30 seconds
  metricsInterval = setInterval(updateMetrics, 30000)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  if (metricsInterval) {
    clearInterval(metricsInterval)
  }
})
</script>

<style scoped>
/* Custom footer styles */
</style>


