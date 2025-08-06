<template>
  <div class="team">
    <div class="team-header">
      <h1 class="text-2xl font-bold text-gray-900">Support Team</h1>
      <p class="text-gray-600">Manage support team members and assignments</p>
    </div>
    
    <div class="mt-6 space-y-6">
      <!-- Team Overview -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Team Overview</h2>
        </div>
        
        <div class="px-6 py-4">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div class="text-center">
              <div class="text-2xl font-bold text-blue-600">{{ teamStats.totalMembers }}</div>
              <div class="text-sm text-gray-500">Total Members</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-green-600">{{ teamStats.activeMembers }}</div>
              <div class="text-sm text-gray-500">Active Members</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-orange-600">{{ teamStats.avgResponseTime }}</div>
              <div class="text-sm text-gray-500">Avg Response Time</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-purple-600">{{ teamStats.ticketsResolved }}</div>
              <div class="text-sm text-gray-500">Tickets Resolved Today</div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Team Members -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 class="text-lg font-medium text-gray-900">Team Members</h2>
          <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
            Add Member
          </button>
        </div>
        
        <div class="px-6 py-4">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div v-for="member in teamMembers" :key="member.id" class="border border-gray-200 rounded-lg p-4">
              <div class="flex items-center space-x-3 mb-3">
                <div class="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <span class="text-blue-600 font-medium">{{ member.initials }}</span>
                </div>
                <div>
                  <h3 class="text-sm font-medium text-gray-900">{{ member.name }}</h3>
                  <p class="text-sm text-gray-500">{{ member.role }}</p>
                </div>
              </div>
              
              <div class="space-y-2 text-sm">
                <div class="flex justify-between">
                  <span class="text-gray-500">Status:</span>
                  <span :class="member.status === 'online' ? 'text-green-600' : member.status === 'busy' ? 'text-orange-600' : 'text-gray-600'">
                    {{ member.status }}
                  </span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-500">Active Tickets:</span>
                  <span class="text-gray-900">{{ member.activeTickets }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-500">Resolved Today:</span>
                  <span class="text-gray-900">{{ member.resolvedToday }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-500">Avg Response:</span>
                  <span class="text-gray-900">{{ member.avgResponse }}</span>
                </div>
              </div>
              
              <div class="mt-3 flex space-x-2">
                <button class="flex-1 bg-gray-100 text-gray-700 py-1 px-2 rounded text-xs hover:bg-gray-200 transition-colors">
                  View Profile
                </button>
                <button class="flex-1 bg-blue-100 text-blue-700 py-1 px-2 rounded text-xs hover:bg-blue-200 transition-colors">
                  Assign Ticket
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Team Performance -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Team Performance</h2>
        </div>
        
        <div class="px-6 py-4">
          <div class="space-y-4">
            <div v-for="metric in performanceMetrics" :key="metric.name" class="flex items-center justify-between">
              <div>
                <div class="text-sm font-medium text-gray-900">{{ metric.name }}</div>
                <div class="text-sm text-gray-500">{{ metric.description }}</div>
              </div>
              <div class="text-right">
                <div class="text-lg font-semibold" :class="metric.trend === 'up' ? 'text-green-600' : metric.trend === 'down' ? 'text-red-600' : 'text-gray-600'">
                  {{ metric.value }}
                </div>
                <div class="text-sm text-gray-500">{{ metric.change }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Recent Activity -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Recent Activity</h2>
        </div>
        
        <div class="px-6 py-4">
          <div class="space-y-3">
            <div v-for="activity in recentActivity" :key="activity.id" class="flex items-start space-x-3">
              <div class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <i :class="activity.icon" class="text-blue-600 text-sm"></i>
              </div>
              <div class="flex-1">
                <p class="text-sm text-gray-900">{{ activity.description }}</p>
                <p class="text-xs text-gray-500">{{ activity.timestamp }}</p>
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

// Team statistics
const teamStats = ref({
  totalMembers: 12,
  activeMembers: 9,
  avgResponseTime: '2.5h',
  ticketsResolved: 47
})

// Team members data
const teamMembers = ref([
  {
    id: 1,
    name: 'Sarah Johnson',
    role: 'Senior Support Agent',
    initials: 'SJ',
    status: 'online',
    activeTickets: 8,
    resolvedToday: 12,
    avgResponse: '1.2h'
  },
  {
    id: 2,
    name: 'Mike Chen',
    role: 'Technical Support',
    initials: 'MC',
    status: 'busy',
    activeTickets: 5,
    resolvedToday: 8,
    avgResponse: '2.1h'
  },
  {
    id: 3,
    name: 'Emily Davis',
    role: 'Support Agent',
    initials: 'ED',
    status: 'online',
    activeTickets: 6,
    resolvedToday: 10,
    avgResponse: '1.8h'
  },
  {
    id: 4,
    name: 'Alex Rodriguez',
    role: 'Team Lead',
    initials: 'AR',
    status: 'offline',
    activeTickets: 3,
    resolvedToday: 15,
    avgResponse: '0.9h'
  },
  {
    id: 5,
    name: 'Lisa Wang',
    role: 'Support Agent',
    initials: 'LW',
    status: 'online',
    activeTickets: 7,
    resolvedToday: 9,
    avgResponse: '2.3h'
  },
  {
    id: 6,
    name: 'David Brown',
    role: 'Technical Support',
    initials: 'DB',
    status: 'busy',
    activeTickets: 4,
    resolvedToday: 6,
    avgResponse: '3.1h'
  }
])

// Performance metrics
const performanceMetrics = ref([
  {
    name: 'Customer Satisfaction',
    description: 'Average rating from resolved tickets',
    value: '4.8/5',
    change: '+0.2 from last week',
    trend: 'up'
  },
  {
    name: 'First Response Time',
    description: 'Average time to first response',
    value: '1.2h',
    change: '-0.3h from last week',
    trend: 'up'
  },
  {
    name: 'Resolution Rate',
    description: 'Percentage of tickets resolved',
    value: '94%',
    change: '+2% from last week',
    trend: 'up'
  },
  {
    name: 'Escalation Rate',
    description: 'Percentage of tickets escalated',
    value: '8%',
    change: '-1% from last week',
    trend: 'up'
  }
])

// Recent activity
const recentActivity = ref([
  {
    id: 1,
    description: 'Sarah Johnson resolved ticket #1234',
    timestamp: '5 minutes ago',
    icon: 'fas fa-check-circle'
  },
  {
    id: 2,
    description: 'Mike Chen was assigned to ticket #1235',
    timestamp: '12 minutes ago',
    icon: 'fas fa-user-plus'
  },
  {
    id: 3,
    description: 'Emily Davis updated ticket #1236',
    timestamp: '18 minutes ago',
    icon: 'fas fa-edit'
  },
  {
    id: 4,
    description: 'Alex Rodriguez escalated ticket #1237',
    timestamp: '25 minutes ago',
    icon: 'fas fa-arrow-up'
  },
  {
    id: 5,
    description: 'Lisa Wang started working on ticket #1238',
    timestamp: '32 minutes ago',
    icon: 'fas fa-play'
  }
])
</script>

<style scoped>
.team {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.team-header {
  margin-bottom: 24px;
}
</style>