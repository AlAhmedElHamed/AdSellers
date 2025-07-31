<template>
  <nav class="flex items-center space-x-2 text-sm text-gray-600" aria-label="Breadcrumb">
    <ol class="flex items-center space-x-2">
      <li>
        <router-link 
          to="/dashboard/super-admin" 
          class="flex items-center hover:text-gray-800 transition-colors"
        >
          <Icon name="home" class="w-4 h-4 mr-1" />
          <span>Dashboard</span>
        </router-link>
      </li>
      
      <li v-for="(crumb, index) in breadcrumbs" :key="index" class="flex items-center">
        <Icon name="chevron-right" class="w-4 h-4 mx-2 text-gray-400" />
        
        <router-link 
          v-if="crumb.to && index < breadcrumbs.length - 1"
          :to="crumb.to"
          class="hover:text-gray-800 transition-colors"
        >
          {{ crumb.label }}
        </router-link>
        
        <span 
          v-else
          class="text-gray-800 font-medium"
        >
          {{ crumb.label }}
        </span>
      </li>
    </ol>
    
    <!-- Page Actions -->
    <div class="ml-auto flex items-center space-x-2">
      <slot name="actions" />
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Icon from '@/components/ui/Icon.vue'

interface BreadcrumbItem {
  label: string
  to?: string
}

const route = useRoute()

// Generate breadcrumbs based on current route
const breadcrumbs = computed<BreadcrumbItem[]>(() => {
  const pathSegments = route.path.split('/').filter(segment => segment)
  const crumbs: BreadcrumbItem[] = []
  
  // Skip 'dashboard' and 'super-admin' as they're handled by the home link
  const relevantSegments = pathSegments.slice(2)
  
  let currentPath = '/dashboard/super-admin'
  
  for (let i = 0; i < relevantSegments.length; i++) {
    const segment = relevantSegments[i]
    currentPath += `/${segment}`
    
    // Generate human-readable labels
    const label = generateLabel(segment, route.params)
    
    crumbs.push({
      label,
      to: i < relevantSegments.length - 1 ? currentPath : undefined
    })
  }
  
  return crumbs
})

// Generate human-readable labels from route segments
function generateLabel(segment: string, params: Record<string, string | string[]>): string {
  // Handle dynamic route parameters
  if (segment.startsWith(':')) {
    const paramName = segment.slice(1)
    const paramValue = params[paramName]
    return Array.isArray(paramValue) ? paramValue[0] : paramValue || segment
  }
  
  // Handle specific route mappings
  const routeLabels: Record<string, string> = {
    // System Management
    'system': 'System',
    'users': 'User Management',
    'roles': 'Role Management',
    'permissions': 'Permissions',
    'audit': 'Audit Logs',
    
    // Platform Management
    'platform': 'Platform',
    'integrations': 'Integrations',
    'api-management': 'API Management',
    'feature-flags': 'Feature Flags',
    
    // Analytics
    'analytics': 'Analytics',
    'performance': 'Performance Metrics',
    'revenue': 'Revenue Analytics',
    
    // Security
    'security': 'Security & Compliance',
    'system-health': 'System Health',
    
    // Common actions
    'create': 'Create',
    'edit': 'Edit',
    'view': 'View',
    'settings': 'Settings',
    'profile': 'Profile'
  }
  
  // Return mapped label or convert kebab-case to title case
  return routeLabels[segment] || segment
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}
</script>

<style scoped>
/* Custom breadcrumb styles */
.router-link-active {
  @apply text-blue-600;
}
</style>


