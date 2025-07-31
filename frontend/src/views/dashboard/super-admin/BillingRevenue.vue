<template>
  <div class="billing-revenue">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">
          <i class="fas fa-chart-line"></i>
          Billing & Revenue
        </h1>
        <p class="page-description">
          Monitor platform revenue, billing analytics, and financial performance
        </p>
      </div>
      <div class="header-actions">
        <select v-model="selectedPeriod" class="form-select">
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
          <option value="1y">Last Year</option>
        </select>
        <button @click="exportReport" class="btn btn-outline-primary">
          <i class="fas fa-download me-2"></i>
          Export Report
        </button>
        <button @click="refreshData" class="btn btn-primary">
          <i class="fas fa-sync-alt me-2"></i>
          Refresh
        </button>
      </div>
    </div>

    <!-- Revenue Overview Cards -->
    <div class="revenue-overview">
      <div class="revenue-card total">
        <div class="card-icon">
          <i class="fas fa-dollar-sign"></i>
        </div>
        <div class="card-content">
          <div class="card-value">${{ formatCurrency(revenueData.total) }}</div>
          <div class="card-label">Total Revenue</div>
          <div class="card-change positive">
            <i class="fas fa-arrow-up"></i>
            +{{ revenueData.totalGrowth }}% vs last period
          </div>
        </div>
      </div>

      <div class="revenue-card recurring">
        <div class="card-icon">
          <i class="fas fa-sync"></i>
        </div>
        <div class="card-content">
          <div class="card-value">${{ formatCurrency(revenueData.recurring) }}</div>
          <div class="card-label">Recurring Revenue</div>
          <div class="card-change positive">
            <i class="fas fa-arrow-up"></i>
            +{{ revenueData.recurringGrowth }}% MRR
          </div>
        </div>
      </div>

      <div class="revenue-card oneTime">
        <div class="card-icon">
          <i class="fas fa-credit-card"></i>
        </div>
        <div class="card-content">
          <div class="card-value">${{ formatCurrency(revenueData.oneTime) }}</div>
          <div class="card-label">One-time Payments</div>
          <div class="card-change negative">
            <i class="fas fa-arrow-down"></i>
            -{{ revenueData.oneTimeChange }}% vs last period
          </div>
        </div>
      </div>

      <div class="revenue-card pending">
        <div class="card-icon">
          <i class="fas fa-clock"></i>
        </div>
        <div class="card-content">
          <div class="card-value">${{ formatCurrency(revenueData.pending) }}</div>
          <div class="card-label">Pending Revenue</div>
          <div class="card-change neutral">
            <i class="fas fa-minus"></i>
            {{ revenueData.pendingCount }} pending transactions
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content Grid -->
    <div class="content-grid">
      <!-- Revenue Chart -->
      <div class="chart-section">
        <div class="section-header">
          <h3>Revenue Trends</h3>
          <div class="chart-controls">
            <button 
              v-for="type in chartTypes" 
              :key="type.value"
              class="btn btn-sm" 
              :class="{ 'btn-primary': selectedChartType === type.value, 'btn-outline-secondary': selectedChartType !== type.value }"
              @click="selectedChartType = type.value"
            >
              {{ type.label }}
            </button>
          </div>
        </div>
        <div class="chart-container">
          <canvas ref="revenueChart" width="400" height="200"></canvas>
        </div>
      </div>

      <!-- Billing Analytics -->
      <div class="billing-analytics">
        <div class="section-header">
          <h3>Billing Analytics</h3>
        </div>
        <div class="analytics-grid">
          <div class="analytics-item">
            <div class="analytics-icon">
              <i class="fas fa-users"></i>
            </div>
            <div class="analytics-content">
              <div class="analytics-value">{{ billingAnalytics.activeSubscriptions.toLocaleString() }}</div>
              <div class="analytics-label">Active Subscriptions</div>
            </div>
          </div>
          <div class="analytics-item">
            <div class="analytics-icon">
              <i class="fas fa-percentage"></i>
            </div>
            <div class="analytics-content">
              <div class="analytics-value">{{ billingAnalytics.churnRate }}%</div>
              <div class="analytics-label">Churn Rate</div>
            </div>
          </div>
          <div class="analytics-item">
            <div class="analytics-icon">
              <i class="fas fa-chart-bar"></i>
            </div>
            <div class="analytics-content">
              <div class="analytics-value">${{ formatCurrency(billingAnalytics.avgRevenuePer) }}</div>
              <div class="analytics-label">ARPU</div>
            </div>
          </div>
          <div class="analytics-item">
            <div class="analytics-icon">
              <i class="fas fa-calendar-alt"></i>
            </div>
            <div class="analytics-content">
              <div class="analytics-value">{{ billingAnalytics.avgLifetime }} months</div>
              <div class="analytics-label">Avg Customer Lifetime</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Revenue Breakdown -->
    <div class="revenue-breakdown">
      <div class="section-header">
        <h3>Revenue Breakdown</h3>
        <div class="breakdown-controls">
          <select v-model="breakdownType" class="form-select form-select-sm">
            <option value="plan">By Plan</option>
            <option value="region">By Region</option>
            <option value="customer_type">By Customer Type</option>
          </select>
        </div>
      </div>
      <div class="breakdown-grid">
        <div v-for="item in revenueBreakdown" :key="item.name" class="breakdown-item">
          <div class="breakdown-info">
            <div class="breakdown-name">{{ item.name }}</div>
            <div class="breakdown-details">
              <span class="breakdown-revenue">${{ formatCurrency(item.revenue) }}</span>
              <span class="breakdown-percentage">{{ item.percentage }}%</span>
            </div>
          </div>
          <div class="breakdown-bar">
            <div class="breakdown-fill" :style="{ width: item.percentage + '%', backgroundColor: item.color }"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Transactions -->
    <div class="recent-transactions">
      <div class="section-header">
        <h3>Recent Transactions</h3>
        <div class="transaction-filters">
          <select v-model="transactionFilter" class="form-select form-select-sm">
            <option value="all">All Transactions</option>
            <option value="successful">Successful</option>
            <option value="failed">Failed</option>
            <option value="pending">Pending</option>
            <option value="refunded">Refunded</option>
          </select>
          <button @click="exportTransactions" class="btn btn-sm btn-outline-primary">
            <i class="fas fa-download"></i>
            Export
          </button>
        </div>
      </div>
      <div class="transactions-table">
        <table class="table table-hover">
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Customer</th>
              <th>Plan</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="transaction in filteredTransactions" :key="transaction.id">
              <td>
                <code>{{ transaction.id }}</code>
              </td>
              <td>
                <div class="customer-info">
                  <img :src="transaction.customer.avatar" :alt="transaction.customer.name" class="customer-avatar">
                  <div>
                    <div class="customer-name">{{ transaction.customer.name }}</div>
                    <div class="customer-email">{{ transaction.customer.email }}</div>
                  </div>
                </div>
              </td>
              <td>
                <span class="plan-badge" :class="transaction.plan.type">
                  {{ transaction.plan.name }}
                </span>
              </td>
              <td>
                <span class="amount">${{ formatCurrency(transaction.amount) }}</span>
              </td>
              <td>
                <span class="status-badge" :class="transaction.status">
                  <i :class="getStatusIcon(transaction.status)"></i>
                  {{ transaction.status }}
                </span>
              </td>
              <td>{{ formatDateTime(transaction.date) }}</td>
              <td>
                <div class="action-buttons">
                  <button @click="viewTransaction(transaction)" class="btn btn-sm btn-outline-primary">
                    <i class="fas fa-eye"></i>
                  </button>
                  <button v-if="transaction.status === 'successful'" @click="refundTransaction(transaction)" class="btn btn-sm btn-outline-warning">
                    <i class="fas fa-undo"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="pagination-container">
        <nav>
          <ul class="pagination pagination-sm">
            <li class="page-item" :class="{ disabled: currentPage === 1 }">
              <button class="page-link" @click="changePage(currentPage - 1)">
                <i class="fas fa-chevron-left"></i>
              </button>
            </li>
            <li 
              v-for="page in visiblePages" 
              :key="page" 
              class="page-item" 
              :class="{ active: page === currentPage }"
            >
              <button class="page-link" @click="changePage(page)">{{ page }}</button>
            </li>
            <li class="page-item" :class="{ disabled: currentPage === totalPages }">
              <button class="page-link" @click="changePage(currentPage + 1)">
                <i class="fas fa-chevron-right"></i>
              </button>
            </li>
          </ul>
        </nav>
        <div class="pagination-info">
          Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to {{ Math.min(currentPage * itemsPerPage, totalTransactions) }} of {{ totalTransactions }} transactions
        </div>
      </div>
    </div>

    <!-- Payment Methods Analytics -->
    <div class="payment-methods">
      <div class="section-header">
        <h3>Payment Methods</h3>
      </div>
      <div class="payment-methods-grid">
        <div v-for="method in paymentMethods" :key="method.type" class="payment-method-card">
          <div class="method-icon">
            <i :class="method.icon"></i>
          </div>
          <div class="method-content">
            <div class="method-name">{{ method.name }}</div>
            <div class="method-stats">
              <div class="method-revenue">${{ formatCurrency(method.revenue) }}</div>
              <div class="method-percentage">{{ method.percentage }}% of total</div>
              <div class="method-transactions">{{ method.transactions.toLocaleString() }} transactions</div>
            </div>
          </div>
          <div class="method-trend" :class="method.trend">
            <i :class="method.trend === 'up' ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
            {{ method.change }}%
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

