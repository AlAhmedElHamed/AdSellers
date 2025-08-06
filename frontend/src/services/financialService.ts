import { useApi } from '@/plugins/api'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'

// Financial Types and Interfaces
export interface FinancialAccount {
  id: string
  name: string
  type: 'revenue' | 'expense' | 'asset' | 'liability' | 'equity'
  currency: string
  balance: number
  isActive: boolean
  description?: string
  metadata: Record<string, any>
  createdAt: Date
  updatedAt: Date
}

export interface Transaction {
  id: string
  type: 'income' | 'expense' | 'transfer'
  category: string
  subcategory?: string
  amount: number
  currency: string
  description: string
  reference?: string
  accountId: string
  account: FinancialAccount
  relatedEntityType?: 'payment' | 'subscription' | 'invoice' | 'refund'
  relatedEntityId?: string
  tags: string[]
  attachments: TransactionAttachment[]
  metadata: Record<string, any>
  transactionDate: Date
  createdAt: Date
  updatedAt: Date
}

export interface TransactionAttachment {
  id: string
  filename: string
  originalName: string
  mimeType: string
  size: number
  url: string
  uploadedAt: Date
}

export interface FinancialCategory {
  id: string
  name: string
  type: 'income' | 'expense'
  parentId?: string
  children?: FinancialCategory[]
  color: string
  icon: string
  isActive: boolean
  description?: string
  createdAt: Date
  updatedAt: Date
}

export interface Budget {
  id: string
  name: string
  description?: string
  period: 'monthly' | 'quarterly' | 'yearly'
  startDate: Date
  endDate: Date
  totalBudget: number
  currency: string
  categories: BudgetCategory[]
  status: 'active' | 'completed' | 'exceeded' | 'paused'
  alerts: BudgetAlert[]
  metadata: Record<string, any>
  createdAt: Date
  updatedAt: Date
}

export interface BudgetCategory {
  categoryId: string
  category: FinancialCategory
  budgetAmount: number
  spentAmount: number
  remainingAmount: number
  percentage: number
}

export interface BudgetAlert {
  id: string
  type: 'threshold' | 'exceeded' | 'remaining'
  threshold: number
  isTriggered: boolean
  triggeredAt?: Date
  message: string
}

export interface FinancialReport {
  id: string
  name: string
  type: 'profit_loss' | 'balance_sheet' | 'cash_flow' | 'budget_variance' | 'tax_summary'
  period: ReportPeriod
  currency: string
  data: any
  generatedAt: Date
  generatedBy: string
}

export interface ReportPeriod {
  type: 'custom' | 'month' | 'quarter' | 'year'
  startDate: Date
  endDate: Date
  label: string
}

export interface ProfitLossReport {
  period: ReportPeriod
  currency: string
  revenue: RevenueBreakdown
  expenses: ExpenseBreakdown
  grossProfit: number
  netProfit: number
  profitMargin: number
  comparison?: PeriodComparison
}

export interface RevenueBreakdown {
  total: number
  categories: Array<{
    categoryId: string
    categoryName: string
    amount: number
    percentage: number
    transactions: number
  }>
  monthlyTrend: Array<{
    month: string
    amount: number
  }>
}

export interface ExpenseBreakdown {
  total: number
  categories: Array<{
    categoryId: string
    categoryName: string
    amount: number
    percentage: number
    transactions: number
  }>
  monthlyTrend: Array<{
    month: string
    amount: number
  }>
}

export interface PeriodComparison {
  previousPeriod: ReportPeriod
  revenueChange: number
  revenueChangePercentage: number
  expenseChange: number
  expenseChangePercentage: number
  profitChange: number
  profitChangePercentage: number
}

export interface CashFlowReport {
  period: ReportPeriod
  currency: string
  openingBalance: number
  closingBalance: number
  netCashFlow: number
  operatingActivities: CashFlowActivity[]
  investingActivities: CashFlowActivity[]
  financingActivities: CashFlowActivity[]
}

export interface CashFlowActivity {
  description: string
  amount: number
  type: 'inflow' | 'outflow'
}

export interface FinancialMetrics {
  period: ReportPeriod
  currency: string
  totalRevenue: number
  totalExpenses: number
  netProfit: number
  profitMargin: number
  revenueGrowth: number
  expenseGrowth: number
  burnRate: number
  runway: number // in months
  averageTransactionValue: number
  transactionCount: number
  topRevenueCategories: Array<{
    category: string
    amount: number
    percentage: number
  }>
  topExpenseCategories: Array<{
    category: string
    amount: number
    percentage: number
  }>
}

