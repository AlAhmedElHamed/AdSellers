<template>
  <div class="modal fade" id="connectAccountModal" tabindex="-1" aria-labelledby="connectAccountModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="connectAccountModalLabel">
            Connect {{ platformName }} Account
          </h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          <div v-if="!isConnecting && !isConnected" class="text-center">
            <!-- Platform Icon and Info -->
            <div class="platform-info mb-4">
              <div class="platform-icon mb-3">
                <i :class="platformIcon" class="fa-3x" :style="{ color: platformColor }"></i>
              </div>
              <h4>{{ platformName }}</h4>
              <p class="text-muted">{{ platformDescription }}</p>
            </div>

            <!-- Connection Benefits -->
            <div class="connection-benefits mb-4">
              <h6>What you can do after connecting:</h6>
              <ul class="list-unstyled">
                <li v-for="benefit in platformBenefits" :key="benefit" class="mb-2">
                  <i class="fas fa-check text-success me-2"></i>
                  {{ benefit }}
                </li>
              </ul>
            </div>

            <!-- Permissions Notice -->
            <div class="permissions-notice mb-4">
              <div class="alert alert-info">
                <h6><i class="fas fa-info-circle me-2"></i>Permissions Required</h6>
                <p class="mb-0">We'll request the following permissions:</p>
                <ul class="list-unstyled mt-2 mb-0">
                  <li v-for="permission in requiredPermissions" :key="permission" class="small">
                    • {{ permission }}
                  </li>
                </ul>
              </div>
            </div>

            <!-- Connect Button -->
            <button class="btn btn-primary btn-lg" @click="initiateConnection">
              <i :class="platformIcon" class="me-2"></i>
              Connect {{ platformName }} Account
            </button>
          </div>

          <!-- Connecting State -->
          <div v-else-if="isConnecting" class="text-center py-5">
            <div class="spinner-border text-primary mb-3" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
            <h5>Connecting to {{ platformName }}...</h5>
            <p class="text-muted">Please complete the authorization in the popup window.</p>
            <button class="btn btn-outline-secondary" @click="cancelConnection">
              Cancel
            </button>
          </div>

          <!-- Connected State -->
          <div v-else-if="isConnected" class="text-center py-4">
            <div class="success-icon mb-3">
              <i class="fas fa-check-circle fa-3x text-success"></i>
            </div>
            <h4 class="text-success">Successfully Connected!</h4>
            <p class="text-muted mb-4">Your {{ platformName }} account has been connected successfully.</p>
            
            <!-- Account Info -->
            <div v-if="connectedAccount" class="connected-account-info">
              <div class="card">
                <div class="card-body">
                  <div class="d-flex align-items-center">
                    <img v-if="connectedAccount.avatar" :src="connectedAccount.avatar" alt="Profile" class="rounded-circle me-3" width="50" height="50">
                    <div class="text-start">
                      <h6 class="mb-1">{{ connectedAccount.name }}</h6>
                      <p class="text-muted mb-0">{{ connectedAccount.username || connectedAccount.email }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Error State -->
          <div v-if="error" class="alert alert-danger mt-3">
            <h6><i class="fas fa-exclamation-triangle me-2"></i>Connection Failed</h6>
            <p class="mb-0">{{ error }}</p>
            <button class="btn btn-outline-danger btn-sm mt-2" @click="retryConnection">
              Try Again
            </button>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
            {{ isConnected ? 'Done' : 'Cancel' }}
          </button>
          <button v-if="isConnected" type="button" class="btn btn-danger" @click="disconnectAccount">
            Disconnect Account
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

interface ConnectedAccount {
  id: string
  name: string
  username?: string
  email?: string
  avatar?: string
}

interface Platform {
  id: string
  name: string
  icon: string
  color: string
  description: string
  benefits: string[]
  permissions: string[]
}

const props = defineProps<{
  platform?: Platform
  isVisible?: boolean
}>()

const emit = defineEmits<{
  connect: [platformId: string]
  disconnect: [platformId: string]
  connectionSuccess: [platformId: string, account: ConnectedAccount]
  connectionError: [platformId: string, error: string]
}>()

const isConnecting = ref(false)
const isConnected = ref(false)
const connectedAccount = ref<ConnectedAccount | null>(null)
const error = ref('')

// Platform configurations
const platformConfigs: Record<string, Platform> = {
  facebook: {
    id: 'facebook',
    name: 'Facebook',
    icon: 'fab fa-facebook-f',
    color: '#1877F2',
    description: 'Connect your Facebook account to manage ads and pages',
    benefits: [
      'Create and manage Facebook ad campaigns',
      'Access Facebook Pages insights',
      'Sync lead forms with Facebook Lead Ads',
      'Track conversions and ROI'
    ],
    permissions: [
      'Manage your Facebook Pages',
      'Create and manage ads',
      'Access insights and analytics',
      'Read lead information'
    ]
  },
  google: {
    id: 'google',
    name: 'Google Ads',
    icon: 'fab fa-google',
    color: '#4285F4',
    description: 'Connect your Google Ads account for campaign management',
    benefits: [
      'Create and manage Google Ads campaigns',
      'Access Google Analytics data',
      'Sync conversion tracking',
      'Import keyword performance data'
    ],
    permissions: [
      'Manage your Google Ads campaigns',
      'View Google Analytics data',
      'Access conversion tracking',
      'Read account information'
    ]
  },
  linkedin: {
    id: 'linkedin',
    name: 'LinkedIn',
    icon: 'fab fa-linkedin-in',
    color: '#0A66C2',
    description: 'Connect your LinkedIn account for B2B lead generation',
    benefits: [
      'Create LinkedIn ad campaigns',
      'Access LinkedIn Lead Gen Forms',
      'Sync professional lead data',
      'Track B2B conversion metrics'
    ],
    permissions: [
      'Manage your LinkedIn ad accounts',
      'Access Lead Gen Forms',
      'Read profile information',
      'View campaign analytics'
    ]
  },
  twitter: {
    id: 'twitter',
    name: 'Twitter',
    icon: 'fab fa-twitter',
    color: '#1DA1F2',
    description: 'Connect your Twitter account for social media campaigns',
    benefits: [
      'Create Twitter ad campaigns',
      'Access Twitter Analytics',
      'Sync social engagement data',
      'Track social media ROI'
    ],
    permissions: [
      'Manage your Twitter ads',
      'Access analytics data',
      'Read account information',
      'View engagement metrics'
    ]
  }
}

const currentPlatform = computed(() => {
  return props.platform || platformConfigs.facebook
})

const platformName = computed(() => currentPlatform.value.name)
const platformIcon = computed(() => currentPlatform.value.icon)
const platformColor = computed(() => currentPlatform.value.color)
const platformDescription = computed(() => currentPlatform.value.description)
const platformBenefits = computed(() => currentPlatform.value.benefits)
const requiredPermissions = computed(() => currentPlatform.value.permissions)

// Watch for platform changes to reset state
watch(() => props.platform, () => {
  resetState()
})

const initiateConnection = async () => {
  isConnecting.value = true
  error.value = ''
  
  try {
    // Simulate OAuth flow
    emit('connect', currentPlatform.value.id)
    
    // Simulate connection process
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Simulate successful connection
    const mockAccount: ConnectedAccount = {
      id: '123456789',
      name: 'John Doe',
      username: '@johndoe',
      email: 'john@example.com',
      avatar: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 50 50"%3E%3Crect width="50" height="50" fill="%236c757d"/%3E%3Ctext x="25" y="30" text-anchor="middle" fill="white" font-family="Arial" font-size="20"%3E?%3C/text%3E%3C/svg%3E'
    }
    
    connectedAccount.value = mockAccount
    isConnected.value = true
    isConnecting.value = false
    
    emit('connectionSuccess', currentPlatform.value.id, mockAccount)
  } catch (err) {
    isConnecting.value = false
    error.value = 'Failed to connect to ' + platformName.value + '. Please try again.'
    emit('connectionError', currentPlatform.value.id, error.value)
  }
}

const cancelConnection = () => {
  isConnecting.value = false
}

const retryConnection = () => {
  error.value = ''
  initiateConnection()
}

const disconnectAccount = () => {
  isConnected.value = false
  connectedAccount.value = null
  emit('disconnect', currentPlatform.value.id)
}

const resetState = () => {
  isConnecting.value = false
  isConnected.value = false
  connectedAccount.value = null
  error.value = ''
}
</script>

<style scoped>
.platform-icon {
  display: flex;
  justify-content: center;
  align-items: center;
}

.connection-benefits ul {
  text-align: left;
  display: inline-block;
}

.permissions-notice .alert {
  text-align: left;
}

.connected-account-info {
  max-width: 300px;
  margin: 0 auto;
}

.success-icon {
  animation: bounceIn 0.6s ease-out;
}

@keyframes bounceIn {
  0% {
    transform: scale(0.3);
    opacity: 0;
  }
  50% {
    transform: scale(1.05);
  }
  70% {
    transform: scale(0.9);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.spinner-border {
  width: 3rem;
  height: 3rem;
}

.card {
  border: 1px solid #e3e6f0;
  border-radius: 0.35rem;
}

.btn-lg {
  padding: 0.75rem 2rem;
  font-size: 1.1rem;
}
</style>


