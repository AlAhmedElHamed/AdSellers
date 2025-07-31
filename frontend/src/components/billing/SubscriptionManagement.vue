<template>
  <div class="subscription-management">
    <!-- Header -->
    <div class="subscription-header">
      <h2 class="subscription-title">Subscription Management</h2>
      <div class="subscription-actions">
        <button
          v-if="canUpgrade"
          @click="showUpgradeModal = true"
          class="btn btn-primary"
        >
          <i class="fas fa-arrow-up"></i>
          Upgrade Plan
        </button>
        <button
          v-if="canManageBilling"
          @click="showBillingModal = true"
          class="btn btn-secondary"
        >
          <i class="fas fa-cog"></i>
          Manage Billing
        </button>
      </div>
    </div>

    <!-- Current Subscription Card -->
    <div v-if="currentSubscription" class="subscription-card">
      <div class="subscription-card-header">
        <div class="plan-info">
          <h3 class="plan-name">{{ currentPlan?.name }}</h3>
          <div class="plan-status" :class="getStatusClass(currentSubscription.status)">
            <i :class="getStatusIcon(currentSubscription.status)"></i>
            {{ formatStatus(currentSubscription.status) }}
          </div>
        </div>
        <div class="plan-price">
          <span class="amount">{{ formatAmount(currentPlan?.amount || 0, currentPlan?.currency || 'USD') }}</span>
          <span class="interval">/ {{ currentPlan?.interval }}</span>
        </div>
      </div>

      <div class="subscription-card-body">
        <div class="subscription-details">
          <div class="detail-item">
            <span class="label">Current Period:</span>
            <span class="value">
              {{ formatDate(currentSubscription.currentPeriodStart) }} - 
              {{ formatDate(currentSubscription.currentPeriodEnd) }}
            </span>
          </div>
          
          <div v-if="currentSubscription.trialEnd" class="detail-item">
            <span class="label">Trial Ends:</span>
            <span class="value">{{ formatDate(currentSubscription.trialEnd) }}</span>
          </div>

          <div v-if="currentSubscription.cancelAtPeriodEnd" class="detail-item">
            <span class="label">Cancellation:</span>
            <span class="value text-warning">
              Will cancel on {{ formatDate(currentSubscription.currentPeriodEnd) }}
            </span>
          </div>
        </div>

        <!-- Plan Features -->
        <div v-if="currentPlan?.features" class="plan-features">
          <h4 class="features-title">Current Plan Features</h4>
          <ul class="features-list">
            <li v-for="feature in currentPlan.features" :key="feature" class="feature-item">
              <i class="fas fa-check text-success"></i>
              {{ feature }}
            </li>
          </ul>
        </div>

        <!-- Usage Limits -->
        <div v-if="currentPlan?.limits" class="usage-limits">
          <h4 class="limits-title">Usage Limits</h4>
          <div class="limits-grid">
            <div v-for="(limit, key) in currentPlan.limits" :key="key" class="limit-item">
              <div class="limit-label">{{ formatLimitLabel(key) }}</div>
              <div class="limit-value">
                <div class="limit-bar">
                  <div 
                    class="limit-progress" 
                    :style="{ width: `${getUsagePercentage(key, limit)}%` }"
                    :class="getUsageClass(key, limit)"
                  ></div>
                </div>
                <span class="limit-text">{{ getCurrentUsage(key) }} / {{ limit }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="subscription-card-footer">
        <div class="subscription-actions">
          <button
            v-if="!currentSubscription.cancelAtPeriodEnd"
            @click="showCancelModal = true"
            class="btn btn-outline-danger"
          >
            <i class="fas fa-times"></i>
            Cancel Subscription
          </button>
          <button
            v-else
            @click="reactivateSubscription"
            class="btn btn-outline-success"
            :disabled="isLoading"
          >
            <i class="fas fa-undo"></i>
            Reactivate Subscription
          </button>
        </div>
      </div>
    </div>

    <!-- No Subscription State -->
    <div v-else class="no-subscription">
      <div class="no-subscription-icon">
        <i class="fas fa-credit-card"></i>
      </div>
      <h3 class="no-subscription-title">No Active Subscription</h3>
      <p class="no-subscription-message">
        Choose a plan to get started with AdSellers premium features.
      </p>
      <button @click="showPlansModal = true" class="btn btn-primary btn-lg">
        <i class="fas fa-rocket"></i>
        View Plans
      </button>
    </div>

    <!-- Billing History -->
    <div v-if="currentSubscription" class="billing-history">
      <div class="billing-history-header">
        <h3 class="billing-history-title">Billing History</h3>
        <button @click="loadInvoices" class="btn btn-outline-secondary btn-sm">
          <i class="fas fa-sync-alt" :class="{ 'fa-spin': isLoadingInvoices }"></i>
          Refresh
        </button>
      </div>

      <div v-if="isLoadingInvoices" class="billing-loading">
        <div class="loading-spinner"></div>
        <span>Loading billing history...</span>
      </div>

      <div v-else-if="invoices.length > 0" class="invoices-table">
        <table class="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Invoice</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="invoice in invoices" :key="invoice.id">
              <td>{{ formatDate(invoice.createdAt) }}</td>
              <td>{{ formatAmount(invoice.total, invoice.currency) }}</td>
              <td>
                <span class="status-badge" :class="getInvoiceStatusClass(invoice.status)">
                  {{ formatInvoiceStatus(invoice.status) }}
                </span>
              </td>
              <td>{{ invoice.id }}</td>
              <td>
                <button
                  @click="downloadInvoice(invoice.id)"
                  class="btn btn-sm btn-outline-primary"
                  title="Download Invoice"
                >
                  <i class="fas fa-download"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="no-invoices">
        <p>No billing history available.</p>
      </div>
    </div>

    <!-- Modals -->
    <PlanUpgradeModal
      v-if="showUpgradeModal"
      :current-plan="currentPlan"
      @close="showUpgradeModal = false"
      @upgrade="handlePlanUpgrade"
    />

    <BillingManagementModal
      v-if="showBillingModal"
      :subscription="currentSubscription"
      @close="showBillingModal = false"
      @updated="loadSubscription"
    />

    <PlanSelectionModal
      v-if="showPlansModal"
      @close="showPlansModal = false"
      @selected="handlePlanSelection"
    />

    <ConfirmationModal
      v-if="showCancelModal"
      title="Cancel Subscription"
      message="Are you sure you want to cancel your subscription? You'll continue to have access until the end of your current billing period."
      confirm-text="Cancel Subscription"
      confirm-class="btn-danger"
      @close="showCancelModal = false"
      @confirm="cancelSubscription"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { usePayment } from '@/services/paymentService'
import { useAccessControl } from '@/composables/useAccessControl'
import { useNotificationStore } from '@/stores/notifications'
import type { Subscription, SubscriptionPlan, Invoice } from '@/services/paymentService'

// Components
import PlanUpgradeModal from './PlanUpgradeModal.vue'
import BillingManagementModal from './BillingManagementModal.vue'
import PlanSelectionModal from './PlanSelectionModal.vue'
import ConfirmationModal from '@/components/common/ConfirmationModal.vue'

const { paymentService, formatAmount } = usePayment()
const accessControl = useAccessControl()
const notificationStore = useNotificationStore()

// State
const currentSubscription = ref<Subscription | null>(null)
const currentPlan = ref<SubscriptionPlan | null>(null)
const invoices = ref<Invoice[]>([])
const currentUsage = ref<Record<string, number>>({})

const isLoading = ref(false)
const isLoadingInvoices = ref(false)

// Modal states
const showUpgradeModal = ref(false)
const showBillingModal = ref(false)
const showPlansModal = ref(false)
const showCancelModal = ref(false)

// Computed
const canUpgrade = computed(() => accessControl.features.value.canManageBilling)
const canManageBilling = computed(() => accessControl.features.value.canManageBilling)

// Methods
const loadSubscription = async () => {
  try {
    isLoading.value = true
    const subscription = await paymentService.getCurrentSubscription()
    currentSubscription.value = subscription
    
    if (subscription) {
      const plan = await paymentService.getSubscriptionPlan(subscription.planId)
      currentPlan.value = plan
      await loadCurrentUsage()
    }
  } catch (error) {
    console.error('Failed to load subscription:', error)
  } finally {
    isLoading.value = false
  }
}

const loadInvoices = async () => {
  if (!currentSubscription.value) return
  
  try {
    isLoadingInvoices.value = true
    const result = await paymentService.getInvoices({
      customerId: currentSubscription.value.customerId,
      limit: 10
    })
    invoices.value = result.invoices
  } catch (error) {
    console.error('Failed to load invoices:', error)
  } finally {
    isLoadingInvoices.value = false
  }
}

const loadCurrentUsage = async () => {
  try {
    // This would typically come from a usage tracking service
    // For now, we'll use mock data
    currentUsage.value = {
      campaigns: 15,
      users: 5,
      apiCalls: 8500,
      storage: 2.5
    }
  } catch (error) {
    console.error('Failed to load usage:', error)
  }
}

const cancelSubscription = async () => {
  if (!currentSubscription.value) return
  
  try {
    isLoading.value = true
    await paymentService.cancelSubscription(currentSubscription.value.id)
    await loadSubscription()
    showCancelModal.value = false
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Subscription Cancelled',
      message: 'Your subscription will be cancelled at the end of the current billing period.'
    })
  } catch (error) {
    console.error('Failed to cancel subscription:', error)
  } finally {
    isLoading.value = false
  }
}

