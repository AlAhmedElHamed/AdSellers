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

    <!-- User Statistics Overview -->
    <div class="user-stats-grid">
      <div class="stat-card">
        <div class="stat-icon total">
          <i class="fas fa-users"></i>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ userStats.total.toLocaleString() }}</div>
          <div class="stat-label">Total Users</div>
          <div class="stat-change positive">
            <i class="fas fa-arrow-up"></i>
            +{{ userStats.totalGrowth }}% this month
          </div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon active">
          <i class="fas fa-user-check"></i>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ userStats.active.toLocaleString() }}</div>
          <div class="stat-label">Active Users</div>
          <div class="stat-change positive">
            <i class="fas fa-arrow-up"></i>
            +{{ userStats.activeGrowth }}% this week
          </div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon new">
          <i class="fas fa-user-plus"></i>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ userStats.newThisMonth.toLocaleString() }}</div>
          <div class="stat-label">New This Month</div>
          <div class="stat-change positive">
            <i class="fas fa-arrow-up"></i>
            +{{ userStats.newGrowth }}% vs last month
          </div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon suspended">
          <i class="fas fa-user-slash"></i>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ userStats.suspended.toLocaleString() }}</div>
          <div class="stat-label">Suspended Users</div>
          <div class="stat-change negative">
            <i class="fas fa-arrow-down"></i>
            -{{ userStats.suspendedChange }}% this week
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
    <div class="recent-activities">
      <div class="section-header">
        <h3>Recent User Activities</h3>
        <div class="header-actions">
          <select v-model="activityFilter" class="form-select form-select-sm">
            <option value="all">All Activities</option>
            <option value="login">Login Events</option>
            <option value="registration">Registrations</option>
            <option value="suspension">Suspensions</option>
            <option value="role_change">Role Changes</option>
          </select>
          <button @click="refreshActivities" class="btn btn-sm btn-outline-primary">
            <i class="fas fa-sync-alt"></i>
            Refresh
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
          <tbody>
            <tr v-for="activity in filteredActivities" :key="activity.id">
              <td>
                <div class="user-info">
                  <img :src="activity.user.avatar" :alt="activity.user.name" class="user-avatar">
                  <div>
                    <div class="user-name">{{ activity.user.name }}</div>
                    <div class="user-email">{{ activity.user.email }}</div>
                  </div>
                </div>
              </td>
              <td>
                <span class="activity-badge" :class="activity.type">
                  <i :class="activity.icon"></i>
                  {{ activity.activity }}
                </span>
              </td>
              <td>{{ activity.details }}</td>
              <td>
                <code>{{ activity.ipAddress }}</code>
              </td>
              <td>{{ formatDateTime(activity.timestamp) }}</td>
              <td>
                <div class="action-buttons">
                  <button @click="viewUserDetails(activity.user)" class="btn btn-sm btn-outline-primary">
                    <i class="fas fa-eye"></i>
                  </button>
                  <button @click="viewActivityDetails(activity)" class="btn btn-sm btn-outline-info">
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
import { ref, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
import UserSearchWidget from '@/components/super-admin/UserSearchWidget.vue'
import UserAnalyticsWidget from '@/components/super-admin/UserAnalyticsWidget.vue'
import UserDetailsCard from '@/components/super-admin/UserDetailsCard.vue'
import UserManagementCard from '@/components/super-admin/UserManagementCard.vue'
import BulkUserActions from '@/components/super-admin/BulkUserActions.vue'

const notificationStore = useNotificationStore()

// State
const selectedUser = ref(null)
const showCreateUser = ref(false)
const showBulkActions = ref(false)
const isCreatingUser = ref(false)
const activityFilter = ref('all')
const currentPage = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(250)

// User Statistics
const userStats = ref({
  total: 12847,
  totalGrowth: 5.2,
  active: 11234,
  activeGrowth: 3.8,
  newThisMonth: 892,
  newGrowth: 12.4,
  suspended: 45,
  suspendedChange: 8.2
})

// New User Form
const newUser = ref({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  role: '',
  status: 'active',
  sendWelcomeEmail: true
})

// Recent Activities
const recentActivities = ref([
  {
    id: 1,
    user: {
      name: 'John Smith',
      email: 'john.smith@example.com',
      avatar: 'https://ui-avatars.com/api/?name=John+Smith&background=667eea&color=fff'
    },
    activity: 'User Login',
    type: 'login',
    icon: 'fas fa-sign-in-alt',
    details: 'Successful login from Chrome browser',
    ipAddress: '192.168.1.100',
    timestamp: new Date('2024-01-10T10:30:00')
  },
  {
    id: 2,
    user: {
      name: 'Sarah Johnson',
      email: 'sarah.johnson@example.com',
      avatar: 'https://ui-avatars.com/api/?name=Sarah+Johnson&background=28a745&color=fff'
    },
    activity: 'Registration',
    type: 'registration',
    icon: 'fas fa-user-plus',
    details: 'New user registration completed',
    ipAddress: '203.0.113.45',
    timestamp: new Date('2024-01-10T09:45:00')
  },
  {
    id: 3,
    user: {
      name: 'Mike Wilson',
      email: 'mike.wilson@example.com',
      avatar: 'https://ui-avatars.com/api/?name=Mike+Wilson&background=ffc107&color=000'
    },
    activity: 'Role Change',
    type: 'role_change',
    icon: 'fas fa-user-cog',
    details: 'Role changed from Media Buyer to Agency',
    ipAddress: '198.51.100.23',
    timestamp: new Date('2024-01-10T08:20:00')
  },
  {
    id: 4,
    user: {
      name: 'Emily Davis',
      email: 'emily.davis@example.com',
      avatar: 'https://ui-avatars.com/api/?name=Emily+Davis&background=dc3545&color=fff'
    },
    activity: 'Account Suspended',
    type: 'suspension',
    icon: 'fas fa-user-slash',
    details: 'Account suspended due to policy violation',
    ipAddress: '172.16.0.15',
    timestamp: new Date('2024-01-10T07:15:00')
  },
  {
    id: 5,
    user: {
      name: 'David Brown',
      email: 'david.brown@example.com',
      avatar: 'https://ui-avatars.com/api/?name=David+Brown&background=17a2b8&color=fff'
    },
    activity: 'Password Reset',
    type: 'login',
    icon: 'fas fa-key',
    details: 'Password reset requested and completed',
    ipAddress: '10.0.0.50',
    timestamp: new Date('2024-01-10T06:30:00')
  }
])

// Computed
const filteredActivities = computed(() => {
  if (activityFilter.value === 'all') {
    return recentActivities.value
  }
  return recentActivities.value.filter(activity => activity.type === activityFilter.value)
})

const totalPages = computed(() => {
  return Math.ceil(totalItems.value / itemsPerPage.value)
})

const visiblePages = computed(() => {
  const pages = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
})

// Methods
const selectUser = (user) => {
  selectedUser.value = user
}

const handleUserUpdate = (updatedUser) => {
  selectedUser.value = updatedUser
  notificationStore.addNotification({
    type: 'success',
    message: 'User updated successfully'
  })
}

const createUser = async () => {
  isCreatingUser.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    notificationStore.addNotification({
      type: 'success',
      message: `User ${newUser.value.firstName} ${newUser.value.lastName} created successfully`
    })
    
    // Reset form
    newUser.value = {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      role: '',
      status: 'active',
      sendWelcomeEmail: true
    }
    
    showCreateUser.value = false
    
    // Update stats
    userStats.value.total++
    userStats.value.newThisMonth++
    
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Failed to create user'
    })
  } finally {
    isCreatingUser.value = false
  }
}

const exportUsers = () => {
  notificationStore.addNotification({
    type: 'info',
    message: 'Preparing user export...'
  })
  
  setTimeout(() => {
    notificationStore.addNotification({
      type: 'success',
      message: 'User data exported successfully'
    })
  }, 2000)
}

const refreshActivities = () => {
  notificationStore.addNotification({
    type: 'info',
    message: 'Refreshing user activities...'
  })
  
  setTimeout(() => {
    notificationStore.addNotification({
      type: 'success',
      message: 'Activities refreshed'
    })
  }, 1000)
}

const viewUserDetails = (user) => {
  selectedUser.value = user
  notificationStore.addNotification({
    type: 'info',
    message: `Viewing details for ${user.name}`
  })
}

const viewActivityDetails = (activity) => {
  notificationStore.addNotification({
    type: 'info',
    message: `Viewing activity details for ${activity.activity}`
  })
}

const changePage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

const formatDateTime = (date) => {
  return new Date(date).toLocaleString()
}

onMounted(() => {
  // Initialize component
})
</script>

<style scoped>
.user-management {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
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


