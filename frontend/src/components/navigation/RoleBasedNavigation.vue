<template>
  <nav class="role-based-navigation">
    <!-- Main Navigation Menu -->
    <div class="nav-menu">
      <!-- Dashboard Section -->
      <div class="nav-section">
        <h6 class="nav-section-title">Dashboard</h6>
        <ul class="nav-list">
          <li v-for="dashboard in availableDashboards" :key="dashboard.route" class="nav-item">
            <router-link 
              :to="dashboard.route" 
              class="nav-link"
              :class="{ 'active': isActiveRoute(dashboard.route) }"
            >
              <i :class="dashboard.icon" class="nav-icon"></i>
              <span class="nav-text">{{ dashboard.name }}</span>
              <span v-if="dashboard.badge" class="nav-badge" :class="dashboard.badgeColor">
                {{ dashboard.badge }}
              </span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- Core Features Section -->
      <div v-if="coreFeatures.length > 0" class="nav-section">
        <h6 class="nav-section-title">Features</h6>
        <ul class="nav-list">
          <li v-for="feature in coreFeatures" :key="feature.route" class="nav-item">
            <router-link 
              :to="feature.route" 
              class="nav-link"
              :class="{ 'active': isActiveRoute(feature.route) }"
            >
              <i :class="feature.icon" class="nav-icon"></i>
              <span class="nav-text">{{ feature.name }}</span>
              <span v-if="feature.badge" class="nav-badge" :class="feature.badgeColor">
                {{ feature.badge }}
              </span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- Management Section (for appropriate roles) -->
      <div v-if="managementFeatures.length > 0" class="nav-section">
        <h6 class="nav-section-title">Management</h6>
        <ul class="nav-list">
          <li v-for="feature in managementFeatures" :key="feature.route" class="nav-item">
            <router-link 
              :to="feature.route" 
              class="nav-link"
              :class="{ 'active': isActiveRoute(feature.route) }"
            >
              <i :class="feature.icon" class="nav-icon"></i>
              <span class="nav-text">{{ feature.name }}</span>
              <span v-if="feature.badge" class="nav-badge" :class="feature.badgeColor">
                {{ feature.badge }}
              </span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- Administration Section (for admin roles) -->
      <div v-if="adminFeatures.length > 0" class="nav-section">
        <h6 class="nav-section-title">Administration</h6>
        <ul class="nav-list">
          <li v-for="feature in adminFeatures" :key="feature.route" class="nav-item">
            <router-link 
              :to="feature.route" 
              class="nav-link"
              :class="{ 'active': isActiveRoute(feature.route) }"
            >
              <i :class="feature.icon" class="nav-icon"></i>
              <span class="nav-text">{{ feature.name }}</span>
              <span v-if="feature.badge" class="nav-badge" :class="feature.badgeColor">
                {{ feature.badge }}
              </span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- Support Section (for support roles) -->
      <div v-if="supportFeatures.length > 0" class="nav-section">
        <h6 class="nav-section-title">Support</h6>
        <ul class="nav-list">
          <li v-for="feature in supportFeatures" :key="feature.route" class="nav-item">
            <router-link 
              :to="feature.route" 
              class="nav-link"
              :class="{ 'active': isActiveRoute(feature.route) }"
            >
              <i :class="feature.icon" class="nav-icon"></i>
              <span class="nav-text">{{ feature.name }}</span>
              <span v-if="feature.badge" class="nav-badge" :class="feature.badgeColor">
                {{ feature.badge }}
              </span>
            </router-link>
          </li>
        </ul>
      </div>
    </div>

    <!-- User Profile Section -->
    <div class="nav-footer">
      <div class="user-profile">
        <div class="user-avatar">
          <img v-if="user?.avatar" :src="user.avatar" :alt="user.name" class="avatar-img">
          <div v-else class="avatar-placeholder">
            {{ userInitials }}
          </div>
        </div>
        <div class="user-info">
          <div class="user-name">{{ user?.name || 'User' }}</div>
          <div class="user-role" :class="roleColorClass">{{ roleDisplayName }}</div>
        </div>
        <button class="user-menu-toggle" @click="toggleUserMenu">
          <i class="fas fa-chevron-up" :class="{ 'rotated': userMenuOpen }"></i>
        </button>
      </div>
      
      <!-- User Menu Dropdown -->
      <div v-if="userMenuOpen" class="user-menu">
        <router-link to="/profile" class="user-menu-item">
          <i class="fas fa-user"></i>
          Profile
        </router-link>
        <router-link to="/profile/security" class="user-menu-item">
          <i class="fas fa-shield-alt"></i>
          Security
        </router-link>
        <div class="user-menu-divider"></div>
        <button @click="handleLogout" class="user-menu-item logout">
          <i class="fas fa-sign-out-alt"></i>
          Logout
        </button>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { 
  getAvailableDashboards, 
  getRoleDisplayName, 
  getRoleColor,
  hasPermission,
  USER_ROLES,
  getDefaultRoute
} from '@/types/roles'
import type { UserRole } from '@/types/auth'
import { Permission } from '@/composables/useAccessControl'

