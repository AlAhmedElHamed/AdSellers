<template>
  <div class="campaigns-container">
    <div class="page-header">
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">All Campaigns</h1>
          <p class="text-gray-600 mt-2">Monitor and manage campaigns across all agencies</p>
        </div>
        <div class="flex space-x-3">
          <button
            @click="exportCampaigns"
            class="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
          >
            Export
          </button>
          <button
            @click="refreshData"
            class="px-4 py-2 text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200 transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center">
          <div class="p-2 bg-blue-100 rounded-lg">
            <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Total Campaigns</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.total }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center">
          <div class="p-2 bg-green-100 rounded-lg">
            <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Active</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.active }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center">
          <div class="p-2 bg-yellow-100 rounded-lg">
            <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Pending Review</p>
            <p class="text-2xl font-semibold text-gray-900">{{ stats.pending }}</p>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow-sm border p-6">
        <div class="flex items-center">
          <div class="p-2 bg-purple-100 rounded-lg">
            <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
          </div>
          <div class="ml-4">
            <p class="text-sm font-medium text-gray-600">Total Spend</p>
            <p class="text-2xl font-semibold text-gray-900">${{ stats.totalSpend.toLocaleString() }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-lg shadow-sm border p-4 mt-6">
      <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Search</label>
          <input
            v-model="filters.search"
            type="text"
            placeholder="Search campaigns..."
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Status</label>
          <select
            v-model="filters.status"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="pending">Pending Review</option>
            <option value="rejected">Rejected</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Platform</label>
          <select
            v-model="filters.platform"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Platforms</option>
            <option value="facebook">Facebook</option>
            <option value="google">Google Ads</option>
            <option value="tiktok">TikTok</option>
            <option value="snapchat">Snapchat</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Agency</label>
          <select
            v-model="filters.agency"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Agencies</option>
            <option v-for="agency in agencies" :key="agency.id" :value="agency.id">
              {{ agency.name }}
            </option>
          </select>
        </div>
        <div class="flex items-end">
          <button
            @click="clearFilters"
            class="w-full px-3 py-2 text-gray-600 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      </div>
    </div>

    <!-- Campaigns Table -->
    <div class="bg-white rounded-lg shadow-sm border mt-6 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Campaign
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Agency
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Platform
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Budget
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Spend
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Performance
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="campaign in filteredCampaigns"
              :key="campaign.id"
              class="hover:bg-gray-50"
            >
              <td class="px-6 py-4 whitespace-nowrap">
                <div>
                  <div class="text-sm font-medium text-gray-900">{{ campaign.name }}</div>
                  <div class="text-sm text-gray-500">{{ campaign.objective }}</div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">{{ campaign.agencyName }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <img :src="getPlatformIcon(campaign.platform)" :alt="campaign.platform" class="w-5 h-5 mr-2" />
                  <span class="text-sm text-gray-900 capitalize">{{ campaign.platform }}</span>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="getStatusClass(campaign.status)"
                  class="inline-flex px-2 py-1 text-xs font-semibold rounded-full"
                >
                  {{ campaign.status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                ${{ campaign.budget.toLocaleString() }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                ${{ campaign.spend.toLocaleString() }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">
                  <div>CTR: {{ campaign.ctr }}%</div>
                  <div>CPC: ${{ campaign.cpc }}</div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex space-x-2">
                  <button
                    @click="viewCampaign(campaign.id)"
                    class="text-blue-600 hover:text-blue-900"
                  >
                    View
                  </button>
                  <button
                    v-if="campaign.status === 'pending'"
                    @click="approveCampaign(campaign.id)"
                    class="text-green-600 hover:text-green-900"
                  >
                    Approve
                  </button>
                  <button
                    v-if="campaign.status === 'pending'"
                    @click="rejectCampaign(campaign.id)"
                    class="text-red-600 hover:text-red-900"
                  >
                    Reject
                  </button>
                  <button
                    v-if="campaign.status === 'active'"
                    @click="pauseCampaign(campaign.id)"
                    class="text-yellow-600 hover:text-yellow-900"
                  >
                    Pause
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Pagination -->
    <div class="flex justify-between items-center mt-6">
      <div class="text-sm text-gray-700">
        Showing {{ (currentPage - 1) * pageSize + 1 }} to {{ Math.min(currentPage * pageSize, totalCampaigns) }} of {{ totalCampaigns }} campaigns
      </div>
      <div class="flex space-x-2">
        <button
          @click="previousPage"
          :disabled="currentPage === 1"
          class="px-3 py-2 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
        >
          Previous
        </button>
        <button
          @click="nextPage"
          :disabled="currentPage * pageSize >= totalCampaigns"
          class="px-3 py-2 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

interface Campaign {
  id: string
  name: string
  objective: string
  agencyName: string
  agencyId: string
  platform: 'facebook' | 'google' | 'tiktok' | 'snapchat'
  status: 'active' | 'paused' | 'pending' | 'rejected' | 'completed'
  budget: number
  spend: number
  ctr: number
  cpc: number
  createdAt: string
}

interface Agency {
  id: string
  name: string
}

const router = useRouter()
const campaigns = ref<Campaign[]>([])
const agencies = ref<Agency[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const totalCampaigns = ref(0)

const filters = reactive({
  search: '',
  status: '',
  platform: '',
  agency: ''
})

const stats = computed(() => {
  const total = campaigns.value.length
  const active = campaigns.value.filter(c => c.status === 'active').length
  const pending = campaigns.value.filter(c => c.status === 'pending').length
  const totalSpend = campaigns.value.reduce((sum, c) => sum + c.spend, 0)
  
  return { total, active, pending, totalSpend }
})

const filteredCampaigns = computed(() => {
  let filtered = campaigns.value
  
  if (filters.search) {
    filtered = filtered.filter(campaign => 
      campaign.name.toLowerCase().includes(filters.search.toLowerCase()) ||
      campaign.agencyName.toLowerCase().includes(filters.search.toLowerCase())
    )
  }
  
  if (filters.status) {
    filtered = filtered.filter(campaign => campaign.status === filters.status)
  }
  
  if (filters.platform) {
    filtered = filtered.filter(campaign => campaign.platform === filters.platform)
  }
  
  if (filters.agency) {
    filtered = filtered.filter(campaign => campaign.agencyId === filters.agency)
  }
  
  return filtered
})

const loadCampaigns = async () => {
  // TODO: Implement API call to load campaigns
  campaigns.value = [
    {
      id: '1',
      name: 'Summer Sale 2024',
      objective: 'Conversions',
      agencyName: 'Digital Marketing Pro',
      agencyId: '1',
      platform: 'facebook',
      status: 'active',
      budget: 10000,
      spend: 7500,
      ctr: 2.5,
      cpc: 1.25,
      createdAt: '2024-03-01'
    },
    {
      id: '2',
      name: 'Brand Awareness Q2',
      objective: 'Reach',
      agencyName: 'Creative Solutions',
      agencyId: '2',
      platform: 'google',
      status: 'pending',
      budget: 15000,
      spend: 0,
      ctr: 0,
      cpc: 0,
      createdAt: '2024-03-15'
    },
    {
      id: '3',
      name: 'Product Launch Campaign',
      objective: 'Traffic',
      agencyName: 'Growth Hackers',
      agencyId: '3',
      platform: 'tiktok',
      status: 'active',
      budget: 8000,
      spend: 3200,
      ctr: 3.8,
      cpc: 0.95,
      createdAt: '2024-03-10'
    }
  ]
  totalCampaigns.value = campaigns.value.length
}

const loadAgencies = async () => {
  // TODO: Implement API call to load agencies
  agencies.value = [
    { id: '1', name: 'Digital Marketing Pro' },
    { id: '2', name: 'Creative Solutions' },
    { id: '3', name: 'Growth Hackers' }
  ]
}

const getStatusClass = (status: string) => {
  const classes = {
    active: 'bg-green-100 text-green-800',
    paused: 'bg-yellow-100 text-yellow-800',
    pending: 'bg-blue-100 text-blue-800',
    rejected: 'bg-red-100 text-red-800',
    completed: 'bg-gray-100 text-gray-800'
  }
  return classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-800'
}

const getPlatformIcon = (platform: string) => {
  // TODO: Return actual platform icons
  return `/icons/${platform}.svg`
}

const clearFilters = () => {
  filters.search = ''
  filters.status = ''
  filters.platform = ''
  filters.agency = ''
}

const exportCampaigns = () => {
  // TODO: Implement export functionality
  console.log('Exporting campaigns data')
}

const refreshData = () => {
  loadCampaigns()
  loadAgencies()
}

const viewCampaign = (campaignId: string) => {
  router.push(`/admin/campaigns/${campaignId}`)
}

const approveCampaign = async (campaignId: string) => {
  // TODO: Implement API call to approve campaign
  console.log('Approving campaign:', campaignId)
  const campaign = campaigns.value.find(c => c.id === campaignId)
  if (campaign) {
    campaign.status = 'active'
  }
}

const rejectCampaign = async (campaignId: string) => {
  if (confirm('Are you sure you want to reject this campaign?')) {
    // TODO: Implement API call to reject campaign
    console.log('Rejecting campaign:', campaignId)
    const campaign = campaigns.value.find(c => c.id === campaignId)
    if (campaign) {
      campaign.status = 'rejected'
    }
  }
}

const pauseCampaign = async (campaignId: string) => {
  // TODO: Implement API call to pause campaign
  console.log('Pausing campaign:', campaignId)
  const campaign = campaigns.value.find(c => c.id === campaignId)
  if (campaign) {
    campaign.status = 'paused'
  }
}

const previousPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

const nextPage = () => {
  if (currentPage.value * pageSize.value < totalCampaigns.value) {
    currentPage.value++
  }
}

onMounted(() => {
  loadCampaigns()
  loadAgencies()
})
</script>

<style scoped>
.campaigns-container {
  padding: 20px;
}
</style>


