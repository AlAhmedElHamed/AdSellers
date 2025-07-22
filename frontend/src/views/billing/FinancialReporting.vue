<template>
  <div class="financial-reporting">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-0">Financial Reports</h1>
        <p class="text-muted mb-0">Comprehensive financial analytics and reporting dashboard</p>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-primary" @click="refreshReports">
          <i class="fas fa-sync-alt me-2"></i>Refresh
        </button>
        <div class="dropdown">
          <button class="btn btn-primary dropdown-toggle" type="button" data-bs-toggle="dropdown">
            <i class="fas fa-download me-2"></i>Export
          </button>
          <ul class="dropdown-menu">
            <li><a class="dropdown-item" href="#" @click="exportReport('pdf')">
              <i class="fas fa-file-pdf me-2"></i>Export as PDF
            </a></li>
            <li><a class="dropdown-item" href="#" @click="exportReport('excel')">
              <i class="fas fa-file-excel me-2"></i>Export as Excel
            </a></li>
            <li><a class="dropdown-item" href="#" @click="exportReport('csv')">
              <i class="fas fa-file-csv me-2"></i>Export as CSV
            </a></li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Date Range Filter -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body">
        <div class="row align-items-center">
          <div class="col-md-3">
            <label class="form-label">Date Range</label>
            <select v-model="dateRange" class="form-select" @change="loadReports">
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 3 months</option>
              <option value="180">Last 6 months</option>
              <option value="365">Last year</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>
          <div class="col-md-4" v-if="dateRange === 'custom'">
            <div class="row">
              <div class="col-6">
                <label class="form-label">From</label>
                <input v-model="customDateRange.from" type="date" class="form-control" @change="loadReports">
              </div>
              <div class="col-6">
                <label class="form-label">To</label>
                <input v-model="customDateRange.to" type="date" class="form-control" @change="loadReports">
              </div>
            </div>
          </div>
          <div class="col-md-3">
            <label class="form-label">Report Type</label>
            <select v-model="reportType" class="form-select" @change="loadReports">
              <option value="overview">Overview</option>
              <option value="revenue">Revenue Analysis</option>
              <option value="expenses">Expense Analysis</option>
              <option value="profit">Profit & Loss</option>
              <option value="cash-flow">Cash Flow</option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label">&nbsp;</label>
            <button class="btn btn-outline-secondary w-100" @click="loadReports">
              <i class="fas fa-filter me-2"></i>Apply
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Key Metrics Cards -->
    <div class="row mb-4">
      <div class="col-md-3">
        <div class="card border-0 shadow-sm bg-gradient-success text-white">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <i class="fas fa-dollar-sign fa-2x opacity-75"></i>
              </div>
              <div class="flex-grow-1 ms-3">
                <h6 class="mb-1 opacity-75">Total Revenue</h6>
                <h3 class="mb-0">{{ formatCurrency(metrics.totalRevenue, 'USD') }}</h3>
                <small class="opacity-75">
                  <i :class="metrics.revenueChange >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                  {{ Math.abs(metrics.revenueChange) }}% vs last period
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm bg-gradient-danger text-white">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <i class="fas fa-credit-card fa-2x opacity-75"></i>
              </div>
              <div class="flex-grow-1 ms-3">
                <h6 class="mb-1 opacity-75">Total Expenses</h6>
                <h3 class="mb-0">{{ formatCurrency(metrics.totalExpenses, 'USD') }}</h3>
                <small class="opacity-75">
                  <i :class="metrics.expenseChange >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                  {{ Math.abs(metrics.expenseChange) }}% vs last period
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm bg-gradient-primary text-white">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <i class="fas fa-chart-line fa-2x opacity-75"></i>
              </div>
              <div class="flex-grow-1 ms-3">
                <h6 class="mb-1 opacity-75">Net Profit</h6>
                <h3 class="mb-0">{{ formatCurrency(metrics.netProfit, 'USD') }}</h3>
                <small class="opacity-75">
                  <i :class="metrics.profitChange >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                  {{ Math.abs(metrics.profitChange) }}% vs last period
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm bg-gradient-info text-white">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <i class="fas fa-percentage fa-2x opacity-75"></i>
              </div>
              <div class="flex-grow-1 ms-3">
                <h6 class="mb-1 opacity-75">Profit Margin</h6>
                <h3 class="mb-0">{{ metrics.profitMargin }}%</h3>
                <small class="opacity-75">
                  <i :class="metrics.marginChange >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                  {{ Math.abs(metrics.marginChange) }}% vs last period
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="row mb-4">
      <div class="col-md-8">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom d-flex justify-content-between align-items-center">
            <h5 class="mb-0">Revenue vs Expenses</h5>
            <div class="btn-group btn-group-sm" role="group">
              <input type="radio" class="btn-check" name="chartType" id="line" value="line" v-model="chartType" @change="updateChart">
              <label class="btn btn-outline-primary" for="line">Line</label>
              <input type="radio" class="btn-check" name="chartType" id="bar" value="bar" v-model="chartType" @change="updateChart">
              <label class="btn btn-outline-primary" for="bar">Bar</label>
            </div>
          </div>
          <div class="card-body">
            <canvas ref="revenueExpenseChart" height="300"></canvas>
          </div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom">
            <h5 class="mb-0">Expense Breakdown</h5>
          </div>
          <div class="card-body">
            <canvas ref="expenseBreakdownChart" height="300"></canvas>
          </div>
        </div>
      </div>
    </div>

    <!-- Detailed Reports -->
    <div class="row mb-4">
      <div class="col-md-6">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom d-flex justify-content-between align-items-center">
            <h5 class="mb-0">Revenue Sources</h5>
            <button class="btn btn-sm btn-outline-primary" @click="showRevenueDetails = !showRevenueDetails">
              <i :class="showRevenueDetails ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
            </button>
          </div>
          <div class="card-body" v-show="showRevenueDetails">
            <div v-for="source in revenueSources" :key="source.name" class="d-flex justify-content-between align-items-center mb-3">
              <div class="d-flex align-items-center">
                <div class="rounded-circle me-3" :style="{ backgroundColor: source.color, width: '12px', height: '12px' }"></div>
                <div>
                  <div class="fw-bold">{{ source.name }}</div>
                  <small class="text-muted">{{ source.transactions }} transactions</small>
                </div>
              </div>
              <div class="text-end">
                <div class="fw-bold">{{ formatCurrency(source.amount, 'USD') }}</div>
                <small class="text-muted">{{ source.percentage }}%</small>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom d-flex justify-content-between align-items-center">
            <h5 class="mb-0">Top Expenses</h5>
            <button class="btn btn-sm btn-outline-primary" @click="showExpenseDetails = !showExpenseDetails">
              <i :class="showExpenseDetails ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
            </button>
          </div>
          <div class="card-body" v-show="showExpenseDetails">
            <div v-for="expense in topExpenses" :key="expense.name" class="d-flex justify-content-between align-items-center mb-3">
              <div class="d-flex align-items-center">
                <div class="rounded-circle me-3" :style="{ backgroundColor: expense.color, width: '12px', height: '12px' }"></div>
                <div>
                  <div class="fw-bold">{{ expense.name }}</div>
                  <small class="text-muted">{{ expense.transactions }} transactions</small>
                </div>
              </div>
              <div class="text-end">
                <div class="fw-bold">{{ formatCurrency(expense.amount, 'USD') }}</div>
                <small class="text-muted">{{ expense.percentage }}%</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Cash Flow Analysis -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-header bg-white border-bottom">
        <h5 class="mb-0">Cash Flow Analysis</h5>
      </div>
      <div class="card-body">
        <canvas ref="cashFlowChart" height="200"></canvas>
      </div>
    </div>

    <!-- Financial Ratios -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-header bg-white border-bottom">
        <h5 class="mb-0">Financial Ratios</h5>
      </div>
      <div class="card-body">
        <div class="row">
          <div class="col-md-3">
            <div class="text-center p-3 border rounded">
              <h4 class="text-primary mb-1">{{ financialRatios.currentRatio }}</h4>
              <small class="text-muted">Current Ratio</small>
            </div>
          </div>
          <div class="col-md-3">
            <div class="text-center p-3 border rounded">
              <h4 class="text-success mb-1">{{ financialRatios.quickRatio }}</h4>
              <small class="text-muted">Quick Ratio</small>
            </div>
          </div>
          <div class="col-md-3">
            <div class="text-center p-3 border rounded">
              <h4 class="text-info mb-1">{{ financialRatios.debtToEquity }}</h4>
              <small class="text-muted">Debt-to-Equity</small>
            </div>
          </div>
          <div class="col-md-3">
            <div class="text-center p-3 border rounded">
              <h4 class="text-warning mb-1">{{ financialRatios.returnOnAssets }}%</h4>
              <small class="text-muted">Return on Assets</small>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Transaction Summary Table -->
    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white border-bottom d-flex justify-content-between align-items-center">
        <h5 class="mb-0">Recent Transactions</h5>
        <div class="d-flex gap-2">
          <select v-model="transactionFilter" class="form-select form-select-sm" style="width: auto;">
            <option value="">All Categories</option>
            <option value="revenue">Revenue</option>
            <option value="expense">Expenses</option>
            <option value="transfer">Transfers</option>
          </select>
          <button class="btn btn-sm btn-outline-primary" @click="viewAllTransactions">
            View All
          </button>
        </div>
      </div>
      <div class="card-body p-0">
        <div v-if="loading.transactions" class="text-center py-4">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        </div>
        <div v-else class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="transaction in filteredTransactions" :key="transaction.id">
                <td>
                  <div>{{ formatDate(transaction.date) }}</div>
                  <small class="text-muted">{{ formatTime(transaction.date) }}</small>
                </td>
                <td>
                  <div>{{ transaction.description }}</div>
                  <small class="text-muted">{{ transaction.reference }}</small>
                </td>
                <td>
                  <span class="badge bg-light text-dark">{{ transaction.category }}</span>
                </td>
                <td>
                  <span class="badge" :class="`bg-${getTransactionTypeColor(transaction.type)}`">
                    {{ transaction.type.toUpperCase() }}
                  </span>
                </td>
                <td>
                  <span class="fw-bold" :class="transaction.type === 'expense' ? 'text-danger' : 'text-success'">
                    {{ transaction.type === 'expense' ? '-' : '+' }}{{ formatCurrency(transaction.amount, 'USD') }}
                  </span>
                </td>
                <td>
                  <span class="badge" :class="`bg-${getStatusColor(transaction.status)}`">
                    {{ transaction.status.toUpperCase() }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { Chart, registerables } from 'chart.js'
import { useFinancial } from '@/services/financialService'

Chart.register(...registerables)

// Composables
const { financialService, formatCurrency } = useFinancial()

// Reactive data
const dateRange = ref('30')
const customDateRange = ref({
  from: '',
  to: ''
})
const reportType = ref('overview')
const chartType = ref('line')
const transactionFilter = ref('')

const showRevenueDetails = ref(true)
const showExpenseDetails = ref(true)

const loading = ref({
  reports: false,
  transactions: false
})

// Financial metrics
const metrics = ref({
  totalRevenue: 125000,
  totalExpenses: 85000,
  netProfit: 40000,
  profitMargin: 32,
  revenueChange: 12.5,
  expenseChange: -8.2,
  profitChange: 15.3,
  marginChange: 2.1
})

// Revenue sources
const revenueSources = ref([
  { name: 'Subscriptions', amount: 75000, percentage: 60, transactions: 150, color: '#0d6efd' },
  { name: 'One-time Payments', amount: 30000, percentage: 24, transactions: 89, color: '#198754' },
  { name: 'Credits', amount: 15000, percentage: 12, transactions: 45, color: '#ffc107' },
  { name: 'Other', amount: 5000, percentage: 4, transactions: 12, color: '#6c757d' }
])

// Top expenses
const topExpenses = ref([
  { name: 'Marketing', amount: 35000, percentage: 41, transactions: 78, color: '#dc3545' },
  { name: 'Infrastructure', amount: 25000, percentage: 29, transactions: 34, color: '#fd7e14' },
  { name: 'Staff', amount: 15000, percentage: 18, transactions: 12, color: '#6f42c1' },
  { name: 'Other', amount: 10000, percentage: 12, transactions: 23, color: '#20c997' }
])

// Financial ratios
const financialRatios = ref({
  currentRatio: 2.5,
  quickRatio: 1.8,
  debtToEquity: 0.3,
  returnOnAssets: 15.2
})

// Transactions
const transactions = ref([
  {
    id: '1',
    date: new Date(),
    description: 'Monthly subscription payment',
    category: 'Subscriptions',
    type: 'revenue',
    amount: 2500,
    status: 'completed',
    reference: 'REV-001'
  },
  {
    id: '2',
    date: new Date(Date.now() - 86400000),
    description: 'Facebook Ads campaign',
    category: 'Marketing',
    type: 'expense',
    amount: 1200,
    status: 'completed',
    reference: 'EXP-001'
  },
  {
    id: '3',
    date: new Date(Date.now() - 172800000),
    description: 'AWS hosting fees',
    category: 'Infrastructure',
    type: 'expense',
    amount: 850,
    status: 'completed',
    reference: 'EXP-002'
  }
])

// Chart references
const revenueExpenseChart = ref(null)
const expenseBreakdownChart = ref(null)
const cashFlowChart = ref(null)

let revenueExpenseChartInstance = null
let expenseBreakdownChartInstance = null
let cashFlowChartInstance = null

// Computed
const filteredTransactions = computed(() => {
  if (!transactionFilter.value) return transactions.value
  return transactions.value.filter(t => t.category.toLowerCase().includes(transactionFilter.value.toLowerCase()))
})

// Methods
const loadReports = async () => {
  loading.value.reports = true
  try {
    // Mock API call - replace with actual implementation
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Update charts after loading data
    await nextTick()
    createCharts()
  } catch (error) {
    console.error('Failed to load reports:', error)
  } finally {
    loading.value.reports = false
  }
}

const createCharts = async () => {
  await nextTick()
  createRevenueExpenseChart()
  createExpenseBreakdownChart()
  createCashFlowChart()
}

const createRevenueExpenseChart = () => {
  if (!revenueExpenseChart.value) return

  const ctx = revenueExpenseChart.value.getContext('2d')
  
  if (revenueExpenseChartInstance) {
    revenueExpenseChartInstance.destroy()
  }

  const chartData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [
      {
        label: 'Revenue',
        data: [30000, 35000, 32000, 28000],
        borderColor: '#198754',
        backgroundColor: chartType.value === 'bar' ? '#198754' : 'rgba(25, 135, 84, 0.1)',
        tension: 0.4,
        fill: chartType.value === 'line'
      },
      {
        label: 'Expenses',
        data: [20000, 22000, 25000, 18000],
        borderColor: '#dc3545',
        backgroundColor: chartType.value === 'bar' ? '#dc3545' : 'rgba(220, 53, 69, 0.1)',
        tension: 0.4,
        fill: chartType.value === 'line'
      }
    ]
  }

  revenueExpenseChartInstance = new Chart(ctx, {
    type: chartType.value,
    data: chartData,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top'
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return formatCurrency(value, 'USD')
            }
          }
        }
      }
    }
  })
}

