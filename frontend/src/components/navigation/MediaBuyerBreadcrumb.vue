<template>
  <nav class="media-buyer-breadcrumb" aria-label="Breadcrumb">
    <ol class="breadcrumb-list">
      <li class="breadcrumb-item">
        <router-link to="/media-buyer/dashboard" class="breadcrumb-link">
          <CIcon icon="cilHome" class="breadcrumb-icon" />
          <span class="breadcrumb-text">Dashboard</span>
        </router-link>
      </li>
      <li 
        v-for="(crumb, index) in breadcrumbs" 
        :key="index" 
        class="breadcrumb-item"
        :class="{ 'active': index === breadcrumbs.length - 1 }"
      >
        <CIcon icon="cilChevronRight" class="breadcrumb-separator" />
        <router-link 
          v-if="crumb.route && index !== breadcrumbs.length - 1" 
          :to="crumb.route" 
          class="breadcrumb-link"
        >
          <CIcon v-if="crumb.icon" :icon="crumb.icon" class="breadcrumb-icon" />
          <span class="breadcrumb-text">{{ crumb.label }}</span>
        </router-link>
        <span v-else class="breadcrumb-current">
          <CIcon v-if="crumb.icon" :icon="crumb.icon" class="breadcrumb-icon" />
          <span class="breadcrumb-text">{{ crumb.label }}</span>
        </span>
      </li>
    </ol>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { CIcon } from '@coreui/icons-vue'

interface BreadcrumbItem {
  label: string
  route?: string
  icon?: string
}

const route = useRoute()

// Define label mappings for different route segments
const labelMap: Record<string, { label: string; icon?: string }> = {
  // Main sections
  'campaigns': { label: 'Campaigns', icon: 'cilTask' },
  'ads': { label: 'Ads', icon: 'cilImage' },
  'keywords': { label: 'Keywords', icon: 'cilTag' },
  'audiences': { label: 'Audiences', icon: 'cilPeople' },
  'performance': { label: 'Performance', icon: 'cilChartPie' },
  'optimization': { label: 'Optimization', icon: 'cilSettings' },
  'budget': { label: 'Budget', icon: 'cilWallet' },
  'creatives': { label: 'Creatives', icon: 'cilImage' },
  'reports': { label: 'Reports', icon: 'cilDescription' },
  'tools': { label: 'Tools', icon: 'cilApplications' },
  'profile': { label: 'Profile', icon: 'cilUser' },
  'settings': { label: 'Settings', icon: 'cilSettings' },
  'notifications': { label: 'Notifications', icon: 'cilBell' },
  'activity': { label: 'Activity Log', icon: 'cilHistory' },
  'search': { label: 'Search Results', icon: 'cilSearch' },
  
  // Campaign sub-sections
  'active': { label: 'Active' },
  'paused': { label: 'Paused' },
  'draft': { label: 'Draft' },
  'completed': { label: 'Completed' },
  'create': { label: 'Create New' },
  'edit': { label: 'Edit' },
  'duplicate': { label: 'Duplicate' },
  'archive': { label: 'Archive' },
  
  // Ad sub-sections
  'text-ads': { label: 'Text Ads' },
  'display-ads': { label: 'Display Ads' },
  'video-ads': { label: 'Video Ads' },
  'responsive-ads': { label: 'Responsive Ads' },
  'ad-groups': { label: 'Ad Groups' },
  'extensions': { label: 'Ad Extensions' },
  
  // Keyword sub-sections
  'research': { label: 'Keyword Research' },
  'planner': { label: 'Keyword Planner' },
  'negative': { label: 'Negative Keywords' },
  'match-types': { label: 'Match Types' },
  'bid-management': { label: 'Bid Management' },
  
  // Audience sub-sections
  'demographics': { label: 'Demographics' },
  'interests': { label: 'Interests' },
  'custom': { label: 'Custom Audiences' },
  'lookalike': { label: 'Lookalike Audiences' },
  'remarketing': { label: 'Remarketing' },
  
  // Performance sub-sections
  'overview': { label: 'Overview' },
  'metrics': { label: 'Metrics' },
  'conversions': { label: 'Conversions' },
  'attribution': { label: 'Attribution' },
  'comparison': { label: 'Comparison' },
  'trends': { label: 'Trends' },
  'personal': { label: 'My Performance' },
  
  // Optimization sub-sections
  'recommendations': { label: 'Recommendations' },
  'auto-bidding': { label: 'Auto Bidding' },
  'smart-campaigns': { label: 'Smart Campaigns' },
  'experiments': { label: 'Experiments' },
  'rules': { label: 'Automated Rules' },
  
  // Budget sub-sections
  'allocation': { label: 'Budget Allocation' },
  'tracking': { label: 'Spend Tracking' },
  'forecasting': { label: 'Forecasting' },
  'alerts': { label: 'Budget Alerts' },
  'history': { label: 'Spend History' },
  
  // Creative sub-sections
  'library': { label: 'Asset Library' },
  'templates': { label: 'Templates' },
  'upload': { label: 'Upload Assets' },
  'ai-generation': { label: 'AI Generation' },
  'brand-assets': { label: 'Brand Assets' },
  
  // Report sub-sections
  'scheduled': { label: 'Scheduled Reports' },
  'custom': { label: 'Custom Reports' },
  'automated': { label: 'Automated Reports' },
  'export': { label: 'Export Data' },
  
  // Tool sub-sections
  'keyword-tools': { label: 'Keyword Tools' },
  'bid-tools': { label: 'Bid Tools' },
  'creative-tools': { label: 'Creative Tools' },
  'analytics-tools': { label: 'Analytics Tools' },
  'automation-tools': { label: 'Automation Tools' }
}

