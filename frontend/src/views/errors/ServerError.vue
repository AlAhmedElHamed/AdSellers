<template>
  <div class="server-error">
    <div class="text-center">
      <div class="mx-auto w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mb-6">
        <svg class="w-12 h-12 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
        </svg>
      </div>
      
      <h1 class="text-6xl font-bold text-gray-900 mb-4">500</h1>
      <h2 class="text-2xl font-semibold text-gray-700 mb-4">Server Error</h2>
      <p class="text-gray-600 mb-8 max-w-md mx-auto">
        Something went wrong on our end. We're working to fix the issue. Please try again later.
      </p>
      
      <div class="space-x-4">
        <button
          @click="$router.go(0)"
          class="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Try Again
        </button>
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
// 500 Server Error component
</script>

<style scoped>
.server-error {
  @apply min-h-screen flex items-center justify-center p-6;
}
</style>


