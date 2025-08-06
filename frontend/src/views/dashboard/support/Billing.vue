<template>
  <div class="billing">
    <div class="billing-header">
      <h1 class="text-2xl font-bold text-gray-900">Billing & Payments</h1>
      <p class="text-gray-600">Manage billing inquiries and payment support</p>
    </div>
    
    <div class="mt-6 space-y-6">
      <!-- Billing Overview -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Billing Support Overview</h2>
        </div>
        
        <div class="px-6 py-4">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div class="text-center">
              <div class="text-2xl font-bold text-blue-600">{{ billingStats.openTickets }}</div>
              <div class="text-sm text-gray-500">Open Billing Tickets</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-green-600">{{ billingStats.resolvedToday }}</div>
              <div class="text-sm text-gray-500">Resolved Today</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-orange-600">{{ billingStats.pendingRefunds }}</div>
              <div class="text-sm text-gray-500">Pending Refunds</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-purple-600">{{ billingStats.avgResolutionTime }}</div>
              <div class="text-sm text-gray-500">Avg Resolution Time</div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Recent Billing Tickets -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 class="text-lg font-medium text-gray-900">Recent Billing Tickets</h2>
          <div class="flex space-x-2">
            <select class="border-gray-300 rounded-md text-sm">
              <option>All Priorities</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
            <select class="border-gray-300 rounded-md text-sm">
              <option>All Status</option>
              <option>Open</option>
              <option>In Progress</option>
              <option>Resolved</option>
            </select>
          </div>
        </div>
        
        <div class="px-6 py-4">
          <div class="space-y-4">
            <div v-for="ticket in billingTickets" :key="ticket.id" class="border border-gray-200 rounded-lg p-4">
              <div class="flex items-start justify-between">
                <div class="flex-1">
                  <div class="flex items-center space-x-3 mb-2">
                    <span class="text-sm font-medium text-gray-900">#{{ ticket.id }}</span>
                    <span :class="getPriorityClass(ticket.priority)" class="px-2 py-1 text-xs font-medium rounded-full">
                      {{ ticket.priority }}
                    </span>
                    <span :class="getStatusClass(ticket.status)" class="px-2 py-1 text-xs font-medium rounded-full">
                      {{ ticket.status }}
                    </span>
                  </div>
                  <h3 class="text-sm font-medium text-gray-900 mb-1">{{ ticket.subject }}</h3>
                  <p class="text-sm text-gray-600 mb-2">{{ ticket.description }}</p>
                  <div class="flex items-center space-x-4 text-xs text-gray-500">
                    <span>Customer: {{ ticket.customer }}</span>
                    <span>Amount: ${{ ticket.amount }}</span>
                    <span>Created: {{ ticket.createdAt }}</span>
                    <span>Assigned to: {{ ticket.assignedTo }}</span>
                  </div>
                </div>
                <div class="flex space-x-2">
                  <button class="bg-blue-100 text-blue-700 px-3 py-1 rounded text-xs hover:bg-blue-200 transition-colors">
                    View
                  </button>
                  <button class="bg-green-100 text-green-700 px-3 py-1 rounded text-xs hover:bg-green-200 transition-colors">
                    Resolve
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Payment Issues -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Common Payment Issues</h2>
        </div>
        
        <div class="px-6 py-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div v-for="issue in commonIssues" :key="issue.id" class="border border-gray-200 rounded-lg p-4">
              <div class="flex items-center space-x-3 mb-3">
                <div class="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                  <i :class="issue.icon" class="text-red-600 text-sm"></i>
                </div>
                <h3 class="text-sm font-medium text-gray-900">{{ issue.title }}</h3>
              </div>
              <p class="text-sm text-gray-600 mb-3">{{ issue.description }}</p>
              <div class="flex justify-between items-center text-xs text-gray-500">
                <span>{{ issue.frequency }} cases this week</span>
                <button class="text-blue-600 hover:text-blue-800">
                  View Solution →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Refund Requests -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Pending Refund Requests</h2>
        </div>
        
        <div class="px-6 py-4">
          <div class="space-y-3">
            <div v-for="refund in refundRequests" :key="refund.id" class="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div class="flex-1">
                <div class="flex items-center space-x-3 mb-1">
                  <span class="text-sm font-medium text-gray-900">{{ refund.customer }}</span>
                  <span class="text-sm text-gray-500">{{ refund.email }}</span>
                </div>
                <div class="text-sm text-gray-600">{{ refund.reason }}</div>
                <div class="text-xs text-gray-500 mt-1">
                  Requested: {{ refund.requestedAt }} | Amount: ${{ refund.amount }}
                </div>
              </div>
              <div class="flex space-x-2">
                <button class="bg-green-100 text-green-700 px-3 py-1 rounded text-xs hover:bg-green-200 transition-colors">
                  Approve
                </button>
                <button class="bg-red-100 text-red-700 px-3 py-1 rounded text-xs hover:bg-red-200 transition-colors">
                  Decline
                </button>
                <button class="bg-gray-100 text-gray-700 px-3 py-1 rounded text-xs hover:bg-gray-200 transition-colors">
                  Review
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
  openTickets: 23,
  resolvedToday: 15,
  pendingRefunds: 8,
  avgResolutionTime: '4.2h'
})

