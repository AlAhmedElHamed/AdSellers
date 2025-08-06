<template>
  <div class="user-management">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">
          <i class="fas fa-users-cog"></i>
          User Management
        </h1>
        <p class="page-description">
          Comprehensive user administration, analytics, and bulk operations
        </p>
      </div>
      <div class="header-actions">
        <button @click="showCreateUser = true" class="btn btn-success">
          <i class="fas fa-user-plus me-2"></i>
          Create User
        </button>
        <button @click="showBulkActions = true" class="btn btn-primary">
          <i class="fas fa-tasks me-2"></i>
          Bulk Actions
        </button>
        <button @click="exportUsers" class="btn btn-outline-primary">
          <i class="fas fa-download me-2"></i>
          Export Users
        </button>
      </div>
    </div>
    
    <!-- Loading State -->
    <div v-if="isLoading && !isRefreshing" class="loading-container">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p>Loading user management data...</p>
    </div>

    <!-- User Statistics Overview -->
    <div v-if="!isLoading || isRefreshing" class="user-stats-grid">
      <div class="stat-card" :class="{ 'refreshing': isRefreshing }">
        <div class="stat-icon total">
          <i class="fas fa-users"></i>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ userStats.total.toLocaleString() }}</div>
          <div class="stat-label">Total Users</div>
          <div class="stat-change" :class="userStats.totalGrowth >= 0 ? 'positive' : 'negative'">
            <i :class="userStats.totalGrowth >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
            {{ userStats.totalGrowth >= 0 ? '+' : '' }}{{ userStats.totalGrowth }}% this month
          </div>
        </div>
      </div>

      <div class="stat-card" :class="{ 'refreshing': isRefreshing }">
        <div class="stat-icon active">
          <i class="fas fa-user-check"></i>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ userStats.active.toLocaleString() }}</div>
          <div class="stat-label">Active Users</div>
          <div class="stat-change" :class="userStats.activeGrowth >= 0 ? 'positive' : 'negative'">
            <i :class="userStats.activeGrowth >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
            {{ userStats.activeGrowth >= 0 ? '+' : '' }}{{ userStats.activeGrowth }}% this week
          </div>
        </div>
      </div>

      <div class="stat-card" :class="{ 'refreshing': isRefreshing }">
        <div class="stat-icon new">
          <i class="fas fa-user-plus"></i>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ userStats.newThisMonth.toLocaleString() }}</div>
          <div class="stat-label">New This Month</div>
          <div class="stat-change" :class="userStats.newGrowth >= 0 ? 'positive' : 'negative'">
            <i :class="userStats.newGrowth >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
            {{ userStats.newGrowth >= 0 ? '+' : '' }}{{ userStats.newGrowth }}% vs last month
          </div>
        </div>
      </div>

      <div class="stat-card" :class="{ 'refreshing': isRefreshing }">
        <div class="stat-icon suspended">
          <i class="fas fa-user-slash"></i>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ userStats.suspended.toLocaleString() }}</div>
          <div class="stat-label">Suspended Users</div>
          <div class="stat-change" :class="userStats.suspendedChange >= 0 ? 'positive' : 'negative'">
            <i :class="userStats.suspendedChange >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
            {{ userStats.suspendedChange >= 0 ? '+' : '' }}{{ userStats.suspendedChange }}% this week
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content Grid -->
    <div class="content-grid">
      <!-- User Search and Filters -->
      <div class="search-section">
        <UserSearchWidget @user-selected="selectUser" />
      </div>

      <!-- User Analytics -->
      <div class="analytics-section">
        <UserAnalyticsWidget />
      </div>

      <!-- User Details Panel -->
      <div class="details-section" v-if="selectedUser">
        <UserDetailsCard :user="selectedUser" @user-updated="handleUserUpdate" />
      </div>

      <!-- User Management Overview -->
      <div class="management-section">
        <UserManagementCard />
      </div>
    </div>

    <!-- Recent User Activities -->
    <div class="recent-activities" v-if="!isLoading || isRefreshing">
      <div class="section-header">
        <h3>Recent User Activities</h3>
        <div class="header-actions">
          <select v-model="activityFilter" class="form-select form-select-sm">
            <option value="all">All Activities</option>
            <option value="login">Login Events</option>
            <option value="registration">Registrations</option>
            <option value="role_change">Role Changes</option>
            <option value="suspension">Suspensions</option>
          </select>
          <button @click="refreshActivities" class="btn btn-sm btn-outline-primary" :disabled="isRefreshing">
            <i class="fas fa-sync-alt" :class="{ 'fa-spin': isRefreshing }"></i>
            {{ isRefreshing ? 'Refreshing...' : 'Refresh' }}
          </button>
        </div>
      </div>

      <div class="activities-table">
        <table class="table table-hover">
          <thead>
            <tr>
              <th>User</th>
              <th>Activity</th>
              <th>Details</th>
              <th>IP Address</th>
              <th>Timestamp</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody v-if="filteredActivities.length > 0">
            <tr v-for="activity in filteredActivities" :key="activity.id" :class="{ 'refreshing-row': isRefreshing }">
              <td>
                <div class="user-info">
                  <img :src="activity.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(activity.user?.name || 'User')}&background=667eea&color=fff`" 
                       :alt="activity.user?.name || 'User'" 
                       class="user-avatar">
                  <div>
                    <div class="user-name">{{ activity.user?.name || 'Unknown User' }}</div>
                    <div class="user-email">{{ activity.user?.email || 'No email' }}</div>
                  </div>
                </div>
              </td>
              <td>
                <div :class="['activity-badge', activity.type]">
                  <i :class="activity.icon || getActivityIcon(activity.type)"></i>
                  {{ activity.activity }}
                </div>
              </td>
              <td>{{ activity.details }}</td>
              <td>{{ activity.ipAddress }}</td>
              <td>{{ formatDateTime(activity.timestamp) }}</td>
              <td>
                <div class="action-buttons">
                  <button @click="viewActivityDetails(activity)" class="btn btn-sm btn-outline-secondary">
                    <i class="fas fa-info-circle"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="pagination-container">
        <nav>
          <ul class="pagination pagination-sm">
            <li class="page-item" :class="{ disabled: currentPage === 1 }">
              <button class="page-link" @click="changePage(currentPage - 1)">
                <i class="fas fa-chevron-left"></i>
              </button>
            </li>
            <li 
              v-for="page in visiblePages" 
              :key="page" 
              class="page-item" 
              :class="{ active: page === currentPage }"
            >
              <button class="page-link" @click="changePage(page)">{{ page }}</button>
            </li>
            <li class="page-item" :class="{ disabled: currentPage === totalPages }">
              <button class="page-link" @click="changePage(currentPage + 1)">
                <i class="fas fa-chevron-right"></i>
              </button>
            </li>
          </ul>
        </nav>
        <div class="pagination-info">
          Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to {{ Math.min(currentPage * itemsPerPage, totalItems) }} of {{ totalItems }} activities
        </div>
      </div>
    </div>

    <!-- Modals -->
    <!-- Create User Modal -->
    <div v-if="showCreateUser" class="modal-overlay" @click="showCreateUser = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h4>Create New User</h4>
          <button @click="showCreateUser = false" class="btn-close">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="createUser">
            <div class="form-grid">
              <div class="form-group">
                <label>First Name</label>
                <input v-model="newUser.firstName" type="text" class="form-control" required>
              </div>
              <div class="form-group">
                <label>Last Name</label>
                <input v-model="newUser.lastName" type="text" class="form-control" required>
              </div>
              <div class="form-group">
                <label>Email</label>
                <input v-model="newUser.email" type="email" class="form-control" required>
              </div>
              <div class="form-group">
                <label>Phone</label>
                <input v-model="newUser.phone" type="tel" class="form-control">
              </div>
              <div class="form-group">
                <label>Role</label>
                <select v-model="newUser.role" class="form-select" required>
                  <option value="">Select Role</option>
                  <option value="super_admin">Super Admin</option>
                  <option value="admin">Admin</option>
                  <option value="tech_support">Tech Support</option>
                  <option value="agency">Agency</option>
                  <option value="media_buyer">Media Buyer</option>
                </select>
              </div>
              <div class="form-group">
                <label>Status</label>
                <select v-model="newUser.status" class="form-select" required>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label>
                <input v-model="newUser.sendWelcomeEmail" type="checkbox">
                Send welcome email with login instructions
              </label>
            </div>
            <div class="modal-actions">
              <button type="button" @click="showCreateUser = false" class="btn btn-secondary">
                Cancel
              </button>
              <button type="submit" class="btn btn-success" :disabled="isCreatingUser">
                <span v-if="isCreatingUser" class="spinner-border spinner-border-sm me-2"></span>
                Create User
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Bulk Actions Modal -->
    <div v-if="showBulkActions" class="modal-overlay" @click="showBulkActions = false">
      <div class="modal-content large" @click.stop>
        <div class="modal-header">
          <h4>Bulk User Actions</h4>
          <button @click="showBulkActions = false" class="btn-close">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <BulkUserActions @close="showBulkActions = false" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, inject } from 'vue'
