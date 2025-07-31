<template>
  <div class="sla-management">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-0">SLA Management</h1>
        <p class="text-muted mb-0">Configure and monitor service level agreements</p>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-primary" @click="showCreateModal = true">
          <i class="fas fa-plus me-2"></i>Create SLA
        </button>
        <button class="btn btn-outline-secondary" @click="refreshData">
          <i class="fas fa-sync-alt me-2" :class="{ 'fa-spin': loading }"></i>Refresh
        </button>
      </div>
    </div>

    <!-- SLA Overview -->
    <div class="row mb-4">
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-success mb-2">
              <i class="fas fa-check-circle fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ overview.totalSLAs }}</h3>
            <small class="text-muted">Total SLAs</small>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-primary mb-2">
              <i class="fas fa-play-circle fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ overview.activeSLAs }}</h3>
            <small class="text-muted">Active SLAs</small>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-warning mb-2">
              <i class="fas fa-exclamation-triangle fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ overview.breachedSLAs }}</h3>
            <small class="text-muted">Breached Today</small>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center">
            <div class="text-info mb-2">
              <i class="fas fa-chart-line fa-2x"></i>
            </div>
            <h3 class="mb-1">{{ overview.complianceRate }}%</h3>
            <small class="text-muted">Compliance Rate</small>
          </div>
        </div>
      </div>
    </div>

    <!-- SLA Policies Table -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-header bg-white border-bottom">
        <div class="d-flex justify-content-between align-items-center">
          <h6 class="mb-0">
            <i class="fas fa-clipboard-list me-2"></i>SLA Policies
          </h6>
          <div class="d-flex gap-2">
            <input
              v-model="searchQuery"
              type="text"
              class="form-control form-control-sm"
              placeholder="Search SLAs..."
              style="width: 200px;"
            >
            <select v-model="statusFilter" class="form-select form-select-sm" style="width: 120px;">
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>SLA Name</th>
                <th>Priority</th>
                <th>First Response</th>
                <th>Resolution Time</th>
                <th>Compliance</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="sla in filteredSLAs" :key="sla.id">
                <td>
                  <div>
                    <div class="fw-medium">{{ sla.name }}</div>
                    <small class="text-muted">{{ sla.description }}</small>
                  </div>
                </td>
                <td>
                  <span class="badge" :class="`bg-${getPriorityColor(sla.priority)}`">
                    {{ sla.priority }}
                  </span>
                </td>
                <td>
                  <span class="fw-medium">{{ formatDuration(sla.firstResponseTime) }}</span>
                </td>
                <td>
                  <span class="fw-medium">{{ formatDuration(sla.resolutionTime) }}</span>
                </td>
                <td>
                  <div class="d-flex align-items-center">
                    <span class="fw-medium me-2" :class="getComplianceColor(sla.compliance)">
                      {{ sla.compliance }}%
                    </span>
                    <div class="progress flex-grow-1" style="height: 6px; width: 60px;">
                      <div
                        class="progress-bar"
                        :class="getComplianceProgressColor(sla.compliance)"
                        :style="{ width: `${sla.compliance}%` }"
                      ></div>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="badge" :class="`bg-${getStatusColor(sla.status)}`">
                    {{ sla.status }}
                  </span>
                </td>
                <td>
                  <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" @click="editSLA(sla)">
                      <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-outline-danger" @click="deleteSLA(sla.id)">
                      <i class="fas fa-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Create/Edit Modal -->
    <div class="modal fade" :class="{ show: showCreateModal }" :style="{ display: showCreateModal ? 'block' : 'none' }">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editingSLA ? 'Edit SLA' : 'Create New SLA' }}</h5>
            <button type="button" class="btn-close" @click="closeCreateModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="saveSLA">
              <div class="mb-3">
                <label class="form-label">SLA Name *</label>
                <input
                  v-model="slaForm.name"
                  type="text"
                  class="form-control"
                  required
                  placeholder="Enter SLA name"
                >
              </div>
              
              <div class="mb-3">
                <label class="form-label">Description</label>
                <textarea
                  v-model="slaForm.description"
                  class="form-control"
                  rows="2"
                  placeholder="Describe this SLA policy"
                ></textarea>
              </div>

              <div class="row">
                <div class="col-md-6">
                  <div class="mb-3">
                    <label class="form-label">Priority *</label>
                    <select v-model="slaForm.priority" class="form-select" required>
                      <option value="">Select Priority</option>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="mb-3">
                    <label class="form-label">Status</label>
                    <select v-model="slaForm.status" class="form-select">
                      <option value="draft">Draft</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              </div>

              <div class="row">
                <div class="col-md-6">
                  <div class="mb-3">
                    <label class="form-label">First Response Time *</label>
                    <div class="input-group">
                      <input
                        v-model="slaForm.firstResponseValue"
                        type="number"
                        class="form-control"
                        required
                        min="1"
                      >
                      <select v-model="slaForm.firstResponseUnit" class="form-select">
                        <option value="minutes">Minutes</option>
                        <option value="hours">Hours</option>
                        <option value="days">Days</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="mb-3">
                    <label class="form-label">Resolution Time *</label>
                    <div class="input-group">
                      <input
                        v-model="slaForm.resolutionValue"
                        type="number"
                        class="form-control"
                        required
                        min="1"
                      >
                      <select v-model="slaForm.resolutionUnit" class="form-select">
                        <option value="minutes">Minutes</option>
                        <option value="hours">Hours</option>
                        <option value="days">Days</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeCreateModal">Cancel</button>
            <button type="button" class="btn btn-primary" @click="saveSLA" :disabled="saving">
              <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
              {{ editingSLA ? 'Update' : 'Create' }} SLA
            </button>
          </div>
        </div>
      </div>
    </div>
    <div v-if="showCreateModal" class="modal-backdrop fade show"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

