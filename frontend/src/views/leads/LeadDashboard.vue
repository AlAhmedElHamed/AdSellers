<template>
  <div class="lead-dashboard">
    <!-- Page Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-1">Lead Management</h1>
        <p class="text-muted mb-0">Track and manage your leads effectively</p>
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
          class="btn btn-outline-secondary"
          @click="showImportModal = true"
        >
          <i class="fas fa-upload"></i>
          Import Leads
        </button>
        <button 
          class="btn btn-primary"
          @click="showCreateLead = true"
        >
          <i class="fas fa-plus"></i>
          Add Lead
        </button>
      </div>
    </div>

    <!-- Lead Stats Cards -->
    <div class="row mb-4">
      <div class="col-xl-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <div class="bg-primary bg-opacity-10 rounded-3 p-3">
                  <i class="fas fa-users text-primary fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <h6 class="text-muted mb-1">Total Leads</h6>
                <h3 class="mb-0">{{ stats.totalLeads }}</h3>
                <small class="text-success">
                  <i class="fas fa-arrow-up"></i>
                  {{ stats.leadGrowth }}% this month
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-xl-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <div class="bg-success bg-opacity-10 rounded-3 p-3">
                  <i class="fas fa-star text-success fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <h6 class="text-muted mb-1">Qualified Leads</h6>
                <h3 class="mb-0">{{ stats.qualifiedLeads }}</h3>
                <small class="text-info">
                  {{ Math.round((stats.qualifiedLeads / stats.totalLeads) * 100) }}% of total
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-xl-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <div class="bg-warning bg-opacity-10 rounded-3 p-3">
                  <i class="fas fa-trophy text-warning fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <h6 class="text-muted mb-1">Converted</h6>
                <h3 class="mb-0">{{ stats.convertedLeads }}</h3>
                <small class="text-success">
                  {{ stats.conversionRate.toFixed(1) }}% conversion rate
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-xl-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <div class="bg-info bg-opacity-10 rounded-3 p-3">
                  <i class="fas fa-chart-line text-info fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <h6 class="text-muted mb-1">Avg. Score</h6>
                <h3 class="mb-0">{{ stats.averageScore }}/100</h3>
                <small class="text-muted">Lead quality score</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters and Search -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-4">
            <label class="form-label">Search Leads</label>
            <div class="input-group">
              <span class="input-group-text">
                <i class="fas fa-search"></i>
              </span>
              <input
                type="text"
                class="form-control"
                placeholder="Search by name, email, or company..."
                v-model="filters.search"
                @input="debouncedSearch"
              >
            </div>
          </div>

          <div class="col-md-2">
            <label class="form-label">Status</label>
            <select class="form-select" v-model="filters.status">
              <option value="">All Status</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="qualified">Qualified</option>
              <option value="proposal_sent">Proposal Sent</option>
              <option value="won">Won</option>
              <option value="lost">Lost</option>
            </select>
          </div>

          <div class="col-md-2">
            <label class="form-label">Source</label>
            <select class="form-select" v-model="filters.source">
              <option value="">All Sources</option>
              <option value="facebook_ads">Facebook Ads</option>
              <option value="google_ads">Google Ads</option>
              <option value="linkedin_ads">LinkedIn Ads</option>
              <option value="organic_search">Organic Search</option>
              <option value="referral">Referral</option>
            </select>
          </div>

          <div class="col-md-2">
            <label class="form-label">Score Range</label>
            <select class="form-select" v-model="filters.scoreRange">
              <option value="">All Scores</option>
              <option value="high">High (80-100)</option>
              <option value="medium">Medium (50-79)</option>
              <option value="low">Low (0-49)</option>
            </select>
          </div>

          <div class="col-md-2">
            <label class="form-label">Actions</label>
            <button 
              class="btn btn-outline-secondary w-100"
              @click="clearFilters"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Lead List -->
    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white">
        <div class="d-flex justify-content-between align-items-center">
          <h5 class="mb-0">Leads ({{ filteredLeads.length }})</h5>
          <div class="d-flex gap-2">
            <button class="btn btn-sm btn-outline-secondary" @click="exportLeads">
              <i class="fas fa-download me-1"></i>
              Export
            </button>
            <div class="dropdown">
              <button 
                class="btn btn-sm btn-outline-secondary dropdown-toggle"
                type="button"
                data-bs-toggle="dropdown"
              >
                Bulk Actions
              </button>
              <ul class="dropdown-menu">
                <li><a class="dropdown-item" href="#" @click="bulkAssign">Assign to User</a></li>
                <li><a class="dropdown-item" href="#" @click="bulkUpdateStatus">Update Status</a></li>
                <li><a class="dropdown-item" href="#" @click="bulkAddTags">Add Tags</a></li>
                <li><hr class="dropdown-divider"></li>
                <li><a class="dropdown-item text-danger" href="#" @click="bulkDelete">Delete Selected</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div class="card-body p-0">
        <!-- Loading State -->
        <div v-if="loading" class="text-center py-5">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading leads...</span>
          </div>
          <p class="text-muted mt-2">Loading leads...</p>
        </div>

        <!-- Empty State -->
        <div v-else-if="filteredLeads.length === 0" class="text-center py-5">
          <div class="mb-3">
            <i class="fas fa-users text-muted" style="font-size: 3rem;"></i>
          </div>
          <h5 class="text-muted">No leads found</h5>
          <p class="text-muted mb-3">
            {{ leads.length === 0 ? 'Start generating leads with your campaigns' : 'Try adjusting your filters' }}
          </p>
          <button 
            v-if="leads.length === 0"
            class="btn btn-primary"
            @click="showCreateLead = true"
          >
            <i class="fas fa-plus"></i>
            Add Your First Lead
          </button>
        </div>

        <!-- Lead Table -->
        <div v-else class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th width="40">
                  <input 
                    type="checkbox" 
                    class="form-check-input"
                    v-model="selectAll"
                    @change="toggleSelectAll"
                  >
                </th>
                <th>Lead</th>
                <th>Company</th>
                <th>Source</th>
                <th>Status</th>
                <th>Score</th>
                <th>Assigned To</th>
                <th>Last Contact</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr 
                v-for="lead in paginatedLeads" 
                :key="lead.id"
                class="cursor-pointer"
                @click="viewLead(lead.id)"
              >
                <td @click.stop>
                  <input 
                    type="checkbox" 
                    class="form-check-input"
                    :value="lead.id"
                    v-model="selectedLeads"
                  >
                </td>
                <td>
                  <div class="d-flex align-items-center">
                    <div class="flex-shrink-0 me-3">
                      <div class="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center" style="width: 40px; height: 40px;">
                        <i class="fas fa-user text-primary"></i>
                      </div>
                    </div>
                    <div>
                      <h6 class="mb-0">{{ lead.firstName }} {{ lead.lastName }}</h6>
                      <small class="text-muted">{{ lead.email }}</small>
                    </div>
                  </div>
                </td>
                <td>
                  <div>
                    <span class="fw-bold">{{ lead.company || 'N/A' }}</span>
                    <small v-if="lead.jobTitle" class="text-muted d-block">{{ lead.jobTitle }}</small>
                  </div>
                </td>
                <td>
                  <span 
                    class="badge"
                    :class="getSourceBadgeClass(lead.source)"
                  >
                    {{ formatSource(lead.source) }}
                  </span>
                </td>
                <td>
                  <span 
                    class="badge"
                    :class="getStatusBadgeClass(lead.status)"
                  >
                    {{ formatStatus(lead.status) }}
                  </span>
                </td>
                <td>
                  <div class="d-flex align-items-center">
                    <div class="progress me-2" style="width: 60px; height: 8px;">
                      <div 
                        class="progress-bar"
                        :class="getScoreProgressClass(lead.score)"
                        :style="{ width: `${lead.score}%` }"
                      ></div>
                    </div>
                    <span class="fw-bold" :class="getScoreTextClass(lead.score)">
                      {{ lead.score }}
                    </span>
                  </div>
                </td>
                <td>
                  <span v-if="lead.assignedTo" class="badge bg-light text-dark">
                    {{ getAssignedUserName(lead.assignedTo) }}
                  </span>
                  <span v-else class="text-muted">Unassigned</span>
                </td>
                <td>
                  <span v-if="lead.lastContactedAt" class="text-muted">
                    {{ formatRelativeDate(lead.lastContactedAt) }}
                  </span>
                  <span v-else class="text-muted">Never</span>
                </td>
                <td>
                  <div class="dropdown">
                    <button 
                      class="btn btn-sm btn-outline-secondary dropdown-toggle"
                      type="button"
                      data-bs-toggle="dropdown"
                      @click.stop
                    >
                      Actions
                    </button>
                    <ul class="dropdown-menu">
                      <li>
                        <a class="dropdown-item" href="#" @click.prevent="viewLead(lead.id)">
                          <i class="fas fa-eye me-2"></i>View Details
                        </a>
                      </li>
                      <li>
                        <a class="dropdown-item" href="#" @click.prevent="editLead(lead)">
                          <i class="fas fa-edit me-2"></i>Edit
                        </a>
                      </li>
                      <li>
                        <a class="dropdown-item" href="#" @click.prevent="addNote(lead)">
                          <i class="fas fa-sticky-note me-2"></i>Add Note
                        </a>
                      </li>
                      <li>
                        <a class="dropdown-item" href="#" @click.prevent="assignLead(lead)">
                          <i class="fas fa-user-plus me-2"></i>Assign
                        </a>
                      </li>
                      <li><hr class="dropdown-divider"></li>
                      <li>
                        <a class="dropdown-item text-danger" href="#" @click.prevent="deleteLead(lead)">
                          <i class="fas fa-trash me-2"></i>Delete
                        </a>
                      </li>
                    </ul>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="d-flex justify-content-between align-items-center p-3 border-top">
          <div class="text-muted">
            Showing {{ ((currentPage - 1) * itemsPerPage) + 1 }} to 
            {{ Math.min(currentPage * itemsPerPage, filteredLeads.length) }} 
            of {{ filteredLeads.length }} leads
          </div>
          
          <nav>
            <ul class="pagination pagination-sm mb-0">
              <li class="page-item" :class="{ disabled: currentPage === 1 }">
                <button class="page-link" @click="currentPage = 1" :disabled="currentPage === 1">
                  First
                </button>
              </li>
              <li class="page-item" :class="{ disabled: currentPage === 1 }">
                <button class="page-link" @click="currentPage--" :disabled="currentPage === 1">
                  Previous
                </button>
              </li>
              
              <li 
                v-for="page in visiblePages" 
                :key="page"
                class="page-item"
                :class="{ active: page === currentPage }"
              >
                <button class="page-link" @click="currentPage = page">
                  {{ page }}
                </button>
              </li>
              
              <li class="page-item" :class="{ disabled: currentPage === totalPages }">
                <button class="page-link" @click="currentPage++" :disabled="currentPage === totalPages">
                  Next
                </button>
              </li>
              <li class="page-item" :class="{ disabled: currentPage === totalPages }">
                <button class="page-link" @click="currentPage = totalPages" :disabled="currentPage === totalPages">
                  Last
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import { leadService, type Lead } from '@/services/leadService'
import { debounce } from 'lodash-es'

