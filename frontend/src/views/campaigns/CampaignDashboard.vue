<template>
  <div class="campaign-dashboard">
    <!-- Page Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-1">Campaign Dashboard</h1>
        <p class="text-muted mb-0">Manage and monitor your marketing campaigns</p>
      </div>
      <div class="d-flex gap-2">
        <CoreUIFormButton
          variant="outline-primary"
          @click="refreshData"
          :disabled="loading"
          :loading="loading"
          icon="ti ti-refresh"
        >
          Refresh
        </CoreUIFormButton>
        <CoreUIFormButton
          variant="primary"
          @click="showCreateCampaign = true"
          icon="ti ti-plus"
        >
          Create Campaign
        </CoreUIFormButton>
      </div>
    </div>

    <!-- Campaign Stats Cards -->
    <div class="row mb-4">
      <div class="col-xl-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0">
                <div class="bg-primary bg-opacity-10 rounded-3 p-3">
                  <i class="ti ti-speakerphone text-primary fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <h6 class="text-muted mb-1">Total Campaigns</h6>
                <h3 class="mb-0">{{ stats.totalCampaigns }}</h3>
                <small class="text-success">
                  <i class="ti ti-arrow-up"></i>
                  {{ stats.campaignGrowth }}% from last month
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
                  <i class="ti ti-player-play text-success fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <h6 class="text-muted mb-1">Active Campaigns</h6>
                <h3 class="mb-0">{{ stats.activeCampaigns }}</h3>
                <small class="text-info">
                  {{ Math.round((stats.activeCampaigns / stats.totalCampaigns) * 100) }}% of total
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
                  <i class="ti ti-currency-dollar text-warning fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <h6 class="text-muted mb-1">Total Spend</h6>
                <h3 class="mb-0">${{ formatCurrency(stats.totalSpend) }}</h3>
                <small class="text-muted">This month</small>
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
                  <i class="ti ti-users text-info fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1 ms-3">
                <h6 class="text-muted mb-1">Total Leads</h6>
                <h3 class="mb-0">{{ stats.totalLeads }}</h3>
                <small class="text-success">
                  <i class="ti ti-arrow-up"></i>
                  {{ stats.leadGrowth }}% from last week
                </small>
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
            <CoreUIFormInput
              v-model="filters.search"
              label="Search Campaigns"
              placeholder="Search by name, type, or platform..."
              icon="ti ti-search"
              @input="debouncedSearch"
            />
          </div>

          <div class="col-md-2">
            <CoreUIFormSelect
              v-model="filters.status"
              label="Status"
              icon="ti ti-status"
              :options="[
                { value: '', label: 'All Status' },
                { value: 'draft', label: 'Draft' },
                { value: 'active', label: 'Active' },
                { value: 'paused', label: 'Paused' },
                { value: 'completed', label: 'Completed' }
              ]"
            />
          </div>

          <div class="col-md-2">
            <CoreUIFormSelect
              v-model="filters.type"
              label="Type"
              icon="ti ti-category"
              :options="[
                { value: '', label: 'All Types' },
                { value: 'lead_generation', label: 'Lead Generation' },
                { value: 'brand_awareness', label: 'Brand Awareness' },
                { value: 'traffic', label: 'Traffic' },
                { value: 'conversions', label: 'Conversions' }
              ]"
            />
          </div>

          <div class="col-md-2">
            <CoreUIFormSelect
              v-model="filters.platform"
              label="Platform"
              icon="ti ti-brand-facebook"
              :options="[
                { value: '', label: 'All Platforms' },
                { value: 'facebook', label: 'Facebook' },
                { value: 'google', label: 'Google' },
                { value: 'linkedin', label: 'LinkedIn' }
              ]"
            />
          </div>

          <div class="col-md-2">
            <label class="form-label">Actions</label>
            <CoreUIFormButton
              variant="outline-secondary"
              @click="clearFilters"
              icon="ti ti-filter-off"
              class="w-100"
            >
              Clear Filters
            </CoreUIFormButton>
          </div>
        </div>
      </div>
    </div>

    <!-- Campaign List -->
    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white">
        <h5 class="mb-0">Campaigns ({{ filteredCampaigns.length }})</h5>
      </div>

      <div class="card-body p-0">
        <!-- Loading State -->
        <div v-if="loading" class="text-center py-5">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading campaigns...</span>
          </div>
          <p class="text-muted mt-2">Loading campaigns...</p>
        </div>

        <!-- Empty State -->
        <div v-else-if="filteredCampaigns.length === 0" class="text-center py-5">
          <div class="mb-3">
            <i class="fas fa-bullhorn text-muted" style="font-size: 3rem;"></i>
          </div>
          <h5 class="text-muted">No campaigns found</h5>
          <p class="text-muted mb-3">
            {{ campaigns.length === 0 ? 'Create your first campaign to get started' : 'Try adjusting your filters' }}
          </p>
          <CoreUIFormButton
            v-if="campaigns.length === 0"
            variant="primary"
            @click="showCreateCampaign = true"
            icon="ti ti-plus"
          >
            Create Your First Campaign
          </CoreUIFormButton>
        </div>

        <!-- Campaign Table -->
        <div v-else class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>Campaign</th>
                <th>Type</th>
                <th>Status</th>
                <th>Budget</th>
                <th>Spend</th>
                <th>Leads</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr 
                v-for="campaign in paginatedCampaigns" 
                :key="campaign.id"
                class="cursor-pointer"
                @click="viewCampaign(campaign.id)"
              >
                <td>
                  <div class="d-flex align-items-center">
                    <div class="flex-shrink-0 me-3">
                      <div class="bg-primary bg-opacity-10 rounded-2 p-2">
                        <i class="ti ti-speakerphone text-primary"></i>
                      </div>
                    </div>
                    <div>
                      <h6 class="mb-0">{{ campaign.name }}</h6>
                      <small class="text-muted">
                        Created {{ formatDate(campaign.createdAt) }}
                      </small>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="badge bg-light text-dark">
                    {{ formatCampaignType(campaign.type) }}
                  </span>
                </td>
                <td>
                  <span 
                    class="badge"
                    :class="getStatusBadgeClass(campaign.status)"
                  >
                    {{ formatStatus(campaign.status) }}
                  </span>
                </td>
                <td>
                  <div>
                    <strong>${{ formatCurrency(campaign.budget.amount) }}</strong>
                    <small class="text-muted d-block">
                      {{ campaign.budget.type }}
                    </small>
                  </div>
                </td>
                <td>
                  <div>
                    <strong>${{ formatCurrency(campaign.budget.spentAmount) }}</strong>
                    <small class="text-muted d-block">
                      {{ Math.round((campaign.budget.spentAmount / campaign.budget.amount) * 100) }}% used
                    </small>
                  </div>
                </td>
                <td>
                  <div>
                    <strong>{{ campaign.metrics.leads }}</strong>
                    <small class="text-muted d-block">
                      ${{ formatCurrency(campaign.metrics.costPerLead) }} CPL
                    </small>
                  </div>
                </td>
                <td>
                  <div class="dropdown">
                    <CoreUIFormButton
                      size="sm"
                      variant="outline-secondary"
                      type="button"
                      data-bs-toggle="dropdown"
                      @click.stop
                      icon="ti ti-dots-vertical"
                      class="dropdown-toggle"
                    >
                      Actions
                    </CoreUIFormButton>
                    <ul class="dropdown-menu">
                      <li>
                        <a class="dropdown-item" href="#" @click.prevent="editCampaign(campaign)">
                          <i class="ti ti-edit me-2"></i>Edit
                        </a>
                      </li>
                      <li>
                        <a class="dropdown-item" href="#" @click.prevent="duplicateCampaign(campaign)">
                          <i class="ti ti-copy me-2"></i>Duplicate
                        </a>
                      </li>
                      <li>
                        <a class="dropdown-item text-danger" href="#" @click.prevent="deleteCampaign(campaign)">
                          <i class="ti ti-trash me-2"></i>Delete
                        </a>
                      </li>
                    </ul>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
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
import { campaignService, type Campaign } from '@/services/campaignService'
import { debounce } from 'lodash-es'

