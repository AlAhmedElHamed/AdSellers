<template>
  <aside 
    class="fixed left-0 top-16 h-[calc(100vh-4rem)] bg-white border-r border-gray-200 transition-all duration-300 z-40"
    :class="{
      'w-64': !collapsed,
      'w-16': collapsed,
      '-translate-x-full md:translate-x-0': mobileHidden
    }"
  >
    <!-- Sidebar Header -->
    <div class="p-4 border-b border-gray-200">
      <div class="flex items-center justify-between">
        <div v-if="!collapsed" class="flex items-center space-x-2">
          <div v-if="roleConfig.icon" class="flex-shrink-0">
            <Icon :name="roleConfig.icon" class="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 class="text-lg font-semibold text-gray-800">
              {{ roleConfig.title }}
            </h2>
            <p v-if="roleConfig.subtitle" class="text-xs text-gray-500">
              {{ roleConfig.subtitle }}
            </p>
          </div>
        </div>
        
        <button
          @click="$emit('toggle')"
          class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          :title="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        >
          <Icon 
            :name="collapsed ? 'chevron-right' : 'chevron-left'" 
            class="w-4 h-4 text-gray-600"
          />
        </button>
      </div>
    </div>

    <!-- Search Bar (when expanded) -->
    <div v-if="!collapsed && showSearch" class="p-4 border-b border-gray-200">
      <div class="relative">
        <Icon 
          name="search" 
          class="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400"
        />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search navigation..."
          class="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          @input="handleSearch"
        />
      </div>
      
      <!-- Search Results -->
      <div v-if="searchResults.length > 0" class="mt-2 max-h-48 overflow-y-auto">
        <div class="space-y-1">
          <button
            v-for="result in searchResults"
            :key="result.id"
            @click="navigateToItem(result)"
            class="w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-gray-100 transition-colors"
          >
            <div class="flex items-center space-x-2">
              <Icon v-if="result.icon" :name="result.icon" class="w-4 h-4 text-gray-500" />
              <span class="font-medium">{{ result.label }}</span>
            </div>
            <div class="text-xs text-gray-500 mt-1">
              {{ result.groupLabel }}
              <span v-if="result.parentLabel"> > {{ result.parentLabel }}</span>
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- Navigation Menu -->
    <nav class="flex-1 overflow-y-auto p-4">
      <ul class="space-y-2">
        <li v-for="group in filteredNavigation" :key="group.id">
          <!-- Single Item Group -->
          <template v-if="group.items.length === 1 && !group.collapsible">
            <NavigationItem
              :item="group.items[0]"
              :collapsed="collapsed"
              :active="isActive(group.items[0])"
              @navigate="handleNavigate"
            />
          </template>
          
          <!-- Collapsible Group -->
          <template v-else>
            <div class="nav-group">
              <button
                v-if="!collapsed"
                @click="toggleGroup(group.id)"
                class="nav-group-header w-full flex items-center justify-between px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <div class="flex items-center space-x-3">
                  <Icon v-if="group.icon" :name="group.icon" class="w-5 h-5" />
                  <span class="font-medium">{{ group.label }}</span>
                </div>
                <Icon 
                  :name="isGroupExpanded(group.id) ? 'chevron-down' : 'chevron-right'"
                  class="w-4 h-4 transition-transform"
                />
              </button>
              
              <!-- Group Items -->
              <ul 
                v-if="!collapsed && isGroupExpanded(group.id)" 
                class="nav-submenu ml-4 mt-2 space-y-1 border-l border-gray-200 pl-4"
              >
                <li v-for="item in group.items" :key="item.id">
                  <NavigationItem
                    :item="item"
                    :collapsed="false"
                    :active="isActive(item)"
                    :is-submenu="true"
                    @navigate="handleNavigate"
                  />
                </li>
              </ul>
              
              <!-- Collapsed Group Items -->
              <ul v-else-if="collapsed" class="mt-1 space-y-1">
                <li v-for="item in group.items" :key="item.id">
                  <NavigationItem
                    :item="item"
                    :collapsed="true"
                    :active="isActive(item)"
                    @navigate="handleNavigate"
                  />
                </li>
              </ul>
            </div>
          </template>
        </li>
      </ul>
    </nav>

    <!-- Sidebar Footer -->
    <div class="p-4 border-t border-gray-200">
      <slot name="footer">
        <div v-if="!collapsed" class="text-xs text-gray-500">
          {{ roleConfig.footerText || `${roleConfig.title} Panel` }}
        </div>
      </slot>
    </div>
  </aside>
  
  <!-- Mobile Overlay -->
  <div 
    v-if="!mobileHidden"
    class="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
    @click="$emit('close')"
  ></div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useRoleNavigation, useGlobalNavigation } from '@/composables/useRoleNavigation'
import { useSidebar } from '@/composables/useSidebar'
import type { NavigationGroup, NavigationItem as NavItem, UserRole } from '@/types/navigation'
import Icon from '@/components/ui/Icon.vue'
import NavigationItem from './NavigationItem.vue'

interface Props {
  role: UserRole
  collapsed: boolean
  mobileHidden?: boolean
  showSearch?: boolean
  roleConfig: {
    title: string
    subtitle?: string
    icon?: string
    footerText?: string
  }
}

interface Emits {
  toggle: []
  close: []
  navigate: [item: NavItem]
}

const props = withDefaults(defineProps<Props>(), {
  mobileHidden: true,
  showSearch: true
})

const emit = defineEmits<Emits>()

const route = useRoute()
const router = useRouter()

// Navigation composables
const { navigation: filteredNavigation } = useRoleNavigation(props.role)
const { searchQuery, searchResults, searchNavigation, clearSearch } = useGlobalNavigation()
const { toggleGroup, isGroupExpanded } = useSidebar(props.role)

// Search functionality
const handleSearch = () => {
  searchNavigation(searchQuery.value, props.role)
}

// Clear search when sidebar collapses
watch(() => props.collapsed, (collapsed) => {
  if (collapsed) {
    clearSearch()
  }
})

// Navigation methods
const isActive = (item: NavItem): boolean => {
  if (!item.route) return false
  return route.path === item.route || route.path.startsWith(item.route + '/')
}

const handleNavigate = (item: NavItem) => {
  emit('navigate', item)
  
  if (item.route) {
    if (item.external) {
      window.open(item.route, item.target || '_blank')
    } else {
      router.push(item.route)
    }
  }
  
  // Clear search after navigation
  clearSearch()
}

const navigateToItem = (item: NavItem) => {
  handleNavigate(item)
}
</script>

<style scoped>
.nav-group-header {
  @apply text-left;
}

.nav-submenu {
  animation: slideDown 0.2s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Mobile responsiveness */
@media (max-width: 768px) {
  aside {
    @apply fixed inset-y-0 left-0 z-50;
  }
}
</style>