// Stores
const authStore = useAuthStore()
const notificationStore = useNotificationStore()
const router = useRouter()

// Data
const loading = ref(false)
const leads = ref<Lead[]>([])
const currentPage = ref(1)
const itemsPerPage = ref(10)
const selectAll = ref(false)
const selectedLeads = ref<string[]>([])
const showCreateLead = ref(false)
const showImportModal = ref(false)

// Filters
const filters = ref({
  search: '',
  status: '',
  source: '',
  scoreRange: ''
})

// Stats
const stats = ref({
  totalLeads: 0,
  qualifiedLeads: 0,
  convertedLeads: 0,
  averageScore: 0,
  leadGrowth: 18,
  conversionRate: 0
})

// Computed
const filteredLeads = computed(() => {
  let filtered = leads.value

  if (filters.value.search) {
    const search = filters.value.search.toLowerCase()
    filtered = filtered.filter(lead => 
      `${lead.firstName} ${lead.lastName}`.toLowerCase().includes(search) ||
      lead.email.toLowerCase().includes(search) ||
      (lead.company && lead.company.toLowerCase().includes(search))
    )
  }

  if (filters.value.status) {
    filtered = filtered.filter(lead => lead.status === filters.value.status)
  }

  if (filters.value.source) {
    filtered = filtered.filter(lead => lead.source === filters.value.source)
  }

  if (filters.value.scoreRange) {
    filtered = filtered.filter(lead => {
      switch (filters.value.scoreRange) {
        case 'high': return lead.score >= 80
        case 'medium': return lead.score >= 50 && lead.score < 80
        case 'low': return lead.score < 50
        default: return true
      }
    })
  }

  return filtered
})