const reactivateSubscription = async () => {
  if (!currentSubscription.value) return
  
  try {
    isLoading.value = true
    await paymentService.reactivateSubscription(currentSubscription.value.id)
    await loadSubscription()
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Subscription Reactivated',
      message: 'Your subscription has been reactivated successfully.'
    })
  } catch (error) {
    console.error('Failed to reactivate subscription:', error)
  } finally {
    isLoading.value = false
  }
}

const handlePlanUpgrade = async (planId: string) => {
  try {
    isLoading.value = true
    await paymentService.updateSubscription(currentSubscription.value!.id, { planId })
    await loadSubscription()
    showUpgradeModal.value = false
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Plan Updated',
      message: 'Your subscription plan has been updated successfully.'
    })
  } catch (error) {
    console.error('Failed to upgrade plan:', error)
  } finally {
    isLoading.value = false
  }
}

const handlePlanSelection = async (planId: string) => {
  try {
    isLoading.value = true
    const subscription = await paymentService.createSubscription({
      planId,
      paymentMethodId: 'default' // This would come from payment method selection
    })
    currentSubscription.value = subscription
    await loadSubscription()
    showPlansModal.value = false
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Subscription Created',
      message: 'Your subscription has been created successfully.'
    })
  } catch (error) {
    console.error('Failed to create subscription:', error)
  } finally {
    isLoading.value = false
  }
}

