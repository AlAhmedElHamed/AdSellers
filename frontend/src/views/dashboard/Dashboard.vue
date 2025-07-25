<template>
  <div class="dashboard-redirect">
    <!-- Loading State -->
    <div v-if="loading" class="d-flex justify-content-center align-items-center" style="min-height: 200px;">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <span class="ms-3">Redirecting to your dashboard...</span>
    </div>
    
    <!-- Error State -->
    <div v-else-if="error" class="alert alert-danger" role="alert">
      <h4 class="alert-heading">Access Error</h4>
      <p>{{ error }}</p>
      <hr>
      <p class="mb-0">
        <router-link to="/auth/login" class="btn btn-outline-danger">Return to Login</router-link>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getDefaultRoute } from '@/types/roles'

const router = useRouter()
const authStore = useAuthStore()
const loading = ref(true)
const error = ref('')

const redirectToRoleDashboard = async () => {
  try {
    // Check if user is authenticated
    if (!authStore.isAuthenticated) {
      await router.push('/auth/login')
      return
    }

    // Check if user has a role
    if (!authStore.userRole) {
      error.value = 'User role not found. Please contact support.'
      loading.value = false
      return
    }

    // Get the default route for the user's role
    const defaultRoute = getDefaultRoute(authStore.userRole)
    
    // Redirect to the appropriate dashboard
    if (defaultRoute !== '/dashboard') {
      await router.push(defaultRoute)
    } else {
      // Fallback for roles without specific dashboards
      error.value = 'Dashboard not available for your role. Please contact support.'
      loading.value = false
    }
  } catch (err) {
    console.error('Error redirecting to role dashboard:', err)
    error.value = 'Failed to load dashboard. Please try again.'
    loading.value = false
  }
}

onMounted(() => {
  redirectToRoleDashboard()
})
</script>

<style scoped>
.dashboard-redirect {
  padding: 2rem;
}
</style>
    <div class="row g-4 mb-4">
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-primary-subtle">
                <i class="ti ti-chart-line text-primary"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">$12,426</div>
                <div class="stats-label">Total Revenue</div>
                <div class="stats-change text-success">
                  <i class="ti ti-arrow-up"></i>
                  +12% from last month
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-success-subtle">
                <i class="ti ti-target text-success"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">1,426</div>
                <div class="stats-label">Active Campaigns</div>
                <div class="stats-change text-success">
                  <i class="ti ti-arrow-up"></i>
                  +8% from last week
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-info-subtle">
                <i class="ti ti-percentage text-info"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">89.2%</div>
                <div class="stats-label">Success Rate</div>
                <div class="stats-change text-warning">
                  <i class="ti ti-arrow-down"></i>
                  -2% from last week
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-warning-subtle">
                <i class="ti ti-clock text-warning"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">24</div>
                <div class="stats-label">Pending Reviews</div>
                <div class="stats-change text-muted">
                  <i class="ti ti-minus"></i>
                  No change
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Dashboard Content -->
    <div class="row g-4">
      <div class="col-lg-8">
        <div class="card">
          <div class="card-header">
            <h5 class="card-title mb-0">Campaign Performance</h5>
          </div>
          <div class="card-body">
            <div class="chart-placeholder">
              <div class="text-center py-5">
                <i class="ti ti-chart-bar display-4 text-muted mb-3"></i>
                <p class="text-body">Campaign performance charts will be displayed here</p>
                <small class="text-muted">Including revenue trends, conversion rates, and ROI metrics</small>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-lg-4">
        <div class="card mb-4">
          <div class="card-header">
            <h5 class="card-title mb-0">Quick Actions</h5>
          </div>
          <div class="card-body">
            <div class="d-grid gap-2">
              <button class="btn btn-primary">
                <i class="ti ti-plus me-2"></i>
                Create Campaign
              </button>
              <button class="btn btn-outline-secondary">
                <i class="ti ti-chart-bar me-2"></i>
                View Analytics
              </button>
              <button class="btn btn-outline-info">
                <i class="ti ti-settings me-2"></i>
                Manage Settings
              </button>
              <button class="btn btn-outline-warning">
                <i class="ti ti-help me-2"></i>
                Get Support
              </button>
            </div>
          </div>
        </div>
        
        <div class="card">
          <div class="card-header">
            <h5 class="card-title mb-0">Recent Activity</h5>
          </div>
          <div class="card-body">
            <div class="activity-timeline">
              <div class="activity-item d-flex align-items-start mb-3">
                <div class="activity-icon bg-success-subtle me-3">
                  <i class="ti ti-check text-success"></i>
                </div>
                <div class="flex-grow-1">
                  <div class="activity-title">Campaign "Summer Sale" approved</div>
                  <small class="text-muted">2 hours ago</small>
                </div>
              </div>
              <div class="activity-item d-flex align-items-start mb-3">
                <div class="activity-icon bg-info-subtle me-3">
                  <i class="ti ti-edit text-info"></i>
                </div>
                <div class="flex-grow-1">
                  <div class="activity-title">Updated targeting settings</div>
                  <small class="text-muted">4 hours ago</small>
                </div>
              </div>
              <div class="activity-item d-flex align-items-start mb-3">
                <div class="activity-icon bg-warning-subtle me-3">
                  <i class="ti ti-alert-triangle text-warning"></i>
                </div>
                <div class="flex-grow-1">
                  <div class="activity-title">Budget limit reached for "Holiday Promo"</div>
                  <small class="text-muted">6 hours ago</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

