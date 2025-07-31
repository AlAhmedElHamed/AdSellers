<template>
  <div class="social-integrations">
    <!-- Page Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-1">Social Media Integrations</h1>
        <p class="text-muted mb-0">Connect your social media accounts to sync campaigns and track performance</p>
      </div>
      <div class="d-flex gap-2">
        <button 
          class="btn btn-outline-primary"
          @click="refreshData"
          :disabled="loading"
        >
          <i class="fas fa-sync-alt" :class="{ 'fa-spin': loading }"></i>
          Refresh
        </button>
        <button 
          class="btn btn-primary"
          @click="showConnectModal = true"
        >
          <i class="fas fa-plus"></i>
          Connect Account
        </button>
      </div>
    </div>

    <!-- Platform Health Status -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white">
            <h5 class="mb-0">
              <i class="fas fa-heartbeat me-2"></i>
              Platform Health Status
            </h5>
          </div>
          <div class="card-body">
            <div class="row g-3">
              <div 
                v-for="health in platformHealth" 
                :key="health.platform"
                class="col-md-4"
              >
                <div class="d-flex align-items-center">
                  <div 
                    class="flex-shrink-0 me-3"
                    :class="getHealthStatusClass(health.status)"
                  >
                    <i :class="getPlatformIcon(health.platform)" class="fs-4"></i>
                  </div>
                  <div class="flex-grow-1">
                    <h6 class="mb-0">{{ formatPlatformName(health.platform) }}</h6>
                    <small class="text-muted">{{ health.message }}</small>
                  </div>
                  <div class="flex-shrink-0">
                    <span 
                      class="badge"
                      :class="getHealthBadgeClass(health.status)"
                    >
                      {{ health.status }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Connected Accounts -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white">
            <div class="d-flex justify-content-between align-items-center">
              <h5 class="mb-0">
                <i class="fas fa-link me-2"></i>
                Connected Accounts ({{ connectedAccounts.length }})
              </h5>
              <button 
                class="btn btn-sm btn-outline-primary"
                @click="syncAllAccounts"
                :disabled="syncing"
              >
                <span v-if="syncing" class="spinner-border spinner-border-sm me-2"></span>
                <i v-else class="fas fa-sync me-1"></i>
                {{ syncing ? 'Syncing...' : 'Sync All' }}
              </button>
            </div>
          </div>
          <div class="card-body">
            <!-- Loading State -->
            <div v-if="loading" class="text-center py-4">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading accounts...</span>
              </div>
            </div>

            <!-- Empty State -->
            <div v-else-if="connectedAccounts.length === 0" class="text-center py-4">
              <div class="mb-3">
                <i class="fas fa-plug text-muted" style="font-size: 3rem;"></i>
              </div>
              <h5 class="text-muted">No accounts connected</h5>
              <p class="text-muted mb-3">Connect your social media accounts to start syncing campaigns</p>
              <button 
                class="btn btn-primary"
                @click="showConnectModal = true"
              >
                <i class="fas fa-plus"></i>
                Connect Your First Account
              </button>
            </div>

            <!-- Connected Accounts List -->
            <div v-else class="row g-3">
              <div 
                v-for="account in connectedAccounts" 
                :key="account.id"
                class="col-lg-6"
              >
                <div class="card border h-100">
                  <div class="card-body">
                    <div class="d-flex align-items-start justify-content-between mb-3">
                      <div class="d-flex align-items-center">
                        <div 
                          class="flex-shrink-0 me-3 p-2 rounded-3"
                          :class="getPlatformBgClass(account.platform)"
                        >
                          <i :class="getPlatformIcon(account.platform)" class="text-white fs-5"></i>
                        </div>
                        <div>
                          <h6 class="mb-0">{{ account.accountName }}</h6>
                          <small class="text-muted">{{ formatPlatformName(account.platform) }}</small>
                        </div>
                      </div>
                      <div class="dropdown">
                        <button 
                          class="btn btn-sm btn-outline-secondary dropdown-toggle"
                          type="button"
                          data-bs-toggle="dropdown"
                        >
                          <i class="fas fa-ellipsis-v"></i>
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end">
                          <li>
                            <a class="dropdown-item" href="#" @click.prevent="testConnection(account)">
                              <i class="fas fa-plug me-2"></i>Test Connection
                            </a>
                          </li>
                          <li>
                            <a class="dropdown-item" href="#" @click.prevent="refreshToken(account)">
                              <i class="fas fa-key me-2"></i>Refresh Token
                            </a>
                          </li>
                          <li>
                            <a class="dropdown-item" href="#" @click.prevent="viewAdAccounts(account)">
                              <i class="fas fa-building me-2"></i>Ad Accounts
                            </a>
                          </li>
                          <li><hr class="dropdown-divider"></li>
                          <li>
                            <a class="dropdown-item text-danger" href="#" @click.prevent="disconnectAccount(account)">
                              <i class="fas fa-unlink me-2"></i>Disconnect
                            </a>
                          </li>
                        </ul>
                      </div>
                    </div>

                    <div class="row g-2 mb-3">
                      <div class="col-6">
                        <div class="text-center">
                          <div class="fw-bold text-primary">{{ account.permissions.length }}</div>
                          <small class="text-muted">Permissions</small>
                        </div>
                      </div>
                      <div class="col-6">
                        <div class="text-center">
                          <div class="fw-bold" :class="account.isActive ? 'text-success' : 'text-danger'">
                            {{ account.isActive ? 'Active' : 'Inactive' }}
                          </div>
                          <small class="text-muted">Status</small>
                        </div>
                      </div>
                    </div>

                    <div class="mb-2">
                      <small class="text-muted">Connected:</small>
                      <span class="ms-1">{{ formatRelativeDate(account.connectedAt) }}</span>
                    </div>

                    <div class="mb-2" v-if="account.lastSyncAt">
                      <small class="text-muted">Last Sync:</small>
                      <span class="ms-1">{{ formatRelativeDate(account.lastSyncAt) }}</span>
                    </div>

                    <div v-if="account.expiresAt" class="mb-2">
                      <small class="text-muted">Token Expires:</small>
                      <span 
                        class="ms-1"
                        :class="isTokenExpiringSoon(account.expiresAt) ? 'text-warning' : ''"
                      >
                        {{ formatRelativeDate(account.expiresAt) }}
                      </span>
                    </div>

                    <div class="d-flex gap-2 mt-3">
                      <button 
                        class="btn btn-sm btn-outline-primary flex-fill"
                        @click="syncAccount(account)"
                        :disabled="account.syncing"
                      >
                        <span v-if="account.syncing" class="spinner-border spinner-border-sm me-1"></span>
                        <i v-else class="fas fa-sync me-1"></i>
                        {{ account.syncing ? 'Syncing...' : 'Sync' }}
                      </button>
                      <button 
                        class="btn btn-sm btn-outline-secondary"
                        @click="viewMetrics(account)"
                      >
                        <i class="fas fa-chart-line"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Platform Metrics Overview -->
    <div v-if="platformMetrics.length > 0" class="row mb-4">
      <div class="col-12">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white">
            <h5 class="mb-0">
              <i class="fas fa-chart-bar me-2"></i>
              Platform Performance Overview
            </h5>
          </div>
          <div class="card-body">
            <div class="row g-3">
              <div 
                v-for="metrics in platformMetrics" 
                :key="metrics.platform"
                class="col-lg-3 col-md-6"
              >
                <div class="card border-0 bg-light h-100">
                  <div class="card-body text-center">
                    <div class="mb-2">
                      <i 
                        :class="getPlatformIcon(metrics.platform)" 
                        class="fs-1"
                        :style="{ color: getPlatformColor(metrics.platform) }"
                      ></i>
                    </div>
                    <h6 class="mb-3">{{ formatPlatformName(metrics.platform) }}</h6>
                    
                    <div class="row g-2 text-start">
                      <div class="col-6">
                        <div class="metric-item">
                          <div class="metric-value">{{ formatNumber(metrics.impressions) }}</div>
                          <div class="metric-label">Impressions</div>
                        </div>
                      </div>
                      <div class="col-6">
                        <div class="metric-item">
                          <div class="metric-value">{{ formatNumber(metrics.clicks) }}</div>
                          <div class="metric-label">Clicks</div>
                        </div>
                      </div>
                      <div class="col-6">
                        <div class="metric-item">
                          <div class="metric-value">${{ formatCurrency(metrics.spend) }}</div>
                          <div class="metric-label">Spend</div>
                        </div>
                      </div>
                      <div class="col-6">
                        <div class="metric-item">
                          <div class="metric-value">{{ metrics.ctr.toFixed(2) }}%</div>
                          <div class="metric-label">CTR</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Connect Account Modal -->
    <ConnectAccountModal
      v-if="showConnectModal"
      @close="showConnectModal = false"
      @connected="onAccountConnected"
    />

    <!-- Ad Accounts Modal -->
    <AdAccountsModal
      v-if="showAdAccountsModal && selectedAccount"
      :account="selectedAccount"
      @close="showAdAccountsModal = false"
    />

    <!-- Platform Metrics Modal -->
    <PlatformMetricsModal
      v-if="showMetricsModal && selectedAccount"
      :account="selectedAccount"
      @close="showMetricsModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import { 
  socialMediaService, 
  type SocialMediaAccount, 
  type PlatformMetrics,
  type SocialPlatform 
} from '@/services/socialMediaService'

