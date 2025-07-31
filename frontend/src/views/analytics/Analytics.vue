<template>
  <div class="analytics-dashboard-wrapper">
    <!-- Dashboard Header -->
    <div class="dashboard-header mb-4">
      <div class="d-flex justify-content-between align-items-center">
        <div>
          <h1 class="h2 mb-2 text-heading fw-bold">Analytics Dashboard</h1>
          <p class="text-body mb-0">Comprehensive analytics and insights</p>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary btn-sm">
            <i class="ti ti-download me-1"></i>
            Export
          </button>
          <button class="btn btn-primary btn-sm">
            <i class="ti ti-refresh me-1"></i>
            Refresh
          </button>
        </div>
      </div>
    </div>
    
    <!-- Analytics Stats Cards -->
    <div class="row g-4 mb-4">
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-primary-subtle">
                <i class="ti ti-eye text-primary"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">24,567</div>
                <div class="stats-label">Page Views</div>
                <div class="stats-change text-success">
                  <i class="ti ti-arrow-up"></i>
                  +12% from last week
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
                <i class="ti ti-users text-success"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">8,432</div>
                <div class="stats-label">Unique Visitors</div>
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
                <i class="ti ti-clock text-info"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">3m 42s</div>
                <div class="stats-label">Avg. Session</div>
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
                <i class="ti ti-percentage text-warning"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">68.5%</div>
                <div class="stats-label">Bounce Rate</div>
                <div class="stats-change text-success">
                  <i class="ti ti-arrow-down"></i>
                  -5% from last week
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Analytics Content -->
    <div class="row g-4">
      <div class="col-lg-8">
        <div class="card">
          <div class="card-header">
            <h5 class="card-title mb-0">Traffic Overview</h5>
          </div>
          <div class="card-body">
            <div class="chart-placeholder">
              <div class="text-center py-5">
                <i class="ti ti-chart-line display-4 text-muted mb-3"></i>
                <p class="text-body">Interactive charts and analytics will be implemented here</p>
                <small class="text-muted">Including traffic trends, user behavior, and conversion metrics</small>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-lg-4">
        <div class="card mb-4">
          <div class="card-header">
            <h5 class="card-title mb-0">Top Pages</h5>
          </div>
          <div class="card-body">
            <div class="top-pages-list">
              <div class="page-item d-flex justify-content-between align-items-center mb-3">
                <div>
                  <div class="page-title">Homepage</div>
                  <small class="text-muted">/</small>
                </div>
                <div class="text-end">
                  <div class="page-views">12,456</div>
                  <small class="text-success">+8%</small>
                </div>
              </div>
              <div class="page-item d-flex justify-content-between align-items-center mb-3">
                <div>
                  <div class="page-title">Dashboard</div>
                  <small class="text-muted">/dashboard</small>
                </div>
                <div class="text-end">
                  <div class="page-views">8,234</div>
                  <small class="text-success">+12%</small>
                </div>
              </div>
              <div class="page-item d-flex justify-content-between align-items-center mb-3">
                <div>
                  <div class="page-title">Analytics</div>
                  <small class="text-muted">/analytics</small>
                </div>
                <div class="text-end">
                  <div class="page-views">5,678</div>
                  <small class="text-warning">-2%</small>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="card">
          <div class="card-header">
            <h5 class="card-title mb-0">Quick Insights</h5>
          </div>
          <div class="card-body">
            <div class="insight-item mb-3">
              <div class="d-flex align-items-center">
                <i class="ti ti-trending-up text-success me-2"></i>
                <span class="text-body">Traffic increased by 15% this month</span>
              </div>
            </div>
            <div class="insight-item mb-3">
              <div class="d-flex align-items-center">
                <i class="ti ti-device-mobile text-info me-2"></i>
                <span class="text-body">Mobile traffic: 65% of total visits</span>
              </div>
            </div>
            <div class="insight-item mb-3">
              <div class="d-flex align-items-center">
                <i class="ti ti-clock text-warning me-2"></i>
                <span class="text-body">Peak hours: 2-4 PM daily</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Analytics component
</script>

<style lang="scss" scoped>
.analytics-dashboard-wrapper {
  // Clean, modern analytics dashboard styling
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

// Chart placeholder
.chart-placeholder {
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bs-gray-50);
  border-radius: var(--bs-border-radius);
  border: 2px dashed var(--bs-border-color);
}

// Top pages list
.top-pages-list {
  .page-item {
    padding: 0.75rem 0;
    border-bottom: 1px solid var(--bs-border-color);
    
    &:last-child {
      border-bottom: none;
    }
    
    .page-title {
      font-weight: 500;
      color: var(--bs-heading-color);
      margin-bottom: 0.25rem;
    }
    
    .page-views {
      font-weight: 600;
      color: var(--bs-heading-color);
    }
  }
}

// Insight items
.insight-item {
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--bs-border-color);
  
  &:last-child {
    border-bottom: none;
    margin-bottom: 0 !important;
  }
  
  i {
    flex-shrink: 0;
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
  
  .chart-placeholder {
    min-height: 200px;
  }
}

// Dark theme support
:global(.theme-dark) {
  .stats-card,
  .card {
    background: var(--bs-dark);
    border-color: var(--bs-border-color-dark);
  }
  
  .chart-placeholder {
    background: var(--bs-gray-800);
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


