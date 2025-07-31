<template>
  <BaseSidebar
    role="super-admin"
    :collapsed="collapsed"
    :mobile-hidden="mobileHidden"
    :role-config="roleConfig"
    @toggle="$emit('toggle')"
    @close="$emit('close')"
    @navigate="handleNavigate"
  >
    <template #footer>
      <div v-if="!collapsed" class="text-xs text-gray-500">
        Super Admin Panel v2.0
      </div>
    </template>
  </BaseSidebar>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BaseSidebar from './BaseSidebar.vue'
import type { NavigationItem } from '@/types/navigation'

interface Props {
  collapsed: boolean
  mobileHidden?: boolean
}

interface Emits {
  toggle: []
  close: []
  navigate: [item: NavigationItem]
}

const props = withDefaults(defineProps<Props>(), {
  mobileHidden: true
})

const emit = defineEmits<Emits>()

// Role configuration
const roleConfig = {
  title: 'Super Admin',
  subtitle: 'System Administrator',
  icon: 'shield-check',
  footerText: 'Super Admin Panel v2.0'
}

// Handle navigation events
const handleNavigate = (item: NavigationItem) => {
  emit('navigate', item)
}
</script>

<style scoped>
/* Custom styles for Super Admin sidebar */
</style>


