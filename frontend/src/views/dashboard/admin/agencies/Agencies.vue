<template>
  <div class="agencies-container">
    <div class="page-header">
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">All Agencies</h1>
          <p class="text-gray-600 mt-2">Manage and monitor all registered agencies</p>
        </div>
        <div class="flex space-x-3">
          <button
            @click="exportData"
            class="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
          >
            Export
          </button>
          <router-link
            to="/admin/agencies/create"
            class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Add Agency
          </router-link>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-lg shadow-sm border p-4 mt-6">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Search</label>
          <input
            v-model="filters.search"
            type="text"
            placeholder="Search agencies..."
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
            <option value="pending">Pending</option>
            <option value="suspended">Suspended</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Tier</label>
          <select
            v-model="filters.tier"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Tiers</option>
            <option value="premium">Premium</option>
            <option value="standard">Standard</option>
            <option value="basic">Basic</option>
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

    <!-- Agencies Table -->
    <div class="bg-white rounded-lg shadow-sm border mt-6 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Agency
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Contact
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tier
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Campaigns
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Revenue
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="agency in filteredAgencies"
              :key="agency.id"
              class="hover:bg-gray-50"
            >
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="flex-shrink-0 h-10 w-10">
                    <div class="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <span class="text-blue-600 font-medium text-sm">
                        {{ agency.name.charAt(0).toUpperCase() }}
                      </span>
                    </div>
                  </div>
                  <div class="ml-4">
                    <div class="text-sm font-medium text-gray-900">{{ agency.name }}</div>
                    <div class="text-sm text-gray-500">{{ agency.company }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">{{ agency.email }}</div>
                <div class="text-sm text-gray-500">{{ agency.phone }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="getStatusClass(agency.status)"
                  class="inline-flex px-2 py-1 text-xs font-semibold rounded-full"
                >
                  {{ agency.status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="getTierClass(agency.tier)"
                  class="inline-flex px-2 py-1 text-xs font-semibold rounded-full"
                >
                  {{ agency.tier }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ agency.campaignCount }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                ${{ agency.revenue.toLocaleString() }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex space-x-2">
                  <button
                    @click="viewAgency(agency.id)"
                    class="text-blue-600 hover:text-blue-900"
                  >
                    View
                  </button>
                  <button
                    @click="editAgency(agency.id)"
                    class="text-green-600 hover:text-green-900"
                  >
                    Edit
                  </button>
                  <button
                    @click="suspendAgency(agency.id)"
                    class="text-red-600 hover:text-red-900"
                  >
                    Suspend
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
        Showing {{ (currentPage - 1) * pageSize + 1 }} to {{ Math.min(currentPage * pageSize, totalAgencies) }} of {{ totalAgencies }} agencies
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
          :disabled="currentPage * pageSize >= totalAgencies"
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

interface Agency {
  id: string
  name: string
  company: string
  email: string
  phone: string
  status: 'active' | 'pending' | 'suspended' | 'inactive'
  tier: 'premium' | 'standard' | 'basic'
  campaignCount: number
  revenue: number
  createdAt: string
}

const router = useRouter()
const agencies = ref<Agency[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const totalAgencies = ref(0)

const filters = reactive({
  search: '',
  status: '',
  tier: ''
})

const filteredAgencies = computed(() => {
  let filtered = agencies.value
  
  if (filters.search) {
    filtered = filtered.filter(agency => 
      agency.name.toLowerCase().includes(filters.search.toLowerCase()) ||
      agency.company.toLowerCase().includes(filters.search.toLowerCase()) ||
      agency.email.toLowerCase().includes(filters.search.toLowerCase())
    )
  }
  
  if (filters.status) {
    filtered = filtered.filter(agency => agency.status === filters.status)
  }
  
  if (filters.tier) {
    filtered = filtered.filter(agency => agency.tier === filters.tier)
  }
  
  return filtered
})

const loadAgencies = async () => {
  // TODO: Implement API call to load agencies
  agencies.value = [
    {
      id: '1',
      name: 'Digital Marketing Pro',
      company: 'DMP Agency Ltd.',
      email: 'contact@dmpagency.com',
      phone: '+1 (555) 123-4567',
      status: 'active',
      tier: 'premium',
      campaignCount: 25,
      revenue: 150000,
      createdAt: '2024-01-15'
    },
    {
      id: '2',
      name: 'Creative Solutions',
      company: 'Creative Solutions Inc.',
      email: 'hello@creativesolutions.com',
      phone: '+1 (555) 234-5678',
      status: 'active',
      tier: 'standard',
      campaignCount: 12,
      revenue: 75000,
      createdAt: '2024-02-01'
    },
    {
      id: '3',
      name: 'Growth Hackers',
      company: 'Growth Hackers LLC',
      email: 'team@growthhackers.com',
      phone: '+1 (555) 345-6789',
      status: 'pending',
      tier: 'basic',
      campaignCount: 3,
      revenue: 15000,
      createdAt: '2024-03-10'
    }
  ]
  totalAgencies.value = agencies.value.length
}

const getStatusClass = (status: string) => {
  const classes = {
    active: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    suspended: 'bg-red-100 text-red-800',
    inactive: 'bg-gray-100 text-gray-800'
  }
  return classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-800'
}

const getTierClass = (tier: string) => {
  const classes = {
    premium: 'bg-purple-100 text-purple-800',
    standard: 'bg-blue-100 text-blue-800',
    basic: 'bg-gray-100 text-gray-800'
  }
  return classes[tier as keyof typeof classes] || 'bg-gray-100 text-gray-800'
}

const clearFilters = () => {
  filters.search = ''
  filters.status = ''
  filters.tier = ''
}

const exportData = () => {
  // TODO: Implement export functionality
  console.log('Exporting agencies data')
}

const viewAgency = (agencyId: string) => {
  router.push(`/admin/agencies/${agencyId}`)
}

const editAgency = (agencyId: string) => {
  router.push(`/admin/agencies/${agencyId}/edit`)
}

const suspendAgency = async (agencyId: string) => {
  if (confirm('Are you sure you want to suspend this agency?')) {
    // TODO: Implement API call to suspend agency
    console.log('Suspending agency:', agencyId)
  }
}

const previousPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

const nextPage = () => {
  if (currentPage.value * pageSize.value < totalAgencies.value) {
    currentPage.value++
  }
}

onMounted(() => {
  loadAgencies()
})
</script>

<style scoped>
.agencies-container {
  padding: 20px;
}
</style>


