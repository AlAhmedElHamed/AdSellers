<template>
  <div class="admin-dashboard-container">
    <!-- Dashboard Header -->
    <div class="dashboard-header">
      <div class="header-content">
        <h1 class="dashboard-title">
          <i class="fas fa-user-shield"></i>
          Admin Dashboard
        </h1>
        <p class="dashboard-description">
          Platform administration, user management, and system oversight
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
        <AdministrationOverview />
      </div>
      <div v-else-if="activeTab === 'users'" class="tab-pane animate-fadeIn">
        <UserAdministration />
      </div>
      <div v-else-if="activeTab === 'monitoring'" class="tab-pane animate-fadeIn">
        <SystemMonitoring />
      </div>
      <div v-else-if="activeTab === 'security'" class="tab-pane animate-fadeIn">
        <SecurityManagement />
      </div>
      <div v-else-if="activeTab === 'reports'" class="tab-pane animate-fadeIn">
        <ReportsAnalytics />
      </div>
      <div v-else-if="activeTab === 'audit'" class="tab-pane animate-fadeIn">
        <AuditLogs />
      </div>
      <div v-else-if="activeTab === 'configuration'" class="tab-pane animate-fadeIn">
        <PlatformConfiguration />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, provide } from 'vue'
import { useDashboardData } from '@/composables/useDashboardData'
import AdministrationOverview from './AdministrationOverview.vue'
import UserAdministration from './UserAdministration.vue'
import SystemMonitoring from './SystemMonitoring.vue'
import SecurityManagement from './SecurityManagement.vue'
import ReportsAnalytics from './ReportsAnalytics.vue'
import AuditLogs from './AuditLogs.vue'
import PlatformConfiguration from './PlatformConfiguration.vue'

// Initialize dashboard data with role-specific options
const dashboardData = useDashboardData({
  role: 'admin',
  autoRefresh: true,
  enableRealtime: true
})

// Provide dashboard data to child components
provide('dashboardData', dashboardData)

// Tab navigation
const activeTab = ref('overview')

const tabs = [
  { id: 'overview', name: 'Overview', icon: 'fas fa-tachometer-alt' },
  { id: 'users', name: 'User Management', icon: 'fas fa-users' },
  { id: 'monitoring', name: 'System Monitoring', icon: 'fas fa-chart-line' },
  { id: 'security', name: 'Security', icon: 'fas fa-shield-alt' },
  { id: 'reports', name: 'Reports & Analytics', icon: 'fas fa-chart-bar' },
  { id: 'audit', name: 'Audit Logs', icon: 'fas fa-clipboard-list' },
  { id: 'configuration', name: 'Configuration', icon: 'fas fa-cogs' }
]

// Lifecycle hooks
onMounted(() => {
  // Initialize dashboard data on component mount
  dashboardData.refreshData()
})
</script>

<style scoped>
.admin-dashboard-container {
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
  color: #667eea;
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
  color: #667eea;
  border-bottom-color: #667eea;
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