// Dashboard state
const isLoading = ref(false)

// Computed properties
const currentDate = computed(() => {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
})

// Methods
const refreshData = () => {
  isLoading.value = true
  // Simulate data refresh
  setTimeout(() => {
    isLoading.value = false
  }, 1000)
}

// Lifecycle
onMounted(() => {
  // Initialize dashboard data
})
</script>

<style lang="scss" scoped>
.dashboard-wrapper {
  // Clean, modern dashboard styling
}

.dashboard-header {
  .text-heading {
    color: var(--bs-heading-color);
  }
  
  .text-body {
    color: var(--bs-body-color);
    opacity: 0.8;
  }
}

// Stats Cards
.stats-card {
  border: 1px solid var(--bs-border-color);
  border-radius: var(--bs-border-radius-lg);
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  }
  
  .stats-icon {
    width: 48px;
    height: 48px;
    border-radius: var(--bs-border-radius);
    display: flex;
    align-items: center;
    justify-content: center;
    
    i {
      font-size: 1.5rem;
    }
  }
  
  .stats-number {
    font-size: 1.75rem;
    font-weight: 700;
    color: var(--bs-heading-color);
    line-height: 1.2;
    margin-bottom: 0.25rem;
  }
  
  .stats-label {
    font-size: 0.875rem;
    color: var(--bs-body-color);
    opacity: 0.8;
    margin-bottom: 0.5rem;
  }
  
  .stats-change {
    font-size: 0.75rem;
    font-weight: 500;
    
    i {
      font-size: 0.75rem;
      margin-right: 0.25rem;
    }
  }
}

// Quick Actions
.quick-action-card {
  display: flex;
  align-items: center;
  padding: 1.25rem;
  border: 1px solid var(--bs-border-color);
  border-radius: var(--bs-border-radius-lg);
  text-decoration: none;
  color: inherit;
  transition: all 0.3s ease;
  background: var(--bs-body-bg);
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
    border-color: var(--bs-primary);
    text-decoration: none;
    color: inherit;
    
    .quick-action-arrow {
      transform: translateX(4px);
    }
  }
  
  .quick-action-icon {
    width: 48px;
    height: 48px;
    border-radius: var(--bs-border-radius);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 1rem;
    
    i {
      font-size: 1.5rem;
    }
  }
  
  .quick-action-content {
    flex: 1;
    
    .quick-action-title {
      font-size: 1rem;
      font-weight: 600;
      color: var(--bs-heading-color);
      margin-bottom: 0.25rem;
    }
    
    .quick-action-desc {
      font-size: 0.875rem;
      color: var(--bs-body-color);
      opacity: 0.8;
      margin-bottom: 0;
      line-height: 1.4;
    }
  }
  
  .quick-action-arrow {
    color: var(--bs-body-color);
    opacity: 0.6;
    transition: all 0.3s ease;
    
    i {
      font-size: 1.25rem;
    }
  }
}

// Activity Timeline
.activity-timeline {
  .activity-item {
    display: flex;
    align-items: flex-start;
    margin-bottom: 1.5rem;
    
    &:last-child {
      margin-bottom: 0;
    }
    
    .activity-icon {
      width: 40px;
      height: 40px;
      border-radius: var(--bs-border-radius);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 1rem;
      flex-shrink: 0;
      
      i {
        font-size: 1.25rem;
      }
    }
    
    .activity-content {
      flex: 1;
      
      .activity-title {
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--bs-heading-color);
        margin-bottom: 0.25rem;
      }
      
      .activity-desc {
        font-size: 0.8125rem;
        color: var(--bs-body-color);
        opacity: 0.8;
        margin-bottom: 0.25rem;
        line-height: 1.4;
      }
    }
  }
}

// Chart Placeholder
.chart-placeholder {
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bs-gray-50);
  border-radius: var(--bs-border-radius);
  border: 2px dashed var(--bs-border-color);
}

// Responsive adjustments
@media (max-width: 767.98px) {
  .dashboard-header {
    .d-flex {
      flex-direction: column;
      align-items: flex-start !important;
      gap: 1rem;
    }
  }
  
  .stats-card {
    margin-bottom: 1rem;
  }
  
  .quick-action-card {
    .quick-action-content {
      .quick-action-desc {
        display: none;
      }
    }
  }
}

// Dark theme support
:global(.theme-dark) {
  .stats-card,
  .quick-action-card {
    background: var(--bs-dark);
    border-color: var(--bs-border-color-dark);
  }
  
  .chart-placeholder {
    background: var(--bs-gray-900);
    border-color: var(--bs-border-color-dark);
  }
}

// Animation for cards
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.stats-card,
.quick-action-card {
  animation: slideUp 0.6s ease-out;
}

// Stagger animation for multiple cards
.stats-card:nth-child(1) { animation-delay: 0.1s; }
.stats-card:nth-child(2) { animation-delay: 0.2s; }
.stats-card:nth-child(3) { animation-delay: 0.3s; }
.stats-card:nth-child(4) { animation-delay: 0.4s; }
</style>