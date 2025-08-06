<template>
  <div class="budget-utilization-card">
    <div class="card-header d-flex justify-content-between align-items-center">
      <h5 class="mb-0">Budget Utilization</h5>
      <div class="header-actions">
        <CDropdown variant="ghost" placement="bottom-end">
          <CDropdownToggle color="transparent" caret class="p-0">
            <CIcon icon="cilOptions" size="lg" />
          </CDropdownToggle>
          <CDropdownMenu>
            <CDropdownItem @click="refreshData"><CIcon icon="cilReload" /> Refresh Data</CDropdownItem>
            <CDropdownItem @click="exportData"><CIcon icon="cilCloudDownload" /> Export</CDropdownItem>
            <CDropdownItem @click="showSettings"><CIcon icon="cilSettings" /> Settings</CDropdownItem>
          </CDropdownMenu>
        </CDropdown>
      </div>
    </div>

    <div class="card-body">
      <!-- Budget Summary Section -->
      <div class="budget-summary mb-4">
        <div class="row">
          <div class="col-md-4">
            <div class="budget-metric">
              <div class="metric-label">Total Budget</div>
              <div class="metric-value">{{ formatCurrency(totalBudget) }}</div>
              <div class="metric-period">{{ budgetPeriod }}</div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="budget-metric">
              <div class="metric-label">Spent</div>
              <div class="metric-value">{{ formatCurrency(spentAmount) }}</div>
              <div class="metric-period">{{ formatPercentage(spentPercentage) }} of budget</div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="budget-metric">
              <div class="metric-label">Remaining</div>
              <div class="metric-value" :class="getRemainingClass()">{{ formatCurrency(remainingAmount) }}</div>
              <div class="metric-period">{{ daysRemaining }} days left</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Budget Progress Bar -->
      <div class="budget-progress mb-4">
        <div class="d-flex justify-content-between mb-1">
          <div>Budget Utilization</div>
          <div>{{ formatPercentage(spentPercentage) }}</div>
        </div>
        <CProgress class="progress-thin">
          <CProgressBar :value="spentPercentage" :color="getProgressColor()" />
        </CProgress>
        <div class="d-flex justify-content-between mt-1 small">
          <div>{{ formatDate(periodStartDate) }}</div>
          <div>{{ formatDate(periodEndDate) }}</div>
        </div>
      </div>

      <!-- Spend Rate Analysis -->
      <div class="spend-rate-analysis mb-4">
        <h6>Spend Rate Analysis</h6>
        <div class="d-flex justify-content-between align-items-center mb-2">
          <div>Daily Average Spend:</div>
          <div>{{ formatCurrency(dailyAverageSpend) }}</div>
        </div>
        <div class="d-flex justify-content-between align-items-center mb-2">
          <div>Ideal Daily Spend:</div>
          <div>{{ formatCurrency(idealDailySpend) }}</div>
        </div>
        <div class="d-flex justify-content-between align-items-center mb-2">
          <div>Spend Rate Status:</div>
          <div :class="getSpendRateStatusClass()">{{ spendRateStatus }}</div>
        </div>
        <div class="spend-rate-message mt-2 p-2" :class="getSpendRateMessageClass()">
          <CIcon :icon="getSpendRateIcon()" /> {{ spendRateMessage }}
        </div>
      </div>

      <!-- Budget Allocation -->
      <div class="budget-allocation">
        <h6>Budget Allocation by Platform</h6>
        <div class="platform-allocation" v-for="platform in platformAllocations" :key="platform.name">
          <div class="d-flex justify-content-between mb-1">
            <div>
              <CIcon :icon="getPlatformIcon(platform.name)" /> {{ platform.name }}
            </div>
            <div>{{ formatCurrency(platform.spent) }} / {{ formatCurrency(platform.allocated) }}</div>
          </div>
          <CProgress class="progress-thin mb-3">
            <CProgressBar :value="(platform.spent / platform.allocated) * 100" :color="getPlatformColor(platform.name)" />
          </CProgress>
        </div>
      </div>
    </div>

    <div class="card-footer">
      <div class="d-flex justify-content-between">
        <CButton color="primary" variant="ghost" size="sm" @click="showBudgetDetails">
          <CIcon icon="cilChart" /> View Detailed Report
        </CButton>
        <CButton color="primary" size="sm" @click="showBudgetAdjustment">
          <CIcon icon="cilPencil" /> Adjust Budget
        </CButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import {
  CButton,
  CDropdown,
  CDropdownToggle,
  CDropdownMenu,
  CDropdownItem,
  CProgress,
  CProgressBar,
  CIcon
} from '@coreui/vue'
import { cilOptions, cilReload, cilCloudDownload, cilSettings, cilChart, cilPencil,
         cilWarning, cilCheckCircle, cilXCircle, cilFacebook, cilGoogle, cilInstagram,
         cilTwitter, cilTiktok } from '@coreui/icons'
