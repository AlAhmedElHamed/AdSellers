<template>
  <div class="webhook-management">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2 class="mb-1">{{ $t('webhooks.webhookManagement') }}</h2>
        <p class="text-muted mb-0">{{ $t('webhooks.manageWebhooksAndDeliveries') }}</p>
      </div>
      <div class="d-flex gap-2">
        <!-- TODO: Replace with CoreUIFormButton when types are available -->
        <button class="btn btn-primary" @click="showCreateModal = true">
          <i class="ti ti-plus me-2"></i>
          {{ $t('webhooks.createWebhook') }}
        </button>
        <button class="btn btn-outline-secondary" @click="refreshData" :disabled="isLoading">
          <i class="ti ti-refresh" :class="{ 'fa-spin': isLoading }"></i>
          {{ $t('common.refresh') }}
        </button>
      </div>
    </div>

    <!-- Statistics Cards -->
    <div class="row mb-4">
      <div class="col-md-3">
        <div class="card bg-primary text-white">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-grow-1">
                <h6 class="card-title mb-1">{{ $t('webhooks.totalWebhooks') }}</h6>
                <h3 class="mb-0">{{ webhookStats.totalWebhooks }}</h3>
              </div>
              <div class="ms-3">
                <i class="ti ti-webhook fa-2x opacity-75"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card bg-success text-white">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-grow-1">
                <h6 class="card-title mb-1">{{ $t('webhooks.activeWebhooks') }}</h6>
                <h3 class="mb-0">{{ webhookStats.activeWebhooks }}</h3>
              </div>
              <div class="ms-3">
                <i class="ti ti-check fa-2x opacity-75"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card bg-info text-white">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-grow-1">
                <h6 class="card-title mb-1">{{ $t('webhooks.totalDeliveries') }}</h6>
                <h3 class="mb-0">{{ webhookStats.totalDeliveries }}</h3>
              </div>
              <div class="ms-3">
                <i class="ti ti-send fa-2x opacity-75"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card bg-warning text-white">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-grow-1">
                <h6 class="card-title mb-1">{{ $t('webhooks.failedDeliveries') }}</h6>
                <h3 class="mb-0">{{ webhookStats.failedDeliveries }}</h3>
              </div>
              <div class="ms-3">
                <i class="ti ti-alert-triangle fa-2x opacity-75"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Webhooks Table -->
    <div class="card mb-4">
      <div class="card-header">
        <div class="d-flex justify-content-between align-items-center">
          <h5 class="mb-0">
            <i class="ti ti-list text-primary me-2"></i>
            {{ $t('webhooks.webhooksList') }}
          </h5>
          <div class="d-flex gap-2">
            <div class="input-group input-group-sm" style="width: 250px;">
              <input v-model="searchQuery" type="text" class="form-control" :placeholder="$t('common.search')">
              <button class="btn btn-outline-secondary" type="button">
                <i class="ti ti-search"></i>
              </button>
            </div>
            <select v-model="statusFilter" class="form-select form-select-sm" style="width: auto;">
              <option value="">{{ $t('common.allStatuses') }}</option>
              <option value="active">{{ $t('common.active') }}</option>
              <option value="inactive">{{ $t('common.inactive') }}</option>
            </select>
          </div>
        </div>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>{{ $t('webhooks.name') }}</th>
                <th>{{ $t('webhooks.url') }}</th>
                <th>{{ $t('webhooks.events') }}</th>
                <th>{{ $t('common.status') }}</th>
                <th>{{ $t('webhooks.lastDelivery') }}</th>
                <th>{{ $t('common.actions') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="isLoading">
                <td colspan="6" class="text-center py-4">
                  <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">{{ $t('common.loading') }}</span>
                  </div>
                </td>
              </tr>
              <tr v-else-if="filteredWebhooks.length === 0">
                <td colspan="6" class="text-center py-4 text-muted">
                  <i class="ti ti-inbox fa-3x mb-3 d-block"></i>
                  {{ $t('webhooks.noWebhooks') }}
                </td>
              </tr>
              <tr v-else v-for="webhook in paginatedWebhooks" :key="webhook.id">
                <td>
                  <div class="d-flex align-items-center">
                    <div class="webhook-icon me-3">
                      <i class="fas fa-webhook text-primary"></i>
                    </div>
                    <div>
                      <h6 class="mb-1">{{ webhook.name }}</h6>
                      <small class="text-muted">{{ webhook.id }}</small>
                    </div>
                  </div>
                </td>
                <td>
                  <code class="small">{{ truncateUrl(webhook.url) }}</code>
                </td>
                <td>
                  <div class="d-flex flex-wrap gap-1">
                    <span v-for="event in webhook.events.slice(0, 3)" :key="event" class="badge bg-secondary small">
                      {{ event }}
                    </span>
                    <span v-if="webhook.events.length > 3" class="badge bg-light text-dark small">
                      +{{ webhook.events.length - 3 }}
                    </span>
                  </div>
                </td>
                <td>
                  <span class="badge" :class="webhook.active ? 'bg-success' : 'bg-secondary'">
                    {{ webhook.active ? $t('common.active') : $t('common.inactive') }}
                  </span>
                </td>
                <td>
                  <span v-if="getLastDelivery(webhook.id)" class="small text-muted">
                    {{ formatTime(getLastDelivery(webhook.id)?.createdAt) }}
                  </span>
                  <span v-else class="small text-muted">{{ $t('common.never') }}</span>
                </td>
                <td>
                  <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary btn-sm" @click="editWebhook(webhook)">
                      <i class="ti ti-edit"></i>
                    </button>
                    <button class="btn btn-outline-info btn-sm" @click="testWebhook(webhook.id)" :disabled="testingWebhook === webhook.id">
                      <i class="ti ti-flask" v-if="testingWebhook !== webhook.id"></i>
                      <div class="spinner-border spinner-border-sm" v-else></div>
                    </button>
                    <button class="btn btn-outline-secondary btn-sm" @click="viewDeliveries(webhook.id)">
                      <i class="ti ti-eye"></i>
                    </button>
                    <button class="btn btn-outline-danger" @click="confirmDeleteWebhook(webhook)">
                      <i class="ti ti-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Recent Deliveries -->
    <div class="card">
      <div class="card-header">
        <h5 class="mb-0">
          <i class="ti ti-clock text-primary me-2"></i>
          {{ $t('webhooks.recentDeliveries') }}
        </h5>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-sm mb-0">
            <thead class="table-light">
              <tr>
                <th>{{ $t('webhooks.webhook') }}</th>
                <th>{{ $t('webhooks.event') }}</th>
                <th>{{ $t('common.status') }}</th>
                <th>{{ $t('webhooks.attempts') }}</th>
                <th>{{ $t('common.timestamp') }}</th>
                <th>{{ $t('common.actions') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="recentDeliveries.length === 0">
                <td colspan="6" class="text-center py-3 text-muted">
                  {{ $t('webhooks.noRecentDeliveries') }}
                </td>
              </tr>
              <tr v-else v-for="delivery in recentDeliveries.slice(0, 10)" :key="delivery.id">
                <td>
                  <span class="small">{{ getWebhookName(delivery.webhookId) }}</span>
                </td>
                <td>
                  <span class="badge bg-light text-dark small">{{ delivery.payload.event }}</span>
                </td>
                <td>
                  <span class="badge small" :class="getDeliveryStatusClass(delivery.status)">
                    {{ $t(`webhooks.status.${delivery.status}`) }}
                  </span>
                </td>
                <td>
                  <span class="small">{{ delivery.attempts.length }}</span>
                </td>
                <td>
                  <span class="small text-muted">{{ formatTime(delivery.createdAt) }}</span>
                </td>
                <td>
                  <button v-if="delivery.status === 'failed'" class="btn btn-outline-warning btn-sm" @click="retryDelivery(delivery.id)">
                    <i class="fas fa-redo"></i>
                  </button>
                  <button class="btn btn-outline-info btn-sm" @click="viewDeliveryDetails(delivery)">
                    <i class="fas fa-eye"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Create/Edit Modal -->
    <div class="modal fade" :class="{ show: showCreateModal || showEditModal }" :style="{ display: showCreateModal || showEditModal ? 'block' : 'none' }">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              {{ editingWebhook ? $t('webhooks.editWebhook') : $t('webhooks.createWebhook') }}
            </h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="saveWebhook">
              <div class="row">
                <div class="col-md-6">
                  <div class="mb-3">
                    <label class="form-label">{{ $t('webhooks.name') }} *</label>
                    <input v-model="webhookForm.name" type="text" class="form-control" :placeholder="$t('webhooks.enterWebhookName')" required>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="mb-3">
                    <label class="form-label">{{ $t('common.status') }}</label>
                    <select v-model="webhookForm.active" class="form-select">
                      <option :value="true">{{ $t('common.active') }}</option>
                      <option :value="false">{{ $t('common.inactive') }}</option>
                    </select>
                  </div>
                </div>
              </div>

              <div class="mb-3">
                <label class="form-label">{{ $t('webhooks.url') }} *</label>
                <input v-model="webhookForm.url" type="url" class="form-control" :placeholder="$t('webhooks.enterWebhookUrl')" required>
              </div>

              <div class="mb-3">
                <label class="form-label">{{ $t('webhooks.events') }} *</label>
                <div class="row">
                  <div v-for="event in availableEvents" :key="event.value" class="col-md-6 col-lg-4">
                    <div class="form-check">
                      <input :id="`event-${event.value}`" v-model="webhookForm.events" :value="event.value" type="checkbox" class="form-check-input">
                      <label :for="`event-${event.value}`" class="form-check-label small">
                        {{ event.label }}
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div class="mb-3">
                <label class="form-label">{{ $t('webhooks.secret') }}</label>
                <input v-model="webhookForm.secret" type="password" class="form-control" :placeholder="$t('webhooks.optionalSecret')">
                <div class="form-text">{{ $t('webhooks.secretHelp') }}</div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeModal">
              {{ $t('common.cancel') }}
            </button>
            <button type="button" class="btn btn-primary" @click="saveWebhook" :disabled="isSaving">
              <i v-if="isSaving" class="fas fa-spinner fa-spin me-2"></i>
              {{ editingWebhook ? $t('common.update') : $t('common.create') }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Backdrop -->
    <div v-if="showCreateModal || showEditModal" class="modal-backdrop fade show" @click="closeModal"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

// Mock webhook types and interfaces for integration phase
type WebhookEventType = 'lead.created' | 'lead.updated' | 'campaign.started' | 'campaign.completed'

interface WebhookConfig {
  id: string
  name: string
  url: string
  events: WebhookEventType[]
  active: boolean
  secret?: string
  timeout: number
  retryPolicy: {
    maxRetries: number
    retryDelay: number
    backoffMultiplier: number
  }
  createdAt: number
  updatedAt: number
}

interface WebhookDelivery {
  id: string
  webhookId: string
  event: WebhookEventType
  status: 'pending' | 'delivered' | 'failed' | 'retrying'
  responseCode?: number
  responseTime?: number
  attempts: number
  createdAt: number
  nextRetryAt?: number
}

// Mock webhook service
const webhookService = {
  getWebhooks: () => Promise.resolve([]),
  createWebhook: (config: Partial<WebhookConfig>) => {
    console.log('Creating webhook:', config)
    return Promise.resolve({ id: 'new-webhook', ...config })
  },
  updateWebhook: (id: string, config: Partial<WebhookConfig>) => {
    console.log('Updating webhook:', id, config)
    return Promise.resolve({ id, ...config })
  },
  deleteWebhook: (id: string) => {
    console.log('Deleting webhook:', id)
    return Promise.resolve()
  },
  testWebhook: (id: string) => {
    console.log('Testing webhook:', id)
    return Promise.resolve({ success: true, responseTime: 150 })
  },
  getDeliveries: () => Promise.resolve([]),
  retryDelivery: (id: string) => {
    console.log('Retrying delivery:', id)
    return Promise.resolve()
  },
  getStats: () => Promise.resolve({
    totalWebhooks: 5,
    activeWebhooks: 4,
    totalDeliveries: 150,
    successfulDeliveries: 140,
    failedDeliveries: 10,
    averageResponseTime: 200,
    topEvents: []
  })
}

// Mock notification store
const notificationStore = {
  addNotification: (notification: any) => {
    console.log('Notification:', notification)
  }
}

// Mock translation function
const t = (key: string, params?: any) => {
  const translations: Record<string, string> = {
    'webhooks.webhookManagement': 'Webhook Management',
    'webhooks.manageWebhooksAndDeliveries': 'Manage webhooks and deliveries',
    'webhooks.createWebhook': 'Create Webhook',
    'common.refresh': 'Refresh',
    'webhooks.totalWebhooks': 'Total Webhooks',
    'webhooks.activeWebhooks': 'Active Webhooks',
    'webhooks.totalDeliveries': 'Total Deliveries',
    'webhooks.failedDeliveries': 'Failed Deliveries',
    'webhooks.webhooksList': 'Webhooks List',
    'common.search': 'Search',
    'common.allStatuses': 'All Statuses',
    'common.active': 'Active',
    'common.inactive': 'Inactive',
    'webhooks.noWebhooks': 'No webhooks found',
    'webhooks.recentDeliveries': 'Recent Deliveries',
    'common.success': 'Success',
    'common.error': 'Error'
  }
  return translations[key] || key
}

// Composables
const { locale } = useI18n()

// Reactive data
const webhooks = ref<WebhookConfig[]>([])
const deliveries = ref<WebhookDelivery[]>([])
const webhookStats = ref({
  totalWebhooks: 0,
  activeWebhooks: 0,
  totalDeliveries: 0,
  successfulDeliveries: 0,
  failedDeliveries: 0,
  averageResponseTime: 0,
  topEvents: []
})

const isLoading = ref(false)
const isSaving = ref(false)
const testingWebhook = ref<string | null>(null)

// Modal states
const showCreateModal = ref(false)
const showEditModal = ref(false)
const editingWebhook = ref<WebhookConfig | null>(null)

// Form data
const webhookForm = reactive({
  name: '',
  url: '',
  events: [] as WebhookEventType[],
  active: true,
  secret: '',
  timeout: 30000,
  retryPolicy: { maxRetries: 3, retryDelay: 1000, backoffMultiplier: 2 }
})

// Filters and pagination
const searchQuery = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const itemsPerPage = 10

// Available webhook events
const availableEvents = [
  { value: 'user.created', label: 'User Created' },
  { value: 'user.updated', label: 'User Updated' },
  { value: 'campaign.created', label: 'Campaign Created' },
  { value: 'campaign.launched', label: 'Campaign Launched' },
  { value: 'lead.created', label: 'Lead Created' },
  { value: 'lead.qualified', label: 'Lead Qualified' },
  { value: 'payment.completed', label: 'Payment Completed' },
  { value: 'subscription.created', label: 'Subscription Created' }
]

// Computed properties
const filteredWebhooks = computed(() => {
  let filtered = webhooks.value
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(w => w.name.toLowerCase().includes(query) || w.url.toLowerCase().includes(query))
  }
  if (statusFilter.value) {
    filtered = filtered.filter(w => statusFilter.value === 'active' ? w.active : !w.active)
  }
  return filtered
})

const paginatedWebhooks = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return filteredWebhooks.value.slice(start, end)
})

const recentDeliveries = computed(() => deliveries.value.sort((a, b) => b.createdAt - a.createdAt))

onMounted(() => loadData())

// Methods
async function loadData(): Promise<void> {
  isLoading.value = true
  try {
    webhooks.value = webhookService.getAllWebhooks()
    deliveries.value = webhookService.getDeliveries()
    webhookStats.value = webhookService.getWebhookStats()
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: t('common.error'),
      message: t('webhooks.failedToLoadData')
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
    message: t('webhooks.dataRefreshed')
  })
}

function editWebhook(webhook: WebhookConfig): void {
  editingWebhook.value = webhook
  Object.assign(webhookForm, {
    name: webhook.name,
    url: webhook.url,
    events: [...webhook.events],
    active: webhook.active,
    secret: webhook.secret || '',
    timeout: webhook.timeout,
    retryPolicy: { ...webhook.retryPolicy }
  })
  showEditModal.value = true
}

async function saveWebhook(): Promise<void> {
  if (isSaving.value) return
  isSaving.value = true
  try {
    if (editingWebhook.value) {
      webhookService.updateWebhook(editingWebhook.value.id, webhookForm)
      notificationStore.addNotification({ type: 'success', title: t('common.success'), message: t('webhooks.webhookUpdated') })
    } else {
      webhookService.createWebhook(webhookForm)
      notificationStore.addNotification({ type: 'success', title: t('common.success'), message: t('webhooks.webhookCreated') })
    }
    closeModal()
    await loadData()
  } catch (error) {
    notificationStore.addNotification({ type: 'error', title: t('common.error'), message: t('webhooks.failedToSaveWebhook') })
  } finally {
    isSaving.value = false
  }
}

async function testWebhook(webhookId: string): Promise<void> {
  testingWebhook.value = webhookId
  try {
    const result = await webhookService.testWebhook(webhookId)
    notificationStore.addNotification({
      type: result.success ? 'success' : 'error',
      title: result.success ? t('common.success') : t('common.error'),
      message: result.success ? t('webhooks.testSuccessful') : t('webhooks.testFailed')
    })
  } finally {
    testingWebhook.value = null
  }
}

function confirmDeleteWebhook(webhook: WebhookConfig): void {
  if (confirm(t('webhooks.confirmDelete', { name: webhook.name }))) {
    webhookService.deleteWebhook(webhook.id)
    loadData()
  }
}

async function retryDelivery(deliveryId: string): Promise<void> {
  await webhookService.retryDelivery(deliveryId)
  notificationStore.addNotification({ type: 'success', title: t('common.success'), message: t('webhooks.deliveryRetried') })
  loadData()
}

function viewDeliveries(webhookId: string): void {
  console.log('View deliveries for webhook:', webhookId)
}

function viewDeliveryDetails(delivery: WebhookDelivery): void {
  console.log('View delivery details:', delivery)
}

function closeModal(): void {
  showCreateModal.value = false
  showEditModal.value = false
  editingWebhook.value = null
  resetForm()
}

function resetForm(): void {
  Object.assign(webhookForm, {
    name: '', url: '', events: [], active: true, secret: '', timeout: 30000,
    retryPolicy: { maxRetries: 3, retryDelay: 1000, backoffMultiplier: 2 }
  })
}

// Helper functions
function truncateUrl(url: string): string {
  return url.length > 40 ? url.substring(0, 40) + '...' : url
}

function getLastDelivery(webhookId: string): WebhookDelivery | undefined {
  return deliveries.value.filter(d => d.webhookId === webhookId).sort((a, b) => b.createdAt - a.createdAt)[0]
}

function getWebhookName(webhookId: string): string {
  return webhooks.value.find(w => w.id === webhookId)?.name || 'Unknown'
}

function getDeliveryStatusClass(status: string): string {
  switch (status) {
    case 'delivered': return 'bg-success'
    case 'failed': return 'bg-danger'
    case 'pending': return 'bg-warning'
    case 'retrying': return 'bg-info'
    default: return 'bg-secondary'
  }
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString()
}
</script>

<style scoped>
.webhook-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(13, 110, 253, 0.1);
  border-radius: 8px;
}

.modal {
  z-index: 1055;
}

.modal-backdrop {
  z-index: 1050;
}
</style>
