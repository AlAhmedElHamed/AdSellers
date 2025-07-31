<template>
  <component
    :is="item.route ? 'router-link' : 'button'"
    :to="item.route"
    :class="navigationItemClass"
    :title="collapsed ? item.label : item.description"
    @click="handleClick"
  >
    <!-- Icon -->
    <div class="flex-shrink-0">
      <Icon 
        v-if="item.icon" 
        :name="item.icon" 
        class="nav-icon"
        :class="{
          'w-5 h-5': !isSubmenu,
          'w-4 h-4': isSubmenu
        }"
      />
      <div 
        v-else
        class="nav-icon-placeholder"
        :class="{
          'w-5 h-5': !isSubmenu,
          'w-4 h-4': isSubmenu
        }"
      ></div>
    </div>
    
    <!-- Label -->
    <span 
      v-if="!collapsed" 
      class="nav-text flex-1 text-left"
      :class="{
        'text-sm': isSubmenu,
        'text-base': !isSubmenu
      }"
    >
      {{ item.label }}
    </span>
    
    <!-- Badge -->
    <div 
      v-if="!collapsed && item.badge" 
      class="nav-badge"
      :class="badgeClass"
    >
      {{ item.badge.text }}
    </div>
    
    <!-- External Link Icon -->
    <Icon 
      v-if="!collapsed && item.external" 
      name="external-link" 
      class="w-3 h-3 text-gray-400 ml-2"
    />
    
    <!-- Children Indicator -->
    <Icon 
      v-if="!collapsed && item.children && item.children.length > 0" 
      name="chevron-right" 
      class="w-4 h-4 text-gray-400 ml-auto"
    />
  </component>
  
  <!-- Tooltip for collapsed state -->
  <div 
    v-if="collapsed && showTooltip"
    class="nav-tooltip"
    :class="tooltipPosition"
  >
    <div class="bg-gray-900 text-white text-sm px-2 py-1 rounded shadow-lg">
      {{ item.label }}
      <div v-if="item.description" class="text-xs text-gray-300 mt-1">
        {{ item.description }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { NavigationItem } from '@/types/navigation'
import Icon from '@/components/ui/Icon.vue'

interface Props {
  item: NavigationItem
  collapsed: boolean
  active?: boolean
  isSubmenu?: boolean
}

interface Emits {
  navigate: [item: NavigationItem]
}

const props = withDefaults(defineProps<Props>(), {
  active: false,
  isSubmenu: false
})

const emit = defineEmits<Emits>()

const showTooltip = ref(false)

// Computed classes
const navigationItemClass = computed(() => {
  const baseClasses = [
    'nav-item',
    'flex',
    'items-center',
    'rounded-lg',
    'transition-colors',
    'relative'
  ]
  
  if (props.collapsed) {
    baseClasses.push('justify-center', 'p-3')
  } else {
    baseClasses.push('px-3', 'py-2', 'space-x-3')
  }
  
  if (props.isSubmenu) {
    baseClasses.push('text-gray-600', 'hover:bg-gray-50')
  } else {
    baseClasses.push('text-gray-700', 'hover:bg-gray-100')
  }
  
  if (props.active) {
    if (props.isSubmenu) {
      baseClasses.push('bg-blue-50', 'text-blue-600', 'border-r-2', 'border-blue-500')
    } else {
      baseClasses.push('bg-blue-50', 'text-blue-700', 'border-r-2', 'border-blue-500')
    }
  }
  
  // Remove default button/link styles
  baseClasses.push('no-underline', 'border-0', 'bg-transparent', 'cursor-pointer', 'w-full', 'text-left')
  
  return baseClasses.join(' ')
})

const badgeClass = computed(() => {
  const baseClasses = ['px-2', 'py-1', 'text-xs', 'font-medium', 'rounded-full']
  
  switch (props.item.badge?.color) {
    case 'red':
      baseClasses.push('bg-red-100', 'text-red-800')
      break
    case 'blue':
      baseClasses.push('bg-blue-100', 'text-blue-800')
      break
    case 'green':
      baseClasses.push('bg-green-100', 'text-green-800')
      break
    case 'yellow':
      baseClasses.push('bg-yellow-100', 'text-yellow-800')
      break
    case 'purple':
      baseClasses.push('bg-purple-100', 'text-purple-800')
      break
    default:
      baseClasses.push('bg-gray-100', 'text-gray-800')
  }
  
  return baseClasses.join(' ')
})

const tooltipPosition = computed(() => {
  return 'left-full ml-2 top-1/2 transform -translate-y-1/2'
})

// Event handlers
const handleClick = (event: Event) => {
  // Prevent default for button elements
  if (!props.item.route) {
    event.preventDefault()
  }
  
  emit('navigate', props.item)
  
  // Handle custom actions
  if (props.item.action) {
    handleAction(props.item.action)
  }
}

const handleAction = (action: string) => {
  // Emit custom action events or handle them here
  console.log('Navigation action:', action)
  // You can add specific action handlers here
}

// Tooltip handlers for collapsed state
const showTooltipHandler = () => {
  if (props.collapsed) {
    showTooltip.value = true
  }
}

const hideTooltipHandler = () => {
  showTooltip.value = false
}
</script>

<style scoped>
.nav-item {
  @apply focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2;
}

.nav-item:hover .nav-tooltip {
  @apply opacity-100 visible;
}

.nav-tooltip {
  @apply absolute opacity-0 invisible transition-opacity duration-200 pointer-events-none z-50;
}

.nav-icon {
  @apply flex-shrink-0;
}

.nav-icon-placeholder {
  @apply flex-shrink-0;
}

.nav-text {
  @apply truncate;
}

.nav-badge {
  @apply flex-shrink-0;
}

/* Router link active state */
.router-link-active {
  @apply bg-blue-50 text-blue-700;
}

.router-link-active.nav-item {
  @apply border-r-2 border-blue-500;
}

/* Focus states */
.nav-item:focus-visible {
  @apply ring-2 ring-blue-500 ring-offset-2;
}

/* Disabled state */
.nav-item:disabled {
  @apply opacity-50 cursor-not-allowed;
}

.nav-item:disabled:hover {
  @apply bg-transparent;
}
</style>


