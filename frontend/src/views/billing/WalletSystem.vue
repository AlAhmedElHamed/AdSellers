<template>
  <div class="wallet-system">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-0">Wallet & Credits</h1>
        <p class="text-muted mb-0">Manage your account balance, credits, and spending</p>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-primary" @click="refreshWallet">
          <i class="fas fa-sync-alt me-2"></i>Refresh
        </button>
        <button class="btn btn-primary" @click="showAddFundsModal = true">
          <i class="fas fa-plus me-2"></i>Add Funds
        </button>
      </div>
    </div>

    <!-- Wallet Balance Cards -->
    <div class="row mb-4">
      <div class="col-md-4">
        <div class="card border-0 shadow-sm bg-gradient-primary text-white">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <i class="fas fa-wallet fa-2x opacity-75"></i>
              </div>
              <div class="flex-grow-1 ms-3">
                <h6 class="mb-1 opacity-75">Available Balance</h6>
                <h2 class="mb-0">{{ formatCurrency(wallet.balance, wallet.currency) }}</h2>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <div class="bg-success bg-gradient rounded-3 p-3">
                  <i class="fas fa-coins text-white fa-lg"></i>
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <h6 class="text-muted mb-1">Credits</h6>
                <h4 class="mb-0">{{ wallet.credits.toLocaleString() }}</h4>
                <small class="text-success">{{ wallet.creditsValue ? formatCurrency(wallet.creditsValue, wallet.currency) + ' value' : '' }}</small>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <div class="bg-info bg-gradient rounded-3 p-3">
                  <i class="fas fa-chart-line text-white fa-lg"></i>
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <h6 class="text-muted mb-1">This Month</h6>
                <h4 class="mb-0">{{ formatCurrency(monthlySpending, wallet.currency) }}</h4>
                <small class="text-muted">{{ monthlyTransactions }} transactions</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-header bg-white border-bottom">
        <h5 class="mb-0">Quick Actions</h5>
      </div>
      <div class="card-body">
        <div class="row">
          <div class="col-md-3 mb-3">
            <button class="btn btn-outline-primary w-100 h-100 d-flex flex-column align-items-center justify-content-center p-3" @click="showAddFundsModal = true">
              <i class="fas fa-plus fa-2x mb-2"></i>
              <span>Add Funds</span>
            </button>
          </div>
          <div class="col-md-3 mb-3">
            <button class="btn btn-outline-success w-100 h-100 d-flex flex-column align-items-center justify-content-center p-3" @click="showBuyCreditModal = true">
              <i class="fas fa-coins fa-2x mb-2"></i>
              <span>Buy Credits</span>
            </button>
          </div>
          <div class="col-md-3 mb-3">
            <button class="btn btn-outline-info w-100 h-100 d-flex flex-column align-items-center justify-content-center p-3" @click="showWithdrawModal = true">
              <i class="fas fa-money-bill-wave fa-2x mb-2"></i>
              <span>Withdraw</span>
            </button>
          </div>
          <div class="col-md-3 mb-3">
            <button class="btn btn-outline-secondary w-100 h-100 d-flex flex-column align-items-center justify-content-center p-3" @click="showTransferModal = true">
              <i class="fas fa-exchange-alt fa-2x mb-2"></i>
              <span>Transfer</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Spending Analytics -->
    <div class="row mb-4">
      <div class="col-md-8">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom d-flex justify-content-between align-items-center">
            <h5 class="mb-0">Spending Overview</h5>
            <select v-model="analyticsFilter" class="form-select form-select-sm" style="width: auto;">
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 3 months</option>
              <option value="365">Last year</option>
            </select>
          </div>
          <div class="card-body">
            <canvas ref="spendingChart" height="300"></canvas>
          </div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom">
            <h5 class="mb-0">Spending by Category</h5>
          </div>
          <div class="card-body">
            <div v-for="category in spendingCategories" :key="category.name" class="d-flex justify-content-between align-items-center mb-3">
              <div class="d-flex align-items-center">
                <div class="rounded-circle me-3" :style="{ backgroundColor: category.color, width: '12px', height: '12px' }"></div>
                <span>{{ category.name }}</span>
              </div>
              <div class="text-end">
                <div class="fw-bold">{{ formatCurrency(category.amount, wallet.currency) }}</div>
                <small class="text-muted">{{ category.percentage }}%</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Transaction History -->
    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white border-bottom d-flex justify-content-between align-items-center">
        <h5 class="mb-0">Transaction History</h5>
        <div class="d-flex gap-2">
          <select v-model="transactionFilter.type" class="form-select form-select-sm" style="width: auto;">
            <option value="">All Types</option>
            <option value="deposit">Deposits</option>
            <option value="withdrawal">Withdrawals</option>
            <option value="purchase">Purchases</option>
            <option value="refund">Refunds</option>
            <option value="transfer">Transfers</option>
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
        <div v-else-if="walletTransactions.length === 0" class="text-center py-4">
          <i class="fas fa-history fa-3x text-muted mb-3"></i>
          <h5 class="text-muted">No Transactions</h5>
          <p class="text-muted">Your wallet transactions will appear here</p>
        </div>
        <div v-else class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>Type</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Balance</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="transaction in walletTransactions" :key="transaction.id">
                <td>
                  <div class="d-flex align-items-center">
                    <i :class="getTransactionIcon(transaction.type)" class="me-2"></i>
                    <span class="text-capitalize">{{ transaction.type }}</span>
                  </div>
                </td>
                <td>
                  <div>
                    <div>{{ transaction.description }}</div>
                    <small class="text-muted">{{ transaction.reference || transaction.id }}</small>
                  </div>
                </td>
                <td>
                  <span class="fw-bold" :class="transaction.type === 'withdrawal' || transaction.type === 'purchase' ? 'text-danger' : 'text-success'">
                    {{ transaction.type === 'withdrawal' || transaction.type === 'purchase' ? '-' : '+' }}{{ formatCurrency(transaction.amount, transaction.currency) }}
                  </span>
                </td>
                <td>{{ formatCurrency(transaction.balanceAfter, transaction.currency) }}</td>
                <td>
                  <div>{{ formatDate(transaction.createdAt) }}</div>
                  <small class="text-muted">{{ formatTime(transaction.createdAt) }}</small>
                </td>
                <td>
                  <span class="badge" :class="`bg-${getTransactionStatusColor(transaction.status)}`">
                    {{ transaction.status.toUpperCase() }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Add Funds Modal -->
    <div class="modal fade" id="addFundsModal" tabindex="-1" v-if="showAddFundsModal">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Add Funds to Wallet</h5>
            <button type="button" class="btn-close" @click="showAddFundsModal = false"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="addFunds">
              <div class="mb-3">
                <label class="form-label">Amount</label>
                <div class="input-group">
                  <span class="input-group-text">{{ getCurrencySymbol(wallet.currency) }}</span>
                  <input v-model="addFundsForm.amount" type="number" class="form-control" min="10" step="0.01" required>
                </div>
                <div class="form-text">Minimum amount: {{ formatCurrency(1000, wallet.currency) }}</div>
              </div>
              <div class="mb-3">
                <label class="form-label">Payment Method</label>
                <select v-model="addFundsForm.paymentMethodId" class="form-select" required>
                  <option value="">Select payment method</option>
                  <option v-for="method in paymentMethods" :key="method.id" :value="method.id">
                    {{ method.details.brand?.toUpperCase() || method.type.toUpperCase() }} •••• {{ method.details.last4 }}
                  </option>
                </select>
              </div>
              <div class="mb-3">
                <label class="form-label">Description (Optional)</label>
                <input v-model="addFundsForm.description" type="text" class="form-control" placeholder="Add funds to wallet">
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="showAddFundsModal = false">Cancel</button>
            <button type="button" class="btn btn-primary" @click="addFunds" :disabled="loading.addFunds">
              <span v-if="loading.addFunds" class="spinner-border spinner-border-sm me-2"></span>
              Add {{ formatCurrency(addFundsForm.amount * 100, wallet.currency) }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Buy Credits Modal -->
    <div class="modal fade" id="buyCreditModal" tabindex="-1" v-if="showBuyCreditModal">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Buy Credits</h5>
            <button type="button" class="btn-close" @click="showBuyCreditModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="row mb-3">
              <div v-for="package in creditPackages" :key="package.id" class="col-md-4 mb-3">
                <div class="card border" :class="{ 'border-primary': buyCreditForm.packageId === package.id }" @click="buyCreditForm.packageId = package.id" style="cursor: pointer;">
                  <div class="card-body text-center">
                    <h5>{{ package.credits.toLocaleString() }}</h5>
                    <p class="text-muted mb-2">Credits</p>
                    <h6 class="text-primary">{{ formatCurrency(package.price, wallet.currency) }}</h6>
                    <small class="text-success" v-if="package.bonus > 0">+{{ package.bonus }}% Bonus</small>
                  </div>
                </div>
              </div>
            </div>
            <div class="mb-3">
              <label class="form-label">Payment Method</label>
              <select v-model="buyCreditForm.paymentMethodId" class="form-select" required>
                <option value="">Select payment method</option>
                <option v-for="method in paymentMethods" :key="method.id" :value="method.id">
                  {{ method.details.brand?.toUpperCase() || method.type.toUpperCase() }} •••• {{ method.details.last4 }}
                </option>
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="showBuyCreditModal = false">Cancel</button>
            <button type="button" class="btn btn-primary" @click="buyCredits" :disabled="loading.buyCredits || !buyCreditForm.packageId">
              <span v-if="loading.buyCredits" class="spinner-border spinner-border-sm me-2"></span>
              Buy Credits
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Withdraw Modal -->
    <div class="modal fade" id="withdrawModal" tabindex="-1" v-if="showWithdrawModal">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Withdraw Funds</h5>
            <button type="button" class="btn-close" @click="showWithdrawModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="alert alert-info">
              <i class="fas fa-info-circle me-2"></i>
              Withdrawals are processed within 1-3 business days. Minimum withdrawal: {{ formatCurrency(5000, wallet.currency) }}
            </div>
            <form @submit.prevent="withdrawFunds">
              <div class="mb-3">
                <label class="form-label">Amount</label>
                <div class="input-group">
                  <span class="input-group-text">{{ getCurrencySymbol(wallet.currency) }}</span>
                  <input v-model="withdrawForm.amount" type="number" class="form-control" :min="50" :max="wallet.balance / 100" step="0.01" required>
                </div>
                <div class="form-text">Available: {{ formatCurrency(wallet.balance, wallet.currency) }}</div>
              </div>
              <div class="mb-3">
                <label class="form-label">Bank Account</label>
                <select v-model="withdrawForm.bankAccountId" class="form-select" required>
                  <option value="">Select bank account</option>
                  <option v-for="account in bankAccounts" :key="account.id" :value="account.id">
                    {{ account.bankName }} - {{ account.accountType }} •••• {{ account.last4 }}
                  </option>
                </select>
              </div>
              <div class="mb-3">
                <label class="form-label">Reason (Optional)</label>
                <input v-model="withdrawForm.reason" type="text" class="form-control" placeholder="Withdrawal reason">
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="showWithdrawModal = false">Cancel</button>
            <button type="button" class="btn btn-primary" @click="withdrawFunds" :disabled="loading.withdraw">
              <span v-if="loading.withdraw" class="spinner-border spinner-border-sm me-2"></span>
              Withdraw {{ formatCurrency(withdrawForm.amount * 100, wallet.currency) }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { Chart, registerables } from 'chart.js'
import { usePayment } from '@/services/paymentService'
import { useFinancial } from '@/services/financialService'

Chart.register(...registerables)

// Composables
const { paymentService, formatAmount } = usePayment()
const { financialService, formatCurrency } = useFinancial()

// Reactive data
const wallet = ref({
  balance: 0,
  currency: 'USD',
  credits: 0,
  creditsValue: 0
})

const paymentMethods = ref([])
const bankAccounts = ref([])
const walletTransactions = ref([])
const spendingCategories = ref([])
const monthlySpending = ref(0)
const monthlyTransactions = ref(0)

// Modal states
const showAddFundsModal = ref(false)
const showBuyCreditModal = ref(false)
const showWithdrawModal = ref(false)
const showTransferModal = ref(false)

// Loading states
const loading = ref({
  wallet: false,
  transactions: false,
  addFunds: false,
  buyCredits: false,
  withdraw: false
})

// Forms
const addFundsForm = ref({
  amount: 100,
  paymentMethodId: '',
  description: 'Add funds to wallet'
})

const buyCreditForm = ref({
  packageId: '',
  paymentMethodId: ''
})

const withdrawForm = ref({
  amount: 0,
  bankAccountId: '',
  reason: ''
})

// Filters
const analyticsFilter = ref('30')
const transactionFilter = ref({
  type: '',
  status: ''
})

// Chart
const spendingChart = ref(null)
let chartInstance = null

// Credit packages
const creditPackages = ref([
  { id: '1', credits: 1000, price: 1000, bonus: 0 },
  { id: '2', credits: 5000, price: 4500, bonus: 10 },
  { id: '3', credits: 10000, price: 8000, bonus: 20 }
])

// Methods
const loadWallet = async () => {
  loading.value.wallet = true
  try {
    // Mock wallet data - replace with actual API call
    wallet.value = {
      balance: 25000, // in cents
      currency: 'USD',
      credits: 1500,
      creditsValue: 1500 // 1 credit = 1 cent
    }
  } catch (error) {
    console.error('Failed to load wallet:', error)
  } finally {
    loading.value.wallet = false
  }
}

const loadTransactions = async () => {
  loading.value.transactions = true
  try {
    // Mock transaction data - replace with actual API call
    walletTransactions.value = [
      {
        id: '1',
        type: 'deposit',
        description: 'Added funds via Stripe',
        amount: 10000,
        currency: 'USD',
        balanceAfter: 25000,
        status: 'completed',
        reference: 'dep_1234567890',
        createdAt: new Date()
      },
      {
        id: '2',
        type: 'purchase',
        description: 'Campaign spending',
        amount: 5000,
        currency: 'USD',
        balanceAfter: 20000,
        status: 'completed',
        reference: 'pur_0987654321',
        createdAt: new Date(Date.now() - 86400000)
      }
    ]
  } catch (error) {
    console.error('Failed to load transactions:', error)
  } finally {
    loading.value.transactions = false
  }
}

const loadPaymentMethods = async () => {
  try {
    paymentMethods.value = await paymentService.getPaymentMethods()
  } catch (error) {
    console.error('Failed to load payment methods:', error)
  }
}

const loadSpendingData = async () => {
  try {
    // Mock spending data - replace with actual API call
    spendingCategories.value = [
      { name: 'Campaigns', amount: 15000, percentage: 60, color: '#0d6efd' },
      { name: 'Subscriptions', amount: 5000, percentage: 20, color: '#198754' },
      { name: 'Credits', amount: 3000, percentage: 12, color: '#ffc107' },
      { name: 'Other', amount: 2000, percentage: 8, color: '#6c757d' }
    ]
    
    monthlySpending.value = 25000
    monthlyTransactions.value = 45
  } catch (error) {
    console.error('Failed to load spending data:', error)
  }
}

const createSpendingChart = async () => {
  await nextTick()
  if (!spendingChart.value) return

  const ctx = spendingChart.value.getContext('2d')
  
  if (chartInstance) {
    chartInstance.destroy()
  }

  // Mock chart data - replace with actual API call
  const chartData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [{
      label: 'Spending',
      data: [5000, 7500, 6000, 6500],
      borderColor: '#0d6efd',
      backgroundColor: 'rgba(13, 110, 253, 0.1)',
      tension: 0.4,
      fill: true
    }]
  }

  chartInstance = new Chart(ctx, {
    type: 'line',
    data: chartData,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return formatCurrency(value, wallet.value.currency)
            }
          }
        }
      }
    }
  })
}

