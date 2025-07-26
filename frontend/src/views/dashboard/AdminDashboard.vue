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
      <DashboardCard
        title="Platform Users"
        :value="stats.platformUsers"
        icon="users"
        color="blue"
        :loading="loading"
      />
      <DashboardCard
        title="Active Sessions"
        :value="stats.activeSessions"
        icon="desktop-computer"
        color="green"
        :loading="loading"
      />
      <DashboardCard
        title="Support Tickets"
        :value="stats.supportTickets"
        icon="support"
        color="yellow"
        :loading="loading"
      />
      <DashboardCard
        title="System Alerts"
        :value="stats.systemAlerts"
        icon="exclamation-triangle"
        color="red"
        :loading="loading"
      />
    </div>

    <!-- Main Content Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      <!-- User Management -->
      <div class="lg:col-span-2">
        <UserManagementCard />
      </div>

      <!-- Platform Health -->
      <div>
        <PlatformHealthCard />
      </div>

      <!-- Recent Admin Actions -->
      <div>
        <AdminActionsCard />
      </div>

      <!-- Support Queue -->
      <div>
        <SupportQueueCard />
      </div>

      <!-- Configuration Panel -->
      <div>
        <ConfigurationCard />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import DashboardCard from '@/components/dashboard/DashboardCard.vue'
import UserManagementCard from '@/components/dashboard/UserManagementCard.vue'
import PlatformHealthCard from '@/components/dashboard/PlatformHealthCard.vue'
import AdminActionsCard from '@/components/dashboard/AdminActionsCard.vue'
import SupportQueueCard from '@/components/dashboard/SupportQueueCard.vue'
import ConfigurationCard from '@/components/dashboard/ConfigurationCard.vue'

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
    console.error('Failed to load admin dashboard data:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadDashboardData()
})
</script>

<style scoped>
.admin-dashboard {
  @apply p-6;
}
</style>
