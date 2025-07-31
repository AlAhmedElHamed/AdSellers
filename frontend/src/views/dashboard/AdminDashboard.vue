<template>
  <div class="admin-dashboard">

    
    <!-- Header -->
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white">
        Admin Dashboard
      </h1>
      <p class="text-gray-600 dark:text-gray-400 mt-2">
        Platform administration and user management
      </p>
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <MetricCard
        title="Platform Users"
        :value="stats.platformUsers"
        icon="fas fa-users"
        color="blue"
        :loading="loading"
      />
      <MetricCard
        title="Active Sessions"
        :value="stats.activeSessions"
        icon="fas fa-desktop"
        color="green"
        :loading="loading"
      />
      <MetricCard
        title="Support Tickets"
        :value="stats.supportTickets"
        icon="fas fa-headset"
        color="orange"
        :loading="loading"
      />
      <MetricCard
        title="System Alerts"
        :value="stats.systemAlerts"
        icon="fas fa-exclamation-triangle"
        color="red"
        :loading="loading"
      />
    </div>

    <!-- Main Content Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      <!-- User Management -->
      <div class="lg:col-span-2">
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">User Management</h3>
          <p class="text-gray-600 dark:text-gray-400">Manage platform users, roles, and permissions.</p>
          <div class="mt-4">
            <button class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium">
              Manage Users
            </button>
          </div>
        </div>
      </div>

      <!-- Platform Health -->
      <div>
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Platform Health</h3>
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600 dark:text-gray-400">Server Status</span>
              <span class="text-green-600 text-sm font-medium">Online</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600 dark:text-gray-400">Database</span>
              <span class="text-green-600 text-sm font-medium">Healthy</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600 dark:text-gray-400">Cache</span>
              <span class="text-green-600 text-sm font-medium">Active</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Admin Actions -->
      <div>
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Actions</h3>
          <div class="space-y-3">
            <div class="text-sm">
              <p class="text-gray-900 dark:text-white font-medium">User created</p>
              <p class="text-gray-500 text-xs">2 minutes ago</p>
            </div>
            <div class="text-sm">
              <p class="text-gray-900 dark:text-white font-medium">Settings updated</p>
              <p class="text-gray-500 text-xs">1 hour ago</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Support Queue -->
      <div>
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Support Queue</h3>
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600 dark:text-gray-400">Open Tickets</span>
              <span class="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium">23</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600 dark:text-gray-400">High Priority</span>
              <span class="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-medium">3</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Configuration Panel -->
      <div>
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Configuration</h3>
          <div class="space-y-3">
            <button class="w-full text-left text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
              System Settings
            </button>
            <button class="w-full text-left text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
              Email Templates
            </button>
            <button class="w-full text-left text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
              API Configuration
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import MetricCard from '@/components/dashboard/MetricCard.vue'

interface AdminStats {
  platformUsers: number
  activeSessions: number
  supportTickets: number
  systemAlerts: number
}

const loading = ref(true)
const stats = ref<AdminStats>({
  platformUsers: 0,
  activeSessions: 0,
  supportTickets: 0,
  systemAlerts: 0
})

// Production mode - no debug logging

const loadDashboardData = async () => {
  try {
    loading.value = true
    // TODO: Implement API calls
    // Mock data
    stats.value = {
      platformUsers: 847,
      activeSessions: 156,
      supportTickets: 23,
      systemAlerts: 3
    }
  } catch (error) {
    // Handle errors silently in production
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadDashboardData()
})
</script>


