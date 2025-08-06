<template>
  <div class="bulk-user-actions">
    <div class="widget-header">
      <h3 class="widget-title">
        <i class="fas fa-users-cog"></i>
        Bulk User Actions
      </h3>
      <div class="header-info">
        <span v-if="selectedUsers.length > 0" class="selected-count">
          {{ selectedUsers.length }} user(s) selected
        </span>
      </div>
    </div>

    <div class="widget-content">
      <!-- Quick Actions Bar -->
      <div class="quick-actions">
        <div class="action-group">
          <label class="form-label">Quick Actions:</label>
          <div class="action-buttons">
            <button 
              @click="selectAllUsers" 
              class="btn btn-sm btn-outline-primary"
              :disabled="isProcessing"
            >
              <i class="fas fa-check-square"></i>
              Select All
            </button>
            <button 
              @click="clearSelection" 
              class="btn btn-sm btn-outline-secondary"
              :disabled="selectedUsers.length === 0 || isProcessing"
            >
              <i class="fas fa-times"></i>
              Clear Selection
            </button>
            <button 
              @click="exportSelected" 
              class="btn btn-sm btn-outline-success"
              :disabled="selectedUsers.length === 0 || isProcessing"
            >
              <i class="fas fa-download"></i>
              Export Selected
            </button>
          </div>
        </div>
      </div>

      <!-- Bulk Actions Form -->
      <div class="bulk-actions-form">
        <div class="row">
          <!-- Action Type Selection -->
          <div class="col-md-4">
            <label class="form-label">Action Type</label>
            <select v-model="selectedAction" class="form-select" :disabled="isProcessing">
              <option value="">Select an action...</option>
              <option value="activate">Activate Users</option>
              <option value="deactivate">Deactivate Users</option>
              <option value="suspend">Suspend Users</option>
              <option value="delete">Delete Users</option>
              <option value="change_role">Change Role</option>
              <option value="send_email">Send Email</option>
              <option value="reset_password">Reset Passwords</option>
              <option value="export_data">Export User Data</option>
            </select>
          </div>

          <!-- Role Selection (for change_role action) -->
          <div v-if="selectedAction === 'change_role'" class="col-md-4">
            <label class="form-label">New Role</label>
            <select v-model="newRole" class="form-select" :disabled="isProcessing">
              <option value="">Select role...</option>
              <option value="super_admin">Super Admin</option>
              <option value="admin">Admin</option>
              <option value="agency">Agency</option>
              <option value="media_buyer">Media Buyer</option>
              <option value="tech_support">Tech Support</option>
            </select>
          </div>

          <!-- Email Template (for send_email action) -->
          <div v-if="selectedAction === 'send_email'" class="col-md-4">
            <label class="form-label">Email Template</label>
            <select v-model="emailTemplate" class="form-select" :disabled="isProcessing">
              <option value="">Select template...</option>
              <option value="welcome">Welcome Email</option>
              <option value="account_update">Account Update</option>
              <option value="security_alert">Security Alert</option>
              <option value="custom">Custom Message</option>
            </select>
          </div>

          <!-- Execute Button -->
          <div class="col-md-4 d-flex align-items-end">
            <button 
              @click="executeBulkAction" 
              class="btn btn-primary w-100"
              :disabled="!canExecuteAction || isProcessing"
            >
              <span v-if="isProcessing" class="spinner-border spinner-border-sm me-2"></span>
              <i v-else class="fas fa-play me-2"></i>
              {{ isProcessing ? 'Processing...' : 'Execute Action' }}
            </button>
          </div>
        </div>

        <!-- Custom Email Message -->
        <div v-if="selectedAction === 'send_email' && emailTemplate === 'custom'" class="custom-email-section">
          <div class="row">
            <div class="col-md-6">
              <label class="form-label">Email Subject</label>
              <input v-model="customEmail.subject" type="text" class="form-control" placeholder="Enter email subject">
            </div>
            <div class="col-md-6">
              <label class="form-label">Priority</label>
              <select v-model="customEmail.priority" class="form-select">
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div class="mt-3">
            <label class="form-label">Email Message</label>
            <textarea 
              v-model="customEmail.message" 
              class="form-control" 
              rows="4" 
              placeholder="Enter your custom message..."
            ></textarea>
          </div>
        </div>
      </div>

      <!-- User Selection Table -->
      <div class="user-selection-table">
        <div class="table-header">
          <h5>Select Users for Bulk Action</h5>
          <div class="search-filter">
            <input 
              v-model="searchQuery" 
              type="text" 
              class="form-control form-control-sm" 
              placeholder="Search users..."
            >
            <select v-model="roleFilter" class="form-select form-select-sm">
              <option value="">All Roles</option>
              <option value="super_admin">Super Admin</option>
              <option value="admin">Admin</option>
              <option value="agency">Agency</option>
              <option value="media_buyer">Media Buyer</option>
              <option value="tech_support">Tech Support</option>
            </select>
          </div>
        </div>

        <div class="table-responsive">
          <table class="table table-hover">
            <thead>
              <tr>
                <th>
                  <input 
                    type="checkbox" 
                    :checked="allFilteredUsersSelected" 
                    @change="toggleAllUsers"
                    class="form-check-input"
                  >
                </th>
                <th>User</th>
                <th>Role</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in filteredUsers" :key="user.id" :class="{ 'table-active': selectedUsers.includes(user.id) }">
                <td>
                  <input 
                    type="checkbox" 
                    :checked="selectedUsers.includes(user.id)"
                    @change="toggleUser(user.id)"
                    class="form-check-input"
                  >
                </td>
                <td>
                  <div class="user-info">
                    <img :src="user.avatar || '/default-avatar.png'" :alt="user.name" class="user-avatar">
                    <div class="user-details">
                      <div class="user-name">{{ user.name }}</div>
                      <div class="user-email">{{ user.email }}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="role-badge" :class="user.role">{{ formatRole(user.role) }}</span>
                </td>
                <td>
                  <span class="status-badge" :class="user.status">{{ formatStatus(user.status) }}</span>
                </td>
                <td>{{ formatDate(user.lastLogin) }}</td>
                <td>
                  <div class="action-buttons">
                    <button @click="viewUser(user)" class="btn btn-sm btn-outline-primary">
                      <i class="fas fa-eye"></i>
                    </button>
                    <button @click="editUser(user)" class="btn btn-sm btn-outline-warning">
                      <i class="fas fa-edit"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="pagination-container">
          <nav>
            <ul class="pagination pagination-sm">
              <li class="page-item" :class="{ disabled: currentPage === 1 }">
                <button @click="changePage(currentPage - 1)" class="page-link">Previous</button>
              </li>
              <li 
                v-for="page in visiblePages" 
                :key="page"
                class="page-item" 
                :class="{ active: page === currentPage }"
              >
                <button @click="changePage(page)" class="page-link">{{ page }}</button>
              </li>
              <li class="page-item" :class="{ disabled: currentPage === totalPages }">
                <button @click="changePage(currentPage + 1)" class="page-link">Next</button>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <!-- Progress Modal -->
      <div v-if="showProgressModal" class="modal-overlay">
        <div class="progress-modal">
          <div class="modal-header">
            <h5>Processing Bulk Action</h5>
          </div>
          <div class="modal-body">
            <div class="progress-info">
              <p>{{ progressMessage }}</p>
              <div class="progress">
                <div 
                  class="progress-bar" 
                  :style="{ width: progressPercentage + '%' }"
                  role="progressbar"
                ></div>
              </div>
              <div class="progress-stats">
                <span>{{ processedCount }} / {{ totalCount }} users processed</span>
                <span>{{ progressPercentage }}%</span>
              </div>
            </div>
            <div v-if="processingErrors.length > 0" class="error-list">
              <h6>Errors:</h6>
              <ul>
                <li v-for="error in processingErrors" :key="error.id" class="error-item">
                  {{ error.user }}: {{ error.message }}
                </li>
              </ul>
            </div>
          </div>
          <div class="modal-footer">
            <button 
              v-if="!isProcessing" 
              @click="closeProgressModal" 
              class="btn btn-primary"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

