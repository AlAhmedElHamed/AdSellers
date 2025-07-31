<template>
  <div class="ab-testing-dashboard">
    <!-- Page Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-1">A/B Testing Dashboard</h1>
        <p class="text-muted mb-0">Create, monitor, and analyze campaign A/B tests</p>
      </div>
      <div class="d-flex gap-2">
        <button 
          class="btn btn-outline-primary"
          @click="refreshData"
          :disabled="loading"
        >
          <i class="fas fa-sync-alt" :class="{ 'fa-spin': loading }"></i>
          Refresh
        </button>
        <button 
          class="btn btn-primary"
          @click="showCreateTestModal = true"
        >
          <i class="fas fa-plus"></i>
          Create A/B Test
        </button>
      </div>
    </div>

    <!-- Test Overview Stats -->
    <div class="row mb-4">
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0 me-3">
                <div class="bg-primary bg-opacity-10 p-3 rounded-3">
                  <i class="fas fa-flask text-primary fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1">
                <h6 class="text-muted mb-1">Active Tests</h6>
                <h3 class="mb-0">{{ stats.activeTests }}</h3>
                <small class="text-success">
                  <i class="fas fa-arrow-up"></i>
                  {{ stats.activeTestsGrowth }}% vs last month
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0 me-3">
                <div class="bg-success bg-opacity-10 p-3 rounded-3">
                  <i class="fas fa-trophy text-success fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1">
                <h6 class="text-muted mb-1">Completed Tests</h6>
                <h3 class="mb-0">{{ stats.completedTests }}</h3>
                <small class="text-info">
                  <i class="fas fa-check"></i>
                  {{ stats.significantResults }}% significant results
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0 me-3">
                <div class="bg-warning bg-opacity-10 p-3 rounded-3">
                  <i class="fas fa-chart-line text-warning fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1">
                <h6 class="text-muted mb-1">Avg Improvement</h6>
                <h3 class="mb-0">{{ stats.avgImprovement }}%</h3>
                <small class="text-success">
                  <i class="fas fa-arrow-up"></i>
                  Conversion rate lift
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0 me-3">
                <div class="bg-info bg-opacity-10 p-3 rounded-3">
                  <i class="fas fa-dollar-sign text-info fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1">
                <h6 class="text-muted mb-1">Revenue Impact</h6>
                <h3 class="mb-0">${{ formatCurrency(stats.revenueImpact) }}</h3>
                <small class="text-success">
                  <i class="fas fa-arrow-up"></i>
                  From winning variants
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Active Tests -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white">
            <div class="d-flex justify-content-between align-items-center">
              <h5 class="mb-0">
                <i class="fas fa-play me-2"></i>
                Active A/B Tests ({{ activeTests.length }})
              </h5>
              <div class="d-flex gap-2">
                <div class="input-group input-group-sm" style="width: 250px;">
                  <span class="input-group-text">
                    <i class="fas fa-search"></i>
                  </span>
                  <input 
                    type="text" 
                    class="form-control" 
                    placeholder="Search tests..."
                    v-model="searchQuery"
                  >
                </div>
              </div>
            </div>
          </div>
          <div class="card-body">
            <!-- Loading State -->
            <div v-if="loading" class="text-center py-4">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading tests...</span>
              </div>
            </div>

            <!-- Empty State -->
            <div v-else-if="activeTests.length === 0" class="text-center py-4">
              <div class="mb-3">
                <i class="fas fa-flask text-muted" style="font-size: 3rem;"></i>
              </div>
              <h5 class="text-muted">No active tests</h5>
              <p class="text-muted mb-3">Create your first A/B test to start optimizing campaigns</p>
              <button 
                class="btn btn-primary"
                @click="showCreateTestModal = true"
              >
                <i class="fas fa-plus"></i>
                Create A/B Test
              </button>
            </div>

            <!-- Active Tests List -->
            <div v-else class="row g-3">
              <div 
                v-for="test in filteredActiveTests" 
                :key="test.id"
                class="col-lg-6"
              >
                <div class="card border h-100">
                  <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-3">
                      <div>
                        <h6 class="mb-1">{{ test.name }}</h6>
                        <small class="text-muted">{{ test.campaignName }}</small>
                      </div>
                      <div class="dropdown">
                        <button 
                          class="btn btn-sm btn-outline-secondary dropdown-toggle"
                          type="button"
                          data-bs-toggle="dropdown"
                        >
                          <i class="fas fa-ellipsis-v"></i>
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end">
                          <li>
                            <a class="dropdown-item" href="#" @click.prevent="viewTestDetails(test)">
                              <i class="fas fa-eye me-2"></i>View Details
                            </a>
                          </li>
                          <li>
                            <a class="dropdown-item" href="#" @click.prevent="pauseTest(test)">
                              <i class="fas fa-pause me-2"></i>Pause Test
                            </a>
                          </li>
                          <li>
                            <a class="dropdown-item" href="#" @click.prevent="stopTest(test)">
                              <i class="fas fa-stop me-2"></i>Stop Test
                            </a>
                          </li>
                        </ul>
                      </div>
                    </div>

                    <!-- Test Progress -->
                    <div class="mb-3">
                      <div class="d-flex justify-content-between align-items-center mb-1">
                        <small class="text-muted">Progress</small>
                        <small class="text-muted">{{ test.progress }}%</small>
                      </div>
                      <div class="progress" style="height: 6px;">
                        <div 
                          class="progress-bar bg-primary"
                          :style="{ width: test.progress + '%' }"
                        ></div>
                      </div>
                    </div>

                    <!-- Variants Comparison -->
                    <div class="row g-2 mb-3">
                      <div class="col-6">
                        <div class="text-center p-2 bg-light rounded">
                          <div class="fw-bold text-primary">Variant A</div>
                          <div class="fs-5">{{ test.variantA.conversionRate.toFixed(2) }}%</div>
                          <small class="text-muted">{{ formatNumber(test.variantA.conversions) }} conversions</small>
                        </div>
                      </div>
                      <div class="col-6">
                        <div class="text-center p-2 bg-light rounded">
                          <div class="fw-bold text-success">Variant B</div>
                          <div class="fs-5">{{ test.variantB.conversionRate.toFixed(2) }}%</div>
                          <small class="text-muted">{{ formatNumber(test.variantB.conversions) }} conversions</small>
                        </div>
                      </div>
                    </div>

                    <!-- Test Stats -->
                    <div class="row g-2 text-center mb-3">
                      <div class="col-4">
                        <div class="fw-bold">{{ formatNumber(test.totalVisitors) }}</div>
                        <small class="text-muted">Visitors</small>
                      </div>
                      <div class="col-4">
                        <div class="fw-bold">{{ test.confidence.toFixed(1) }}%</div>
                        <small class="text-muted">Confidence</small>
                      </div>
                      <div class="col-4">
                        <div class="fw-bold">{{ test.daysRunning }}</div>
                        <small class="text-muted">Days</small>
                      </div>
                    </div>

                    <!-- Status and Actions -->
                    <div class="d-flex justify-content-between align-items-center">
                      <span 
                        class="badge"
                        :class="getTestStatusBadgeClass(test.status)"
                      >
                        {{ test.status }}
                      </span>
                      <div class="d-flex gap-1">
                        <button 
                          class="btn btn-sm btn-outline-primary"
                          @click="viewTestDetails(test)"
                        >
                          <i class="fas fa-chart-bar"></i>
                        </button>
                        <button 
                          v-if="test.confidence >= 95 && test.winner"
                          class="btn btn-sm btn-success"
                          @click="implementWinner(test)"
                        >
                          <i class="fas fa-trophy"></i>
                          Implement
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Completed Tests -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white">
            <h5 class="mb-0">
              <i class="fas fa-check-circle me-2"></i>
              Recently Completed Tests
            </h5>
          </div>
          <div class="card-body">
            <div class="table-responsive">
              <table class="table table-hover">
                <thead>
                  <tr>
                    <th>Test Name</th>
                    <th>Campaign</th>
                    <th>Duration</th>
                    <th>Visitors</th>
                    <th>Winner</th>
                    <th>Improvement</th>
                    <th>Confidence</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="test in completedTests" :key="test.id">
                    <td>
                      <div class="fw-bold">{{ test.name }}</div>
                      <small class="text-muted">{{ test.testType }}</small>
                    </td>
                    <td>{{ test.campaignName }}</td>
                    <td>{{ test.duration }} days</td>
                    <td>{{ formatNumber(test.totalVisitors) }}</td>
                    <td>
                      <span 
                        class="badge"
                        :class="test.winner === 'A' ? 'bg-primary' : 'bg-success'"
                      >
                        Variant {{ test.winner }}
                      </span>
                    </td>
                    <td>
                      <span 
                        :class="test.improvement > 0 ? 'text-success' : 'text-danger'"
                      >
                        {{ test.improvement > 0 ? '+' : '' }}{{ test.improvement.toFixed(2) }}%
                      </span>
                    </td>
                    <td>{{ test.confidence.toFixed(1) }}%</td>
                    <td>
                      <span 
                        class="badge"
                        :class="test.implemented ? 'bg-success' : 'bg-warning'"
                      >
                        {{ test.implemented ? 'Implemented' : 'Pending' }}
                      </span>
                    </td>
                    <td>
                      <div class="btn-group btn-group-sm">
                        <button 
                          class="btn btn-outline-primary"
                          @click="viewTestDetails(test)"
                        >
                          <i class="fas fa-eye"></i>
                        </button>
                        <button 
                          v-if="!test.implemented && test.winner"
                          class="btn btn-outline-success"
                          @click="implementWinner(test)"
                        >
                          <i class="fas fa-trophy"></i>
                        </button>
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

    <!-- Create Test Modal -->
    <CreateABTestModal
      v-if="showCreateTestModal"
      @close="showCreateTestModal = false"
      @created="onTestCreated"
    />

    <!-- Test Details Modal -->
    <ABTestDetailsModal
      v-if="showTestDetailsModal && selectedTest"
      :test="selectedTest"
      @close="showTestDetailsModal = false"
      @updated="refreshData"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import { campaignService } from '@/services/campaignService'

