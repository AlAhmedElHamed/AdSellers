<template>
  <div class="integration-management">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2 class="mb-1">{{ $t('integrations.integrationManagement') }}</h2>
        <p class="text-muted mb-0">{{ $t('integrations.manageThirdPartyIntegrations') }}</p>
      </div>
      <CoreUIFormButton
        variant="outline-secondary"
        @click="refreshData"
        :disabled="isLoading"
        :loading="isLoading"
        icon="ti ti-refresh"
      >
        {{ $t('common.refresh') }}
      </CoreUIFormButton>
    </div>

    <!-- Integration Categories -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">
              <i class="ti ti-apps text-primary me-2"></i>
              {{ $t('integrations.availableIntegrations') }}
            </h5>
          </div>
          <div class="card-body">
            <div class="row">
              <!-- CRM Integrations -->
              <div class="col-md-6 col-lg-4 mb-4">
                <div class="integration-category">
                  <div class="category-header">
                    <i class="ti ti-users-gear text-primary fa-2x mb-3"></i>
                    <h6>{{ $t('integrations.crm') }}</h6>
                  </div>
                  <div class="integration-providers">
                    <div v-for="provider in crmProviders" :key="provider.id" class="provider-item">
                      <div class="d-flex align-items-center justify-content-between">
                        <div class="d-flex align-items-center">
                          <i :class="provider.icon" class="me-2"></i>
                          <span>{{ provider.name }}</span>
                        </div>
                        <CoreUIFormButton
                          size="small"
                          :variant="isIntegrationActive(provider.id) ? 'success' : 'outline-primary'"
                          @click="toggleIntegration(provider)"
                        >
                          {{ isIntegrationActive(provider.id) ? $t('common.connected') : $t('common.connect') }}
                        </CoreUIFormButton>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Email Marketing -->
              <div class="col-md-6 col-lg-4 mb-4">
                <div class="integration-category">
                  <div class="category-header">
                    <i class="ti ti-mail text-success fa-2x mb-3"></i>
                    <h6>{{ $t('integrations.emailMarketing') }}</h6>
                  </div>
                  <div class="integration-providers">
                    <div v-for="provider in emailProviders" :key="provider.id" class="provider-item">
                      <div class="d-flex align-items-center justify-content-between">
                        <div class="d-flex align-items-center">
                          <i :class="provider.icon" class="me-2"></i>
                          <span>{{ provider.name }}</span>
                        </div>
                        <CoreUIFormButton
                          size="small"
                          :variant="isIntegrationActive(provider.id) ? 'success' : 'outline-primary'"
                          @click="toggleIntegration(provider)"
                        >
                          {{ isIntegrationActive(provider.id) ? $t('common.connected') : $t('common.connect') }}
                        </CoreUIFormButton>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Analytics -->
              <div class="col-md-6 col-lg-4 mb-4">
                <div class="integration-category">
                  <div class="category-header">
                    <i class="ti ti-chart-bar text-info fa-2x mb-3"></i>
                    <h6>{{ $t('integrations.analytics') }}</h6>
                  </div>
                  <div class="integration-providers">
                    <div v-for="provider in analyticsProviders" :key="provider.id" class="provider-item">
                      <div class="d-flex align-items-center justify-content-between">
                        <div class="d-flex align-items-center">
                          <i :class="provider.icon" class="me-2"></i>
                          <span>{{ provider.name }}</span>
                        </div>
                        <CoreUIFormButton
                          size="small"
                          :variant="isIntegrationActive(provider.id) ? 'success' : 'outline-primary'"
                          @click="toggleIntegration(provider)"
                        >
                          {{ isIntegrationActive(provider.id) ? $t('common.connected') : $t('common.connect') }}
                        </CoreUIFormButton>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Payment Gateways -->
              <div class="col-md-6 col-lg-4 mb-4">
                <div class="integration-category">
                  <div class="category-header">
                    <i class="ti ti-credit-card text-warning fa-2x mb-3"></i>
                    <h6>{{ $t('integrations.paymentGateways') }}</h6>
                  </div>
                  <div class="integration-providers">
                    <div v-for="provider in paymentProviders" :key="provider.id" class="provider-item">
                      <div class="d-flex align-items-center justify-content-between">
                        <div class="d-flex align-items-center">
                          <i :class="provider.icon" class="me-2"></i>
                          <span>{{ provider.name }}</span>
                        </div>
                        <CoreUIFormButton
                          size="small"
                          :variant="isIntegrationActive(provider.id) ? 'success' : 'outline-primary'"
                          @click="toggleIntegration(provider)"
                        >
                          {{ isIntegrationActive(provider.id) ? $t('common.connected') : $t('common.connect') }}
                        </CoreUIFormButton>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Social Media -->
              <div class="col-md-6 col-lg-4 mb-4">
                <div class="integration-category">
                  <div class="category-header">
                    <i class="ti ti-share text-danger fa-2x mb-3"></i>
                    <h6>{{ $t('integrations.socialMedia') }}</h6>
                  </div>
                  <div class="integration-providers">
                    <div v-for="provider in socialProviders" :key="provider.id" class="provider-item">
                      <div class="d-flex align-items-center justify-content-between">
                        <div class="d-flex align-items-center">
                          <i :class="provider.icon" class="me-2"></i>
                          <span>{{ provider.name }}</span>
                        </div>
                        <CoreUIFormButton
                          size="small"
                          :variant="isIntegrationActive(provider.id) ? 'success' : 'outline-primary'"
                          @click="toggleIntegration(provider)"
                        >
                          {{ isIntegrationActive(provider.id) ? $t('common.connected') : $t('common.connect') }}
                        </CoreUIFormButton>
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

    <!-- Active Integrations -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="mb-0">
              <i class="ti ti-plug text-primary me-2"></i>
              {{ $t('integrations.activeIntegrations') }}
            </h5>
            <span class="badge bg-primary">{{ activeIntegrations.length }}</span>
          </div>
          <div class="card-body">
            <div v-if="activeIntegrations.length === 0" class="text-center py-4">
              <i class="ti ti-plug fa-3x text-muted mb-3"></i>
              <p class="text-muted">{{ $t('integrations.noActiveIntegrations') }}</p>
            </div>
            <div v-else class="row">
              <div v-for="integration in activeIntegrations" :key="integration.id" class="col-md-6 col-lg-4 mb-3">
                <div class="integration-card">
                  <div class="integration-header">
                    <div class="d-flex align-items-center">
                      <div class="integration-status me-3">
                        <i class="fas fa-circle" :class="getStatusClass(integration)"></i>
                      </div>
                      <div class="flex-grow-1">
                        <h6 class="mb-1">{{ integration.name }}</h6>
                        <small class="text-muted">{{ integration.provider }}</small>
                      </div>
                      <div class="integration-actions">
                        <div class="dropdown">
                          <CoreUIFormButton
                            variant="outline-secondary"
                            size="small"
                            class="dropdown-toggle"
                            data-bs-toggle="dropdown"
                            icon="ti ti-dots-vertical"
                          />
                          <ul class="dropdown-menu">
                            <li>
                              <a class="dropdown-item" href="#" @click.prevent="testIntegration(integration.id)">
                                <i class="ti ti-flask me-2"></i>
                                {{ $t('common.test') }}
                              </a>
                            </li>
                            <li>
                              <a class="dropdown-item" href="#" @click.prevent="syncIntegration(integration.id)">
                                <i class="ti ti-refresh me-2"></i>
                                {{ $t('integrations.sync') }}
                              </a>
                            </li>
                            <li>
                              <a class="dropdown-item" href="#" @click.prevent="configureIntegration(integration)">
                                <i class="ti ti-settings me-2"></i>
                                {{ $t('common.configure') }}
                              </a>
                            </li>
                            <li><hr class="dropdown-divider"></li>
                            <li>
                              <a class="dropdown-item text-danger" href="#" @click.prevent="disconnectIntegration(integration.id)">
                                <i class="ti ti-unlink me-2"></i>
                                {{ $t('common.disconnect') }}
                              </a>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="integration-body">
                    <div class="integration-stats">
                      <div class="row text-center">
                        <div class="col-4">
                          <div class="stat-value">{{ integration.lastSync ? formatTime(integration.lastSync) : 'Never' }}</div>
                          <div class="stat-label">{{ $t('integrations.lastSync') }}</div>
                        </div>
                        <div class="col-4">
                          <div class="stat-value">{{ getWebhookCount(integration.id) }}</div>
                          <div class="stat-label">{{ $t('integrations.webhooks') }}</div>
                        </div>
                        <div class="col-4">
                          <div class="stat-value">
                            <span class="badge" :class="integration.active ? 'bg-success' : 'bg-secondary'">
                              {{ integration.active ? $t('common.active') : $t('common.inactive') }}
                            </span>
                          </div>
                          <div class="stat-label">{{ $t('common.status') }}</div>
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

    <!-- Sync Jobs -->
    <div class="row">
      <div class="col-12">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">
              <i class="fas fa-tasks text-primary me-2"></i>
              {{ $t('integrations.recentSyncJobs') }}
            </h5>
          </div>
          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-sm mb-0">
                <thead class="table-light">
                  <tr>
                    <th>{{ $t('integrations.integration') }}</th>
                    <th>{{ $t('integrations.type') }}</th>
                    <th>{{ $t('common.status') }}</th>
                    <th>{{ $t('integrations.progress') }}</th>
                    <th>{{ $t('integrations.processed') }}</th>
                    <th>{{ $t('common.timestamp') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="syncJobs.length === 0">
                    <td colspan="6" class="text-center py-3 text-muted">
                      {{ $t('integrations.noSyncJobs') }}
                    </td>
                  </tr>
                  <tr v-else v-for="job in syncJobs.slice(0, 10)" :key="job.id">
                    <td>
                      <span class="small">{{ getIntegrationName(job.integrationId) }}</span>
                    </td>
                    <td>
                      <span class="badge bg-light text-dark small">{{ job.type }}</span>
                    </td>
                    <td>
                      <span class="badge small" :class="getSyncStatusClass(job.status)">
                        {{ $t(`integrations.syncStatus.${job.status}`) }}
                      </span>
                    </td>
                    <td>
                      <div class="progress" style="height: 20px;">
                        <div 
                          class="progress-bar" 
                          :class="getSyncProgressClass(job.status)"
                          :style="{ width: job.progress + '%' }"
                        >
                          {{ job.progress }}%
                        </div>
                      </div>
                    </td>
                    <td>
                      <span class="small">{{ job.stats.processed }}</span>
                    </td>
                    <td>
                      <span class="small text-muted">{{ formatTime(job.startedAt) }}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue'

// Mock notification service
const useNotificationStore = () => ({
  addNotification: (notification: any) => console.log('Notification:', notification)
})

// Mock webhook service and types
interface IntegrationConfig {
  id: string
  name: string
  type: string
  provider: string
  config: any
  credentials: any
  active: boolean
  webhooks: any[]
  lastSync?: number
}

interface SyncJob {
  id: string
  integrationId: string
  status: string
  progress: number
  startTime: number
  endTime?: number
  recordsProcessed: number
  recordsTotal: number
  type?: string
  stats?: any
  startedAt?: number
}

const webhookService = {
  getIntegrations: async () => {
    await new Promise(resolve => setTimeout(resolve, 1000))
    return []
  },
  getSyncJobs: async () => {
    await new Promise(resolve => setTimeout(resolve, 500))
    return []
  },
  createIntegration: async (integration: any) => {
    await new Promise(resolve => setTimeout(resolve, 1000))
    return { id: Date.now().toString(), ...integration }
  },
  testIntegration: async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, 1500))
    return { success: true, message: 'Integration test successful' }
  },
  syncIntegration: async (id: string, type: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000))
    return { success: true }
  },
  deleteIntegration: async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    return { success: true }
  }
}

