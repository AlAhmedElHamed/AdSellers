<template>
  <nav aria-label="breadcrumb" class="breadcrumb-nav">
    <ol class="breadcrumb mb-0">
      <li class="breadcrumb-item">
        <router-link to="/tech-support/dashboard" class="text-decoration-none">
          <CIcon :icon="cilHome" class="me-1" />
          Dashboard
        </router-link>
      </li>
      <li
        v-for="(crumb, index) in breadcrumbs"
        :key="index"
        class="breadcrumb-item"
        :class="{ active: index === breadcrumbs.length - 1 }"
      >
        <router-link
          v-if="crumb.to && index !== breadcrumbs.length - 1"
          :to="crumb.to"
          class="text-decoration-none"
        >
          {{ crumb.label }}
        </router-link>
        <span v-else>{{ crumb.label }}</span>
      </li>
    </ol>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { CIcon } from '@coreui/icons-vue'
import { cilHome } from '@coreui/icons'

interface BreadcrumbItem {
  label: string
  to?: string
}

const route = useRoute()

const breadcrumbs = computed((): BreadcrumbItem[] => {
  const pathSegments = route.path.split('/').filter(segment => segment !== '')
  const crumbs: BreadcrumbItem[] = []
  
  // Remove 'tech-support' from the beginning as it's handled by the home link
  const relevantSegments = pathSegments.slice(1)
  
  let currentPath = '/tech-support'
  
  for (let i = 0; i < relevantSegments.length; i++) {
    const segment = relevantSegments[i]
    currentPath += `/${segment}`
    
    // Skip if this is the last segment (current page)
    const isLast = i === relevantSegments.length - 1
    
    const label = getLabelForSegment(segment, route.params)
    
    crumbs.push({
      label,
      to: isLast ? undefined : currentPath
    })
  }
  
  return crumbs
})

const getLabelForSegment = (segment: string, params: any): string => {
  // Handle dynamic route parameters
  if (segment.startsWith(':') || params[segment]) {
    const paramValue = params[segment] || segment
    return formatParamValue(paramValue)
  }
  
  // Static route mappings for tech support
  const labelMap: Record<string, string> = {
    // Tickets
    'tickets': 'Support Tickets',
    'create': 'Create New',
    'edit': 'Edit',
    'view': 'View Details',
    'assign': 'Assign Ticket',
    'escalate': 'Escalate',
    
    // Knowledge Base
    'knowledge-base': 'Knowledge Base',
    'articles': 'Articles',
    'categories': 'Categories',
    'search': 'Search Results',
    
    // System Monitoring
    'monitoring': 'System Monitoring',
    'logs': 'System Logs',
    'performance': 'Performance',
    'alerts': 'Alerts',
    'health': 'System Health',
    
    // User Support
    'users': 'User Support',
    'accounts': 'User Accounts',
    'permissions': 'Permissions',
    'sessions': 'Active Sessions',
    
    // Escalations
    'escalations': 'Escalations',
    'pending': 'Pending',
    'resolved': 'Resolved',
    'critical': 'Critical Issues',
    
    // Reports
    'reports': 'Reports',
    'ticket-analytics': 'Ticket Analytics',
    'performance-reports': 'Performance Reports',
    'user-activity': 'User Activity',
    
    // Settings
    'settings': 'Settings',
    'preferences': 'Preferences',
    'notifications': 'Notifications',
    'profile': 'Profile',
    'activity': 'Activity Log',
    
    // Tools
    'tools': 'Support Tools',
    'diagnostics': 'Diagnostics',
    'maintenance': 'Maintenance',
    'backup': 'Backup & Recovery',
    
    // Communication
    'communication': 'Communication',
    'chat': 'Live Chat',
    'email': 'Email Support',
    'announcements': 'Announcements'
  }
  
  return labelMap[segment] || formatSegment(segment)
}

const formatParamValue = (value: string): string => {
  // Format parameter values (e.g., ticket IDs, user IDs)
  if (value.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
    return `ID: ${value.substring(0, 8)}...`
  }
  
  if (value.match(/^\d+$/)) {
    return `#${value}`
  }
  
  return formatSegment(value)
}

const formatSegment = (segment: string): string => {
  return segment
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}
</script>

<style scoped>
.breadcrumb-nav {
  background-color: transparent;
  padding: 0;
}

.breadcrumb {
  background-color: transparent;
  padding: 0.75rem 0;
}

.breadcrumb-item {
  font-size: 0.875rem;
}

.breadcrumb-item + .breadcrumb-item::before {
  content: '/';
  color: #6c757d;
}

.breadcrumb-item.active {
  color: #6c757d;
  font-weight: 500;
}

.breadcrumb-item a {
  color: #007bff;
  transition: color 0.2s ease;
}

.breadcrumb-item a:hover {
  color: #0056b3;
}

@media (max-width: 768px) {
  .breadcrumb {
    padding: 0.5rem 0;
  }
  
  .breadcrumb-item {
    font-size: 0.8rem;
  }
}
</style>


