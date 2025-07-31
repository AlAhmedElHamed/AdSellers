<template>
  <div class="payment-method-management">
    <!-- Header -->
    <div class="payment-methods-header">
      <h3 class="payment-methods-title">Payment Methods</h3>
      <button
        @click="showAddModal = true"
        class="btn btn-primary"
        :disabled="isLoading"
      >
        <i class="fas fa-plus"></i>
        Add Payment Method
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading && paymentMethods.length === 0" class="loading-state">
      <div class="loading-spinner"></div>
      <span>Loading payment methods...</span>
    </div>

    <!-- Payment Methods List -->
    <div v-else-if="paymentMethods.length > 0" class="payment-methods-list">
      <div
        v-for="method in paymentMethods"
        :key="method.id"
        class="payment-method-card"
        :class="{ 'is-default': method.isDefault }"
      >
        <div class="payment-method-info">
          <div class="payment-method-icon">
            <i :class="getPaymentMethodIcon(method.type, method.details.brand)"></i>
          </div>
          <div class="payment-method-details">
            <div class="payment-method-primary">
              <span class="payment-method-type">{{ formatPaymentMethodType(method.type) }}</span>
              <span v-if="method.details.brand" class="payment-method-brand">{{ method.details.brand }}</span>
              <span v-if="method.details.last4" class="payment-method-last4">•••• {{ method.details.last4 }}</span>
            </div>
            <div class="payment-method-secondary">
              <span v-if="method.details.holderName" class="holder-name">{{ method.details.holderName }}</span>
              <span v-if="method.details.expiryMonth && method.details.expiryYear" class="expiry">
                Expires {{ method.details.expiryMonth }}/{{ method.details.expiryYear }}
              </span>
              <span v-if="method.details.bankName" class="bank-name">{{ method.details.bankName }}</span>
            </div>
          </div>
        </div>

        <div class="payment-method-status">
          <div v-if="method.isDefault" class="default-badge">
            <i class="fas fa-star"></i>
            Default
          </div>
          <div v-if="isExpiringSoon(method)" class="expiring-badge">
            <i class="fas fa-exclamation-triangle"></i>
            Expiring Soon
          </div>
        </div>

        <div class="payment-method-actions">
          <button
            v-if="!method.isDefault"
            @click="setAsDefault(method.id)"
            class="btn btn-sm btn-outline-primary"
            :disabled="isLoading"
            title="Set as default"
          >
            <i class="fas fa-star"></i>
          </button>
          <button
            @click="editPaymentMethod(method)"
            class="btn btn-sm btn-outline-secondary"
            :disabled="isLoading"
            title="Edit payment method"
          >
            <i class="fas fa-edit"></i>
          </button>
          <button
            @click="confirmDelete(method)"
            class="btn btn-sm btn-outline-danger"
            :disabled="isLoading || method.isDefault"
            title="Delete payment method"
          >
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="empty-state">
      <div class="empty-state-icon">
        <i class="fas fa-credit-card"></i>
      </div>
      <h4 class="empty-state-title">No Payment Methods</h4>
      <p class="empty-state-message">
        Add a payment method to manage your subscriptions and make payments.
      </p>
      <button @click="showAddModal = true" class="btn btn-primary">
        <i class="fas fa-plus"></i>
        Add Your First Payment Method
      </button>
    </div>

    <!-- Add Payment Method Modal -->
    <AddPaymentMethodModal
      v-if="showAddModal"
      @close="showAddModal = false"
      @added="handlePaymentMethodAdded"
    />

    <!-- Edit Payment Method Modal -->
    <EditPaymentMethodModal
      v-if="showEditModal && selectedMethod"
      :payment-method="selectedMethod"
      @close="showEditModal = false"
      @updated="handlePaymentMethodUpdated"
    />

    <!-- Delete Confirmation Modal -->
    <ConfirmationModal
      v-if="showDeleteModal && selectedMethod"
      title="Delete Payment Method"
      :message="`Are you sure you want to delete this ${formatPaymentMethodType(selectedMethod.type)}? This action cannot be undone.`"
      confirm-text="Delete"
      confirm-class="btn-danger"
      @close="showDeleteModal = false"
      @confirm="deletePaymentMethod"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { usePayment } from '@/services/paymentService'
import { useNotificationStore } from '@/stores/notifications'
import type { PaymentMethod } from '@/services/paymentService'

// Components
import AddPaymentMethodModal from './AddPaymentMethodModal.vue'
import EditPaymentMethodModal from './EditPaymentMethodModal.vue'
import ConfirmationModal from '@/components/common/ConfirmationModal.vue'

const { paymentService } = usePayment()
const notificationStore = useNotificationStore()

// State
const paymentMethods = ref<PaymentMethod[]>([])
const selectedMethod = ref<PaymentMethod | null>(null)
const isLoading = ref(false)

// Modal states
const showAddModal = ref(false)
const showEditModal = ref(false)
const showDeleteModal = ref(false)

// Methods
const loadPaymentMethods = async () => {
  try {
    isLoading.value = true
    const methods = await paymentService.getPaymentMethods()
    paymentMethods.value = methods
  } catch (error) {
    console.error('Failed to load payment methods:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Failed to load payment methods',
      message: 'Unable to retrieve your payment methods. Please try again.'
    })
  } finally {
    isLoading.value = false
  }
}

const setAsDefault = async (methodId: string) => {
  try {
    isLoading.value = true
    await paymentService.setDefaultPaymentMethod(methodId)
    await loadPaymentMethods()
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Default payment method updated',
      message: 'Your default payment method has been updated successfully.'
    })
  } catch (error) {
    console.error('Failed to set default payment method:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Failed to update default payment method',
      message: 'Unable to update your default payment method. Please try again.'
    })
  } finally {
    isLoading.value = false
  }
}