import { useDashboardApi, type BudgetUtilization } from '@/services/dashboardApiService'
import { useAuthStore } from '@/stores/auth'

// Composables
const authStore = useAuthStore()
const dashboardApi = useDashboardApi()

// State
const isLoading = ref(false)
const selectedTimeframe = ref('month')
const budgetData = ref<BudgetUtilization | null>(null)

// Computed properties based on real API data
const totalBudget = computed(() => budgetData.value?.totalBudget || 0)
const spentAmount = computed(() => budgetData.value?.spentBudget || 0)
const remainingAmount = computed(() => budgetData.value?.remainingBudget || 0)
const utilizationRate = computed(() => budgetData.value?.utilizationRate || 0)
const dailySpendRate = computed(() => budgetData.value?.dailySpendRate || 0)
const projectedSpend = computed(() => budgetData.value?.projectedSpend || 0)
const daysRemaining = computed(() => budgetData.value?.daysRemaining || 0)

// Mock data for display formatting
const budgetPeriod = ref('Current Period')
const periodStartDate = ref(new Date())
const periodEndDate = ref(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000))
const dailyAverageSpend = computed(() => dailySpendRate.value)
const idealDailySpend = computed(() => totalBudget.value / 30)
    
// Mock platform allocations (would come from API in real implementation)
const platformAllocations = ref([
  { name: 'Facebook', allocated: 20000, spent: 14200, color: 'primary' },
  { name: 'Google', allocated: 15000, spent: 10800, color: 'success' },
  { name: 'Instagram', allocated: 8000, spent: 5300, color: 'danger' },
  { name: 'Twitter', allocated: 4000, spent: 1500, color: 'info' },
  { name: 'TikTok', allocated: 3000, spent: 700, color: 'warning' }
])

// Computed properties
const spentPercentage = computed(() => utilizationRate.value)
    
    const spendRateStatus = computed(() => {
      const ratio = dailyAverageSpend.value / idealDailySpend.value
      if (ratio > 1.1) return 'Over Budget'
      if (ratio < 0.9) return 'Under Budget'
      return 'On Track'
    })
    
    const spendRateMessage = computed(() => {
      switch (spendRateStatus.value) {
        case 'Over Budget':
          return 'Your current spend rate will deplete your budget before the end of the period.'
        case 'Under Budget':
          return 'Your current spend rate is lower than planned. Consider optimizing or reallocating.'
        default:
          return 'Your spending is on track with the planned budget.'
      }
    })

// API Methods
const fetchBudgetData = async () => {
  try {
    isLoading.value = true
    const teamId = authStore.user?.teamId
    const data = await dashboardApi.getBudgetUtilization(selectedTimeframe.value, teamId)
    budgetData.value = data
  } catch (error) {
    console.error('Failed to fetch budget data:', error)
  } finally {
    isLoading.value = false
  }
}

