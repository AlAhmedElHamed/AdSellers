<template>
  <div class="security-monitoring">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2 class="mb-1">{{ $t('security.securityMonitoring') }}</h2>
        <p class="text-muted mb-0">{{ $t('security.monitorSecurityThreats') }}</p>
      </div>
      <div class="d-flex gap-2">
        <CoreUIFormButton 
          variant="outline-secondary" 
          @click="refreshData" 
          :loading="isLoading"
          :disabled="isLoading"
          icon="ti ti-refresh"
        >
          {{ $t('common.refresh') }}
        </CoreUIFormButton>
        <CoreUIFormButton 
          variant="primary" 
          @click="showRulesModal = true"
          icon="ti ti-shield"
        >
          {{ $t('security.manageRules') }}
        </CoreUIFormButton>
      </div>
    </div>

    <!-- Security Overview Cards -->
    <div class="row mb-4">
      <div class="col-md-3">
        <div class="card border-danger">
          <div class="card-body text-center">
            <div class="d-flex align-items-center justify-content-center mb-2">
              <i class="ti ti-alert-triangle text-danger fs-1 me-2"></i>
              <div>
                <h3 class="mb-0 text-danger">{{ securityStats.criticalThreats }}</h3>
                <small class="text-muted">{{ $t('security.criticalThreats') }}</small>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-warning">
          <div class="card-body text-center">
            <div class="d-flex align-items-center justify-content-center mb-2">
              <i class="ti ti-ban text-warning fs-1 me-2"></i>
              <div>
                <h3 class="mb-0 text-warning">{{ securityStats.blockedIPs }}</h3>
                <small class="text-muted">{{ $t('security.blockedIPs') }}</small>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-info">
          <div class="card-body text-center">
            <div class="d-flex align-items-center justify-content-center mb-2">
              <i class="ti ti-shield text-info fs-1 me-2"></i>
              <div>
                <h3 class="mb-0 text-info">{{ securityStats.activeRules }}</h3>
                <small class="text-muted">{{ $t('security.activeRules') }}</small>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-success">
          <div class="card-body text-center">
            <div class="d-flex align-items-center justify-content-center mb-2">
              <i class="ti ti-circle-check text-success fs-1 me-2"></i>
              <div>
                <h3 class="mb-0 text-success">{{ securityStats.blockedAttacks }}</h3>
                <small class="text-muted">{{ $t('security.blockedAttacks') }}</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Security Events Chart -->
    <div class="row mb-4">
      <div class="col-md-8">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">
              <i class="ti ti-chart-line text-primary me-2"></i>
              {{ $t('security.securityEventsOverTime') }}
            </h5>
          </div>
          <div class="card-body">
            <canvas ref="eventsChart" height="300"></canvas>
          </div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">
              <i class="ti ti-chart-pie text-primary me-2"></i>
              {{ $t('security.threatTypes') }}
            </h5>
          </div>
          <div class="card-body">
            <canvas ref="threatTypesChart" height="300"></canvas>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Security Events -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h5 class="mb-0">
              <i class="ti ti-list text-primary me-2"></i>
              {{ $t('security.recentSecurityEvents') }}
            </h5>
            <div class="d-flex gap-2">
              <CoreUIFormSelect
                v-model="eventFilter"
                size="sm"
                style="width: auto;"
                :options="[
                  { value: '', text: $t('common.all') },
                  { value: 'threat_detected', text: $t('security.threatDetected') },
                  { value: 'ip_blocked', text: $t('security.ipBlocked') },
                  { value: 'rule_triggered', text: $t('security.ruleTriggered') },
                  { value: 'attack_blocked', text: $t('security.attackBlocked') }
                ]"
              />
            </div>
          </div>
          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-sm mb-0">
                <thead class="table-light">
                  <tr>
                    <th>{{ $t('common.timestamp') }}</th>
                    <th>{{ $t('security.eventType') }}</th>
                    <th>{{ $t('security.severity') }}</th>
                    <th>{{ $t('security.source') }}</th>
                    <th>{{ $t('common.description') }}</th>
                    <th>{{ $t('common.actions') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="filteredEvents.length === 0">
                    <td colspan="6" class="text-center py-3 text-muted">
                      {{ $t('security.noSecurityEvents') }}
                    </td>
                  </tr>
                  <tr v-else v-for="event in filteredEvents.slice(0, 20)" :key="event.id">
                    <td>
                      <span class="small">{{ formatTime(event.timestamp) }}</span>
                    </td>
                    <td>
                      <span class="badge small" :class="getEventTypeClass(event.type)">
                        {{ $t(`security.eventTypes.${event.type}`) }}
                      </span>
                    </td>
                    <td>
                      <span class="badge small" :class="getSeverityClass(event.severity)">
                        {{ $t(`security.severity.${event.severity}`) }}
                      </span>
                    </td>
                    <td>
                      <span class="small">{{ event.source || 'N/A' }}</span>
                    </td>
                    <td>
                      <span class="small">{{ event.description }}</span>
                    </td>
                    <td>
                      <div class="btn-group btn-group-sm">
                        <CoreUIFormButton 
                          v-if="event.type === 'ip_blocked'"
                          variant="outline-success" 
                          size="sm"
                          @click="unblockIP(event.source)"
                          :title="$t('security.unblockIP')"
                          icon="ti ti-lock-open"
                          iconOnly
                        />
                        <CoreUIFormButton 
                          variant="outline-primary" 
                          size="sm"
                          @click="viewEventDetails(event)"
                          :title="$t('common.viewDetails')"
                          icon="ti ti-eye"
                          iconOnly
                        />
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Blocked IPs -->
    <div class="row mb-4">
      <div class="col-md-6">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">
              <i class="ti ti-ban text-danger me-2"></i>
              {{ $t('security.blockedIPs') }}
            </h5>
          </div>
          <div class="card-body">
            <div v-if="blockedIPs.length === 0" class="text-center py-3 text-muted">
              {{ $t('security.noBlockedIPs') }}
            </div>
            <div v-else class="list-group list-group-flush">
              <div v-for="ip in blockedIPs.slice(0, 10)" :key="ip.ip" class="list-group-item d-flex justify-content-between align-items-center">
                <div>
                  <strong>{{ ip.ip }}</strong>
                  <br>
                  <small class="text-muted">
                    {{ $t('security.blockedAt') }}: {{ formatTime(ip.blockedAt) }}
                  </small>
                </div>
                <div>
                  <span class="badge bg-danger me-2">{{ ip.attempts }}</span>
                  <CoreUIFormButton 
                    variant="outline-success" 
                    size="sm"
                    @click="unblockIP(ip.ip)"
                    icon="ti ti-lock-open"
                    iconOnly
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">
              <i class="ti ti-shield text-primary me-2"></i>
              {{ $t('security.activeSecurityRules') }}
            </h5>
          </div>
          <div class="card-body">
            <div v-if="activeRules.length === 0" class="text-center py-3 text-muted">
              {{ $t('security.noActiveRules') }}
            </div>
            <div v-else class="list-group list-group-flush">
              <div v-for="rule in activeRules.slice(0, 10)" :key="rule.id" class="list-group-item d-flex justify-content-between align-items-center">
                <div>
                  <strong>{{ rule.name }}</strong>
                  <br>
                  <small class="text-muted">{{ rule.description }}</small>
                </div>
                <div>
                  <span class="badge" :class="rule.enabled ? 'bg-success' : 'bg-secondary'">
                    {{ rule.enabled ? $t('common.enabled') : $t('common.disabled') }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Security Rules Modal -->
    <div class="modal coreui-modal fade" :class="{ show: showRulesModal }" :style="{ display: showRulesModal ? 'block' : 'none' }">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="ti ti-shield text-primary me-2"></i>
              {{ $t('security.manageSecurityRules') }}
            </h5>
            <button type="button" class="btn-close" @click="showRulesModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="table-responsive">
              <table class="table table-vcenter card-table">
                <thead>
                  <tr>
                    <th>{{ $t('security.ruleName') }}</th>
                    <th>{{ $t('common.description') }}</th>
                    <th>{{ $t('security.severity') }}</th>
                    <th>{{ $t('common.status') }}</th>
                    <th class="w-1">{{ $t('common.actions') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="rule in allRules" :key="rule.id">
                    <td>{{ rule.name }}</td>
                    <td>{{ rule.description }}</td>
                    <td>
                      <span class="badge" :class="getSeverityClass(rule.severity)">
                        {{ $t(`security.severity.${rule.severity}`) }}
                      </span>
                    </td>
                    <td>
                      <CoreUIFormCheckbox
                        :id="`rule-${rule.id}`"
                        v-model="rule.enabled"
                        @change="toggleRule(rule.id, rule.enabled)"
                      />
                    </td>
                    <td>
                      <CoreUIFormButton 
                        variant="outline-primary" 
                        size="sm"
                        @click="editRule(rule)"
                        icon="ti ti-edit"
                        iconOnly
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div class="modal-footer">
            <CoreUIFormButton 
              variant="secondary" 
              @click="showRulesModal = false"
              icon="ti ti-x"
            >
              {{ $t('common.close') }}
            </CoreUIFormButton>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Backdrop -->
    <div v-if="showRulesModal" class="modal-backdrop fade show" @click="showRulesModal = false"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { Chart, registerables } from 'chart.js'
import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue'
import CoreUIFormSelect from '@/components/coreui/CoreUIFormSelect.vue'
import CoreUIFormCheckbox from '@/components/coreui/CoreUIFormCheckbox.vue' // Using Checkbox as Switch

// Mock services and stores until proper imports are available
const useNotificationStore = () => {
  return {
    addNotification: (notification: any) => {
      console.log('Notification:', notification)
    }
  }
}

const securityService = {
  getSecurityEvents: (limit: number) => {
    // Mock security events data
    return Array.from({ length: 20 }, (_, i) => ({
      id: `event-${i}`,
      timestamp: Date.now() - Math.floor(Math.random() * 86400000),
      type: ['threat_detected', 'ip_blocked', 'rule_triggered', 'attack_blocked'][Math.floor(Math.random() * 4)],
      severity: ['critical', 'high', 'medium', 'low'][Math.floor(Math.random() * 4)],
      source: `192.168.1.${Math.floor(Math.random() * 255)}`,
      description: `Security event description ${i}`
    }))
  },
  getBlockedIPs: () => {
    // Mock blocked IPs data
    return Array.from({ length: 5 }, (_, i) => ({
      ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
      blockedAt: Date.now() - Math.floor(Math.random() * 86400000),
      attempts: Math.floor(Math.random() * 10) + 1
    }))
  },
  getAllRules: () => {
    // Mock security rules data
    return Array.from({ length: 8 }, (_, i) => ({
      id: `rule-${i}`,
      name: `Security Rule ${i}`,
      description: `Description for security rule ${i}`,
      severity: ['critical', 'high', 'medium', 'low'][Math.floor(Math.random() * 4)],
      enabled: Math.random() > 0.3
    }))
  },
  unblockIP: (ip: string) => {
    console.log(`Unblocking IP: ${ip}`)
    return true
  },
  enableRule: (ruleId: string) => {
    console.log(`Enabling rule: ${ruleId}`)
    return true
  },
  disableRule: (ruleId: string) => {
    console.log(`Disabling rule: ${ruleId}`)
    return true
  }
}

// Type definitions
interface SecurityEvent {
  id: string
  timestamp: number
  type: string
  severity: string
  source: string
  description: string
}

interface SecurityRule {
  id: string
  name: string
  description: string
  severity: string
  enabled: boolean
}

Chart.register(...registerables)

const { t } = useI18n()
const notificationStore = useNotificationStore()

// Reactive data
const securityEvents = ref<SecurityEvent[]>([])
const blockedIPs = ref<any[]>([])
const allRules = ref<SecurityRule[]>([])
const isLoading = ref(false)
const eventFilter = ref('')
const showRulesModal = ref(false)

// Chart refs
const eventsChart = ref<HTMLCanvasElement>()
const threatTypesChart = ref<HTMLCanvasElement>()

// Chart instances
let eventsChartInstance: Chart | null = null
let threatTypesChartInstance: Chart | null = null

// Computed properties
const activeRules = computed(() => allRules.value.filter(rule => rule.enabled))

const filteredEvents = computed(() => {
  if (!eventFilter.value) return securityEvents.value
  return securityEvents.value.filter(event => event.type === eventFilter.value)
})

const securityStats = computed(() => {
  const criticalEvents = securityEvents.value.filter(e => e.severity === 'critical')
  const blockedAttacks = securityEvents.value.filter(e => e.type === 'attack_blocked')
  
  return {
    criticalThreats: criticalEvents.length,
    blockedIPs: blockedIPs.value.length,
    activeRules: activeRules.value.length,
    blockedAttacks: blockedAttacks.length
  }
})

onMounted(async () => {
  await loadData()
  await nextTick()
  initializeCharts()
})

// Methods
async function loadData(): Promise<void> {
  isLoading.value = true
  try {
    securityEvents.value = securityService.getSecurityEvents(100)
    blockedIPs.value = securityService.getBlockedIPs()
    allRules.value = securityService.getAllRules()
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: t('common.error'),
      message: t('security.failedToLoadData')
    })
  } finally {
    isLoading.value = false
  }
}

async function refreshData(): Promise<void> {
  await loadData()
  updateCharts()
  notificationStore.addNotification({
    type: 'success',
    title: t('common.success'),
    message: t('security.dataRefreshed')
  })
}

function initializeCharts(): void {
  initializeEventsChart()
  initializeThreatTypesChart()
}

function initializeEventsChart(): void {
  if (!eventsChart.value) return

  const ctx = eventsChart.value.getContext('2d')
  if (!ctx) return

  // Group events by hour for the last 24 hours
  const now = Date.now()
  const hours = Array.from({ length: 24 }, (_, i) => {
    const hour = new Date(now - (23 - i) * 60 * 60 * 1000)
    return hour.getHours()
  })

  const eventCounts = hours.map(hour => {
    const hourStart = new Date()
    hourStart.setHours(hour, 0, 0, 0)
    const hourEnd = new Date()
    hourEnd.setHours(hour, 59, 59, 999)
    
    return securityEvents.value.filter(event => {
      const eventTime = new Date(event.timestamp)
      return eventTime >= hourStart && eventTime <= hourEnd
    }).length
  })

  eventsChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: hours.map(h => `${h}:00`),
      datasets: [{
        label: t('security.securityEvents'),
        data: eventCounts,
        borderColor: '#dc3545',
        backgroundColor: 'rgba(220, 53, 69, 0.1)',
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1
          }
        }
      }
    }
  })
}

