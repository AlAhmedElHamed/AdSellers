<template>
  <div class="financial-management">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">
          <i class="fas fa-dollar-sign"></i>
          Financial Management
        </h1>
        <p class="page-description">
          Billing, invoices, cost tracking, and financial analytics
        </p>
      </div>
      <div class="header-actions">
        <button @click="generateReport" class="btn btn-outline-primary">
          <i class="fas fa-file-alt me-2"></i>
          Generate Report
        </button>
        <button @click="refreshData" class="btn btn-primary">
          <i class="fas fa-sync-alt me-2"></i>
          Refresh
        </button>
      </div>
    </div>

    <!-- Financial Overview Cards -->
    <div class="financial-overview">
      <div class="financial-card">
        <div class="card-icon">
          <i class="fas fa-chart-line"></i>
        </div>
        <div class="card-content">
          <div class="card-value">${{ formatCurrency(financialData.totalRevenue) }}</div>
          <div class="card-label">Total Revenue</div>
          <div class="card-change positive">
            <i class="fas fa-arrow-up"></i>
            +{{ financialData.revenueGrowth }}% vs last month
          </div>
        </div>
      </div>

      <div class="financial-card">
        <div class="card-icon">
          <i class="fas fa-coins"></i>
        </div>
        <div class="card-content">
          <div class="card-value">${{ formatCurrency(financialData.totalProfit) }}</div>
          <div class="card-label">Net Profit</div>
          <div class="card-change positive">
            <i class="fas fa-arrow-up"></i>
            +{{ financialData.profitGrowth }}% margin
          </div>
        </div>
      </div>

      <div class="financial-card">
        <div class="card-icon">
          <i class="fas fa-receipt"></i>
        </div>
        <div class="card-content">
          <div class="card-value">${{ formatCurrency(financialData.pendingInvoices) }}</div>
          <div class="card-label">Pending Invoices</div>
          <div class="card-change neutral">
            <i class="fas fa-clock"></i>
            {{ financialData.pendingCount }} invoices
          </div>
        </div>
      </div>

      <div class="financial-card">
        <div class="card-icon">
          <i class="fas fa-credit-card"></i>
        </div>
        <div class="card-content">
          <div class="card-value">${{ formatCurrency(financialData.monthlyExpenses) }}</div>
          <div class="card-label">Monthly Expenses</div>
          <div class="card-change negative">
            <i class="fas fa-arrow-up"></i>
            +{{ financialData.expenseIncrease }}% vs last month
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Transactions -->
    <div class="transactions-section">
      <div class="section-header">
        <h3>Recent Transactions</h3>
        <div class="section-actions">
          <select v-model="transactionFilter" class="form-select form-select-sm">
            <option value="all">All Transactions</option>
            <option value="income">Income</option>
            <option value="expense">Expenses</option>
          </select>
        </div>
      </div>

      <div class="transactions-table">
        <table class="table table-hover">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Client</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="transaction in filteredTransactions" :key="transaction.id">
              <td>{{ formatDate(transaction.date) }}</td>
              <td>{{ transaction.description }}</td>
              <td>{{ transaction.client }}</td>
              <td>
                <span class="transaction-type" :class="transaction.type">
                  {{ transaction.type }}
                </span>
              </td>
              <td>
                <span class="amount" :class="transaction.type">
                  {{ transaction.type === 'income' ? '+' : '-' }}${{ formatCurrency(transaction.amount) }}
                </span>
              </td>
              <td>
                <span class="status-badge" :class="transaction.status">
                  {{ transaction.status }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

// TypeScript Interfaces
interface FinancialData {
  totalRevenue: number
  revenueGrowth: number
  totalProfit: number
  profitGrowth: number
  pendingInvoices: number
  pendingCount: number
  monthlyExpenses: number
  expenseIncrease: number
}

interface Transaction {
  id: string
  date: string
  description: string
  client: string
  type: 'income' | 'expense'
  amount: number
  status: 'completed' | 'pending' | 'failed'
}

const notificationStore = useNotificationStore()

// State
const transactionFilter = ref('all')

// Financial Data
const financialData = ref<FinancialData>({
  totalRevenue: 485000,
  revenueGrowth: 15.7,
  totalProfit: 145500,
  profitGrowth: 18.3,
  pendingInvoices: 23500,
  pendingCount: 8,
  monthlyExpenses: 89000,
  expenseIncrease: 5.2
})

// Transactions
const transactions = ref<Transaction[]>([
  {
    id: '1',
    date: '2024-01-15',
    description: 'Campaign Management - Q1',
    client: 'TechCorp Inc.',
    type: 'income',
    amount: 15000,
    status: 'completed'
  },
  {
    id: '2',
    date: '2024-01-14',
    description: 'Facebook Ads Spend',
    client: 'RetailBrand',
    type: 'expense',
    amount: 8500,
    status: 'completed'
  },
  {
    id: '3',
    date: '2024-01-13',
    description: 'Creative Services',
    client: 'StartupXYZ',
    type: 'income',
    amount: 7500,
    status: 'pending'
  }
])

// Computed Properties
const filteredTransactions = computed(() => {
  if (transactionFilter.value === 'all') {
    return transactions.value
  }
  return transactions.value.filter(t => t.type === transactionFilter.value)
})

// Methods
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value)
}

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const refreshData = (): void => {
  notificationStore.addNotification({
    type: 'info',
    message: 'Refreshing financial data...'
  })
  
  setTimeout(() => {
    notificationStore.addNotification({
      type: 'success',
      message: 'Financial data refreshed successfully'
    })
  }, 1500)
}

const generateReport = (): void => {
  notificationStore.addNotification({
    type: 'info',
    message: 'Generating financial report...'
  })
  
  setTimeout(() => {
    notificationStore.addNotification({
      type: 'success',
      message: 'Financial report generated and downloaded'
    })
  }, 2000)
}
</script>

<style scoped>
.financial-management {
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
  color: #28a745;
}

.page-description {
  margin: 0.5rem 0 0 0;
  color: #6c757d;
  font-size: 1.1rem;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
}

.financial-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.financial-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
}

.card-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  background: linear-gradient(135deg, #28a745, #20c997);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.5rem;
}

.card-content {
  flex: 1;
}

.card-value {
  font-size: 2rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 0.25rem;
}

.card-label {
  color: #6c757d;
  font-weight: 500;
  margin-bottom: 0.5rem;
}

.card-change {
  display: flex;
  align-items: center;
  gap: 0.25rem;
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

.transactions-section {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 1.5rem 0 1.5rem;
  margin-bottom: 1rem;
}

.section-header h3 {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
}

.transactions-table {
  padding: 0 1.5rem 1.5rem 1.5rem;
}

.table {
  margin-bottom: 0;
}

.transaction-type {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 500;
  text-transform: capitalize;
}

.transaction-type.income {
  background: #d1edff;
  color: #0c63e4;
}

.transaction-type.expense {
  background: #f8d7da;
  color: #721c24;
}

.amount {
  font-weight: 600;
}

.amount.income {
  color: #28a745;
}

.amount.expense {
  color: #dc3545;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 500;
  text-transform: capitalize;
}

.status-badge.completed {
  background: #d1edff;
  color: #0c63e4;
}

.status-badge.pending {
  background: #fff3cd;
  color: #856404;
}

.status-badge.failed {
  background: #f8d7da;
  color: #721c24;
}

@media (max-width: 768px) {
  .financial-management {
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
  }
  
  .financial-overview {
    grid-template-columns: 1fr;
  }
  
  .transactions-table {
    overflow-x: auto;
  }
}
</style>
