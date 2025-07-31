<template>
  <div class="revenue-dashboard-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 bg-green-500 rounded-lg">
          <Icon name="dollar-sign" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">Revenue Dashboard</h3>
          <p class="text-sm text-gray-500">Financial performance and revenue tracking</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <select 
          v-model="selectedPeriod" 
          @change="updateRevenue"
          class="text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="today">Today</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="quarter">This Quarter</option>
          <option value="year">This Year</option>
        </select>
        <button 
          @click="refreshRevenue" 
          :disabled="isRefreshing"
          class="p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Icon 
            name="refresh" 
            class="w-4 h-4" 
            :class="{ 'animate-spin': isRefreshing }"
          />
        </button>
      </div>
    </div>

    <!-- Revenue Summary -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div class="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
        <div class="flex items-center justify-between mb-2">
          <Icon name="trending-up" class="w-5 h-5" />
          <span class="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">
            +{{ revenueData.growth }}%
          </span>
        </div>
        <div class="text-2xl font-bold mb-1">${{ formatNumber(revenueData.total) }}</div>
        <div class="text-sm opacity-90">Total Revenue</div>
      </div>
      
      <div class="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white">
        <div class="flex items-center justify-between mb-2">
          <Icon name="users" class="w-5 h-5" />
          <span class="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">
            +{{ revenueData.customerGrowth }}%
          </span>
        </div>
        <div class="text-2xl font-bold mb-1">{{ formatNumber(revenueData.customers) }}</div>
        <div class="text-sm opacity-90">Active Customers</div>
      </div>
      
      <div class="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white">
        <div class="flex items-center justify-between mb-2">
          <Icon name="credit-card" class="w-5 h-5" />
          <span class="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">
            ${{ revenueData.avgRevenue }}
          </span>
        </div>
        <div class="text-2xl font-bold mb-1">${{ formatNumber(revenueData.mrr) }}</div>
        <div class="text-sm opacity-90">Monthly Recurring Revenue</div>
      </div>
    </div>

    <!-- Revenue Chart -->
    <div class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">Revenue Trends</h4>
      <div class="h-48 bg-gray-50 rounded-lg p-4">
        <div class="h-full flex items-end justify-between space-x-1">
          <div 
            v-for="(point, index) in revenueChart" 
            :key="index"
            class="bg-green-500 rounded-t transition-all duration-300 hover:bg-green-600 cursor-pointer relative group"
            :style="{ height: `${(point.value / maxRevenueValue) * 100}%`, width: '100%' }"
          >
            <!-- Tooltip -->
            <div class="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              {{ point.label }}: ${{ formatNumber(point.value) }}
            </div>
          </div>
        </div>
      </div>
      <div class="flex justify-between text-xs text-gray-500 mt-2">
        <span>{{ revenueChart[0]?.label }}</span>
        <span>{{ revenueChart[Math.floor(revenueChart.length / 2)]?.label }}</span>
        <span>{{ revenueChart[revenueChart.length - 1]?.label }}</span>
      </div>
    </div>

    <!-- Revenue Breakdown -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <!-- Revenue by Plan -->
      <div>
        <h4 class="text-sm font-medium text-gray-700 mb-3">Revenue by Plan</h4>
        <div class="space-y-3">
          <div 
            v-for="plan in revenueByPlan" 
            :key="plan.name"
            class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
          >
            <div class="flex items-center space-x-3">
              <div 
                class="w-3 h-3 rounded-full" 
                :style="{ backgroundColor: plan.color }"
              ></div>
              <div>
                <div class="text-sm font-medium text-gray-900">{{ plan.name }}</div>
                <div class="text-xs text-gray-500">{{ plan.subscribers }} subscribers</div>
              </div>
            </div>
            <div class="text-right">
              <div class="text-sm font-medium text-gray-900">${{ formatNumber(plan.revenue) }}</div>
              <div class="text-xs text-gray-500">{{ plan.percentage }}%</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Top Customers -->
      <div>
        <h4 class="text-sm font-medium text-gray-700 mb-3">Top Revenue Customers</h4>
        <div class="space-y-3">
          <div 
            v-for="customer in topCustomers" 
            :key="customer.id"
            class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
          >
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
                {{ customer.name.charAt(0) }}
              </div>
              <div>
                <div class="text-sm font-medium text-gray-900">{{ customer.name }}</div>
                <div class="text-xs text-gray-500">{{ customer.plan }} Plan</div>
              </div>
            </div>
            <div class="text-right">
              <div class="text-sm font-medium text-gray-900">${{ formatNumber(customer.revenue) }}</div>
              <div class="text-xs text-gray-500">{{ customer.period }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Financial Metrics -->
    <div class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">Key Financial Metrics</h4>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div 
          v-for="metric in financialMetrics" 
          :key="metric.label"
          class="text-center p-3 bg-gray-50 rounded-lg"
        >
          <div class="text-lg font-bold text-gray-900 mb-1">{{ metric.value }}</div>
          <div class="text-xs text-gray-600 mb-1">{{ metric.label }}</div>
          <div 
            class="text-xs" 
            :class="metric.trend === 'up' ? 'text-green-600' : 
                   metric.trend === 'down' ? 'text-red-600' : 
                   'text-gray-600'"
          >
            <Icon 
              :name="metric.trend === 'up' ? 'arrow-up' : 
                     metric.trend === 'down' ? 'arrow-down' : 'minus'"
              class="w-3 h-3 inline mr-1"
            />
            {{ metric.change }}
          </div>
        </div>
      </div>
    </div>

    <!-- Payment Methods -->
    <div class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">Payment Methods</h4>
      <div class="flex items-center space-x-4">
        <div 
          v-for="method in paymentMethods" 
          :key="method.name"
          class="flex items-center space-x-2"
        >
          <div 
            class="w-3 h-3 rounded-full" 
            :style="{ backgroundColor: method.color }"
          ></div>
          <span class="text-sm text-gray-700">{{ method.name }}</span>
          <span class="text-sm font-medium text-gray-900">{{ method.percentage }}%</span>
        </div>
      </div>
    </div>

    <!-- Alerts & Notifications -->
    <div v-if="revenueAlerts.length > 0" class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">Revenue Alerts</h4>
      <div class="space-y-2">
        <div 
          v-for="alert in revenueAlerts" 
          :key="alert.id"
          class="flex items-center justify-between p-3 rounded-lg" 
          :class="alert.type === 'warning' ? 'bg-yellow-50 border border-yellow-200' : 
                  alert.type === 'success' ? 'bg-green-50 border border-green-200' : 
                  'bg-red-50 border border-red-200'"
        >
          <div class="flex items-center space-x-3">
            <Icon 
              :name="alert.type === 'warning' ? 'alert-triangle' : 
                     alert.type === 'success' ? 'check-circle' : 
                     'x-circle'"
              class="w-4 h-4" 
              :class="alert.type === 'warning' ? 'text-yellow-600' : 
                      alert.type === 'success' ? 'text-green-600' : 
                      'text-red-600'"
            />
            <span class="text-sm text-gray-900">{{ alert.message }}</span>
          </div>
          <button 
            @click="dismissAlert(alert.id)"
            class="text-gray-400 hover:text-gray-600"
          >
            <Icon name="x" class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="pt-4 border-t border-gray-200">
      <div class="flex items-center justify-between">
        <div class="text-sm text-gray-600">
          <Icon name="clock" class="w-4 h-4 inline mr-1" />
          Last updated: {{ lastUpdated }}
        </div>
        <div class="flex space-x-2">
          <button 
            @click="exportFinancialReport"
            class="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Export Report
          </button>
          <button 
            @click="viewBillingDetails"
            class="px-3 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
          >
            Billing Details
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
import Icon from '@/components/ui/Icon.vue'

interface RevenueData {
  total: number
  growth: number
  customers: number
  customerGrowth: number
  mrr: number
  avgRevenue: number
}

interface ChartDataPoint {
  label: string
  value: number
}

interface PlanRevenue {
  name: string
  revenue: number
  subscribers: number
  percentage: number
  color: string
}

interface TopCustomer {
  id: string
  name: string
  plan: string
  revenue: number
  period: string
}

interface FinancialMetric {
  label: string
  value: string
  change: string
  trend: 'up' | 'down' | 'stable'
}

interface PaymentMethod {
  name: string
  percentage: number
  color: string
}

interface RevenueAlert {
  id: string
  type: 'warning' | 'success' | 'error'
  message: string
}

// Reactive data
const selectedPeriod = ref('month')
const isRefreshing = ref(false)
const lastUpdated = ref(new Date().toLocaleTimeString())

const revenueData = ref<RevenueData>({
  total: 2847650,
  growth: 12.5,
  customers: 1247,
  customerGrowth: 8.3,
  mrr: 234500,
  avgRevenue: 188
})

const revenueChart = ref<ChartDataPoint[]>([
  { label: 'Jan', value: 180000 },
  { label: 'Feb', value: 195000 },
  { label: 'Mar', value: 210000 },
  { label: 'Apr', value: 225000 },
  { label: 'May', value: 240000 },
  { label: 'Jun', value: 255000 },
  { label: 'Jul', value: 270000 }
])

const revenueByPlan = ref<PlanRevenue[]>([
  { name: 'Enterprise', revenue: 1420000, subscribers: 89, percentage: 50, color: '#3B82F6' },
  { name: 'Professional', revenue: 852000, subscribers: 234, percentage: 30, color: '#10B981' },
  { name: 'Starter', revenue: 426000, subscribers: 567, percentage: 15, color: '#F59E0B' },
  { name: 'Basic', revenue: 149650, subscribers: 357, percentage: 5, color: '#EF4444' }
])

const topCustomers = ref<TopCustomer[]>([
  { id: '1', name: 'TechCorp Inc.', plan: 'Enterprise', revenue: 45000, period: 'Monthly' },
  { id: '2', name: 'Digital Agency Pro', plan: 'Professional', revenue: 28000, period: 'Monthly' },
  { id: '3', name: 'StartupXYZ', plan: 'Professional', revenue: 22000, period: 'Monthly' },
  { id: '4', name: 'Marketing Masters', plan: 'Enterprise', revenue: 38000, period: 'Monthly' }
])

const financialMetrics = ref<FinancialMetric[]>([
  { label: 'ARPU', value: '$188', change: '+5.2%', trend: 'up' },
  { label: 'Churn Rate', value: '2.1%', change: '-0.8%', trend: 'down' },
  { label: 'LTV', value: '$8,940', change: '+12.3%', trend: 'up' },
  { label: 'CAC', value: '$245', change: '-3.1%', trend: 'down' }
])

const paymentMethods = ref<PaymentMethod[]>([
  { name: 'Credit Card', percentage: 65, color: '#3B82F6' },
  { name: 'Bank Transfer', percentage: 25, color: '#10B981' },
  { name: 'PayPal', percentage: 8, color: '#F59E0B' },
  { name: 'Other', percentage: 2, color: '#6B7280' }
])

const revenueAlerts = ref<RevenueAlert[]>([
  {
    id: '1',
    type: 'success',
    message: 'Monthly revenue target exceeded by 12.5%'
  },
  {
    id: '2',
    type: 'warning',
    message: 'Churn rate increased by 0.3% this week'
  }
])

const notificationStore = useNotificationStore()

// Computed properties
const maxRevenueValue = computed(() => {
  return Math.max(...revenueChart.value.map(point => point.value))
})

// Methods
const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(0) + 'K'
  }
  return num.toString()
}