const editPaymentMethod = (method: PaymentMethod) => {
  selectedMethod.value = method
  showEditModal.value = true
}

const confirmDelete = (method: PaymentMethod) => {
  selectedMethod.value = method
  showDeleteModal.value = true
}

const deletePaymentMethod = async () => {
  if (!selectedMethod.value) return
  
  try {
    isLoading.value = true
    await paymentService.deletePaymentMethod(selectedMethod.value.id)
    await loadPaymentMethods()
    showDeleteModal.value = false
    selectedMethod.value = null
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Payment method deleted',
      message: 'Your payment method has been deleted successfully.'
    })
  } catch (error) {
    console.error('Failed to delete payment method:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Failed to delete payment method',
      message: 'Unable to delete your payment method. Please try again.'
    })
  } finally {
    isLoading.value = false
  }
}

const handlePaymentMethodAdded = async () => {
  showAddModal.value = false
  await loadPaymentMethods()
  
  notificationStore.addNotification({
    type: 'success',
    title: 'Payment method added',
    message: 'Your payment method has been added successfully.'
  })
}

const handlePaymentMethodUpdated = async () => {
  showEditModal.value = false
  selectedMethod.value = null
  await loadPaymentMethods()
  
  notificationStore.addNotification({
    type: 'success',
    title: 'Payment method updated',
    message: 'Your payment method has been updated successfully.'
  })
}

// Utility methods
const formatPaymentMethodType = (type: string) => {
  const types: Record<string, string> = {
    card: 'Credit Card',
    bank_account: 'Bank Account',
    wallet: 'Digital Wallet',
    mobile_money: 'Mobile Money'
  }
  return types[type] || type
}

const getPaymentMethodIcon = (type: string, brand?: string) => {
  if (type === 'card') {
    switch (brand?.toLowerCase()) {
      case 'visa': return 'fab fa-cc-visa'
      case 'mastercard': return 'fab fa-cc-mastercard'
      case 'amex': case 'american express': return 'fab fa-cc-amex'
      case 'discover': return 'fab fa-cc-discover'
      case 'jcb': return 'fab fa-cc-jcb'
      case 'diners': case 'diners club': return 'fab fa-cc-diners-club'
      default: return 'fas fa-credit-card'
    }
  }
  
  switch (type) {
    case 'bank_account': return 'fas fa-university'
    case 'wallet': return 'fas fa-wallet'
    case 'mobile_money': return 'fas fa-mobile-alt'
    default: return 'fas fa-credit-card'
  }
}

const isExpiringSoon = (method: PaymentMethod) => {
  if (!method.details.expiryMonth || !method.details.expiryYear) return false
  
  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1
  
  const expiryYear = method.details.expiryYear
  const expiryMonth = method.details.expiryMonth
  
  // Check if expiring within 2 months
  if (expiryYear === currentYear) {
    return expiryMonth <= currentMonth + 2
  }
  
  if (expiryYear === currentYear + 1 && currentMonth >= 11) {
    return expiryMonth <= (currentMonth + 2) - 12
  }
  
  return false
}

// Lifecycle
onMounted(() => {
  loadPaymentMethods()
})
</script>

<style scoped>
.payment-method-management {
  @apply space-y-6;
}

.payment-methods-header {
  @apply flex items-center justify-between;
}

.payment-methods-title {
  @apply text-lg font-semibold text-gray-900 dark:text-white;
}

.loading-state {
  @apply flex items-center justify-center space-x-3 py-8 text-gray-500 dark:text-gray-400;
}

.loading-spinner {
  @apply w-5 h-5 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin;
}

.payment-methods-list {
  @apply space-y-4;
}

.payment-method-card {
  @apply flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 transition-all duration-200;
}

.payment-method-card:hover {
  @apply shadow-md;
}

.payment-method-card.is-default {
  @apply border-blue-500 bg-blue-50 dark:bg-blue-900/20;
}

.payment-method-info {
  @apply flex items-center space-x-4;
}

.payment-method-icon {
  @apply text-2xl text-gray-600 dark:text-gray-400;
}

.payment-method-details {
  @apply space-y-1;
}

.payment-method-primary {
  @apply flex items-center space-x-2 text-sm font-medium text-gray-900 dark:text-white;
}

.payment-method-secondary {
  @apply flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400;
}

.payment-method-type {
  @apply font-semibold;
}

.payment-method-brand {
  @apply uppercase;
}

.payment-method-last4 {
  @apply font-mono;
}

.payment-method-status {
  @apply flex items-center space-x-2;
}

.default-badge {
  @apply flex items-center space-x-1 px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 rounded-full text-xs font-medium;
}

.expiring-badge {
  @apply flex items-center space-x-1 px-2 py-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300 rounded-full text-xs font-medium;
}

.payment-method-actions {
  @apply flex items-center space-x-2;
}

.empty-state {
  @apply text-center py-12 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700;
}

.empty-state-icon {
  @apply text-6xl text-gray-400 mb-4;
}

.empty-state-title {
  @apply text-xl font-semibold text-gray-900 dark:text-white mb-2;
}

.empty-state-message {
  @apply text-gray-600 dark:text-gray-400 mb-6;
}

.btn {
  @apply px-4 py-2 rounded-lg font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2;
}

.btn-primary {
  @apply bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500;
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

.btn-sm {
  @apply px-3 py-1 text-sm;
}

.btn:disabled {
  @apply opacity-50 cursor-not-allowed;
}
</style>


