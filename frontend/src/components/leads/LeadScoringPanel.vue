<template>
  <div class="lead-scoring-panel">
    <!-- Scoring Overview Card -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-header bg-white">
        <div class="d-flex justify-content-between align-items-center">
          <h5 class="mb-0">
            <i class="ti ti-chart-line me-2"></i>
            Lead Scoring Overview
          </h5>
          <div class="d-flex gap-2">
            <CoreUIFormButton
              variant="outline-primary"
              size="small"
              @click="recalculateScore"
              :disabled="calculating"
              :loading="calculating"
              :icon="calculating ? '' : 'ti ti-calculator'"
            >
              {{ calculating ? 'Calculating...' : 'Recalculate' }}
            </CoreUIFormButton>
            <CoreUIFormButton
              variant="outline-secondary"
              size="small"
              @click="showScoringRules = true"
              icon="ti ti-settings"
            >
              Rules
            </CoreUIFormButton>
          </div>
        </div>
      </div>
      <div class="card-body">
        <div class="row align-items-center">
          <div class="col-md-4">
            <div class="text-center">
              <div class="position-relative d-inline-block">
                <svg width="120" height="120" class="score-circle">
                  <circle 
                    cx="60" 
                    cy="60" 
                    r="50" 
                    fill="none" 
                    stroke="#e9ecef" 
                    stroke-width="8"
                  />
                  <circle 
                    cx="60" 
                    cy="60" 
                    r="50" 
                    fill="none" 
                    :stroke="getScoreColor(leadScore.totalScore)" 
                    stroke-width="8"
                    stroke-linecap="round"
                    :stroke-dasharray="circumference"
                    :stroke-dashoffset="circumference - (leadScore.totalScore / 100) * circumference"
                    transform="rotate(-90 60 60)"
                  />
                </svg>
                <div class="position-absolute top-50 start-50 translate-middle text-center">
                  <div class="h2 mb-0" :class="getScoreTextClass(leadScore.totalScore)">
                    {{ leadScore.totalScore }}
                  </div>
                  <small class="text-muted">Score</small>
                </div>
              </div>
              <div class="mt-3">
                <span 
                  class="badge fs-6 px-3 py-2"
                  :class="getQualificationBadgeClass(leadScore.qualification)"
                >
                  {{ leadScore.qualification }}
                </span>
              </div>
            </div>
          </div>
          
          <div class="col-md-8">
            <div class="row g-3">
              <div class="col-6">
                <div class="d-flex align-items-center">
                  <div class="flex-shrink-0 me-3">
                    <div class="bg-primary bg-opacity-10 p-2 rounded">
                      <i class="ti ti-user text-primary"></i>
                    </div>
                  </div>
                  <div>
                    <div class="fw-bold">{{ leadScore.demographics }}</div>
                    <small class="text-muted">Demographics</small>
                  </div>
                </div>
              </div>
              
              <div class="col-6">
                <div class="d-flex align-items-center">
                  <div class="flex-shrink-0 me-3">
                    <div class="bg-success bg-opacity-10 p-2 rounded">
                      <i class="ti ti-click text-success"></i>
                    </div>
                  </div>
                  <div>
                    <div class="fw-bold">{{ leadScore.engagement }}</div>
                    <small class="text-muted">Engagement</small>
                  </div>
                </div>
              </div>
              
              <div class="col-6">
                <div class="d-flex align-items-center">
                  <div class="flex-shrink-0 me-3">
                    <div class="bg-warning bg-opacity-10 p-2 rounded">
                      <i class="ti ti-building text-warning"></i>
                    </div>
                  </div>
                  <div>
                    <div class="fw-bold">{{ leadScore.behavior }}</div>
                    <small class="text-muted">Behavior</small>
                  </div>
                </div>
              </div>
              
              <div class="col-6">
                <div class="d-flex align-items-center">
                  <div class="flex-shrink-0 me-3">
                    <div class="bg-info bg-opacity-10 p-2 rounded">
                      <i class="fas fa-building text-info"></i>
                    </div>
                  </div>
                  <div>
                    <div class="fw-bold">{{ leadScore.firmographic }}</div>
                    <small class="text-muted">Company Fit</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Scoring Breakdown -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-header bg-white">
        <h6 class="mb-0">
          <i class="ti ti-list me-2"></i>
          Scoring Breakdown
        </h6>
      </div>
      <div class="card-body">
        <div class="scoring-factors">
          <div 
            v-for="factor in scoringFactors" 
            :key="factor.id"
            class="scoring-factor mb-3"
          >
            <div class="d-flex justify-content-between align-items-center mb-2">
              <div class="d-flex align-items-center">
                <i :class="factor.icon" class="me-2" :style="{ color: factor.color }"></i>
                <span class="fw-medium">{{ factor.name }}</span>
                <small class="text-muted ms-2">({{ factor.weight }}% weight)</small>
              </div>
              <div class="d-flex align-items-center">
                <span class="badge bg-light text-dark me-2">{{ factor.score }}/{{ factor.maxScore }}</span>
                <span class="text-muted">{{ factor.impact }}%</span>
              </div>
            </div>
            
            <div class="progress" style="height: 6px;">
              <div 
                class="progress-bar"
                :style="{ 
                  width: (factor.score / factor.maxScore) * 100 + '%',
                  backgroundColor: factor.color 
                }"
              ></div>
            </div>
            
            <div class="mt-2">
              <small class="text-muted">{{ factor.description }}</small>
              <div class="mt-1">
                <span 
                  v-for="criterion in factor.criteria" 
                  :key="criterion.id"
                  class="badge me-1"
                  :class="criterion.met ? 'bg-success' : 'bg-light text-dark'"
                >
                  <i :class="criterion.met ? 'ti ti-check' : 'ti ti-x'" class="me-1"></i>
                  {{ criterion.name }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Score History -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-header bg-white">
        <h6 class="mb-0">
          <i class="ti ti-history me-2"></i>
          Score History
        </h6>
      </div>
      <div class="card-body">
        <div class="score-timeline">
          <div 
            v-for="entry in scoreHistory" 
            :key="entry.id"
            class="timeline-entry d-flex align-items-center mb-3"
          >
            <div class="timeline-marker me-3">
              <div 
                class="rounded-circle d-flex align-items-center justify-content-center"
                :class="getScoreChangeClass(entry.change)"
                style="width: 32px; height: 32px;"
              >
                <i 
                  :class="entry.change > 0 ? 'ti ti-arrow-up' : entry.change < 0 ? 'ti ti-arrow-down' : 'ti ti-minus'"
                  class="text-white"
                  style="font-size: 0.75rem;"
                ></i>
              </div>
            </div>
            
            <div class="flex-grow-1">
              <div class="d-flex justify-content-between align-items-start">
                <div>
                  <div class="fw-medium">{{ entry.reason }}</div>
                  <small class="text-muted">{{ formatDate(entry.timestamp) }}</small>
                </div>
                <div class="text-end">
                  <div class="fw-bold">{{ entry.newScore }}</div>
                  <small 
                    :class="entry.change > 0 ? 'text-success' : entry.change < 0 ? 'text-danger' : 'text-muted'"
                  >
                    {{ entry.change > 0 ? '+' : '' }}{{ entry.change }}
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Actions -->
    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white">
        <h6 class="mb-0">
          <i class="ti ti-bolt me-2"></i>
          Recommended Actions
        </h6>
      </div>
      <div class="card-body">
        <div class="row g-3">
          <div 
            v-for="action in recommendedActions" 
            :key="action.id"
            class="col-md-6"
          >
            <div class="card border h-100">
              <div class="card-body">
                <div class="d-flex align-items-start justify-content-between mb-2">
                  <div class="d-flex align-items-center">
                    <i :class="action.icon" class="me-2" :style="{ color: action.color }"></i>
                    <span class="fw-medium">{{ action.title }}</span>
                  </div>
                  <span 
                    class="badge"
                    :class="getPriorityBadgeClass(action.priority)"
                  >
                    {{ action.priority }}
                  </span>
                </div>
                
                <p class="text-muted small mb-3">{{ action.description }}</p>
                
                <div class="d-flex justify-content-between align-items-center">
                  <small class="text-muted">Impact: +{{ action.impact }} points</small>
                  <CoreUIFormButton
                    variant="outline-primary"
                    size="small"
                    @click="executeAction(action)"
                  >
                    Execute
                  </CoreUIFormButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Scoring Rules Modal -->
    <ScoringRulesModal
      v-if="showScoringRules"
      @close="showScoringRules = false"
      @updated="loadScoringData"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue'

// Mock notification service
const useNotificationStore = () => ({
  success: (message: string) => console.log('Success:', message),
  error: (message: string) => console.log('Error:', message),
  info: (message: string) => console.log('Info:', message)
})

// Mock lead service
const leadService = {
  getLeadScoring: async (teamId: string, leadId: string) => {
    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    return {
      totalScore: 85,
      qualification: 'Hot Lead',
      demographics: 42,
      engagement: 38,
      behavior: 28,
      firmographic: 35
    }
  },
  recalculateLeadScore: async (teamId: string, leadId: string) => {
    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    return { success: true }
  }
}

// Props
interface Props {
  leadId: string
}

const props = defineProps<Props>()

// Stores
const notificationStore = useNotificationStore()

// Data
const calculating = ref(false)
const showScoringRules = ref(false)

const leadScore = ref({
  totalScore: 85,
  qualification: 'Hot Lead',
  demographics: 28,
  engagement: 32,
  behavior: 15,
  firmographic: 10
})

const scoringFactors = ref([
  {
    id: 1,
    name: 'Email Engagement',
    icon: 'fas fa-envelope',
    color: '#007bff',
    weight: 25,
    score: 8,
    maxScore: 10,
    impact: 20,
    description: 'Email open rates, click-through rates, and response rates',
    criteria: [
      { id: 1, name: 'Opens emails', met: true },
      { id: 2, name: 'Clicks links', met: true },
      { id: 3, name: 'Replies to emails', met: false }
    ]
  },
  {
    id: 2,
    name: 'Website Activity',
    icon: 'fas fa-globe',
    color: '#28a745',
    weight: 20,
    score: 7,
    maxScore: 10,
    impact: 14,
    description: 'Page views, time on site, and content engagement',
    criteria: [
      { id: 1, name: 'Multiple page views', met: true },
      { id: 2, name: 'Long session duration', met: true },
      { id: 3, name: 'Downloaded resources', met: false }
    ]
  },
  {
    id: 3,
    name: 'Social Media Engagement',
    icon: 'fas fa-share-alt',
    color: '#17a2b8',
    weight: 15,
    score: 6,
    maxScore: 10,
    impact: 9,
    description: 'Social media interactions and content sharing',
    criteria: [
      { id: 1, name: 'Follows company', met: true },
      { id: 2, name: 'Engages with posts', met: false },
      { id: 3, name: 'Shares content', met: false }
    ]
  },
  {
    id: 4,
    name: 'Company Profile',
    icon: 'fas fa-building',
    color: '#ffc107',
    weight: 20,
    score: 9,
    maxScore: 10,
    impact: 18,
    description: 'Company size, industry, and revenue indicators',
    criteria: [
      { id: 1, name: 'Target industry', met: true },
      { id: 2, name: 'Appropriate company size', met: true },
      { id: 3, name: 'Growth indicators', met: true }
    ]
  },
  {
    id: 5,
    name: 'Demographics',
    icon: 'fas fa-user',
    color: '#6f42c1',
    weight: 20,
    score: 8,
    maxScore: 10,
    impact: 16,
    description: 'Job title, seniority, and decision-making authority',
    criteria: [
      { id: 1, name: 'Decision maker', met: true },
      { id: 2, name: 'Relevant job title', met: true },
      { id: 3, name: 'Budget authority', met: false }
    ]
  }
])

const scoreHistory = ref([
  {
    id: 1,
    timestamp: new Date('2024-01-15T10:30:00'),
    newScore: 85,
    change: +5,
    reason: 'Downloaded product brochure'
  },
  {
    id: 2,
    timestamp: new Date('2024-01-14T14:20:00'),
    newScore: 80,
    change: +3,
    reason: 'Attended webinar'
  },
  {
    id: 3,
    timestamp: new Date('2024-01-12T09:15:00'),
    newScore: 77,
    change: -2,
    reason: 'Email bounce detected'
  },
  {
    id: 4,
    timestamp: new Date('2024-01-10T16:45:00'),
    newScore: 79,
    change: +4,
    reason: 'Multiple page views on pricing page'
  }
])

const recommendedActions = ref([
  {
    id: 1,
    title: 'Send Personalized Email',
    description: 'Send a targeted email based on their recent website activity',
    icon: 'fas fa-envelope',
    color: '#007bff',
    priority: 'High',
    impact: 8
  },
  {
    id: 2,
    title: 'Schedule Demo Call',
    description: 'Reach out to schedule a product demonstration',
    icon: 'fas fa-phone',
    color: '#28a745',
    priority: 'High',
    impact: 12
  },
  {
    id: 3,
    title: 'Connect on LinkedIn',
    description: 'Send a connection request with personalized message',
    icon: 'fab fa-linkedin',
    color: '#0077b5',
    priority: 'Medium',
    impact: 3
  },
  {
    id: 4,
    title: 'Add to Nurture Campaign',
    description: 'Include in automated email nurture sequence',
    icon: 'fas fa-seedling',
    color: '#ffc107',
    priority: 'Medium',
    impact: 5
  }
])

// Computed
const circumference = computed(() => 2 * Math.PI * 50)

// Methods
const loadScoringData = async () => {
  try {
    const scoring = await leadService.getLeadScoring('team-id', props.leadId)
    leadScore.value = scoring
  } catch (error) {
    console.error('Failed to load scoring data:', error)
  }
}

const recalculateScore = async () => {
  calculating.value = true
  try {
    await leadService.recalculateLeadScore('team-id', props.leadId)
    await loadScoringData()
    notificationStore.success('Lead score recalculated successfully')
  } catch (error) {
    notificationStore.error('Failed to recalculate lead score')
  } finally {
    calculating.value = false
  }
}

const executeAction = async (action: any) => {
  try {
    // Execute the recommended action
    notificationStore.success(`${action.title} executed successfully`)
  } catch (error) {
    notificationStore.error(`Failed to execute ${action.title}`)
  }
}

// Utility functions
const getScoreColor = (score: number) => {
  if (score >= 80) return '#28a745'
  if (score >= 60) return '#ffc107'
  if (score >= 40) return '#fd7e14'
  return '#dc3545'
}

const getScoreTextClass = (score: number) => {
  if (score >= 80) return 'text-success'
  if (score >= 60) return 'text-warning'
  if (score >= 40) return 'text-orange'
  return 'text-danger'
}

const getQualificationBadgeClass = (qualification: string) => {
  const classes = {
    'Hot Lead': 'bg-danger',
    'Warm Lead': 'bg-warning',
    'Cold Lead': 'bg-info',
    'Qualified': 'bg-success'
  }
  return classes[qualification as keyof typeof classes] || 'bg-secondary'
}

const getScoreChangeClass = (change: number) => {
  if (change > 0) return 'bg-success'
  if (change < 0) return 'bg-danger'
  return 'bg-secondary'
}

const getPriorityBadgeClass = (priority: string) => {
  const classes = {
    'High': 'bg-danger',
    'Medium': 'bg-warning',
    'Low': 'bg-info'
  }
  return classes[priority as keyof typeof classes] || 'bg-secondary'
}

const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

// Lifecycle
onMounted(() => {
  loadScoringData()
})
</script>

<style scoped>
.lead-scoring-panel {
  padding: 1rem;
}

.score-circle {
  transform: rotate(-90deg);
}

.scoring-factor {
  border-left: 3px solid #e9ecef;
  padding-left: 1rem;
}

.timeline-entry {
  position: relative;
}

.timeline-entry:not(:last-child)::after {
  content: '';
  position: absolute;
  left: 15px;
  top: 40px;
  width: 2px;
  height: calc(100% - 20px);
  background-color: #e9ecef;
}

.badge {
  font-size: 0.75rem;
}
</style>
