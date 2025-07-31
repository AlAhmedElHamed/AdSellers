<template>
  <div class="modal fade" id="adAccountsModal" tabindex="-1" aria-labelledby="adAccountsModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-xl">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="adAccountsModalLabel">
            <i :class="platformIcon" class="me-2" :style="{ color: platformColor }"></i>
            {{ platformName }} Ad Accounts
          </h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          <!-- Loading State -->
          <div v-if="isLoading" class="text-center py-5">
            <div class="spinner-border text-primary mb-3" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
            <h5>Loading Ad Accounts...</h5>
            <p class="text-muted">Fetching your {{ platformName }} ad accounts</p>
          </div>

          <!-- Ad Accounts List -->
          <div v-else-if="adAccounts.length > 0">
            <!-- Search and Filter -->
            <div class="row mb-4">
              <div class="col-md-6">
                <div class="input-group">
                  <span class="input-group-text">
                    <i class="fas fa-search"></i>
                  </span>
                  <input 
                    v-model="searchQuery" 
                    type="text" 
                    class="form-control" 
                    placeholder="Search ad accounts..."
                  >
                </div>
              </div>
              <div class="col-md-6">
                <select v-model="statusFilter" class="form-select">
                  <option value="">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="disabled">Disabled</option>
                </select>
              </div>
            </div>

            <!-- Accounts Grid -->
            <div class="row">
              <div v-for="account in filteredAccounts" :key="account.id" class="col-lg-6 mb-3">
                <div class="card h-100" :class="{ 'border-primary': selectedAccounts.includes(account.id) }">
                  <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-3">
                      <div class="form-check">
                        <input 
                          :id="`account_${account.id}`"
                          v-model="selectedAccounts" 
                          :value="account.id" 
                          class="form-check-input" 
                          type="checkbox"
                        >
                        <label :for="`account_${account.id}`" class="form-check-label fw-bold">
                          {{ account.name }}
                        </label>
                      </div>
                      <span :class="getStatusClass(account.status)">{{ account.status }}</span>
                    </div>
                    
                    <div class="account-details">
                      <div class="row text-center mb-3">
                        <div class="col-4">
                          <div class="metric">
                            <h6 class="text-primary mb-1">${{ formatNumber(account.spend) }}</h6>
                            <small class="text-muted">Total Spend</small>
                          </div>
                        </div>
                        <div class="col-4">
                          <div class="metric">
                            <h6 class="text-success mb-1">{{ formatNumber(account.impressions) }}</h6>
                            <small class="text-muted">Impressions</small>
                          </div>
                        </div>
                        <div class="col-4">
                          <div class="metric">
                            <h6 class="text-info mb-1">{{ formatNumber(account.clicks) }}</h6>
                            <small class="text-muted">Clicks</small>
                          </div>
                        </div>
                      </div>
                      
                      <div class="account-info">
                        <p class="mb-1"><strong>Account ID:</strong> {{ account.id }}</p>
                        <p class="mb-1"><strong>Currency:</strong> {{ account.currency }}</p>
                        <p class="mb-1"><strong>Time Zone:</strong> {{ account.timezone }}</p>
                        <p class="mb-0"><strong>Last Activity:</strong> {{ formatDate(account.lastActivity) }}</p>
                      </div>
                    </div>
                  </div>
                  <div class="card-footer bg-transparent">
                    <div class="d-flex justify-content-between align-items-center">
                      <small class="text-muted">{{ account.campaignCount }} campaigns</small>
                      <button class="btn btn-outline-primary btn-sm" @click="viewAccountDetails(account)">
                        <i class="fas fa-eye me-1"></i>View Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Selection Summary -->
            <div v-if="selectedAccounts.length > 0" class="alert alert-info mt-4">
              <h6><i class="fas fa-info-circle me-2"></i>Selection Summary</h6>
              <p class="mb-2">{{ selectedAccounts.length }} account(s) selected</p>
              <div class="d-flex gap-2">
                <button class="btn btn-outline-primary btn-sm" @click="selectAll">
                  Select All
                </button>
                <button class="btn btn-outline-secondary btn-sm" @click="clearSelection">
                  Clear Selection
                </button>
              </div>
            </div>
          </div>

          <!-- No Accounts State -->
          <div v-else-if="!isLoading" class="text-center py-5">
            <div class="empty-state">
              <i class="fas fa-ad fa-3x text-muted mb-3"></i>
              <h5>No Ad Accounts Found</h5>
              <p class="text-muted mb-4">We couldn't find any ad accounts for your {{ platformName }} account.</p>
              <button class="btn btn-primary" @click="refreshAccounts">
                <i class="fas fa-refresh me-2"></i>Refresh
              </button>
            </div>
          </div>

          <!-- Error State -->
          <div v-if="error" class="alert alert-danger">
            <h6><i class="fas fa-exclamation-triangle me-2"></i>Error Loading Ad Accounts</h6>
            <p class="mb-2">{{ error }}</p>
            <button class="btn btn-outline-danger btn-sm" @click="refreshAccounts">
              Try Again
            </button>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
          <button 
            type="button" 
            class="btn btn-primary" 
            :disabled="selectedAccounts.length === 0"
            @click="saveSelection"
          >
            Connect {{ selectedAccounts.length }} Account(s)
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

