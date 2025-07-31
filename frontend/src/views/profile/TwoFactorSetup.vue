<template>
  <div class="two-factor-setup">
    <div class="setup-header">
      <h1 class="text-2xl font-bold text-gray-900">Two-Factor Authentication Setup</h1>
      <p class="text-gray-600">Secure your account with two-factor authentication</p>
    </div>
    
    <div class="mt-6">
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4">
          <div v-if="step === 1" class="space-y-6">
            <div class="text-center">
              <h2 class="text-lg font-medium text-gray-900 mb-4">Step 1: Install an Authenticator App</h2>
              <p class="text-sm text-gray-600 mb-6">
                Download and install an authenticator app on your mobile device. We recommend:
              </p>
              
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div class="border rounded-lg p-4">
                  <h3 class="font-medium text-gray-900">Google Authenticator</h3>
                  <p class="text-xs text-gray-500 mt-1">iOS & Android</p>
                </div>
                <div class="border rounded-lg p-4">
                  <h3 class="font-medium text-gray-900">Authy</h3>
                  <p class="text-xs text-gray-500 mt-1">iOS & Android</p>
                </div>
                <div class="border rounded-lg p-4">
                  <h3 class="font-medium text-gray-900">Microsoft Authenticator</h3>
                  <p class="text-xs text-gray-500 mt-1">iOS & Android</p>
                </div>
              </div>
              
              <button
                @click="nextStep"
                class="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                I've installed an app
              </button>
            </div>
          </div>
          
          <div v-else-if="step === 2" class="space-y-6">
            <div class="text-center">
              <h2 class="text-lg font-medium text-gray-900 mb-4">Step 2: Scan QR Code</h2>
              <p class="text-sm text-gray-600 mb-6">
                Open your authenticator app and scan this QR code:
              </p>
              
              <div class="flex justify-center mb-6">
                <div class="w-48 h-48 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                  <div class="text-center">
                    <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"></path>
                    </svg>
                    <p class="text-sm text-gray-500 mt-2">QR Code</p>
                  </div>
                </div>
              </div>
              
              <div class="bg-gray-50 rounded-lg p-4 mb-6">
                <p class="text-sm text-gray-600 mb-2">Can't scan? Enter this code manually:</p>
                <code class="text-sm font-mono bg-white px-2 py-1 rounded border">{{ secretKey }}</code>
              </div>
              
              <button
                @click="nextStep"
                class="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                I've added the account
              </button>
            </div>
          </div>
          
          <div v-else-if="step === 3" class="space-y-6">
            <div class="text-center">
              <h2 class="text-lg font-medium text-gray-900 mb-4">Step 3: Verify Setup</h2>
              <p class="text-sm text-gray-600 mb-6">
                Enter the 6-digit code from your authenticator app to verify the setup:
              </p>
              
              <div class="max-w-xs mx-auto mb-6">
                <input
                  type="text"
                  v-model="verificationCode"
                  placeholder="000000"
                  maxlength="6"
                  class="text-center text-2xl font-mono w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div class="space-x-4">
                <button
                  @click="previousStep"
                  class="bg-gray-300 text-gray-700 px-6 py-2 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Back
                </button>
                <button
                  @click="completeTwoFactorSetup"
                  :disabled="verificationCode.length !== 6"
                  class="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Verify & Enable
                </button>
              </div>
            </div>
          </div>
          
          <div v-else-if="step === 4" class="space-y-6">
            <div class="text-center">
              <div class="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
              
              <h2 class="text-lg font-medium text-gray-900 mb-4">Two-Factor Authentication Enabled!</h2>
              <p class="text-sm text-gray-600 mb-6">
                Your account is now protected with two-factor authentication. Save these backup codes in a safe place:
              </p>
              
              <div class="bg-gray-50 rounded-lg p-4 mb-6">
                <div class="grid grid-cols-2 gap-2 text-sm font-mono">
                  <div v-for="code in backupCodes" :key="code" class="bg-white px-2 py-1 rounded border text-center">
                    {{ code }}
                  </div>
                </div>
              </div>
              
              <div class="space-x-4">
                <button
                  @click="downloadBackupCodes"
                  class="bg-gray-600 text-white px-6 py-2 rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Download Codes
                </button>
                <router-link
                  to="/profile/security"
                  class="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 inline-block"
                >
                  Done
                </router-link>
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
import { useRouter } from 'vue-router'

const router = useRouter()
const step = ref(1)
const verificationCode = ref('')
const secretKey = ref('JBSWY3DPEHPK3PXP')
const backupCodes = ref([
  '12345678',
  '87654321',
  '11223344',
  '44332211',
  '55667788',
  '88776655',
  '99001122',
  '22110099'
])

const nextStep = () => {
  step.value++
}

const previousStep = () => {
  step.value--
}

const completeTwoFactorSetup = () => {
  // Here you would verify the code with the backend
  step.value = 4
}

const downloadBackupCodes = () => {
  const content = backupCodes.value.join('\n')
  const blob = new Blob([content], { type: 'text/plain' })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'adsellers-backup-codes.txt'
  a.click()
  window.URL.revokeObjectURL(url)
}
</script>

<style scoped>
.two-factor-setup {
  @apply p-6;
}
</style>


