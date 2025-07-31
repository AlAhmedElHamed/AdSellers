<template>
  <div class="financial-overview-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 rounded-lg bg-green-500">
          <Icon name="dollar-sign" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">Financial Overview</h3>
          <p class="text-sm text-gray-500">Revenue and financial metrics</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <button 
          @click="refreshData" 
          :disabled="isRefreshing"
          class="p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Icon 
            name="refresh" 
            class="w-4 h-4" 
            :class="{ 'animate-spin': isRefreshing }"
          />
        </button>
        <select 
          v-model="selectedPeriod" 
          @change="updatePeriod"
          class="text-xs border border-gray-300 rounded px-2 py-1"
        >
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
          <option value="1y">Last year</option>
        </select>
      </div>
    </div>

    <!-- Key Metrics -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="text-center p-4 bg-gray-50 rounded-lg">
        <div class="text-2xl font-bold text-green-600">
          ${{ formatCurrency(financialData.totalRevenue) }}
        </div>
        <div class="text-sm text-gray-600 mt-1">Total Revenue</div>
        <div class="text-xs mt-1" :class="revenueChangeColor">
          {{ revenueChangeText }}
        </div>
      </div>
      
      <div class="text-center p-4 bg-gray-50 rounded-lg">
        <div class="text-2xl font-bold text-blue-600">
          {{ financialData.activeSubscriptions }}
        </div>
        <div class="text-sm text-gray-600 mt-1">Active Subscriptions</div>
        <div class="text-xs mt-1" :class="subscriptionChangeColor">
          {{ subscriptionChangeText }}
        </div>
      </div>
      
      <div class="text-center p-4 bg-gray-50 rounded-lg">
        <div class="text-2xl font-bold text-purple-600">
          ${{ formatCurrency(financialData.averageRevenue) }}
        </div>
        <div class="text-sm text-gray-600 mt-1">Avg Revenue/User</div>
        <div class="text-xs mt-1" :class="arruChangeColor">
          {{ arruChangeText }}
        </div>
      </div>
      
      <div class="text-center p-4 bg-gray-50 rounded-lg">
        <div class="text-2xl font-bold text-orange-600">
          {{ financialData.churnRate.toFixed(1) }}%
        </div>
        <div class="text-sm text-gray-600 mt-1">Churn Rate</div>
        <div class="text-xs mt-1" :class="churnChangeColor">
          {{ churnChangeText }}
        </div>
      </div>
    </div>

    <!-- Revenue Chart -->
    <div class="mb-6">
      <h4 class="text-md font-semibold text-gray-900 mb-3">Revenue Trend</h4>
      <div class="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
        <div class="text-gray-500">Revenue chart placeholder</div>
      </div>
    </div>

    <!-- Payment Methods & Billing -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div>
        <h4 class="text-md font-semibold text-gray-900 mb-3">Payment Methods</h4>
        <div class="space-y-2">
          <div v-for="method in financialData.paymentMethods" :key="method.type" 
               class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <div class="flex items-center space-x-2">
              <Icon :name="getPaymentIcon(method.type)" class="w-4 h-4" />
              <span class="text-sm font-medium">{{ method.type }}</span>
            </div>
            <div class="text-sm text-gray-600">
              {{ method.percentage }}% (${{ formatCurrency(method.amount) }})
            </div>
          </div>
        </div>
      </div>
      
      <div>
        <h4 class="text-md font-semibold text-gray-900 mb-3">Recent Transactions</h4>
        <div class="space-y-2">
          <div v-for="transaction in financialData.recentTransactions" :key="transaction.id" 
               class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <div>
              <div class="text-sm font-medium">{{ transaction.description }}</div>
              <div class="text-xs text-gray-500">{{ formatDate(transaction.date) }}</div>
            </div>
            <div class="text-sm font-semibold" :class="getTransactionColor(transaction.type)">
              {{ transaction.type === 'credit' ? '+' : '-' }}${{ formatCurrency(transaction.amount) }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useSuperAdminStore } from '@/stores/roleStores/superAdminStore'
import Icon from '@/components/ui/Icon.vue'

interface PaymentMethod {
  type: string
  percentage: number
  amount: number
}

interface Transaction {
  id: string
  description: string
  amount: number
  type: 'credit' | 'debit'
  date: string
}

