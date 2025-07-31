<template>
  <div class="admin-dashboard-wrapper">
    <!-- Dashboard Header -->
    <div class="dashboard-header mb-4">
      <div class="d-flex justify-content-between align-items-center">
        <div>
          <h1 class="h2 mb-2 text-heading fw-bold">Admin Dashboard</h1>
          <p class="text-body mb-0">System administration and management</p>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-primary btn-sm">
            <i class="ti ti-settings me-1"></i>
            Settings
          </button>
          <button class="btn btn-primary btn-sm">
            <i class="ti ti-plus me-1"></i>
            Add User
          </button>
        </div>
      </div>
    </div>
    
    <!-- Admin Stats Cards -->
    <div class="row g-4 mb-4">
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-primary-subtle">
                <i class="ti ti-users text-primary"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">1,247</div>
                <div class="stats-label">Total Users</div>
                <div class="stats-change text-success">
                  <i class="ti ti-arrow-up"></i>
                  +8% from last month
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
                <i class="ti ti-activity text-success"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">98.5%</div>
                <div class="stats-label">System Uptime</div>
                <div class="stats-change text-success">
                  <i class="ti ti-arrow-up"></i>
                  +0.2% from last week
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
                <i class="ti ti-database text-warning"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">2.4 GB</div>
                <div class="stats-label">Database Size</div>
                <div class="stats-change text-info">
                  <i class="ti ti-arrow-up"></i>
                  +156 MB this week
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
              <div class="stats-icon bg-danger-subtle">
                <i class="ti ti-shield-check text-danger"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">3</div>
                <div class="stats-label">Security Alerts</div>
                <div class="stats-change text-warning">
                  <i class="ti ti-alert-triangle"></i>
                  Requires attention
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Admin Content -->
    <div class="row g-4">
      <div class="col-lg-8">
        <div class="card">
          <div class="card-header">
            <h5 class="card-title mb-0">System Overview</h5>
          </div>
          <div class="card-body">
            <p class="text-body">Comprehensive admin dashboard will be implemented here with:</p>
            <ul class="list-unstyled mt-3">
              <li class="mb-2"><i class="ti ti-check text-success me-2"></i>User management and permissions</li>
              <li class="mb-2"><i class="ti ti-check text-success me-2"></i>System monitoring and analytics</li>
              <li class="mb-2"><i class="ti ti-check text-success me-2"></i>Security and audit logs</li>
              <li class="mb-2"><i class="ti ti-check text-success me-2"></i>Configuration management</li>
              <li class="mb-2"><i class="ti ti-check text-success me-2"></i>Backup and maintenance tools</li>
            </ul>
          </div>
        </div>
      </div>
      
      <div class="col-lg-4">
        <div class="card">
          <div class="card-header">
            <h5 class="card-title mb-0">Quick Actions</h5>
          </div>
          <div class="card-body">
            <div class="d-grid gap-2">
              <button class="btn btn-outline-primary">
                <i class="ti ti-user-plus me-2"></i>
                Create New User
              </button>
              <button class="btn btn-outline-secondary">
                <i class="ti ti-database-export me-2"></i>
                Export Data
              </button>
              <button class="btn btn-outline-info">
                <i class="ti ti-refresh me-2"></i>
                System Backup
              </button>
              <button class="btn btn-outline-warning">
                <i class="ti ti-settings me-2"></i>
                System Settings
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Admin dashboard component
</script>

<style lang="scss" scoped>
.admin-dashboard-wrapper {
  // Clean, modern admin dashboard styling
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

// Cards
.card {
  border: 1px solid var(--bs-border-color);
  border-radius: var(--bs-border-radius-lg);
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  }
  
  .card-header {
    background: transparent;
    border-bottom: 1px solid var(--bs-border-color);
    padding: 1.5rem;
    
    .card-title {
      font-weight: 600;
      color: var(--bs-heading-color);
    }
  }
  
  .card-body {
    padding: 1.5rem;
  }
}

// Buttons
.btn {
  border-radius: var(--bs-border-radius);
  font-weight: 500;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
}

// List styling
.list-unstyled {
  li {
    display: flex;
    align-items: center;
    
    i {
      flex-shrink: 0;
    }
  }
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
}

// Dark theme support
:global(.theme-dark) {
  .stats-card,
  .card {
    background: var(--bs-dark);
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
.card {
  animation: slideUp 0.6s ease-out;
}

// Stagger animation for multiple cards
.stats-card:nth-child(1) { animation-delay: 0.1s; }
.stats-card:nth-child(2) { animation-delay: 0.2s; }
.stats-card:nth-child(3) { animation-delay: 0.3s; }
.stats-card:nth-child(4) { animation-delay: 0.4s; }
</style>