export interface RecurringTransaction {
  id: string
  name: string
  type: 'income' | 'expense'
  amount: number
  currency: string
  categoryId: string
  category: FinancialCategory
  accountId: string
  account: FinancialAccount
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly'
  startDate: Date
  endDate?: Date
  nextDate: Date
  isActive: boolean
  autoProcess: boolean
  description?: string
  metadata: Record<string, any>
  createdAt: Date
  updatedAt: Date
}

export interface FinancialGoal {
  id: string
  name: string
  description?: string
  type: 'revenue' | 'profit' | 'expense_reduction' | 'savings'
  targetAmount: number
  currentAmount: number
  currency: string
  targetDate: Date
  progress: number
  status: 'active' | 'completed' | 'paused' | 'failed'
  milestones: GoalMilestone[]
  createdAt: Date
  updatedAt: Date
}

export interface GoalMilestone {
  id: string
  name: string
  targetAmount: number
  targetDate: Date
  isCompleted: boolean
  completedAt?: Date
}

// Financial Service Class
export class FinancialService {
  private api = useApi()
  private authStore = useAuthStore()
  private notificationStore = useNotificationStore()

  // Account Management
  async getAccounts(filters?: {
    type?: string
    currency?: string
    isActive?: boolean
  }): Promise<FinancialAccount[]> {
    try {
      const response = await this.api.get('/financial/accounts', { params: filters })
      
      return response.data.map((account: any) => ({
        ...account,
        createdAt: new Date(account.createdAt),
        updatedAt: new Date(account.updatedAt)
      }))
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load accounts',
        message: 'Unable to retrieve financial accounts'
      })
      throw error
    }
  }

  async createAccount(account: Omit<FinancialAccount, 'id' | 'balance' | 'createdAt' | 'updatedAt'>): Promise<FinancialAccount> {
    try {
      const response = await this.api.post('/financial/accounts', account)
      
      const newAccount = {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt)
      }

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Account created',
        message: `Financial account "${newAccount.name}" has been created successfully`
      })

      return newAccount
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to create account',
        message: 'Unable to create financial account'
      })
      throw error
    }
  }

  // Transaction Management
  async getTransactions(filters?: {
    type?: string
    categoryId?: string
    accountId?: string
    startDate?: Date
    endDate?: Date
    minAmount?: number
    maxAmount?: number
    search?: string
    tags?: string[]
    limit?: number
    offset?: number
  }): Promise<{ transactions: Transaction[], total: number }> {
    try {
      const params = {
        ...filters,
        startDate: filters?.startDate?.toISOString(),
        endDate: filters?.endDate?.toISOString()
      }

      const response = await this.api.get('/financial/transactions', { params })
      
      return {
        transactions: response.data.transactions.map((transaction: any) => ({
          ...transaction,
          transactionDate: new Date(transaction.transactionDate),
          createdAt: new Date(transaction.createdAt),
          updatedAt: new Date(transaction.updatedAt),
          attachments: transaction.attachments.map((attachment: any) => ({
            ...attachment,
            uploadedAt: new Date(attachment.uploadedAt)
          }))
        })),
        total: response.data.total
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load transactions',
        message: 'Unable to retrieve financial transactions'
      })
      throw error
    }
  }

  async createTransaction(transaction: Omit<Transaction, 'id' | 'account' | 'attachments' | 'createdAt' | 'updatedAt'>): Promise<Transaction> {
    try {
      const response = await this.api.post('/financial/transactions', transaction)
      
      const newTransaction = {
        ...response.data,
        transactionDate: new Date(response.data.transactionDate),
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt),
        attachments: response.data.attachments.map((attachment: any) => ({
          ...attachment,
          uploadedAt: new Date(attachment.uploadedAt)
        }))
      }

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Transaction created',
        message: 'Financial transaction has been created successfully'
      })

      return newTransaction
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to create transaction',
        message: 'Unable to create financial transaction'
      })
      throw error
    }
  }

  // Category Management
  async getCategories(type?: 'income' | 'expense'): Promise<FinancialCategory[]> {
    try {
      const response = await this.api.get('/financial/categories', { 
        params: { type } 
      })
      
      return response.data.map((category: any) => ({
        ...category,
        createdAt: new Date(category.createdAt),
        updatedAt: new Date(category.updatedAt)
      }))
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load categories',
        message: 'Unable to retrieve financial categories'
      })
      throw error
    }
  }

  // Budget Management
  async getBudgets(filters?: {
    status?: string
    period?: string
    year?: number
  }): Promise<Budget[]> {
    try {
      const response = await this.api.get('/financial/budgets', { params: filters })
      
      return response.data.map((budget: any) => ({
        ...budget,
        startDate: new Date(budget.startDate),
        endDate: new Date(budget.endDate),
        alerts: budget.alerts.map((alert: any) => ({
          ...alert,
          triggeredAt: alert.triggeredAt ? new Date(alert.triggeredAt) : undefined
        })),
        createdAt: new Date(budget.createdAt),
        updatedAt: new Date(budget.updatedAt)
      }))
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load budgets',
        message: 'Unable to retrieve budgets'
      })
      throw error
    }
  }

  // Reporting
  async generateProfitLossReport(period: ReportPeriod, currency: string = 'USD'): Promise<ProfitLossReport> {
    try {
      const response = await this.api.post('/financial/reports/profit-loss', {
        period: {
          ...period,
          startDate: period.startDate.toISOString(),
          endDate: period.endDate.toISOString()
        },
        currency
      })

      return {
        ...response.data,
        period: {
          ...response.data.period,
          startDate: new Date(response.data.period.startDate),
          endDate: new Date(response.data.period.endDate)
        }
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Report generation failed',
        message: 'Unable to generate profit & loss report'
      })
      throw error
    }
  }

  async getFinancialMetrics(period: ReportPeriod, currency: string = 'USD'): Promise<FinancialMetrics> {
    try {
      const response = await this.api.post('/financial/metrics', {
        period: {
          ...period,
          startDate: period.startDate.toISOString(),
          endDate: period.endDate.toISOString()
        },
        currency
      })

      return {
        ...response.data,
        period: {
          ...response.data.period,
          startDate: new Date(response.data.period.startDate),
          endDate: new Date(response.data.period.endDate)
        }
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load financial metrics',
        message: 'Unable to retrieve financial metrics'
      })
      throw error
    }
  }

  // Export and Import
  async exportTransactions(filters: any, format: 'csv' | 'xlsx' | 'pdf' = 'csv'): Promise<Blob> {
    try {
      const response = await this.api.post('/financial/export/transactions', {
        ...filters,
        format,
        startDate: filters.startDate?.toISOString(),
        endDate: filters.endDate?.toISOString()
      }, {
        responseType: 'blob'
      })

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Export completed',
        message: 'Financial transactions have been exported successfully'
      })

      return response.data
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Export failed',
        message: 'Unable to export financial transactions'
      })
      throw error
    }
  }

  // Utility Methods
  formatCurrency(amount: number, currency: string): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase()
    }).format(amount)
  }

  getAccountTypeColor(type: string): string {
    switch (type) {
      case 'revenue': return 'success'
      case 'expense': return 'danger'
      case 'asset': return 'primary'
      case 'liability': return 'warning'
      case 'equity': return 'info'
      default: return 'secondary'
    }
  }

  getTransactionTypeIcon(type: string): string {
    switch (type) {
      case 'income': return 'fas fa-arrow-up text-success'
      case 'expense': return 'fas fa-arrow-down text-danger'
      case 'transfer': return 'fas fa-exchange-alt text-info'
      default: return 'fas fa-circle'
    }
  }

  calculateBudgetProgress(spent: number, budget: number): number {
    return budget > 0 ? Math.min((spent / budget) * 100, 100) : 0
  }

  getBudgetStatusColor(percentage: number): string {
    if (percentage >= 100) return 'danger'
    if (percentage >= 80) return 'warning'
    if (percentage >= 60) return 'info'
    return 'success'
  }
  // Agency-specific financial data
  async getAgencyFinancials(): Promise<{ data: any }> {
    try {
      const response = await this.api.get('/financial/agency-financials')
      return response.data
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load agency financials',
        message: 'Unable to retrieve agency financial data'
      })
      throw error
    }
  }
}

// Create singleton instance
export const financialService = new FinancialService()

// Composable for Vue components
export function useFinancial() {
  return {
    financialService,
    formatCurrency: financialService.formatCurrency.bind(financialService),
    getAccountTypeColor: financialService.getAccountTypeColor.bind(financialService),
    getTransactionTypeIcon: financialService.getTransactionTypeIcon.bind(financialService),
    calculateBudgetProgress: financialService.calculateBudgetProgress.bind(financialService),
    getBudgetStatusColor: financialService.getBudgetStatusColor.bind(financialService)
  }
}