const { t } = useI18n()
const notificationStore = useNotificationStore()

// Reactive data
const integrations = ref<IntegrationConfig[]>([])
const syncJobs = ref<SyncJob[]>([])
const isLoading = ref(false)

// Integration providers
const crmProviders = [
  { id: 'salesforce', name: 'Salesforce', icon: 'fab fa-salesforce' },
  { id: 'hubspot', name: 'HubSpot', icon: 'fas fa-hubspot' },
  { id: 'pipedrive', name: 'Pipedrive', icon: 'fas fa-chart-line' },
  { id: 'zoho', name: 'Zoho CRM', icon: 'fas fa-users' }
]

const emailProviders = [
  { id: 'mailchimp', name: 'Mailchimp', icon: 'fab fa-mailchimp' },
  { id: 'sendgrid', name: 'SendGrid', icon: 'fas fa-envelope' },
  { id: 'mailgun', name: 'Mailgun', icon: 'fas fa-mail-bulk' }
]

const analyticsProviders = [
  { id: 'google-analytics', name: 'Google Analytics', icon: 'fab fa-google' },
  { id: 'mixpanel', name: 'Mixpanel', icon: 'fas fa-chart-pie' },
  { id: 'amplitude', name: 'Amplitude', icon: 'fas fa-wave-square' }
]

