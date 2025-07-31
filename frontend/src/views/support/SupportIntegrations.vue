<template>
  <div class="support-integrations">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-0">Support Integrations</h1>
        <p class="text-muted mb-0">Connect with external support tools and platforms</p>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-primary" @click="showTemplatesModal = true">
          <i class="fas fa-plus me-2"></i>Add Integration
        </button>
        <button class="btn btn-outline-secondary" @click="refreshIntegrations">
          <i class="fas fa-sync-alt me-2" :class="{ 'fa-spin': loading }"></i>Refresh
        </button>
      </div>
    </div>

    <!-- Overview Stats -->
    <div class="row mb-4">
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-primary mb-2">
              <i class="fas fa-plug fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ overview.totalIntegrations }}</h3>
            <small class="text-muted">Total Integrations</small>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-success mb-2">
              <i class="fas fa-check-circle fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ overview.activeIntegrations }}</h3>
            <small class="text-muted">Active</small>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-info mb-2">
              <i class="fas fa-sync fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ overview.totalSyncs }}</h3>
            <small class="text-muted">Total Syncs</small>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-warning mb-2">
              <i class="fas fa-chart-line fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ overview.successRate }}%</h3>
            <small class="text-muted">Success Rate</small>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body">
        <div class="row align-items-center">
          <div class="col-md-4">
            <div class="input-group">
              <input
                v-model="filters.search"
                type="text"
                class="form-control"
                placeholder="Search integrations..."
                @input="debouncedSearch"
              >
              <button class="btn btn-outline-secondary" @click="clearSearch">
                <i class="fas fa-times"></i>
              </button>
            </div>
          </div>
          <div class="col-md-2">
            <select v-model="filters.type" class="form-select" @change="applyFilters">
              <option value="">All Types</option>
              <option value="zendesk">Zendesk</option>
              <option value="intercom">Intercom</option>
              <option value="freshdesk">Freshdesk</option>
              <option value="helpscout">Help Scout</option>
              <option value="salesforce">Salesforce</option>
              <option value="hubspot">HubSpot</option>
              <option value="custom">Custom</option>
            </select>
          </div>
          <div class="col-md-2">
            <select v-model="filters.status" class="form-select" @change="applyFilters">
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="error">Error</option>
              <option value="pending">Pending</option>
            </select>
          </div>
          <div class="col-md-2">
            <select v-model="pageSize" class="form-select" @change="applyFilters">
              <option :value="10">10 per page</option>
              <option :value="25">25 per page</option>
              <option :value="50">50 per page</option>
              <option :value="100">100 per page</option>
            </select>
          </div>
          <div class="col-md-2">
            <div class="btn-group w-100">
              <button
                class="btn"
                :class="viewMode === 'cards' ? 'btn-primary' : 'btn-outline-secondary'"
                @click="viewMode = 'cards'"
              >
                <i class="fas fa-th"></i>
              </button>
              <button
                class="btn"
                :class="viewMode === 'table' ? 'btn-primary' : 'btn-outline-secondary'"
                @click="viewMode = 'table'"
              >
                <i class="fas fa-list"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Integrations List -->
    <div v-if="loading && integrations.length === 0" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading integrations...</span>
      </div>
    </div>

    <!-- Cards View -->
    <div v-else-if="viewMode === 'cards'" class="row">
      <div v-for="integration in integrations" :key="integration.id" class="col-md-6 col-lg-4 mb-4">
        <div class="card h-100 integration-card">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start mb-3">
              <div class="d-flex align-items-center">
                <div class="integration-icon me-3">
                  <i :class="getIntegrationIcon(integration.type)" class="fa-2x text-primary"></i>
                </div>
                <div>
                  <h6 class="mb-1">{{ integration.name }}</h6>
                  <small class="text-muted text-capitalize">{{ integration.type }}</small>
                </div>
              </div>
              <div class="dropdown">
                <button
                  class="btn btn-sm btn-outline-secondary dropdown-toggle"
                  data-bs-toggle="dropdown"
                >
                  <i class="fas fa-ellipsis-v"></i>
                </button>
                <ul class="dropdown-menu">
                  <li>
                    <a class="dropdown-item" @click="viewIntegration(integration)">
                      <i class="fas fa-eye me-2"></i>View Details
                    </a>
                  </li>
                  <li>
                    <a class="dropdown-item" @click="editIntegration(integration)">
                      <i class="fas fa-edit me-2"></i>Edit
                    </a>
                  </li>
                  <li>
                    <a class="dropdown-item" @click="testConnection(integration.id)">
                      <i class="fas fa-plug me-2"></i>Test Connection
                    </a>
                  </li>
                  <li>
                    <a class="dropdown-item" @click="startSync(integration.id)">
                      <i class="fas fa-sync me-2"></i>Start Sync
                    </a>
                  </li>
                  <li><hr class="dropdown-divider"></li>
                  <li>
                    <a
                      class="dropdown-item"
                      :class="{ 'text-success': integration.status === 'inactive', 'text-warning': integration.status === 'active' }"
                      @click="toggleIntegration(integration.id, integration.status === 'active' ? 'inactive' : 'active')"
                    >
                      <i :class="integration.status === 'active' ? 'fas fa-pause' : 'fas fa-play'" class="me-2"></i>
                      {{ integration.status === 'active' ? 'Deactivate' : 'Activate' }}
                    </a>
                  </li>
                  <li>
                    <a class="dropdown-item text-danger" @click="deleteIntegration(integration.id)">
                      <i class="fas fa-trash me-2"></i>Delete
                    </a>
                  </li>
                </ul>
              </div>
            </div>
            
            <div class="mb-3">
              <span class="badge" :class="`bg-${getStatusColor(integration.status)}`">
                {{ integration.status }}
              </span>
              <span v-if="integration.lastSync" class="text-muted ms-2 small">
                Last sync: {{ formatDate(integration.lastSync) }}
              </span>
            </div>

            <div v-if="integration.stats" class="integration-stats">
              <div class="row text-center">
                <div class="col-4">
                  <div class="stat-item">
                    <div class="stat-value">{{ integration.stats.totalSynced }}</div>
                    <div class="stat-label">Synced</div>
                  </div>
                </div>
                <div class="col-4">
                  <div class="stat-item">
                    <div class="stat-value">{{ Math.round(integration.stats.errorRate) }}%</div>
                    <div class="stat-label">Error Rate</div>
                  </div>
                </div>
                <div class="col-4">
                  <div class="stat-item">
                    <div class="stat-value">{{ formatSyncDuration(integration.stats.avgSyncDuration) }}</div>
                    <div class="stat-label">Avg Time</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Table View -->
    <div v-else class="card border-0 shadow-sm">
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>
                  <input
                    type="checkbox"
                    class="form-check-input"
                    :checked="selectedIntegrations.length === integrations.length"
                    @change="toggleSelectAll"
                  >
                </th>
                <th>Integration</th>
                <th>Type</th>
                <th>Status</th>
                <th>Last Sync</th>
                <th>Success Rate</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="integration in integrations" :key="integration.id">
                <td>
                  <input
                    type="checkbox"
                    class="form-check-input"
                    :value="integration.id"
                    v-model="selectedIntegrations"
                  >
                </td>
                <td>
                  <div class="d-flex align-items-center">
                    <i :class="getIntegrationIcon(integration.type)" class="me-2 text-primary"></i>
                    <div>
                      <div class="fw-medium">{{ integration.name }}</div>
                      <small class="text-muted">{{ integration.config.subdomain || integration.config.apiUrl }}</small>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="text-capitalize">{{ integration.type }}</span>
                </td>
                <td>
                  <span class="badge" :class="`bg-${getStatusColor(integration.status)}`">
                    {{ integration.status }}
                  </span>
                </td>
                <td>
                  <span v-if="integration.lastSync">{{ formatDate(integration.lastSync) }}</span>
                  <span v-else class="text-muted">Never</span>
                </td>
                <td>
                  <span v-if="integration.stats">
                    {{ Math.round((integration.stats.successfulSyncs / integration.stats.totalSynced) * 100) }}%
                  </span>
                  <span v-else class="text-muted">-</span>
                </td>
                <td>
                  <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" @click="viewIntegration(integration)">
                      <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-outline-secondary" @click="editIntegration(integration)">
                      <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-outline-info" @click="testConnection(integration.id)">
                      <i class="fas fa-plug"></i>
                    </button>
                    <button class="btn btn-outline-success" @click="startSync(integration.id)">
                      <i class="fas fa-sync"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Bulk Actions -->
    <div v-if="selectedIntegrations.length > 0" class="bulk-actions mt-3">
      <div class="card border-0 shadow-sm">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-center">
            <span>{{ selectedIntegrations.length }} integration(s) selected</span>
            <div class="btn-group">
              <button class="btn btn-outline-success" @click="bulkSync">
                <i class="fas fa-sync me-2"></i>Sync All
              </button>
              <button class="btn btn-outline-warning" @click="bulkToggle('inactive')">
                <i class="fas fa-pause me-2"></i>Deactivate
              </button>
              <button class="btn btn-outline-danger" @click="bulkDelete">
                <i class="fas fa-trash me-2"></i>Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="totalPages > 1" class="d-flex justify-content-center mt-4">
      <nav>
        <ul class="pagination">
          <li class="page-item" :class="{ disabled: currentPage === 1 }">
            <button class="page-link" @click="changePage(currentPage - 1)">Previous</button>
          </li>
          <li
            v-for="page in visiblePages"
            :key="page"
            class="page-item"
            :class="{ active: page === currentPage }"
          >
            <button class="page-link" @click="changePage(page)">{{ page }}</button>
          </li>
          <li class="page-item" :class="{ disabled: currentPage === totalPages }">
            <button class="page-link" @click="changePage(currentPage + 1)">Next</button>
          </li>
        </ul>
      </nav>
    </div>

    <!-- Empty State -->
    <div v-if="!loading && integrations.length === 0" class="text-center py-5">
      <i class="fas fa-plug fa-3x text-muted mb-3"></i>
      <h5>No integrations found</h5>
      <p class="text-muted">Connect with external support tools to sync your data</p>
      <button class="btn btn-primary" @click="showTemplatesModal = true">
        <i class="fas fa-plus me-2"></i>Add Your First Integration
      </button>
    </div>

    <!-- Integration Templates Modal -->
    <div class="modal fade" :class="{ show: showTemplatesModal }" :style="{ display: showTemplatesModal ? 'block' : 'none' }">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Add Integration</h5>
            <button type="button" class="btn-close" @click="showTemplatesModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="row">
              <div v-for="template in integrationTemplates" :key="template.id" class="col-md-6 mb-3">
                <div class="card h-100 template-card" @click="selectTemplate(template)">
                  <div class="card-body text-center">
                    <div class="template-icon mb-3">
                      <i :class="getIntegrationIcon(template.type)" class="fa-3x text-primary"></i>
                    </div>
                    <h6 class="card-title">{{ template.name }}</h6>
                    <p class="card-text text-muted small">{{ template.description }}</p>
                    <div class="template-features">
                      <span
                        v-for="feature in template.features.slice(0, 3)"
                        :key="feature"
                        class="badge bg-light text-dark me-1 mb-1"
                      >
                        {{ feature }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-if="showTemplatesModal" class="modal-backdrop fade show"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useSupportIntegration } from '@/services/supportIntegrationService'
