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
  hasPermission 
} from '@/types/roles'
import type { UserRole } from '@/types/auth'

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

// Available dashboards based on role
const availableDashboards = computed(() => {
  if (!userRole.value) return []
  return getAvailableDashboards(userRole.value)
})

// Core features available to all authenticated users
const coreFeatures = computed((): NavigationItem[] => {
  const features: NavigationItem[] = [
    {
      name: 'Campaigns',
      route: '/campaigns',
      icon: 'fas fa-megaphone'
    },
    {
      name: 'Analytics',
      route: '/analytics',
      icon: 'fas fa-chart-line'
    },
    {
      name: 'Leads',
      route: '/leads',
      icon: 'fas fa-users'
    }
  ]

  // Filter based on permissions
  return features.filter(feature => 
    !feature.permission || 
    (userRole.value && hasPermission(userRole.value, feature.permission))
  )
})

// Management features for Agency and higher roles
const managementFeatures = computed((): NavigationItem[] => {
  if (!userRole.value) return []
  
  const features: NavigationItem[] = []
  
  // Team management for Agency role
  if (authStore.isAgency || authStore.isAdSellersEmployeeUser) {
    features.push({
      name: 'Team',
      route: '/team',
      icon: 'fas fa-users-cog'
    })
  }

  // Financial management for Agency
  if (authStore.isAgency) {
    features.push({
      name: 'Billing',
      route: '/billing',
      icon: 'fas fa-credit-card'
    })
  }

  return features
})

// Admin features for admin roles
const adminFeatures = computed((): NavigationItem[] => {
  if (!authStore.isAdSellersEmployeeUser) return []
  
  const features: NavigationItem[] = []
  
  // User management for admins
  if (authStore.isAdminUser) {
    features.push({
      name: 'Users',
      route: '/admin/users',
      icon: 'fas fa-users'
    })
    features.push({
      name: 'Teams',
      route: '/admin/teams',
      icon: 'fas fa-sitemap'
    })
  }

  // System settings for super admin
  if (authStore.isSuperAdmin) {
    features.push({
      name: 'System Settings',
      route: '/admin/settings',
      icon: 'fas fa-cogs'
    })
    features.push({
      name: 'Security',
      route: '/admin/security',
      icon: 'fas fa-shield-alt'
    })
  }

  return features
})

// Support features for tech support
const supportFeatures = computed((): NavigationItem[] => {
  if (!authStore.isTechSupport && !authStore.isAdminUser) return []
  
  return [
    {
      name: 'Support Queue',
      route: '/support/queue',
      icon: 'fas fa-headset',
      badge: '12',
      badgeColor: 'badge-warning'
    },
    {
      name: 'Knowledge Base',
      route: '/support/knowledge-base',
      icon: 'fas fa-book'
    },
    {
      name: 'System Health',
      route: '/support/system-health',
      icon: 'fas fa-heartbeat'
    }
  ]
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
  @apply border-t border-gray-200 dark:border-gray-700 p-4;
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


