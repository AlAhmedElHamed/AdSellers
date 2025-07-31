<template>
  <div class="performance-tracking">
    <!-- Header Section -->
    <div class="bg-white dark:bg-gray-800 rounded-lg p-4 mb-4 shadow-sm">
      <div class="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h2 class="text-xl font-bold text-gray-800 dark:text-white">Performance Tracking</h2>
          <p class="text-sm text-gray-600 dark:text-gray-300">Monitor team and individual performance metrics</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <div class="relative">
            <select v-model="selectedTimeframe" class="form-select py-2 pl-10 pr-4 rounded-md">
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
              <option value="90">Last Quarter</option>
              <option value="365">Last Year</option>
              <option value="custom">Custom Range</option>
            </select>
            <i class="ti ti-calendar absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
          </div>
          <button class="btn btn-outline-secondary" @click="refreshData">
            <i class="ti ti-refresh mr-1"></i> Refresh
          </button>
          <button class="btn btn-primary" @click="exportData">
            <i class="ti ti-download mr-1"></i> Export
          </button>
        </div>
      </div>

      <!-- Date Range Picker (shown when custom is selected) -->
      <div v-if="selectedTimeframe === 'custom'" class="mt-4 flex flex-wrap gap-2 items-center">
        <div class="flex items-center gap-2">
          <label class="text-sm text-gray-600 dark:text-gray-300">From:</label>
          <input type="date" v-model="dateRange.start" class="form-input py-1 px-2 rounded-md" />
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm text-gray-600 dark:text-gray-300">To:</label>
          <input type="date" v-model="dateRange.end" class="form-input py-1 px-2 rounded-md" />
        </div>
        <button class="btn btn-sm btn-secondary" @click="applyCustomDateRange">
          Apply
        </button>
      </div>
    </div>

    <!-- Performance Overview Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div v-for="(metric, index) in performanceMetrics" :key="index" class="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
        <div class="flex items-start justify-between">
          <div>
            <p class="text-sm text-gray-500 dark:text-gray-400">{{ metric.label }}</p>
            <div class="flex items-end gap-2 mt-1">
              <h3 class="text-2xl font-bold" :class="getMetricValueClass(metric)">{{ formatMetricValue(metric.value, metric.format) }}</h3>
              <div class="flex items-center" :class="getMetricTrendClass(metric.trend)">
                <i :class="`ti ${metric.trend > 0 ? 'ti-trending-up' : metric.trend < 0 ? 'ti-trending-down' : 'ti-minus'} mr-1`"></i>
                <span class="text-sm">{{ Math.abs(metric.trend) }}%</span>
              </div>
            </div>
          </div>
          <div class="rounded-full p-2" :class="metric.iconBg">
            <i :class="`ti ${metric.icon} text-white`"></i>
          </div>
        </div>
        <p class="text-xs text-gray-500 dark:text-gray-400 mt-2">vs. previous period</p>
      </div>
    </div>

    <!-- Main Content -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Team Performance Chart -->
      <div class="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
        <div class="flex justify-between items-center mb-4">
          <h3 class="font-bold text-gray-800 dark:text-white">Team Performance</h3>
          <div class="flex items-center gap-2">
            <select v-model="selectedMetric" class="form-select text-sm py-1 px-2 rounded-md">
              <option value="campaigns">Campaigns</option>
              <option value="clients">Clients</option>
              <option value="revenue">Revenue</option>
              <option value="tasks">Tasks</option>
            </select>
            <button class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
              <i class="ti ti-dots-vertical"></i>
            </button>
          </div>
        </div>
        <div class="h-80">
          <canvas ref="teamPerformanceChart"></canvas>
        </div>
      </div>

      <!-- Top Performers -->
      <div class="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
        <div class="flex justify-between items-center mb-4">
          <h3 class="font-bold text-gray-800 dark:text-white">Top Performers</h3>
          <select v-model="topPerformerMetric" class="form-select text-sm py-1 px-2 rounded-md">
            <option value="campaigns">By Campaigns</option>
            <option value="clients">By Clients</option>
            <option value="revenue">By Revenue</option>
            <option value="tasks">By Tasks</option>
          </select>
        </div>
        <div class="space-y-4">
          <div 
            v-for="(performer, index) in topPerformers" 
            :key="index"
            class="flex items-center p-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <div class="relative mr-3">
              <img 
                :src="performer.avatar" 
                :alt="performer.name" 
                class="h-10 w-10 rounded-full object-cover border-2 border-white dark:border-gray-800"
              />
              <div 
                class="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center"
                :class="{'text-yellow-500': index === 0, 'text-gray-500': index === 1, 'text-orange-500': index === 2}"
              >
                <i :class="`ti ${index === 0 ? 'ti-trophy' : index === 1 ? 'ti-medal' : index === 2 ? 'ti-award' : 'ti-star'} text-xs`"></i>
              </div>
            </div>
            <div class="flex-1">
              <div class="flex justify-between items-center">
                <h4 class="font-medium text-gray-800 dark:text-white">{{ performer.name }}</h4>
                <span class="font-bold text-gray-800 dark:text-white">{{ formatMetricValue(performer.value, performer.format) }}</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-xs text-gray-500 dark:text-gray-400">{{ performer.role }}</span>
                <div class="flex items-center" :class="getMetricTrendClass(performer.trend)">
                  <i :class="`ti ${performer.trend > 0 ? 'ti-trending-up' : performer.trend < 0 ? 'ti-trending-down' : 'ti-minus'} mr-1 text-xs`"></i>
                  <span class="text-xs">{{ Math.abs(performer.trend) }}%</span>
                </div>
              </div>
              <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mt-1">
                <div 
                  class="h-1.5 rounded-full" 
                  :class="getProgressBarColor(index)"
                  :style="{ width: `${(performer.value / topPerformers[0].value) * 100}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Team Members Performance Table -->
    <div class="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm mt-6">
      <div class="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4">
        <h3 class="font-bold text-gray-800 dark:text-white">Team Members Performance</h3>
        <div class="flex items-center gap-2">
          <div class="relative">
            <input 
              type="text" 
              v-model="searchQuery" 
              placeholder="Search members..." 
              class="form-input text-sm py-1 pl-8 pr-2 rounded-md"
            />
            <i class="ti ti-search absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
          </div>
          <select v-model="departmentFilter" class="form-select text-sm py-1 px-2 rounded-md">
            <option value="all">All Departments</option>
            <option value="marketing">Marketing</option>
            <option value="creative">Creative</option>
            <option value="account">Account Management</option>
            <option value="sales">Sales</option>
          </select>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead>
            <tr>
              <th 
                v-for="column in tableColumns" 
                :key="column.key"
                class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer"
                @click="sortTable(column.key)"
              >
                <div class="flex items-center">
                  {{ column.label }}
                  <i 
                    v-if="sortBy === column.key" 
                    :class="`ti ${sortDirection === 'asc' ? 'ti-chevron-up' : 'ti-chevron-down'} ml-1`"
                  ></i>
                </div>
              </th>
              <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
            <tr 
              v-for="member in filteredAndSortedMembers" 
              :key="member.id"
              class="hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="flex items-center">
                  <img 
                    :src="member.avatar" 
                    :alt="member.name" 
                    class="h-8 w-8 rounded-full mr-3"
                  />
                  <div>
                    <div class="font-medium text-gray-800 dark:text-white">{{ member.name }}</div>
                    <div class="text-xs text-gray-500 dark:text-gray-400">{{ member.role }}</div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <span 
                  class="px-2 py-1 text-xs rounded-full" 
                  :class="getDepartmentClass(member.department)"
                >
                  {{ member.department }}
                </span>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="flex items-center">
                  <span class="font-medium text-gray-800 dark:text-white">{{ member.campaigns }}</span>
                  <div class="ml-2" :class="getMetricTrendClass(member.campaignsTrend)">
                    <i :class="`ti ${member.campaignsTrend > 0 ? 'ti-trending-up' : member.campaignsTrend < 0 ? 'ti-trending-down' : 'ti-minus'} text-xs`"></i>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="flex items-center">
                  <span class="font-medium text-gray-800 dark:text-white">{{ member.clients }}</span>
                  <div class="ml-2" :class="getMetricTrendClass(member.clientsTrend)">
                    <i :class="`ti ${member.clientsTrend > 0 ? 'ti-trending-up' : member.clientsTrend < 0 ? 'ti-trending-down' : 'ti-minus'} text-xs`"></i>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="flex items-center">
                  <span class="font-medium text-gray-800 dark:text-white">${{ member.revenue.toLocaleString() }}</span>
                  <div class="ml-2" :class="getMetricTrendClass(member.revenueTrend)">
                    <i :class="`ti ${member.revenueTrend > 0 ? 'ti-trending-up' : member.revenueTrend < 0 ? 'ti-trending-down' : 'ti-minus'} text-xs`"></i>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="flex items-center">
                  <span class="font-medium text-gray-800 dark:text-white">{{ member.tasks }}</span>
                  <div class="ml-2" :class="getMetricTrendClass(member.tasksTrend)">
                    <i :class="`ti ${member.tasksTrend > 0 ? 'ti-trending-up' : member.tasksTrend < 0 ? 'ti-trending-down' : 'ti-minus'} text-xs`"></i>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-right">
                <button 
                  class="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 mr-2"
                  @click="viewMemberDetails(member)"
                >
                  <i class="ti ti-eye"></i>
                </button>
                <button 
                  class="text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300"
                  @click="exportMemberData(member)"
                >
                  <i class="ti ti-download"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="flex justify-between items-center mt-4">
        <div class="text-sm text-gray-600 dark:text-gray-400">
          Showing {{ paginationStart }} to {{ paginationEnd }} of {{ teamMembers.length }} members
        </div>
        <div class="flex items-center space-x-1">
          <button 
            class="px-3 py-1 rounded-md text-sm" 
            :class="currentPage === 1 ? 'text-gray-400 cursor-not-allowed' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'"
            :disabled="currentPage === 1"
            @click="currentPage--"
          >
            <i class="ti ti-chevron-left"></i>
          </button>
          <button 
            v-for="page in totalPages" 
            :key="page"
            class="px-3 py-1 rounded-md text-sm" 
            :class="currentPage === page ? 'bg-blue-600 text-white' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'"
            @click="currentPage = page"
          >
            {{ page }}
          </button>
          <button 
            class="px-3 py-1 rounded-md text-sm" 
            :class="currentPage === totalPages ? 'text-gray-400 cursor-not-allowed' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'"
            :disabled="currentPage === totalPages"
            @click="currentPage++"
          >
            <i class="ti ti-chevron-right"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Member Details Modal -->
    <div v-if="showMemberDetailsModal" class="modal-backdrop">
      <div class="modal-content max-w-4xl">
        <div class="modal-header">
          <h3 class="text-lg font-bold">Performance Details</h3>
          <button @click="showMemberDetailsModal = false" class="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
            <i class="ti ti-x"></i>
          </button>
        </div>
        <div class="modal-body">
          <div v-if="selectedMember" class="space-y-6">
            <!-- Member Header -->
            <div class="flex items-center">
              <img 
                :src="selectedMember.avatar" 
                :alt="selectedMember.name" 
                class="h-16 w-16 rounded-full mr-4"
              />
              <div>
                <h4 class="text-xl font-bold text-gray-800 dark:text-white">{{ selectedMember.name }}</h4>
                <p class="text-gray-600 dark:text-gray-300">{{ selectedMember.role }} • {{ selectedMember.department }}</p>
                <div class="flex items-center mt-1">
                  <span class="text-sm text-gray-500 dark:text-gray-400 mr-4">Member since: {{ formatDate(selectedMember.joinDate) }}</span>
                  <span 
                    class="px-2 py-1 text-xs rounded-full" 
                    :class="getStatusClass(selectedMember.status)"
                  >
                    {{ selectedMember.status }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Performance Metrics -->
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div 
                v-for="(metric, key) in selectedMember.metrics" 
                :key="key"
                class="bg-gray-50 dark:bg-gray-700 rounded-lg p-3"
              >
                <p class="text-sm text-gray-500 dark:text-gray-400">{{ metric.label }}</p>
                <div class="flex items-end gap-2 mt-1">
                  <h3 class="text-xl font-bold text-gray-800 dark:text-white">{{ formatMetricValue(metric.value, metric.format) }}</h3>
                  <div class="flex items-center" :class="getMetricTrendClass(metric.trend)">
                    <i :class="`ti ${metric.trend > 0 ? 'ti-trending-up' : metric.trend < 0 ? 'ti-trending-down' : 'ti-minus'} mr-1 text-xs`"></i>
                    <span class="text-xs">{{ Math.abs(metric.trend) }}%</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Performance Chart -->
            <div>
              <h4 class="font-bold text-gray-800 dark:text-white mb-3">Performance Trend</h4>
              <div class="h-64">
                <canvas ref="memberPerformanceChart"></canvas>
              </div>
            </div>

            <!-- Recent Activity -->
            <div>
              <h4 class="font-bold text-gray-800 dark:text-white mb-3">Recent Activity</h4>
              <div class="space-y-3">
                <div 
                  v-for="(activity, index) in selectedMember.recentActivity" 
                  :key="index"
                  class="flex items-start p-3 rounded-md bg-gray-50 dark:bg-gray-700"
                >
                  <div class="rounded-full p-2 mr-3" :class="getActivityIconClass(activity.type)">
                    <i :class="`ti ${getActivityIcon(activity.type)} text-white text-sm`"></i>
                  </div>
                  <div class="flex-1">
                    <div class="flex justify-between">
                      <span class="font-medium text-gray-800 dark:text-white">{{ activity.title }}</span>
                      <span class="text-xs text-gray-500 dark:text-gray-400">{{ formatDate(activity.date) }}</span>
                    </div>
                    <p class="text-sm text-gray-600 dark:text-gray-300 mt-1">{{ activity.description }}</p>
                    <div v-if="activity.metrics" class="flex flex-wrap gap-3 mt-2">
                      <span 
                        v-for="(value, key) in activity.metrics" 
                        :key="key"
                        class="text-xs px-2 py-1 rounded-full bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300"
                      >
                        {{ key }}: {{ formatMetricValue(value, key === 'revenue' ? 'currency' : 'number') }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="showMemberDetailsModal = false" class="btn btn-outline-secondary">Close</button>
          <button @click="exportMemberData(selectedMember)" class="btn btn-primary">
            <i class="ti ti-download mr-1"></i> Export Data
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import Chart from 'chart.js/auto'

// Props & Emits
const props = defineProps<{
  agencyId?: number
}>()

// State
const selectedTimeframe = ref('30')
const dateRange = ref({
  start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  end: new Date().toISOString().split('T')[0]
})
const selectedMetric = ref('campaigns')
const topPerformerMetric = ref('revenue')
const searchQuery = ref('')
const departmentFilter = ref('all')
const sortBy = ref('revenue')
const sortDirection = ref('desc')
const currentPage = ref(1)
const itemsPerPage = ref(10)
const showMemberDetailsModal = ref(false)
const selectedMember = ref<any>(null)

// Chart refs
const teamPerformanceChart = ref<HTMLCanvasElement | null>(null)
const memberPerformanceChart = ref<HTMLCanvasElement | null>(null)
let teamChart: Chart | null = null
let memberChart: Chart | null = null

// Mock Data
const performanceMetrics = ref([
  {
    label: 'Total Campaigns',
    value: 127,
    trend: 12.5,
    format: 'number',
    icon: 'chart-bar',
    iconBg: 'bg-blue-500'
  },
  {
    label: 'Active Clients',
    value: 48,
    trend: 8.3,
    format: 'number',
    icon: 'users',
    iconBg: 'bg-green-500'
  },
  {
    label: 'Total Revenue',
    value: 842500,
    trend: 15.2,
    format: 'currency',
    icon: 'cash',
    iconBg: 'bg-purple-500'
  },
  {
    label: 'Tasks Completed',
    value: 1254,
    trend: -3.8,
    format: 'number',
    icon: 'checklist',
    iconBg: 'bg-orange-500'
  }
])

const teamMembers = ref([
  {
    id: 1,
    name: 'Alex Johnson',
    avatar: '/images/avatars/avatar-1.jpg',
    role: 'Senior Account Manager',
    department: 'Account Management',
    status: 'Active',
    joinDate: '2021-03-15',
    campaigns: 24,
    campaignsTrend: 15,
    clients: 12,
    clientsTrend: 8.3,
    revenue: 215000,
    revenueTrend: 22.5,
    tasks: 187,
    tasksTrend: 5.2,
    metrics: {
      campaigns: { label: 'Campaigns', value: 24, trend: 15, format: 'number' },
      clients: { label: 'Clients', value: 12, trend: 8.3, format: 'number' },
      revenue: { label: 'Revenue', value: 215000, trend: 22.5, format: 'currency' },
      tasks: { label: 'Tasks', value: 187, trend: 5.2, format: 'number' }
    },
    recentActivity: [
      {
        type: 'campaign',
        title: 'Launched new campaign',
        description: 'Successfully launched the Q4 Marketing Campaign for Acme Corp',
        date: '2023-09-25T10:30:00Z',
        metrics: { revenue: 45000, clients: 1, tasks: 12 }
      },
      {
        type: 'client',
        title: 'New client onboarded',
        description: 'Completed onboarding process for TechStart Inc.',
        date: '2023-09-20T14:15:00Z',
        metrics: { revenue: 28000, campaigns: 2 }
      },
      {
        type: 'task',
        title: 'Completed quarterly review',
        description: 'Finished Q3 performance reviews for all managed accounts',
        date: '2023-09-15T09:45:00Z',
        metrics: { clients: 10, tasks: 15 }
      }
    ]
  },
  {
    id: 2,
    name: 'Sarah Williams',
    avatar: '/images/avatars/avatar-2.jpg',
    role: 'Creative Director',
    department: 'Creative',
    status: 'Active',
    joinDate: '2020-11-08',
    campaigns: 31,
    campaignsTrend: 18.7,
    clients: 15,
    clientsTrend: 12.5,
    revenue: 278000,
    revenueTrend: 24.8,
    tasks: 215,
    tasksTrend: 7.6,
    metrics: {
      campaigns: { label: 'Campaigns', value: 31, trend: 18.7, format: 'number' },
      clients: { label: 'Clients', value: 15, trend: 12.5, format: 'number' },
      revenue: { label: 'Revenue', value: 278000, trend: 24.8, format: 'currency' },
      tasks: { label: 'Tasks', value: 215, trend: 7.6, format: 'number' }
    },
    recentActivity: [
      {
        type: 'campaign',
        title: 'Creative assets delivered',
        description: 'Completed all creative assets for GlobalTech campaign',
        date: '2023-09-27T11:20:00Z',
        metrics: { campaigns: 1, tasks: 8 }
      }
    ]
  },
  {
    id: 3,
    name: 'Michael Chen',
    avatar: '/images/avatars/avatar-3.jpg',
    role: 'Marketing Strategist',
    department: 'Marketing',
    status: 'Active',
    joinDate: '2022-01-20',
    campaigns: 18,
    campaignsTrend: 9.5,
    clients: 8,
    clientsTrend: -2.1,
    revenue: 142000,
    revenueTrend: 11.3,
    tasks: 156,
    tasksTrend: -1.8,
    metrics: {
      campaigns: { label: 'Campaigns', value: 18, trend: 9.5, format: 'number' },
      clients: { label: 'Clients', value: 8, trend: -2.1, format: 'number' },
      revenue: { label: 'Revenue', value: 142000, trend: 11.3, format: 'currency' },
      tasks: { label: 'Tasks', value: 156, trend: -1.8, format: 'number' }
    },
    recentActivity: []
  },
  {
    id: 4,
    name: 'Emily Davis',
    avatar: '/images/avatars/avatar-4.jpg',
    role: 'Account Executive',
    department: 'Sales',
    status: 'Active',
    joinDate: '2022-03-15',
    campaigns: 12,
    campaignsTrend: 25.0,
    clients: 7,
    clientsTrend: 40.0,
    revenue: 98000,
    revenueTrend: 35.2,
    tasks: 89,
    tasksTrend: 12.7,
    metrics: {
      campaigns: { label: 'Campaigns', value: 12, trend: 25.0, format: 'number' },
      clients: { label: 'Clients', value: 7, trend: 40.0, format: 'number' },
      revenue: { label: 'Revenue', value: 98000, trend: 35.2, format: 'currency' },
      tasks: { label: 'Tasks', value: 89, trend: 12.7, format: 'number' }
    },
    recentActivity: []
  },
  {
    id: 5,
    name: 'David Wilson',
    avatar: '/images/avatars/avatar-5.jpg',
    role: 'Senior Strategist',
    department: 'Marketing',
    status: 'Active',
    joinDate: '2021-05-10',
    campaigns: 22,
    campaignsTrend: 5.2,
    clients: 11,
    clientsTrend: 0,
    revenue: 187000,
    revenueTrend: 8.7,
    tasks: 178,
    tasksTrend: 3.5,
    metrics: {
      campaigns: { label: 'Campaigns', value: 22, trend: 5.2, format: 'number' },
      clients: { label: 'Clients', value: 11, trend: 0, format: 'number' },
      revenue: { label: 'Revenue', value: 187000, trend: 8.7, format: 'currency' },
      tasks: { label: 'Tasks', value: 178, trend: 3.5, format: 'number' }
    },
    recentActivity: []
  },
  {
    id: 6,
    name: 'Jessica Brown',
    avatar: '/images/avatars/avatar-6.jpg',
    role: 'Creative Lead',
    department: 'Creative',
    status: 'Active',
    joinDate: '2021-08-22',
    campaigns: 19,
    campaignsTrend: 12.8,
    clients: 9,
    clientsTrend: 5.5,
    revenue: 124000,
    revenueTrend: 15.3,
    tasks: 145,
    tasksTrend: 8.9,
    metrics: {
      campaigns: { label: 'Campaigns', value: 19, trend: 12.8, format: 'number' },
      clients: { label: 'Clients', value: 9, trend: 5.5, format: 'number' },
      revenue: { label: 'Revenue', value: 124000, trend: 15.3, format: 'currency' },
      tasks: { label: 'Tasks', value: 145, trend: 8.9, format: 'number' }
    },
    recentActivity: []
  },
  {
    id: 7,
    name: 'Robert Taylor',
    avatar: '/images/avatars/avatar-7.jpg',
    role: 'Account Manager',
    department: 'Account Management',
    status: 'On Leave',
    joinDate: '2022-02-15',
    campaigns: 14,
    campaignsTrend: -5.3,
    clients: 6,
    clientsTrend: 0,
    revenue: 87000,
    revenueTrend: -2.1,
    tasks: 112,
    tasksTrend: -8.5,
    metrics: {
      campaigns: { label: 'Campaigns', value: 14, trend: -5.3, format: 'number' },
      clients: { label: 'Clients', value: 6, trend: 0, format: 'number' },
      revenue: { label: 'Revenue', value: 87000, trend: -2.1, format: 'currency' },
      tasks: { label: 'Tasks', value: 112, trend: -8.5, format: 'number' }
    },
    recentActivity: []
  },
  {
    id: 8,
    name: 'Amanda Lee',
    avatar: '/images/avatars/avatar-8.jpg',
    role: 'Digital Specialist',
    department: 'Marketing',
    status: 'Active',
    joinDate: '2022-04-05',
    campaigns: 16,
    campaignsTrend: 18.2,
    clients: 5,
    clientsTrend: 25.0,
    revenue: 76000,
    revenueTrend: 28.7,
    tasks: 98,
    tasksTrend: 15.3,
    metrics: {
      campaigns: { label: 'Campaigns', value: 16, trend: 18.2, format: 'number' },
      clients: { label: 'Clients', value: 5, trend: 25.0, format: 'number' },
      revenue: { label: 'Revenue', value: 76000, trend: 28.7, format: 'currency' },
      tasks: { label: 'Tasks', value: 98, trend: 15.3, format: 'number' }
    },
    recentActivity: []
  }
])

const tableColumns = ref([
  { key: 'name', label: 'Team Member' },
  { key: 'department', label: 'Department' },
  { key: 'campaigns', label: 'Campaigns' },
  { key: 'clients', label: 'Clients' },
  { key: 'revenue', label: 'Revenue' },
  { key: 'tasks', label: 'Tasks' }
])

// Computed
const topPerformers = computed(() => {
  const metric = topPerformerMetric.value
  const format = metric === 'revenue' ? 'currency' : 'number'
  
  return [...teamMembers.value]
    .sort((a, b) => b[metric] - a[metric])
    .slice(0, 5)
    .map(member => ({
      id: member.id,
      name: member.name,
      avatar: member.avatar,
      role: member.role,
      value: member[metric],
      trend: member[`${metric}Trend`],
      format
    }))
})

const filteredMembers = computed(() => {
  let filtered = teamMembers.value
  
  // Apply search filter
  if (searchQuery.value) {
    const search = searchQuery.value.toLowerCase()
    filtered = filtered.filter(member => 
      member.name.toLowerCase().includes(search) || 
      member.role.toLowerCase().includes(search) ||
      member.department.toLowerCase().includes(search)
    )
  }
  
  // Apply department filter
  if (departmentFilter.value !== 'all') {
    filtered = filtered.filter(member => 
      member.department.toLowerCase() === departmentFilter.value.toLowerCase()
    )
  }
  
  return filtered
})

const sortedMembers = computed(() => {
  return [...filteredMembers.value].sort((a, b) => {
    let aValue = a[sortBy.value]
    let bValue = b[sortBy.value]
    
    // Handle nested properties like name
    if (sortBy.value === 'name') {
      aValue = a.name.toLowerCase()
      bValue = b.name.toLowerCase()
    }
    
    if (aValue < bValue) return sortDirection.value === 'asc' ? -1 : 1
    if (aValue > bValue) return sortDirection.value === 'asc' ? 1 : -1
    return 0
  })
})

const paginatedMembers = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return sortedMembers.value.slice(start, end)
})