// Components
import CreateABTestModal from '@/components/campaigns/CreateABTestModal.vue'
import ABTestDetailsModal from '@/components/campaigns/ABTestDetailsModal.vue'

// Stores
const authStore = useAuthStore()
const notificationStore = useNotificationStore()

// Data
const loading = ref(false)
const searchQuery = ref('')
const showCreateTestModal = ref(false)
const showTestDetailsModal = ref(false)
const selectedTest = ref<any>(null)

const stats = ref({
  activeTests: 12,
  completedTests: 45,
  avgImprovement: 18.5,
  revenueImpact: 125000,
  activeTestsGrowth: 15,
  significantResults: 78
})

const activeTests = ref([
  {
    id: 1,
    name: 'Email Subject Line Test',
    campaignName: 'Summer Sale Campaign',
    testType: 'Email Subject',
    status: 'running',
    progress: 65,
    confidence: 87.5,
    daysRunning: 12,
    totalVisitors: 15420,
    variantA: {
      conversionRate: 3.2,
      conversions: 247
    },
    variantB: {
      conversionRate: 4.1,
      conversions: 316
    },
    winner: 'B'
  },
  {
    id: 2,
    name: 'Landing Page CTA Test',
    campaignName: 'Product Launch',
    testType: 'CTA Button',
    status: 'running',
    progress: 42,
    confidence: 72.1,
    daysRunning: 8,
    totalVisitors: 8930,
    variantA: {
      conversionRate: 2.8,
      conversions: 125
    },
    variantB: {
      conversionRate: 3.5,
      conversions: 156
    },
    winner: null
  }
])