import { useUserManagementData } from '@/composables/useUserManagementData'
import UserSearchWidget from '@/components/superadmin/UserSearchWidget.vue'
import UserAnalyticsWidget from '@/components/superadmin/UserAnalyticsWidget.vue'
import UserDetailsCard from '@/components/superadmin/UserDetailsCard.vue'
import UserManagementCard from '@/components/superadmin/usermanagementcard.vue'
import BulkUserActions from '@/components/superadmin/BulkUserActions.vue'

// Try to inject dashboard data from parent component if available
const injectedDashboardData = inject('dashboardData', null)

// Use the user management composable
const {
  // Base dashboard data
  isLoading,
  isRefreshing,
  error,
  lastUpdated,
  refreshData,
  
  // User management specific data
  userStats,
  recentActivities,
  filteredActivities,
  selectedUser,
  showCreateUser,
  showBulkActions,
  isCreatingUser,
  activityFilter,
  currentPage,
  itemsPerPage,
  totalItems,
  totalPages,
  visiblePages,
  newUser,
  
  // Methods
  selectUser,
  handleUserUpdate,
  createUser,
  exportUsers,
  refreshActivities,
  viewUserDetails,
  viewActivityDetails,
  changePage,
  
  // Formatters
  formatDateTime
} = useUserManagementData()

