<template>
  <div class="agency-approvals-container">
    <div class="page-header">
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Pending Agency Approvals</h1>
          <p class="text-gray-600 mt-2">Review and approve agency registration applications</p>
        </div>
        <div class="flex items-center space-x-4">
          <div class="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
            {{ pendingCount }} Pending
          </div>
          <button
            @click="bulkApprove"
            :disabled="selectedApplications.length === 0"
            class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors"
          >
            Approve Selected ({{ selectedApplications.length }})
          </button>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-lg shadow-sm border p-4 mt-6">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Search</label>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search by company name or email..."
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Industry</label>
          <select
            v-model="industryFilter"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Industries</option>
            <option value="technology">Technology</option>
            <option value="healthcare">Healthcare</option>
            <option value="finance">Finance</option>
            <option value="retail">Retail</option>
            <option value="education">Education</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
          <select
            v-model="dateFilter"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Time</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Applications List -->
    <div class="space-y-4 mt-6">
      <div
        v-for="application in filteredApplications"
        :key="application.id"
        class="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow"
      >
        <div class="p-6">
          <div class="flex items-start justify-between">
            <div class="flex items-start space-x-4">
              <input
                type="checkbox"
                :value="application.id"
                v-model="selectedApplications"
                class="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <div class="flex-1">
                <div class="flex items-center space-x-3">
                  <h3 class="text-lg font-semibold text-gray-900">{{ application.companyName }}</h3>
                  <span
                    :class="getPriorityClass(application.priority)"
                    class="px-2 py-1 text-xs font-medium rounded-full"
                  >
                    {{ application.priority }} Priority
                  </span>
                </div>
                <div class="mt-2 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                  <div>
                    <span class="font-medium">Contact:</span> {{ application.contactName }}
                  </div>
                  <div>
                    <span class="font-medium">Email:</span> {{ application.email }}
                  </div>
                  <div>
                    <span class="font-medium">Industry:</span> {{ application.industry }}
                  </div>
                  <div>
                    <span class="font-medium">Company Size:</span> {{ application.companySize }}
                  </div>
                  <div>
                    <span class="font-medium">Applied:</span> {{ formatDate(application.appliedAt) }}
                  </div>
                  <div>
                    <span class="font-medium">Requested Tier:</span> 
                    <span :class="getTierClass(application.requestedTier)" class="px-2 py-1 text-xs rounded-full">
                      {{ application.requestedTier }}
                    </span>
                  </div>
                </div>
                <div v-if="application.notes" class="mt-3">
                  <span class="font-medium text-sm text-gray-700">Notes:</span>
                  <p class="text-sm text-gray-600 mt-1">{{ application.notes }}</p>
                </div>
              </div>
            </div>
            <div class="flex flex-col space-y-2">
              <button
                @click="viewApplication(application)"
                class="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
              >
                View Details
              </button>
              <button
                @click="approveApplication(application.id)"
                class="px-3 py-1 text-sm bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors"
              >
                Approve
              </button>
              <button
                @click="rejectApplication(application.id)"
                class="px-3 py-1 text-sm bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition-colors"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Application Details Modal -->
    <div
      v-if="selectedApplication"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center mb-6">
          <h3 class="text-xl font-semibold">Application Details</h3>
          <button
            @click="selectedApplication = null"
            class="text-gray-400 hover:text-gray-600"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div class="space-y-6">
          <!-- Company Information -->
          <div>
            <h4 class="font-medium text-gray-900 mb-3">Company Information</h4>
            <div class="grid grid-cols-2 gap-4 text-sm">
              <div><span class="font-medium">Company Name:</span> {{ selectedApplication.companyName }}</div>
              <div><span class="font-medium">Registration Number:</span> {{ selectedApplication.registrationNumber || 'N/A' }}</div>
              <div><span class="font-medium">Industry:</span> {{ selectedApplication.industry }}</div>
              <div><span class="font-medium">Company Size:</span> {{ selectedApplication.companySize }}</div>
            </div>
          </div>
          
          <!-- Contact Information -->
          <div>
            <h4 class="font-medium text-gray-900 mb-3">Contact Information</h4>
            <div class="grid grid-cols-2 gap-4 text-sm">
              <div><span class="font-medium">Contact Name:</span> {{ selectedApplication.contactName }}</div>
              <div><span class="font-medium">Job Title:</span> {{ selectedApplication.jobTitle || 'N/A' }}</div>
              <div><span class="font-medium">Email:</span> {{ selectedApplication.email }}</div>
              <div><span class="font-medium">Phone:</span> {{ selectedApplication.phone }}</div>
            </div>
          </div>
          
          <!-- Address -->
          <div v-if="selectedApplication.address">
            <h4 class="font-medium text-gray-900 mb-3">Business Address</h4>
            <p class="text-sm text-gray-600">{{ selectedApplication.address }}</p>
          </div>
          
          <!-- Notes -->
          <div v-if="selectedApplication.notes">
            <h4 class="font-medium text-gray-900 mb-3">Additional Notes</h4>
            <p class="text-sm text-gray-600">{{ selectedApplication.notes }}</p>
          </div>
        </div>
        
        <div class="flex justify-end space-x-3 mt-6 pt-6 border-t">
          <button
            @click="rejectApplication(selectedApplication.id)"
            class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Reject
          </button>
          <button
            @click="approveApplication(selectedApplication.id)"
            class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
          >
            Approve
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