interface NavigationItem {
  name: string
  route: string
  icon: string
  badge?: string
  badgeColor?: string
  permission?: string
}

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const userMenuOpen = ref(false)

// Helper function to get role prefix for routing
const getRolePrefix = (role: UserRole): string => {
  switch (role) {
    case USER_ROLES.SUPER_ADMIN:
      return 'superadmin'
    case USER_ROLES.ADMIN:
      return 'admin'
    case USER_ROLES.TECH_SUPPORT:
      return 'support'
    case USER_ROLES.AGENCY:
      return 'agency'
    case USER_ROLES.MEDIA_BUYER:
      return 'mediabuyer'
    default:
      return 'dashboard'
  }
}

// User information
const user = computed(() => authStore.user)
const userRole = computed(() => authStore.userRole)
const roleDisplayName = computed(() => 
  userRole.value ? getRoleDisplayName(userRole.value) : 'Unknown'
)
const roleColorClass = computed(() => 
  userRole.value ? `role-${getRoleColor(userRole.value)}` : ''
)

const userInitials = computed(() => {
  const name = user.value?.name || 'User'
  return name.split(' ').map(n => n[0]).join('').toUpperCase()
})

// Available dashboards based on role - only show user's own dashboard
const availableDashboards = computed(() => {
  if (!userRole.value) return []
  
  // Each user should only see their own role's dashboard
  const userDashboard = {
    route: getDefaultRoute(userRole.value),
    name: getRoleDisplayName(userRole.value),
    icon: 'fas fa-user',
    role: userRole.value
  }
  
  return [userDashboard]
})

// Core features available based on role
const coreFeatures = computed((): NavigationItem[] => {
  if (!userRole.value) return []
  
  const rolePrefix = getRolePrefix(userRole.value)
  const features: NavigationItem[] = []
  
  // Add features based on role permissions
    if (hasPermission(userRole.value, Permission.VIEW_CAMPAIGNS)) {
      features.push({
        name: 'Campaigns',
        route: `/${rolePrefix}/campaigns`,
        icon: 'fas fa-megaphone'
      })
    }
    
    if (hasPermission(userRole.value, Permission.VIEW_ANALYTICS)) {
      features.push({
        name: 'Analytics',
        route: `/${rolePrefix}/analytics`,
        icon: 'fas fa-chart-line'
      })
    }
    
    if (hasPermission(userRole.value, Permission.VIEW_CAMPAIGNS)) {
      features.push({
        name: 'Leads',
        route: `/${rolePrefix}/leads`,
        icon: 'fas fa-users'
      })
    }

  return features
})

// Management features for Agency and higher roles
const managementFeatures = computed((): NavigationItem[] => {
  if (!userRole.value) return []
  
  const features: NavigationItem[] = []
  
  const rolePrefix = getRolePrefix(userRole.value)
  
  // Team management for Agency and AdSellers employees
  if (hasPermission(userRole.value, Permission.VIEW_TEAM)) {
    features.push({
      name: 'Team',
      route: `/${rolePrefix}/team`,
      icon: 'fas fa-users-cog'
    })
  }

  // Financial management for Agency
  if (hasPermission(userRole.value, Permission.VIEW_BILLING)) {
    features.push({
      name: 'Billing',
      route: `/${rolePrefix}/billing`,
      icon: 'fas fa-credit-card'
    })
  }

  return features
})

