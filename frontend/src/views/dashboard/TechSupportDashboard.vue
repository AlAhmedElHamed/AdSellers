<template>
  <div class="tech-support-dashboard">
    <!-- Header -->
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white">
        Tech Support Dashboard
      </h1>
      <p class="text-gray-600 dark:text-gray-400 mt-2">
        Technical support and customer assistance
      </p>
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <MetricCard
        title="Open Tickets"
        :value="stats.openTickets"
        icon="fas fa-ticket-alt"
        color="blue"
        :loading="loading"
      />
      <MetricCard
        title="Avg Response Time"
        :value="stats.avgResponseTime + 'min'"
        icon="fas fa-clock"
        color="green"
        :loading="loading"
      />
      <MetricCard
        title="Customer Satisfaction"
        :value="stats.customerSatisfaction + '%'"
        icon="fas fa-star"
        color="yellow"
        :loading="loading"
      />
      <MetricCard
        title="Resolved Today"
        :value="stats.resolvedToday"
        icon="fas fa-check-circle"
        color="purple"
        :loading="loading"
      />
    </div>

    <!-- Main Content Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      <!-- Support Queue -->
      <div class="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-list-ul mr-2"></i>
          Support Queue
        </h3>
        <p class="text-gray-600 dark:text-gray-400">Support queue management coming soon...</p>
      </div>

      <!-- System Diagnostics -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-stethoscope mr-2"></i>
          System Diagnostics
        </h3>
        <p class="text-gray-600 dark:text-gray-400">System diagnostics coming soon...</p>
      </div>

      <!-- Customer Health Monitor -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-heartbeat mr-2"></i>
          Customer Health Monitor
        </h3>
        <p class="text-gray-600 dark:text-gray-400">Customer health monitoring coming soon...</p>
      </div>

      <!-- Knowledge Base -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-book mr-2"></i>
          Knowledge Base
        </h3>
        <p class="text-gray-600 dark:text-gray-400">Knowledge base coming soon...</p>
      </div>

      <!-- Recent Escalations -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          <i class="fas fa-exclamation-triangle mr-2"></i>
          Recent Escalations
        </h3>
        <p class="text-gray-600 dark:text-gray-400">Escalations tracking coming soon...</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import MetricCard from '@/components/dashboard/MetricCard.vue'

interface TechSupportStats {
  openTickets: number
  avgResponseTime: number
  customerSatisfaction: number
  resolvedToday: number
}

const loading = ref(true)
const stats = ref<TechSupportStats>({
  openTickets: 0,
  avgResponseTime: 0,
  customerSatisfaction: 0,
  resolvedToday: 0
})

const loadDashboardData = async () => {
  try {
    loading.value = true
    // TODO: Implement API calls
    // Mock data
    stats.value = {
      openTickets: 47,
      avgResponseTime: 12,
      customerSatisfaction: 94,
      resolvedToday: 23
    }
  } catch (error) {
    console.error('Failed to load tech support dashboard data:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadDashboardData()
})
</script>

<style scoped>
.tech-support-dashboard {
  @apply p-6;
}
</style>


