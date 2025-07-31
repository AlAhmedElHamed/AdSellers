<template>
  <footer class="app-footer bg-white border-top">
    <div class="container-fluid">
      <div class="row align-items-center py-3">
        <!-- Left side - Copyright and version info -->
        <div class="col-md-6">
          <div class="d-flex flex-column flex-md-row align-items-md-center">
            <span class="text-muted me-md-3 mb-1 mb-md-0">
              © 2024 AdSellers. All rights reserved.
            </span>
            <div class="d-flex align-items-center text-muted small">
              <span class="me-3">v{{ systemInfo.version }}</span>
              <span class="me-3">Build {{ systemInfo.buildNumber }}</span>
              <div class="d-flex align-items-center">
                <div
                  class="status-indicator me-1"
                  :class="systemStatusClass"
                ></div>
                <span>{{ systemInfo.status }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Right side - Support metrics and actions -->
        <div class="col-md-6">
          <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-md-end">
            <!-- Support Metrics -->
            <div class="d-flex align-items-center text-muted small me-md-4 mb-2 mb-md-0">
              <span class="me-3">
                <CIcon :icon="cilTask" class="me-1" />
                Active Tickets: {{ supportMetrics.activeTickets }}
              </span>
              <span class="me-3">
                <CIcon :icon="cilClock" class="me-1" />
                Avg Response: {{ supportMetrics.avgResponseTime }}
              </span>
              <span>
                <CIcon :icon="cilPeople" class="me-1" />
                Online Agents: {{ supportMetrics.onlineAgents }}
              </span>
            </div>

            <!-- Quick Links -->
            <div class="d-flex align-items-center">
              <a
                href="#"
                class="text-decoration-none me-3"
                @click="openKnowledgeBase"
              >
                <CIcon :icon="cilFile" class="me-1" />
                Knowledge Base
              </a>
              <a
                href="#"
                class="text-decoration-none me-3"
                @click="openSystemDocs"
              >
                <CIcon :icon="cilInfo" class="me-1" />
                System Docs
              </a>
              
              <!-- Emergency Actions (for senior tech support) -->
              <div v-if="canPerformEmergencyActions" class="dropdown">
                <button
                  class="btn btn-sm btn-outline-danger dropdown-toggle"
                  type="button"
                  data-bs-toggle="dropdown"
                >
                  <CIcon :icon="cilWarning" class="me-1" />
                  Emergency
                </button>
                <ul class="dropdown-menu dropdown-menu-end">
                  <li>
                    <a class="dropdown-item" href="#" @click="escalateToAdmin">
                      <CIcon :icon="cilWarning" class="me-2" />
                      Escalate to Admin
                    </a>
                  </li>
                  <li>
                    <a class="dropdown-item" href="#" @click="triggerSystemAlert">
                      <CIcon :icon="cilBell" class="me-2" />
                      System Alert
                    </a>
                  </li>
                  <li>
                    <a class="dropdown-item" href="#" @click="requestMaintenance">
                      <CIcon :icon="cilSettings" class="me-2" />
                      Request Maintenance
                    </a>
                  </li>
                  <li><hr class="dropdown-divider" /></li>
                  <li>
                    <a class="dropdown-item text-danger" href="#" @click="emergencyEscalation">
                      <CIcon :icon="cilShieldAlt" class="me-2" />
                      Emergency Escalation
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
  cilClock,
  cilPeople,
  cilFile,
  cilInfo,
  cilWarning,
  cilBell,
  cilSettings,
  cilShieldAlt
} from '@coreui/icons'
import { useAuthStore } from '@/stores/auth'
import { useSystemStore } from '@/stores/system'

interface SupportMetrics {
  activeTickets: number
  avgResponseTime: string
  onlineAgents: number
}

interface SystemInfo {
  version: string
  buildNumber: string
  status: 'Operational' | 'Degraded' | 'Maintenance' | 'Outage'
}

const router = useRouter()
const authStore = useAuthStore()
const systemStore = useSystemStore()

const supportMetrics = ref<SupportMetrics>({
  activeTickets: 0,
  avgResponseTime: '0m',
  onlineAgents: 0
})

const systemInfo = ref<SystemInfo>({
  version: '2.1.0',
  buildNumber: '20241201.1',
  status: 'Operational'
})

const canPerformEmergencyActions = computed(() => {
  return authStore.hasPermission('tech_support.emergency_actions')
})

const systemStatusClass = computed(() => {
  switch (systemInfo.value.status) {
    case 'Operational':
      return 'bg-success'
    case 'Degraded':
      return 'bg-warning'
    case 'Maintenance':
      return 'bg-info'
    case 'Outage':
      return 'bg-danger'
    default:
      return 'bg-secondary'
  }
})

const loadSupportMetrics = async () => {
  try {
    // Mock API call - replace with actual API
    await new Promise(resolve => setTimeout(resolve, 100))
    
    supportMetrics.value = {
      activeTickets: 23,
      avgResponseTime: '4.2m',
      onlineAgents: 8
    }
  } catch (error) {
    console.error('Failed to load support metrics:', error)
  }
}

const loadSystemInfo = async () => {
  try {
    // Get system status from store
    await systemStore.loadSystemStatus()
    
    systemInfo.value = {
      version: systemStore.version,
      buildNumber: systemStore.buildNumber,
      status: systemStore.status as SystemInfo['status']
    }
  } catch (error) {
    console.error('Failed to load system info:', error)
  }
}

const openKnowledgeBase = () => {
  router.push('/tech-support/knowledge-base')
}

const openSystemDocs = () => {
  window.open('https://docs.adsellers.com/tech-support', '_blank')
}

const escalateToAdmin = () => {
  router.push('/tech-support/escalations/create?type=admin')
}

const triggerSystemAlert = () => {
  // Trigger system-wide alert
  console.log('System alert triggered')
  // Implementation would send alert to all users
}

const requestMaintenance = () => {
  router.push('/tech-support/maintenance/request')
}

const emergencyEscalation = () => {
  // Emergency escalation to highest level
  router.push('/tech-support/escalations/emergency')
}

onMounted(() => {
  loadSupportMetrics()
  loadSystemInfo()
  
  // Refresh metrics every 30 seconds
  setInterval(loadSupportMetrics, 30000)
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


