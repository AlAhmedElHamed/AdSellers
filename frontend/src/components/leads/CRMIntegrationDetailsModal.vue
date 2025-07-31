<template>
  <div class="modal fade show d-block" tabindex="-1" style="background-color: rgba(0,0,0,0.5);">
    <div class="modal-dialog modal-xl">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">
            <i :class="getCRMIcon(integration.type)" class="me-2" :style="{ color: getCRMColor(integration.type) }"></i>
            {{ integration.name }} - Details
          </h5>
          <button type="button" class="btn-close" @click="$emit('close')"></button>
        </div>

        <div class="modal-body">
          <!-- Integration Status -->
          <div class="row mb-4">
            <div class="col-lg-3 col-md-6 mb-3">
              <div class="card border-0 bg-light h-100">
                <div class="card-body text-center">
                  <div class="mb-2">
                    <span 
                      class="badge fs-6"
                      :class="getStatusBadgeClass(integration.status)"
                    >
                      {{ integration.status }}
                    </span>
                  </div>
                  <h6 class="text-muted mb-0">Connection Status</h6>
                </div>
              </div>
            </div>
            
            <div class="col-lg-3 col-md-6 mb-3">
              <div class="card border-0 bg-light h-100">
                <div class="card-body text-center">
                  <h4 class="mb-1">{{ formatNumber(integration.stats.totalSynced) }}</h4>
                  <h6 class="text-muted mb-0">Total Synced</h6>
                </div>
              </div>
            </div>
            
            <div class="col-lg-3 col-md-6 mb-3">
              <div class="card border-0 bg-light h-100">
                <div class="card-body text-center">
                  <h4 class="mb-1">{{ integration.stats.successRate }}%</h4>
                  <h6 class="text-muted mb-0">Success Rate</h6>
                </div>
              </div>
            </div>
            
            <div class="col-lg-3 col-md-6 mb-3">
              <div class="card border-0 bg-light h-100">
                <div class="card-body text-center">
                  <h4 class="mb-1">{{ integration.stats.lastSync ? formatRelativeDate(integration.stats.lastSync) : 'Never' }}</h4>
                  <h6 class="text-muted mb-0">Last Sync</h6>
                </div>
              </div>
            </div>
          </div>

          <!-- Tabs -->
          <ul class="nav nav-tabs mb-4" role="tablist">
            <li class="nav-item">
              <button 
                class="nav-link"
                :class="{ active: activeTab === 'overview' }"
                @click="activeTab = 'overview'"
              >
                <i class="ti ti-chart-bar me-2"></i>Overview
              </button>
            </li>
            <li class="nav-item">
              <button 
                class="nav-link"
                :class="{ active: activeTab === 'settings' }"
                @click="activeTab = 'settings'"
              >
                <i class="ti ti-settings me-2"></i>Settings
              </button>
            </li>
            <li class="nav-item">
              <button 
                class="nav-link"
                :class="{ active: activeTab === 'logs' }"
                @click="activeTab = 'logs'"
              >
                <i class="ti ti-list me-2"></i>Sync Logs
              </button>
            </li>
          </ul>

          <!-- Tab Content -->
          <div class="tab-content">
            <!-- Overview Tab -->
            <div v-if="activeTab === 'overview'" class="tab-pane fade show active">
              <div class="row">
                <div class="col-lg-8">
                  <!-- Recent Activity -->
                  <div class="card border-0 shadow-sm">
                    <div class="card-header bg-white">
                      <h6 class="mb-0">
                        <i class="ti ti-clock me-2"></i>
                        Recent Activity
                      </h6>
                    </div>
                    <div class="card-body">
                      <div 
                        v-for="activity in recentActivity" 
                        :key="activity.id"
                        class="d-flex align-items-start mb-3"
                      >
                        <div class="flex-shrink-0 me-3">
                          <div 
                            class="rounded-circle d-flex align-items-center justify-content-center"
                            :class="getActivityMarkerClass(activity.type)"
                            style="width: 40px; height: 40px;"
                          >
                            <i :class="getActivityIcon(activity.type)" class="text-white"></i>
                          </div>
                        </div>
                        <div class="flex-grow-1">
                          <div class="d-flex justify-content-between align-items-start">
                            <div>
                              <h6 class="mb-1">{{ activity.title }}</h6>
                              <p class="text-muted mb-1">{{ activity.description }}</p>
                              <small class="text-muted">{{ formatDate(activity.timestamp) }}</small>
                            </div>
                            <span 
                              class="badge"
                              :class="getActivityBadgeClass(activity.status)"
                            >
                              {{ activity.status }}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="col-lg-4">
                  <!-- Quick Actions -->
                  <div class="card border-0 shadow-sm mb-4">
                    <div class="card-header bg-white">
                      <h6 class="mb-0">
                        <i class="ti ti-bolt me-2"></i>
                        Quick Actions
                      </h6>
                    </div>
                    <div class="card-body">
                      <div class="d-grid gap-2">
                        <CoreUIFormButton
                          variant="primary"
                          @click="syncNow"
                          :loading="syncing"
                          icon="ti ti-refresh"
                          block
                        >
                          {{ syncing ? 'Syncing...' : 'Sync Now' }}
                        </CoreUIFormButton>
                        
                        <CoreUIFormButton
                          variant="outline-secondary"
                          @click="testConnection"
                          :loading="testing"
                          icon="ti ti-plug"
                          block
                        >
                          {{ testing ? 'Testing...' : 'Test Connection' }}
                        </CoreUIFormButton>
                      </div>
                    </div>
                  </div>

                  <!-- Integration Info -->
                  <div class="card border-0 shadow-sm">
                    <div class="card-header bg-white">
                      <h6 class="mb-0">
                        <i class="fas fa-info-circle me-2"></i>
                        Integration Info
                      </h6>
                    </div>
                    <div class="card-body">
                      <div class="mb-3">
                        <small class="text-muted">CRM Type</small>
                        <div class="fw-bold">{{ formatCRMType(integration.type) }}</div>
                      </div>
                      
                      <div class="mb-3">
                        <small class="text-muted">Sync Settings</small>
                        <div>
                          <span 
                            v-for="setting in integration.syncSettings" 
                            :key="setting"
                            class="badge bg-light text-dark me-1 mb-1"
                          >
                            {{ setting }}
                          </span>
                        </div>
                      </div>
                      
                      <div>
                        <small class="text-muted">Field Mapping</small>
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
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Settings Tab -->
            <div v-if="activeTab === 'settings'" class="tab-pane fade show active">
              <form @submit.prevent="saveSettings">
                <div class="row">
                  <div class="col-lg-6">
                    <div class="card border-0 shadow-sm">
                      <div class="card-header bg-white">
                        <h6 class="mb-0">General Settings</h6>
                      </div>
                      <div class="card-body">
                        <CoreUIFormInput
                          v-model="settings.name"
                          label="Integration Name"
                          type="text"
                          :required="true"
                          icon="ti ti-tag"
                          class="mb-3"
                        />
                        
                        <CoreUIFormSelect
                          v-model="settings.syncFrequency"
                          label="Sync Frequency"
                          :options="[
                            { value: 'real-time', label: 'Real-time' },
                            { value: 'hourly', label: 'Every Hour' },
                            { value: 'daily', label: 'Daily' },
                            { value: 'weekly', label: 'Weekly' },
                            { value: 'manual', label: 'Manual Only' }
                          ]"
                          icon="ti ti-clock"
                          class="mb-3"
                        />
                        
                        <CoreUIFormCheckbox
                          v-model="settings.enableWebhooks"
                          label="Enable Webhooks"
                          help="Receive real-time updates when data changes"
                          class="mb-3"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div class="col-lg-6">
                    <div class="card border-0 shadow-sm">
                      <div class="card-header bg-white">
                        <h6 class="mb-0">Data Sync Settings</h6>
                      </div>
                      <div class="card-body">
                        <div class="mb-3">
                          <label class="form-label mb-3">Data Types to Sync</label>
                          <CoreUIFormCheckbox
                            v-model="settings.syncLeads"
                            label="Leads"
                            help="Sync lead information and status"
                            class="mb-2"
                          />
                          <CoreUIFormCheckbox
                            v-model="settings.syncContacts"
                            label="Contacts"
                            help="Sync contact details and interactions"
                            class="mb-2"
                          />
                          <CoreUIFormCheckbox
                            v-model="settings.syncCompanies"
                            label="Companies"
                            help="Sync company information and relationships"
                            class="mb-2"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div class="mt-4">
                  <CoreUIFormButton
                    type="submit"
                    variant="primary"
                    :loading="saving"
                    icon="ti ti-device-floppy"
                  >
                    {{ saving ? 'Saving...' : 'Save Settings' }}
                  </CoreUIFormButton>
                </div>
              </form>
            </div>

            <!-- Logs Tab -->
            <div v-if="activeTab === 'logs'" class="tab-pane fade show active">
              <div class="card border-0 shadow-sm">
                <div class="card-header bg-white d-flex justify-content-between align-items-center">
                  <h6 class="mb-0">Sync Logs</h6>
                  <CoreUIFormSelect
                    v-model="logFilter"
                    :options="[
                      { value: '', label: 'All Logs' },
                      { value: 'success', label: 'Success' },
                      { value: 'error', label: 'Error' }
                    ]"
                    size="sm"
                    style="width: auto;"
                  />
                </div>
                <div class="card-body">
                  <div class="table-responsive">
                    <table class="table table-hover">
                      <thead>
                        <tr>
                          <th>Timestamp</th>
                          <th>Type</th>
                          <th>Message</th>
                          <th>Records</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="log in filteredLogs" :key="log.id">
                          <td>{{ formatDate(log.timestamp) }}</td>
                          <td>
                            <span class="badge bg-light text-dark">{{ log.type }}</span>
                          </td>
                          <td>{{ log.message }}</td>
                          <td>{{ log.recordCount }}</td>
                          <td>
                            <span 
                              class="badge"
                              :class="getLogStatusBadgeClass(log.status)"
                            >
                              {{ log.status }}
                            </span>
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

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" @click="$emit('close')">
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
import CoreUIFormInput from '@/components/coreui/CoreUIFormInput.vue'
import CoreUIFormSelect from '@/components/coreui/CoreUIFormSelect.vue'
import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue'
import CoreUIFormCheckbox from '@/components/coreui/CoreUIFormCheckbox.vue'

