<template>
  <div class="billing">
    <div class="billing-header">
      <h1 class="text-2xl font-bold text-gray-900">Billing & Payments</h1>
      <p class="text-gray-600">Manage your ad spend, payments, and billing information</p>
    </div>
    
    <div class="mt-6 space-y-6">
      <!-- Billing Overview -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Billing Overview</h2>
        </div>
        
        <div class="px-6 py-4">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div class="text-center">
              <div class="text-2xl font-bold text-blue-600">${{ billingStats.currentBalance }}</div>
              <div class="text-sm text-gray-500">Current Balance</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-green-600">${{ billingStats.monthlySpend }}</div>
              <div class="text-sm text-gray-500">This Month's Spend</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-orange-600">${{ billingStats.dailySpend }}</div>
              <div class="text-sm text-gray-500">Today's Spend</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-purple-600">${{ billingStats.pendingCharges }}</div>
              <div class="text-sm text-gray-500">Pending Charges</div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Payment Methods -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 class="text-lg font-medium text-gray-900">Payment Methods</h2>
          <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
            Add Payment Method
          </button>
        </div>
        
        <div class="px-6 py-4">
          <div class="space-y-4">
            <div v-for="method in paymentMethods" :key="method.id" class="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div class="flex items-center space-x-4">
                <div class="w-12 h-8 bg-gray-100 rounded flex items-center justify-center">
                  <i :class="method.icon" class="text-gray-600"></i>
                </div>
                <div>
                  <div class="text-sm font-medium text-gray-900">{{ method.type }}</div>
                  <div class="text-sm text-gray-500">{{ method.details }}</div>
                </div>
                <span v-if="method.isDefault" class="bg-green-100 text-green-800 px-2 py-1 text-xs font-medium rounded-full">
                  Default
                </span>
              </div>
              <div class="flex space-x-2">
                <button class="text-blue-600 hover:text-blue-800 text-sm">
                  Edit
                </button>
                <button class="text-red-600 hover:text-red-800 text-sm">
                  Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Recent Transactions -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 class="text-lg font-medium text-gray-900">Recent Transactions</h2>
          <button class="text-blue-600 hover:text-blue-800 text-sm">
            View All
          </button>
        </div>
        
        <div class="px-6 py-4">
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Campaign
                  </th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr v-for="transaction in recentTransactions" :key="transaction.id">
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {{ transaction.date }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {{ transaction.description }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {{ transaction.campaign }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-medium" :class="transaction.amount.startsWith('-') ? 'text-red-600' : 'text-green-600'">
                    {{ transaction.amount }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span :class="getStatusClass(transaction.status)" class="px-2 py-1 text-xs font-medium rounded-full">
                      {{ transaction.status }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      <!-- Spending Limits -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Spending Limits</h2>
        </div>
        
        <div class="px-6 py-4">
          <div class="space-y-6">
            <div v-for="limit in spendingLimits" :key="limit.type" class="">
              <div class="flex justify-between items-center mb-2">
                <div>
                  <div class="text-sm font-medium text-gray-900">{{ limit.name }}</div>
                  <div class="text-sm text-gray-500">{{ limit.description }}</div>
                </div>
                <div class="text-right">
                  <div class="text-sm font-medium text-gray-900">${{ limit.current }} / ${{ limit.limit }}</div>
                  <div class="text-xs text-gray-500">{{ limit.percentage }}% used</div>
                </div>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-2">
                <div class="bg-blue-600 h-2 rounded-full" :style="{ width: limit.percentage + '%' }"></div>
              </div>
            </div>
          </div>
          
          <div class="mt-6 pt-6 border-t border-gray-200">
            <button class="bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 transition-colors">
              Modify Limits
            </button>
          </div>
        </div>
      </div>
      
      <!-- Billing History -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 class="text-lg font-medium text-gray-900">Billing History</h2>
          <div class="flex space-x-2">
            <button class="text-blue-600 hover:text-blue-800 text-sm">
              Download CSV
            </button>
            <button class="text-blue-600 hover:text-blue-800 text-sm">
              Generate Report
            </button>
          </div>
        </div>
        
        <div class="px-6 py-4">
          <div class="space-y-3">
            <div v-for="invoice in billingHistory" :key="invoice.id" class="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div class="flex-1">
                <div class="flex items-center space-x-3 mb-1">
                  <span class="text-sm font-medium text-gray-900">Invoice #{{ invoice.number }}</span>
                  <span :class="getStatusClass(invoice.status)" class="px-2 py-1 text-xs font-medium rounded-full">
                    {{ invoice.status }}
                  </span>
                </div>
                <div class="text-sm text-gray-600">{{ invoice.period }}</div>
                <div class="text-xs text-gray-500 mt-1">
                  Due: {{ invoice.dueDate }} | Amount: ${{ invoice.amount }}
                </div>
              </div>
              <div class="flex space-x-2">
                <button class="bg-blue-100 text-blue-700 px-3 py-1 rounded text-xs hover:bg-blue-200 transition-colors">
                  View
                </button>
                <button class="bg-green-100 text-green-700 px-3 py-1 rounded text-xs hover:bg-green-200 transition-colors">
                  Download
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Auto-Recharge Settings -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Auto-Recharge Settings</h2>
        </div>
        
        <div class="px-6 py-4">
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <div class="text-sm font-medium text-gray-900">Enable Auto-Recharge</div>
                <div class="text-sm text-gray-500">Automatically add funds when balance is low</div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" v-model="autoRechargeEnabled" class="sr-only peer">
                <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
            
            <div v-if="autoRechargeEnabled" class="space-y-4 pl-4 border-l-2 border-blue-200">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Trigger Amount</label>
                  <input type="number" v-model="autoRechargeSettings.triggerAmount" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="100">
                  <p class="text-xs text-gray-500 mt-1">Recharge when balance falls below this amount</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Recharge Amount</label>
                  <input type="number" v-model="autoRechargeSettings.rechargeAmount" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="500">
                  <p class="text-xs text-gray-500 mt-1">Amount to add when triggered</p>
                </div>
              </div>
              
              <div class="flex space-x-4">
                <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
                  Save Settings
                </button>
                <button class="bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 transition-colors">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// Billing statistics
const billingStats = ref({
  currentBalance: '2,450.00',
  monthlySpend: '18,750.00',
  dailySpend: '1,250.00',
  pendingCharges: '340.00'
})

// Payment methods
const paymentMethods = ref([
  {
    id: 1,
    type: 'Credit Card',
    details: '**** **** **** 4532',
    icon: 'fas fa-credit-card',
    isDefault: true
  },
  {
    id: 2,
    type: 'PayPal',
    details: 'john.doe@example.com',
    icon: 'fab fa-paypal',
    isDefault: false
  },
  {
    id: 3,
    type: 'Bank Transfer',
    details: 'Account ending in 7890',
    icon: 'fas fa-university',
    isDefault: false
  }
])

// Recent transactions
const recentTransactions = ref([
  {
    id: 1,
    date: '2024-01-15',
    description: 'Facebook Ads Spend',
    campaign: 'Summer Sale 2024',
    amount: '-$245.50',
    status: 'Completed'
  },
  {
    id: 2,
    date: '2024-01-15',
    description: 'Google Ads Spend',
    campaign: 'Search Campaign',
    amount: '-$189.30',
    status: 'Completed'
  },
  {
    id: 3,
    date: '2024-01-14',
    description: 'Account Recharge',
    campaign: '-',
    amount: '+$500.00',
    status: 'Completed'
  },
  {
    id: 4,
    date: '2024-01-14',
    description: 'Instagram Ads Spend',
    campaign: 'Brand Awareness',
    amount: '-$156.75',
    status: 'Pending'
  },
  {
    id: 5,
    date: '2024-01-13',
    description: 'YouTube Ads Spend',
    campaign: 'Video Campaign',
    amount: '-$298.40',
    status: 'Completed'
  }
])

// Spending limits
const spendingLimits = ref([
  {
    type: 'daily',
    name: 'Daily Spending Limit',
    description: 'Maximum amount to spend per day',
    current: '1250',
    limit: '2000',
    percentage: 62.5
  },
  {
    type: 'monthly',
    name: 'Monthly Spending Limit',
    description: 'Maximum amount to spend per month',
    current: '18750',
    limit: '25000',
    percentage: 75
  },
  {
    type: 'campaign',
    name: 'Per Campaign Limit',
    description: 'Maximum amount per individual campaign',
    current: '500',
    limit: '1000',
    percentage: 50
  }
])

// Billing history
const billingHistory = ref([
  {
    id: 1,
    number: 'INV-2024-001',
    period: 'January 1-15, 2024',
    amount: '3,450.75',
    dueDate: 'January 30, 2024',
    status: 'Paid'
  },
  {
    id: 2,
    number: 'INV-2023-012',
    period: 'December 2023',
    amount: '4,120.30',
    dueDate: 'January 15, 2024',
    status: 'Paid'
  },
  {
    id: 3,
    number: 'INV-2023-011',
    period: 'November 2023',
    amount: '3,890.50',
    dueDate: 'December 15, 2023',
    status: 'Paid'
  },
  {
    id: 4,
    number: 'INV-2023-010',
    period: 'October 2023',
    amount: '4,567.80',
    dueDate: 'November 15, 2023',
    status: 'Overdue'
  }
])

// Auto-recharge settings
const autoRechargeEnabled = ref(true)
const autoRechargeSettings = ref({
  triggerAmount: 100,
  rechargeAmount: 500
})

// Helper function
const getStatusClass = (status: string) => {
  switch (status.toLowerCase()) {
    case 'completed':
    case 'paid':
      return 'bg-green-100 text-green-800'
    case 'pending':
      return 'bg-yellow-100 text-yellow-800'
    case 'failed':
    case 'overdue':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}
</script>

<style scoped>
.billing {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.billing-header {
  margin-bottom: 24px;
}
</style>