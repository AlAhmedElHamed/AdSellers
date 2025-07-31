<template>
  <nav class="flex items-center space-x-2 text-sm text-gray-600" aria-label="Breadcrumb">
    <router-link
      to="/admin/dashboard"
      class="flex items-center hover:text-blue-600 transition-colors"
    >
      <Icon name="home" class="w-4 h-4 mr-1" />
      Dashboard
    </router-link>

    <template v-for="(item, index) in breadcrumbs" :key="index">
      <Icon name="chevron-right" class="w-4 h-4 text-gray-400" />
      
      <router-link
        v-if="item.to && index < breadcrumbs.length - 1"
        :to="item.to"
        class="hover:text-blue-600 transition-colors"
      >
        {{ item.label }}
      </router-link>
      
      <span
        v-else
        class="text-gray-800 font-medium"
      >
        {{ item.label }}
      </span>
    </template>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Icon from '@/components/ui/Icon.vue'
import type { BreadcrumbItem } from '@/types/navigation'

const route = useRoute()

// Generate breadcrumbs based on current route
const breadcrumbs = computed((): BreadcrumbItem[] => {
  const pathSegments = route.path.split('/').filter(Boolean)
  const items: BreadcrumbItem[] = []
  
  // Remove 'admin' from path if it exists
  const relevantSegments = pathSegments.filter(segment => segment !== 'admin')
  
  let currentPath = '/admin'
  
  for (let i = 0; i < relevantSegments.length; i++) {
    const segment = relevantSegments[i]
    currentPath += `/${segment}`
    
    // Skip dashboard as it's handled separately
    if (segment === 'dashboard') continue
    
    const label = getBreadcrumbLabel(segment, route.params)
    const isLast = i === relevantSegments.length - 1
    
    items.push({
      label,
      to: isLast ? undefined : currentPath
    })
  }
  
  return items
})

// Get human-readable labels for route segments
const getBreadcrumbLabel = (segment: string, params: any): string => {
  // Handle dynamic route parameters
  if (segment.startsWith(':')) {
    const paramName = segment.slice(1)
    return params[paramName] || segment
  }
  
  // Static route mappings
  const labelMap: Record<string, string> = {
    // User Management
    'users': 'User Management',
    'create': 'Create New',
    'edit': 'Edit',
    'profile': 'Profile',
    'permissions': 'Permissions',
    
    // Agency Management
    'agencies': 'Agency Management',
    'details': 'Details',
    'settings': 'Settings',
    'billing': 'Billing',
    
    // Campaign Management
    'campaigns': 'Campaign Management',
    'analytics': 'Analytics',
    'performance': 'Performance',
    
    // Content Management
    'content': 'Content Management',
    'ads': 'Advertisements',
    'creatives': 'Creatives',
    'templates': 'Templates',
    
    // Financial Management
    'finance': 'Financial Management',
    'transactions': 'Transactions',
    'invoices': 'Invoices',
    'payments': 'Payments',
    'reports': 'Reports',
    
    // System Management
    'system': 'System Management',
    'roles': 'Roles',
    'audit': 'Audit Logs',
    'integrations': 'Integrations',
    'api': 'API Management',
    
    // Support & Communication
    'support': 'Support Management',
    'tickets': 'Support Tickets',
    'messages': 'Messages',
    'notifications': 'Notifications',
    
    // Monitoring & Analytics
    'monitoring': 'System Monitoring',
    'logs': 'System Logs',
    'health': 'System Health',
    'metrics': 'Metrics',
    
    // Configuration
    'config': 'Configuration',
    'preferences': 'Preferences',
    'security': 'Security Settings',
    
    // Common actions
    'view': 'View',
    'manage': 'Manage',
    'overview': 'Overview',
    'list': 'List',
    'search': 'Search Results'
  }
  
  return labelMap[segment] || segment.charAt(0).toUpperCase() + segment.slice(1)
}
</script>

<style scoped>
/* Breadcrumb specific styles */
</style>