const downloadInvoice = async (invoiceId: string) => {
  try {
    const blob = await paymentService.downloadInvoice(invoiceId)
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `invoice-${invoiceId}.pdf`
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  } catch (error) {
    console.error('Failed to download invoice:', error)
  }
}

// Utility methods
const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(new Date(date))
}

const formatStatus = (status: string) => {
  return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}

const formatInvoiceStatus = (status: string) => {
  return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}

const formatLimitLabel = (key: string) => {
  const labels: Record<string, string> = {
    campaigns: 'Active Campaigns',
    users: 'Team Members',
    apiCalls: 'API Calls',
    storage: 'Storage (GB)'
  }
  return labels[key] || key
}

const getStatusClass = (status: string) => {
  switch (status) {
    case 'active': return 'status-active'
    case 'trialing': return 'status-trial'
    case 'past_due': return 'status-warning'
    case 'canceled': return 'status-canceled'
    default: return 'status-default'
  }
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'active': return 'fas fa-check-circle'
    case 'trialing': return 'fas fa-clock'
    case 'past_due': return 'fas fa-exclamation-triangle'
    case 'canceled': return 'fas fa-times-circle'
    default: return 'fas fa-question-circle'
  }
}

const getInvoiceStatusClass = (status: string) => {
  switch (status) {
    case 'paid': return 'status-success'
    case 'open': return 'status-warning'
    case 'void': case 'uncollectible': return 'status-danger'
    default: return 'status-secondary'
  }
}

const getCurrentUsage = (key: string) => {
  return currentUsage.value[key] || 0
}

const getUsagePercentage = (key: string, limit: number) => {
  const usage = getCurrentUsage(key)
  return Math.min((usage / limit) * 100, 100)
}

const getUsageClass = (key: string, limit: number) => {
  const percentage = getUsagePercentage(key, limit)
  if (percentage >= 90) return 'usage-critical'
  if (percentage >= 75) return 'usage-warning'
  return 'usage-normal'
}

// Lifecycle
onMounted(() => {
  loadSubscription()
})
</script>

<style scoped>
.subscription-management {
  @apply space-y-6;
}

.subscription-header {
  @apply flex items-center justify-between;
}

.subscription-title {
  @apply text-2xl font-bold text-gray-900 dark:text-white;
}

.subscription-actions {
  @apply flex items-center space-x-3;
}

.subscription-card {
  @apply bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700;
}

.subscription-card-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700;
}

.plan-info {
  @apply flex items-center space-x-4;
}