const createExpenseBreakdownChart = () => {
  if (!expenseBreakdownChart.value) return

  const ctx = expenseBreakdownChart.value.getContext('2d')
  
  if (expenseBreakdownChartInstance) {
    expenseBreakdownChartInstance.destroy()
  }

  const chartData = {
    labels: topExpenses.value.map(e => e.name),
    datasets: [{
      data: topExpenses.value.map(e => e.amount),
      backgroundColor: topExpenses.value.map(e => e.color),
      borderWidth: 0
    }]
  }

  expenseBreakdownChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: chartData,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom'
        }
      }
    }
  })
}

const createCashFlowChart = () => {
  if (!cashFlowChart.value) return

  const ctx = cashFlowChart.value.getContext('2d')
  
  if (cashFlowChartInstance) {
    cashFlowChartInstance.destroy()
  }

  const chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Cash Flow',
      data: [10000, 15000, 8000, 22000, 18000, 25000],
      borderColor: '#0d6efd',
      backgroundColor: 'rgba(13, 110, 253, 0.1)',
      tension: 0.4,
      fill: true
    }]
  }

  cashFlowChartInstance = new Chart(ctx, {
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
              return formatCurrency(value, 'USD')
            }
          }
        }
      }
    }
  })
}

const updateChart = () => {
  createRevenueExpenseChart()
}

