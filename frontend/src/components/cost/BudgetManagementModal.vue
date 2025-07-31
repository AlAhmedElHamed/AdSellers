<template>
  <div class="modal fade show" style="display: block" tabindex="-1">
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">
            <i class="fas fa-cog"></i>
            {{ $t('cost.budget.title') }}
          </h5>
          <button type="button" class="btn-close" @click="$emit('close')"></button>
        </div>
        
        <div class="modal-body">
          <!-- Loading State -->
          <div v-if="loading" class="text-center py-4">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">{{ $t('common.loading') }}</span>
            </div>
          </div>
          
          <!-- Error State -->
          <div v-else-if="error" class="alert alert-danger">
            <i class="fas fa-exclamation-triangle"></i>
            {{ error }}
          </div>
          
          <!-- Budget Management Form -->
          <div v-else>
            <!-- Current Tier Info -->
            <div class="tier-info mb-4">
              <div class="card">
                <div class="card-body">
                  <h6 class="card-title">
                    <i class="fas fa-crown"></i>
                    {{ $t('cost.budget.currentTier') }}
                  </h6>
                  <div class="tier-details">
                    <span class="tier-badge" :class="getTierClass(currentLimits.tier)">
                      {{ currentLimits.tier.toUpperCase() }}
                    </span>
                    <div class="tier-limits">
                      <div class="limit-item">
                        <span class="limit-label">{{ $t('cost.budget.dailyLimit') }}:</span>
                        <span class="limit-value">${{ currentLimits.daily.toFixed(2) }}</span>
                      </div>
                      <div class="limit-item">
                        <span class="limit-label">{{ $t('cost.budget.monthlyLimit') }}:</span>
                        <span class="limit-value">${{ currentLimits.monthly.toFixed(2) }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Budget Settings Form -->
            <form @submit.prevent="saveBudgetLimits">
              <div class="row">
                <!-- Daily Budget -->
                <div class="col-md-6 mb-3">
                  <label for="dailyBudget" class="form-label">
                    <i class="fas fa-calendar-day"></i>
                    {{ $t('cost.budget.dailyBudget') }}
                  </label>
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <input
                      id="dailyBudget"
                      v-model.number="budgetForm.daily"
                      type="number"
                      step="0.01"
                      min="0"
                      :max="currentLimits.daily"
                      class="form-control"
                      :placeholder="$t('cost.budget.dailyPlaceholder')"
                      required
                    >
                  </div>
                  <div class="form-text">
                    {{ $t('cost.budget.maxAllowed') }}: ${{ currentLimits.daily.toFixed(2) }}
                  </div>
                </div>
                
                <!-- Weekly Budget -->
                <div class="col-md-6 mb-3">
                  <label for="weeklyBudget" class="form-label">
                    <i class="fas fa-calendar-week"></i>
                    {{ $t('cost.budget.weeklyBudget') }}
                  </label>
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <input
                      id="weeklyBudget"
                      v-model.number="budgetForm.weekly"
                      type="number"
                      step="0.01"
                      min="0"
                      :max="currentLimits.weekly"
                      class="form-control"
                      :placeholder="$t('cost.budget.weeklyPlaceholder')"
                      required
                    >
                  </div>
                  <div class="form-text">
                    {{ $t('cost.budget.maxAllowed') }}: ${{ currentLimits.weekly.toFixed(2) }}
                  </div>
                </div>
                
                <!-- Monthly Budget -->
                <div class="col-md-6 mb-3">
                  <label for="monthlyBudget" class="form-label">
                    <i class="fas fa-calendar-alt"></i>
                    {{ $t('cost.budget.monthlyBudget') }}
                  </label>
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <input
                      id="monthlyBudget"
                      v-model.number="budgetForm.monthly"
                      type="number"
                      step="0.01"
                      min="0"
                      :max="currentLimits.monthly"
                      class="form-control"
                      :placeholder="$t('cost.budget.monthlyPlaceholder')"
                      required
                    >
                  </div>
                  <div class="form-text">
                    {{ $t('cost.budget.maxAllowed') }}: ${{ currentLimits.monthly.toFixed(2) }}
                  </div>
                </div>
                
                <!-- Alert Threshold -->
                <div class="col-md-6 mb-3">
                  <label for="alertThreshold" class="form-label">
                    <i class="fas fa-bell"></i>
                    {{ $t('cost.budget.alertThreshold') }}
                  </label>
                  <div class="input-group">
                    <input
                      id="alertThreshold"
                      v-model.number="budgetForm.alertThreshold"
                      type="number"
                      step="1"
                      min="50"
                      max="95"
                      class="form-control"
                      :placeholder="$t('cost.budget.thresholdPlaceholder')"
                      required
                    >
                    <span class="input-group-text">%</span>
                  </div>
                  <div class="form-text">
                    {{ $t('cost.budget.thresholdHelp') }}
                  </div>
                </div>
              </div>
              
              <!-- Alert Settings -->
              <div class="alert-settings mb-4">
                <h6 class="mb-3">
                  <i class="fas fa-bell"></i>
                  {{ $t('cost.budget.alertSettings') }}
                </h6>
                
                <div class="form-check mb-2">
                  <input
                    id="emailAlerts"
                    v-model="budgetForm.emailAlerts"
                    class="form-check-input"
                    type="checkbox"
                  >
                  <label class="form-check-label" for="emailAlerts">
                    {{ $t('cost.budget.emailAlerts') }}
                  </label>
                </div>
                
                <div class="form-check mb-2">
                  <input
                    id="pushAlerts"
                    v-model="budgetForm.pushAlerts"
                    class="form-check-input"
                    type="checkbox"
                  >
                  <label class="form-check-label" for="pushAlerts">
                    {{ $t('cost.budget.pushAlerts') }}
                  </label>
                </div>
                
                <div class="form-check">
                  <input
                    id="autoStop"
                    v-model="budgetForm.autoStop"
                    class="form-check-input"
                    type="checkbox"
                  >
                  <label class="form-check-label" for="autoStop">
                    {{ $t('cost.budget.autoStop') }}
                  </label>
                  <div class="form-text">
                    {{ $t('cost.budget.autoStopHelp') }}
                  </div>
                </div>
              </div>
              
              <!-- Current Usage Progress -->
              <div class="usage-progress mb-4">
                <h6 class="mb-3">
                  <i class="fas fa-chart-bar"></i>
                  {{ $t('cost.budget.currentUsage') }}
                </h6>
                
                <div class="progress-item mb-3">
                  <div class="progress-header">
                    <span>{{ $t('cost.budget.dailyUsage') }}</span>
                    <span>${{ currentUsage.daily.toFixed(2) }} / ${{ budgetForm.daily || currentLimits.daily }}</span>
                  </div>
                  <div class="progress">
                    <div 
                      class="progress-bar"
                      :class="getProgressClass(currentUsage.daily, budgetForm.daily || currentLimits.daily)"
                      :style="{ width: getProgressPercent(currentUsage.daily, budgetForm.daily || currentLimits.daily) + '%' }"
                    ></div>
                  </div>
                </div>
                
                <div class="progress-item mb-3">
                  <div class="progress-header">
                    <span>{{ $t('cost.budget.weeklyUsage') }}</span>
                    <span>${{ currentUsage.weekly.toFixed(2) }} / ${{ budgetForm.weekly || currentLimits.weekly }}</span>
                  </div>
                  <div class="progress">
                    <div 
                      class="progress-bar"
                      :class="getProgressClass(currentUsage.weekly, budgetForm.weekly || currentLimits.weekly)"
                      :style="{ width: getProgressPercent(currentUsage.weekly, budgetForm.weekly || currentLimits.weekly) + '%' }"
                    ></div>
                  </div>
                </div>
                
                <div class="progress-item">
                  <div class="progress-header">
                    <span>{{ $t('cost.budget.monthlyUsage') }}</span>
                    <span>${{ currentUsage.monthly.toFixed(2) }} / ${{ budgetForm.monthly || currentLimits.monthly }}</span>
                  </div>
                  <div class="progress">
                    <div 
                      class="progress-bar"
                      :class="getProgressClass(currentUsage.monthly, budgetForm.monthly || currentLimits.monthly)"
                      :style="{ width: getProgressPercent(currentUsage.monthly, budgetForm.monthly || currentLimits.monthly) + '%' }"
                    ></div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
        
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" @click="$emit('close')">
            {{ $t('common.cancel') }}
          </button>
          <button 
            type="button" 
            class="btn btn-primary"
            @click="saveBudgetLimits"
            :disabled="saving || loading"
          >
            <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
            {{ saving ? $t('common.saving') : $t('common.save') }}
          </button>
        </div>
      </div>
    </div>
  </div>
  <div class="modal-backdrop fade show"></div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useNotificationStore } from '@/stores/notifications'
