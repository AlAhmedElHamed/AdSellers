<template>
  <div class="security">
    <div class="security-header">
      <h1 class="text-2xl font-bold text-gray-900">Security Settings</h1>
      <p class="text-gray-600">Manage your account security and authentication</p>
    </div>
    
    <div class="mt-6 space-y-6">
      <!-- Change Password -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Change Password</h2>
        </div>
        
        <div class="px-6 py-4">
          <form class="space-y-4">
            <div>
              <label for="currentPassword" class="block text-sm font-medium text-gray-700">Current Password</label>
              <input
                type="password"
                id="currentPassword"
                v-model="passwordForm.currentPassword"
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div>
              <label for="newPassword" class="block text-sm font-medium text-gray-700">New Password</label>
              <input
                type="password"
                id="newPassword"
                v-model="passwordForm.newPassword"
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div>
              <label for="confirmPassword" class="block text-sm font-medium text-gray-700">Confirm New Password</label>
              <input
                type="password"
                id="confirmPassword"
                v-model="passwordForm.confirmPassword"
                class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div class="flex justify-end">
              <button
                type="submit"
                class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Update Password
              </button>
            </div>
          </form>
        </div>
      </div>
      
      <!-- Two-Factor Authentication -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Two-Factor Authentication</h2>
        </div>
        
        <div class="px-6 py-4">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-medium text-gray-900">Authenticator App</h3>
              <p class="text-sm text-gray-500">Use an authenticator app to generate verification codes</p>
            </div>
            
            <div class="flex items-center space-x-4">
              <span class="text-sm text-gray-500">{{ twoFactorEnabled ? 'Enabled' : 'Disabled' }}</span>
              <button
                @click="toggleTwoFactor"
                :class="[
                  'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
                  twoFactorEnabled ? 'bg-blue-600' : 'bg-gray-200'
                ]"
              >
                <span
                  :class="[
                    'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out',
                    twoFactorEnabled ? 'translate-x-5' : 'translate-x-0'
                  ]"
                />
              </button>
            </div>
          </div>
          
          <div v-if="!twoFactorEnabled" class="mt-4">
            <router-link
              to="/profile/2fa-setup"
              class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Set up Two-Factor Authentication
            </router-link>
          </div>
        </div>
      </div>
      
      <!-- Login Sessions -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-medium text-gray-900">Active Sessions</h2>
        </div>
        
        <div class="px-6 py-4">
          <div class="space-y-4">
            <div v-for="session in sessions" :key="session.id" class="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
              <div class="flex items-center space-x-3">
                <div class="flex-shrink-0">
                  <div class="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                    <svg class="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                    </svg>
                  </div>
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-900">{{ session.device }}</p>
                  <p class="text-xs text-gray-500">{{ session.location }} • {{ session.lastActive }}</p>
                </div>
              </div>
              
              <div class="flex items-center space-x-2">
                <span v-if="session.current" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Current
                </span>
                <button
                  v-else
                  @click="revokeSession(session.id)"
                  class="text-sm text-red-600 hover:text-red-800"
                >
                  Revoke
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const twoFactorEnabled = ref(false)

const sessions = ref([
  {
    id: '1',
    device: 'Chrome on Windows',
    location: 'New York, NY',
    lastActive: '2 minutes ago',
    current: true
  },
  {
    id: '2',
    device: 'Safari on iPhone',
    location: 'New York, NY',
    lastActive: '1 hour ago',
    current: false
  },
  {
    id: '3',
    device: 'Firefox on macOS',
    location: 'San Francisco, CA',
    lastActive: '2 days ago',
    current: false
  }
])

const toggleTwoFactor = () => {
  twoFactorEnabled.value = !twoFactorEnabled.value
}

const revokeSession = (sessionId: string) => {
  sessions.value = sessions.value.filter(session => session.id !== sessionId)
}
</script>

<style scoped>
.security {
  @apply p-6;
}
</style>