const filteredAndSortedMembers = computed(() => {
  return paginatedMembers.value
})

const totalPages = computed(() => {
  return Math.ceil(filteredMembers.value.length / itemsPerPage.value)
})

const paginationStart = computed(() => {
  return (currentPage.value - 1) * itemsPerPage.value + 1
})

const paginationEnd = computed(() => {
  const end = currentPage.value * itemsPerPage.value
  return end > filteredMembers.value.length ? filteredMembers.value.length : end
})

// Methods
const refreshData = () => {
  // In a real app, this would fetch fresh data from the API
  console.log('Refreshing data...')
}

const exportData = () => {
  // In a real app, this would generate and download a report
  alert('Exporting performance data...')
}

const applyCustomDateRange = () => {
  // In a real app, this would fetch data for the custom date range
  console.log('Applying custom date range:', dateRange.value)
}

const sortTable = (column: string) => {
  if (sortBy.value === column) {
    // Toggle direction if clicking the same column
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    // Set new sort column and default to descending for most columns
    sortBy.value = column
    sortDirection.value = column === 'name' ? 'asc' : 'desc'
  }
}

const viewMemberDetails = (member: any) => {
  selectedMember.value = member
  showMemberDetailsModal.value = true
  
  // Initialize member performance chart after modal is shown
  setTimeout(() => {
    initMemberPerformanceChart()
  }, 100)
}