// Props & Emits
const props = defineProps<{ integration: any }>()
const emit = defineEmits<{ close: [], updated: [] }>()

// Store
const notificationStore = useNotificationStore()

// Data
const activeTab = ref('overview')
const syncing = ref(false)
const testing = ref(false)
const saving = ref(false)
const logFilter = ref('')

const settings = ref({
  name: props.integration.name,
  syncFrequency: 'daily',
  enableWebhooks: true,
  syncLeads: true,
  syncContacts: true,
  syncCompanies: false
})

const recentActivity = ref([
  {
    id: 1,
    type: 'sync',
    title: 'Full Sync Completed',
    description: 'Successfully synced 1,247 records',
    status: 'success',
    timestamp: new Date('2024-01-15T10:30:00')
  },
  {
    id: 2,
    type: 'error',
    title: 'Sync Error',
    description: 'Failed to sync 3 records due to validation errors',
    status: 'error',
    timestamp: new Date('2024-01-15T09:15:00')
  }
])

const syncLogs = ref([
  {
    id: 1,
    timestamp: new Date('2024-01-15T10:30:00'),
    type: 'Full Sync',
    message: 'Successfully synced all records',
    recordCount: 1247,
    status: 'success'
  },
  {
    id: 2,
    timestamp: new Date('2024-01-15T09:15:00'),
    type: 'Incremental',
    message: 'Validation error for 3 records',
    recordCount: 89,
    status: 'error'
  }
])

