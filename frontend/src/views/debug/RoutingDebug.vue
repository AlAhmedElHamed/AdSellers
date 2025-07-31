<template>
  <div class="routing-debug p-6">
    <h1 class="text-3xl font-bold mb-6">Routing Debug Tool</h1>
    
    <!-- Auth Status -->
    <div class="bg-white rounded-lg shadow p-6 mb-6">
      <h2 class="text-xl font-semibold mb-4">Authentication Status</h2>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <strong>Is Authenticated:</strong> 
          <span :class="authStore.isAuthenticated ? 'text-green-600' : 'text-red-600'">
            {{ authStore.isAuthenticated }}
          </span>
        </div>
        <div>
          <strong>Access Token:</strong> 
          <span :class="authStore.accessToken ? 'text-green-600' : 'text-red-600'">
            {{ authStore.accessToken ? 'Present' : 'Missing' }}
          </span>
        </div>
        <div>
          <strong>User:</strong> 
          <span :class="authStore.user ? 'text-green-600' : 'text-red-600'">
            {{ authStore.user ? 'Present' : 'Missing' }}
          </span>
        </div>
        <div>
          <strong>User Role:</strong> 
          <span class="font-mono bg-gray-100 px-2 py-1 rounded">
            {{ authStore.userRole || 'null' }}
          </span>
        </div>
      </div>
    </div>

    <!-- User Details -->
    <div class="bg-white rounded-lg shadow p-6 mb-6" v-if="authStore.user">
      <h2 class="text-xl font-semibold mb-4">User Details</h2>
      <div class="space-y-2">
        <div><strong>Email:</strong> {{ authStore.user.email }}</div>
        <div><strong>Name:</strong> {{ authStore.user.firstName }} {{ authStore.user.lastName }}</div>
        <div><strong>Role:</strong> {{ authStore.user.role }}</div>
        <div><strong>Permissions:</strong> {{ authStore.user.permissions?.join(', ') || 'None' }}</div>
        <div><strong>Team ID:</strong> {{ authStore.user.teamId || 'None' }}</div>
      </div>
    </div>

    <!-- Role Constants -->
    <div class="bg-white rounded-lg shadow p-6 mb-6">
      <h2 class="text-xl font-semibold mb-4">Role Constants</h2>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <strong>USER_ROLES.ADMIN:</strong> 
          <span class="font-mono bg-gray-100 px-2 py-1 rounded">{{ USER_ROLES.ADMIN }}</span>
        </div>
        <div>
          <strong>USER_ROLES.SUPER_ADMIN:</strong> 
          <span class="font-mono bg-gray-100 px-2 py-1 rounded">{{ USER_ROLES.SUPER_ADMIN }}</span>
        </div>
        <div>
          <strong>Role Match (ADMIN):</strong> 
          <span :class="authStore.userRole === USER_ROLES.ADMIN ? 'text-green-600' : 'text-red-600'">
            {{ authStore.userRole === USER_ROLES.ADMIN }}
          </span>
        </div>
        <div>
          <strong>Role Match (SUPER_ADMIN):</strong> 
          <span :class="authStore.userRole === USER_ROLES.SUPER_ADMIN ? 'text-green-600' : 'text-red-600'">
            {{ authStore.userRole === USER_ROLES.SUPER_ADMIN }}
          </span>
        </div>
      </div>
    </div>

    <!-- Route Testing -->
    <div class="bg-white rounded-lg shadow p-6 mb-6">
      <h2 class="text-xl font-semibold mb-4">Route Testing</h2>
      <div class="space-y-3">
        <div class="flex space-x-3">
          <button 
            @click="testRoute('/dashboard/debug-admin')"
            class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          >
            Test Debug Admin (No Role Required)
          </button>
          <button 
            @click="testRoute('/dashboard/admin')"
            class="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
          >
            Test Admin Dashboard
          </button>
          <button 
            @click="testRoute('/dashboard/admin-real')"
            class="bg-purple-500 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded"
          >
            Test Real Admin Dashboard
          </button>
        </div>
        <div class="flex space-x-3">
          <button 
            @click="testRoute('/dashboard/super-admin')"
            class="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
          >
            Test Super Admin Dashboard
          </button>
          <button 
            @click="testRoute('/dashboard')"
            class="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
          >
            Test Main Dashboard
          </button>
        </div>
      </div>
    </div>

    <!-- Current Route Info -->
    <div class="bg-white rounded-lg shadow p-6 mb-6">
      <h2 class="text-xl font-semibold mb-4">Current Route Information</h2>
      <div class="space-y-2">
        <div><strong>Path:</strong> {{ $route.path }}</div>
        <div><strong>Name:</strong> {{ $route.name }}</div>
        <div><strong>Params:</strong> {{ JSON.stringify($route.params) }}</div>
        <div><strong>Query:</strong> {{ JSON.stringify($route.query) }}</div>
        <div><strong>Meta:</strong> {{ JSON.stringify($route.meta, null, 2) }}</div>
      </div>
    </div>

    <!-- Error Log -->
    <div class="bg-white rounded-lg shadow p-6" v-if="errors.length > 0">
      <h2 class="text-xl font-semibold mb-4">Error Log</h2>
      <div class="space-y-2">
        <div 
          v-for="(error, index) in errors" 
          :key="index"
          class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded"
        >
          {{ error }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'
import { USER_ROLES } from '@/types/roles'

const authStore = useAuthStore()
const router = useRouter()
const errors = ref<string[]>([])

const testRoute = async (path: string) => {
  try {
    console.log(`🔍 Testing route: ${path}`)
    await router.push(path)
  } catch (error) {
    console.error(`❌ Route test failed for ${path}:`, error)
    errors.value.push(`Route test failed for ${path}: ${error}`)
  }
}

// Log debug information on component mount
console.log('🔍 RoutingDebug - Component loaded')
console.log('🔍 Auth Store State:', {
  isAuthenticated: authStore.isAuthenticated,
  userRole: authStore.userRole,
  user: authStore.user,
  accessToken: authStore.accessToken ? 'Present' : 'Missing'
})
console.log('🔍 USER_ROLES Constants:', USER_ROLES)
</script>


