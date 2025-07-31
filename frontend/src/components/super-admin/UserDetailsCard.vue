<template>
  <div class="user-details-card">
    <div class="card-header">
      <div class="header-left">
        <h3 class="card-title">
          <i class="fas fa-user-circle"></i>
          User Details
        </h3>
        <span v-if="user" class="user-id">ID: {{ user.id }}</span>
      </div>
      <div class="header-actions">
        <button @click="refreshUser" class="btn btn-sm btn-outline-primary" :disabled="isLoading">
          <i class="fas fa-sync-alt" :class="{ 'fa-spin': isLoading }"></i>
          Refresh
        </button>
        <button @click="editUser" class="btn btn-sm btn-primary">
          <i class="fas fa-edit"></i>
          Edit
        </button>
        <div class="dropdown">
          <button class="btn btn-sm btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown">
            <i class="fas fa-ellipsis-v"></i>
          </button>
          <ul class="dropdown-menu">
            <li><a @click="impersonateUser" class="dropdown-item" href="#"><i class="fas fa-user-secret"></i> Impersonate</a></li>
            <li><a @click="resetPassword" class="dropdown-item" href="#"><i class="fas fa-key"></i> Reset Password</a></li>
            <li><a @click="sendEmail" class="dropdown-item" href="#"><i class="fas fa-envelope"></i> Send Email</a></li>
            <li><hr class="dropdown-divider"></li>
            <li><a @click="suspendUser" class="dropdown-item text-danger" href="#"><i class="fas fa-ban"></i> Suspend User</a></li>
          </ul>
        </div>
      </div>
    </div>

    <div v-if="isLoading" class="loading-state">
      <div class="spinner-border" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p>Loading user details...</p>
    </div>

    <div v-else-if="user" class="card-content">
      <!-- User Profile Section -->
      <div class="profile-section">
        <div class="profile-header">
          <div class="avatar-container">
            <img :src="user.avatar || '/default-avatar.png'" :alt="user.name" class="user-avatar">
            <span class="status-badge" :class="user.status">{{ formatStatus(user.status) }}</span>
          </div>
          <div class="profile-info">
            <h4 class="user-name">{{ user.name }}</h4>
            <p class="user-email">{{ user.email }}</p>
            <div class="user-badges">
              <span class="role-badge" :class="user.role">{{ formatRole(user.role) }}</span>
              <span v-if="user.isVerified" class="verified-badge">
                <i class="fas fa-check-circle"></i>
                Verified
              </span>
              <span v-if="user.isTwoFactorEnabled" class="security-badge">
                <i class="fas fa-shield-alt"></i>
                2FA Enabled
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Stats -->
      <div class="stats-section">
        <div class="row">
          <div class="col-md-3">
            <div class="stat-card">
              <div class="stat-icon">
                <i class="fas fa-calendar-alt"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ formatDate(user.createdAt) }}</div>
                <div class="stat-label">Member Since</div>
              </div>
            </div>
          </div>
          <div class="col-md-3">
            <div class="stat-card">
              <div class="stat-icon">
                <i class="fas fa-clock"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ formatDate(user.lastLogin) }}</div>
                <div class="stat-label">Last Login</div>
              </div>
            </div>
          </div>
          <div class="col-md-3">
            <div class="stat-card">
              <div class="stat-icon">
                <i class="fas fa-chart-line"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ user.loginCount || 0 }}</div>
                <div class="stat-label">Total Logins</div>
              </div>
            </div>
          </div>
          <div class="col-md-3">
            <div class="stat-card">
              <div class="stat-icon">
                <i class="fas fa-dollar-sign"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">${{ user.totalSpent || 0 }}</div>
                <div class="stat-label">Total Spent</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Detailed Information Tabs -->
      <div class="details-tabs">
        <ul class="nav nav-tabs" role="tablist">
          <li class="nav-item" role="presentation">
            <button 
              class="nav-link" 
              :class="{ active: activeTab === 'profile' }"
              @click="activeTab = 'profile'"
            >
              <i class="fas fa-user"></i>
              Profile
            </button>
          </li>
          <li class="nav-item" role="presentation">
            <button 
              class="nav-link" 
              :class="{ active: activeTab === 'permissions' }"
              @click="activeTab = 'permissions'"
            >
              <i class="fas fa-shield-alt"></i>
              Permissions
            </button>
          </li>
          <li class="nav-item" role="presentation">
            <button 
              class="nav-link" 
              :class="{ active: activeTab === 'activity' }"
              @click="activeTab = 'activity'"
            >
              <i class="fas fa-history"></i>
              Activity
            </button>
          </li>
          <li class="nav-item" role="presentation">
            <button 
              class="nav-link" 
              :class="{ active: activeTab === 'billing' }"
              @click="activeTab = 'billing'"
            >
              <i class="fas fa-credit-card"></i>
              Billing
            </button>
          </li>
        </ul>

        <div class="tab-content">
          <!-- Profile Tab -->
          <div v-if="activeTab === 'profile'" class="tab-pane">
            <div class="row">
              <div class="col-md-6">
                <div class="info-group">
                  <label>Full Name</label>
                  <p>{{ user.name }}</p>
                </div>
                <div class="info-group">
                  <label>Email Address</label>
                  <p>{{ user.email }}</p>
                </div>
                <div class="info-group">
                  <label>Phone Number</label>
                  <p>{{ user.phone || 'Not provided' }}</p>
                </div>
                <div class="info-group">
                  <label>Company</label>
                  <p>{{ user.company || 'Not provided' }}</p>
                </div>
              </div>
              <div class="col-md-6">
                <div class="info-group">
                  <label>Time Zone</label>
                  <p>{{ user.timezone || 'UTC' }}</p>
                </div>
                <div class="info-group">
                  <label>Language</label>
                  <p>{{ user.language || 'English' }}</p>
                </div>
                <div class="info-group">
                  <label>Account Type</label>
                  <p>{{ user.accountType || 'Standard' }}</p>
                </div>
                <div class="info-group">
                  <label>Subscription Plan</label>
                  <p>{{ user.subscriptionPlan || 'Free' }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Permissions Tab -->
          <div v-if="activeTab === 'permissions'" class="tab-pane">
            <div class="permissions-grid">
              <div v-for="permission in user.permissions" :key="permission.id" class="permission-item">
                <div class="permission-info">
                  <h6>{{ permission.name }}</h6>
                  <p>{{ permission.description }}</p>
                </div>
                <div class="permission-status">
                  <span class="badge" :class="permission.granted ? 'bg-success' : 'bg-secondary'">
                    {{ permission.granted ? 'Granted' : 'Denied' }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Activity Tab -->
          <div v-if="activeTab === 'activity'" class="tab-pane">
            <div class="activity-timeline">
              <div v-for="activity in user.recentActivity" :key="activity.id" class="activity-item">
                <div class="activity-icon" :class="activity.type">
                  <i :class="getActivityIcon(activity.type)"></i>
                </div>
                <div class="activity-content">
                  <div class="activity-title">{{ activity.title }}</div>
                  <div class="activity-description">{{ activity.description }}</div>
                  <div class="activity-time">{{ formatDateTime(activity.timestamp) }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Billing Tab -->
          <div v-if="activeTab === 'billing'" class="tab-pane">
            <div class="billing-info">
              <div class="row">
                <div class="col-md-6">
                  <div class="billing-card">
                    <h6>Current Plan</h6>
                    <div class="plan-info">
                      <div class="plan-name">{{ user.billing?.currentPlan || 'Free' }}</div>
                      <div class="plan-price">${{ user.billing?.monthlyAmount || 0 }}/month</div>
                    </div>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="billing-card">
                    <h6>Next Billing Date</h6>
                    <div class="billing-date">{{ formatDate(user.billing?.nextBillingDate) }}</div>
                  </div>
                </div>
              </div>
              
              <div class="payment-methods">
                <h6>Payment Methods</h6>
                <div v-for="method in user.billing?.paymentMethods" :key="method.id" class="payment-method">
                  <div class="method-info">
                    <i :class="getPaymentIcon(method.type)"></i>
                    <span>**** **** **** {{ method.last4 }}</span>
                    <span class="method-type">{{ method.type }}</span>
                  </div>
                  <span v-if="method.isDefault" class="badge bg-primary">Default</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="no-user-state">
      <i class="fas fa-user-slash fa-3x"></i>
      <h4>No User Selected</h4>
      <p>Select a user to view their details.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

const props = defineProps({
  userId: {
    type: [String, Number],
    default: null
  }
})

const emit = defineEmits(['edit-user', 'user-updated'])

const notificationStore = useNotificationStore()

// State
const user = ref(null)
const isLoading = ref(false)
const activeTab = ref('profile')

// Methods
const loadUser = async (userId) => {
  if (!userId) {
    user.value = null
    return
  }

  isLoading.value = true
  
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Mock user data
    user.value = {
      id: userId,
      name: 'John Doe',
      email: 'john.doe@example.com',
      phone: '+1 (555) 123-4567',
      company: 'Acme Corp',
      role: 'admin',
      status: 'active',
      avatar: null,
      isVerified: true,
      isTwoFactorEnabled: true,
      createdAt: new Date('2023-01-15'),
      lastLogin: new Date('2024-01-10'),
      loginCount: 247,
      totalSpent: 2450,
      timezone: 'America/New_York',
      language: 'English',
      accountType: 'Premium',
      subscriptionPlan: 'Pro',
      permissions: [
        { id: 1, name: 'User Management', description: 'Create, edit, and delete users', granted: true },
        { id: 2, name: 'Campaign Management', description: 'Manage advertising campaigns', granted: true },
        { id: 3, name: 'Billing Access', description: 'View and manage billing information', granted: false },
        { id: 4, name: 'System Configuration', description: 'Modify system settings', granted: false }
      ],
      recentActivity: [
        { id: 1, type: 'login', title: 'User Login', description: 'Logged in from Chrome on Windows', timestamp: new Date('2024-01-10T09:30:00') },
        { id: 2, type: 'update', title: 'Profile Updated', description: 'Changed profile picture', timestamp: new Date('2024-01-09T14:15:00') },
        { id: 3, type: 'campaign', title: 'Campaign Created', description: 'Created new Facebook campaign', timestamp: new Date('2024-01-08T11:20:00') },
        { id: 4, type: 'payment', title: 'Payment Processed', description: 'Monthly subscription payment', timestamp: new Date('2024-01-01T00:00:00') }
      ],
      billing: {
        currentPlan: 'Pro',
        monthlyAmount: 99,
        nextBillingDate: new Date('2024-02-01'),
        paymentMethods: [
          { id: 1, type: 'visa', last4: '4242', isDefault: true },
          { id: 2, type: 'mastercard', last4: '5555', isDefault: false }
        ]
      }
    }
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Failed to load user details'
    })
  } finally {
    isLoading.value = false
  }
}