// Computed
const filteredLogs = computed(() => {
  if (!logFilter.value) return syncLogs.value
  return syncLogs.value.filter(log => log.status === logFilter.value)
})

// Methods
const syncNow = async () => {
  syncing.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 2000))
    notificationStore.success('Sync completed successfully')
    emit('updated')
  } finally {
    syncing.value = false
  }
}

const testConnection = async () => {
  testing.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1500))
    notificationStore.success('Connection test successful')
  } finally {
    testing.value = false
  }
}

const saveSettings = async () => {
  saving.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    notificationStore.success('Settings saved successfully')
    emit('updated')
  } finally {
    saving.value = false
  }
}

// Utility functions
const formatNumber = (num: number) => num >= 1000 ? (num / 1000).toFixed(1) + 'K' : num.toString()
const formatRelativeDate = (date: Date) => new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24)), 'day')
const formatDate = (date: Date) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date)

const getCRMIcon = (type: string) => ({ salesforce: 'fab fa-salesforce', hubspot: 'fas fa-hubspot', pipedrive: 'fas fa-chart-line' }[type] || 'fas fa-database')
const getCRMColor = (type: string) => ({ salesforce: '#00A1E0', hubspot: '#FF7A59', pipedrive: '#1B5BF7' }[type] || '#6c757d')
const formatCRMType = (type: string) => ({ salesforce: 'Salesforce', hubspot: 'HubSpot', pipedrive: 'Pipedrive' }[type] || type)
const getStatusBadgeClass = (status: string) => ({ connected: 'bg-success', warning: 'bg-warning', error: 'bg-danger' }[status] || 'bg-secondary')
const getActivityMarkerClass = (type: string) => ({ sync: 'bg-primary', error: 'bg-danger', connection: 'bg-success' }[type] || 'bg-secondary')
const getActivityIcon = (type: string) => ({ sync: 'fas fa-sync', error: 'fas fa-exclamation-triangle', connection: 'fas fa-plug' }[type] || 'fas fa-info')
const getActivityBadgeClass = (status: string) => ({ success: 'bg-success', error: 'bg-danger', warning: 'bg-warning' }[status] || 'bg-secondary')
const getLogStatusBadgeClass = (status: string) => ({ success: 'bg-success', error: 'bg-danger', warning: 'bg-warning' }[status] || 'bg-secondary')
</script>

<style scoped>
.modal-dialog { max-width: 1200px; }
.nav-tabs .nav-link { border: none; color: #6c757d; }
.nav-tabs .nav-link.active { background-color: transparent; border-bottom: 2px solid #0d6efd; color: #0d6efd; }
</style>