function initializeThreatTypesChart(): void {
  if (!threatTypesChart.value) return

  const ctx = threatTypesChart.value.getContext('2d')
  if (!ctx) return

  // Count events by type
  const eventTypes = ['threat_detected', 'ip_blocked', 'rule_triggered', 'attack_blocked']
  const typeCounts = eventTypes.map(type => 
    securityEvents.value.filter(event => event.type === type).length
  )

  threatTypesChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: eventTypes.map(type => t(`security.eventTypes.${type}`)),
      datasets: [{
        data: typeCounts,
        backgroundColor: [
          '#dc3545',
          '#fd7e14',
          '#ffc107',
          '#28a745'
        ]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom'
        }
      }
    }
  })
}

function updateCharts(): void {
  if (eventsChartInstance) {
    eventsChartInstance.destroy()
    initializeEventsChart()
  }
  if (threatTypesChartInstance) {
    threatTypesChartInstance.destroy()
    initializeThreatTypesChart()
  }
}

async function unblockIP(ip: string): Promise<void> {
  try {
    securityService.unblockIP(ip)
    notificationStore.addNotification({
      type: 'success',
      title: t('common.success'),
      message: t('security.ipUnblocked', { ip })
    })
    await loadData()
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: t('common.error'),
      message: t('security.failedToUnblockIP')
    })
  }
}