import type { SupportIntegration, IntegrationTemplate } from '@/services/supportIntegrationService'
import { useNotificationStore } from '@/stores/notifications'
import { debounce } from 'lodash-es'

// Composables
const router = useRouter()
const {
  supportIntegrationService,
  getIntegrationIcon,
  getStatusColor,
  formatSyncDuration
} = useSupportIntegration()
const notificationStore = useNotificationStore()

// Reactive data
const loading = ref(false)
const showTemplatesModal = ref(false)
const viewMode = ref<'cards' | 'table'>('cards')
const integrations = ref<SupportIntegration[]>([])
const integrationTemplates = ref<IntegrationTemplate[]>([])
const selectedIntegrations = ref<string[]>([])

const currentPage = ref(1)
const pageSize = ref(12)
const totalItems = ref(0)

const filters = ref({
  search: '',
  type: '',
  status: ''
})

const overview = ref({
  totalIntegrations: 0,
  activeIntegrations: 0,
  totalSyncs: 0,
  successRate: 0,
  avgSyncTime: 0
})

// Computed
const totalPages = computed(() => Math.ceil(totalItems.value / pageSize.value))

const visiblePages = computed(() => {
  const pages = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
})

// Methods
const loadIntegrations = async () => {
  loading.value = true
  try {
    const response = await supportIntegrationService.getIntegrations({
      page: currentPage.value,
      limit: pageSize.value,
      type: filters.value.type || undefined,
      status: filters.value.status || undefined
    })
    
    integrations.value = response.data
    totalItems.value = response.total
  } catch (error) {
    notificationStore.error('Failed to load integrations')
    console.error('Failed to load integrations:', error)
  } finally {
    loading.value = false
  }
}