const exportMemberData = (member: any) => {
  // In a real app, this would generate and download a member-specific report
  alert(`Exporting performance data for ${member.name}...`)
}

const initTeamPerformanceChart = () => {
  if (!teamPerformanceChart.value) return
  
  // Destroy existing chart if it exists
  if (teamChart) {
    teamChart.destroy()
  }
  
  const ctx = teamPerformanceChart.value.getContext('2d')
  if (!ctx) return
  
  const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep']
  
  // Generate different datasets based on selected metric
  let datasets = []
  
  if (selectedMetric.value === 'campaigns') {
    datasets = [
      {
        label: 'New Campaigns',
        data: [12, 15, 18, 14, 22, 19, 25, 28, 32],
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true
      },
      {
        label: 'Completed Campaigns',
        data: [8, 10, 12, 9, 15, 14, 18, 20, 24],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  } else if (selectedMetric.value === 'clients') {
    datasets = [
      {
        label: 'New Clients',
        data: [5, 7, 4, 8, 6, 9, 7, 10, 12],
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true
      },
      {
        label: 'Active Clients',
        data: [28, 30, 32, 35, 38, 42, 45, 48, 52],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  } else if (selectedMetric.value === 'revenue') {
    datasets = [
      {
        label: 'Revenue',
        data: [65000, 78000, 85000, 92000, 88000, 105000, 118000, 125000, 142000],
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  } else if (selectedMetric.value === 'tasks') {
    datasets = [
      {
        label: 'Tasks Created',
        data: [120, 145, 132, 158, 175, 162, 188, 195, 210],
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true
      },
      {
        label: 'Tasks Completed',
        data: [95, 115, 105, 130, 145, 135, 160, 170, 185],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  }
  
  teamChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
        },
        tooltip: {
          mode: 'index',
          intersect: false,
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            drawBorder: false,
          }
        },
        x: {
          grid: {
            display: false,
          }
        }
      }
    }
  })
}

const initMemberPerformanceChart = () => {
  if (!memberPerformanceChart.value || !selectedMember.value) return
  
  // Destroy existing chart if it exists
  if (memberChart) {
    memberChart.destroy()
  }
  
  const ctx = memberPerformanceChart.value.getContext('2d')
  if (!ctx) return
  
  const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep']
  
  // Generate random data for the selected member
  // In a real app, this would be actual historical data
  const campaignData = [5, 7, 8, 6, 9, 10, 12, 14, 15].map(val => val * (selectedMember.value.id % 3 + 1))
  const revenueData = [12000, 15000, 18000, 14000, 22000, 19000, 25000, 28000, 32000].map(val => val * (selectedMember.value.id % 3 + 1))
  
  memberChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Campaigns',
          data: campaignData,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
          fill: true,
          yAxisID: 'y'
        },
        {
          label: 'Revenue',
          data: revenueData,
          borderColor: '#8b5cf6',
          backgroundColor: 'rgba(139, 92, 246, 0.1)',
          tension: 0.4,
          fill: true,
          yAxisID: 'y1'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
        },
        tooltip: {
          mode: 'index',
          intersect: false,
        }
      },
      scales: {
        y: {
          type: 'linear',
          display: true,
          position: 'left',
          title: {
            display: true,
            text: 'Campaigns'
          },
          grid: {
            drawBorder: false,
          }
        },
        y1: {
          type: 'linear',
          display: true,
          position: 'right',
          title: {
            display: true,
            text: 'Revenue'
          },
          grid: {
            drawOnChartArea: false,
          }
        },
        x: {
          grid: {
            display: false,
          }
        }
      }
    }
  })
}

