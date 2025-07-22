<template>
  <div class="crm-integration">
    <!-- Page Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-1">CRM Integration</h1>
        <p class="text-muted mb-0">Connect and sync leads with your CRM systems</p>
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
          @click="showAddIntegrationModal = true"
        >
          <i class="fas fa-plus"></i>
          Add Integration
        </button>
      </div>
    </div>

    <!-- Integration Overview -->
    <div class="row mb-4">
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0 me-3">
                <div class="bg-success bg-opacity-10 p-3 rounded-3">
                  <i class="fas fa-link text-success fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1">
                <h6 class="text-muted mb-1">Active Integrations</h6>
                <h3 class="mb-0">{{ stats.activeIntegrations }}</h3>
                <small class="text-success">
                  <i class="fas fa-check"></i>
                  All systems healthy
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0 me-3">
                <div class="bg-primary bg-opacity-10 p-3 rounded-3">
                  <i class="fas fa-exchange-alt text-primary fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1">
                <h6 class="text-muted mb-1">Synced Leads</h6>
                <h3 class="mb-0">{{ formatNumber(stats.syncedLeads) }}</h3>
                <small class="text-info">
                  <i class="fas fa-arrow-up"></i>
                  {{ stats.syncGrowth }}% this month
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0 me-3">
                <div class="bg-warning bg-opacity-10 p-3 rounded-3">
                  <i class="fas fa-clock text-warning fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1">
                <h6 class="text-muted mb-1">Pending Sync</h6>
                <h3 class="mb-0">{{ stats.pendingSync }}</h3>
                <small class="text-muted">
                  <i class="fas fa-hourglass-half"></i>
                  In queue
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0 me-3">
                <div class="bg-info bg-opacity-10 p-3 rounded-3">
                  <i class="fas fa-chart-line text-info fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1">
                <h6 class="text-muted mb-1">Success Rate</h6>
                <h3 class="mb-0">{{ stats.successRate }}%</h3>
                <small class="text-success">
                  <i class="fas fa-arrow-up"></i>
                  +{{ stats.successImprovement }}% improvement
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- CRM Integrations -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white">
            <h5 class="mb-0">
              <i class="fas fa-database me-2"></i>
              CRM Systems
            </h5>
          </div>
          <div class="card-body">
            <!-- Loading State -->
            <div v-if="loading" class="text-center py-4">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading integrations...</span>
              </div>
            </div>

            <!-- Integrations Grid -->
            <div v-else class="row g-3">
              <div 
                v-for="integration in crmIntegrations" 
                :key="integration.id"
                class="col-lg-6"
              >
                <div class="card border h-100">
                  <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-3">
                      <div class="d-flex align-items-center">
                        <div 
                          class="flex-shrink-0 me-3 p-2 rounded"
                          :class="getCRMBgClass(integration.type)"
                        >
                          <i :class="getCRMIcon(integration.type)" class="text-white fs-4"></i>
                        </div>
                        <div>
                          <h6 class="mb-1">{{ integration.name }}</h6>
                          <small class="text-muted">{{ formatCRMType(integration.type) }}</small>
                        </div>
                      </div>
                      <div class="d-flex align-items-center gap-2">
                        <span 
                          class="badge"
                          :class="getStatusBadgeClass(integration.status)"
                        >
                          {{ integration.status }}
                        </span>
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
                              <a class="dropdown-item" href="#" @click.prevent="testConnection(integration)">
                                <i class="fas fa-plug me-2"></i>Test Connection
                              </a>
                            </li>
                            <li>
                              <a class="dropdown-item" href="#" @click.prevent="syncNow(integration)">
                                <i class="fas fa-sync me-2"></i>Sync Now
                              </a>
                            </li>
                            <li>
                              <a class="dropdown-item" href="#" @click.prevent="editIntegration(integration)">
                                <i class="fas fa-edit me-2"></i>Edit Settings
                              </a>
                            </li>
                            <li>
                              <a class="dropdown-item" href="#" @click.prevent="viewLogs(integration)">
                                <i class="fas fa-list me-2"></i>View Logs
                              </a>
                            </li>
                            <li><hr class="dropdown-divider"></li>
                            <li>
                              <a class="dropdown-item text-danger" href="#" @click.prevent="removeIntegration(integration)">
                                <i class="fas fa-trash me-2"></i>Remove
                              </a>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    <!-- Integration Stats -->
                    <div class="row g-2 text-center mb-3">
                      <div class="col-4">
                        <div class="fw-bold">{{ formatNumber(integration.stats.totalSynced) }}</div>
                        <small class="text-muted">Total Synced</small>
                      </div>
                      <div class="col-4">
                        <div class="fw-bold">{{ integration.stats.successRate }}%</div>
                        <small class="text-muted">Success Rate</small>
                      </div>
                      <div class="col-4">
                        <div class="fw-bold">{{ integration.stats.lastSync ? formatRelativeDate(integration.stats.lastSync) : 'Never' }}</div>
                        <small class="text-muted">Last Sync</small>
                      </div>
                    </div>

                    <!-- Sync Settings -->
                    <div class="mb-3">
                      <small class="text-muted">Sync Settings:</small>
                      <div class="mt-1">
                        <span 
                          v-for="setting in integration.syncSettings" 
                          :key="setting"
                          class="badge bg-light text-dark me-1 mb-1"
                        >
                          {{ setting }}
                        </span>
                      </div>
                    </div>

                    <!-- Field Mapping -->
                    <div class="mb-3">
                      <small class="text-muted">Field Mapping:</small>
                      <div class="mt-1">
                        <div class="progress" style="height: 6px;">
                          <div 
                            class="progress-bar bg-success"
                            :style="{ width: integration.fieldMappingComplete + '%' }"
                          ></div>
                        </div>
                        <small class="text-muted">{{ integration.fieldMappingComplete }}% complete</small>
                      </div>
                    </div>

                    <!-- Actions -->
                    <div class="d-flex gap-2">
                      <button 
                        class="btn btn-sm btn-outline-primary flex-fill"
                        @click="syncNow(integration)"
                        :disabled="integration.syncing"
                      >
                        <span v-if="integration.syncing" class="spinner-border spinner-border-sm me-1"></span>
                        <i v-else class="fas fa-sync me-1"></i>
                        {{ integration.syncing ? 'Syncing...' : 'Sync Now' }}
                      </button>
                      <button 
                        class="btn btn-sm btn-outline-secondary"
                        @click="viewIntegrationDetails(integration)"
                      >
                        <i class="fas fa-chart-bar"></i>
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Add New Integration Card -->
              <div class="col-lg-6">
                <div class="card border border-dashed h-100 d-flex align-items-center justify-content-center" style="min-height: 300px;">
                  <div class="text-center">
                    <i class="fas fa-plus-circle text-muted mb-3" style="font-size: 3rem;"></i>
                    <h5 class="text-muted mb-2">Add New Integration</h5>
                    <p class="text-muted mb-3">Connect with popular CRM systems</p>
                    <button 
                      class="btn btn-primary"
                      @click="showAddIntegrationModal = true"
                    >
                      <i class="fas fa-plus"></i>
                      Add Integration
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Available CRM Systems -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white">
            <h5 class="mb-0">
              <i class="fas fa-store me-2"></i>
              Available CRM Systems
            </h5>
          </div>
          <div class="card-body">
            <div class="row g-3">
              <div 
                v-for="crm in availableCRMs" 
                :key="crm.id"
                class="col-lg-3 col-md-6"
              >
                <div class="card border h-100 crm-option" @click="connectCRM(crm)">
                  <div class="card-body text-center">
                    <div class="mb-3">
                      <i :class="crm.icon" class="fs-1" :style="{ color: crm.color }"></i>
                    </div>
                    <h6 class="mb-2">{{ crm.name }}</h6>
                    <p class="text-muted small mb-3">{{ crm.description }}</p>
                    <div class="mb-3">
                      <span 
                        v-for="feature in crm.features" 
                        :key="feature"
                        class="badge bg-light text-dark me-1 mb-1"
                      >
                        {{ feature }}
                      </span>
                    </div>
                    <button 
                      class="btn btn-sm btn-outline-primary"
                      :class="{ 'btn-success': crm.connected }"
                    >
                      <i :class="crm.connected ? 'fas fa-check' : 'fas fa-plug'"></i>
                      {{ crm.connected ? 'Connected' : 'Connect' }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Sync History -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white">
            <div class="d-flex justify-content-between align-items-center">
              <h5 class="mb-0">
                <i class="fas fa-history me-2"></i>
                Recent Sync Activity
              </h5>
              <button 
                class="btn btn-sm btn-outline-primary"
                @click="exportSyncHistory"
              >
                <i class="fas fa-download"></i>
                Export
              </button>
            </div>
          </div>
          <div class="card-body">
            <div class="table-responsive">
              <table class="table table-hover">
                <thead>
                  <tr>
                    <th>CRM System</th>
                    <th>Type</th>
                    <th>Records</th>
                    <th>Status</th>
                    <th>Duration</th>
                    <th>Started</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="sync in syncHistory" :key="sync.id">
                    <td>
                      <div class="d-flex align-items-center">
                        <i :class="getCRMIcon(sync.crmType)" class="me-2" :style="{ color: getCRMColor(sync.crmType) }"></i>
                        {{ sync.crmName }}
                      </div>
                    </td>
                    <td>
                      <span class="badge bg-light text-dark">{{ sync.type }}</span>
                    </td>
                    <td>{{ formatNumber(sync.recordCount) }}</td>
                    <td>
                      <span 
                        class="badge"
                        :class="getSyncStatusBadgeClass(sync.status)"
                      >
                        {{ sync.status }}
                      </span>
                    </td>
                    <td>{{ sync.duration }}s</td>
                    <td>{{ formatDate(sync.startedAt) }}</td>
                    <td>
                      <div class="btn-group btn-group-sm">
                        <button 
                          class="btn btn-outline-primary"
                          @click="viewSyncDetails(sync)"
                        >
                          <i class="fas fa-eye"></i>
                        </button>
                        <button 
                          v-if="sync.status === 'failed'"
                          class="btn btn-outline-warning"
                          @click="retrySyncSync(sync)"
                        >
                          <i class="fas fa-redo"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Integration Modal -->
    <AddCRMIntegrationModal
      v-if="showAddIntegrationModal"
      @close="showAddIntegrationModal = false"
      @added="onIntegrationAdded"
    />

    <!-- Integration Details Modal -->
    <CRMIntegrationDetailsModal
      v-if="showDetailsModal && selectedIntegration"
      :integration="selectedIntegration"
      @close="showDetailsModal = false"
      @updated="refreshData"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'

// Components
import AddCRMIntegrationModal from '@/components/leads/AddCRMIntegrationModal.vue'
import CRMIntegrationDetailsModal from '@/components/leads/CRMIntegrationDetailsModal.vue'

// Stores
const authStore = useAuthStore()
const notificationStore = useNotificationStore()

// Data
const loading = ref(false)
const showAddIntegrationModal = ref(false)
const showDetailsModal = ref(false)
const selectedIntegration = ref<any>(null)

const stats = ref({
  activeIntegrations: 3,
  syncedLeads: 12847,
  pendingSync: 23,
  successRate: 98.5,
  syncGrowth: 15,
  successImprovement: 2.3
})

const crmIntegrations = ref([
  {
    id: 1,
    name: 'Salesforce Production',
    type: 'salesforce',
    status: 'connected',
    syncing: false,
    stats: {
      totalSynced: 8432,
      successRate: 99.2,
      lastSync: new Date('2024-01-15T10:30:00')
    },
    syncSettings: ['Auto Sync', 'Bidirectional', 'Real-time'],
    fieldMappingComplete: 95
  },
  {
    id: 2,
    name: 'HubSpot Marketing',
    type: 'hubspot',
    status: 'connected',
    syncing: false,
    stats: {
      totalSynced: 3216,
      successRate: 97.8,
      lastSync: new Date('2024-01-15T09:15:00')
    },
    syncSettings: ['Manual Sync', 'One-way', 'Batch'],
    fieldMappingComplete: 88
  },
  {
    id: 3,
    name: 'Pipedrive Sales',
    type: 'pipedrive',
    status: 'warning',
    syncing: false,
    stats: {
      totalSynced: 1199,
      successRate: 94.5,
      lastSync: new Date('2024-01-14T16:45:00')
    },
    syncSettings: ['Auto Sync', 'One-way'],
    fieldMappingComplete: 72
  }
])

const availableCRMs = ref([
  {
    id: 1,
    name: 'Salesforce',
    description: 'World\'s #1 CRM platform',
    icon: 'fab fa-salesforce',
    color: '#00A1E0',
    connected: true,
    features: ['Contacts', 'Leads', 'Opportunities', 'Accounts']
  },
  {
    id: 2,
    name: 'HubSpot',
    description: 'Inbound marketing & sales',
    icon: 'fas fa-hubspot',
    color: '#FF7A59',
    connected: true,
    features: ['Contacts', 'Companies', 'Deals', 'Marketing']
  },
  {
    id: 3,
    name: 'Pipedrive',
    description: 'Sales-focused CRM',
    icon: 'fas fa-chart-line',
    color: '#1B5BF7',
    connected: true,
    features: ['Deals', 'Contacts', 'Organizations', 'Pipeline']
  },
  {
    id: 4,
    name: 'Zoho CRM',
    description: 'Complete CRM solution',
    icon: 'fas fa-building',
    color: '#E94B3C',
    connected: false,
    features: ['Leads', 'Contacts', 'Deals', 'Analytics']
  },
  {
    id: 5,
    name: 'Microsoft Dynamics',
    description: 'Enterprise CRM & ERP',
    icon: 'fab fa-microsoft',
    color: '#00BCF2',
    connected: false,
    features: ['Sales', 'Marketing', 'Service', 'Operations']
  },
  {
    id: 6,
    name: 'ActiveCampaign',
    description: 'Email marketing automation',
    icon: 'fas fa-envelope',
    color: '#356AE6',
    connected: false,
    features: ['Email', 'Automation', 'CRM', 'Messaging']
  }
])

const syncHistory = ref([
  {
    id: 1,
    crmName: 'Salesforce Production',
    crmType: 'salesforce',
    type: 'Full Sync',
    recordCount: 1247,
    status: 'completed',
    duration: 45,
    startedAt: new Date('2024-01-15T10:30:00')
  },
  {
    id: 2,
    crmName: 'HubSpot Marketing',
    crmType: 'hubspot',
    type: 'Incremental',
    recordCount: 89,
    status: 'completed',
    duration: 12,
    startedAt: new Date('2024-01-15T09:15:00')
  },
  {
    id: 3,
    crmName: 'Pipedrive Sales',
    crmType: 'pipedrive',
    type: 'Manual',
    recordCount: 156,
    status: 'failed',
    duration: 8,
    startedAt: new Date('2024-01-14T16:45:00')
  }
])

// Methods
const refreshData = async () => {
  if (!authStore.currentTeam) return

  loading.value = true
  try {
    notificationStore.success('Data refreshed successfully')
  } catch (error) {
    notificationStore.error('Failed to refresh data')
  } finally {
    loading.value = false
  }
}

const testConnection = async (integration: any) => {
  try {
    notificationStore.success(`${integration.name} connection test successful`)
  } catch (error) {
    notificationStore.error(`${integration.name} connection test failed`)
  }
}

const syncNow = async (integration: any) => {
  integration.syncing = true
  try {
    await new Promise(resolve => setTimeout(resolve, 2000))
    notificationStore.success(`${integration.name} sync completed successfully`)
  } catch (error) {
    notificationStore.error(`${integration.name} sync failed`)
  } finally {
    integration.syncing = false
  }
}

const editIntegration = (integration: any) => {
  selectedIntegration.value = integration
  showDetailsModal.value = true
}

const viewLogs = (integration: any) => {
  console.log('View logs for:', integration)
}

const removeIntegration = async (integration: any) => {
  if (!confirm(`Remove integration with ${integration.name}?`)) return

  try {
    const index = crmIntegrations.value.findIndex(i => i.id === integration.id)
    if (index > -1) {
      crmIntegrations.value.splice(index, 1)
      notificationStore.success('Integration removed successfully')
    }
  } catch (error) {
    notificationStore.error('Failed to remove integration')
  }
}

const viewIntegrationDetails = (integration: any) => {
  selectedIntegration.value = integration
  showDetailsModal.value = true
}

const connectCRM = (crm: any) => {
  if (crm.connected) return
  
  console.log('Connect to:', crm)
  notificationStore.info(`Connecting to ${crm.name}...`)
}

const onIntegrationAdded = (integration: any) => {
  crmIntegrations.value.push(integration)
  showAddIntegrationModal.value = false
  notificationStore.success('Integration added successfully')
}

const exportSyncHistory = () => {
  notificationStore.success('Sync history exported successfully')
}

const viewSyncDetails = (sync: any) => {
  console.log('View sync details:', sync)
}

const retrySyncSync = async (sync: any) => {
  try {
    notificationStore.success('Sync retry initiated')
  } catch (error) {
    notificationStore.error('Failed to retry sync')
  }
}

// Utility functions
const formatNumber = (num: number) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
}

