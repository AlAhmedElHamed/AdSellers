<template>
  <div class="team">
    <div class="team-header">
      <h1 class="text-2xl font-bold text-gray-900">Team Management</h1>
      <p class="text-gray-600">Manage your media buying team and collaborations</p>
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
              <div class="text-sm text-gray-500">Team Members</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-green-600">{{ teamStats.activeCampaigns }}</div>
              <div class="text-sm text-gray-500">Active Campaigns</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-orange-600">${{ teamStats.totalSpend }}</div>
              <div class="text-sm text-gray-500">Total Spend Today</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-purple-600">{{ teamStats.avgROAS }}x</div>
              <div class="text-sm text-gray-500">Average ROAS</div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Team Members -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 class="text-lg font-medium text-gray-900">Team Members</h2>
          <button class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
            Invite Member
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
                  <span :class="member.status === 'active' ? 'text-green-600' : member.status === 'busy' ? 'text-orange-600' : 'text-gray-600'">
                    {{ member.status }}
                  </span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-500">Campaigns:</span>
                  <span class="text-gray-900">{{ member.activeCampaigns }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-500">Spend Today:</span>
                  <span class="text-gray-900">${{ member.spendToday }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-500">ROAS:</span>
                  <span class="text-gray-900">{{ member.roas }}x</span>
                </div>
              </div>
              
              <div class="mt-3 flex space-x-2">
                <button class="flex-1 bg-gray-100 text-gray-700 py-1 px-2 rounded text-xs hover:bg-gray-200 transition-colors">
                  View Profile
                </button>
                <button class="flex-1 bg-blue-100 text-blue-700 py-1 px-2 rounded text-xs hover:bg-blue-200 transition-colors">
                  Assign Campaign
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
      
      <!-- Campaign Assignments -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Campaign Assignments</h2>
        </div>
        
        <div class="px-6 py-4">
          <div class="space-y-3">
            <div v-for="assignment in campaignAssignments" :key="assignment.id" class="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div class="flex-1">
                <div class="flex items-center space-x-3 mb-1">
                  <span class="text-sm font-medium text-gray-900">{{ assignment.campaignName }}</span>
                  <span :class="getStatusClass(assignment.status)" class="px-2 py-1 text-xs font-medium rounded-full">
                    {{ assignment.status }}
                  </span>
                </div>
                <div class="text-sm text-gray-600">Assigned to: {{ assignment.assignedTo }}</div>
                <div class="text-xs text-gray-500 mt-1">
                  Budget: ${{ assignment.budget }} | Spend: ${{ assignment.spend }} | ROAS: {{ assignment.roas }}x
                </div>
              </div>
              <div class="flex space-x-2">
                <button class="bg-blue-100 text-blue-700 px-3 py-1 rounded text-xs hover:bg-blue-200 transition-colors">
                  View
                </button>
                <button class="bg-green-100 text-green-700 px-3 py-1 rounded text-xs hover:bg-green-200 transition-colors">
                  Reassign
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Recent Activity -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Recent Team Activity</h2>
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
  totalMembers: 8,
  activeCampaigns: 24,
  totalSpend: '15,420',
  avgROAS: '3.2'
})

// Team members data
const teamMembers = ref([
  {
    id: 1,
    name: 'Sarah Johnson',
    role: 'Senior Media Buyer',
    initials: 'SJ',
    status: 'active',
    activeCampaigns: 6,
    spendToday: '2,450',
    roas: '3.8'
  },
  {
    id: 2,
    name: 'Mike Chen',
    role: 'Media Buyer',
    initials: 'MC',
    status: 'busy',
    activeCampaigns: 4,
    spendToday: '1,890',
    roas: '2.9'
  },
  {
    id: 3,
    name: 'Emily Davis',
    role: 'Junior Media Buyer',
    initials: 'ED',
    status: 'active',
    activeCampaigns: 3,
    spendToday: '1,200',
    roas: '3.1'
  },
  {
    id: 4,
    name: 'Alex Rodriguez',
    role: 'Campaign Manager',
    initials: 'AR',
    status: 'offline',
    activeCampaigns: 5,
    spendToday: '3,100',
    roas: '4.2'
  },
  {
    id: 5,
    name: 'Lisa Wang',
    role: 'Media Buyer',
    initials: 'LW',
    status: 'active',
    activeCampaigns: 4,
    spendToday: '1,750',
    roas: '2.7'
  },
  {
    id: 6,
    name: 'David Brown',
    role: 'Senior Media Buyer',
    initials: 'DB',
    status: 'busy',
    activeCampaigns: 2,
    spendToday: '5,030',
    roas: '3.5'
  }
])

// Performance metrics
const performanceMetrics = ref([
  {
    name: 'Team ROAS',
    description: 'Average return on ad spend',
    value: '3.2x',
    change: '+0.4 from last week',
    trend: 'up'
  },
  {
    name: 'Cost Per Acquisition',
    description: 'Average cost to acquire a customer',
    value: '$24.50',
    change: '-$3.20 from last week',
    trend: 'up'
  },
  {
    name: 'Campaign Success Rate',
    description: 'Percentage of profitable campaigns',
    value: '78%',
    change: '+5% from last week',
    trend: 'up'
  },
  {
    name: 'Daily Ad Spend',
    description: 'Total team ad spend per day',
    value: '$15,420',
    change: '+$2,100 from yesterday',
    trend: 'up'
  }
])

// Campaign assignments
const campaignAssignments = ref([
  {
    id: 1,
    campaignName: 'Summer Sale Facebook Ads',
    assignedTo: 'Sarah Johnson',
    status: 'Active',
    budget: '5,000',
    spend: '3,200',
    roas: '4.1'
  },
  {
    id: 2,
    campaignName: 'Google Search - Electronics',
    assignedTo: 'Mike Chen',
    status: 'Paused',
    budget: '3,000',
    spend: '2,800',
    roas: '2.3'
  },
  {
    id: 3,
    campaignName: 'Instagram Stories - Fashion',
    assignedTo: 'Emily Davis',
    status: 'Active',
    budget: '2,500',
    spend: '1,900',
    roas: '3.7'
  },
  {
    id: 4,
    campaignName: 'YouTube Video Ads - Tech',
    assignedTo: 'Alex Rodriguez',
    status: 'Active',
    budget: '8,000',
    spend: '6,500',
    roas: '3.9'
  }
])

// Recent activity
const recentActivity = ref([
  {
    id: 1,
    description: 'Sarah Johnson optimized Facebook campaign budget',
    timestamp: '5 minutes ago',
    icon: 'fas fa-chart-line'
  },
  {
    id: 2,
    description: 'Mike Chen paused underperforming Google Ads campaign',
    timestamp: '12 minutes ago',
    icon: 'fas fa-pause'
  },
  {
    id: 3,
    description: 'Emily Davis launched new Instagram Stories campaign',
    timestamp: '18 minutes ago',
    icon: 'fas fa-play'
  },
  {
    id: 4,
    description: 'Alex Rodriguez updated campaign targeting parameters',
    timestamp: '25 minutes ago',
    icon: 'fas fa-bullseye'
  },
  {
    id: 5,
    description: 'Lisa Wang created new ad creative set',
    timestamp: '32 minutes ago',
    icon: 'fas fa-image'
  }
])

// Helper function
const getStatusClass = (status: string) => {
  switch (status.toLowerCase()) {
    case 'active':
      return 'bg-green-100 text-green-800'
    case 'paused':
      return 'bg-yellow-100 text-yellow-800'
    case 'completed':
      return 'bg-blue-100 text-blue-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}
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