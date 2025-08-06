<template>
  <div class="billing">
    <div class="billing-header">
      <h1 class="text-2xl font-bold text-gray-900">Billing Management</h1>
      <p class="text-gray-600">Manage platform billing and subscriptions</p>
    </div>
    
    <div class="mt-6 space-y-6">
      <!-- Billing Overview -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Billing Overview</h2>
        </div>
        
        <div class="px-6 py-4">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="text-center">
              <div class="text-2xl font-bold text-blue-600">$12,450</div>
              <div class="text-sm text-gray-500">Monthly Revenue</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-green-600">245</div>
              <div class="text-sm text-gray-500">Active Subscriptions</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-orange-600">12</div>
              <div class="text-sm text-gray-500">Pending Invoices</div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Recent Transactions -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Recent Transactions</h2>
        </div>
        
        <div class="px-6 py-4">
          <div class="space-y-4">
            <div v-for="transaction in transactions" :key="transaction.id" class="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
              <div class="flex items-center space-x-3">
                <div class="flex-shrink-0">
                  <div class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
                    </svg>
                  </div>
                </div>
                <div>
                  <div class="text-sm font-medium text-gray-900">{{ transaction.description }}</div>
                  <div class="text-sm text-gray-500">{{ transaction.date }}</div>
                </div>
              </div>
              <div class="text-right">
                <div class="text-sm font-medium" :class="transaction.amount > 0 ? 'text-green-600' : 'text-red-600'">
                  {{ transaction.amount > 0 ? '+' : '' }}${{ Math.abs(transaction.amount).toFixed(2) }}
                </div>
                <div class="text-sm text-gray-500">{{ transaction.status }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Subscription Plans -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Subscription Plans</h2>
        </div>
        
        <div class="px-6 py-4">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div v-for="plan in plans" :key="plan.id" class="border border-gray-200 rounded-lg p-4">
              <div class="text-center">
                <h3 class="text-lg font-medium text-gray-900">{{ plan.name }}</h3>
                <div class="mt-2">
                  <span class="text-3xl font-bold text-gray-900">${{ plan.price }}</span>
                  <span class="text-gray-500">/month</span>
                </div>
                <ul class="mt-4 space-y-2 text-sm text-gray-600">
                  <li v-for="feature in plan.features" :key="feature">{{ feature }}</li>
                </ul>
                <button class="mt-4 w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors">
                  Manage Plan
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

// Sample data
const transactions = ref([
  {
    id: 1,
    description: 'Monthly Subscription - Pro Plan',
    date: '2024-01-15',
    amount: 99.00,
    status: 'Completed'
  },
  {
    id: 2,
    description: 'Setup Fee',
    date: '2024-01-10',
    amount: -25.00,
    status: 'Completed'
  },
  {
    id: 3,
    description: 'Monthly Subscription - Basic Plan',
    date: '2024-01-05',
    amount: 49.00,
    status: 'Pending'
  }
])

const plans = ref([
  {
    id: 1,
    name: 'Basic',
    price: 49,
    features: ['Up to 10 campaigns', 'Basic analytics', 'Email support']
  },
  {
    id: 2,
    name: 'Pro',
    price: 99,
    features: ['Unlimited campaigns', 'Advanced analytics', 'Priority support', 'API access']
  },
  {
    id: 3,
    name: 'Enterprise',
    price: 199,
    features: ['Everything in Pro', 'Custom integrations', 'Dedicated support', 'White-label options']
  }
])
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