const notificationStore = useNotificationStore()

// State
const selectedUsers = ref([])
const selectedAction = ref('')
const newRole = ref('')
const emailTemplate = ref('')
const customEmail = ref({
  subject: '',
  message: '',
  priority: 'normal'
})
const searchQuery = ref('')
const roleFilter = ref('')
const currentPage = ref(1)
const itemsPerPage = ref(10)
const isProcessing = ref(false)
const showProgressModal = ref(false)
const progressMessage = ref('')
const processedCount = ref(0)
const totalCount = ref(0)
const processingErrors = ref([])

// Mock users data
const users = ref([
  {
    id: 1,
    name: 'John Doe',
    email: 'john.doe@example.com',
    role: 'admin',
    status: 'active',
    lastLogin: new Date('2024-01-10'),
    avatar: null
  },
  {
    id: 2,
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    role: 'media_buyer',
    status: 'active',
    lastLogin: new Date('2024-01-09'),
    avatar: null
  },
  {
    id: 3,
    name: 'Mike Johnson',
    email: 'mike.johnson@example.com',
    role: 'agency',
    status: 'inactive',
    lastLogin: new Date('2024-01-05'),
    avatar: null
  },
  {
    id: 4,
    name: 'Sarah Wilson',
    email: 'sarah.wilson@example.com',
    role: 'tech_support',
    status: 'active',
    lastLogin: new Date('2024-01-08'),
    avatar: null
  },
  {
    id: 5,
    name: 'Tom Brown',
    email: 'tom.brown@example.com',
    role: 'media_buyer',
    status: 'suspended',
    lastLogin: new Date('2024-01-01'),
    avatar: null
  }
])