const loadOverview = async () => {
  try {
    overview.value = await supportIntegrationService.getIntegrationsOverview()
  } catch (error) {
    console.error('Failed to load overview:', error)
  }
}

const loadIntegrationTemplates = async () => {
  try {
    integrationTemplates.value = await supportIntegrationService.getIntegrationTemplates()
  } catch (error) {
    console.error('Failed to load templates:', error)
  }
}

const refreshIntegrations = () => {
  loadIntegrations()
  loadOverview()
}

const applyFilters = () => {
  currentPage.value = 1
  loadIntegrations()
}

const debouncedSearch = debounce(() => {
  applyFilters()
}, 500)

const clearSearch = () => {
  filters.value.search = ''
  applyFilters()
}

const changePage = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    loadIntegrations()
  }
}

const viewIntegration = (integration: SupportIntegration) => {
  router.push(`/support/integrations/${integration.id}`)
}

const editIntegration = (integration: SupportIntegration) => {
  router.push(`/support/integrations/${integration.id}/edit`)
}

const selectTemplate = (template: IntegrationTemplate) => {
  showTemplatesModal.value = false
  router.push(`/support/integrations/create?template=${template.type}`)
}

const testConnection = async (integrationId: string) => {
  try {
    const result = await supportIntegrationService.testConnection(integrationId)
    if (result.success) {
      notificationStore.success(`Connection test successful (${result.latency}ms)`)
    } else {
      notificationStore.error(`Connection test failed: ${result.message}`)
    }
  } catch (error) {
    notificationStore.error('Failed to test connection')
    console.error('Failed to test connection:', error)
  }
}