const refreshReports = async () => {
  await loadReports()
}

const exportReport = async (format: string) => {
  try {
    // Mock export - replace with actual implementation
    console.log(`Exporting report as ${format}`)
    
    // Generate mock data based on format
    let content = ''
    let filename = `financial-report-${new Date().toISOString().split('T')[0]}`
    
    if (format === 'csv') {
      content = transactions.value.map(t => 
        `${t.date.toISOString()},${t.description},${t.category},${t.type},${t.amount},${t.status}`
      ).join('\n')
      filename += '.csv'
      
      const blob = new Blob([content], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } else {
      // For PDF and Excel, you would typically call an API endpoint
      console.log(`${format.toUpperCase()} export would be handled by backend API`)
    }
  } catch (error) {
    console.error(`Failed to export report as ${format}:`, error)
  }
}

const viewAllTransactions = () => {
  // Navigate to detailed transactions view
  console.log('Navigate to all transactions')
}

// Utility methods
const getTransactionTypeColor = (type: string) => {
  const colors = {
    revenue: 'success',
    expense: 'danger',
    transfer: 'info'
  }
  return colors[type] || 'secondary'
}

const getStatusColor = (status: string) => {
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
watch(dateRange, () => {
  loadReports()
})

watch(reportType, () => {
  loadReports()
})

// Lifecycle
onMounted(async () => {
  await loadReports()
})
</script>

<style scoped>
.financial-reporting {
  padding: 1.5rem;
}

.bg-gradient-success {
  background: linear-gradient(135deg, #198754 0%, #146c43 100%);
}

.bg-gradient-danger {
  background: linear-gradient(135deg, #dc3545 0%, #b02a37 100%);
}

.bg-gradient-primary {
  background: linear-gradient(135deg, #0d6efd 0%, #0056b3 100%);
}

.bg-gradient-info {
  background: linear-gradient(135deg, #0dcaf0 0%, #087990 100%);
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

.btn-group .btn-check:checked + .btn {
  background-color: #0d6efd;
  border-color: #0d6efd;
  color: white;
}

canvas {
  max-height: 300px;
}

.border {
  border-color: #dee2e6 !important;
}

.rounded {
  border-radius: 0.375rem !important;
}
</style>