interface FinancialData {
  totalRevenue: number
  revenueChange: number
  activeSubscriptions: number
  subscriptionChange: number
  averageRevenue: number
  arruChange: number
  churnRate: number
  churnChange: number
  paymentMethods: PaymentMethod[]
  recentTransactions: Transaction[]
}

// Props
interface Props {
  refreshInterval?: number
  allowExport?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  refreshInterval: 300000, // 5 minutes
  allowExport: true
})

// Store
const superAdminStore = useSuperAdminStore()

// Reactive data
const isRefreshing = ref(false)
const selectedPeriod = ref('30d')
const financialData = ref<FinancialData>({
  totalRevenue: 2847650,
  revenueChange: 12.5,
  activeSubscriptions: 1247,
  subscriptionChange: 8.3,
  averageRevenue: 2284,
  arruChange: 3.7,
  churnRate: 2.1,
  churnChange: -0.4,
  paymentMethods: [
    { type: 'Credit Card', percentage: 68, amount: 1936203 },
    { type: 'PayPal', percentage: 22, amount: 626483 },
    { type: 'Bank Transfer', percentage: 8, amount: 227784 },
    { type: 'Other', percentage: 2, amount: 56980 }
  ],
  recentTransactions: [
    { id: '1', description: 'Agency Pro Subscription', amount: 299, type: 'credit', date: '2024-01-15T10:30:00Z' },
    { id: '2', description: 'Platform Fee Refund', amount: 45, type: 'debit', date: '2024-01-15T09:15:00Z' },
    { id: '3', description: 'Media Buyer Premium', amount: 199, type: 'credit', date: '2024-01-14T16:45:00Z' },
    { id: '4', description: 'Enterprise Setup', amount: 999, type: 'credit', date: '2024-01-14T14:20:00Z' }
  ]
})

// Computed properties
const revenueChangeColor = computed(() => 
  financialData.value.revenueChange >= 0 ? 'text-green-600' : 'text-red-600'
)

const revenueChangeText = computed(() => 
  `${financialData.value.revenueChange >= 0 ? '+' : ''}${financialData.value.revenueChange.toFixed(1)}% vs last period`
)

const subscriptionChangeColor = computed(() => 
  financialData.value.subscriptionChange >= 0 ? 'text-green-600' : 'text-red-600'
)

const subscriptionChangeText = computed(() => 
  `${financialData.value.subscriptionChange >= 0 ? '+' : ''}${financialData.value.subscriptionChange.toFixed(1)}% vs last period`
)

const arruChangeColor = computed(() => 
  financialData.value.arruChange >= 0 ? 'text-green-600' : 'text-red-600'
)

const arruChangeText = computed(() => 
  `${financialData.value.arruChange >= 0 ? '+' : ''}${financialData.value.arruChange.toFixed(1)}% vs last period`
)

const churnChangeColor = computed(() => 
  financialData.value.churnChange <= 0 ? 'text-green-600' : 'text-red-600'
)

const churnChangeText = computed(() => 
  `${financialData.value.churnChange >= 0 ? '+' : ''}${financialData.value.churnChange.toFixed(1)}% vs last period`
)

// Methods
const refreshData = async () => {
  isRefreshing.value = true
  try {
    await superAdminStore.fetchFinancialOverview()
    // Update local data with store data
  } catch (error) {
    console.error('Failed to refresh financial data:', error)
  } finally {
    isRefreshing.value = false
  }
}

const updatePeriod = () => {
  refreshData()
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US').format(amount)
}

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getPaymentIcon = (type: string): string => {
  const icons: Record<string, string> = {
    'Credit Card': 'credit-card',
    'PayPal': 'paypal',
    'Bank Transfer': 'bank',
    'Other': 'payment'
  }
  return icons[type] || 'payment'
}

const getTransactionColor = (type: string): string => {
  return type === 'credit' ? 'text-green-600' : 'text-red-600'
}

// Lifecycle
let refreshInterval: NodeJS.Timeout | null = null

onMounted(() => {
  refreshData()
  
  if (props.refreshInterval > 0) {
    refreshInterval = setInterval(refreshData, props.refreshInterval)
  }
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})
</script>

<style scoped>
.financial-overview-card {
  min-height: 600px;
}

.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>


