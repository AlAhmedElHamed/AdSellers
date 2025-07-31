<template>
  <div class="user-management-card bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="p-2 bg-blue-500 rounded-lg">
          <Icon name="users" class="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">User Management</h3>
          <p class="text-sm text-gray-500">Manage users, roles, and permissions</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <button 
          @click="refreshUsers" 
          :disabled="isRefreshing"
          class="p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Icon 
            name="refresh" 
            class="w-4 h-4" 
            :class="{ 'animate-spin': isRefreshing }"
          />
        </button>
        <button 
          @click="showCreateUserModal = true"
          class="px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          Add User
        </button>
      </div>
    </div>

    <!-- User Statistics -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <div class="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white">
        <div class="flex items-center justify-between mb-2">
          <Icon name="users" class="w-5 h-5" />
          <span class="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">
            +{{ userStats.totalGrowth }}%
          </span>
        </div>
        <div class="text-2xl font-bold mb-1">{{ formatNumber(userStats.total) }}</div>
        <div class="text-sm opacity-90">Total Users</div>
      </div>
      
      <div class="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
        <div class="flex items-center justify-between mb-2">
          <Icon name="user-check" class="w-5 h-5" />
          <span class="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">
            {{ userStats.activePercentage }}%
          </span>
        </div>
        <div class="text-2xl font-bold mb-1">{{ formatNumber(userStats.active) }}</div>
        <div class="text-sm opacity-90">Active Users</div>
      </div>
      
      <div class="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-lg p-4 text-white">
        <div class="flex items-center justify-between mb-2">
          <Icon name="user-plus" class="w-5 h-5" />
          <span class="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">
            Today
          </span>
        </div>
        <div class="text-2xl font-bold mb-1">{{ userStats.newToday }}</div>
        <div class="text-sm opacity-90">New Today</div>
      </div>
      
      <div class="bg-gradient-to-r from-red-500 to-red-600 rounded-lg p-4 text-white">
        <div class="flex items-center justify-between mb-2">
          <Icon name="user-x" class="w-5 h-5" />
          <span class="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">
            {{ userStats.suspendedPercentage }}%
          </span>
        </div>
        <div class="text-2xl font-bold mb-1">{{ userStats.suspended }}</div>
        <div class="text-sm opacity-90">Suspended</div>
      </div>
    </div>

    <!-- User Filters -->
    <div class="flex flex-wrap items-center gap-4 mb-6">
      <div class="flex items-center space-x-2">
        <label class="text-sm font-medium text-gray-700">Role:</label>
        <select 
          v-model="selectedRole" 
          @change="filterUsers"
          class="text-sm border border-gray-300 rounded px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Roles</option>
          <option value="super_admin">Super Admin</option>
          <option value="admin">Admin</option>
          <option value="agency">Agency</option>
          <option value="media_buyer">Media Buyer</option>
          <option value="tech_support">Tech Support</option>
        </select>
      </div>
      
      <div class="flex items-center space-x-2">
        <label class="text-sm font-medium text-gray-700">Status:</label>
        <select 
          v-model="selectedStatus" 
          @change="filterUsers"
          class="text-sm border border-gray-300 rounded px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="suspended">Suspended</option>
          <option value="pending">Pending</option>
        </select>
      </div>
      
      <div class="flex items-center space-x-2">
        <Icon name="search" class="w-4 h-4 text-gray-400" />
        <input 
          v-model="searchQuery" 
          @input="filterUsers"
          type="text" 
          placeholder="Search users..."
          class="text-sm border border-gray-300 rounded px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
    </div>

    <!-- Recent Users Table -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-sm font-medium text-gray-700">Recent Users</h4>
        <button 
          @click="viewAllUsers"
          class="text-sm text-blue-600 hover:text-blue-800 transition-colors"
        >
          View All Users →
        </button>
      </div>
      
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left font-medium text-gray-700">User</th>
              <th class="px-4 py-3 text-left font-medium text-gray-700">Role</th>
              <th class="px-4 py-3 text-left font-medium text-gray-700">Status</th>
              <th class="px-4 py-3 text-left font-medium text-gray-700">Last Active</th>
              <th class="px-4 py-3 text-left font-medium text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr 
              v-for="user in filteredUsers.slice(0, 5)" 
              :key="user.id"
              class="hover:bg-gray-50 transition-colors"
            >
              <td class="px-4 py-3">
                <div class="flex items-center space-x-3">
                  <div class="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
                    {{ user.name.charAt(0) }}
                  </div>
                  <div>
                    <div class="font-medium text-gray-900">{{ user.name }}</div>
                    <div class="text-gray-500">{{ user.email }}</div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3">
                <span 
                  class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                  :class="getRoleColor(user.role)"
                >
                  {{ formatRole(user.role) }}
                </span>
              </td>
              <td class="px-4 py-3">
                <span 
                  class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                  :class="getStatusColor(user.status)"
                >
                  <div 
                    class="w-1.5 h-1.5 rounded-full mr-1"
                    :class="getStatusDotColor(user.status)"
                  ></div>
                  {{ formatStatus(user.status) }}
                </span>
              </td>
              <td class="px-4 py-3 text-gray-600">
                {{ formatLastActive(user.lastActive) }}
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center space-x-2">
                  <button 
                    @click="editUser(user)"
                    class="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                  >
                    <Icon name="edit" class="w-4 h-4" />
                  </button>
                  <button 
                    @click="toggleUserStatus(user)"
                    class="p-1 text-gray-400 hover:text-yellow-600 transition-colors"
                  >
                    <Icon :name="user.status === 'active' ? 'user-x' : 'user-check'" class="w-4 h-4" />
                  </button>
                  <button 
                    @click="deleteUser(user)"
                    class="p-1 text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Icon name="trash" class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Role Distribution -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <!-- Role Breakdown -->
      <div>
        <h4 class="text-sm font-medium text-gray-700 mb-3">Users by Role</h4>
        <div class="space-y-3">
          <div 
            v-for="role in roleDistribution" 
            :key="role.name"
            class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
          >
            <div class="flex items-center space-x-3">
              <div 
                class="w-3 h-3 rounded-full" 
                :style="{ backgroundColor: role.color }"
              ></div>
              <div>
                <div class="text-sm font-medium text-gray-900">{{ role.name }}</div>
                <div class="text-xs text-gray-500">{{ role.percentage }}% of total</div>
              </div>
            </div>
            <div class="text-right">
              <div class="text-sm font-medium text-gray-900">{{ role.count }}</div>
              <div class="text-xs text-gray-500">users</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Activity -->
      <div>
        <h4 class="text-sm font-medium text-gray-700 mb-3">Recent User Activity</h4>
        <div class="space-y-3">
          <div 
            v-for="activity in recentActivity" 
            :key="activity.id"
            class="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"
          >
            <div 
              class="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium"
              :class="getActivityColor(activity.type)"
            >
              <Icon :name="getActivityIcon(activity.type)" class="w-4 h-4" />
            </div>
            <div class="flex-1">
              <div class="text-sm font-medium text-gray-900">{{ activity.user }}</div>
              <div class="text-xs text-gray-500">{{ activity.action }}</div>
            </div>
            <div class="text-xs text-gray-500">
              {{ formatTime(activity.timestamp) }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- User Alerts -->
    <div v-if="userAlerts.length > 0" class="mb-6">
      <h4 class="text-sm font-medium text-gray-700 mb-3">User Management Alerts</h4>
      <div class="space-y-2">
        <div 
          v-for="alert in userAlerts" 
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
            @click="exportUserData"
            class="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Export Users
          </button>
          <button 
            @click="bulkActions"
            class="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
          >
            Bulk Actions
          </button>
        </div>
      </div>
    </div>

    <!-- Create User Modal (placeholder) -->
    <div 
      v-if="showCreateUserModal" 
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="showCreateUserModal = false"
    >
      <div 
        class="bg-white rounded-lg p-6 w-full max-w-md"
        @click.stop
      >
        <h3 class="text-lg font-semibold mb-4">Create New User</h3>
        <p class="text-gray-600 mb-4">User creation form would be implemented here.</p>
        <div class="flex justify-end space-x-2">
          <button 
            @click="showCreateUserModal = false"
            class="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
          >
            Cancel
          </button>
          <button 
            @click="createUser"
            class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Create User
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

interface UserStats {
  total: number
  totalGrowth: number
  active: number
  activePercentage: number
  newToday: number
  suspended: number
  suspendedPercentage: number
}

interface User {
  id: string
  name: string
  email: string
  role: string
  status: 'active' | 'inactive' | 'suspended' | 'pending'
  lastActive: Date
}

interface RoleDistribution {
  name: string
  count: number
  percentage: number
  color: string
}

interface UserActivity {
  id: string
  user: string
  action: string
  type: 'login' | 'create' | 'update' | 'delete'
  timestamp: Date
}

interface UserAlert {
  id: string
  type: 'warning' | 'success' | 'error'
  message: string
}

// Reactive data
const isRefreshing = ref(false)
const lastUpdated = ref(new Date().toLocaleTimeString())
const selectedRole = ref('')
const selectedStatus = ref('')
const searchQuery = ref('')
const showCreateUserModal = ref(false)

const userStats = ref<UserStats>({
  total: 2847,
  totalGrowth: 8.5,
  active: 2654,
  activePercentage: 93,
  newToday: 23,
  suspended: 47,
  suspendedPercentage: 2
})

const users = ref<User[]>([
  {
    id: '1',
    name: 'John Smith',
    email: 'john.smith@example.com',
    role: 'admin',
    status: 'active',
    lastActive: new Date(Date.now() - 1000 * 60 * 30)
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    email: 'sarah.j@agency.com',
    role: 'agency',
    status: 'active',
    lastActive: new Date(Date.now() - 1000 * 60 * 60 * 2)
  },
  {
    id: '3',
    name: 'Mike Chen',
    email: 'mike.chen@mediabuyer.com',
    role: 'media_buyer',
    status: 'inactive',
    lastActive: new Date(Date.now() - 1000 * 60 * 60 * 24)
  },
  {
    id: '4',
    name: 'Lisa Rodriguez',
    email: 'lisa.r@support.com',
    role: 'tech_support',
    status: 'active',
    lastActive: new Date(Date.now() - 1000 * 60 * 15)
  },
  {
    id: '5',
    name: 'David Wilson',
    email: 'david.w@example.com',
    role: 'super_admin',
    status: 'active',
    lastActive: new Date(Date.now() - 1000 * 60 * 5)
  }
])

const roleDistribution = ref<RoleDistribution[]>([
  { name: 'Agency', count: 1247, percentage: 44, color: '#3B82F6' },
  { name: 'Media Buyer', count: 892, percentage: 31, color: '#10B981' },
  { name: 'Admin', count: 456, percentage: 16, color: '#F59E0B' },
  { name: 'Tech Support', count: 189, percentage: 7, color: '#EF4444' },
  { name: 'Super Admin', count: 63, percentage: 2, color: '#8B5CF6' }
])

const recentActivity = ref<UserActivity[]>([
  {
    id: '1',
    user: 'John Smith',
    action: 'Logged in from new device',
    type: 'login',
    timestamp: new Date(Date.now() - 1000 * 60 * 15)
  },
  {
    id: '2',
    user: 'Sarah Johnson',
    action: 'Updated profile information',
    type: 'update',
    timestamp: new Date(Date.now() - 1000 * 60 * 30)
  },
  {
    id: '3',
    user: 'System',
    action: 'Created new user account',
    type: 'create',
    timestamp: new Date(Date.now() - 1000 * 60 * 45)
  },
  {
    id: '4',
    user: 'Mike Chen',
    action: 'Account suspended',
    type: 'update',
    timestamp: new Date(Date.now() - 1000 * 60 * 60)
  }
])

const userAlerts = ref<UserAlert[]>([
  {
    id: '1',
    type: 'warning',
    message: '5 users have not logged in for over 30 days'
  },
  {
    id: '2',
    type: 'success',
    message: '23 new users registered today'
  }
])

const notificationStore = useNotificationStore()

// Computed properties
const filteredUsers = computed(() => {
  let filtered = users.value
  
  if (selectedRole.value) {
    filtered = filtered.filter(user => user.role === selectedRole.value)
  }
  
  if (selectedStatus.value) {
    filtered = filtered.filter(user => user.status === selectedStatus.value)
  }
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(user => 
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query)
    )
  }
  
  return filtered
})

