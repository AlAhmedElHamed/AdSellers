import { ref, computed, watch } from 'vue'
import { useLocalStorage } from '@vueuse/core'

type UserRole = 'super_admin' | 'admin' | 'tech_support' | 'agency' | 'media_buyer'

interface SidebarState {
  collapsed: boolean
  activeItem: string | null
  expandedGroups: string[]
}

const sidebarStates = ref<Record<UserRole, SidebarState>>({
  'super_admin': {
    collapsed: false,
    activeItem: null,
    expandedGroups: []
  },
  'admin': {
    collapsed: false,
    activeItem: null,
    expandedGroups: []
  },
  'tech_support': {
    collapsed: false,
    activeItem: null,
    expandedGroups: []
  },
  'agency': {
    collapsed: false,
    activeItem: null,
    expandedGroups: []
  },
  'media_buyer': {
    collapsed: false,
    activeItem: null,
    expandedGroups: []
  }
})

export function useSidebar(role: UserRole) {
  // Persistent storage for sidebar state
  const persistedState = useLocalStorage(`sidebar-${role}`, sidebarStates.value[role])
  
  // Initialize state from localStorage
  if (persistedState.value) {
    sidebarStates.value[role] = { ...persistedState.value }
  }

  const currentState = computed(() => sidebarStates.value[role])
  
  const collapsed = computed({
    get: () => currentState.value.collapsed,
    set: (value: boolean) => {
      sidebarStates.value[role].collapsed = value
      persistedState.value = sidebarStates.value[role]
    }
  })
  
  const activeItem = computed({
    get: () => currentState.value.activeItem,
    set: (value: string | null) => {
      sidebarStates.value[role].activeItem = value
      persistedState.value = sidebarStates.value[role]
    }
  })
  
  const expandedGroups = computed({
    get: () => currentState.value.expandedGroups,
    set: (value: string[]) => {
      sidebarStates.value[role].expandedGroups = value
      persistedState.value = sidebarStates.value[role]
    }
  })

  // Actions
  const toggle = () => {
    collapsed.value = !collapsed.value
  }
  
  const collapse = () => {
    collapsed.value = true
  }
  
  const expand = () => {
    collapsed.value = false
  }
  
  const setActiveItem = (item: string | null) => {
    activeItem.value = item
  }
  
  const toggleGroup = (groupId: string) => {
    const groups = [...expandedGroups.value]
    const index = groups.indexOf(groupId)
    
    if (index > -1) {
      groups.splice(index, 1)
    } else {
      groups.push(groupId)
    }
    
    expandedGroups.value = groups
  }
  
  const isGroupExpanded = (groupId: string) => {
    return expandedGroups.value.includes(groupId)
  }
  
  const resetState = () => {
    sidebarStates.value[role] = {
      collapsed: false,
      activeItem: null,
      expandedGroups: []
    }
    persistedState.value = sidebarStates.value[role]
  }

  // Watch for changes and persist to localStorage
  watch(
    currentState,
    (newState) => {
      persistedState.value = newState
    },
    { deep: true }
  )

  return {
    // State
    collapsed,
    activeItem,
    expandedGroups,
    
    // Actions
    toggle,
    collapse,
    expand,
    setActiveItem,
    toggleGroup,
    isGroupExpanded,
    resetState
  }
}

// Global sidebar utilities
export function useGlobalSidebar() {
  const collapseAll = () => {
    Object.keys(sidebarStates.value).forEach(role => {
      sidebarStates.value[role as UserRole].collapsed = true
    })
  }
  
  const expandAll = () => {
    Object.keys(sidebarStates.value).forEach(role => {
      sidebarStates.value[role as UserRole].collapsed = false
    })
  }
  
  const resetAll = () => {
    Object.keys(sidebarStates.value).forEach(role => {
      sidebarStates.value[role as UserRole] = {
        collapsed: false,
        activeItem: null,
        expandedGroups: []
      }
    })
  }
  
  return {
    collapseAll,
    expandAll,
    resetAll
  }
}


