<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <AgencyHeader 
      :sidebar-collapsed="sidebarCollapsed"
      @toggle-sidebar="toggleSidebar"
    />

    <!-- Sidebar -->
    <AgencySidebar 
      :collapsed="sidebarCollapsed"
      :mobile-hidden="mobileSidebarHidden"
      @toggle="toggleSidebar"
      @close="closeMobileSidebar"
      @navigate="handleNavigation"
    />

    <!-- Agency Dashboard Toolbar -->
    <div 
      class="agency-toolbar transition-all duration-300 fixed top-16 z-20 w-full bg-white border-b border-gray-200 shadow-sm"
      :class="{
        'ml-64': !sidebarCollapsed,
        'ml-16': sidebarCollapsed
      }"
    >
      <div class="flex items-center justify-between px-6 py-2">
        <!-- Agency Health Score -->
        <div class="health-score-container">
          <div class="flex items-center space-x-3">
            <div class="health-score-indicator" :class="healthScoreClass">
              <span>{{ healthScore }}</span>
            </div>
            <div>
              <h3 class="text-sm font-medium text-gray-700">Agency Health</h3>
              <p class="text-xs text-gray-500">{{ healthStatus }}</p>
            </div>
          </div>
        </div>

        <!-- Budget Status -->
        <div class="budget-status-container">
          <div class="flex items-center space-x-3">
            <div class="budget-progress-ring">
              <svg width="40" height="40" viewBox="0 0 40 40">
                <circle 
                  cx="20" cy="20" r="15" 
                  fill="none" 
                  stroke="#e5e7eb" 
                  stroke-width="5"
                />
                <circle 
                  cx="20" cy="20" r="15" 
                  fill="none" 
                  :stroke="budgetStatusColor" 
                  stroke-width="5"
                  stroke-dasharray="94.2" 
                  :stroke-dashoffset="budgetProgressOffset"
                  transform="rotate(-90 20 20)"
                />
              </svg>
              <span class="budget-percentage">{{ budgetUsedPercentage }}%</span>
            </div>
            <div>
              <h3 class="text-sm font-medium text-gray-700">Budget Status</h3>
              <p class="text-xs text-gray-500">${{ budgetRemaining.toLocaleString() }} remaining</p>
            </div>
          </div>
        </div>

        <!-- Strategic Quick Actions -->
        <div class="quick-actions-container">
          <div class="flex items-center space-x-2">
            <button 
              v-for="action in quickActions" 
              :key="action.id"
              @click="executeQuickAction(action)"
              class="quick-action-btn"
              :title="action.label"
            >
              <i :class="action.icon"></i>
              <span v-if="!sidebarCollapsed">{{ action.label }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <main 
      class="transition-all duration-300 pt-32"
      :class="{
        'ml-64': !sidebarCollapsed,
        'ml-16': sidebarCollapsed
      }"
    >
      <!-- Breadcrumb -->
      <AgencyBreadcrumb class="px-6" />
      
      <div class="flex px-6 py-4">
        <!-- Main Content Area -->
        <div class="flex-1 pr-4">
          <router-view />
        </div>
        
        <!-- Team Activity Feed Sidebar -->
        <div v-if="showActivityFeed" class="activity-feed-sidebar w-80 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div class="p-4 border-b border-gray-200">
            <div class="flex items-center justify-between">
              <h3 class="text-lg font-semibold text-gray-800">Team Activity</h3>
              <button @click="toggleActivityFeed" class="text-gray-400 hover:text-gray-600">
                <i class="ti ti-x"></i>
              </button>
            </div>
          </div>
          
          <div class="activity-list p-4 overflow-y-auto" style="max-height: calc(100vh - 250px)">
            <div v-if="activityItems.length === 0" class="text-center py-8 text-gray-500">
              <i class="ti ti-activity text-3xl mb-2"></i>
              <p>No recent activity</p>
            </div>
            
            <div v-for="(item, index) in activityItems" :key="index" class="activity-item mb-4 pb-4" :class="{'border-b border-gray-100': index !== activityItems.length - 1}">
              <div class="flex">
                <div class="activity-icon mr-3" :class="getActivityIconClass(item.type)">
                  <i :class="getActivityIcon(item.type)"></i>
                </div>
                <div class="flex-1">
                  <div class="flex justify-between items-start mb-1">
                    <span class="font-medium text-sm">{{ item.user }}</span>
                    <span class="text-xs text-gray-500">{{ formatActivityTime(item.timestamp) }}</span>
                  </div>
                  <p class="text-sm text-gray-700">{{ item.description }}</p>
                  <div v-if="item.actionable" class="mt-2">
                    <button @click="handleActivityAction(item)" class="text-xs text-blue-600 hover:text-blue-800">
                      {{ item.actionText }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Footer -->
    <AgencyFooter 
      class="transition-all duration-300"
      :class="{
        'ml-64': !sidebarCollapsed,
        'ml-16': sidebarCollapsed
      }"
    />

    <!-- Mobile Sidebar Overlay -->
    <div 
      v-if="!mobileSidebarHidden"
      class="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
      @click="closeMobileSidebar"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useSidebar } from '@/composables/useSidebar'