// Methods
const formatNumber = (num: number): string => {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
}

const formatRole = (role: string): string => {
  return role.split('_').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

const formatStatus = (status: string): string => {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const formatLastActive = (date: Date): string => {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  
  if (minutes < 60) {
    return `${minutes}m ago`
  } else if (hours < 24) {
    return `${hours}h ago`
  } else {
    return `${days}d ago`
  }
}

const formatTime = (date: Date): string => {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const getRoleColor = (role: string): string => {
  const colors = {
    super_admin: 'bg-purple-100 text-purple-800',
    admin: 'bg-blue-100 text-blue-800',
    agency: 'bg-green-100 text-green-800',
    media_buyer: 'bg-yellow-100 text-yellow-800',
    tech_support: 'bg-red-100 text-red-800'
  }
  return colors[role as keyof typeof colors] || 'bg-gray-100 text-gray-800'
}

const getStatusColor = (status: string): string => {
  const colors = {
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-gray-100 text-gray-800',
    suspended: 'bg-red-100 text-red-800',
    pending: 'bg-yellow-100 text-yellow-800'
  }
  return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'
}

const getStatusDotColor = (status: string): string => {
  const colors = {
    active: 'bg-green-500',
    inactive: 'bg-gray-500',
    suspended: 'bg-red-500',
    pending: 'bg-yellow-500'
  }
  return colors[status as keyof typeof colors] || 'bg-gray-500'
}

const getActivityColor = (type: string): string => {
  const colors = {
    login: 'bg-blue-500',
    create: 'bg-green-500',
    update: 'bg-yellow-500',
    delete: 'bg-red-500'
  }
  return colors[type as keyof typeof colors] || 'bg-gray-500'
}

const getActivityIcon = (type: string): string => {
  const icons = {
    login: 'log-in',
    create: 'plus',
    update: 'edit',
    delete: 'trash'
  }
  return icons[type as keyof typeof icons] || 'activity'
}

const refreshUsers = async () => {
  isRefreshing.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    lastUpdated.value = new Date().toLocaleTimeString()
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Users Refreshed',
      message: 'User data has been updated'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Refresh Failed',
      message: 'Unable to refresh user data'
    })
  } finally {
    isRefreshing.value = false
  }
}

