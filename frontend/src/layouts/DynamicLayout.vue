<template>
  <component :is="currentLayout" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { USER_ROLES } from '@/types/roles'

// Layout imports
import SuperAdminLayout from './SuperAdminLayout.vue'
import AdminLayout from './AdminLayout.vue'
import TechSupportLayout from './TechSupportLayout.vue'
import AgencyLayout from './roles/AgencyLayout.vue'
import MediaBuyerLayout from './MediaBuyerLayout.vue'
import AuthLayout from './AuthLayout.vue'

const authStore = useAuthStore()

// Determine the appropriate layout based on user role
const currentLayout = computed(() => {
  if (!authStore.isAuthenticated || !authStore.user) {
    return AuthLayout
  }

  const userRole = authStore.user.role

  switch (userRole) {
    case USER_ROLES.SUPER_ADMIN:
      return SuperAdminLayout
    case USER_ROLES.ADMIN:
      return AdminLayout
    case USER_ROLES.TECH_SUPPORT:
      return TechSupportLayout
    case USER_ROLES.AGENCY:
      return AgencyLayout
    case USER_ROLES.MEDIA_BUYER:
      return MediaBuyerLayout
    default:
      // Fallback to Agency layout for unknown roles
      return AgencyLayout
  }
})
</script>