const addFunds = async () => {
  loading.value.addFunds = true
  try {
    // Mock API call - replace with actual implementation
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    wallet.value.balance += addFundsForm.value.amount * 100
    showAddFundsModal.value = false
    await loadTransactions()
  } catch (error) {
    console.error('Failed to add funds:', error)
  } finally {
    loading.value.addFunds = false
  }
}

const buyCredits = async () => {
  loading.value.buyCredits = true
  try {
    // Mock API call - replace with actual implementation
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    const selectedPackage = creditPackages.value.find(p => p.id === buyCreditForm.value.packageId)
    if (selectedPackage) {
      wallet.value.credits += selectedPackage.credits
      wallet.value.creditsValue += selectedPackage.credits
    }
    
    showBuyCreditModal.value = false
    await loadTransactions()
  } catch (error) {
    console.error('Failed to buy credits:', error)
  } finally {
    loading.value.buyCredits = false
  }
}

const withdrawFunds = async () => {
  loading.value.withdraw = true
  try {
    // Mock API call - replace with actual implementation
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    wallet.value.balance -= withdrawForm.value.amount * 100
    showWithdrawModal.value = false
    await loadTransactions()
  } catch (error) {
    console.error('Failed to withdraw funds:', error)
  } finally {
    loading.value.withdraw = false
  }
}