import type { NavigationItem } from '@/types/navigation'

// Components
import AgencyHeader from '@/components/navigation/AgencyHeader.vue'
import AgencySidebar from '@/components/navigation/AgencySidebar.vue'
import AgencyBreadcrumb from '@/components/navigation/AgencyBreadcrumb.vue'
import AgencyFooter from '@/components/navigation/AgencyFooter.vue'

const router = useRouter()

// Sidebar state management
const { 
  collapsed: sidebarCollapsed, 
  toggle: toggleSidebar,
  collapse: collapseSidebar,
  expand: expandSidebar
} = useSidebar('agency')

// Mobile sidebar state
const mobileSidebarHidden = ref(true)

// Handle mobile sidebar
const closeMobileSidebar = () => {
  mobileSidebarHidden.value = true
}

// Handle navigation
const handleNavigation = (item: NavigationItem) => {
  // Close mobile sidebar on navigation
  if (window.innerWidth < 1024) {
    closeMobileSidebar()
  }
}

// ===== Agency Health Score =====
const healthScore = ref(87) // Mock data - would be fetched from API
const healthStatus = computed(() => {
  if (healthScore.value >= 90) return 'Excellent'
  if (healthScore.value >= 80) return 'Good'
  if (healthScore.value >= 70) return 'Average'
  if (healthScore.value >= 60) return 'Needs Attention'
  return 'Critical'
})

const healthScoreClass = computed(() => {
  if (healthScore.value >= 90) return 'bg-green-100 text-green-800'
  if (healthScore.value >= 80) return 'bg-blue-100 text-blue-800'
  if (healthScore.value >= 70) return 'bg-yellow-100 text-yellow-800'
  if (healthScore.value >= 60) return 'bg-orange-100 text-orange-800'
  return 'bg-red-100 text-red-800'
})

// ===== Budget Monitoring =====
const budgetTotal = ref(100000) // $100,000 total budget
const budgetUsed = ref(67500)   // $67,500 used

const budgetUsedPercentage = computed(() => {
  return Math.round((budgetUsed.value / budgetTotal.value) * 100)
})

const budgetRemaining = computed(() => {
  return budgetTotal.value - budgetUsed.value
})

const budgetStatusColor = computed(() => {
  const percentage = budgetUsedPercentage.value
  if (percentage < 50) return '#10B981' // green
  if (percentage < 75) return '#FBBF24' // yellow
  if (percentage < 90) return '#F97316' // orange
  return '#EF4444' // red
})

const budgetProgressOffset = computed(() => {
  // Circle circumference is 2πr = 2 * π * 15 = 94.2
  const circumference = 94.2
  const offset = circumference - (budgetUsedPercentage.value / 100) * circumference
  return offset
})

// ===== Team Activity Feed =====
const showActivityFeed = ref(true)
const activityItems = ref([
  {
    user: 'Sarah Johnson',
    timestamp: new Date(Date.now() - 1000 * 60 * 15), // 15 minutes ago
    type: 'campaign',
    description: 'Updated the Summer Sale campaign targeting parameters',
    actionable: true,
    actionText: 'View Changes'
  },
  {
    user: 'Michael Chen',
    timestamp: new Date(Date.now() - 1000 * 60 * 45), // 45 minutes ago
    type: 'team',
    description: 'Added Jessica Williams as a new team member',
    actionable: true,
    actionText: 'View Profile'
  },
  {
    user: 'David Rodriguez',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    type: 'budget',
    description: 'Allocated additional $5,000 to Q3 marketing budget',
    actionable: false
  },
  {
    user: 'Emily Taylor',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3), // 3 hours ago
    type: 'performance',
    description: 'Generated monthly performance report for client review',
    actionable: true,
    actionText: 'View Report'
  },
  {
    user: 'System',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5), // 5 hours ago
    type: 'alert',
    description: 'Campaign "Holiday Promotion" is approaching budget limit (85% used)',
    actionable: true,
    actionText: 'Adjust Budget'
  }
])

const toggleActivityFeed = () => {
  showActivityFeed.value = !showActivityFeed.value
}

const formatActivityTime = (timestamp: Date) => {
  const now = new Date()
  const diff = now.getTime() - timestamp.getTime()
  
  // Less than a minute
  if (diff < 60 * 1000) {
    return 'Just now'
  }
  
  // Less than an hour
  if (diff < 60 * 60 * 1000) {
    const minutes = Math.floor(diff / (60 * 1000))
    return `${minutes}m ago`
  }
  
  // Less than a day
  if (diff < 24 * 60 * 60 * 1000) {
    const hours = Math.floor(diff / (60 * 60 * 1000))
    return `${hours}h ago`
  }
  
  // Less than a week
  if (diff < 7 * 24 * 60 * 60 * 1000) {
    const days = Math.floor(diff / (24 * 60 * 60 * 1000))
    return `${days}d ago`
  }
  
  // Format as date
  return timestamp.toLocaleDateString()
}

