<template>
  <div class="route-test p-6">
    <h1 class="text-2xl font-bold mb-4">Route Test</h1>
    
    <div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
      <strong>Success!</strong> This route is working properly.
    </div>
    
    <div class="space-y-4">
      <div>
        <h3 class="font-semibold">Current Route Info:</h3>
        <ul class="list-disc list-inside space-y-1 text-sm">
          <li><strong>Path:</strong> {{ $route.path }}</li>
          <li><strong>Name:</strong> {{ $route.name }}</li>
          <li><strong>Matched:</strong> {{ $route.matched.length }} routes</li>
        </ul>
      </div>
      
      <div>
        <h3 class="font-semibold">Test Navigation:</h3>
        <div class="space-x-2">
          <button 
            @click="$router.push('/dashboard')"
            class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          >
            Go to Dashboard
          </button>
          <button 
            @click="$router.push('/dashboard/routing-debug')"
            class="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
          >
            Go to Routing Debug
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
console.log('🔍 RouteTest - Component loaded successfully')
</script>