import { useApi } from '@/plugins/api'

const { t } = useI18n()
const notifications = useNotificationStore()
const api = useApi()

// Emits
const emit = defineEmits(['close', 'updated'])

// Reactive data
const loading = ref(true)
const saving = ref(false)
const error = ref('')

const currentLimits = ref({
  tier: 'free',
  daily: 0,
  weekly: 0,
  monthly: 0
})

const currentUsage = ref({
  daily: 0,
  weekly: 0,
  monthly: 0
})

const budgetForm = ref({
  daily: 0,
  weekly: 0,
  monthly: 0,
  alertThreshold: 80,
  emailAlerts: true,
  pushAlerts: true,
  autoStop: false
})

// Methods
const loadBudgetData = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const [limitsRes, summaryRes] = await Promise.all([
      api.get('/cost/budget-limits'),
      api.get('/cost/summary')
    ])
    
    const limits = limitsRes.data.data.tierLimits
    const usage = summaryRes.data.data
    
    currentLimits.value = {
      tier: limits.tier,
      daily: limits.daily,
      weekly: limits.weekly || limits.daily * 7,
      monthly: limits.monthly
    }
    
    currentUsage.value = {
      daily: usage.daily || 0,
      weekly: usage.weekly || 0,
      monthly: usage.monthly || 0
    }
    
    // Set form defaults to current limits
    budgetForm.value = {
      daily: limits.userLimits?.daily || limits.daily,
      weekly: limits.userLimits?.weekly || (limits.weekly || limits.daily * 7),
      monthly: limits.userLimits?.monthly || limits.monthly,
      alertThreshold: limits.userLimits?.alertThreshold || 80,
      emailAlerts: limits.userLimits?.emailAlerts !== false,
      pushAlerts: limits.userLimits?.pushAlerts !== false,
      autoStop: limits.userLimits?.autoStop || false
    }
  } catch (err: any) {
    error.value = err.response?.data?.error || t('cost.budget.loadError')
  } finally {
    loading.value = false
  }
}