// Methods
const refreshData = async () => {
  await fetchBudgetData()
}

    const exportData = () => {
      console.log('Exporting budget data...')
      // Implementation for exporting data
    }

    const showSettings = () => {
      console.log('Opening budget settings...')
      // Implementation for showing settings modal
    }

    const showBudgetDetails = () => {
      console.log('Showing detailed budget report...')
      // Implementation for showing detailed report
    }

    const showBudgetAdjustment = () => {
      console.log('Opening budget adjustment dialog...')
      // Implementation for budget adjustment
    }

    const formatCurrency = (value) => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(value)
    }

    const formatPercentage = (value) => {
      return new Intl.NumberFormat('en-US', {
        style: 'percent',
        minimumFractionDigits: 1,
        maximumFractionDigits: 1
      }).format(value / 100)
    }

    const formatDate = (date) => {
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric'
      }).format(date)
    }

    const getProgressColor = () => {
      if (spentPercentage.value > 90) return 'danger'
      if (spentPercentage.value > 75) return 'warning'
      return 'success'
    }

    const getRemainingClass = () => {
      if (remainingAmount.value < totalBudget.value * 0.1) return 'text-danger'
      if (remainingAmount.value < totalBudget.value * 0.25) return 'text-warning'
      return 'text-success'
    }

    const getSpendRateStatusClass = () => {
      switch (spendRateStatus.value) {
        case 'Over Budget': return 'text-danger'
        case 'Under Budget': return 'text-warning'
        default: return 'text-success'
      }
    }

    const getSpendRateMessageClass = () => {
      switch (spendRateStatus.value) {
        case 'Over Budget': return 'bg-danger-subtle text-danger'
        case 'Under Budget': return 'bg-warning-subtle text-warning'
        default: return 'bg-success-subtle text-success'
      }
    }

    const getSpendRateIcon = () => {
      switch (spendRateStatus.value) {
        case 'Over Budget': return cilWarning
        case 'Under Budget': return cilXCircle
        default: return cilCheckCircle
      }
    }

    const getPlatformIcon = (platform) => {
      switch (platform) {
        case 'Facebook': return cilFacebook
        case 'Google': return cilGoogle
        case 'Instagram': return cilInstagram
        case 'Twitter': return cilTwitter
        case 'TikTok': return cilTiktok
        default: return cilOptions
      }
    }

    const getPlatformColor = (platform) => {
      const platformData = platformAllocations.value.find(p => p.name === platform)
      return platformData ? platformData.color : 'primary'
    }

// Watchers
watch(selectedTimeframe, () => {
  fetchBudgetData()
})

// Lifecycle
onMounted(() => {
  fetchBudgetData()
})

    return {
      // Data
      totalBudget,
      spentAmount,
      budgetPeriod,
      periodStartDate,
      periodEndDate,
      daysRemaining,
      dailyAverageSpend,
      idealDailySpend,
      platformAllocations,
      
      // Computed
      spentPercentage,
      remainingAmount,
      spendRateStatus,
      spendRateMessage,
      
      // Methods
      refreshData,
      exportData,
      showSettings,
      showBudgetDetails,
      showBudgetAdjustment,
      formatCurrency,
      formatPercentage,
      formatDate,
      getProgressColor,
      getRemainingClass,
      getSpendRateStatusClass,
      getSpendRateMessageClass,
      getSpendRateIcon,
      getPlatformIcon,
      getPlatformColor,
      
      // Icons
      cilOptions,
      cilReload,
      cilCloudDownload,
      cilSettings,
      cilChart,
      cilPencil
    }
  }
}
</script>

<style scoped>
.budget-utilization-card {
  background-color: var(--cui-card-bg, #fff);
  border: 1px solid var(--cui-card-border-color, rgba(0, 0, 21, 0.125));
  border-radius: var(--cui-card-border-radius, 0.375rem);
  box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 21, 0.075);
}

.card-header {
  background-color: var(--cui-card-cap-bg, rgba(0, 0, 21, 0.03));
  border-bottom: 1px solid var(--cui-card-border-color, rgba(0, 0, 21, 0.125));
  padding: 0.75rem 1.25rem;
}

.card-body {
  padding: 1.25rem;
}

.card-footer {
  background-color: var(--cui-card-cap-bg, rgba(0, 0, 21, 0.03));
  border-top: 1px solid var(--cui-card-border-color, rgba(0, 0, 21, 0.125));
  padding: 0.75rem 1.25rem;
}

.budget-metric {
  text-align: center;
  padding: 0.5rem;
}

.metric-label {
  font-size: 0.875rem;
  color: var(--cui-text-muted, #8a93a2);
  margin-bottom: 0.25rem;
}

.metric-value {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.metric-period {
  font-size: 0.75rem;
  color: var(--cui-text-muted, #8a93a2);
}

.spend-rate-message {
  border-radius: 0.25rem;
  font-size: 0.875rem;
}

.platform-allocation {
  margin-bottom: 0.5rem;
}

.progress-thin {
  height: 0.25rem;
}
</style>