const startSync = async (integrationId: string) => {
  try {
    await supportIntegrationService.startSync(integrationId, 'manual')
    notificationStore.success('Sync started successfully')
    loadIntegrations()
  } catch (error) {
    notificationStore.error('Failed to start sync')
    console.error('Failed to start sync:', error)
  }
}

const toggleIntegration = async (integrationId: string, status: 'active' | 'inactive') => {
  try {
    await supportIntegrationService.toggleIntegration(integrationId, status)
    notificationStore.success(`Integration ${status === 'active' ? 'activated' : 'deactivated'} successfully`)
    loadIntegrations()
    loadOverview()
  } catch (error) {
    notificationStore.error(`Failed to ${status === 'active' ? 'activate' : 'deactivate'} integration`)
    console.error('Failed to toggle integration:', error)
  }
}

const deleteIntegration = async (integrationId: string) => {
  if (!confirm('Are you sure you want to delete this integration? This action cannot be undone.')) return
  
  try {
    await supportIntegrationService.deleteIntegration(integrationId)
    notificationStore.success('Integration deleted successfully')
    loadIntegrations()
    loadOverview()
  } catch (error) {
    notificationStore.error('Failed to delete integration')
    console.error('Failed to delete integration:', error)
  }
}

const toggleSelectAll = () => {
  if (selectedIntegrations.value.length === integrations.value.length) {
    selectedIntegrations.value = []
  } else {
    selectedIntegrations.value = integrations.value.map(i => i.id)
  }
}

const bulkSync = async () => {
  if (!confirm(`Start sync for ${selectedIntegrations.value.length} integration(s)?`)) return
  
  try {
    await supportIntegrationService.bulkSync(selectedIntegrations.value)
    notificationStore.success('Bulk sync started successfully')
    selectedIntegrations.value = []
    loadIntegrations()
  } catch (error) {
    notificationStore.error('Failed to start bulk sync')
    console.error('Failed to start bulk sync:', error)
  }
}

const bulkToggle = async (status: 'active' | 'inactive') => {
  if (!confirm(`${status === 'active' ? 'Activate' : 'Deactivate'} ${selectedIntegrations.value.length} integration(s)?`)) return
  
  try {
    await supportIntegrationService.bulkUpdateIntegrations(selectedIntegrations.value, { status })
    notificationStore.success(`Integrations ${status === 'active' ? 'activated' : 'deactivated'} successfully`)
    selectedIntegrations.value = []
    loadIntegrations()
    loadOverview()
  } catch (error) {
    notificationStore.error(`Failed to ${status === 'active' ? 'activate' : 'deactivate'} integrations`)
    console.error('Failed to bulk toggle:', error)
  }
}

const bulkDelete = async () => {
  if (!confirm(`Delete ${selectedIntegrations.value.length} integration(s)? This action cannot be undone.`)) return
  
  try {
    await supportIntegrationService.bulkDeleteIntegrations(selectedIntegrations.value)
    notificationStore.success('Integrations deleted successfully')
    selectedIntegrations.value = []
    loadIntegrations()
    loadOverview()
  } catch (error) {
    notificationStore.error('Failed to delete integrations')
    console.error('Failed to bulk delete:', error)
  }
}

// Utility methods
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Lifecycle
onMounted(() => {
  loadIntegrations()
  loadOverview()
  loadIntegrationTemplates()
})
</script>

<style scoped>
.integration-card {
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.integration-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.template-card {
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.template-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.integration-stats .stat-item {
  padding: 0.5rem 0;
}

.integration-stats .stat-value {
  font-weight: 600;
  font-size: 1.1rem;
}

.integration-stats .stat-label {
  font-size: 0.75rem;
  color: #6c757d;
}

.bulk-actions {
  position: sticky;
  bottom: 20px;
  z-index: 100;
}

.modal.show {
  display: block !important;
}
</style>


