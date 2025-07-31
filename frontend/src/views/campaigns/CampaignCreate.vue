<template>
  <div class="campaign-create">
    <div class="create-header">
      <h1 class="text-2xl font-bold text-gray-900">Create New Campaign</h1>
      <p class="text-gray-600">Set up your marketing campaign</p>
    </div>
    
    <div class="mt-6">
      <form @submit.prevent="createCampaign" class="space-y-8">
        <!-- Basic Information -->
        <div class="bg-white shadow rounded-lg">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-lg font-medium text-gray-900">Basic Information</h2>
          </div>
          
          <div class="px-6 py-4 space-y-6">
            <div>
              <label for="name" class="block text-sm font-medium text-gray-700">Campaign Name</label>
              <input
                type="text"
                id="name"
                v-model="form.name"
                required
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter campaign name"
              />
            </div>
            
            <div>
              <label for="description" class="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                id="description"
                v-model="form.description"
                rows="3"
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe your campaign"
              ></textarea>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="type" class="block text-sm font-medium text-gray-700">Campaign Type</label>
                <select
                  id="type"
                  v-model="form.type"
                  required
                  class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select campaign type</option>
                  <option value="search">Search</option>
                  <option value="display">Display</option>
                  <option value="social">Social Media</option>
                  <option value="video">Video</option>
                  <option value="email">Email</option>
                </select>
              </div>
              
              <div>
                <label for="objective" class="block text-sm font-medium text-gray-700">Objective</label>
                <select
                  id="objective"
                  v-model="form.objective"
                  required
                  class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select objective</option>
                  <option value="awareness">Brand Awareness</option>
                  <option value="traffic">Website Traffic</option>
                  <option value="leads">Lead Generation</option>
                  <option value="sales">Sales</option>
                  <option value="engagement">Engagement</option>
                </select>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Budget & Schedule -->
        <div class="bg-white shadow rounded-lg">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-lg font-medium text-gray-900">Budget & Schedule</h2>
          </div>
          
          <div class="px-6 py-4 space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="budget" class="block text-sm font-medium text-gray-700">Total Budget ($)</label>
                <input
                  type="number"
                  id="budget"
                  v-model="form.budget"
                  required
                  min="1"
                  class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  placeholder="0.00"
                />
              </div>
              
              <div>
                <label for="dailyBudget" class="block text-sm font-medium text-gray-700">Daily Budget ($)</label>
                <input
                  type="number"
                  id="dailyBudget"
                  v-model="form.dailyBudget"
                  min="1"
                  class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  placeholder="0.00"
                />
              </div>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="startDate" class="block text-sm font-medium text-gray-700">Start Date</label>
                <input
                  type="date"
                  id="startDate"
                  v-model="form.startDate"
                  required
                  class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label for="endDate" class="block text-sm font-medium text-gray-700">End Date</label>
                <input
                  type="date"
                  id="endDate"
                  v-model="form.endDate"
                  class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        </div>
        
        <!-- Targeting -->
        <div class="bg-white shadow rounded-lg">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-lg font-medium text-gray-900">Targeting</h2>
          </div>
          
          <div class="px-6 py-4 space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="ageMin" class="block text-sm font-medium text-gray-700">Age Range</label>
                <div class="flex space-x-2">
                  <input
                    type="number"
                    id="ageMin"
                    v-model="form.targeting.ageMin"
                    min="18"
                    max="65"
                    class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Min"
                  />
                  <span class="mt-1 flex items-center text-gray-500">to</span>
                  <input
                    type="number"
                    v-model="form.targeting.ageMax"
                    min="18"
                    max="65"
                    class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Max"
                  />
                </div>
              </div>
              
              <div>
                <label for="gender" class="block text-sm font-medium text-gray-700">Gender</label>
                <select
                  id="gender"
                  v-model="form.targeting.gender"
                  class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>
            
            <div>
              <label for="locations" class="block text-sm font-medium text-gray-700">Locations</label>
              <input
                type="text"
                id="locations"
                v-model="form.targeting.locations"
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter locations (comma separated)"
              />
            </div>
            
            <div>
              <label for="interests" class="block text-sm font-medium text-gray-700">Interests</label>
              <input
                type="text"
                id="interests"
                v-model="form.targeting.interests"
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter interests (comma separated)"
              />
            </div>
          </div>
        </div>
        
        <!-- Form Actions -->
        <div class="flex justify-end space-x-4">
          <router-link
            to="/campaigns"
            class="bg-gray-300 text-gray-700 px-6 py-2 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            Cancel
          </router-link>
          <button
            type="submit"
            class="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Create Campaign
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const form = ref({
  name: '',
  description: '',
  type: '',
  objective: '',
  budget: null,
  dailyBudget: null,
  startDate: '',
  endDate: '',
  targeting: {
    ageMin: 18,
    ageMax: 65,
    gender: 'all',
    locations: '',
    interests: ''
  }
})

const createCampaign = () => {
  // Here you would send the form data to your API
  // Creating campaign
  
  // Redirect to campaigns list
  router.push('/campaigns')
}

const saveDraft = () => {
  // Save draft
}
</script>

<style scoped>
.campaign-create {
  @apply p-6;
}
</style>