const paymentProviders = [
  { id: 'stripe', name: 'Stripe', icon: 'fab fa-stripe' },
  { id: 'paypal', name: 'PayPal', icon: 'fab fa-paypal' },
  { id: 'square', name: 'Square', icon: 'fas fa-square' }
]

const socialProviders = [
  { id: 'facebook', name: 'Facebook', icon: 'fab fa-facebook' },
  { id: 'twitter', name: 'Twitter', icon: 'fab fa-twitter' },
  { id: 'linkedin', name: 'LinkedIn', icon: 'fab fa-linkedin' }
]

// Computed properties
const activeIntegrations = computed(() => integrations.value.filter(i => i.active))

onMounted(() => loadData())

// Methods
async function loadData(): Promise<void> {
  isLoading.value = true
  try {
    integrations.value = webhookService.getAllIntegrations()
    syncJobs.value = integrations.value.flatMap(integration => 
      webhookService.getSyncJobs(integration.id, 5)
    ).sort((a, b) => b.startedAt - a.startedAt)
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: t('common.error'),
      message: t('integrations.failedToLoadData')
    })
  } finally {
    isLoading.value = false
  }
}

async function refreshData(): Promise<void> {
  await loadData()
  notificationStore.addNotification({
    type: 'success',
    title: t('common.success'),
    message: t('integrations.dataRefreshed')
  })
}

