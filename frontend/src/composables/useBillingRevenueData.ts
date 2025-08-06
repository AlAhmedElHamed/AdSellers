import { ref, computed, watch, onMounted } from 'vue'
import { useNotificationStore } from '../stores/notifications'
import { roleBasedApi } from '../services/api'
import { useDashboardData } from './useDashboardData'

// Types
interface RevenueData {
  total: number
  totalGrowth: number
  recurring: number
  recurringGrowth: number
  oneTime: number
  oneTimeChange: number
  pending: number
  pendingCount: number
}

interface BillingAnalytics {
  activeSubscriptions: number
  subscriptionGrowth: number
  churnRate: number
  avgLifetime: number
  avgRevenuePer: number
}

interface RevenueBreakdownItem {
  name: string
  value: number
  percentage: number
  color: string
}

interface Transaction {
  id: string
  customer: {
    name: string
    email: string
    avatar?: string
  }
  plan: string
  amount: number
  status: 'successful' | 'failed' | 'pending' | 'refunded'
  date: string
}

export function useBillingRevenueData() {
  // Initialize the base dashboard data composable
  const {
    isLoading,
    isRefreshing,
    refreshData: refreshBaseData
  } = useDashboardData({
    role: 'super_admin',
    autoRefresh: false,
    enableRealtime: false
  })

  const notificationStore = useNotificationStore()
  
  // State
  const revenueData = ref<RevenueData>({
    total: 0,
    totalGrowth: 0,
    recurring: 0,
    recurringGrowth: 0,
    oneTime: 0,
    oneTimeChange: 0,
    pending: 0,
    pendingCount: 0
  })
  
  const billingAnalytics = ref<BillingAnalytics>({
    activeSubscriptions: 0,
    subscriptionGrowth: 0,
    churnRate: 0,
    avgLifetime: 0,
    avgRevenuePer: 0
  })
  
  const revenueBreakdown = ref<RevenueBreakdownItem[]>([])
  const transactions = ref<Transaction[]>([])
  const selectedPeriod = ref('30d')
  const transactionFilter = ref('all')
  const selectedChartType = ref('revenue')
  const chartTypes = [
    { label: 'Revenue', value: 'revenue' },
    { label: 'Subscriptions', value: 'subscriptions' },
    { label: 'Growth', value: 'growth' }
  ]
  
  // Computed properties
  const filteredTransactions = computed(() => {
    if (transactionFilter.value === 'all') {
      return transactions.value
    }
    return transactions.value.filter(t => t.status === transactionFilter.value)
  })
  
  // Methods
  const fetchFinancialData = async () => {
    isLoading.value = true
    
    try {
      const response = await roleBasedApi.superAdmin.getFinancialOverview()
      
      if (response.data && response.data.success) {
        const data = response.data.data
        
        // Update revenue data
        revenueData.value = {
          total: data.revenue.total || 0,
          totalGrowth: data.revenue.totalGrowth || 0,
          recurring: data.revenue.recurring || 0,
          recurringGrowth: data.revenue.recurringGrowth || 0,
          oneTime: data.revenue.oneTime || 0,
          oneTimeChange: data.revenue.oneTimeChange || 0,
          pending: data.revenue.pending || 0,
          pendingCount: data.revenue.pendingCount || 0
        }
        
        // Update billing analytics
        billingAnalytics.value = {
          activeSubscriptions: data.analytics.activeSubscriptions || 0,
          subscriptionGrowth: data.analytics.subscriptionGrowth || 0,
          churnRate: data.analytics.churnRate || 0,
          avgLifetime: data.analytics.avgLifetime || 0,
          avgRevenuePer: data.analytics.avgRevenuePer || 0
        }
        
        // Update revenue breakdown
        revenueBreakdown.value = data.breakdown || []
        
        // Update transactions
        transactions.value = data.transactions || []
      }
    } catch (error) {
      console.error('Error fetching financial data:', error)
      notificationStore.addNotification({
        title: 'Error',
        message: 'Failed to load financial data. Please try again.',
        type: 'error',
        timeout: 5000
      })
    } finally {
      isLoading.value = false
    }
  }
  
  const refreshData = async () => {
    await fetchFinancialData()
  }
  
  const exportReport = async () => {
    try {
      isLoading.value = true
      const response = await roleBasedApi.superAdmin.exportFinancialReport(selectedPeriod.value)
      
      if (response.data && response.data.success) {
        // Handle successful export (e.g., download file)
        const downloadUrl = response.data.data.downloadUrl
        
        // Create a temporary link to download the file
        const link = document.createElement('a')
        link.href = downloadUrl
        link.setAttribute('download', `financial-report-${selectedPeriod.value}.pdf`)
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        
        notificationStore.addNotification({
          title: 'Success',
          message: 'Financial report exported successfully',
          type: 'success',
          timeout: 3000
        })
      }
    } catch (error) {
      console.error('Error exporting report:', error)
      notificationStore.addNotification({
        title: 'Error',
        message: 'Failed to export financial report. Please try again.',
        type: 'error',
        timeout: 5000
      })
    } finally {
      isLoading.value = false
    }
  }
  
  const exportTransactions = async () => {
    try {
      isLoading.value = true
      const response = await roleBasedApi.superAdmin.exportTransactions({
        period: selectedPeriod.value,
        filter: transactionFilter.value
      })
      
      if (response.data && response.data.success) {
        // Handle successful export (e.g., download file)
        const downloadUrl = response.data.data.downloadUrl
        
        // Create a temporary link to download the file
        const link = document.createElement('a')
        link.href = downloadUrl
        link.setAttribute('download', `transactions-${selectedPeriod.value}.csv`)
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        
        notificationStore.addNotification({
          title: 'Success',
          message: 'Transactions exported successfully',
          type: 'success',
          timeout: 3000
        })
      }
    } catch (error) {
      console.error('Error exporting transactions:', error)
      notificationStore.addNotification({
        title: 'Error',
        message: 'Failed to export transactions. Please try again.',
        type: 'error',
        timeout: 5000
      })
    } finally {
      isLoading.value = false
    }
  }
  
  // Utility functions
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }
  
  // Watch for period changes to refresh data
  watch(selectedPeriod, async () => {
    await fetchFinancialData()
  })
  
  // Lifecycle hooks
  onMounted(async () => {
    await fetchFinancialData()
  })
  
  return {
    // State
    isLoading,
    isRefreshing,
    revenueData,
    billingAnalytics,
    revenueBreakdown,
    transactions,
    selectedPeriod,
    transactionFilter,
    selectedChartType,
    chartTypes,
    filteredTransactions,
    
    // Methods
    refreshData,
    exportReport,
    exportTransactions,
    formatCurrency
  }
}