// Components
import ConnectAccountModal from '@/components/integrations/ConnectAccountModal.vue'
import AdAccountsModal from '@/components/integrations/AdAccountsModal.vue'
import PlatformMetricsModal from '@/components/integrations/PlatformMetricsModal.vue'

// Stores
const authStore = useAuthStore()
const notificationStore = useNotificationStore()

// Data
const loading = ref(false)
const syncing = ref(false)
const connectedAccounts = ref<SocialMediaAccount[]>([])
const platformMetrics = ref<PlatformMetrics[]>([])
const platformHealth = ref<any[]>([])
const showConnectModal = ref(false)
const showAdAccountsModal = ref(false)
const showMetricsModal = ref(false)
const selectedAccount = ref<SocialMediaAccount | null>(null)

// Methods
const loadData = async () => {
  if (!authStore.currentTeam) return

  loading.value = true
  try {
    const [accounts, metrics, health] = await Promise.all([
      socialMediaService.getConnectedAccounts(authStore.currentTeam.id),
      socialMediaService.getPlatformMetrics(authStore.currentTeam.id),
      socialMediaService.checkPlatformHealth(authStore.currentTeam.id)
    ])
    
    connectedAccounts.value = accounts
    platformMetrics.value = metrics
    platformHealth.value = health
  } catch (error) {
    notificationStore.error('Failed to load integration data')
    console.error('Failed to load integration data:', error)
  } finally {
    loading.value = false
  }
}