// CoreUI Components
import CoreUIFormInput from '@/components/ui/CoreUIFormInput.vue'
import CoreUIFormSelect from '@/components/ui/CoreUIFormSelect.vue'
import CoreUIFormButton from '@/components/ui/CoreUIFormButton.vue'

// Stores
const authStore = useAuthStore()
const notificationStore = useNotificationStore()
const router = useRouter()

// Data
const loading = ref(false)
const campaigns = ref<Campaign[]>([])
const currentPage = ref(1)
const itemsPerPage = ref(10)
const showCreateCampaign = ref(false)

// Filters
const filters = ref({
  search: '',
  status: '',
  type: '',
  platform: ''
})

// Stats
const stats = ref({
  totalCampaigns: 0,
  activeCampaigns: 0,
  totalSpend: 0,
  totalLeads: 0,
  campaignGrowth: 15,
  leadGrowth: 23
})

// Computed
const filteredCampaigns = computed(() => {
  let filtered = campaigns.value

  if (filters.value.search) {
    const search = filters.value.search.toLowerCase()
    filtered = filtered.filter(campaign => 
      campaign.name.toLowerCase().includes(search) ||
      campaign.type.toLowerCase().includes(search)
    )
  }

  if (filters.value.status) {
    filtered = filtered.filter(campaign => campaign.status === filters.value.status)
  }

  if (filters.value.type) {
    filtered = filtered.filter(campaign => campaign.type === filters.value.type)
  }

  return filtered
})

