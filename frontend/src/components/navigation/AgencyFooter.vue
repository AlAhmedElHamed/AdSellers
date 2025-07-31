<template>
  <footer class="app-footer bg-white border-top">
    <div class="container-fluid">
      <div class="row align-items-center py-3">
        <!-- Left side - Copyright and agency info -->
        <div class="col-md-6">
          <div class="d-flex flex-column flex-md-row align-items-md-center">
            <span class="text-muted me-md-3 mb-1 mb-md-0">
              © 2024 AdSellers. All rights reserved.
            </span>
            <div class="d-flex align-items-center text-muted small">
              <span class="me-3">Agency: {{ agencyInfo.name }}</span>
              <span class="me-3">Plan: {{ agencyInfo.plan }}</span>
              <div class="d-flex align-items-center">
                <div
                  class="status-indicator me-1"
                  :class="accountStatusClass"
                ></div>
                <span>{{ agencyInfo.status }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Right side - Performance metrics and actions -->
        <div class="col-md-6">
          <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-md-end">
            <!-- Performance Metrics -->
            <div class="d-flex align-items-center text-muted small me-md-4 mb-2 mb-md-0">
              <span class="me-3">
                <CIcon :icon="cilTask" class="me-1" />
                Active Campaigns: {{ performanceMetrics.activeCampaigns }}
              </span>
              <span class="me-3">
                <CIcon :icon="cilWallet" class="me-1" />
                Monthly Spend: ${{ performanceMetrics.monthlySpend.toLocaleString() }}
              </span>
              <span>
                <CIcon :icon="cilStar" class="me-1" />
                ROI: {{ performanceMetrics.roi }}%
              </span>
            </div>

            <!-- Quick Links -->
            <div class="d-flex align-items-center">
              <a
                href="#"
                class="text-decoration-none me-3"
                @click="openHelp"
              >
                <CIcon :icon="cilInfo" class="me-1" />
                Help Center
              </a>
              <a
                href="#"
                class="text-decoration-none me-3"
                @click="contactSupport"
              >
                <CIcon :icon="cilCommentSquare" class="me-1" />
                Support
              </a>
              
              <!-- Account Actions -->
              <div class="dropdown">
                <button
                  class="btn btn-sm btn-outline-primary dropdown-toggle"
                  type="button"
                  data-bs-toggle="dropdown"
                >
                  <CIcon :icon="cilSettings" class="me-1" />
                  Account
                </button>
                <ul class="dropdown-menu dropdown-menu-end">
                  <li>
                    <a class="dropdown-item" href="#" @click="viewBilling">
                      <CIcon :icon="cilWallet" class="me-2" />
                      Billing & Plans
                    </a>
                  </li>
                  <li>
                    <a class="dropdown-item" href="#" @click="manageTeam">
                      <CIcon :icon="cilPeople" class="me-2" />
                      Team Management
                    </a>
                  </li>
                  <li>
                    <a class="dropdown-item" href="#" @click="viewIntegrations">
                      <CIcon :icon="cilSettings" class="me-2" />
                      Integrations
                    </a>
                  </li>
                  <li><hr class="dropdown-divider" /></li>
                  <li>
                    <a class="dropdown-item" href="#" @click="downloadReports">
                      <CIcon :icon="cilCloudDownload" class="me-2" />
                      Download Reports
                    </a>
                  </li>
                  <li>
                    <a class="dropdown-item" href="#" @click="exportData">
                      <CIcon :icon="cilShare" class="me-2" />
                      Export Data
                    </a>
                  </li>
                  <li><hr class="dropdown-divider" /></li>
                  <li>
                    <a class="dropdown-item text-warning" href="#" @click="requestUpgrade">
                      <CIcon :icon="cilStar" class="me-2" />
                      Upgrade Plan
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { CIcon } from '@coreui/icons-vue'
import {
  cilTask,
  // cilTrendingUp, // Not available in CoreUI icons
  cilInfo,
  cilCommentSquare,
  cilSettings,
  cilWallet,
  cilPeople,
  // cilPlug, // Not available in CoreUI icons
  cilCloudDownload,
  cilShare,
  cilStar
} from '@coreui/icons'
import { useAuthStore } from '@/stores/auth'

interface PerformanceMetrics {
  activeCampaigns: number
  monthlySpend: number
  roi: number
}

interface AgencyInfo {
  name: string
  plan: 'Starter' | 'Professional' | 'Enterprise'
  status: 'Active' | 'Trial' | 'Suspended' | 'Expired'
}

const router = useRouter()
const authStore = useAuthStore()

const performanceMetrics = ref<PerformanceMetrics>({
  activeCampaigns: 0,
  monthlySpend: 0,
  roi: 0
})

const agencyInfo = ref<AgencyInfo>({
  name: 'Digital Marketing Pro',
  plan: 'Professional',
  status: 'Active'
})

const accountStatusClass = computed(() => {
  switch (agencyInfo.value.status) {
    case 'Active':
      return 'bg-success'
    case 'Trial':
      return 'bg-info'
    case 'Suspended':
      return 'bg-warning'
    case 'Expired':
      return 'bg-danger'
    default:
      return 'bg-secondary'
  }
})

const loadPerformanceMetrics = async () => {
  try {
    // Mock API call - replace with actual API
    await new Promise(resolve => setTimeout(resolve, 100))
    
    performanceMetrics.value = {
      activeCampaigns: 12,
      monthlySpend: 45750,
      roi: 285
    }
  } catch (error) {
    console.error('Failed to load performance metrics:', error)
  }
}

const loadAgencyInfo = async () => {
  try {
    // Mock API call - replace with actual API
    await new Promise(resolve => setTimeout(resolve, 100))
    
    // This would typically come from the auth store or agency API
    agencyInfo.value = {
      name: 'Digital Marketing Pro',
      plan: 'Professional',
      status: 'Active'
    }
  } catch (error) {
    console.error('Failed to load agency info:', error)
  }
}

const openHelp = () => {
  window.open('https://help.adsellers.com/agency', '_blank')
}

const contactSupport = () => {
  router.push('/agency/support/create')
}

const viewBilling = () => {
  router.push('/agency/billing')
}

const manageTeam = () => {
  router.push('/agency/team')
}

const viewIntegrations = () => {
  router.push('/agency/integrations')
}

const downloadReports = () => {
  // Trigger report download
  console.log('Downloading reports...')
  // Implementation would generate and download reports
}

const exportData = () => {
  router.push('/agency/data-export')
}

const requestUpgrade = () => {
  router.push('/agency/billing/upgrade')
}

onMounted(() => {
  loadPerformanceMetrics()
  loadAgencyInfo()
  
  // Refresh metrics every 5 minutes
  setInterval(loadPerformanceMetrics, 300000)
})
</script>

<style scoped>
.app-footer {
  margin-top: auto;
  min-height: 60px;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
}

.text-muted {
  color: #6c757d !important;
}

.small {
  font-size: 0.875rem;
}

@media (max-width: 768px) {
  .app-footer {
    font-size: 0.8rem;
  }
  
  .col-md-6 > div {
    justify-content: center;
    text-align: center;
  }
  
  .d-flex.align-items-center.text-muted.small {
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  
  .d-flex.align-items-center.text-muted.small.me-md-4 {
    margin-bottom: 1rem !important;
  }
}

@media (max-width: 576px) {
  .d-flex.align-items-center.text-muted.small span {
    margin-right: 0.5rem !important;
  }
  
  .dropdown {
    margin-top: 0.5rem;
  }
}
</style>