const saveBudgetLimits = async () => {
  saving.value = true
  
  try {
    await api.post('/cost/budget-limits', budgetForm.value)
    
    notifications.addNotification({
      type: 'success',
      title: t('cost.budget.saveSuccess'),
      message: t('cost.budget.saveSuccessMessage')
    })
    
    emit('updated')
  } catch (err: any) {
    notifications.addNotification({
      type: 'error',
      title: t('cost.budget.saveError'),
      message: err.response?.data?.error || t('common.error')
    })
  } finally {
    saving.value = false
  }
}

const getTierClass = (tier: string) => {
  switch (tier.toLowerCase()) {
    case 'free': return 'tier-free'
    case 'basic': return 'tier-basic'
    case 'pro': return 'tier-pro'
    case 'enterprise': return 'tier-enterprise'
    default: return 'tier-free'
  }
}

const getProgressPercent = (current: number, limit: number) => {
  if (!limit) return 0
  return Math.min((current / limit) * 100, 100)
}

const getProgressClass = (current: number, limit: number) => {
  const percent = getProgressPercent(current, limit)
  if (percent >= 90) return 'bg-danger'
  if (percent >= 75) return 'bg-warning'
  return 'bg-success'
}

// Lifecycle
onMounted(() => {
  loadBudgetData()
})
</script>

<style scoped>
.modal {
  z-index: 1055;
}

.modal-backdrop {
  z-index: 1050;
}

.tier-info .card {
  border: none;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.tier-details {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.tier-badge {
  padding: 0.5rem 1rem;
  border-radius: 2rem;
  font-weight: bold;
  font-size: 0.875rem;
}

.tier-badge.tier-free {
  background-color: #95a5a6;
  color: white;
}

.tier-badge.tier-basic {
  background-color: #3498db;
  color: white;
}

.tier-badge.tier-pro {
  background-color: #e74c3c;
  color: white;
}

.tier-badge.tier-enterprise {
  background-color: #f39c12;
  color: white;
}

.tier-limits {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.limit-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.limit-label {
  font-size: 0.75rem;
  opacity: 0.8;
}

.limit-value {
  font-weight: bold;
  font-size: 1.1rem;
}

.alert-settings {
  background-color: #f8f9fa;
  border-radius: 0.5rem;
  padding: 1rem;
}

.usage-progress {
  background-color: #f8f9fa;
  border-radius: 0.5rem;
  padding: 1rem;
}

.progress-item {
  margin-bottom: 1rem;
}

.progress-item:last-child {
  margin-bottom: 0;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
}

.progress {
  height: 0.75rem;
  border-radius: 0.375rem;
}

.form-label {
  font-weight: 500;
  color: #495057;
}

.form-label i {
  margin-right: 0.5rem;
  color: #6c757d;
}

.input-group-text {
  background-color: #e9ecef;
  border-color: #ced4da;
}

.form-text {
  font-size: 0.75rem;
  color: #6c757d;
}

.form-check-label {
  font-weight: 500;
}

@media (max-width: 768px) {
  .modal-dialog {
    margin: 0.5rem;
  }
  
  .tier-details {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .tier-limits {
    width: 100%;
    justify-content: space-between;
  }
}
</style>


