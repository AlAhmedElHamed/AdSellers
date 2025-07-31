<template>
  <div class="dashboard-redirect">
    <div v-if="isLoading" class="loading-container">
      <div class="spinner"></div>
      <p>Loading your dashboard...</p>
    </div>
    <div v-else-if="error" class="error-container">
      <h2>Dashboard Access Error</h2>
      <p>{{ error }}</p>
      <router-link to="/auth/login" class="btn btn-primary">Return to Login</router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getDefaultRoute } from '@/types/roles'
import type { UserRole } from '@/types/auth'

const router = useRouter()
const authStore = useAuthStore()
const isLoading = ref(true)
const error = ref<string | null>(null)

onMounted(async () => {
  try {
    // Ensure user is authenticated
    if (!authStore.isAuthenticated) {
      await router.push('/auth/login')
      return
    }

    // Get user role and redirect to appropriate dashboard
    const userRole = authStore.userRole as UserRole
    if (!userRole) {
      error.value = 'User role not found. Please contact support.'
      isLoading.value = false
      return
    }

    // Get the default route for the user's role
    const defaultRoute = getDefaultRoute(userRole)
    
    // If the default route is the same as current, show error
    if (defaultRoute === '/dashboard') {
      error.value = 'No specific dashboard found for your role. Please contact support.'
      isLoading.value = false
      return
    }

    // Redirect to role-specific dashboard
    await router.replace(defaultRoute)
  } catch (err) {
    console.error('Dashboard redirect error:', err)
    error.value = 'Failed to load dashboard. Please try again.'
    isLoading.value = false
  }
})
</script>

<style scoped>
.dashboard-redirect {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
  padding: 2rem;
}

.loading-container,
.error-container {
  text-align: center;
  max-width: 400px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #007bff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-container h2 {
  color: #dc3545;
  margin-bottom: 1rem;
}

.error-container p {
  color: #6c757d;
  margin-bottom: 1.5rem;
}

.btn {
  display: inline-block;
  padding: 0.5rem 1rem;
  text-decoration: none;
  border-radius: 0.25rem;
  transition: background-color 0.15s ease-in-out;
}

.btn-primary {
  background-color: #007bff;
  color: white;
}

.btn-primary:hover {
  background-color: #0056b3;
}
</style>