const notificationStore = useNotificationStore()

// State
const selectedPeriod = ref('30d')
const selectedChartType = ref('revenue')
const breakdownType = ref('plan')
const transactionFilter = ref('all')
const currentPage = ref(1)
const itemsPerPage = ref(10)
const totalTransactions = ref(1250)
const revenueChart = ref(null)

// Revenue Data
const revenueData = ref({
  total: 2847592,
  totalGrowth: 12.5,
  recurring: 2156890,
  recurringGrowth: 8.3,
  oneTime: 690702,
  oneTimeChange: 5.2,
  pending: 45890,
  pendingCount: 23
})

// Billing Analytics
const billingAnalytics = ref({
  activeSubscriptions: 8947,
  churnRate: 2.3,
  avgRevenuePer: 89.50,
  avgLifetime: 18
})

// Chart Types
const chartTypes = ref([
  { value: 'revenue', label: 'Revenue' },
  { value: 'subscriptions', label: 'Subscriptions' },
  { value: 'churn', label: 'Churn Rate' }
])

// Revenue Breakdown
const revenueBreakdown = ref([
  { name: 'Enterprise Plan', revenue: 1423796, percentage: 50, color: '#667eea' },
  { name: 'Professional Plan', revenue: 854279, percentage: 30, color: '#28a745' },
  { name: 'Starter Plan', revenue: 426140, percentage: 15, color: '#17a2b8' },
  { name: 'Custom Plans', revenue: 142379, percentage: 5, color: '#ffc107' }
])