const getActivityIcon = (type: string) => {
  switch (type) {
    case 'campaign': return 'ti ti-ad'
    case 'team': return 'ti ti-users'
    case 'budget': return 'ti ti-cash'
    case 'performance': return 'ti ti-chart-bar'
    case 'alert': return 'ti ti-alert-triangle'
    default: return 'ti ti-activity'
  }
}

const getActivityIconClass = (type: string) => {
  switch (type) {
    case 'campaign': return 'bg-purple-100 text-purple-600'
    case 'team': return 'bg-blue-100 text-blue-600'
    case 'budget': return 'bg-green-100 text-green-600'
    case 'performance': return 'bg-indigo-100 text-indigo-600'
    case 'alert': return 'bg-orange-100 text-orange-600'
    default: return 'bg-gray-100 text-gray-600'
  }
}

const handleActivityAction = (item: any) => {
  // In a real application, this would navigate to the appropriate page or open a modal
  console.log('Activity action clicked:', item)
  
  switch (item.type) {
    case 'campaign':
      router.push('/agency/campaigns/active')
      break
    case 'team':
      router.push('/agency/team-management')
      break
    case 'budget':
      router.push('/agency/financial-management')
      break
    case 'performance':
      router.push('/agency/performance-tracking')
      break
    default:
      // Default action
      break
  }
}

// ===== Strategic Quick Actions =====
const quickActions = ref([
  {
    id: 'create-campaign',
    label: 'New Campaign',
    icon: 'ti ti-plus',
    action: () => router.push('/agency/campaigns/create')
  },
  {
    id: 'performance-report',
    label: 'Generate Report',
    icon: 'ti ti-report',
    action: () => router.push('/agency/performance-tracking')
  },
  {
    id: 'team-meeting',
    label: 'Schedule Meeting',
    icon: 'ti ti-calendar-plus',
    action: () => router.push('/agency/collaboration-hub')
  },
  {
    id: 'budget-review',
    label: 'Review Budget',
    icon: 'ti ti-cash',
    action: () => router.push('/agency/financial-management')
  }
])

const executeQuickAction = (action: any) => {
  if (action && typeof action.action === 'function') {
    action.action()
  }
}

// Handle responsive behavior
const handleResize = () => {
  if (window.innerWidth < 1024) {
    collapseSidebar()
    mobileSidebarHidden.value = true
  } else {
    mobileSidebarHidden.value = true
  }
}

// Lifecycle
onMounted(() => {
  window.addEventListener('resize', handleResize)
  handleResize() // Initial check
  
  // In a real application, these would be API calls
  // fetchAgencyHealth()
  // fetchBudgetStatus()
  // fetchTeamActivity()
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
/* Layout-specific styles */
.main-content {
  min-height: calc(100vh - 4rem);
}

/* Agency Toolbar */
.agency-toolbar {
  height: 60px;
  width: calc(100% - var(--sidebar-width));
}

/* Health Score Indicator */
.health-score-container {
  min-width: 150px;
}

.health-score-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  font-weight: 600;
  font-size: 16px;
}

/* Budget Status */
.budget-status-container {
  min-width: 180px;
}

.budget-progress-ring {
  position: relative;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.budget-percentage {
  position: absolute;
  font-size: 10px;
  font-weight: 600;
  color: #4B5563;
}

/* Quick Actions */
.quick-actions-container {
  display: flex;
  align-items: center;
}

.quick-action-btn {
  display: flex;
  align-items: center;
  padding: 0.5rem 0.75rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #4B5563;
  background-color: #F9FAFB;
  border: 1px solid #E5E7EB;
  transition: all 0.2s ease;
}

.quick-action-btn:hover {
  background-color: #F3F4F6;
  color: #1F2937;
  border-color: #D1D5DB;
}

.quick-action-btn i {
  margin-right: 0.5rem;
  font-size: 1rem;
}

/* Activity Feed */
.activity-feed-sidebar {
  height: calc(100vh - 200px);
  position: sticky;
  top: 120px;
}

.activity-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  flex-shrink: 0;
}

.activity-item {
  transition: background-color 0.2s ease;
}

.activity-item:hover {
  background-color: #F9FAFB;
}

/* Responsive Adjustments */
@media (max-width: 1280px) {
  .quick-action-btn span {
    display: none;
  }
  
  .quick-action-btn i {
    margin-right: 0;
  }
}

@media (max-width: 1024px) {
  .activity-feed-sidebar {
    display: none;
  }
  
  main {
    margin-left: 0 !important;
  }
}

@media (max-width: 768px) {
  .agency-toolbar {
    flex-direction: column;
    height: auto;
    padding: 0.5rem 0;
  }
  
  .agency-toolbar > div {
    width: 100%;
    margin-bottom: 0.5rem;
  }
  
  .main-content {
    padding-top: 140px;
  }
}
</style>


