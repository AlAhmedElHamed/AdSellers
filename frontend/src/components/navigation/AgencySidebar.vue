<template>
  <BaseSidebar
    role="agency"
    :collapsed="collapsed"
    :mobile-hidden="mobileHidden"
    :role-config="roleConfig"
    @toggle="$emit('toggle')"
    @close="$emit('close')"
    @navigate="handleNavigate"
  >
    <!-- Team Tools Section -->
    <template #after-navigation>
      <div v-if="!collapsed" class="team-tools-section px-4 py-3 mt-4">
        <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Team Tools
        </h3>
        
        <div class="team-members mb-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm font-medium text-gray-700">Team Members</span>
            <span class="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
              {{ teamMembers.length }}
            </span>
          </div>
          
          <div class="team-avatars flex -space-x-2 overflow-hidden">
            <div 
              v-for="(member, index) in visibleTeamMembers" 
              :key="index"
              class="team-avatar relative inline-block h-8 w-8 rounded-full ring-2 ring-white"
              :title="member.name"
            >
              <img 
                :src="member.avatar" 
                :alt="member.name"
                class="h-full w-full rounded-full object-cover"
              />
              <span 
                v-if="member.online" 
                class="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-400 ring-1 ring-white"
              ></span>
            </div>
            
            <div 
              v-if="teamMembers.length > visibleTeamMembers.length" 
              class="team-avatar-more relative inline-block h-8 w-8 rounded-full bg-gray-200 ring-2 ring-white"
            >
              <div class="flex h-full items-center justify-center text-xs font-medium text-gray-500">
                +{{ teamMembers.length - visibleTeamMembers.length }}
              </div>
            </div>
          </div>
        </div>
        
        <div class="quick-team-actions">
          <button 
            v-for="action in teamActions" 
            :key="action.id"
            @click="executeTeamAction(action)"
            class="team-action-btn w-full mb-2 flex items-center px-3 py-2 text-sm font-medium rounded-md"
            :class="action.colorClass"
          >
            <i :class="[action.icon, 'mr-2']"></i>
            {{ action.label }}
          </button>
        </div>
      </div>
    </template>
    
    <template #footer>
      <div v-if="!collapsed" class="px-4 py-3">
        <div class="flex items-center space-x-3 mb-2">
          <div class="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center">
            <i class="ti ti-building text-indigo-600"></i>
          </div>
          <div>
            <div class="text-sm font-medium text-gray-900">{{ agencyName }}</div>
            <div class="text-xs text-gray-500">{{ agencyPlan }}</div>
          </div>
        </div>
        <div class="text-xs text-gray-500 mt-2">
          Agency Portal v2.0
        </div>
      </div>
    </template>
  </BaseSidebar>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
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

interface TeamMember {
  id: string
  name: string
  avatar: string
  role: string
  online: boolean
}

interface TeamAction {
  id: string
  label: string
  icon: string
  colorClass: string
  action: () => void
}

const props = withDefaults(defineProps<Props>(), {
  mobileHidden: true
})

const emit = defineEmits<Emits>()
const router = useRouter()

// Role configuration
const roleConfig = {
  title: 'Agency',
  subtitle: 'Agency Portal',
  icon: 'building-office',
  footerText: 'Agency Portal v2.0'
}

// Agency information
const agencyName = ref('AdSellers Agency')
const agencyPlan = ref('Enterprise Plan')

// Team members data
const teamMembers = ref<TeamMember[]>([
  {
    id: '1',
    name: 'Sarah Johnson',
    avatar: '/assets/avatars/avatar-1.jpg',
    role: 'Agency Director',
    online: true
  },
  {
    id: '2',
    name: 'Michael Chen',
    avatar: '/assets/avatars/avatar-2.jpg',
    role: 'Campaign Manager',
    online: true
  },
  {
    id: '3',
    name: 'Emily Taylor',
    avatar: '/assets/avatars/avatar-3.jpg',
    role: 'Creative Director',
    online: false
  },
  {
    id: '4',
    name: 'David Rodriguez',
    avatar: '/assets/avatars/avatar-4.jpg',
    role: 'Account Manager',
    online: true
  },
  {
    id: '5',
    name: 'Jessica Williams',
    avatar: '/assets/avatars/avatar-5.jpg',
    role: 'Content Strategist',
    online: false
  }
])

// Limit visible team members to 4
const visibleTeamMembers = computed(() => {
  return teamMembers.value.slice(0, 4)
})

// Team quick actions
const teamActions = ref<TeamAction[]>([
  {
    id: 'team-directory',
    label: 'Team Directory',
    icon: 'ti ti-users',
    colorClass: 'bg-blue-50 text-blue-700 hover:bg-blue-100',
    action: () => router.push('/agency/team-management')
  },
  {
    id: 'collaboration-hub',
    label: 'Collaboration Hub',
    icon: 'ti ti-messages',
    colorClass: 'bg-purple-50 text-purple-700 hover:bg-purple-100',
    action: () => router.push('/agency/collaboration-hub')
  },
  {
    id: 'performance-tracking',
    label: 'Performance Tracking',
    icon: 'ti ti-chart-line',
    colorClass: 'bg-green-50 text-green-700 hover:bg-green-100',
    action: () => router.push('/agency/performance-tracking')
  }
])

// Execute team action
const executeTeamAction = (action: TeamAction) => {
  if (action && typeof action.action === 'function') {
    action.action()
  }
}

// Handle navigation events
const handleNavigate = (item: NavigationItem) => {
  emit('navigate', item)
}
</script>

<style scoped>
/* Team Tools Section */
.team-tools-section {
  border-top: 1px solid rgba(229, 231, 235, 0.5);
  border-bottom: 1px solid rgba(229, 231, 235, 0.5);
}

/* Team Avatars */
.team-avatars {
  margin-bottom: 1rem;
}

.team-avatar {
  transition: transform 0.2s;
}

.team-avatar:hover {
  transform: translateY(-2px);
  z-index: 10;
}

.team-avatar-more {
  cursor: pointer;
  transition: background-color 0.2s;
}

.team-avatar-more:hover {
  background-color: #e5e7eb;
}

/* Team Action Buttons */
.team-action-btn {
  transition: all 0.2s ease;
}

.team-action-btn:hover {
  transform: translateX(2px);
}

.team-action-btn i {
  transition: transform 0.2s;
}

.team-action-btn:hover i {
  transform: scale(1.1);
}
</style>