const updateRevenue = () => {
  console.log('Updating revenue for period:', selectedPeriod.value)
  // In real app, this would fetch new data from API
}

const refreshRevenue = async () => {
  isRefreshing.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    lastUpdated.value = new Date().toLocaleTimeString()
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Revenue Data Refreshed',
      message: 'Financial data has been updated'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Refresh Failed',
      message: 'Unable to refresh revenue data'
    })
  } finally {
    isRefreshing.value = false
  }
}

const dismissAlert = (alertId: string) => {
  const index = revenueAlerts.value.findIndex(alert => alert.id === alertId)
  if (index > -1) {
    revenueAlerts.value.splice(index, 1)
  }
}

const exportFinancialReport = () => {
  console.log('Exporting financial report...')
  notificationStore.addNotification({
    type: 'info',
    title: 'Export Started',
    message: 'Financial report export is being prepared'
  })
}

const viewBillingDetails = () => {
  console.log('Navigating to billing details...')
}

// Lifecycle
onMounted(() => {
  updateRevenue()
})
</script>

<style scoped>
.revenue-dashboard-card {
  /* Custom styles for revenue dashboard card */
}

/* Gradient animations */
.bg-gradient-to-r {
  background-size: 200% 200%;
  animation: gradient-shift 3s ease infinite;
}

@keyframes gradient-shift {
  0%, 100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}
</style>


