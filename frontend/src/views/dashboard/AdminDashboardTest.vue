<template>
  <div class="admin-dashboard-test">
    <div class="p-6">
      <h1 class="text-2xl font-bold mb-4">Admin Dashboard Test</h1>
      
      <div class="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-4">
        <strong>Success!</strong> The admin dashboard route is working.
      </div>
      
      <div class="space-y-4">
        <div>
          <h3 class="font-semibold">Debug Information:</h3>
          <ul class="list-disc list-inside space-y-1 text-sm">
            <li><strong>Route Path:</strong> {{ $route.path }}</li>
            <li><strong>Route Name:</strong> {{ $route.name }}</li>
            <li><strong>User Role:</strong> {{ authStore.userRole }}</li>
            <li><strong>Is Authenticated:</strong> {{ authStore.isAuthenticated }}</li>
            <li><strong>Is Admin:</strong> {{ authStore.isAdminUser }}</li>
          </ul>
        </div>
        
        <div>
          <h3 class="font-semibold">Available Actions:</h3>
          <div class="space-x-2">
            <button 
              @click="goToRealAdminDashboard"
              class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              Go to Real Admin Dashboard
            </button>
            <button 
              @click="goToDashboard"
              class="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
            >
              Go to Main Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

const goToRealAdminDashboard = () => {
  // Try to navigate to the real admin dashboard
  router.push('/dashboard/admin-real')
}

const goToDashboard = () => {
  router.push('/dashboard')
}

console.log('🔍 AdminDashboardTest - Component loaded successfully')
console.log('🔍 Auth Store State:', {
  isAuthenticated: authStore.isAuthenticated,
  userRole: authStore.userRole,
  isAdminUser: authStore.isAdminUser
})
</script>