// Computed properties
const filteredUsers = computed(() => {
  let filtered = users.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(user => 
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query)
    )
  }
  
  if (roleFilter.value) {
    filtered = filtered.filter(user => user.role === roleFilter.value)
  }
  
  return filtered
})

const totalPages = computed(() => Math.ceil(filteredUsers.value.length / itemsPerPage.value))

const visiblePages = computed(() => {
  const pages = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
})

const allFilteredUsersSelected = computed(() => {
  return filteredUsers.value.length > 0 && 
         filteredUsers.value.every(user => selectedUsers.value.includes(user.id))
})

const canExecuteAction = computed(() => {
  if (!selectedAction.value || selectedUsers.value.length === 0) return false
  
  if (selectedAction.value === 'change_role' && !newRole.value) return false
  if (selectedAction.value === 'send_email' && !emailTemplate.value) return false
  if (selectedAction.value === 'send_email' && emailTemplate.value === 'custom' && 
      (!customEmail.value.subject || !customEmail.value.message)) return false
  
  return true
})

const progressPercentage = computed(() => {
  if (totalCount.value === 0) return 0
  return Math.round((processedCount.value / totalCount.value) * 100)
})

// Methods
const selectAllUsers = () => {
  selectedUsers.value = users.value.map(user => user.id)
}

const clearSelection = () => {
  selectedUsers.value = []
}

const toggleAllUsers = () => {
  if (allFilteredUsersSelected.value) {
    selectedUsers.value = selectedUsers.value.filter(id => 
      !filteredUsers.value.some(user => user.id === id)
    )
  } else {
    const newSelections = filteredUsers.value
      .filter(user => !selectedUsers.value.includes(user.id))
      .map(user => user.id)
    selectedUsers.value = [...selectedUsers.value, ...newSelections]
  }
}

const toggleUser = (userId) => {
  const index = selectedUsers.value.indexOf(userId)
  if (index > -1) {
    selectedUsers.value.splice(index, 1)
  } else {
    selectedUsers.value.push(userId)
  }
}

const executeBulkAction = async () => {
  if (!canExecuteAction.value) return
  
  const actionText = getActionText(selectedAction.value)
  const confirmMessage = `Are you sure you want to ${actionText.toLowerCase()} ${selectedUsers.value.length} user(s)?`
  
  if (!confirm(confirmMessage)) return
  
  isProcessing.value = true
  showProgressModal.value = true
  processedCount.value = 0
  totalCount.value = selectedUsers.value.length
  processingErrors.value = []
  progressMessage.value = `${actionText}...`
  
  try {
    for (let i = 0; i < selectedUsers.value.length; i++) {
      const userId = selectedUsers.value[i]
      const user = users.value.find(u => u.id === userId)
      
      try {
        await processUserAction(user, selectedAction.value)
        processedCount.value++
      } catch (error) {
        processingErrors.value.push({
          id: userId,
          user: user.name,
          message: error.message
        })
      }
      
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 500))
    }
    
    const successCount = processedCount.value - processingErrors.value.length
    progressMessage.value = `Completed! ${successCount} users processed successfully.`
    
    if (processingErrors.value.length === 0) {
      notificationStore.addNotification({
        type: 'success',
        message: `${actionText} completed successfully for ${successCount} users`
      })
    } else {
      notificationStore.addNotification({
        type: 'warning',
        message: `${actionText} completed with ${processingErrors.value.length} errors`
      })
    }
    
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Bulk action failed'
    })
  } finally {
    isProcessing.value = false
  }
}

