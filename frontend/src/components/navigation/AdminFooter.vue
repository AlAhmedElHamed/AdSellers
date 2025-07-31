<template>
  <footer class="bg-white border-t border-gray-200 py-4 px-6 mt-8">
    <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
      <!-- Left Section: Copyright & Version -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:space-x-6 space-y-2 sm:space-y-0">
        <div class="text-sm text-gray-600">
          © {{ currentYear }} AdSellers. All rights reserved.
        </div>
        <div class="flex items-center space-x-4 text-sm text-gray-500">
          <span>Version {{ version }}</span>
          <span>Build {{ buildNumber }}</span>
        </div>
      </div>

      <!-- Center Section: System Status -->
      <div class="flex items-center space-x-6">
        <!-- System Status -->
        <div class="flex items-center space-x-2">
          <div 
            class="w-2 h-2 rounded-full"
            :class="{
              'bg-green-500': systemStatus === 'healthy',
              'bg-yellow-500': systemStatus === 'warning',
              'bg-red-500': systemStatus === 'error'
            }"
          />
          <span class="text-sm text-gray-600">
            System {{ systemStatus === 'healthy' ? 'Healthy' : systemStatus === 'warning' ? 'Warning' : 'Error' }}
          </span>
        </div>

        <!-- Active Users -->
        <div class="hidden md:flex items-center space-x-2">
          <Icon name="users" class="w-4 h-4 text-gray-500" />
          <span class="text-sm text-gray-600">
            {{ activeUsers }} active users
          </span>
        </div>

        <!-- Server Uptime -->
        <div class="hidden lg:flex items-center space-x-2">
          <Icon name="clock" class="w-4 h-4 text-gray-500" />
          <span class="text-sm text-gray-600">
            Uptime: {{ uptime }}
          </span>
        </div>
      </div>

      <!-- Right Section: Quick Links & Actions -->
      <div class="flex items-center space-x-4">
        <!-- Quick Links -->
        <div class="hidden lg:flex items-center space-x-4 text-sm">
          <a 
            href="/admin/help" 
            class="text-gray-600 hover:text-blue-600 transition-colors"
          >
            Help Center
          </a>
          <a 
            href="/admin/api-docs" 
            class="text-gray-600 hover:text-blue-600 transition-colors"
          >
            API Docs
          </a>
          <a 
            href="/admin/support" 
            class="text-gray-600 hover:text-blue-600 transition-colors"
          >
            Support
          </a>
        </div>

        <!-- Admin Actions -->
        <div class="flex items-center space-x-2">
          <!-- System Health Check -->
          <button
            @click="performHealthCheck"
            class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            title="System Health Check"
            :disabled="healthCheckLoading"
          >
            <Icon 
              :name="healthCheckLoading ? 'refresh' : 'heart'" 
              class="w-4 h-4 text-gray-600"
              :class="{ 'animate-spin': healthCheckLoading }"
            />
          </button>

          <!-- Maintenance Mode Toggle -->
          <button
            v-if="canToggleMaintenance"
            @click="toggleMaintenanceMode"
            class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            :title="maintenanceMode ? 'Disable Maintenance Mode' : 'Enable Maintenance Mode'"
          >
            <Icon 
              name="wrench" 
              class="w-4 h-4"
              :class="maintenanceMode ? 'text-orange-600' : 'text-gray-600'"
            />
          </button>

          <!-- Emergency Actions -->
          <div class="relative">
            <button
              v-if="canPerformEmergencyActions"
              @click="toggleEmergencyMenu"
              class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              title="Emergency Actions"
            >
              <Icon name="exclamation-triangle" class="w-4 h-4 text-red-600" />
            </button>

            <!-- Emergency Actions Dropdown -->
            <div 
              v-if="showEmergencyMenu"
              class="absolute bottom-full right-0 mb-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50"
            >
              <div class="p-2">
                <button
                  @click="emergencyShutdown"
                  class="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
                >
                  Emergency Shutdown
                </button>
                <button
                  @click="forceLogoutAll"
                  class="w-full text-left px-3 py-2 text-sm text-orange-600 hover:bg-orange-50 rounded-lg"
                >
                  Force Logout All
                </button>
                <button
                  @click="lockSystem"
                  class="w-full text-left px-3 py-2 text-sm text-yellow-600 hover:bg-yellow-50 rounded-lg"
                >
                  Lock System
                </button>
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
const healthCheckLoading = ref(false)

// Computed properties
const currentYear = computed(() => new Date().getFullYear())
const version = computed(() => systemStore.version || '2.0.0')
const buildNumber = computed(() => systemStore.buildNumber || '1234')
const systemStatus = computed(() => systemStore.status || 'healthy')
const activeUsers = computed(() => systemStore.activeUsers || 0)
const uptime = computed(() => systemStore.uptime || '0d 0h 0m')
const maintenanceMode = computed(() => systemStore.maintenanceMode || false)

// Permissions
const canToggleMaintenance = computed(() => 
  authStore.hasPermission('system.maintenance.toggle')
)
const canPerformEmergencyActions = computed(() => 
  authStore.hasPermission('system.emergency.actions')
)

// Methods
const performHealthCheck = async () => {
  healthCheckLoading.value = true
  try {
    await systemStore.performHealthCheck()
  } catch (error) {
    console.error('Health check failed:', error)
  } finally {
    healthCheckLoading.value = false
  }
}

const toggleMaintenanceMode = async () => {
  try {
    await systemStore.toggleMaintenanceMode()
  } catch (error) {
    console.error('Failed to toggle maintenance mode:', error)
  }
}

const toggleEmergencyMenu = () => {
  showEmergencyMenu.value = !showEmergencyMenu.value
}

const emergencyShutdown = async () => {
  if (confirm('Are you sure you want to perform an emergency shutdown? This will immediately stop all system operations.')) {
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
      await systemStore.forceLogoutAll()
    } catch (error) {
      console.error('Force logout failed:', error)
    }
  }
  showEmergencyMenu.value = false
}

const lockSystem = async () => {
  if (confirm('Are you sure you want to lock the system? This will prevent all user access except for super admins.')) {
    try {
      await systemStore.lockSystem()
    } catch (error) {
      console.error('System lock failed:', error)
    }
  }
  showEmergencyMenu.value = false
}

// Click outside handler
const handleClickOutside = (event: Event) => {
  const target = event.target as Element
  if (!target.closest('.relative')) {
    showEmergencyMenu.value = false
  }
}

// Lifecycle
onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  // Load initial system data
  systemStore.loadSystemStatus()
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
/* Footer specific styles */
</style>