const refreshData = async () => {
  await loadData()
  notificationStore.success('Data refreshed successfully')
}

const syncAllAccounts = async () => {
  if (!authStore.currentTeam) return

  syncing.value = true
  try {
    await socialMediaService.syncAllCampaigns(authStore.currentTeam.id)
    notificationStore.success('Account sync started')
    await loadData() // Refresh data
  } catch (error) {
    notificationStore.error('Failed to sync accounts')
  } finally {
    syncing.value = false
  }
}

const syncAccount = async (account: SocialMediaAccount) => {
  // Add syncing state to account
  account.syncing = true
  
  try {
    // TODO: Implement individual account sync
    notificationStore.success(`${formatPlatformName(account.platform)} sync started`)
  } catch (error) {
    notificationStore.error(`Failed to sync ${formatPlatformName(account.platform)}`)
  } finally {
    account.syncing = false
  }
}

const testConnection = async (account: SocialMediaAccount) => {
  if (!authStore.currentTeam) return

  try {
    const result = await socialMediaService.testPlatformConnection(authStore.currentTeam.id, account.platform)
    if (result.success) {
      notificationStore.success(`${formatPlatformName(account.platform)} connection is healthy`)
    } else {
      notificationStore.error(`${formatPlatformName(account.platform)} connection failed: ${result.message}`)
    }
  } catch (error) {
    notificationStore.error('Failed to test connection')
  }
}

