<template>
  <div class="team-performance-dashboard bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
    <!-- Dashboard Header -->
    <div class="dashboard-header p-4 border-b border-gray-200 bg-gray-50">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 class="text-lg font-semibold text-gray-800">Team Performance Dashboard</h3>
          <p class="text-sm text-gray-600 mt-1">Track your team's productivity and campaign performance</p>
        </div>
        <div class="flex items-center space-x-3">
          <div class="relative">
            <select 
              v-model="selectedTeamView" 
              class="text-sm border border-gray-300 rounded-md px-3 py-1.5 pr-8 bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Team Members</option>
              <option value="managers">Managers</option>
              <option value="creatives">Creative Team</option>
              <option value="analysts">Analysts</option>
              <option value="account">Account Managers</option>
            </select>
            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <i class="ti ti-chevron-down text-xs"></i>
            </div>
          </div>
          <div class="relative">
            <select 
              v-model="selectedTimeRange" 
              class="text-sm border border-gray-300 rounded-md px-3 py-1.5 pr-8 bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="quarter">This Quarter</option>
              <option value="year">This Year</option>
            </select>
            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <i class="ti ti-chevron-down text-xs"></i>
            </div>
          </div>
          <button 
            class="text-gray-500 hover:text-gray-700 focus:outline-none p-1.5 rounded-md hover:bg-gray-100"
            @click="refreshData"
            :disabled="isLoading"
          >
            <i class="ti ti-refresh" :class="{ 'animate-spin': isLoading }"></i>
          </button>
        </div>
      </div>
    </div>
    
    <!-- Team Performance Summary -->
    <div class="team-summary grid grid-cols-2 md:grid-cols-4 gap-4 p-4">
      <div 
        v-for="metric in teamMetrics" 
        :key="metric.id"
        class="metric-card p-3 rounded-lg border border-gray-200 bg-gray-50 hover:bg-white transition-colors duration-200"
      >
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-medium text-gray-600">{{ metric.label }}</span>
          <i :class="[metric.icon, 'text-lg text-blue-600']"></i>
        </div>
        <div class="flex items-end space-x-2">
          <span class="text-2xl font-bold text-gray-800">{{ formatMetricValue(metric) }}</span>
          <div class="flex items-center text-sm">
            <i 
              :class="[
                metric.trend > 0 ? 'ti ti-trending-up' : 'ti ti-trending-down',
                metric.trend > 0 ? 'text-green-600' : 'text-red-600'
              ]"
            ></i>
            <span 
              :class="[
                metric.trend > 0 ? 'text-green-600' : 'text-red-600'
              ]"
            >
              {{ Math.abs(metric.trend) }}%
            </span>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Team Members Performance Table -->
    <div class="team-members-table p-4 border-t border-gray-200">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-md font-semibold text-gray-800">Team Member Performance</h4>
        <div class="flex items-center">
          <div class="relative">
            <input 
              type="text" 
              v-model="searchQuery" 
              placeholder="Search members..." 
              class="text-sm border border-gray-300 rounded-md px-3 py-1.5 pl-8 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <div class="absolute inset-y-0 left-0 flex items-center pl-2 pointer-events-none">
              <i class="ti ti-search text-gray-400 text-sm"></i>
            </div>
          </div>
        </div>
      </div>
      
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th scope="col" class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Team Member
              </th>
              <th scope="col" class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Role
              </th>
              <th scope="col" class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Campaigns
              </th>
              <th scope="col" class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Conversion Rate
              </th>
              <th scope="col" class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Efficiency
              </th>
              <th scope="col" class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="member in filteredTeamMembers" :key="member.id" class="hover:bg-gray-50">
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="flex-shrink-0 h-8 w-8">
                    <img class="h-8 w-8 rounded-full" :src="member.avatar" alt="" />
                  </div>
                  <div class="ml-3">
                    <div class="text-sm font-medium text-gray-900">{{ member.name }}</div>
                    <div class="text-xs text-gray-500">{{ member.email }}</div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="text-sm text-gray-900">{{ member.role }}</div>
                <div class="text-xs text-gray-500">{{ member.department }}</div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="text-sm text-gray-900">{{ member.campaigns }}</div>
                <div class="text-xs text-gray-500">{{ member.activeCampaigns }} active</div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="flex items-center">
                  <span class="text-sm text-gray-900 mr-2">{{ member.conversionRate }}%</span>
                  <div 
                    class="w-16 bg-gray-200 rounded-full h-2 overflow-hidden"
                    :title="`${member.conversionRate}% conversion rate`"
                  >
                    <div 
                      class="h-full rounded-full" 
                      :class="getConversionRateColorClass(member.conversionRate)"
                      :style="{ width: `${Math.min(member.conversionRate * 5, 100)}%` }"
                    ></div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="flex items-center">
                  <span class="text-sm text-gray-900 mr-2">{{ member.efficiency }}</span>
                  <i 
                    :class="[
                      member.efficiencyTrend > 0 ? 'ti ti-trending-up text-green-600' : 'ti ti-trending-down text-red-600',
                      'text-sm'
                    ]"
                  ></i>
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <span 
                  class="px-2 py-1 text-xs font-medium rounded-full" 
                  :class="getStatusClass(member.status)"
                >
                  {{ member.status }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <!-- Team Activity and Collaboration -->
    <div class="team-activity grid grid-cols-1 md:grid-cols-2 gap-6 p-4 border-t border-gray-200">
      <!-- Recent Activity -->
      <div class="recent-activity">
        <h4 class="text-md font-semibold text-gray-800 mb-3">Recent Team Activity</h4>
        <div class="activity-timeline space-y-4">
          <div 
            v-for="(activity, index) in recentActivities" 
            :key="index"
            class="activity-item flex"
          >
            <div class="activity-icon mr-3 relative">
              <div 
                class="w-8 h-8 rounded-full flex items-center justify-center" 
                :class="getActivityIconClass(activity.type)"
              >
                <i :class="[activity.icon, 'text-sm']"></i>
              </div>
              <div class="absolute top-8 bottom-0 left-1/2 transform -translate-x-1/2 w-0.5 bg-gray-200" 
                v-if="index !== recentActivities.length - 1"></div>
            </div>
            <div class="activity-content pb-4">
              <div class="text-sm">
                <span class="font-medium text-gray-900">{{ activity.user }}</span>
                <span class="text-gray-700">{{ activity.action }}</span>
              </div>
              <div class="text-xs text-gray-500 mt-1">{{ activity.time }}</div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Collaboration Insights -->
      <div class="collaboration-insights">
        <h4 class="text-md font-semibold text-gray-800 mb-3">Collaboration Insights</h4>
        <div class="insights-container space-y-3">
          <div 
            v-for="insight in collaborationInsights" 
            :key="insight.id"
            class="insight-item p-3 rounded-lg border border-gray-200 bg-gray-50 hover:bg-white transition-colors duration-200"
          >
            <div class="flex items-start">
              <div 
                class="insight-icon mr-3 p-2 rounded-md" 
                :class="getInsightIconClass(insight.category)"
              >
                <i :class="[insight.icon, 'text-lg']"></i>
              </div>
              <div class="insight-content">
                <h5 class="text-sm font-medium text-gray-900">{{ insight.title }}</h5>
                <p class="text-xs text-gray-600 mt-1">{{ insight.description }}</p>
                <div class="flex items-center mt-2">
                  <div class="flex -space-x-2 mr-2">
                    <img 
                      v-for="(member, idx) in insight.teamMembers.slice(0, 3)" 
                      :key="idx"
                      class="w-6 h-6 rounded-full border border-white" 
                      :src="member.avatar" 
                      :alt="member.name" 
                    />
                  </div>
                  <span class="text-xs text-gray-500" v-if="insight.teamMembers.length > 3">
                    +{{ insight.teamMembers.length - 3 }} more
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

// Props
interface Props {
  agencyId?: string
}

const props = withDefaults(defineProps<Props>(), {
  agencyId: 'current'
})

// State
const selectedTeamView = ref('all')
const selectedTimeRange = ref('month')
const isLoading = ref(false)
const searchQuery = ref('')

// Team metrics
const teamMetrics = ref([
  {
    id: 'campaigns',
    label: 'Active Campaigns',
    value: 42,
    trend: 8.5,
    icon: 'ti ti-rocket'
  },
  {
    id: 'efficiency',
    label: 'Team Efficiency',
    value: 87,
    suffix: '%',
    trend: 4.2,
    icon: 'ti ti-chart-bar'
  },
  {
    id: 'collaboration',
    label: 'Collaboration Score',
    value: 92,
    suffix: '%',
    trend: 12.3,
    icon: 'ti ti-users'
  },
  {
    id: 'deadlines',
    label: 'Deadlines Met',
    value: 94,
    suffix: '%',
    trend: -2.1,
    icon: 'ti ti-calendar-time'
  }
])

// Team members data
const teamMembers = ref([
  {
    id: 1,
    name: 'Alex Johnson',
    email: 'alex.j@adsellers.com',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    role: 'Senior Account Manager',
    department: 'Client Services',
    campaigns: 12,
    activeCampaigns: 8,
    conversionRate: 18.4,
    efficiency: 9.2,
    efficiencyTrend: 1.4,
    status: 'High Performer'
  },
  {
    id: 2,
    name: 'Sarah Williams',
    email: 's.williams@adsellers.com',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    role: 'Creative Director',
    department: 'Creative',
    campaigns: 24,
    activeCampaigns: 15,
    conversionRate: 16.8,
    efficiency: 8.9,
    efficiencyTrend: 0.7,
    status: 'High Performer'
  },
  {
    id: 3,
    name: 'Michael Chen',
    email: 'm.chen@adsellers.com',
    avatar: 'https://randomuser.me/api/portraits/men/67.jpg',
    role: 'Data Analyst',
    department: 'Analytics',
    campaigns: 31,
    activeCampaigns: 22,
    conversionRate: 14.2,
    efficiency: 9.5,
    efficiencyTrend: 2.1,
    status: 'High Performer'
  },
  {
    id: 4,
    name: 'Emily Rodriguez',
    email: 'e.rodriguez@adsellers.com',
    avatar: 'https://randomuser.me/api/portraits/women/33.jpg',
    role: 'Campaign Manager',
    department: 'Operations',
    campaigns: 18,
    activeCampaigns: 12,
    conversionRate: 12.7,
    efficiency: 7.8,
    efficiencyTrend: -0.5,
    status: 'Average'
  },
  {
    id: 5,
    name: 'David Kim',
    email: 'd.kim@adsellers.com',
    avatar: 'https://randomuser.me/api/portraits/men/11.jpg',
    role: 'SEO Specialist',
    department: 'Digital',
    campaigns: 15,
    activeCampaigns: 9,
    conversionRate: 10.3,
    efficiency: 6.9,
    efficiencyTrend: -1.2,
    status: 'Needs Improvement'
  },
  {
    id: 6,
    name: 'Jessica Taylor',
    email: 'j.taylor@adsellers.com',
    avatar: 'https://randomuser.me/api/portraits/women/85.jpg',
    role: 'Social Media Manager',
    department: 'Digital',
    campaigns: 22,
    activeCampaigns: 14,
    conversionRate: 15.6,
    efficiency: 8.4,
    efficiencyTrend: 1.8,
    status: 'High Performer'
  }
])

// Recent activities
const recentActivities = ref([
  {
    user: 'Sarah Williams',
    action: ' created a new campaign template for retail clients',
    time: '2 hours ago',
    type: 'campaign',
    icon: 'ti ti-template'
  },
  {
    user: 'Michael Chen',
    action: ' shared analytics report with the team',
    time: '4 hours ago',
    type: 'analytics',
    icon: 'ti ti-chart-pie'
  },
  {
    user: 'Alex Johnson',
    action: ' onboarded a new client (Nexus Technologies)',
    time: 'Yesterday at 2:30 PM',
    type: 'client',
    icon: 'ti ti-user-plus'
  },
  {
    user: 'Emily Rodriguez',
    action: ' optimized budget allocation for 3 campaigns',
    time: 'Yesterday at 11:15 AM',
    type: 'budget',
    icon: 'ti ti-coin'
  },
  {
    user: 'Jessica Taylor',
    action: ' launched a new social media campaign',
    time: '2 days ago',
    type: 'campaign',
    icon: 'ti ti-brand-facebook'
  }
])

// Collaboration insights
const collaborationInsights = ref([
  {
    id: 1,
    title: 'Cross-Department Collaboration',
    description: 'Creative and Analytics teams are working efficiently together on the Nexus Tech campaign.',
    category: 'collaboration',
    icon: 'ti ti-users-group',
    teamMembers: [
      { name: 'Sarah Williams', avatar: 'https://randomuser.me/api/portraits/women/44.jpg' },
      { name: 'Michael Chen', avatar: 'https://randomuser.me/api/portraits/men/67.jpg' },
      { name: 'Jessica Taylor', avatar: 'https://randomuser.me/api/portraits/women/85.jpg' },
      { name: 'David Kim', avatar: 'https://randomuser.me/api/portraits/men/11.jpg' }
    ]
  },
  {
    id: 2,
    title: 'Campaign Optimization Success',
    description: 'Team collaboration led to a 24% increase in conversion rates for the Summit Retail campaign.',
    category: 'success',
    icon: 'ti ti-trophy',
    teamMembers: [
      { name: 'Alex Johnson', avatar: 'https://randomuser.me/api/portraits/men/32.jpg' },
      { name: 'Emily Rodriguez', avatar: 'https://randomuser.me/api/portraits/women/33.jpg' },
      { name: 'Michael Chen', avatar: 'https://randomuser.me/api/portraits/men/67.jpg' }
    ]
  },
  {
    id: 3,
    title: 'Resource Allocation Opportunity',
    description: 'Potential to improve efficiency by redistributing workload among team members.',
    category: 'opportunity',
    icon: 'ti ti-bulb',
    teamMembers: [
      { name: 'David Kim', avatar: 'https://randomuser.me/api/portraits/men/11.jpg' },
      { name: 'Jessica Taylor', avatar: 'https://randomuser.me/api/portraits/women/85.jpg' }
    ]
  }
])

// Computed properties
const filteredTeamMembers = computed(() => {
  let filtered = [...teamMembers.value]
  
  // Filter by team view
  if (selectedTeamView.value !== 'all') {
    const departmentMap = {
      'managers': 'Client Services',
      'creatives': 'Creative',
      'analysts': 'Analytics',
      'account': 'Client Services'
    }
    
    filtered = filtered.filter(member => {
      if (selectedTeamView.value === 'managers') {
        return member.role.toLowerCase().includes('manager') || member.role.toLowerCase().includes('director')
      }
      return member.department === departmentMap[selectedTeamView.value as keyof typeof departmentMap]
    })
  }
  
  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(member => 
      member.name.toLowerCase().includes(query) || 
      member.email.toLowerCase().includes(query) ||
      member.role.toLowerCase().includes(query) ||
      member.department.toLowerCase().includes(query)
    )
  }
  
  return filtered
})

