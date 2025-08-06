<template>
  <div class="settings">
    <div class="settings-header">
      <h1 class="text-2xl font-bold text-gray-900">Settings</h1>
      <p class="text-gray-600">Manage your application settings and preferences</p>
    </div>
    
    <div class="mt-6 space-y-6">
      <!-- General Settings -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">General Settings</h2>
        </div>
        
        <div class="px-6 py-4 space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">Application Name</label>
            <input 
              v-model="settings.appName" 
              type="text" 
              class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
            >
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700">Default Language</label>
            <select 
              v-model="settings.language" 
              class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700">Timezone</label>
            <select 
              v-model="settings.timezone" 
              class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="UTC">UTC</option>
              <option value="America/New_York">Eastern Time</option>
              <option value="America/Chicago">Central Time</option>
              <option value="America/Denver">Mountain Time</option>
              <option value="America/Los_Angeles">Pacific Time</option>
            </select>
          </div>
        </div>
      </div>
      
      <!-- Notification Settings -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Notification Settings</h2>
        </div>
        
        <div class="px-6 py-4 space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <label class="text-sm font-medium text-gray-700">Email Notifications</label>
              <p class="text-sm text-gray-500">Receive notifications via email</p>
            </div>
            <input 
              v-model="settings.emailNotifications" 
              type="checkbox" 
              class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            >
          </div>
          
          <div class="flex items-center justify-between">
            <div>
              <label class="text-sm font-medium text-gray-700">Push Notifications</label>
              <p class="text-sm text-gray-500">Receive push notifications in browser</p>
            </div>
            <input 
              v-model="settings.pushNotifications" 
              type="checkbox" 
              class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            >
          </div>
          
          <div class="flex items-center justify-between">
            <div>
              <label class="text-sm font-medium text-gray-700">SMS Notifications</label>
              <p class="text-sm text-gray-500">Receive notifications via SMS</p>
            </div>
            <input 
              v-model="settings.smsNotifications" 
              type="checkbox" 
              class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            >
          </div>
        </div>
      </div>
      
      <!-- Security Settings -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Security Settings</h2>
        </div>
        
        <div class="px-6 py-4 space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <label class="text-sm font-medium text-gray-700">Two-Factor Authentication</label>
              <p class="text-sm text-gray-500">Add an extra layer of security to your account</p>
            </div>
            <input 
              v-model="settings.twoFactorAuth" 
              type="checkbox" 
              class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            >
          </div>
          
          <div class="flex items-center justify-between">
            <div>
              <label class="text-sm font-medium text-gray-700">Session Timeout</label>
              <p class="text-sm text-gray-500">Automatically log out after inactivity</p>
            </div>
            <select 
              v-model="settings.sessionTimeout" 
              class="w-32 border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="60">1 hour</option>
              <option value="120">2 hours</option>
              <option value="0">Never</option>
            </select>
          </div>
        </div>
      </div>
      
      <!-- API Settings -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">API Settings</h2>
        </div>
        
        <div class="px-6 py-4 space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">API Base URL</label>
            <input 
              v-model="settings.apiBaseUrl" 
              type="url" 
              class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
            >
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700">API Timeout (seconds)</label>
            <input 
              v-model="settings.apiTimeout" 
              type="number" 
              min="5" 
              max="300" 
              class="mt-1 block w-32 border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
            >
          </div>
          
          <div class="flex items-center justify-between">
            <div>
              <label class="text-sm font-medium text-gray-700">Enable API Logging</label>
              <p class="text-sm text-gray-500">Log API requests for debugging</p>
            </div>
            <input 
              v-model="settings.apiLogging" 
              type="checkbox" 
              class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            >
          </div>
        </div>
      </div>
      
      <!-- Save Button -->
      <div class="flex justify-end">
        <button 
          @click="saveSettings" 
          class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          Save Settings
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'

// Settings data
const settings = reactive({
  appName: 'AdSellers Platform',
  language: 'en',
  timezone: 'UTC',
  emailNotifications: true,
  pushNotifications: true,
  smsNotifications: false,
  twoFactorAuth: false,
  sessionTimeout: '60',
  apiBaseUrl: 'https://api.adsellers.com',
  apiTimeout: 30,
  apiLogging: false
})

const saveSettings = () => {
  // TODO: Implement API call to save settings
  console.log('Saving settings:', settings)
  // Show success message
  alert('Settings saved successfully!')
}
</script>

<style scoped>
.settings {
  padding: 24px;
  max-width: 800px;
  margin: 0 auto;
}

.settings-header {
  margin-bottom: 24px;
}
</style>