const filterUsers = () => {
  console.log('Filtering users...', { selectedRole: selectedRole.value, selectedStatus: selectedStatus.value, searchQuery: searchQuery.value })
}

const editUser = (user: User) => {
  console.log('Editing user:', user.id)
  notificationStore.addNotification({
    type: 'info',
    title: 'Edit User',
    message: `Opening edit form for ${user.name}`
  })
}

const toggleUserStatus = (user: User) => {
  const newStatus = user.status === 'active' ? 'suspended' : 'active'
  console.log(`Changing user ${user.id} status from ${user.status} to ${newStatus}`)
  
  notificationStore.addNotification({
    type: 'success',
    title: 'User Status Updated',
    message: `${user.name} has been ${newStatus}`
  })
}

const deleteUser = (user: User) => {
  console.log('Deleting user:', user.id)
  notificationStore.addNotification({
    type: 'warning',
    title: 'Delete User',
    message: `Are you sure you want to delete ${user.name}?`
  })
}

const createUser = () => {
  console.log('Creating new user...')
  showCreateUserModal.value = false
  notificationStore.addNotification({
    type: 'success',
    title: 'User Created',
    message: 'New user has been created successfully'
  })
}

const viewAllUsers = () => {
  console.log('Navigating to all users page...')
}

const exportUserData = () => {
  console.log('Exporting user data...')
  notificationStore.addNotification({
    type: 'info',
    title: 'Export Started',
    message: 'User data export is being prepared'
  })
}

const bulkActions = () => {
  console.log('Opening bulk actions...')
}

const dismissAlert = (alertId: string) => {
  const index = userAlerts.value.findIndex(alert => alert.id === alertId)
  if (index > -1) {
    userAlerts.value.splice(index, 1)
  }
}

// Lifecycle
onMounted(() => {
  filterUsers()
})
</script>

<style scoped>
.user-management-card {
  /* Custom styles for user management card */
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


