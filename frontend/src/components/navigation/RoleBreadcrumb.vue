<template>
  <nav class="role-breadcrumb" aria-label="Breadcrumb">
    <div class="breadcrumb-container">
      <!-- Role Context Badge -->
      <div class="role-badge" :class="roleColorClass">
        <i :class="roleIcon" class="role-icon"></i>
        <span class="role-text">{{ roleDisplayName }}</span>
      </div>

      <!-- Breadcrumb Navigation -->
      <ol class="breadcrumb-list">
        <li v-for="(item, index) in breadcrumbItems" :key="index" class="breadcrumb-item">
          <!-- Separator -->
          <i v-if="index > 0" class="fas fa-chevron-right breadcrumb-separator"></i>
          
          <!-- Breadcrumb Link or Text -->
          <router-link 
            v-if="item.href && !item.active" 
            :to="item.href" 
            class="breadcrumb-link"
          >
            <i v-if="item.icon" :class="item.icon" class="breadcrumb-icon"></i>
            {{ item.text }}
          </router-link>
          
          <span v-else class="breadcrumb-current" :class="{ 'active': item.active }">
            <i v-if="item.icon" :class="item.icon" class="breadcrumb-icon"></i>
            {{ item.text }}
          </span>
        </li>
      </ol>

      <!-- Quick Actions -->
      <div v-if="quickActions.length > 0" class="quick-actions">
        <button 
          v-for="action in quickActions" 
          :key="action.id"
          @click="handleQuickAction(action)"
          class="quick-action-btn"
          :class="action.variant || 'primary'"
          :title="action.tooltip"
        >
          <i :class="action.icon" class="action-icon"></i>
          <span v-if="!isCompact" class="action-text">{{ action.label }}</span>
        </button>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getRoleDisplayName, getRoleColor, getRoleIcon } from '@/types/roles'

interface BreadcrumbItem {
  text: string
  href?: string
  icon?: string
  active?: boolean
}

interface QuickAction {
  id: string
  label: string
  icon: string
  action: string | (() => void)
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
  tooltip?: string
  permission?: string
}

interface Props {
  items?: BreadcrumbItem[]
  compact?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  items: () => [],
  compact: false
})

const emit = defineEmits<{
  quickAction: [action: QuickAction]
}>()

const route = useRoute()
const authStore = useAuthStore()

// Role information
const userRole = computed(() => authStore.userRole)
const roleDisplayName = computed(() => 
  userRole.value ? getRoleDisplayName(userRole.value) : 'Unknown'
)
const roleColorClass = computed(() => 
  userRole.value ? `role-${getRoleColor(userRole.value)}` : 'role-gray'
)
const roleIcon = computed(() => 
  userRole.value ? getRoleIcon(userRole.value) : 'fas fa-user'
)

const isCompact = computed(() => props.compact)

// Breadcrumb items - use props or generate from route meta
const breadcrumbItems = computed((): BreadcrumbItem[] => {
  if (props.items.length > 0) {
    return props.items
  }
  
  // Generate from route meta if available
  if (route.meta?.breadcrumbs) {
    return route.meta.breadcrumbs as BreadcrumbItem[]
  }
  
  // Default breadcrumb based on current route
  const segments = route.path.split('/').filter(Boolean)
  const items: BreadcrumbItem[] = []
  
  // Add home/dashboard
  items.push({
    text: 'Dashboard',
    href: '/dashboard',
    icon: 'fas fa-home'
  })
  
  // Add current page
  if (segments.length > 1) {
    const currentPage = segments[segments.length - 1]
    items.push({
      text: currentPage.charAt(0).toUpperCase() + currentPage.slice(1),
      active: true
    })
  }
  
  return items
})

