<template>
  <div class="campaign-view">
    <div class="view-header">
      <h1 class="text-2xl font-bold text-gray-900">Campaign Details</h1>
      <p class="text-gray-600">View campaign performance and details</p>
    </div>
    
    <div class="mt-6">
      <div class="bg-white shadow rounded-lg p-6">
        <p class="text-gray-600">Campaign details and analytics will be displayed here.</p>
        <div class="mt-4">
          <router-link
            to="/campaigns"
            class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Back to Campaigns
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Campaign view component
</script>

<style scoped>
.campaign-view {
  @apply p-6;
}
</style>