interface AdAccount {
  id: string
  name: string
  status: 'active' | 'paused' | 'disabled'
  currency: string
  timezone: string
  spend: number
  impressions: number
  clicks: number
  campaignCount: number
  lastActivity: string
}

const props = defineProps<{
  platform?: string
  platformName?: string
  platformIcon?: string
  platformColor?: string
}>()

const emit = defineEmits<{
  accountsSelected: [accountIds: string[]]
  viewAccount: [account: AdAccount]
}>()

const isLoading = ref(false)
const adAccounts = ref<AdAccount[]>([])
const selectedAccounts = ref<string[]>([])
const searchQuery = ref('')
const statusFilter = ref('')
const error = ref('')

// Computed properties
const filteredAccounts = computed(() => {
  let filtered = adAccounts.value
  
  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(account => 
      account.name.toLowerCase().includes(query) ||
      account.id.toLowerCase().includes(query)
    )
  }
  
  // Filter by status
  if (statusFilter.value) {
    filtered = filtered.filter(account => account.status === statusFilter.value)
  }
  
  return filtered
})

// Methods
const loadAdAccounts = async () => {
  isLoading.value = true
  error.value = ''
  
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // Mock data
    adAccounts.value = [
      {
        id: 'act_123456789',
        name: 'Main Advertising Account',
        status: 'active',
        currency: 'USD',
        timezone: 'America/New_York',
        spend: 15420.50,
        impressions: 2450000,
        clicks: 12300,
        campaignCount: 15,
        lastActivity: '2024-01-15T10:30:00Z'
      },
      {
        id: 'act_987654321',
        name: 'Secondary Ad Account',
        status: 'active',
        currency: 'USD',
        timezone: 'America/Los_Angeles',
        spend: 8750.25,
        impressions: 1200000,
        clicks: 8500,
        campaignCount: 8,
        lastActivity: '2024-01-14T15:45:00Z'
      },
      {
        id: 'act_456789123',
        name: 'Test Account',
        status: 'paused',
        currency: 'USD',
        timezone: 'America/Chicago',
        spend: 250.00,
        impressions: 50000,
        clicks: 150,
        campaignCount: 2,
        lastActivity: '2024-01-10T09:15:00Z'
      }
    ]
  } catch (err) {
    error.value = 'Failed to load ad accounts. Please try again.'
  } finally {
    isLoading.value = false
  }
}

const refreshAccounts = () => {
  loadAdAccounts()
}

const selectAll = () => {
  selectedAccounts.value = filteredAccounts.value.map(account => account.id)
}

const clearSelection = () => {
  selectedAccounts.value = []
}

const viewAccountDetails = (account: AdAccount) => {
  emit('viewAccount', account)
}

const saveSelection = () => {
  emit('accountsSelected', selectedAccounts.value)
}

const getStatusClass = (status: string) => {
  const classes = {
    active: 'badge bg-success',
    paused: 'badge bg-warning',
    disabled: 'badge bg-danger'
  }
  return classes[status as keyof typeof classes] || 'badge bg-secondary'
}

const formatNumber = (num: number) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toLocaleString()
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString()
}

// Lifecycle
onMounted(() => {
  loadAdAccounts()
})
</script>

<style scoped>
.card {
  transition: all 0.2s ease;
  border: 1px solid #e3e6f0;
}

.card:hover {
  box-shadow: 0 0.15rem 1.75rem 0 rgba(58, 59, 69, 0.15);
}

.card.border-primary {
  border-color: #4e73df !important;
  box-shadow: 0 0 0 0.2rem rgba(78, 115, 223, 0.25);
}

.metric h6 {
  font-size: 1rem;
  font-weight: 600;
}

.account-info p {
  font-size: 0.875rem;
}

.badge {
  font-size: 0.75rem;
}

.empty-state {
  padding: 2rem;
}

.spinner-border {
  width: 3rem;
  height: 3rem;
}

.form-check-input:checked {
  background-color: #4e73df;
  border-color: #4e73df;
}

.btn-outline-primary:hover {
  background-color: #4e73df;
  border-color: #4e73df;
}

.alert {
  border-radius: 0.35rem;
}

.card-footer {
  border-top: 1px solid #e3e6f0;
}
</style>