.plan-name {
  @apply text-xl font-semibold text-gray-900 dark:text-white;
}

.plan-status {
  @apply flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium;
}

.status-active {
  @apply bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300;
}

.status-trial {
  @apply bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300;
}

.status-warning {
  @apply bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300;
}

.status-canceled {
  @apply bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300;
}

.plan-price {
  @apply text-right;
}

.amount {
  @apply text-2xl font-bold text-gray-900 dark:text-white;
}

.interval {
  @apply text-gray-500 dark:text-gray-400;
}

.subscription-card-body {
  @apply p-6 space-y-6;
}

.subscription-details {
  @apply space-y-3;
}

.detail-item {
  @apply flex justify-between items-center;
}

.label {
  @apply text-sm font-medium text-gray-500 dark:text-gray-400;
}

.value {
  @apply text-sm text-gray-900 dark:text-white;
}

.plan-features {
  @apply space-y-3;
}

.features-title {
  @apply text-lg font-semibold text-gray-900 dark:text-white;
}

.features-list {
  @apply space-y-2;
}

.feature-item {
  @apply flex items-center space-x-2 text-sm text-gray-700 dark:text-gray-300;
}

.usage-limits {
  @apply space-y-4;
}

.limits-title {
  @apply text-lg font-semibold text-gray-900 dark:text-white;
}

.limits-grid {
  @apply space-y-4;
}

.limit-item {
  @apply space-y-2;
}

.limit-label {
  @apply text-sm font-medium text-gray-700 dark:text-gray-300;
}

.limit-value {
  @apply space-y-1;
}

.limit-bar {
  @apply w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2;
}

.limit-progress {
  @apply h-2 rounded-full transition-all duration-300;
}

.usage-normal {
  @apply bg-green-500;
}

.usage-warning {
  @apply bg-yellow-500;
}

.usage-critical {
  @apply bg-red-500;
}

.limit-text {
  @apply text-xs text-gray-500 dark:text-gray-400;
}

.subscription-card-footer {
  @apply px-6 py-4 bg-gray-50 dark:bg-gray-900 rounded-b-lg;
}

.no-subscription {
  @apply text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700;
}

.no-subscription-icon {
  @apply text-6xl text-gray-400 mb-4;
}

.no-subscription-title {
  @apply text-xl font-semibold text-gray-900 dark:text-white mb-2;
}

.no-subscription-message {
  @apply text-gray-600 dark:text-gray-400 mb-6;
}

.billing-history {
  @apply bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700;
}

.billing-history-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700;
}

.billing-history-title {
  @apply text-lg font-semibold text-gray-900 dark:text-white;
}

.billing-loading {
  @apply flex items-center justify-center space-x-3 py-8 text-gray-500 dark:text-gray-400;
}

.loading-spinner {
  @apply w-5 h-5 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin;
}

.invoices-table {
  @apply overflow-x-auto;
}

.table {
  @apply w-full text-sm;
}

.table th {
  @apply px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider;
}

.table td {
  @apply px-6 py-4 whitespace-nowrap text-gray-900 dark:text-white;
}

.status-badge {
  @apply px-2 py-1 text-xs font-medium rounded-full;
}

.status-success {
  @apply bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300;
}

.status-warning {
  @apply bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300;
}

.status-danger {
  @apply bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300;
}

.status-secondary {
  @apply bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300;
}

.no-invoices {
  @apply text-center py-8 text-gray-500 dark:text-gray-400;
}

.btn {
  @apply px-4 py-2 rounded-lg font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2;
}

.btn-primary {
  @apply bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500;
}

.btn-secondary {
  @apply bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500;
}

.btn-outline-primary {
  @apply border border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white focus:ring-blue-500;
}

.btn-outline-secondary {
  @apply border border-gray-300 text-gray-700 hover:bg-gray-50 focus:ring-gray-500;
}

.btn-outline-danger {
  @apply border border-red-600 text-red-600 hover:bg-red-600 hover:text-white focus:ring-red-500;
}

.btn-outline-success {
  @apply border border-green-600 text-green-600 hover:bg-green-600 hover:text-white focus:ring-green-500;
}

.btn-lg {
  @apply px-6 py-3 text-lg;
}

.btn-sm {
  @apply px-3 py-1 text-sm;
}

.btn:disabled {
  @apply opacity-50 cursor-not-allowed;
}

.text-warning {
  @apply text-yellow-600 dark:text-yellow-400;
}

.text-success {
  @apply text-green-600 dark:text-green-400;
}
</style>