const refreshWallet = async () => {
  await Promise.all([
    loadWallet(),
    loadTransactions(),
    loadSpendingData()
  ])
}

const exportTransactions = async () => {
  try {
    // Mock export - replace with actual implementation
    const csvContent = walletTransactions.value.map(t => 
      `${t.type},${t.description},${t.amount},${t.currency},${t.createdAt}`
    ).join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `wallet-transactions-${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Failed to export transactions:', error)
  }
}

// Utility methods
const getCurrencySymbol = (currency: string) => {
  const symbols = { USD: '$', EUR: '€', GBP: '£' }
  return symbols[currency] || currency
}

const getTransactionIcon = (type: string) => {
  const icons = {
    deposit: 'fas fa-arrow-down text-success',
    withdrawal: 'fas fa-arrow-up text-danger',
    purchase: 'fas fa-shopping-cart text-primary',
    refund: 'fas fa-undo text-info',
    transfer: 'fas fa-exchange-alt text-warning'
  }
  return icons[type] || 'fas fa-circle'
}

const getTransactionStatusColor = (status: string) => {
  const colors = {
    completed: 'success',
    pending: 'warning',
    failed: 'danger',
    cancelled: 'secondary'
  }
  return colors[status] || 'secondary'
}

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

// Watchers
watch(analyticsFilter, () => {
  createSpendingChart()
})

// Lifecycle
onMounted(async () => {
  await Promise.all([
    loadWallet(),
    loadTransactions(),
    loadPaymentMethods(),
    loadSpendingData()
  ])
  
  await createSpendingChart()
})
</script>

<style scoped>
.wallet-system {
  padding: 1.5rem;
}

.bg-gradient-primary {
  background: linear-gradient(135deg, #0d6efd 0%, #0056b3 100%);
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

canvas {
  max-height: 300px;
}
</style>