// Types
interface SLA {
  id: string
  name: string
  description: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  firstResponseTime: number
  resolutionTime: number
  status: 'active' | 'inactive' | 'draft'
  compliance: number
}

// Composables
const notificationStore = useNotificationStore()

// Reactive data
const loading = ref(false)
const saving = ref(false)
const showCreateModal = ref(false)
const searchQuery = ref('')
const statusFilter = ref('')
const editingSLA = ref<SLA | null>(null)

const overview = ref({
  totalSLAs: 8,
  activeSLAs: 6,
  breachedSLAs: 3,
  complianceRate: 87
})

const slas = ref<SLA[]>([
  {
    id: '1',
    name: 'Critical Priority SLA',
    description: 'For critical priority tickets requiring immediate attention',
    priority: 'critical',
    firstResponseTime: 900,
    resolutionTime: 14400,
    status: 'active',
    compliance: 92
  },
  {
    id: '2',
    name: 'High Priority SLA',
    description: 'For high priority tickets',
    priority: 'high',
    firstResponseTime: 3600,
    resolutionTime: 28800,
    status: 'active',
    compliance: 85
  }
])

const slaForm = ref({
  name: '',
  description: '',
  priority: '',
  firstResponseValue: 1,
  firstResponseUnit: 'hours',
  resolutionValue: 8,
  resolutionUnit: 'hours',
  status: 'draft'
})

// Computed
const filteredSLAs = computed(() => {
  let filtered = slas.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(sla =>
      sla.name.toLowerCase().includes(query) ||
      sla.description.toLowerCase().includes(query)
    )
  }

  if (statusFilter.value) {
    filtered = filtered.filter(sla => sla.status === statusFilter.value)
  }

  return filtered
})

// Methods
const refreshData = () => {
  loading.value = true
  setTimeout(() => loading.value = false, 1000)
}

const editSLA = (sla: SLA) => {
  editingSLA.value = sla
  slaForm.value = {
    name: sla.name,
    description: sla.description,
    priority: sla.priority,
    firstResponseValue: Math.floor(sla.firstResponseTime / 3600),
    firstResponseUnit: 'hours',
    resolutionValue: Math.floor(sla.resolutionTime / 3600),
    resolutionUnit: 'hours',
    status: sla.status
  }
  showCreateModal.value = true
}

const deleteSLA = async (slaId: string) => {
  if (!confirm('Are you sure you want to delete this SLA?')) return
  
  try {
    slas.value = slas.value.filter(s => s.id !== slaId)
    notificationStore.success('SLA deleted successfully')
  } catch (error) {
    notificationStore.error('Failed to delete SLA')
  }
}

const saveSLA = async () => {
  saving.value = true
  try {
    const firstResponseTime = convertToSeconds(slaForm.value.firstResponseValue, slaForm.value.firstResponseUnit)
    const resolutionTime = convertToSeconds(slaForm.value.resolutionValue, slaForm.value.resolutionUnit)

    if (editingSLA.value) {
      const index = slas.value.findIndex(s => s.id === editingSLA.value!.id)
      if (index !== -1) {
        slas.value[index] = {
          ...slas.value[index],
          name: slaForm.value.name,
          description: slaForm.value.description,
          priority: slaForm.value.priority as any,
          firstResponseTime,
          resolutionTime,
          status: slaForm.value.status as any
        }
      }
      notificationStore.success('SLA updated successfully')
    } else {
      const newSLA: SLA = {
        id: Date.now().toString(),
        name: slaForm.value.name,
        description: slaForm.value.description,
        priority: slaForm.value.priority as any,
        firstResponseTime,
        resolutionTime,
        status: slaForm.value.status as any,
        compliance: 0
      }
      slas.value.push(newSLA)
      notificationStore.success('SLA created successfully')
    }
    
    closeCreateModal()
  } catch (error) {
    notificationStore.error('Failed to save SLA')
  } finally {
    saving.value = false
  }
}

const closeCreateModal = () => {
  showCreateModal.value = false
  editingSLA.value = null
  slaForm.value = {
    name: '',
    description: '',
    priority: '',
    firstResponseValue: 1,
    firstResponseUnit: 'hours',
    resolutionValue: 8,
    resolutionUnit: 'hours',
    status: 'draft'
  }
}

const convertToSeconds = (value: number, unit: string): number => {
  switch (unit) {
    case 'minutes': return value * 60
    case 'hours': return value * 3600
    case 'days': return value * 86400
    default: return value
  }
}

const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
}

const getPriorityColor = (priority: string): string => {
  const colors: Record<string, string> = {
    low: 'success',
    medium: 'warning',
    high: 'danger',
    critical: 'dark'
  }
  return colors[priority] || 'secondary'
}

const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    active: 'success',
    inactive: 'secondary',
    draft: 'warning'
  }
  return colors[status] || 'secondary'
}

const getComplianceColor = (compliance: number): string => {
  if (compliance >= 90) return 'text-success'
  if (compliance >= 75) return 'text-warning'
  return 'text-danger'
}

const getComplianceProgressColor = (compliance: number): string => {
  if (compliance >= 90) return 'bg-success'
  if (compliance >= 75) return 'bg-warning'
  return 'bg-danger'
}

// Lifecycle
onMounted(() => {
  refreshData()
})
</script>

<style scoped>
.modal.show {
  display: block !important;
}
</style>


