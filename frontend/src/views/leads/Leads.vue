<template>
  <div class="leads-dashboard-wrapper">
    <!-- Dashboard Header -->
    <div class="dashboard-header mb-4">
      <div class="d-flex justify-content-between align-items-center">
        <div>
          <h1 class="h2 mb-2 text-heading fw-bold">Leads Management</h1>
          <p class="text-body mb-0">Manage and track your leads pipeline</p>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary btn-sm" @click="exportLeads">
            <i class="ti ti-download me-1"></i>
            Export
          </button>
          <button class="btn btn-primary btn-sm" @click="createLead">
            <i class="ti ti-plus me-1"></i>
            Add Lead
          </button>
          <button class="btn btn-outline-primary btn-sm" @click="refreshData">
            <i class="ti ti-refresh me-1"></i>
            Refresh
          </button>
        </div>
      </div>
    </div>
    
    <!-- Lead Metrics Cards -->
    <div class="row g-4 mb-4">
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-primary-subtle">
                <i class="ti ti-users text-primary"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ leadMetrics.total }}</div>
                <div class="stats-label">Total Leads</div>
                <div class="stats-change text-success">
                  <i class="ti ti-arrow-up"></i>
                  +{{ leadMetrics.totalChange }}% from last month
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-success-subtle">
                <i class="ti ti-user-plus text-success"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ leadMetrics.new }}</div>
                <div class="stats-label">New Leads</div>
                <div class="stats-change text-success">
                  <i class="ti ti-arrow-up"></i>
                  +{{ leadMetrics.newChange }}% this week
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-info-subtle">
                <i class="ti ti-target text-info"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ leadMetrics.qualified }}</div>
                <div class="stats-label">Qualified Leads</div>
                <div class="stats-change text-info">
                  <i class="ti ti-arrow-up"></i>
                  +{{ leadMetrics.qualifiedChange }}% this week
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-xl-3 col-md-6">
        <div class="card stats-card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="stats-icon bg-warning-subtle">
                <i class="ti ti-percentage text-warning"></i>
              </div>
              <div class="ms-3 flex-grow-1">
                <div class="stats-number">{{ leadMetrics.conversionRate }}%</div>
                <div class="stats-label">Conversion Rate</div>
                <div class="stats-change text-success">
                  <i class="ti ti-arrow-up"></i>
                  +{{ leadMetrics.conversionChange }}% this month
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Filters and Search -->
    <div class="card mb-4">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-3">
            <label class="form-label">Search</label>
            <div class="input-group">
              <span class="input-group-text">
                <i class="ti ti-search"></i>
              </span>
              <input 
                type="text" 
                class="form-control" 
                placeholder="Search leads..."
                v-model="filters.search"
                @input="debouncedSearch"
              >
            </div>
          </div>
          <div class="col-md-2">
            <label class="form-label">Status</label>
            <select class="form-select" v-model="filters.status" @change="applyFilters">
              <option value="">All Status</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="qualified">Qualified</option>
              <option value="converted">Converted</option>
              <option value="lost">Lost</option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label">Source</label>
            <select class="form-select" v-model="filters.source" @change="applyFilters">
              <option value="">All Sources</option>
              <option value="website">Website</option>
              <option value="social_media">Social Media</option>
              <option value="email">Email</option>
              <option value="referral">Referral</option>
              <option value="campaign">Campaign</option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label">Grade</label>
            <select class="form-select" v-model="filters.grade" @change="applyFilters">
              <option value="">All Grades</option>
              <option value="hot">Hot</option>
              <option value="warm">Warm</option>
              <option value="cold">Cold</option>
              <option value="unqualified">Unqualified</option>
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label">Date Range</label>
            <div class="input-group">
              <input 
                type="date" 
                class="form-control" 
                v-model="filters.startDate"
                @change="applyFilters"
              >
              <span class="input-group-text">to</span>
              <input 
                type="date" 
                class="form-control" 
                v-model="filters.endDate"
                @change="applyFilters"
              >
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Leads Table -->
    <div class="card">
      <div class="card-header">
        <div class="d-flex justify-content-between align-items-center">
          <h5 class="card-title mb-0">Leads ({{ pagination.total }})</h5>
          <div class="d-flex gap-2">
            <button class="btn btn-outline-secondary btn-sm" @click="bulkAction('export')">
              <i class="ti ti-download me-1"></i>
              Export Selected
            </button>
            <button class="btn btn-outline-primary btn-sm" @click="bulkAction('assign')">
              <i class="ti ti-user-plus me-1"></i>
              Bulk Assign
            </button>
          </div>
        </div>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>
                  <input 
                    type="checkbox" 
                    class="form-check-input"
                    v-model="selectAll"
                    @change="toggleSelectAll"
                  >
                </th>
                <th @click="sortBy('firstName')" class="sortable">
                  Name
                  <i class="ti ti-chevron-up" v-if="sort.field === 'firstName' && sort.order === 'asc'"></i>
                  <i class="ti ti-chevron-down" v-if="sort.field === 'firstName' && sort.order === 'desc'"></i>
                </th>
                <th>Contact</th>
                <th @click="sortBy('status')" class="sortable">
                  Status
                  <i class="ti ti-chevron-up" v-if="sort.field === 'status' && sort.order === 'asc'"></i>
                  <i class="ti ti-chevron-down" v-if="sort.field === 'status' && sort.order === 'desc'"></i>
                </th>
                <th @click="sortBy('score')" class="sortable">
                  Score
                  <i class="ti ti-chevron-up" v-if="sort.field === 'score' && sort.order === 'asc'"></i>
                  <i class="ti ti-chevron-down" v-if="sort.field === 'score' && sort.order === 'desc'"></i>
                </th>
                <th>Source</th>
                <th @click="sortBy('createdAt')" class="sortable">
                  Created
                  <i class="ti ti-chevron-up" v-if="sort.field === 'createdAt' && sort.order === 'asc'"></i>
                  <i class="ti ti-chevron-down" v-if="sort.field === 'createdAt' && sort.order === 'desc'"></i>
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="8" class="text-center py-4">
                  <div class="spinner-border spinner-border-sm me-2"></div>
                  Loading leads...
                </td>
              </tr>
              <tr v-else-if="leads.length === 0">
                <td colspan="8" class="text-center py-4 text-muted">
                  <i class="ti ti-users display-4 mb-3"></i>
                  <p>No leads found</p>
                </td>
              </tr>
              <tr v-else v-for="lead in leads" :key="lead.id">
                <td>
                  <input 
                    type="checkbox" 
                    class="form-check-input"
                    v-model="selectedLeads"
                    :value="lead.id"
                  >
                </td>
                <td>
                  <div class="d-flex align-items-center">
                    <div class="avatar avatar-sm me-2">
                      <span class="avatar-initial bg-primary-subtle text-primary">
                        {{ getInitials(lead.firstName, lead.lastName) }}
                      </span>
                    </div>
                    <div>
                      <div class="fw-medium">{{ lead.firstName }} {{ lead.lastName }}</div>
                      <small class="text-muted">{{ lead.company || 'No company' }}</small>
                    </div>
                  </div>
                </td>
                <td>
                  <div>
                    <div class="text-body">{{ lead.email }}</div>
                    <small class="text-muted">{{ lead.phone || 'No phone' }}</small>
                  </div>
                </td>
                <td>
                  <span :class="getStatusBadgeClass(lead.status)">{{ getStatusLabel(lead.status) }}</span>
                </td>
                <td>
                  <div class="d-flex align-items-center">
                    <div class="progress me-2" style="width: 60px; height: 6px;">
                      <div 
                        class="progress-bar" 
                        :class="getScoreProgressClass(lead.score)"
                        :style="{ width: lead.score + '%' }"
                      ></div>
                    </div>
                    <span class="text-body fw-medium">{{ lead.score }}</span>
                  </div>
                </td>
                <td>
                  <span class="badge bg-light text-dark">{{ getSourceLabel(lead.source) }}</span>
                </td>
                <td>
                  <small class="text-muted">{{ formatDate(lead.createdAt) }}</small>
                </td>
                <td>
                  <div class="dropdown">
                    <button 
                      class="btn btn-sm btn-outline-secondary dropdown-toggle"
                      type="button"
                      :id="'leadActions' + lead.id"
                      data-bs-toggle="dropdown"
                    >
                      <i class="ti ti-dots"></i>
                    </button>
                    <ul class="dropdown-menu">
                      <li><a class="dropdown-item" href="#" @click="viewLead(lead.id)">
                        <i class="ti ti-eye me-2"></i>View Details
                      </a></li>
                      <li><a class="dropdown-item" href="#" @click="editLead(lead.id)">
                        <i class="ti ti-edit me-2"></i>Edit Lead
                      </a></li>
                      <li><a class="dropdown-item" href="#" @click="scoreLead(lead.id)">
                        <i class="ti ti-target me-2"></i>Update Score
                      </a></li>
                      <li><hr class="dropdown-divider"></li>
                      <li><a class="dropdown-item text-danger" href="#" @click="deleteLead(lead.id)">
                        <i class="ti ti-trash me-2"></i>Delete
                      </a></li>
                    </ul>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      
      <!-- Pagination -->
      <div class="card-footer" v-if="pagination.pages > 1">
        <nav>
          <ul class="pagination pagination-sm justify-content-center mb-0">
            <li class="page-item" :class="{ disabled: pagination.page === 1 }">
              <a class="page-link" href="#" @click.prevent="changePage(pagination.page - 1)">
                <i class="ti ti-chevron-left"></i>
              </a>
            </li>
            <li 
              class="page-item" 
              v-for="page in getVisiblePages()" 
              :key="page"
              :class="{ active: page === pagination.page }"
            >
              <a class="page-link" href="#" @click.prevent="changePage(page)">{{ page }}</a>
            </li>
            <li class="page-item" :class="{ disabled: pagination.page === pagination.pages }">
              <a class="page-link" href="#" @click.prevent="changePage(pagination.page + 1)">
                <i class="ti ti-chevron-right"></i>
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { debounce } from 'lodash-es'

