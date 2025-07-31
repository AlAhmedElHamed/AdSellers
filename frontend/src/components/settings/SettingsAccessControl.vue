<template>
  <div class="settings-access-control">
    <!-- Settings Navigation -->
    <div class="settings-nav">
      <h2 class="settings-title">Settings</h2>
      <nav class="settings-menu">
        <!-- Profile Settings -->
        <router-link
          v-if="canAccessProfile"
          to="/settings/profile"
          class="settings-menu-item"
          :class="{ active: $route.path === '/settings/profile' }"
        >
          <i class="fas fa-user"></i>
          Profile
        </router-link>

        <!-- Security Settings -->
        <router-link
          v-if="canAccessSecurity"
          to="/settings/security"
          class="settings-menu-item"
          :class="{ active: $route.path === '/settings/security' }"
        >
          <i class="fas fa-shield-alt"></i>
          Security
        </router-link>

        <!-- Notifications Settings -->
        <router-link
          v-if="canAccessNotifications"
          to="/settings/notifications"
          class="settings-menu-item"
          :class="{ active: $route.path === '/settings/notifications' }"
        >
          <i class="fas fa-bell"></i>
          Notifications
        </router-link>

        <!-- Billing Settings (Agency only) -->
        <router-link
          v-if="canAccessBilling"
          to="/settings/billing"
          class="settings-menu-item"
          :class="{ active: $route.path === '/settings/billing' }"
        >
          <i class="fas fa-credit-card"></i>
          Billing
        </router-link>

        <!-- Team Settings (Agency only) -->
        <router-link
          v-if="canAccessTeam"
          to="/settings/team"
          class="settings-menu-item"
          :class="{ active: $route.path === '/settings/team' }"
        >
          <i class="fas fa-users"></i>
          Team
        </router-link>

        <!-- API Keys -->
        <router-link
          v-if="canAccessAPIKeys"
          to="/settings/api-keys"
          class="settings-menu-item"
          :class="{ active: $route.path === '/settings/api-keys' }"
        >
          <i class="fas fa-key"></i>
          API Keys
        </router-link>

        <!-- Integrations -->
        <router-link
          v-if="canAccessIntegrations"
          to="/settings/integrations"
          class="settings-menu-item"
          :class="{ active: $route.path === '/settings/integrations' }"
        >
          <i class="fas fa-plug"></i>
          Integrations
        </router-link>

        <!-- System Settings (AdSellers employees only) -->
        <router-link
          v-if="canAccessSystemSettings"
          to="/settings/system"
          class="settings-menu-item"
          :class="{ active: $route.path === '/settings/system' }"
        >
          <i class="fas fa-cogs"></i>
          System
        </router-link>

        <!-- User Management (Admin only) -->
        <router-link
          v-if="canAccessUserManagement"
          to="/settings/users"
          class="settings-menu-item"
          :class="{ active: $route.path === '/settings/users' }"
        >
          <i class="fas fa-users-cog"></i>
          User Management
        </router-link>

        <!-- Audit Logs (Admin only) -->
        <router-link
          v-if="canAccessAuditLogs"
          to="/settings/audit-logs"
          class="settings-menu-item"
          :class="{ active: $route.path === '/settings/audit-logs' }"
        >
          <i class="fas fa-clipboard-list"></i>
          Audit Logs
        </router-link>
      </nav>
    </div>

    <!-- Settings Content -->
    <div class="settings-content">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAccessControl } from '@/composables/useAccessControl'

const accessControl = useAccessControl()

// Settings access permissions
const canAccessProfile = computed(() => accessControl.isAuthenticated.value)

const canAccessSecurity = computed(() => accessControl.isAuthenticated.value)

const canAccessNotifications = computed(() => accessControl.isAuthenticated.value)

const canAccessBilling = computed(() => 
  accessControl.features.value.canViewBilling || accessControl.features.value.canManageBilling
)

const canAccessTeam = computed(() => 
  accessControl.features.value.canManageTeam || accessControl.features.value.canInviteMembers
)

const canAccessAPIKeys = computed(() => 
  accessControl.features.value.canViewAPIKeys
)

const canAccessIntegrations = computed(() => 
  accessControl.features.value.canManageIntegrations
)

const canAccessSystemSettings = computed(() => 
  accessControl.features.value.canViewSystemSettings || accessControl.features.value.canManageSystemSettings
)

const canAccessUserManagement = computed(() => 
  accessControl.features.value.canManageUsers
)

const canAccessAuditLogs = computed(() => 
  accessControl.features.value.canViewSystemLogs
)
</script>

<style scoped>
.settings-access-control {
  @apply flex min-h-screen bg-gray-50 dark:bg-gray-900;
}

.settings-nav {
  @apply w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 p-6;
}

.settings-title {
  @apply text-2xl font-bold text-gray-900 dark:text-white mb-6;
}

.settings-menu {
  @apply space-y-2;
}

.settings-menu-item {
  @apply flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300;
  @apply hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200;
  @apply text-decoration-none;
}

.settings-menu-item.active {
  @apply bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300;
  @apply border-r-2 border-blue-500;
}

.settings-menu-item i {
  @apply w-5 h-5 text-current;
}

.settings-content {
  @apply flex-1 p-8;
}

/* Mobile responsive */
@media (max-width: 768px) {
  .settings-access-control {
    @apply flex-col;
  }
  
  .settings-nav {
    @apply w-full;
  }
  
  .settings-menu {
    @apply flex overflow-x-auto space-y-0 space-x-2 pb-2;
  }
  
  .settings-menu-item {
    @apply whitespace-nowrap;
  }
}
</style>