// Recent Transactions
const recentTransactions = ref([
  {
    id: 'txn_1234567890',
    customer: {
      name: 'Acme Corporation',
      email: 'billing@acme.com',
      avatar: 'https://ui-avatars.com/api/?name=Acme+Corporation&background=667eea&color=fff'
    },
    plan: { name: 'Enterprise', type: 'enterprise' },
    amount: 2999.00,
    status: 'successful',
    date: new Date('2024-01-10T10:30:00')
  },
  {
    id: 'txn_0987654321',
    customer: {
      name: 'TechStart Inc',
      email: 'finance@techstart.com',
      avatar: 'https://ui-avatars.com/api/?name=TechStart+Inc&background=28a745&color=fff'
    },
    plan: { name: 'Professional', type: 'professional' },
    amount: 599.00,
    status: 'successful',
    date: new Date('2024-01-10T09:45:00')
  },
  {
    id: 'txn_1122334455',
    customer: {
      name: 'Digital Agency',
      email: 'accounts@digitalagency.com',
      avatar: 'https://ui-avatars.com/api/?name=Digital+Agency&background=17a2b8&color=fff'
    },
    plan: { name: 'Starter', type: 'starter' },
    amount: 99.00,
    status: 'failed',
    date: new Date('2024-01-10T08:20:00')
  },
  {
    id: 'txn_5566778899',
    customer: {
      name: 'Marketing Pro',
      email: 'billing@marketingpro.com',
      avatar: 'https://ui-avatars.com/api/?name=Marketing+Pro&background=ffc107&color=000'
    },
    plan: { name: 'Professional', type: 'professional' },
    amount: 599.00,
    status: 'pending',
    date: new Date('2024-01-10T07:15:00')
  },
  {
    id: 'txn_9988776655',
    customer: {
      name: 'Global Ads',
      email: 'finance@globalads.com',
      avatar: 'https://ui-avatars.com/api/?name=Global+Ads&background=dc3545&color=fff'
    },
    plan: { name: 'Enterprise', type: 'enterprise' },
    amount: 2999.00,
    status: 'refunded',
    date: new Date('2024-01-09T16:30:00')
  }
])