// Helper function to get icon based on activity type
const getActivityIcon = (type) => {
  const iconMap = {
    login: 'fas fa-sign-in-alt',
    registration: 'fas fa-user-plus',
    role_change: 'fas fa-user-cog',
    suspension: 'fas fa-user-slash',
    password_reset: 'fas fa-key',
    profile_update: 'fas fa-user-edit',
    account_deletion: 'fas fa-user-minus',
    payment: 'fas fa-credit-card',
    subscription: 'fas fa-receipt'
  }
  
  return iconMap[type] || 'fas fa-info-circle'
}

onMounted(() => {
  // Refresh data when component mounts
  if (!injectedDashboardData) {
    refreshData()
  }
})
</script>

<style scoped>
.user-management {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.loading-container p {
  margin-top: 1rem;
  color: #6c757d;
}

.stat-card.refreshing,
.refreshing-row {
  position: relative;
  overflow: hidden;
}

.stat-card.refreshing::after,
.refreshing-row::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
  animation: refreshing-animation 1.5s infinite;
}

@keyframes refreshing-animation {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e9ecef;
}

.header-content h1 {
  margin: 0;
  color: #2c3e50;
  font-size: 2rem;
  font-weight: 600;
}

.header-content h1 i {
  margin-right: 0.75rem;
  color: #667eea;
}

.page-description {
  margin: 0.5rem 0 0 0;
  color: #6c757d;
  font-size: 1.1rem;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
}

.user-stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: white;
}

.stat-icon.total {
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.stat-icon.active {
  background: linear-gradient(135deg, #28a745, #20c997);
}

.stat-icon.new {
  background: linear-gradient(135deg, #17a2b8, #6f42c1);
}

.stat-icon.suspended {
  background: linear-gradient(135deg, #dc3545, #fd7e14);
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 1.75rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 0.25rem;
}

.stat-label {
  color: #6c757d;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

.stat-change {
  font-size: 0.875rem;
  font-weight: 600;
}

.stat-change.positive {
  color: #28a745;
}

.stat-change.negative {
  color: #dc3545;
}

.stat-change i {
  margin-right: 0.25rem;
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.search-section,
.analytics-section,
.details-section,
.management-section {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.recent-activities {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 1.5rem 0 1.5rem;
  margin-bottom: 1rem;
}

.section-header h3 {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.activities-table {
  padding: 0 1.5rem;
}

.table {
  margin-bottom: 0;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.user-name {
  font-weight: 600;
  color: #2c3e50;
}

.user-email {
  font-size: 0.875rem;
  color: #6c757d;
}

.activity-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 500;
}

.activity-badge.login {
  background: #d1ecf1;
  color: #0c5460;
}

.activity-badge.registration {
  background: #d1edff;
  color: #0c63e4;
}

.activity-badge.role_change {
  background: #fff3cd;
  color: #856404;
}

.activity-badge.suspension {
  background: #f8d7da;
  color: #721c24;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-top: 1px solid #e9ecef;
}

.pagination-info {
  color: #6c757d;
  font-size: 0.875rem;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1050;
}

.modal-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-content.large {
  max-width: 1000px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e9ecef;
}

.modal-header h4 {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
}

.btn-close {
  background: none;
  border: none;
  font-size: 1.25rem;
  color: #6c757d;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 4px;
  transition: background-color 0.2s ease;
}

.btn-close:hover {
  background: #f8f9fa;
  color: #495057;
}

.modal-body {
  padding: 1.5rem;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #495057;
}

.form-group input[type="checkbox"] {
  margin-right: 0.5rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

@media (max-width: 1200px) {
  .content-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .user-management {
    padding: 1rem;
  }
  
  .page-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
    flex-wrap: wrap;
  }
  
  .user-stats-grid {
    grid-template-columns: 1fr;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .activities-table {
    overflow-x: auto;
  }
  
  .pagination-container {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .form-grid {
    grid-template-columns: 1fr;
  }
  
  .modal-content {
    width: 95%;
    margin: 1rem;
  }
  
  .modal-actions {
    flex-direction: column;
  }
}
</style>


