<template>
  <div class="tech-support-dashboard-container">
    <!-- Dashboard Header -->
    <div class="dashboard-header">
      <div class="header-content">
        <h1 class="dashboard-title">
          <i class="fas fa-headset"></i>
          Tech Support Dashboard
        </h1>
        <p class="dashboard-description">
          Customer support, troubleshooting, and technical assistance
        </p>
      </div>
      <div class="header-actions">
        <button @click="dashboardData.refreshData()" class="btn btn-primary" :disabled="dashboardData.isRefreshing">
          <span v-if="dashboardData.isRefreshing" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="fas fa-sync-alt me-2"></i>
          Refresh
        </button>
      </div>
    </div>

    <!-- Tab Navigation -->
    <nav class="nav-tabs">
      <button 
        v-for="tab in tabs" 
        :key="tab.id"
        @click="activeTab = tab.id"
        class="nav-tab"
        :class="{ active: activeTab === tab.id }"
      >
        <i :class="tab.icon"></i>
        <span>{{ tab.name }}</span>
      </button>
    </nav>

    <!-- Tab Content -->
    <div class="tab-content">
      <div v-if="activeTab === 'overview'" class="tab-pane animate-fadeIn">
        <SupportOverview />
      </div>
      <div v-else-if="activeTab === 'tickets'" class="tab-pane animate-fadeIn">
        <TicketManagement />
      </div>
      <div v-else-if="activeTab === 'diagnostics'" class="tab-pane animate-fadeIn">
        <DiagnosticTools />
      </div>
      <div v-else-if="activeTab === 'knowledge'" class="tab-pane animate-fadeIn">
        <KnowledgeBase />
      </div>
      <div v-else-if="activeTab === 'analytics'" class="tab-pane animate-fadeIn">
        <AnalyticsReporting />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, provide } from 'vue'
import { useDashboardData } from '@/composables/useDashboardData'
import SupportOverview from './SupportOverview.vue'
import TicketManagement from './TicketManagement.vue'
import DiagnosticTools from './DiagnosticTools.vue'
import KnowledgeBase from './KnowledgeBase.vue'
import AnalyticsReporting from './AnalyticsReporting.vue'

// Initialize dashboard data with role-specific options
const dashboardData = useDashboardData({
  role: 'tech_support',
  autoRefresh: true,
  enableRealtime: true
})

// Provide dashboard data to child components
provide('dashboardData', dashboardData)

// Tab navigation
const activeTab = ref('overview')

const tabs = [
  { id: 'overview', name: 'Support Overview', icon: 'fas fa-tachometer-alt' },
  { id: 'tickets', name: 'Ticket Management', icon: 'fas fa-ticket-alt' },
  { id: 'diagnostics', name: 'Diagnostic Tools', icon: 'fas fa-tools' },
  { id: 'knowledge', name: 'Knowledge Base', icon: 'fas fa-book' },
  { id: 'analytics', name: 'Analytics & Reports', icon: 'fas fa-chart-bar' }
]

// Lifecycle hooks
onMounted(() => {
  // Initialize dashboard data on component mount
  dashboardData.refreshData()
})
</script>

<style scoped>
.tech-support-dashboard-container {
  min-height: 100vh;
  background: #f8f9fa;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 2rem 2rem 1rem 2rem;
  background: white;
  border-bottom: 1px solid #e9ecef;
  margin-bottom: 0;
}

.header-content {
  flex: 1;
}

.dashboard-title {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
  font-size: 2rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.dashboard-title i {
  color: #17a2b8;
}

.dashboard-description {
  margin: 0;
  color: #6c757d;
  font-size: 1.1rem;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.nav-tabs {
  display: flex;
  background: white;
  border-bottom: 1px solid #e9ecef;
  padding: 0 2rem;
  overflow-x: auto;
}

.nav-tab {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem 1.5rem;
  border: none;
  background: none;
  color: #6c757d;
  font-weight: 500;
  cursor: pointer;
  border-bottom: 3px solid transparent;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.nav-tab:hover {
  color: #495057;
  background: #f8f9fa;
}

.nav-tab.active {
  color: #17a2b8;
  border-bottom-color: #17a2b8;
  background: #f8f9fa;
}

.nav-tab i {
  font-size: 1rem;
}

.tab-content {
  flex: 1;
}

.tab-pane {
  min-height: calc(100vh - 200px);
}

.animate-fadeIn {
  animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 768px) {
  .dashboard-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
    padding: 1rem;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .nav-tabs {
    padding: 0 1rem;
  }
  
  .nav-tab {
    padding: 0.75rem 1rem;
  }
  
  .nav-tab span {
    display: none;
  }
  
  .nav-tab i {
    font-size: 1.25rem;
  }
}
</style>
