<template>
  <nav aria-label="breadcrumb" class="breadcrumb-nav">
    <ol class="breadcrumb mb-0">
      <li class="breadcrumb-item">
        <router-link to="/agency/dashboard" class="text-decoration-none">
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
  
  // Remove 'agency' from the beginning as it's handled by the home link
  const relevantSegments = pathSegments.slice(1)
  
  let currentPath = '/agency'
  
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
  
  // Static route mappings for agency
  const labelMap: Record<string, string> = {
    // Campaigns
    'campaigns': 'Campaigns',
    'create': 'Create New',
    'edit': 'Edit',
    'view': 'View Details',
    'analytics': 'Analytics',
    'optimization': 'Optimization',
    'ab-testing': 'A/B Testing',
    
    // Clients
    'clients': 'Clients',
    'onboarding': 'Onboarding',
    'management': 'Management',
    'communication': 'Communication',
    
    // Creative Assets
    'creatives': 'Creative Assets',
    'library': 'Asset Library',
    'templates': 'Templates',
    'upload': 'Upload',
    'ai-generation': 'AI Generation',
    
    // Performance
    'performance': 'Performance',
    'reports': 'Reports',
    'metrics': 'Metrics',
    'insights': 'Insights',
    'roi-analysis': 'ROI Analysis',
    
    // Budget & Billing
    'budget': 'Budget Management',
    'billing': 'Billing & Plans',
    'invoices': 'Invoices',
    'payments': 'Payments',
    'subscription': 'Subscription',
    
    // Team Management
    'team': 'Team Management',
    'members': 'Team Members',
    'roles': 'Roles & Permissions',
    'invitations': 'Invitations',
    
    // Integrations
    'integrations': 'Integrations',
    'platforms': 'Ad Platforms',
    'tools': 'Marketing Tools',
    'webhooks': 'Webhooks',
    'api': 'API Access',
    
    // Support
    'support': 'Support',
    'tickets': 'Support Tickets',
    'knowledge-base': 'Knowledge Base',
    'contact': 'Contact Support',
    
    // Settings
    'settings': 'Settings',
    'profile': 'Profile',
    'preferences': 'Preferences',
    'notifications': 'Notifications',
    'security': 'Security',
    'activity': 'Activity Log',
    
    // Automation
    'automation': 'Automation',
    'workflows': 'Workflows',
    'rules': 'Automation Rules',
    'triggers': 'Triggers',
    
    // Leads
    'leads': 'Lead Management',
    'tracking': 'Lead Tracking',
    'conversion': 'Conversion Tracking',
    'attribution': 'Attribution',
    
    // Compliance
    'compliance': 'Compliance',
    'policies': 'Ad Policies',
    'approvals': 'Approvals',
    'audit': 'Audit Trail'
  }
  
  return labelMap[segment] || formatSegment(segment)
}

const formatParamValue = (value: string): string => {
  // Format parameter values (e.g., campaign IDs, client IDs)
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