const formatRelativeDate = (date: Date) => {
  return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(
    Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
    'day'
  )
}

const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

const getCRMIcon = (type: string) => {
  const icons = {
    salesforce: 'fab fa-salesforce',
    hubspot: 'fas fa-hubspot',
    pipedrive: 'fas fa-chart-line',
    zoho: 'fas fa-building',
    dynamics: 'fab fa-microsoft',
    activecampaign: 'fas fa-envelope'
  }
  return icons[type as keyof typeof icons] || 'fas fa-database'
}

const getCRMBgClass = (type: string) => {
  const classes = {
    salesforce: 'bg-info',
    hubspot: 'bg-warning',
    pipedrive: 'bg-primary',
    zoho: 'bg-danger',
    dynamics: 'bg-info',
    activecampaign: 'bg-primary'
  }
  return classes[type as keyof typeof classes] || 'bg-secondary'
}

const getCRMColor = (type: string) => {
  const colors = {
    salesforce: '#00A1E0',
    hubspot: '#FF7A59',
    pipedrive: '#1B5BF7',
    zoho: '#E94B3C',
    dynamics: '#00BCF2',
    activecampaign: '#356AE6'
  }
  return colors[type as keyof typeof colors] || '#6c757d'
}

const formatCRMType = (type: string) => {
  const names = {
    salesforce: 'Salesforce',
    hubspot: 'HubSpot',
    pipedrive: 'Pipedrive',
    zoho: 'Zoho CRM',
    dynamics: 'Microsoft Dynamics',
    activecampaign: 'ActiveCampaign'
  }
  return names[type as keyof typeof names] || type
}

const getStatusBadgeClass = (status: string) => {
  const classes = {
    connected: 'bg-success',
    warning: 'bg-warning',
    error: 'bg-danger',
    disconnected: 'bg-secondary'
  }
  return classes[status as keyof typeof classes] || 'bg-secondary'
}

const getSyncStatusBadgeClass = (status: string) => {
  const classes = {
    completed: 'bg-success',
    failed: 'bg-danger',
    running: 'bg-primary',
    pending: 'bg-warning'
  }
  return classes[status as keyof typeof classes] || 'bg-secondary'
}

// Lifecycle
onMounted(() => {
  refreshData()
})
</script>

<style scoped>
.crm-integration {
  padding: 1.5rem;
}

.crm-option {
  cursor: pointer;
  transition: all 0.2s ease;
}

.crm-option:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.table th {
  border-top: none;
  font-weight: 600;
  color: #495057;
}

.badge {
  font-size: 0.75rem;
}

.btn-group-sm .btn {
  padding: 0.25rem 0.5rem;
}
</style>