const totalPages = computed(() => Math.ceil(filteredLeads.value.length / itemsPerPage.value))

const paginatedLeads = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredLeads.value.slice(start, end)
})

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
const loadLeads = async () => {
  if (!authStore.currentTeam) return

  loading.value = true
  try {
    const result = await leadService.getLeads(authStore.currentTeam.id, {
      page: 1,
      limit: 1000 // Load all for client-side filtering
    })
    leads.value = result.leads
    updateStats()
  } catch (error) {
    notificationStore.error('Failed to load leads', 'Please try again later')
    console.error('Failed to load leads:', error)
  } finally {
    loading.value = false
  }
}

const updateStats = () => {
  stats.value.totalLeads = leads.value.length
  stats.value.qualifiedLeads = leads.value.filter(l => l.status === 'qualified').length
  stats.value.convertedLeads = leads.value.filter(l => l.status === 'won').length
  stats.value.averageScore = Math.round(leads.value.reduce((sum, l) => sum + l.score, 0) / leads.value.length) || 0
  stats.value.conversionRate = (stats.value.convertedLeads / stats.value.totalLeads) * 100
}

const refreshData = async () => {
  await loadLeads()
  notificationStore.success('Data refreshed successfully')
}

const clearFilters = () => {
  filters.value = {
    search: '',
    status: '',
    source: '',
    scoreRange: ''
  }
  currentPage.value = 1
}

