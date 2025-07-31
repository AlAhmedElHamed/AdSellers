<template>
  <div class="unauthorized">
    <div class="text-center">
      <div class="mx-auto w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mb-6">
        <svg class="w-12 h-12 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
        </svg>
      </div>
      
      <h1 class="text-6xl font-bold text-gray-900 mb-4">401</h1>
      <h2 class="text-2xl font-semibold text-gray-700 mb-4">Unauthorized</h2>
      <p class="text-gray-600 mb-8 max-w-md mx-auto">
        You don't have permission to access this resource. Please log in or contact your administrator.
      </p>
      
      <div class="space-x-4">
        <router-link
          to="/auth/login"
          class="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 inline-block"
        >
          Sign In
        </router-link>
        <router-link
          to="/dashboard"
          class="bg-gray-300 text-gray-700 px-6 py-3 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 inline-block"
        >
          Go to Dashboard
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 401 Unauthorized component
</script>

<style scoped>
.unauthorized {
  @apply min-h-screen flex items-center justify-center p-6;
}
</style>