interface AgencyApplication {
  id: string
  companyName: string
  registrationNumber?: string
  industry: string
  companySize: string
  contactName: string
  jobTitle?: string
  email: string
  phone: string
  address?: string
  requestedTier: 'basic' | 'standard' | 'premium'
  priority: 'low' | 'medium' | 'high'
  notes?: string
  appliedAt: string
}

const applications = ref<AgencyApplication[]>([])
const selectedApplications = ref<string[]>([])
const selectedApplication = ref<AgencyApplication | null>(null)
const searchQuery = ref('')
const industryFilter = ref('')
const dateFilter = ref('')

const pendingCount = computed(() => applications.value.length)

const filteredApplications = computed(() => {
  let filtered = applications.value
  
  if (searchQuery.value) {
    filtered = filtered.filter(app => 
      app.companyName.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      app.email.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  }
  
  if (industryFilter.value) {
    filtered = filtered.filter(app => app.industry === industryFilter.value)
  }
  
  return filtered
})

const loadApplications = async () => {
  // TODO: Implement API call to load pending applications
  applications.value = [
    {
      id: '1',
      companyName: 'TechStart Solutions',
      registrationNumber: 'TS-2024-001',
      industry: 'technology',
      companySize: '11-50',
      contactName: 'John Smith',
      jobTitle: 'CEO',
      email: 'john@techstart.com',
      phone: '+1 (555) 123-4567',
      address: '123 Tech Street, San Francisco, CA 94105',
      requestedTier: 'standard',
      priority: 'high',
      notes: 'Established tech company looking to expand digital marketing efforts.',
      appliedAt: '2024-03-15T10:30:00Z'
    },
    {
      id: '2',
      companyName: 'HealthCare Plus',
      industry: 'healthcare',
      companySize: '51-200',
      contactName: 'Sarah Johnson',
      jobTitle: 'Marketing Director',
      email: 'sarah@healthcareplus.com',
      phone: '+1 (555) 234-5678',
      requestedTier: 'premium',
      priority: 'medium',
      notes: 'Healthcare provider seeking to improve patient acquisition through digital advertising.',
      appliedAt: '2024-03-14T14:20:00Z'
    },
    {
      id: '3',
      companyName: 'EduLearn Academy',
      industry: 'education',
      companySize: '1-10',
      contactName: 'Mike Chen',
      email: 'mike@edulearn.com',
      phone: '+1 (555) 345-6789',
      requestedTier: 'basic',
      priority: 'low',
      appliedAt: '2024-03-13T09:15:00Z'
    }
  ]
}

const getPriorityClass = (priority: string) => {
  const classes = {
    high: 'bg-red-100 text-red-800',
    medium: 'bg-yellow-100 text-yellow-800',
    low: 'bg-green-100 text-green-800'
  }
  return classes[priority as keyof typeof classes] || 'bg-gray-100 text-gray-800'
}

const getTierClass = (tier: string) => {
  const classes = {
    premium: 'bg-purple-100 text-purple-800',
    standard: 'bg-blue-100 text-blue-800',
    basic: 'bg-gray-100 text-gray-800'
  }
  return classes[tier as keyof typeof classes] || 'bg-gray-100 text-gray-800'
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const viewApplication = (application: AgencyApplication) => {
  selectedApplication.value = application
}

const approveApplication = async (applicationId: string) => {
  if (confirm('Are you sure you want to approve this application?')) {
    // TODO: Implement API call to approve application
    console.log('Approving application:', applicationId)
    applications.value = applications.value.filter(app => app.id !== applicationId)
    selectedApplication.value = null
  }
}

const rejectApplication = async (applicationId: string) => {
  if (confirm('Are you sure you want to reject this application?')) {
    // TODO: Implement API call to reject application
    console.log('Rejecting application:', applicationId)
    applications.value = applications.value.filter(app => app.id !== applicationId)
    selectedApplication.value = null
  }
}

const bulkApprove = async () => {
  if (selectedApplications.value.length === 0) return
  
  if (confirm(`Are you sure you want to approve ${selectedApplications.value.length} applications?`)) {
    // TODO: Implement API call to bulk approve applications
    console.log('Bulk approving applications:', selectedApplications.value)
    applications.value = applications.value.filter(app => !selectedApplications.value.includes(app.id))
    selectedApplications.value = []
  }
}

onMounted(() => {
  loadApplications()
})
</script>

<style scoped>
.agency-approvals-container {
  padding: 20px;
}
</style>