// Utility functions
const formatMetricValue = (value: number, format: string) => {
  if (format === 'currency') {
    return `$${value.toLocaleString()}`
  } else if (format === 'percentage') {
    return `${value}%`
  } else {
    return value.toLocaleString()
  }
}

const getMetricValueClass = (metric: any) => {
  return 'text-gray-800 dark:text-white'
}

const getMetricTrendClass = (trend: number) => {
  if (trend > 0) {
    return 'text-green-500'
  } else if (trend < 0) {
    return 'text-red-500'
  } else {
    return 'text-gray-500 dark:text-gray-400'
  }
}

const getDepartmentClass = (department: string) => {
  const deptMap: Record<string, string> = {
    'Marketing': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    'Creative': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    'Account Management': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    'Sales': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300'
  }
  
  return deptMap[department] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300'
}

const getStatusClass = (status: string) => {
  const statusMap: Record<string, string> = {
    'Active': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    'On Leave': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
    'Inactive': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
  }
  
  return statusMap[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300'
}

const getProgressBarColor = (index: number) => {
  const colorMap = [
    'bg-yellow-500',
    'bg-gray-500',
    'bg-orange-500',
    'bg-blue-500',
    'bg-green-500'
  ]
  
  return colorMap[index] || 'bg-blue-500'
}

const getActivityIconClass = (type: string) => {
  const typeMap: Record<string, string> = {
    'campaign': 'bg-blue-500',
    'client': 'bg-green-500',
    'task': 'bg-purple-500',
    'revenue': 'bg-yellow-500'
  }
  
  return typeMap[type] || 'bg-gray-500'
}

const getActivityIcon = (type: string) => {
  const iconMap: Record<string, string> = {
    'campaign': 'chart-bar',
    'client': 'users',
    'task': 'checklist',
    'revenue': 'cash'
  }
  
  return iconMap[type] || 'activity'
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// Watchers
watch(selectedMetric, () => {
  initTeamPerformanceChart()
})

watch(selectedTimeframe, (newValue) => {
  if (newValue !== 'custom') {
    const days = parseInt(newValue)
    dateRange.value = {
      start: new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      end: new Date().toISOString().split('T')[0]
    }
    
    // In a real app, this would fetch data for the selected timeframe
    console.log(`Fetching data for last ${days} days`)
  }
})

// Reset to page 1 when filters change
watch([searchQuery, departmentFilter], () => {
  currentPage.value = 1
})

// Lifecycle hooks
onMounted(() => {
  // Initialize charts
  initTeamPerformanceChart()
  
  // In a real app, this would fetch initial data from an API
  // fetchPerformanceData(props.agencyId)
})
</script>

<style scoped>
.performance-tracking {
  transition: all 0.3s ease;
}

.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 50;
}

.modal-content {
  background-color: white;
  border-radius: 0.5rem;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #e5e7eb;
}

.modal-body {
  padding: 1rem;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  padding: 1rem;
  border-top: 1px solid #e5e7eb;
}

@media (prefers-color-scheme: dark) {
  .modal-content {
    background-color: #1f2937;
  }
  
  .modal-header,
  .modal-footer {
    border-color: #374151;
  }
}
</style>