const paginatedCampaigns = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredCampaigns.value.slice(start, end)
})

// Methods
const loadCampaigns = async () => {
  if (!authStore.currentTeam) return

  loading.value = true
  try {
    campaigns.value = await campaignService.getCampaigns(authStore.currentTeam.id)
    updateStats()
  } catch (error) {
    notificationStore.error('Failed to load campaigns', 'Please try again later')
    console.error('Failed to load campaigns:', error)
  } finally {
    loading.value = false
  }
}

const updateStats = () => {
  stats.value.totalCampaigns = campaigns.value.length
  stats.value.activeCampaigns = campaigns.value.filter(c => c.status === 'active').length
  stats.value.totalSpend = campaigns.value.reduce((sum, c) => sum + c.budget.spentAmount, 0)
  stats.value.totalLeads = campaigns.value.reduce((sum, c) => sum + c.metrics.leads, 0)
}

const refreshData = async () => {
  await loadCampaigns()
  notificationStore.success('Data refreshed successfully')
}

const clearFilters = () => {
  filters.value = {
    search: '',
    status: '',
    type: '',
    platform: ''
  }
  currentPage.value = 1
}

const debouncedSearch = debounce(() => {
  currentPage.value = 1
}, 300)

const viewCampaign = (campaignId: string) => {
  router.push(`/campaigns/${campaignId}`)
}

const editCampaign = (campaign: Campaign) => {
  // TODO: Implement edit modal
  console.log('Edit campaign:', campaign)
}

const duplicateCampaign = async (campaign: Campaign) => {
  if (!authStore.currentTeam) return

  try {
    const duplicated = await campaignService.duplicateCampaign(
      authStore.currentTeam.id,
      campaign.id,
      `${campaign.name} (Copy)`
    )
    campaigns.value.unshift(duplicated)
    updateStats()
    notificationStore.success('Campaign duplicated successfully')
  } catch (error) {
    notificationStore.error('Failed to duplicate campaign')
  }
}

const deleteCampaign = async (campaign: Campaign) => {
  if (!authStore.currentTeam) return
  
  if (!confirm(`Are you sure you want to delete "${campaign.name}"?`)) return

  try {
    await campaignService.deleteCampaign(authStore.currentTeam.id, campaign.id)
    campaigns.value = campaigns.value.filter(c => c.id !== campaign.id)
    updateStats()
    notificationStore.success('Campaign deleted successfully')
  } catch (error) {
    notificationStore.error('Failed to delete campaign')
  }
}

// Utility functions
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

const formatDate = (date: Date) => {
  return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(
    Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
    'day'
  )
}

const formatCampaignType = (type: string) => {
  return type.split('_').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

const formatStatus = (status: string) => {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const getStatusBadgeClass = (status: string) => {
  const classes = {
    draft: 'bg-secondary',
    active: 'bg-success',
    paused: 'bg-warning',
    completed: 'bg-primary',
    cancelled: 'bg-danger'
  }
  return classes[status as keyof typeof classes] || 'bg-secondary'
}

// Lifecycle
onMounted(() => {
  loadCampaigns()
})
</script>

<style scoped>
.campaign-dashboard {
  padding: 1.5rem;
}

.cursor-pointer {
  cursor: pointer;
}

.cursor-pointer:hover {
  background-color: var(--bs-gray-50);
}
</style>