const breadcrumbs = computed((): BreadcrumbItem[] => {
  const pathSegments = route.path.split('/').filter(segment => segment && segment !== 'media-buyer')
  const crumbs: BreadcrumbItem[] = []
  
  let currentPath = '/media-buyer'
  
  pathSegments.forEach((segment, index) => {
    currentPath += `/${segment}`
    
    // Handle dynamic route parameters (like IDs)
    if (segment.match(/^\d+$/) || segment.match(/^[a-f0-9-]{36}$/)) {
      // This looks like an ID, try to get a meaningful label from route params or meta
      const entityName = route.params.name || route.meta?.entityName || `Item ${segment.slice(0, 8)}`
      crumbs.push({
        label: String(entityName),
        route: currentPath,
        icon: 'cilFile'
      })
    } else {
      // Regular segment
      const segmentInfo = labelMap[segment] || { label: segment.charAt(0).toUpperCase() + segment.slice(1) }
      
      crumbs.push({
        label: segmentInfo.label,
        route: index === pathSegments.length - 1 ? undefined : currentPath,
        icon: segmentInfo.icon
      })
    }
  })
  
  return crumbs
})
</script>

<style scoped>
.media-buyer-breadcrumb {
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
  padding: 0.75rem 1.5rem;
}

.breadcrumb-list {
  display: flex;
  align-items: center;
  margin: 0;
  padding: 0;
  list-style: none;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.breadcrumb-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.breadcrumb-separator {
  color: #6c757d;
  width: 12px;
  height: 12px;
  flex-shrink: 0;
}

.breadcrumb-link {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  color: #007bff;
  text-decoration: none;
  font-size: 0.875rem;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  transition: all 0.2s ease;
}

.breadcrumb-link:hover {
  color: #0056b3;
  background: rgba(0, 123, 255, 0.1);
  text-decoration: none;
}

.breadcrumb-current {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  color: #6c757d;
  font-size: 0.875rem;
  padding: 0.25rem 0.5rem;
  font-weight: 500;
}

.breadcrumb-icon {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.breadcrumb-text {
  white-space: nowrap;
}

.breadcrumb-item.active .breadcrumb-current {
  color: #495057;
  font-weight: 600;
}

/* Responsive design */
@media (max-width: 768px) {
  .media-buyer-breadcrumb {
    padding: 0.5rem 1rem;
  }
  
  .breadcrumb-text {
    display: none;
  }
  
  .breadcrumb-item:last-child .breadcrumb-text {
    display: inline;
  }
  
  .breadcrumb-link,
  .breadcrumb-current {
    padding: 0.25rem;
  }
}

@media (max-width: 480px) {
  .breadcrumb-list {
    gap: 0.125rem;
  }
  
  .breadcrumb-item {
    gap: 0.25rem;
  }
  
  .breadcrumb-separator {
    width: 10px;
    height: 10px;
  }
  
  .breadcrumb-icon {
    width: 12px;
    height: 12px;
  }
}

/* Animation for breadcrumb updates */
.breadcrumb-item {
  animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateX(-10px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* Accessibility improvements */
.breadcrumb-link:focus {
  outline: 2px solid #007bff;
  outline-offset: 2px;
}

.breadcrumb-link:focus:not(:focus-visible) {
  outline: none;
}

/* High contrast mode support */
@media (prefers-contrast: high) {
  .breadcrumb-link {
    color: #0000ff;
  }
  
  .breadcrumb-current {
    color: #000000;
  }
  
  .breadcrumb-separator {
    color: #000000;
  }
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .media-buyer-breadcrumb {
    background: #2d3748;
    border-bottom-color: #4a5568;
  }
  
  .breadcrumb-link {
    color: #63b3ed;
  }
  
  .breadcrumb-link:hover {
    color: #90cdf4;
    background: rgba(99, 179, 237, 0.1);
  }
  
  .breadcrumb-current {
    color: #a0aec0;
  }
  
  .breadcrumb-separator {
    color: #718096;
  }
  
  .breadcrumb-item.active .breadcrumb-current {
    color: #e2e8f0;
  }
}
</style>