const debouncedSearch = debounce(() => {
  currentPage.value = 1
}, 300)

const toggleSelectAll = () => {
  if (selectAll.value) {
    selectedLeads.value = paginatedLeads.value.map(lead => lead.id)
  } else {
    selectedLeads.value = []
  }
}

const viewLead = (leadId: string) => {
  router.push(`/leads/${leadId}`)
}

const editLead = (lead: Lead) => {
  console.log('Edit lead:', lead)
}

const addNote = (lead: Lead) => {
  console.log('Add note to lead:', lead)
}

const assignLead = (lead: Lead) => {
  console.log('Assign lead:', lead)
}

const deleteLead = async (lead: Lead) => {
  if (!authStore.currentTeam) return
  
  if (!confirm(`Are you sure you want to delete "${lead.firstName} ${lead.lastName}"?`)) return

  try {
    await leadService.deleteLead(authStore.currentTeam.id, lead.id)
    leads.value = leads.value.filter(l => l.id !== lead.id)
    updateStats()
    notificationStore.success('Lead deleted successfully')
  } catch (error) {
    notificationStore.error('Failed to delete lead')
  }
}

const bulkAssign = () => {
  console.log('Bulk assign leads:', selectedLeads.value)
}

const bulkUpdateStatus = () => {
  console.log('Bulk update status:', selectedLeads.value)
}

const bulkAddTags = () => {
  console.log('Bulk add tags:', selectedLeads.value)
}

const bulkDelete = () => {
  console.log('Bulk delete leads:', selectedLeads.value)
}

const exportLeads = () => {
  console.log('Export leads')
}

// Utility functions
const formatSource = (source: string) => {
  return source.split('_').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

const formatStatus = (status: string) => {
  return status.split('_').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

const formatRelativeDate = (date: Date) => {
  return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(
    Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
    'day'
  )
}

const getSourceBadgeClass = (source: string) => {
  const classes = {
    facebook_ads: 'bg-primary',
    google_ads: 'bg-warning text-dark',
    linkedin_ads: 'bg-info',
    organic_search: 'bg-success',
    referral: 'bg-secondary'
  }
  return classes[source as keyof typeof classes] || 'bg-light text-dark'
}

const getStatusBadgeClass = (status: string) => {
  const classes = {
    new: 'bg-info',
    contacted: 'bg-warning',
    qualified: 'bg-success',
    proposal_sent: 'bg-primary',
    won: 'bg-success',
    lost: 'bg-danger',
    nurturing: 'bg-secondary'
  }
  return classes[status as keyof typeof classes] || 'bg-light text-dark'
}

const getScoreProgressClass = (score: number) => {
  if (score >= 80) return 'bg-success'
  if (score >= 50) return 'bg-warning'
  return 'bg-danger'
}

const getScoreTextClass = (score: number) => {
  if (score >= 80) return 'text-success'
  if (score >= 50) return 'text-warning'
  return 'text-danger'
}

const getAssignedUserName = (userId: string) => {
  // TODO: Get user name from user service
  return 'User ' + userId.slice(-4)
}

// Watchers
watch(() => filters.value, () => {
  currentPage.value = 1
}, { deep: true })

watch(selectedLeads, () => {
  selectAll.value = selectedLeads.value.length === paginatedLeads.value.length && paginatedLeads.value.length > 0
})

// Lifecycle
onMounted(() => {
  loadLeads()
})
</script>

<style scoped>
.lead-dashboard {
  padding: 1.5rem;
}

.cursor-pointer {
  cursor: pointer;
}

.cursor-pointer:hover {
  background-color: var(--bs-gray-50);
}

.table th {
  font-weight: 600;
  font-size: 0.875rem;
  text-transform: uppercase;
}
</style>