function isIntegrationActive(providerId: string): boolean {
  return integrations.value.some(i => i.provider === providerId && i.active)
}

async function toggleIntegration(provider: any): Promise<void> {
  const existingIntegration = integrations.value.find(i => i.provider === provider.id)
  
  if (existingIntegration) {
    await disconnectIntegration(existingIntegration.id)
  } else {
    const integration = webhookService.createIntegration({
      name: provider.name,
      type: getProviderType(provider.id),
      provider: provider.id,
      config: {},
      credentials: {},
      active: true
    })
    
    notificationStore.addNotification({
      type: 'success',
      title: t('common.success'),
      message: t('integrations.integrationConnected', { name: provider.name })
    })
    
    await loadData()
  }
}

async function testIntegration(integrationId: string): Promise<void> {
  try {
    const result = await webhookService.testIntegration(integrationId)
    notificationStore.addNotification({
      type: result.success ? 'success' : 'error',
      title: result.success ? t('common.success') : t('common.error'),
      message: result.message
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: t('common.error'),
      message: t('integrations.testFailed')
    })
  }
}

async function syncIntegration(integrationId: string): Promise<void> {
  try {
    await webhookService.syncIntegration(integrationId, 'manual')
    notificationStore.addNotification({
      type: 'success',
      title: t('common.success'),
      message: t('integrations.syncStarted')
    })
    await loadData()
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: t('common.error'),
      message: t('integrations.syncFailed')
    })
  }
}

function configureIntegration(integration: IntegrationConfig): void {
  console.log('Configure integration:', integration)
}

async function disconnectIntegration(integrationId: string): Promise<void> {
  if (confirm(t('integrations.confirmDisconnect'))) {
    webhookService.deleteIntegration(integrationId)
    notificationStore.addNotification({
      type: 'success',
      title: t('common.success'),
      message: t('integrations.integrationDisconnected')
    })
    await loadData()
  }
}

// Helper functions
function getProviderType(providerId: string): 'crm' | 'email' | 'analytics' | 'payment' | 'social' | 'custom' {
  if (crmProviders.some(p => p.id === providerId)) return 'crm'
  if (emailProviders.some(p => p.id === providerId)) return 'email'
  if (analyticsProviders.some(p => p.id === providerId)) return 'analytics'
  if (paymentProviders.some(p => p.id === providerId)) return 'payment'
  if (socialProviders.some(p => p.id === providerId)) return 'social'
  return 'custom'
}

function getStatusClass(integration: IntegrationConfig): string {
  return integration.active ? 'text-success' : 'text-secondary'
}

function getWebhookCount(integrationId: string): number {
  const integration = integrations.value.find(i => i.id === integrationId)
  return integration?.webhooks.length || 0
}

function getIntegrationName(integrationId: string): string {
  return integrations.value.find(i => i.id === integrationId)?.name || 'Unknown'
}

function getSyncStatusClass(status: string): string {
  switch (status) {
    case 'completed': return 'bg-success'
    case 'failed': return 'bg-danger'
    case 'running': return 'bg-info'
    case 'pending': return 'bg-warning'
    default: return 'bg-secondary'
  }
}

function getSyncProgressClass(status: string): string {
  switch (status) {
    case 'completed': return 'bg-success'
    case 'failed': return 'bg-danger'
    case 'running': return 'bg-info progress-bar-striped progress-bar-animated'
    default: return 'bg-warning'
  }
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString()
}
</script>

<style scoped>
.integration-category {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 1.5rem;
  height: 100%;
}

.category-header {
  text-align: center;
  margin-bottom: 1rem;
}

.provider-item {
  padding: 0.75rem 0;
  border-bottom: 1px solid #f8f9fa;
}

.provider-item:last-child {
  border-bottom: none;
}

.integration-card {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 1rem;
  height: 100%;
}

.integration-status i {
  font-size: 0.75rem;
}

.stat-value {
  font-weight: 600;
  font-size: 0.875rem;
}

.stat-label {
  font-size: 0.75rem;
  color: #6c757d;
}
</style>