// Quick actions based on role and current page
const quickActions = computed((): QuickAction[] => {
  const actions: QuickAction[] = []
  
  // Common actions for all roles
  if (route.path.includes('/campaigns')) {
    actions.push({
      id: 'new-campaign',
      label: 'New Campaign',
      icon: 'fas fa-plus',
      action: 'create-campaign',
      variant: 'primary',
      tooltip: 'Create a new campaign'
    })
  }
  
  // Role-specific actions
  if (authStore.isAgency) {
    if (route.path.includes('/team')) {
      actions.push({
        id: 'invite-member',
        label: 'Invite Member',
        icon: 'fas fa-user-plus',
        action: 'invite-team-member',
        variant: 'secondary',
        tooltip: 'Invite a new team member'
      })
    }
  }
  
  if (authStore.isAdminUser) {
    if (route.path.includes('/admin')) {
      actions.push({
        id: 'system-settings',
        label: 'Settings',
        icon: 'fas fa-cogs',
        action: 'open-settings',
        variant: 'secondary',
        tooltip: 'Open system settings'
      })
    }
  }
  
  if (authStore.isTechSupport) {
    if (route.path.includes('/support')) {
      actions.push({
        id: 'new-ticket',
        label: 'New Ticket',
        icon: 'fas fa-ticket-alt',
        action: 'create-ticket',
        variant: 'warning',
        tooltip: 'Create a new support ticket'
      })
    }
  }
  
  return actions
})

// Handle quick action clicks
const handleQuickAction = (action: QuickAction) => {
  if (typeof action.action === 'function') {
    action.action()
  } else {
    emit('quickAction', action)
  }
}
</script>

<style scoped>
.role-breadcrumb {
  @apply bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4;
}

.breadcrumb-container {
  @apply flex items-center justify-between max-w-full;
}

/* Role Badge */
.role-badge {
  @apply flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm font-medium;
  @apply bg-opacity-10 border border-current border-opacity-20;
}

.role-blue { @apply text-blue-700 bg-blue-100 dark:text-blue-300 dark:bg-blue-900; }
.role-green { @apply text-green-700 bg-green-100 dark:text-green-300 dark:bg-green-900; }
.role-purple { @apply text-purple-700 bg-purple-100 dark:text-purple-300 dark:bg-purple-900; }
.role-yellow { @apply text-yellow-700 bg-yellow-100 dark:text-yellow-300 dark:bg-yellow-900; }
.role-red { @apply text-red-700 bg-red-100 dark:text-red-300 dark:bg-red-900; }
.role-gray { @apply text-gray-700 bg-gray-100 dark:text-gray-300 dark:bg-gray-900; }

.role-icon {
  @apply w-4 h-4;
}

.role-text {
  @apply hidden sm:inline;
}

/* Breadcrumb List */
.breadcrumb-list {
  @apply flex items-center space-x-2 flex-1 mx-6 min-w-0;
}

.breadcrumb-item {
  @apply flex items-center space-x-2;
}

.breadcrumb-separator {
  @apply w-3 h-3 text-gray-400 dark:text-gray-500;
}

.breadcrumb-link {
  @apply flex items-center space-x-1 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100;
  @apply transition-colors duration-200 text-sm font-medium;
}

.breadcrumb-current {
  @apply flex items-center space-x-1 text-gray-900 dark:text-gray-100 text-sm font-medium;
}

.breadcrumb-current.active {
  @apply text-blue-600 dark:text-blue-400;
}

.breadcrumb-icon {
  @apply w-4 h-4;
}

/* Quick Actions */
.quick-actions {
  @apply flex items-center space-x-2;
}

.quick-action-btn {
  @apply flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm font-medium;
  @apply transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2;
}

.quick-action-btn.primary {
  @apply bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500;
}

.quick-action-btn.secondary {
  @apply bg-gray-100 text-gray-700 hover:bg-gray-200 focus:ring-gray-500;
  @apply dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600;
}

.quick-action-btn.success {
  @apply bg-green-600 text-white hover:bg-green-700 focus:ring-green-500;
}

.quick-action-btn.warning {
  @apply bg-yellow-600 text-white hover:bg-yellow-700 focus:ring-yellow-500;
}

.quick-action-btn.danger {
  @apply bg-red-600 text-white hover:bg-red-700 focus:ring-red-500;
}

.action-icon {
  @apply w-4 h-4;
}

.action-text {
  @apply hidden sm:inline;
}

/* Responsive adjustments */
@media (max-width: 640px) {
  .breadcrumb-container {
    @apply flex-col space-y-3 items-start;
  }
  
  .breadcrumb-list {
    @apply mx-0 order-2;
  }
  
  .quick-actions {
    @apply order-3 self-end;
  }
  
  .role-badge {
    @apply order-1 self-start;
  }
}

@media (max-width: 480px) {
  .breadcrumb-list {
    @apply text-xs;
  }
  
  .quick-action-btn {
    @apply px-2 py-1 text-xs;
  }
  
  .action-text {
    @apply hidden;
  }
}
</style>