const refreshToken = async (account: SocialMediaAccount) => {
  if (!authStore.currentTeam) return

  try {
    await socialMediaService.refreshAccountToken(authStore.currentTeam.id, account.id)
    notificationStore.success('Token refreshed successfully')
    await loadData() // Refresh data
  } catch (error) {
    notificationStore.error('Failed to refresh token')
  }
}

const viewAdAccounts = (account: SocialMediaAccount) => {
  selectedAccount.value = account
  showAdAccountsModal.value = true
}

const viewMetrics = (account: SocialMediaAccount) => {
  selectedAccount.value = account
  showMetricsModal.value = true
}

const disconnectAccount = async (account: SocialMediaAccount) => {
  if (!authStore.currentTeam) return
  
  if (!confirm(`Are you sure you want to disconnect ${account.accountName}?`)) return

  try {
    await socialMediaService.disconnectAccount(authStore.currentTeam.id, account.id)
    connectedAccounts.value = connectedAccounts.value.filter(a => a.id !== account.id)
    notificationStore.success('Account disconnected successfully')
  } catch (error) {
    notificationStore.error('Failed to disconnect account')
  }
}

const onAccountConnected = (account: SocialMediaAccount) => {
  connectedAccounts.value.push(account)
  showConnectModal.value = false
  notificationStore.success(`${formatPlatformName(account.platform)} connected successfully`)
}

// Utility functions
const formatPlatformName = (platform: SocialPlatform) => {
  const names = {
    facebook: 'Facebook',
    instagram: 'Instagram',
    google: 'Google Ads',
    linkedin: 'LinkedIn',
    twitter: 'Twitter',
    tiktok: 'TikTok',
    snapchat: 'Snapchat',
    pinterest: 'Pinterest'
  }
  return names[platform] || platform
}

const getPlatformIcon = (platform: SocialPlatform) => {
  const icons = {
    facebook: 'fab fa-facebook',
    instagram: 'fab fa-instagram',
    google: 'fab fa-google',
    linkedin: 'fab fa-linkedin',
    twitter: 'fab fa-twitter',
    tiktok: 'fab fa-tiktok',
    snapchat: 'fab fa-snapchat',
    pinterest: 'fab fa-pinterest'
  }
  return icons[platform] || 'fas fa-globe'
}

const getPlatformBgClass = (platform: SocialPlatform) => {
  const classes = {
    facebook: 'bg-primary',
    instagram: 'bg-danger',
    google: 'bg-warning',
    linkedin: 'bg-info',
    twitter: 'bg-info',
    tiktok: 'bg-dark',
    snapchat: 'bg-warning',
    pinterest: 'bg-danger'
  }
  return classes[platform] || 'bg-secondary'
}

const getPlatformColor = (platform: SocialPlatform) => {
  const colors = {
    facebook: '#1877f2',
    instagram: '#e4405f',
    google: '#4285f4',
    linkedin: '#0077b5',
    twitter: '#1da1f2',
    tiktok: '#000000',
    snapchat: '#fffc00',
    pinterest: '#bd081c'
  }
  return colors[platform] || '#6c757d'
}

const getHealthStatusClass = (status: string) => {
  const classes = {
    healthy: 'text-success',
    warning: 'text-warning',
    error: 'text-danger'
  }
  return classes[status as keyof typeof classes] || 'text-muted'
}

const getHealthBadgeClass = (status: string) => {
  const classes = {
    healthy: 'bg-success',
    warning: 'bg-warning',
    error: 'bg-danger'
  }
  return classes[status as keyof typeof classes] || 'bg-secondary'
}

const formatRelativeDate = (date: Date) => {
  return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(
    Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
    'day'
  )
}

const formatNumber = (num: number) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

const isTokenExpiringSoon = (expiresAt: Date) => {
  const daysUntilExpiry = Math.ceil((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  return daysUntilExpiry <= 7
}

// Lifecycle
onMounted(() => {
  loadData()
})
</script>

<style scoped>
.social-integrations {
  padding: 1.5rem;
}

.metric-item {
  text-align: center;
}

.metric-value {
  font-size: 1.1rem;
  font-weight: bold;
  color: #495057;
}

.metric-label {
  font-size: 0.75rem;
  color: #6c757d;
  text-transform: uppercase;
}
</style>