const completedTests = ref([
  {
    id: 3,
    name: 'Ad Creative Test',
    campaignName: 'Brand Awareness',
    testType: 'Creative',
    duration: 21,
    totalVisitors: 25600,
    winner: 'B',
    improvement: 23.4,
    confidence: 98.2,
    implemented: true
  },
  {
    id: 4,
    name: 'Email Template Test',
    campaignName: 'Newsletter',
    testType: 'Template',
    duration: 14,
    totalVisitors: 12800,
    winner: 'A',
    improvement: -5.2,
    confidence: 89.1,
    implemented: false
  }
])

// Computed
const filteredActiveTests = computed(() => {
  if (!searchQuery.value) return activeTests.value
  
  return activeTests.value.filter(test =>
    test.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    test.campaignName.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

// Methods
const refreshData = async () => {
  if (!authStore.currentTeam) return

  loading.value = true
  try {
    // Load A/B test data
    const tests = await campaignService.getAbTests(authStore.currentTeam.id)
    // Update activeTests and completedTests with real data
    notificationStore.success('Data refreshed successfully')
  } catch (error) {
    notificationStore.error('Failed to refresh data')
    console.error('Failed to refresh data:', error)
  } finally {
    loading.value = false
  }
}

const viewTestDetails = (test: any) => {
  selectedTest.value = test
  showTestDetailsModal.value = true
}

const pauseTest = async (test: any) => {
  try {
    await campaignService.pauseAbTest(authStore.currentTeam!.id, test.id)
    test.status = 'paused'
    notificationStore.success(`${test.name} paused successfully`)
  } catch (error) {
    notificationStore.error('Failed to pause test')
  }
}

const stopTest = async (test: any) => {
  if (!confirm(`Are you sure you want to stop "${test.name}"?`)) return

  try {
    await campaignService.stopAbTest(authStore.currentTeam!.id, test.id)
    test.status = 'stopped'
    notificationStore.success(`${test.name} stopped successfully`)
  } catch (error) {
    notificationStore.error('Failed to stop test')
  }
}

const implementWinner = async (test: any) => {
  if (!confirm(`Implement winning variant ${test.winner} for "${test.name}"?`)) return

  try {
    await campaignService.implementAbTestWinner(authStore.currentTeam!.id, test.id, test.winner)
    test.implemented = true
    notificationStore.success(`Winner implemented for ${test.name}`)
  } catch (error) {
    notificationStore.error('Failed to implement winner')
  }
}

const onTestCreated = (test: any) => {
  activeTests.value.push(test)
  showCreateTestModal.value = false
  notificationStore.success(`A/B test "${test.name}" created successfully`)
}

// Utility functions
const formatNumber = (num: number) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

const getTestStatusBadgeClass = (status: string) => {
  const classes = {
    running: 'bg-success',
    paused: 'bg-warning',
    stopped: 'bg-danger',
    completed: 'bg-info',
    draft: 'bg-secondary'
  }
  return classes[status as keyof typeof classes] || 'bg-secondary'
}

// Lifecycle
onMounted(() => {
  refreshData()
})
</script>

<style scoped>
.ab-testing-dashboard {
  padding: 1.5rem;
}

.table th {
  border-top: none;
  font-weight: 600;
  color: #495057;
}

.badge {
  font-size: 0.75rem;
}

.btn-group-sm .btn {
  padding: 0.25rem 0.5rem;
}
</style>