// Types
interface Lead {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  company?: string
  position?: string
  source?: string
  status: string
  score: number
  grade: string
  notes?: string
  createdAt: string
  updatedAt: string
}

interface LeadMetrics {
  total: number
  new: number
  qualified: number
  conversionRate: number
  totalChange: number
  newChange: number
  qualifiedChange: number
  conversionChange: number
}

interface Pagination {
  total: number
  page: number
  limit: number
  pages: number
}

// State
const leads = ref<Lead[]>([])
const loading = ref(false)
const selectedLeads = ref<string[]>([])
const selectAll = ref(false)

const leadMetrics = ref<LeadMetrics>({
  total: 0,
  new: 0,
  qualified: 0,
  conversionRate: 0,
  totalChange: 0,
  newChange: 0,
  qualifiedChange: 0,
  conversionChange: 0
})

const filters = reactive({
  search: '',
  status: '',
  source: '',
  grade: '',
  startDate: '',
  endDate: ''
})

const sort = reactive({
  field: 'createdAt',
  order: 'desc'
})

const pagination = ref<Pagination>({
  total: 0,
  page: 1,
  limit: 10,
  pages: 0
})

// Computed
const debouncedSearch = debounce(() => {
  applyFilters()
}, 300)

// Methods
const fetchLeads = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: pagination.value.page.toString(),
      limit: pagination.value.limit.toString(),
      ...filters,
      sortField: sort.field,
      sortOrder: sort.order
    })
    
    // Remove empty filters
    Object.keys(filters).forEach(key => {
      if (!filters[key as keyof typeof filters]) {
        params.delete(key)
      }
    })
    
    const response = await fetch(`/api/v1/leads?${params}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    })
    
    if (!response.ok) {
      throw new Error('Failed to fetch leads')
    }
    
    const data = await response.json()
    leads.value = data.data
    pagination.value = data.pagination
    
  } catch (error) {
    console.error('Error fetching leads:', error)
    // Handle error (show toast, etc.)
  } finally {
    loading.value = false
  }
}

const fetchLeadMetrics = async () => {
  try {
    // This would be a separate endpoint for metrics
    // For now, calculate from current leads data
    const total = leads.value.length
    const newLeads = leads.value.filter(lead => lead.status === 'new').length
    const qualified = leads.value.filter(lead => lead.grade === 'hot' || lead.grade === 'warm').length
    const converted = leads.value.filter(lead => lead.status === 'converted').length
    
    leadMetrics.value = {
      total,
      new: newLeads,
      qualified,
      conversionRate: total > 0 ? Math.round((converted / total) * 100) : 0,
      totalChange: 12,
      newChange: 8,
      qualifiedChange: 15,
      conversionChange: 5
    }
  } catch (error) {
    console.error('Error fetching lead metrics:', error)
  }
}

const applyFilters = () => {
  pagination.value.page = 1
  fetchLeads()
}

const sortBy = (field: string) => {
  if (sort.field === field) {
    sort.order = sort.order === 'asc' ? 'desc' : 'asc'
  } else {
    sort.field = field
    sort.order = 'asc'
  }
  fetchLeads()
}

const changePage = (page: number) => {
  if (page >= 1 && page <= pagination.value.pages) {
    pagination.value.page = page
    fetchLeads()
  }
}

const getVisiblePages = () => {
  const current = pagination.value.page
  const total = pagination.value.pages
  const delta = 2
  const range = []
  
  for (let i = Math.max(2, current - delta); i <= Math.min(total - 1, current + delta); i++) {
    range.push(i)
  }
  
  if (current - delta > 2) {
    range.unshift('...')
  }
  if (current + delta < total - 1) {
    range.push('...')
  }
  
  range.unshift(1)
  if (total > 1) {
    range.push(total)
  }
  
  return range
}

const toggleSelectAll = () => {
  if (selectAll.value) {
    selectedLeads.value = leads.value.map(lead => lead.id)
  } else {
    selectedLeads.value = []
  }
}

const getInitials = (firstName: string, lastName: string) => {
  return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase()
}

const getStatusBadgeClass = (status: string) => {
  const classes = {
    new: 'badge bg-primary',
    contacted: 'badge bg-info',
    qualified: 'badge bg-warning',
    converted: 'badge bg-success',
    lost: 'badge bg-danger'
  }
  return classes[status as keyof typeof classes] || 'badge bg-secondary'
}

const getStatusLabel = (status: string) => {
  const labels = {
    new: 'New',
    contacted: 'Contacted',
    qualified: 'Qualified',
    converted: 'Converted',
    lost: 'Lost'
  }
  return labels[status as keyof typeof labels] || status
}

const getScoreProgressClass = (score: number) => {
  if (score >= 80) return 'bg-success'
  if (score >= 60) return 'bg-warning'
  if (score >= 40) return 'bg-info'
  return 'bg-danger'
}

const getSourceLabel = (source: string) => {
  const labels = {
    website: 'Website',
    social_media: 'Social Media',
    email: 'Email',
    referral: 'Referral',
    campaign: 'Campaign'
  }
  return labels[source as keyof typeof labels] || source || 'Unknown'
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString()
}

const refreshData = () => {
  fetchLeads()
  fetchLeadMetrics()
}

const createLead = () => {
  // Navigate to create lead form or open modal
  console.log('Create lead')
}

const viewLead = (id: string) => {
  // Navigate to lead details
  console.log('View lead:', id)
}

const editLead = (id: string) => {
  // Navigate to edit lead form or open modal
  console.log('Edit lead:', id)
}

const scoreLead = (id: string) => {
  // Open score update modal
  console.log('Score lead:', id)
}

const deleteLead = (id: string) => {
  // Show confirmation and delete
  console.log('Delete lead:', id)
}

const exportLeads = () => {
  // Export all leads
  console.log('Export leads')
}

const bulkAction = (action: string) => {
  // Perform bulk action on selected leads
  console.log('Bulk action:', action, selectedLeads.value)
}

// Watchers
watch(selectedLeads, (newVal) => {
  selectAll.value = newVal.length === leads.value.length && leads.value.length > 0
})

// Lifecycle
onMounted(() => {
  fetchLeads()
  fetchLeadMetrics()
})
</script>

<style lang="scss" scoped>
.stats-card {
  transition: transform 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
  }
}

.stats-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
}

.stats-number {
  font-size: 1.75rem;
  font-weight: 600;
  line-height: 1;
  margin-bottom: 0.25rem;
}

.stats-label {
  font-size: 0.875rem;
  color: var(--bs-secondary);
  margin-bottom: 0.5rem;
}

.stats-change {
  font-size: 0.75rem;
  font-weight: 500;
}

.sortable {
  cursor: pointer;
  user-select: none;
  
  &:hover {
    background-color: var(--bs-light);
  }
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 600;
}

.progress {
  background-color: var(--bs-light);
}

.table th {
  border-top: none;
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--bs-dark);
}

.table td {
  vertical-align: middle;
  font-size: 0.875rem;
}

.dropdown-toggle::after {
  display: none;
}
</style>