// Billing tickets
const billingTickets = ref([
  {
    id: 'BT-001',
    subject: 'Payment Failed - Credit Card Declined',
    description: 'Customer unable to complete payment due to credit card being declined',
    customer: 'John Smith',
    amount: '99.00',
    priority: 'High',
    status: 'Open',
    createdAt: '2024-01-15 10:30',
    assignedTo: 'Sarah Johnson'
  },
  {
    id: 'BT-002',
    subject: 'Duplicate Charge Inquiry',
    description: 'Customer reports being charged twice for the same subscription',
    customer: 'Emily Davis',
    amount: '149.00',
    priority: 'Medium',
    status: 'In Progress',
    createdAt: '2024-01-15 09:15',
    assignedTo: 'Mike Chen'
  },
  {
    id: 'BT-003',
    subject: 'Subscription Cancellation Request',
    description: 'Customer wants to cancel subscription and get prorated refund',
    customer: 'Alex Rodriguez',
    amount: '199.00',
    priority: 'Low',
    status: 'Open',
    createdAt: '2024-01-15 08:45',
    assignedTo: 'Lisa Wang'
  }
])

// Common payment issues
const commonIssues = ref([
  {
    id: 1,
    title: 'Credit Card Declined',
    description: 'Payment fails due to insufficient funds or card restrictions',
    frequency: 12,
    icon: 'fas fa-credit-card'
  },
  {
    id: 2,
    title: 'Subscription Not Activated',
    description: 'Payment successful but subscription features not enabled',
    frequency: 8,
    icon: 'fas fa-user-times'
  },
  {
    id: 3,
    title: 'Invoice Not Received',
    description: 'Customer did not receive invoice email after payment',
    frequency: 15,
    icon: 'fas fa-file-invoice'
  },
  {
    id: 4,
    title: 'Billing Address Mismatch',
    description: 'Payment fails due to billing address verification issues',
    frequency: 6,
    icon: 'fas fa-map-marker-alt'
  }
])

// Refund requests
const refundRequests = ref([
  {
    id: 'RF-001',
    customer: 'David Brown',
    email: 'david.brown@example.com',
    reason: 'Service not as expected',
    amount: '99.00',
    requestedAt: '2024-01-14 16:20'
  },
  {
    id: 'RF-002',
    customer: 'Maria Garcia',
    email: 'maria.garcia@example.com',
    reason: 'Accidental duplicate payment',
    amount: '149.00',
    requestedAt: '2024-01-14 14:15'
  },
  {
    id: 'RF-003',
    customer: 'James Wilson',
    email: 'james.wilson@example.com',
    reason: 'Technical issues preventing usage',
    amount: '199.00',
    requestedAt: '2024-01-14 11:30'
  }
])

// Helper functions
const getPriorityClass = (priority: string) => {
  switch (priority.toLowerCase()) {
    case 'high':
      return 'bg-red-100 text-red-800'
    case 'medium':
      return 'bg-yellow-100 text-yellow-800'
    case 'low':
      return 'bg-green-100 text-green-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const getStatusClass = (status: string) => {
  switch (status.toLowerCase()) {
    case 'open':
      return 'bg-blue-100 text-blue-800'
    case 'in progress':
      return 'bg-orange-100 text-orange-800'
    case 'resolved':
      return 'bg-green-100 text-green-800'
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