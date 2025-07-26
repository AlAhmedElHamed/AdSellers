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
      <DashboardCard
        title="Open Tickets"
        :value="stats.openTickets"
        icon="ticket"
        color="blue"
        :loading="loading"
      />
      <DashboardCard
        title="Avg Response Time"
        :value="stats.avgResponseTime + 'min'"
        icon="clock"
        color="green"
        :loading="loading"
      />
      <DashboardCard
        title="Customer Satisfaction"
        :value="stats.customerSatisfaction + '%'"
        icon="star"
        color="yellow"
        :loading="loading"
      />
      <DashboardCard
        title="Resolved Today"
        :value="stats.resolvedToday"
        icon="check-circle"
        color="purple"
        :loading="loading"
      />
    </div>

    <!-- Main Content Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      <!-- Support Queue -->
      <div class="lg:col-span-2">
        <SupportQueueCard />
      </div>

      <!-- System Diagnostics -->
      <div>
        <SystemDiagnosticsCard />
      </div>

      <!-- Customer Health Monitor -->
      <div>
        <CustomerHealthCard />
      </div>

      <!-- Knowledge Base -->
      <div>
        <KnowledgeBaseCard />
      </div>

      <!-- Recent Escalations -->
      <div>
        <EscalationsCard />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import DashboardCard from '@/components/dashboard/DashboardCard.vue'
import SupportQueueCard from '@/components/dashboard/SupportQueueCard.vue'
import SystemDiagnosticsCard from '@/components/dashboard/SystemDiagnosticsCard.vue'
import CustomerHealthCard from '@/components/dashboard/CustomerHealthCard.vue'
import KnowledgeBaseCard from '@/components/dashboard/KnowledgeBaseCard.vue'
import EscalationsCard from '@/components/dashboard/EscalationsCard.vue'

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
