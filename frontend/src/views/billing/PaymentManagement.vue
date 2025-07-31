<template>
  <div class="payment-management">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-0">Payment Management</h1>
        <p class="text-muted mb-0">Manage payment methods, transactions, and billing settings</p>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-primary" @click="refreshData">
          <i class="fas fa-sync-alt me-2"></i>Refresh
        </button>
        <button class="btn btn-primary" @click="showAddPaymentMethodModal = true">
          <i class="fas fa-plus me-2"></i>Add Payment Method
        </button>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="row mb-4">
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <div class="bg-success bg-gradient rounded-3 p-3">
                  <i class="fas fa-credit-card text-white fa-lg"></i>
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <h6 class="text-muted mb-1">Active Methods</h6>
                <h4 class="mb-0">{{ paymentMethods.length }}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <div class="bg-primary bg-gradient rounded-3 p-3">
                  <i class="fas fa-chart-line text-white fa-lg"></i>
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <h6 class="text-muted mb-1">This Month</h6>
                <h4 class="mb-0">{{ formatAmount(monthlySpent, 'USD') }}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <div class="bg-info bg-gradient rounded-3 p-3">
                  <i class="fas fa-receipt text-white fa-lg"></i>
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <h6 class="text-muted mb-1">Transactions</h6>
                <h4 class="mb-0">{{ totalTransactions }}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <div class="bg-warning bg-gradient rounded-3 p-3">
                  <i class="fas fa-exclamation-triangle text-white fa-lg"></i>
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <h6 class="text-muted mb-1">Failed Payments</h6>
                <h4 class="mb-0">{{ failedPayments }}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Payment Methods Section -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-header bg-white border-bottom">
        <h5 class="mb-0">Payment Methods</h5>
      </div>
      <div class="card-body">
        <div v-if="loading.paymentMethods" class="text-center py-4">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        </div>
        <div v-else-if="paymentMethods.length === 0" class="text-center py-4">
          <i class="fas fa-credit-card fa-3x text-muted mb-3"></i>
          <h5 class="text-muted">No Payment Methods</h5>
          <p class="text-muted mb-3">Add a payment method to start processing payments</p>
          <button class="btn btn-primary" @click="showAddPaymentMethodModal = true">
            <i class="fas fa-plus me-2"></i>Add Payment Method
          </button>
        </div>
        <div v-else class="row">
          <div v-for="method in paymentMethods" :key="method.id" class="col-md-6 col-lg-4 mb-3">
            <div class="card border" :class="{ 'border-primary': method.isDefault }">
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-start mb-2">
                  <div class="d-flex align-items-center">
                    <img :src="getGatewayLogo(method.gateway)" :alt="method.gateway" class="me-2" style="height: 24px;">
                    <span class="fw-bold">{{ method.details.brand?.toUpperCase() || method.type.toUpperCase() }}</span>
                  </div>
                  <div class="dropdown">
                    <button class="btn btn-sm btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown">
                      <i class="fas fa-ellipsis-v"></i>
                    </button>
                    <ul class="dropdown-menu">
                      <li v-if="!method.isDefault">
                        <a class="dropdown-item" href="#" @click="setDefaultPaymentMethod(method.id)">
                          <i class="fas fa-star me-2"></i>Set as Default
                        </a>
                      </li>
                      <li>
                        <a class="dropdown-item" href="#" @click="editPaymentMethod(method)">
                          <i class="fas fa-edit me-2"></i>Edit
                        </a>
                      </li>
                      <li><hr class="dropdown-divider"></li>
                      <li>
                        <a class="dropdown-item text-danger" href="#" @click="deletePaymentMethod(method.id)">
                          <i class="fas fa-trash me-2"></i>Delete
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
                <div class="mb-2">
                  <span class="text-muted">•••• •••• •••• {{ method.details.last4 }}</span>
                  <span v-if="method.details.expiryMonth && method.details.expiryYear" class="text-muted ms-2">
                    {{ method.details.expiryMonth }}/{{ method.details.expiryYear }}
                  </span>
                </div>
                <div class="d-flex justify-content-between align-items-center">
                  <small class="text-muted">{{ method.details.holderName || 'No name' }}</small>
                  <span v-if="method.isDefault" class="badge bg-primary">Default</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Transactions -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-header bg-white border-bottom d-flex justify-content-between align-items-center">
        <h5 class="mb-0">Recent Transactions</h5>
        <div class="d-flex gap-2">
          <select v-model="transactionFilters.status" class="form-select form-select-sm" style="width: auto;">
            <option value="">All Status</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
          <button class="btn btn-sm btn-outline-primary" @click="exportTransactions">
            <i class="fas fa-download me-1"></i>Export
          </button>
        </div>
      </div>
      <div class="card-body p-0">
        <div v-if="loading.transactions" class="text-center py-4">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        </div>
        <div v-else-if="transactions.length === 0" class="text-center py-4">
          <i class="fas fa-receipt fa-3x text-muted mb-3"></i>
          <h5 class="text-muted">No Transactions</h5>
          <p class="text-muted">Your payment transactions will appear here</p>
        </div>
        <div v-else class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>Transaction</th>
                <th>Amount</th>
                <th>Gateway</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="transaction in transactions" :key="transaction.id">
                <td>
                  <div>
                    <div class="fw-bold">{{ transaction.description }}</div>
                    <small class="text-muted">{{ transaction.id }}</small>
                  </div>
                </td>
                <td>
                  <span class="fw-bold">{{ formatAmount(transaction.amount, transaction.currency) }}</span>
                  <div v-if="transaction.fees > 0">
                    <small class="text-muted">Fee: {{ formatAmount(transaction.fees, transaction.currency) }}</small>
                  </div>
                </td>
                <td>
                  <div class="d-flex align-items-center">
                    <img :src="getGatewayLogo(transaction.gateway)" :alt="transaction.gateway" class="me-2" style="height: 20px;">
                    <span class="text-capitalize">{{ transaction.gateway }}</span>
                  </div>
                </td>
                <td>
                  <span class="badge" :class="`bg-${getPaymentStatusColor(transaction.status)}`">
                    {{ transaction.status.replace('_', ' ').toUpperCase() }}
                  </span>
                </td>
                <td>
                  <div>{{ formatDate(transaction.createdAt) }}</div>
                  <small class="text-muted">{{ formatTime(transaction.createdAt) }}</small>
                </td>
                <td>
                  <div class="dropdown">
                    <button class="btn btn-sm btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown">
                      Actions
                    </button>
                    <ul class="dropdown-menu">
                      <li>
                        <a class="dropdown-item" href="#" @click="viewTransaction(transaction)">
                          <i class="fas fa-eye me-2"></i>View Details
                        </a>
                      </li>
                      <li v-if="transaction.status === 'completed' && transaction.refundedAmount < transaction.amount">
                        <a class="dropdown-item" href="#" @click="showRefundModal(transaction)">
                          <i class="fas fa-undo me-2"></i>Refund
                        </a>
                      </li>
                      <li v-if="transaction.status === 'failed'">
                        <a class="dropdown-item" href="#" @click="retryPayment(transaction)">
                          <i class="fas fa-redo me-2"></i>Retry
                        </a>
                      </li>
                    </ul>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <nav v-if="totalPages > 1" aria-label="Transactions pagination">
      <ul class="pagination justify-content-center">
        <li class="page-item" :class="{ disabled: currentPage === 1 }">
          <a class="page-link" href="#" @click="changePage(currentPage - 1)">Previous</a>
        </li>
        <li v-for="page in visiblePages" :key="page" class="page-item" :class="{ active: page === currentPage }">
          <a class="page-link" href="#" @click="changePage(page)">{{ page }}</a>
        </li>
        <li class="page-item" :class="{ disabled: currentPage === totalPages }">
          <a class="page-link" href="#" @click="changePage(currentPage + 1)">Next</a>
        </li>
      </ul>
    </nav>

    <!-- Add Payment Method Modal -->
    <div class="modal fade" id="addPaymentMethodModal" tabindex="-1" v-if="showAddPaymentMethodModal">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Add Payment Method</h5>
            <button type="button" class="btn-close" @click="showAddPaymentMethodModal = false"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="addPaymentMethod">
              <div class="mb-3">
                <label class="form-label">Payment Gateway</label>
                <select v-model="newPaymentMethod.gateway" class="form-select" required>
                  <option value="">Select Gateway</option>
                  <option v-for="gateway in availableGateways" :key="gateway.id" :value="gateway.type">
                    {{ gateway.name }}
                  </option>
                </select>
              </div>
              <div class="mb-3">
                <label class="form-label">Card Number</label>
                <input v-model="newPaymentMethod.cardNumber" type="text" class="form-control" placeholder="1234 5678 9012 3456" required>
              </div>
              <div class="row">
                <div class="col-md-6">
                  <div class="mb-3">
                    <label class="form-label">Expiry Month</label>
                    <select v-model="newPaymentMethod.expiryMonth" class="form-select" required>
                      <option value="">Month</option>
                      <option v-for="month in 12" :key="month" :value="month">{{ month.toString().padStart(2, '0') }}</option>
                    </select>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="mb-3">
                    <label class="form-label">Expiry Year</label>
                    <select v-model="newPaymentMethod.expiryYear" class="form-select" required>
                      <option value="">Year</option>
                      <option v-for="year in 10" :key="year" :value="new Date().getFullYear() + year - 1">
                        {{ new Date().getFullYear() + year - 1 }}
                      </option>
                    </select>
                  </div>
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label">CVV</label>
                <input v-model="newPaymentMethod.cvv" type="text" class="form-control" placeholder="123" maxlength="4" required>
              </div>
              <div class="mb-3">
                <label class="form-label">Cardholder Name</label>
                <input v-model="newPaymentMethod.holderName" type="text" class="form-control" placeholder="John Doe" required>
              </div>
              <div class="form-check">
                <input v-model="newPaymentMethod.setAsDefault" class="form-check-input" type="checkbox" id="setAsDefault">
                <label class="form-check-label" for="setAsDefault">
                  Set as default payment method
                </label>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="showAddPaymentMethodModal = false">Cancel</button>
            <button type="button" class="btn btn-primary" @click="addPaymentMethod" :disabled="loading.addPaymentMethod">
              <span v-if="loading.addPaymentMethod" class="spinner-border spinner-border-sm me-2"></span>
              Add Payment Method
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Transaction Details Modal -->
    <div class="modal fade" id="transactionDetailsModal" tabindex="-1" v-if="selectedTransaction">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Transaction Details</h5>
            <button type="button" class="btn-close" @click="selectedTransaction = null"></button>
          </div>
          <div class="modal-body">
            <div class="row">
              <div class="col-md-6">
                <h6>Transaction Information</h6>
                <table class="table table-sm">
                  <tbody>
                    <tr>
                      <td><strong>ID:</strong></td>
                      <td>{{ selectedTransaction.id }}</td>
                    </tr>
                    <tr>
                      <td><strong>Amount:</strong></td>
                      <td>{{ formatAmount(selectedTransaction.amount, selectedTransaction.currency) }}</td>
                    </tr>
                    <tr>
                      <td><strong>Status:</strong></td>
                      <td>
                        <span class="badge" :class="`bg-${getPaymentStatusColor(selectedTransaction.status)}`">
                          {{ selectedTransaction.status.replace('_', ' ').toUpperCase() }}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Gateway:</strong></td>
                      <td class="text-capitalize">{{ selectedTransaction.gateway }}</td>
                    </tr>
                    <tr>
                      <td><strong>Created:</strong></td>
                      <td>{{ formatDateTime(selectedTransaction.createdAt) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div class="col-md-6">
                <h6>Payment Details</h6>
                <table class="table table-sm">
                  <tbody>
                    <tr>
                      <td><strong>Description:</strong></td>
                      <td>{{ selectedTransaction.description }}</td>
                    </tr>
                    <tr>
                      <td><strong>Reference:</strong></td>
                      <td>{{ selectedTransaction.gatewayTransactionId || 'N/A' }}</td>
                    </tr>
                    <tr>
                      <td><strong>Fees:</strong></td>
                      <td>{{ formatAmount(selectedTransaction.fees, selectedTransaction.currency) }}</td>
                    </tr>
                    <tr>
                      <td><strong>Net Amount:</strong></td>
                      <td>{{ formatAmount(selectedTransaction.netAmount, selectedTransaction.currency) }}</td>
                    </tr>
                    <tr v-if="selectedTransaction.refundedAmount > 0">
                      <td><strong>Refunded:</strong></td>
                      <td>{{ formatAmount(selectedTransaction.refundedAmount, selectedTransaction.currency) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="selectedTransaction = null">Close</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { usePayment } from '@/services/paymentService'
import type { Payment, PaymentMethod, PaymentGateway } from '@/services/paymentService'

// Composables
const { paymentService, formatAmount, getPaymentStatusColor, getGatewayLogo } = usePayment()

// Reactive data
const paymentMethods = ref<PaymentMethod[]>([])
const transactions = ref<Payment[]>([])
const availableGateways = ref<PaymentGateway[]>([])
const selectedTransaction = ref<Payment | null>(null)
const showAddPaymentMethodModal = ref(false)

// Stats
const monthlySpent = ref(0)
const totalTransactions = ref(0)
const failedPayments = ref(0)

// Loading states
const loading = ref({
  paymentMethods: false,
  transactions: false,
  addPaymentMethod: false
})

// Pagination
const currentPage = ref(1)
const itemsPerPage = ref(10)
const totalItems = ref(0)

// Filters
const transactionFilters = ref({
  status: '',
  gateway: '',
  startDate: '',
  endDate: ''
})

// New payment method form
const newPaymentMethod = ref({
  gateway: '',
  cardNumber: '',
  expiryMonth: '',
  expiryYear: '',
  cvv: '',
  holderName: '',
  setAsDefault: false
})

// Computed properties
const totalPages = computed(() => Math.ceil(totalItems.value / itemsPerPage.value))

const visiblePages = computed(() => {
  const pages = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, start + 4)
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

// Methods
const loadPaymentMethods = async () => {
  loading.value.paymentMethods = true
  try {
    paymentMethods.value = await paymentService.getPaymentMethods()
  } catch (error) {
    console.error('Failed to load payment methods:', error)
  } finally {
    loading.value.paymentMethods = false
  }
}

const loadTransactions = async () => {
  loading.value.transactions = true
  try {
    const filters = {
      ...transactionFilters.value,
      startDate: transactionFilters.value.startDate ? new Date(transactionFilters.value.startDate) : undefined,
      endDate: transactionFilters.value.endDate ? new Date(transactionFilters.value.endDate) : undefined,
      limit: itemsPerPage.value,
      offset: (currentPage.value - 1) * itemsPerPage.value
    }
    
    const response = await paymentService.getPayments(filters)
    transactions.value = response.payments
    totalItems.value = response.total
  } catch (error) {
    console.error('Failed to load transactions:', error)
  } finally {
    loading.value.transactions = false
  }
}

const loadGateways = async () => {
  try {
    availableGateways.value = await paymentService.getGateways()
  } catch (error) {
    console.error('Failed to load gateways:', error)
  }
}

const loadStats = async () => {
  try {
    const analytics = await paymentService.getPaymentAnalytics({
      startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
      endDate: new Date()
    })
    
    monthlySpent.value = analytics.totalRevenue
    totalTransactions.value = analytics.totalTransactions
    failedPayments.value = Math.round(analytics.totalTransactions * (1 - analytics.successRate / 100))
  } catch (error) {
    console.error('Failed to load stats:', error)
  }
}

const addPaymentMethod = async () => {
  loading.value.addPaymentMethod = true
  try {
    const paymentData = {
      cardNumber: newPaymentMethod.value.cardNumber,
      expiryMonth: parseInt(newPaymentMethod.value.expiryMonth),
      expiryYear: parseInt(newPaymentMethod.value.expiryYear),
      cvv: newPaymentMethod.value.cvv,
      holderName: newPaymentMethod.value.holderName
    }

    const method = await paymentService.addPaymentMethod(newPaymentMethod.value.gateway, paymentData)
    
    if (newPaymentMethod.value.setAsDefault) {
      await paymentService.setDefaultPaymentMethod(method.id)
    }
    
    paymentMethods.value.push(method)
    showAddPaymentMethodModal.value = false
    resetNewPaymentMethodForm()
  } catch (error) {
    console.error('Failed to add payment method:', error)
  } finally {
    loading.value.addPaymentMethod = false
  }
}

const setDefaultPaymentMethod = async (id: string) => {
  try {
    await paymentService.setDefaultPaymentMethod(id)
    await loadPaymentMethods()
  } catch (error) {
    console.error('Failed to set default payment method:', error)
  }
}

const deletePaymentMethod = async (id: string) => {
  if (confirm('Are you sure you want to delete this payment method?')) {
    try {
      await paymentService.deletePaymentMethod(id)
      paymentMethods.value = paymentMethods.value.filter(method => method.id !== id)
    } catch (error) {
      console.error('Failed to delete payment method:', error)
    }
  }
}

const viewTransaction = (transaction: Payment) => {
  selectedTransaction.value = transaction
}

const exportTransactions = async () => {
  try {
    const blob = await paymentService.exportTransactions(transactionFilters.value, 'csv')
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Failed to export transactions:', error)
  }
}

const changePage = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

const refreshData = async () => {
  await Promise.all([
    loadPaymentMethods(),
    loadTransactions(),
    loadStats()
  ])
}

const resetNewPaymentMethodForm = () => {
  newPaymentMethod.value = {
    gateway: '',
    cardNumber: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    holderName: '',
    setAsDefault: false
  }
}

// Utility methods
const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(date)
}

const formatTime = (date: Date) => {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

const formatDateTime = (date: Date) => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

// Watchers
watch([transactionFilters, currentPage], () => {
  loadTransactions()
}, { deep: true })

// Lifecycle
onMounted(async () => {
  await Promise.all([
    loadPaymentMethods(),
    loadTransactions(),
    loadGateways(),
    loadStats()
  ])
})
</script>

<style scoped>
.payment-management {
  padding: 1.5rem;
}

.card {
  transition: all 0.2s ease-in-out;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1) !important;
}

.table th {
  font-weight: 600;
  color: #6c757d;
  border-bottom: 2px solid #dee2e6;
}

.badge {
  font-size: 0.75rem;
  font-weight: 500;
}

.modal-content {
  border: none;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.form-control:focus,
.form-select:focus {
  border-color: #0d6efd;
  box-shadow: 0 0 0 0.2rem rgba(13, 110, 253, 0.25);
}
</style>


