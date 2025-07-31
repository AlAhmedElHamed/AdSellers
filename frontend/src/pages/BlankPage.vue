<template>
  <div class="container-xxl flex-grow-1 container-p-y">
    <!-- Page Header -->
    <div class="row">
      <div class="col-12">
        <div class="card mb-6">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="mb-0">
              <i class="ti ti-file-plus me-2"></i>
              {{ $t('blank.pageTitle') }}
            </h5>
            <div class="card-header-elements">
              <span class="badge bg-label-primary">{{ $t('blank.template') }}</span>
            </div>
          </div>
          <div class="card-body">
            <div class="row">
              <div class="col-md-8">
                <h6 class="mb-3">{{ $t('blank.welcomeTitle') }}</h6>
                <p class="mb-4">{{ $t('blank.welcomeDescription') }}</p>
                
                <!-- Quick Start Guide -->
                <div class="alert alert-info d-flex align-items-start" role="alert">
                  <i class="ti ti-info-circle me-2 mt-1"></i>
                  <div>
                    <h6 class="alert-heading mb-2">{{ $t('blank.quickStartTitle') }}</h6>
                    <ul class="mb-0 ps-3">
                      <li>{{ $t('blank.quickStart1') }}</li>
                      <li>{{ $t('blank.quickStart2') }}</li>
                      <li>{{ $t('blank.quickStart3') }}</li>
                      <li>{{ $t('blank.quickStart4') }}</li>
                    </ul>
                  </div>
                </div>
              </div>
              <div class="col-md-4 text-center">
                <img
                  src="@/assets/img/coreui/illustrations/page-misc-blank.png"
                  alt="blank-page-illustration"
                  class="img-fluid"
                  style="max-width: 200px;" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Content Sections -->
    <div class="row">
      <!-- Basic Card -->
      <div class="col-md-6 col-lg-4 mb-6">
        <div class="card h-100">
          <div class="card-header">
            <h6 class="card-title mb-0">
              <i class="ti ti-layout-cards me-2"></i>
              {{ $t('blank.basicCard') }}
            </h6>
          </div>
          <div class="card-body">
            <p class="card-text">{{ $t('blank.basicCardDescription') }}</p>
            <button class="btn btn-primary btn-sm">
              <i class="ti ti-plus me-1"></i>
              {{ $t('common.addNew') }}
            </button>
          </div>
        </div>
      </div>

      <!-- Statistics Card -->
      <div class="col-md-6 col-lg-4 mb-6">
        <div class="card h-100">
          <div class="card-header d-flex align-items-center justify-content-between">
            <h6 class="card-title mb-0">
              <i class="ti ti-chart-bar me-2"></i>
              {{ $t('blank.statisticsCard') }}
            </h6>
            <div class="dropdown">
              <button class="btn btn-text-secondary rounded-pill btn-icon dropdown-toggle hide-arrow" data-bs-toggle="dropdown">
                <i class="ti ti-dots-vertical"></i>
              </button>
              <ul class="dropdown-menu dropdown-menu-end">
                <li><a class="dropdown-item" href="javascript:void(0);">{{ $t('common.view') }}</a></li>
                <li><a class="dropdown-item" href="javascript:void(0);">{{ $t('common.edit') }}</a></li>
                <li><a class="dropdown-item" href="javascript:void(0);">{{ $t('common.delete') }}</a></li>
              </ul>
            </div>
          </div>
          <div class="card-body">
            <div class="d-flex align-items-center mb-3">
              <div class="avatar me-3">
                <div class="avatar-initial bg-label-success rounded">
                  <i class="ti ti-trending-up"></i>
                </div>
              </div>
              <div>
                <h5 class="mb-0">1,234</h5>
                <small class="text-muted">{{ $t('blank.totalItems') }}</small>
              </div>
            </div>
            <div class="progress mb-3" style="height: 6px;">
              <div class="progress-bar bg-success" role="progressbar" style="width: 75%"></div>
            </div>
            <small class="text-success">
              <i class="ti ti-arrow-up me-1"></i>
              +12.5% {{ $t('blank.fromLastMonth') }}
            </small>
          </div>
        </div>
      </div>

      <!-- Action Card -->
      <div class="col-md-6 col-lg-4 mb-6">
        <div class="card h-100">
          <div class="card-header">
            <h6 class="card-title mb-0">
              <i class="ti ti-rocket me-2"></i>
              {{ $t('blank.actionCard') }}
            </h6>
          </div>
          <div class="card-body text-center">
            <div class="mb-4">
              <i class="ti ti-star text-warning" style="font-size: 3rem;"></i>
            </div>
            <h6 class="mb-2">{{ $t('blank.actionCardTitle') }}</h6>
            <p class="mb-4 text-muted">{{ $t('blank.actionCardDescription') }}</p>
            <div class="d-grid gap-2">
              <button class="btn btn-primary">
                <i class="ti ti-external-link me-1"></i>
                {{ $t('blank.getStarted') }}
              </button>
              <button class="btn btn-outline-secondary">
                <i class="ti ti-book me-1"></i>
                {{ $t('blank.learnMore') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Data Table Section -->
    <div class="row">
      <div class="col-12">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="mb-0">
              <i class="ti ti-table me-2"></i>
              {{ $t('blank.dataTable') }}
            </h5>
            <div class="card-header-elements">
              <button class="btn btn-primary btn-sm">
                <i class="ti ti-plus me-1"></i>
                {{ $t('common.addNew') }}
              </button>
            </div>
          </div>
          <div class="card-body">
            <div class="table-responsive">
              <table class="table table-hover">
                <thead>
                  <tr>
                    <th>{{ $t('blank.tableId') }}</th>
                    <th>{{ $t('blank.tableName') }}</th>
                    <th>{{ $t('blank.tableStatus') }}</th>
                    <th>{{ $t('blank.tableDate') }}</th>
                    <th>{{ $t('common.actions') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in sampleData" :key="item.id">
                    <td>{{ item.id }}</td>
                    <td>
                      <div class="d-flex align-items-center">
                        <div class="avatar avatar-sm me-3">
                          <div class="avatar-initial bg-label-primary rounded-circle">
                            {{ item.name.charAt(0) }}
                          </div>
                        </div>
                        {{ item.name }}
                      </div>
                    </td>
                    <td>
                      <span class="badge" :class="getStatusClass(item.status)">
                        {{ item.status }}
                      </span>
                    </td>
                    <td>{{ formatDate(item.date) }}</td>
                    <td>
                      <div class="dropdown">
                        <button class="btn btn-text-secondary rounded-pill btn-icon dropdown-toggle hide-arrow" data-bs-toggle="dropdown">
                          <i class="ti ti-dots-vertical"></i>
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end">
                          <li><a class="dropdown-item" href="javascript:void(0);">{{ $t('common.view') }}</a></li>
                          <li><a class="dropdown-item" href="javascript:void(0);">{{ $t('common.edit') }}</a></li>
                          <li><a class="dropdown-item" href="javascript:void(0);">{{ $t('common.delete') }}</a></li>
                        </ul>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

// Sample data for demonstration
const sampleData = ref([
  { id: 1, name: 'Sample Item 1', status: 'Active', date: new Date('2024-01-15') },
  { id: 2, name: 'Sample Item 2', status: 'Pending', date: new Date('2024-01-14') },
  { id: 3, name: 'Sample Item 3', status: 'Inactive', date: new Date('2024-01-13') },
  { id: 4, name: 'Sample Item 4', status: 'Active', date: new Date('2024-01-12') },
  { id: 5, name: 'Sample Item 5', status: 'Pending', date: new Date('2024-01-11') }
])

// Methods
const getStatusClass = (status: string) => {
  switch (status.toLowerCase()) {
    case 'active':
      return 'bg-label-success'
    case 'pending':
      return 'bg-label-warning'
    case 'inactive':
      return 'bg-label-secondary'
    default:
      return 'bg-label-primary'
  }
}

const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(date)
}

// Set page title
document.title = `${t('blank.pageTitle')} - AdSellers`
</script>

<style scoped>
.card {
  transition: all 0.3s ease;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.avatar-initial {
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
}

.progress {
  border-radius: 3px;
}

.table th {
  border-top: none;
  font-weight: 600;
  color: var(--bs-heading-color);
}

.btn-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .container-xxl {
    padding-left: 1rem;
    padding-right: 1rem;
  }
  
  .card-header-elements {
    margin-top: 0.5rem;
  }
  
  .table-responsive {
    font-size: 0.875rem;
  }
}
</style>