function viewEventDetails(event: SecurityEvent): void {
  console.log('View event details:', event)
  // TODO: Implement event details modal
}

function toggleRule(ruleId: string, enabled: boolean): void {
  try {
    if (enabled) {
      securityService.enableRule(ruleId)
    } else {
      securityService.disableRule(ruleId)
    }
    
    notificationStore.addNotification({
      type: 'success',
      title: t('common.success'),
      message: t('security.ruleUpdated')
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: t('common.error'),
      message: t('security.failedToUpdateRule')
    })
  }
}

function editRule(rule: SecurityRule): void {
  console.log('Edit rule:', rule)
  // TODO: Implement rule editing modal
}

// Helper functions
function getEventTypeClass(type: string): string {
  switch (type) {
    case 'threat_detected': return 'bg-danger'
    case 'ip_blocked': return 'bg-warning'
    case 'rule_triggered': return 'bg-info'
    case 'attack_blocked': return 'bg-success'
    default: return 'bg-secondary'
  }
}

function getSeverityClass(severity: string): string {
  switch (severity) {
    case 'critical': return 'bg-danger'
    case 'high': return 'bg-warning'
    case 'medium': return 'bg-info'
    case 'low': return 'bg-success'
    default: return 'bg-secondary'
  }
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString()
}
</script>

<style scoped>
.modal.show {
  display: block !important;
}

.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1040;
  width: 100vw;
  height: 100vh;
  background-color: #000;
  opacity: 0.5;
}
</style>