// Payment Methods
const paymentMethods = ref([
  {
    type: 'credit_card',
    name: 'Credit Cards',
    icon: 'fas fa-credit-card',
    revenue: 1708555,
    percentage: 60,
    transactions: 7500,
    trend: 'up',
    change: 8.5
  },
  {
    type: 'bank_transfer',
    name: 'Bank Transfers',
    icon: 'fas fa-university',
    revenue: 853278,
    percentage: 30,
    transactions: 2100,
    trend: 'up',
    change: 12.3
  },
  {
    type: 'paypal',
    name: 'PayPal',
    icon: 'fab fa-paypal',
    revenue: 227540,
    percentage: 8,
    transactions: 1800,
    trend: 'down',
    change: 3.2
  },
  {
    type: 'crypto',
    name: 'Cryptocurrency',
    icon: 'fab fa-bitcoin',
    revenue: 56885,
    percentage: 2,
    transactions: 150,
    trend: 'up',
    change: 25.7
  }
])

// Computed
const filteredTransactions = computed(() => {
  if (transactionFilter.value === 'all') {
    return recentTransactions.value
  }
  return recentTransactions.value.filter(transaction => transaction.status === transactionFilter.value)
})

const totalPages = computed(() => {
  return Math.ceil(totalTransactions.value / itemsPerPage.value)
})

const visiblePages = computed(() => {
  const pages = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
})

// Methods
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

const formatDateTime = (date) => {
  return new Date(date).toLocaleString()
}

const getStatusIcon = (status) => {
  const icons = {
    successful: 'fas fa-check-circle',
    failed: 'fas fa-times-circle',
    pending: 'fas fa-clock',
    refunded: 'fas fa-undo'
  }
  return icons[status] || 'fas fa-question-circle'
}

const refreshData = () => {
  notificationStore.addNotification({
    type: 'info',
    message: 'Refreshing billing and revenue data...'
  })
  
  setTimeout(() => {
    notificationStore.addNotification({
      type: 'success',
      message: 'Data refreshed successfully'
    })
  }, 1500)
}

const exportReport = () => {
  notificationStore.addNotification({
    type: 'info',
    message: 'Preparing revenue report...'
  })
  
  setTimeout(() => {
    notificationStore.addNotification({
      type: 'success',
      message: 'Revenue report exported successfully'
    })
  }, 2000)
}

const exportTransactions = () => {
  notificationStore.addNotification({
    type: 'info',
    message: 'Exporting transaction data...'
  })
  
  setTimeout(() => {
    notificationStore.addNotification({
      type: 'success',
      message: 'Transaction data exported successfully'
    })
  }, 1500)
}

const viewTransaction = (transaction) => {
  notificationStore.addNotification({
    type: 'info',
    message: `Viewing transaction ${transaction.id}`
  })
}

const refundTransaction = (transaction) => {
  notificationStore.addNotification({
    type: 'warning',
    message: `Initiating refund for transaction ${transaction.id}`
  })
  
  setTimeout(() => {
    transaction.status = 'refunded'
    notificationStore.addNotification({
      type: 'success',
      message: 'Transaction refunded successfully'
    })
  }, 2000)
}

const changePage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

const initializeChart = () => {
  // Chart initialization would go here
  // Using Chart.js or similar library
}

onMounted(() => {
  nextTick(() => {
    initializeChart()
  })
})
</script>

<style scoped>
.billing-revenue {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e9ecef;
}

.header-content h1 {
  margin: 0;
  color: #2c3e50;
  font-size: 2rem;
  font-weight: 600;
}

.header-content h1 i {
  margin-right: 0.75rem;
  color: #667eea;
}

.page-description {
  margin: 0.5rem 0 0 0;
  color: #6c757d;
  font-size: 1.1rem;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.revenue-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.revenue-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.revenue-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.card-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: white;
}