const refreshUser = () => {
  if (props.userId) {
    loadUser(props.userId)
  }
}

const editUser = () => {
  emit('edit-user', user.value)
}

const impersonateUser = () => {
  notificationStore.addNotification({
    type: 'info',
    message: `Impersonating user: ${user.value.name}`
  })
}

const resetPassword = () => {
  notificationStore.addNotification({
    type: 'success',
    message: 'Password reset email sent'
  })
}

const sendEmail = () => {
  notificationStore.addNotification({
    type: 'info',
    message: 'Opening email composer...'
  })
}

const suspendUser = () => {
  if (confirm(`Are you sure you want to suspend ${user.value.name}?`)) {
    user.value.status = 'suspended'
    notificationStore.addNotification({
      type: 'warning',
      message: `User ${user.value.name} has been suspended`
    })
    emit('user-updated', user.value)
  }
}

// Utility functions
const formatStatus = (status) => {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const formatRole = (role) => {
  return role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
}

const formatDate = (date) => {
  if (!date) return 'Never'
  return new Date(date).toLocaleDateString()
}

const formatDateTime = (date) => {
  if (!date) return 'Never'
  return new Date(date).toLocaleString()
}

const getActivityIcon = (type) => {
  const icons = {
    login: 'fas fa-sign-in-alt',
    update: 'fas fa-edit',
    campaign: 'fas fa-bullhorn',
    payment: 'fas fa-credit-card',
    security: 'fas fa-shield-alt'
  }
  return icons[type] || 'fas fa-info-circle'
}

const getPaymentIcon = (type) => {
  const icons = {
    visa: 'fab fa-cc-visa',
    mastercard: 'fab fa-cc-mastercard',
    amex: 'fab fa-cc-amex',
    paypal: 'fab fa-cc-paypal'
  }
  return icons[type] || 'fas fa-credit-card'
}

// Watch for userId changes
watch(() => props.userId, (newUserId) => {
  loadUser(newUserId)
}, { immediate: true })

onMounted(() => {
  if (props.userId) {
    loadUser(props.userId)
  }
})
</script>

<style scoped>
.user-details-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e9ecef;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.card-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.card-title i {
  margin-right: 0.5rem;
}

.user-id {
  font-size: 0.875rem;
  opacity: 0.8;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.card-content {
  padding: 1.5rem;
}

.profile-section {
  margin-bottom: 2rem;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.avatar-container {
  position: relative;
}

.user-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid #f8f9fa;
}

.status-badge {
  position: absolute;
  bottom: 0;
  right: 0;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.status-badge.active {
  background: #28a745;
  color: white;
}

.status-badge.inactive {
  background: #6c757d;
  color: white;
}

.status-badge.suspended {
  background: #dc3545;
  color: white;
}

.user-name {
  margin: 0 0 0.5rem 0;
  font-size: 1.5rem;
  font-weight: 600;
}

.user-email {
  margin: 0 0 1rem 0;
  color: #6c757d;
}

.user-badges {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.role-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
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

.verified-badge,
.security-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  background: #28a745;
  color: white;
}

.security-badge {
  background: #0d6efd;
}

.stats-section {
  margin-bottom: 2rem;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
  gap: 1rem;
}

.stat-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e9ecef;
  border-radius: 50%;
  color: #495057;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.stat-label {
  font-size: 0.875rem;
  color: #6c757d;
}

.details-tabs {
  margin-top: 2rem;
}

.nav-tabs {
  border-bottom: 2px solid #e9ecef;
}

.nav-link {
  border: none;
  color: #6c757d;
  padding: 1rem 1.5rem;
  font-weight: 500;
}

.nav-link.active {
  color: #0d6efd;
  border-bottom: 2px solid #0d6efd;
  background: none;
}

.nav-link i {
  margin-right: 0.5rem;
}

.tab-content {
  padding: 2rem 0;
}

.info-group {
  margin-bottom: 1.5rem;
}

.info-group label {
  font-weight: 600;
  color: #495057;
  margin-bottom: 0.5rem;
  display: block;
}

.info-group p {
  margin: 0;
  color: #6c757d;
}

.permissions-grid {
  display: grid;
  gap: 1rem;
}

.permission-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
}

.permission-info h6 {
  margin: 0 0 0.25rem 0;
  font-weight: 600;
}

.permission-info p {
  margin: 0;
  font-size: 0.875rem;
  color: #6c757d;
}

.activity-timeline {
  position: relative;
}

.activity-item {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  position: relative;
}

.activity-item:not(:last-child)::after {
  content: '';
  position: absolute;
  left: 20px;
  top: 40px;
  bottom: -24px;
  width: 2px;
  background: #e9ecef;
}

.activity-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.activity-icon.login {
  background: #28a745;
}

.activity-icon.update {
  background: #ffc107;
}

.activity-icon.campaign {
  background: #0d6efd;
}

.activity-icon.payment {
  background: #20c997;
}

.activity-title {
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.activity-description {
  color: #6c757d;
  font-size: 0.875rem;
  margin-bottom: 0.25rem;
}

.activity-time {
  font-size: 0.75rem;
  color: #adb5bd;
}

.billing-info {
  display: grid;
  gap: 2rem;
}

.billing-card {
  padding: 1.5rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
}

.billing-card h6 {
  margin: 0 0 1rem 0;
  color: #495057;
}

.plan-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.plan-name {
  font-size: 1.25rem;
  font-weight: 600;
}

.plan-price {
  font-size: 1.125rem;
  color: #28a745;
  font-weight: 600;
}

.billing-date {
  font-size: 1.125rem;
  font-weight: 600;
}

.payment-methods {
  margin-top: 2rem;
}

.payment-methods h6 {
  margin-bottom: 1rem;
}

.payment-method {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  margin-bottom: 0.5rem;
}

.method-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.method-type {
  text-transform: uppercase;
  font-size: 0.875rem;
  color: #6c757d;
}

.loading-state,
.no-user-state {
  text-align: center;
  padding: 3rem 1.5rem;
  color: #6c757d;
}

.loading-state .spinner-border,
.no-user-state i {
  margin-bottom: 1rem;
}

.no-user-state i {
  opacity: 0.5;
}

@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    gap: 1rem;
  }
  
  .profile-header {
    flex-direction: column;
    text-align: center;
  }
  
  .user-badges {
    justify-content: center;
  }
  
  .nav-tabs {
    flex-wrap: wrap;
  }
  
  .nav-link {
    padding: 0.75rem 1rem;
  }
}
</style>