// Admin features for Admin and Super Admin roles
const adminFeatures = computed((): NavigationItem[] => {
  if (!userRole.value) return []
  
  const features: NavigationItem[] = []
  
  const rolePrefix = getRolePrefix(userRole.value)
  
  // User management for Admin and Super Admin
   if (hasPermission(userRole.value, Permission.MANAGE_USERS)) {
     features.push({
       name: 'Users',
       route: `/${rolePrefix}/users`,
       icon: 'fas fa-users'
     })
   }

   // System settings for Super Admin
   if (hasPermission(userRole.value, Permission.MANAGE_SYSTEM_SETTINGS)) {
     features.push({
       name: 'Settings',
       route: `/${rolePrefix}/settings`,
       icon: 'fas fa-cog'
     })
   }

  return features
})

// Support features for Tech Support and higher roles
const supportFeatures = computed((): NavigationItem[] => {
  if (!userRole.value) return []
  
  const features: NavigationItem[] = []
  
  const rolePrefix = getRolePrefix(userRole.value)
  
  // Support queue for Tech Support and higher
    if (hasPermission(userRole.value, Permission.VIEW_SUPPORT_QUEUE)) {
      features.push({
        name: 'Support Queue',
        route: `/${rolePrefix}/tickets`,
        icon: 'fas fa-headset',
        badge: '12',
        badgeColor: 'badge-warning'
      })
    }
    
    // Knowledge base for all roles - available to all authenticated users
    features.push({
      name: 'Knowledge Base',
      route: `/${rolePrefix}/knowledge-base`,
      icon: 'fas fa-book'
    })
  
    // System health for Tech Support and higher
    if (hasPermission(userRole.value, Permission.ACCESS_SYSTEM_DIAGNOSTICS)) {
      features.push({
        name: 'System Health',
        route: `/${rolePrefix}/system-health`,
        icon: 'fas fa-heartbeat'
      })
    }

  return features
})

// Helper functions
const isActiveRoute = (routePath: string): boolean => {
  return route.path.startsWith(routePath)
}

const toggleUserMenu = (): void => {
  userMenuOpen.value = !userMenuOpen.value
}

const handleLogout = async (): Promise<void> => {
  try {
    await authStore.logout()
    await router.push('/auth/login')
  } catch (error) {
    console.error('Logout failed:', error)
  }
}
</script>

<style scoped>
.role-based-navigation {
  @apply flex flex-col h-full bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700;
  width: 280px;
}

.nav-menu {
  @apply flex-1 overflow-y-auto p-4;
}

.nav-section {
  @apply mb-6;
}

.nav-section-title {
  @apply text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3;
}

.nav-list {
  @apply space-y-1;
}

.nav-item {
  @apply list-none;
}

.nav-link {
  @apply flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200;
  @apply text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700;
}

.nav-link.active {
  @apply bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300;
}

.nav-icon {
  @apply w-5 h-5 mr-3 flex-shrink-0;
}

.nav-text {
  @apply flex-1;
}

.nav-badge {
  @apply px-2 py-1 text-xs font-medium rounded-full;
}

.badge-warning {
  @apply bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300;
}

.nav-footer {
  @apply border-t border-gray-200 dark:border-gray-700 p-4 mt-auto;
}

.user-profile {
  @apply flex items-center space-x-3 cursor-pointer;
}

.user-avatar {
  @apply w-10 h-10 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-600 flex items-center justify-center;
}

.avatar-img {
  @apply w-full h-full object-cover;
}

.avatar-placeholder {
  @apply text-sm font-medium text-gray-600 dark:text-gray-300;
}

.user-info {
  @apply flex-1 min-w-0;
}

.user-name {
  @apply text-sm font-medium text-gray-900 dark:text-white truncate;
}

.user-role {
  @apply text-xs text-gray-500 dark:text-gray-400 truncate;
}

.role-blue { @apply text-blue-600 dark:text-blue-400; }
.role-green { @apply text-green-600 dark:text-green-400; }
.role-purple { @apply text-purple-600 dark:text-purple-400; }
.role-yellow { @apply text-yellow-600 dark:text-yellow-400; }
.role-red { @apply text-red-600 dark:text-red-400; }

.user-menu-toggle {
  @apply p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors;
}

.user-menu-toggle i.rotated {
  @apply transform rotate-180;
}

.user-menu {
  @apply mt-2 py-2 bg-white dark:bg-gray-700 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600;
}

.user-menu-item {
  @apply flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors;
}

.user-menu-item i {
  @apply w-4 h-4 mr-3;
}

.user-menu-item.logout {
  @apply text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20;
}

.user-menu-divider {
  @apply border-t border-gray-200 dark:border-gray-600 my-1;
}
</style>