.revenue-card.total .card-icon {
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.revenue-card.recurring .card-icon {
  background: linear-gradient(135deg, #28a745, #20c997);
}

.revenue-card.oneTime .card-icon {
  background: linear-gradient(135deg, #17a2b8, #6f42c1);
}

.revenue-card.pending .card-icon {
  background: linear-gradient(135deg, #ffc107, #fd7e14);
}

.card-content {
  flex: 1;
}

.card-value {
  font-size: 1.75rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 0.25rem;
}

.card-label {
  color: #6c757d;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

.card-change {
  font-size: 0.875rem;
  font-weight: 600;
}

.card-change.positive {
  color: #28a745;
}

.card-change.negative {
  color: #dc3545;
}

.card-change.neutral {
  color: #6c757d;
}

.card-change i {
  margin-right: 0.25rem;
}

.content-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.chart-section,
.billing-analytics {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.section-header h3 {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
}

.chart-controls {
  display: flex;
  gap: 0.5rem;
}

.chart-container {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8f9fa;
  border-radius: 8px;
}

.analytics-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.analytics-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
}

.analytics-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.analytics-content {
  flex: 1;
}

.analytics-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 0.25rem;
}

.analytics-label {
  color: #6c757d;
  font-size: 0.875rem;
}

.revenue-breakdown,
.recent-transactions,
.payment-methods {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.breakdown-controls,
.transaction-filters {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.breakdown-grid {
  padding: 0 1.5rem 1.5rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.breakdown-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.breakdown-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.breakdown-name {
  font-weight: 600;
  color: #2c3e50;
}

.breakdown-details {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.breakdown-revenue {
  font-weight: 600;
  color: #28a745;
}

.breakdown-percentage {
  color: #6c757d;
  font-size: 0.875rem;
}

.breakdown-bar {
  height: 8px;
  background: #e9ecef;
  border-radius: 4px;
  overflow: hidden;
}

.breakdown-fill {
  height: 100%;
  transition: width 0.3s ease;
}

.transactions-table {
  padding: 0 1.5rem;
}

.table {
  margin-bottom: 0;
}

.customer-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.customer-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.customer-name {
  font-weight: 600;
  color: #2c3e50;
}

.customer-email {
  font-size: 0.875rem;
  color: #6c757d;
}

.plan-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 500;
}

.plan-badge.enterprise {
  background: #667eea;
  color: white;
}

.plan-badge.professional {
  background: #28a745;
  color: white;
}

.plan-badge.starter {
  background: #17a2b8;
  color: white;
}

.amount {
  font-weight: 600;
  color: #2c3e50;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 500;
  text-transform: capitalize;
}

.status-badge.successful {
  background: #d1edff;
  color: #0c63e4;
}

.status-badge.failed {
  background: #f8d7da;
  color: #721c24;
}

.status-badge.pending {
  background: #fff3cd;
  color: #856404;
}

.status-badge.refunded {
  background: #e2e3e5;
  color: #495057;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-top: 1px solid #e9ecef;
}

.pagination-info {
  color: #6c757d;
  font-size: 0.875rem;
}

.payment-methods-grid {
  padding: 0 1.5rem 1.5rem 1.5rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.payment-method-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.payment-method-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.method-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.25rem;
}

.method-content {
  flex: 1;
}

.method-name {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.method-stats {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.method-revenue {
  font-weight: 600;
  color: #28a745;
  font-size: 1.1rem;
}

.method-percentage,
.method-transactions {
  color: #6c757d;
  font-size: 0.875rem;
}

.method-trend {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-weight: 600;
  font-size: 0.875rem;
}

.method-trend.up {
  color: #28a745;
}

.method-trend.down {
  color: #dc3545;
}

@media (max-width: 1200px) {
  .content-grid {
    grid-template-columns: 1fr;
  }
  
  .analytics-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .billing-revenue {
    padding: 1rem;
  }
  
  .page-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
    flex-wrap: wrap;
  }
  
  .revenue-overview {
    grid-template-columns: 1fr;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .chart-controls,
  .breakdown-controls,
  .transaction-filters {
    width: 100%;
    justify-content: flex-start;
  }
  
  .breakdown-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .transactions-table {
    overflow-x: auto;
  }
  
  .pagination-container {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .payment-methods-grid {
    grid-template-columns: 1fr;
  }
  
  .payment-method-card {
    flex-direction: column;
    text-align: center;
  }
}
</style>