// Methods
const formatMetricValue = (metric: any) => {
  let formattedValue = ''
  
  if (metric.prefix) {
    formattedValue += metric.prefix
  }
  
  formattedValue += typeof metric.value === 'number' && !Number.isInteger(metric.value)
    ? metric.value.toFixed(1)
    : metric.value
  
  if (metric.suffix) {
    formattedValue += metric.suffix
  }
  
  return formattedValue
}

const getConversionRateColorClass = (rate: number) => {
  if (rate >= 15) return 'bg-green-500'
  if (rate >= 12) return 'bg-green-400'
  if (rate >= 10) return 'bg-yellow-500'
  if (rate >= 8) return 'bg-yellow-400'
  return 'bg-red-400'
}

const getStatusClass = (status: string) => {
  switch (status) {
    case 'High Performer':
      return 'bg-green-100 text-green-800'
    case 'Average':
      return 'bg-yellow-100 text-yellow-800'
    case 'Needs Improvement':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const getActivityIconClass = (type: string) => {
  switch (type) {
    case 'campaign':
      return 'bg-blue-100 text-blue-600'
    case 'analytics':
      return 'bg-purple-100 text-purple-600'
    case 'client':
      return 'bg-green-100 text-green-600'
    case 'budget':
      return 'bg-yellow-100 text-yellow-600'
    default:
      return 'bg-gray-100 text-gray-600'
  }
}

const getInsightIconClass = (category: string) => {
  switch (category) {
    case 'collaboration':
      return 'bg-blue-100 text-blue-600'
    case 'success':
      return 'bg-green-100 text-green-600'
    case 'opportunity':
      return 'bg-yellow-100 text-yellow-600'
    case 'risk':
      return 'bg-red-100 text-red-600'
    default:
      return 'bg-gray-100 text-gray-600'
  }
}

const refreshData = async () => {
  isLoading.value = true
  
  try {
    // In a real application, this would be an API call
    // await fetchTeamPerformanceData(props.agencyId, selectedTimeRange.value, selectedTeamView.value)
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800))
    
    // Mock data update based on timeframe and team view
    // This would be replaced with actual API data in a real application
    if (selectedTimeRange.value === 'week') {
      teamMetrics.value[0].value = 38
      teamMetrics.value[0].trend = 5.2
    } else if (selectedTimeRange.value === 'month') {
      teamMetrics.value[0].value = 42
      teamMetrics.value[0].trend = 8.5
    } else if (selectedTimeRange.value === 'quarter') {
      teamMetrics.value[0].value = 124
      teamMetrics.value[0].trend = 15.3
    } else if (selectedTimeRange.value === 'year') {
      teamMetrics.value[0].value = 387
      teamMetrics.value[0].trend = 22.7
    }
  } catch (error) {
    console.error('Error refreshing team performance data:', error)
  } finally {
    isLoading.value = false
  }
}

// Lifecycle hooks
onMounted(() => {
  refreshData()
})
</script>

<style scoped>
.team-performance-dashboard {
  transition: all 0.3s ease;
}

.metric-card {
  transition: all 0.3s ease;
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

.insight-item {
  transition: all 0.3s ease;
}

.insight-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

@media (max-width: 768px) {
  .dashboard-header {
    flex-direction: column;
  }
  
  .team-activity {
    grid-template-columns: 1fr;
  }
}
</style>