const processUserAction = async (user, action) => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 200))
  
  switch (action) {
    case 'activate':
      user.status = 'active'
      break
    case 'deactivate':
      user.status = 'inactive'
      break
    case 'suspend':
      user.status = 'suspended'
      break
    case 'delete':
      // In real implementation, this would delete the user
      break
    case 'change_role':
      user.role = newRole.value
      break
    case 'send_email':
      // Email sending logic
      break
    case 'reset_password':
      // Password reset logic
      break
    case 'export_data':
      // Data export logic
      break
  }
}

const getActionText = (action) => {
  const actions = {
    activate: 'Activate Users',
    deactivate: 'Deactivate Users',
    suspend: 'Suspend Users',
    delete: 'Delete Users',
    change_role: 'Change User Roles',
    send_email: 'Send Email',
    reset_password: 'Reset Passwords',
    export_data: 'Export User Data'
  }
  return actions[action] || 'Process Users'
}

const exportSelected = () => {
  const selectedUserData = users.value.filter(user => selectedUsers.value.includes(user.id))
  // Export logic here
  notificationStore.addNotification({
    type: 'info',
    message: `Exporting ${selectedUserData.length} users...`
  })
}

const viewUser = (user) => {
  // Navigate to user details
  console.log('View user:', user)
}

const editUser = (user) => {
  // Navigate to user edit
  console.log('Edit user:', user)
}

const closeProgressModal = () => {
  showProgressModal.value = false
  selectedUsers.value = []
  selectedAction.value = ''
  newRole.value = ''
  emailTemplate.value = ''
  customEmail.value = { subject: '', message: '', priority: 'normal' }
}

const changePage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

const formatRole = (role) => {
  return role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
}

const formatStatus = (status) => {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const formatDate = (date) => {
  if (!date) return 'Never'
  return new Date(date).toLocaleDateString()
}

onMounted(() => {
  // Initialize component
})
</script>

<style scoped>
.bulk-user-actions {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.widget-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.widget-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.widget-title i {
  margin-right: 0.5rem;
}

.selected-count {
  font-size: 0.875rem;
  background: rgba(255, 255, 255, 0.2);
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
}

.widget-content {
  padding: 1.5rem;
}

.quick-actions {
  margin-bottom: 2rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
}

.action-group {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.bulk-actions-form {
  margin-bottom: 2rem;
  padding: 1.5rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
}

.custom-email-section {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e9ecef;
}

.user-selection-table {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  overflow: hidden;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
}

.table-header h5 {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
}

.search-filter {
  display: flex;
  gap: 0.5rem;
}

.search-filter input,
.search-filter select {
  width: 150px;
}

.table {
  margin: 0;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

.user-name {
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.user-email {
  font-size: 0.875rem;
  color: #6c757d;
}

.role-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.role-badge.super_admin {
  background: #dc3545;
  color: white;
}

.role-badge.admin {
  background: #fd7e14;
  color: white;
}

.role-badge.agency {
  background: #6f42c1;
  color: white;
}

.role-badge.media_buyer {
  background: #20c997;
  color: white;
}

.role-badge.tech_support {
  background: #0dcaf0;
  color: white;
}

.status-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.status-badge.active {
  background: #d1edff;
  color: #0c63e4;
}

.status-badge.inactive {
  background: #f8f9fa;
  color: #6c757d;
}

.status-badge.suspended {
  background: #f8d7da;
  color: #721c24;
}

.pagination-container {
  padding: 1rem 1.5rem;
  border-top: 1px solid #e9ecef;
  background: #f8f9fa;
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

.progress-modal {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-header {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e9ecef;
}

.modal-header h5 {
  margin: 0;
  font-weight: 600;
}

.modal-body {
  padding: 1.5rem;
}

.progress-info {
  margin-bottom: 1rem;
}

.progress {
  height: 8px;
  margin: 1rem 0;
}

.progress-stats {
  display: flex;
  justify-content: space-between;
  font-size: 0.875rem;
  color: #6c757d;
}

.error-list {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e9ecef;
}

.error-list h6 {
  color: #dc3545;
  margin-bottom: 0.5rem;
}

.error-list ul {
  margin: 0;
  padding-left: 1rem;
}

.error-item {
  font-size: 0.875rem;
  color: #dc3545;
  margin-bottom: 0.25rem;
}

.modal-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid #e9ecef;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .table-header {
    flex-direction: column;
    gap: 1rem;
  }
  
  .search-filter {
    width: 100%;
  }
  
  .search-filter input,
  .search-filter select {
    width: 100%;
  }
  
  .action-group {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .bulk-actions-form .row {
    gap: 1rem;
  }
}
</style>


