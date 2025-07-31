<template>
  <div class="lead-detail">
    <!-- Loading State -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading lead...</span>
      </div>
    </div>

    <!-- Lead Detail Content -->
    <div v-else-if="lead" class="container-fluid">
      <!-- Header -->
      <div class="row mb-4">
        <div class="col-12">
          <div class="d-flex justify-content-between align-items-start">
            <div class="d-flex align-items-center">
              <button 
                class="btn btn-outline-secondary me-3"
                @click="$router.go(-1)"
              >
                <i class="fas fa-arrow-left"></i>
              </button>
              <div>
                <h1 class="h3 mb-1">{{ lead.firstName }} {{ lead.lastName }}</h1>
                <div class="d-flex gap-2 align-items-center">
                  <span 
                    class="badge"
                    :class="getStatusBadgeClass(lead.status)"
                  >
                    {{ formatStatus(lead.status) }}
                  </span>
                  <span 
                    class="badge"
                    :class="getSourceBadgeClass(lead.source)"
                  >
                    {{ formatSource(lead.source) }}
                  </span>
                  <span class="text-muted">•</span>
                  <span class="text-muted">Score: {{ lead.score }}/100</span>
                </div>
              </div>
            </div>
            
            <div class="d-flex gap-2">
              <button 
                class="btn btn-outline-primary"
                @click="showEditModal = true"
              >
                <i class="fas fa-edit me-1"></i>
                Edit Lead
              </button>
              <div class="dropdown">
                <button 
                  class="btn btn-outline-secondary dropdown-toggle"
                  type="button"
                  data-bs-toggle="dropdown"
                >
                  Actions
                </button>
                <ul class="dropdown-menu">
                  <li><a class="dropdown-item" href="#" @click="assignLead">
                    <i class="fas fa-user-plus me-2"></i>Assign to User
                  </a></li>
                  <li><a class="dropdown-item" href="#" @click="updateStatus">
                    <i class="fas fa-flag me-2"></i>Update Status
                  </a></li>
                  <li><a class="dropdown-item" href="#" @click="enrichLead">
                    <i class="fas fa-magic me-2"></i>Enrich Data
                  </a></li>
                  <li><hr class="dropdown-divider"></li>
                  <li><a class="dropdown-item text-danger" href="#" @click="deleteLead">
                    <i class="fas fa-trash me-2"></i>Delete Lead
                  </a></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="row">
        <!-- Left Column - Lead Information -->
        <div class="col-lg-8">
          <!-- Contact Information -->
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-header bg-white">
              <h5 class="mb-0">
                <i class="fas fa-user me-2"></i>
                Contact Information
              </h5>
            </div>
            <div class="card-body">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label text-muted">Email</label>
                  <div class="d-flex align-items-center">
                    <span class="me-2">{{ lead.email }}</span>
                    <button class="btn btn-sm btn-outline-primary" @click="sendEmail">
                      <i class="fas fa-envelope"></i>
                    </button>
                  </div>
                </div>
                <div class="col-md-6" v-if="lead.phone">
                  <label class="form-label text-muted">Phone</label>
                  <div class="d-flex align-items-center">
                    <span class="me-2">{{ lead.phone }}</span>
                    <button class="btn btn-sm btn-outline-primary" @click="makeCall">
                      <i class="fas fa-phone"></i>
                    </button>
                  </div>
                </div>
                <div class="col-md-6" v-if="lead.company">
                  <label class="form-label text-muted">Company</label>
                  <div>{{ lead.company }}</div>
                </div>
                <div class="col-md-6" v-if="lead.jobTitle">
                  <label class="form-label text-muted">Job Title</label>
                  <div>{{ lead.jobTitle }}</div>
                </div>
                <div class="col-md-6" v-if="lead.website">
                  <label class="form-label text-muted">Website</label>
                  <div>
                    <a :href="lead.website" target="_blank" class="text-decoration-none">
                      {{ lead.website }}
                      <i class="fas fa-external-link-alt ms-1"></i>
                    </a>
                  </div>
                </div>
                <div class="col-md-6" v-if="lead.industry">
                  <label class="form-label text-muted">Industry</label>
                  <div>{{ lead.industry }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Lead Score & Qualification -->
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-header bg-white">
              <h5 class="mb-0">
                <i class="fas fa-star me-2"></i>
                Lead Score & Qualification
              </h5>
            </div>
            <div class="card-body">
              <div class="row g-3">
                <div class="col-md-4">
                  <div class="text-center">
                    <div class="position-relative d-inline-block">
                      <div 
                        class="progress-circle"
                        :style="{ '--progress': lead.score + '%' }"
                      >
                        <span class="score-text">{{ lead.score }}</span>
                      </div>
                    </div>
                    <div class="mt-2">
                      <strong>Lead Score</strong>
                      <div class="text-muted small">Out of 100</div>
                    </div>
                  </div>
                </div>
                <div class="col-md-8">
                  <h6>Scoring Breakdown</h6>
                  <div v-if="leadScoring" class="scoring-breakdown">
                    <div 
                      v-for="breakdown in leadScoring.breakdown" 
                      :key="breakdown.rule"
                      class="d-flex justify-content-between align-items-center mb-2"
                    >
                      <span class="small">{{ breakdown.reason }}</span>
                      <span class="badge bg-light text-dark">+{{ breakdown.points }}</span>
                    </div>
                  </div>
                  <div v-else class="text-muted">
                    <button class="btn btn-sm btn-outline-primary" @click="loadLeadScoring">
                      <i class="fas fa-calculator me-1"></i>
                      Calculate Score
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Custom Fields -->
          <div v-if="Object.keys(lead.customFields).length > 0" class="card border-0 shadow-sm mb-4">
            <div class="card-header bg-white">
              <h5 class="mb-0">
                <i class="fas fa-list me-2"></i>
                Custom Fields
              </h5>
            </div>
            <div class="card-body">
              <div class="row g-3">
                <div 
                  v-for="(value, key) in lead.customFields" 
                  :key="key"
                  class="col-md-6"
                >
                  <label class="form-label text-muted">{{ formatFieldName(key) }}</label>
                  <div>{{ value }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Tags -->
          <div v-if="lead.tags.length > 0" class="card border-0 shadow-sm mb-4">
            <div class="card-header bg-white">
              <h5 class="mb-0">
                <i class="fas fa-tags me-2"></i>
                Tags
              </h5>
            </div>
            <div class="card-body">
              <div class="d-flex flex-wrap gap-2">
                <span 
                  v-for="tag in lead.tags" 
                  :key="tag"
                  class="badge bg-primary"
                >
                  {{ tag }}
                </span>
              </div>
            </div>
          </div>

          <!-- Notes & Activities -->
          <div class="card border-0 shadow-sm">
            <div class="card-header bg-white">
              <div class="d-flex justify-content-between align-items-center">
                <h5 class="mb-0">
                  <i class="fas fa-history me-2"></i>
                  Timeline
                </h5>
                <button 
                  class="btn btn-sm btn-primary"
                  @click="showAddNoteModal = true"
                >
                  <i class="fas fa-plus me-1"></i>
                  Add Note
                </button>
              </div>
            </div>
            <div class="card-body">
              <div class="timeline">
                <div 
                  v-for="item in timelineItems" 
                  :key="item.id"
                  class="timeline-item"
                >
                  <div class="timeline-marker" :class="getTimelineMarkerClass(item.type)">
                    <i :class="getTimelineIcon(item.type)"></i>
                  </div>
                  <div class="timeline-content">
                    <div class="d-flex justify-content-between align-items-start mb-1">
                      <h6 class="mb-0">{{ item.title }}</h6>
                      <small class="text-muted">{{ formatRelativeDate(item.timestamp) }}</small>
                    </div>
                    <p class="mb-1">{{ item.content }}</p>
                    <small class="text-muted">by {{ item.createdBy || 'System' }}</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column - Quick Actions & Stats -->
        <div class="col-lg-4">
          <!-- Quick Actions -->
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-header bg-white">
              <h5 class="mb-0">
                <i class="fas fa-bolt me-2"></i>
                Quick Actions
              </h5>
            </div>
            <div class="card-body">
              <div class="d-grid gap-2">
                <button class="btn btn-outline-primary" @click="sendEmail">
                  <i class="fas fa-envelope me-2"></i>
                  Send Email
                </button>
                <button class="btn btn-outline-success" @click="makeCall">
                  <i class="fas fa-phone me-2"></i>
                  Make Call
                </button>
                <button class="btn btn-outline-info" @click="scheduleMeeting">
                  <i class="fas fa-calendar me-2"></i>
                  Schedule Meeting
                </button>
                <button class="btn btn-outline-warning" @click="createTask">
                  <i class="fas fa-tasks me-2"></i>
                  Create Task
                </button>
              </div>
            </div>
          </div>

          <!-- Lead Statistics -->
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-header bg-white">
              <h5 class="mb-0">
                <i class="fas fa-chart-bar me-2"></i>
                Lead Statistics
              </h5>
            </div>
            <div class="card-body">
              <div class="row g-3 text-center">
                <div class="col-6">
                  <div class="stat-item">
                    <div class="stat-value text-primary">{{ lead.activities.length }}</div>
                    <div class="stat-label">Activities</div>
                  </div>
                </div>
                <div class="col-6">
                  <div class="stat-item">
                    <div class="stat-value text-success">{{ lead.touchpoints.length }}</div>
                    <div class="stat-label">Touchpoints</div>
                  </div>
                </div>
                <div class="col-6">
                  <div class="stat-item">
                    <div class="stat-value text-info">{{ lead.notes.length }}</div>
                    <div class="stat-label">Notes</div>
                  </div>
                </div>
                <div class="col-6">
                  <div class="stat-item">
                    <div class="stat-value text-warning">{{ daysSinceCreated }}</div>
                    <div class="stat-label">Days Old</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Assignment -->
          <div class="card border-0 shadow-sm">
            <div class="card-header bg-white">
              <h5 class="mb-0">
                <i class="fas fa-user-check me-2"></i>
                Assignment
              </h5>
            </div>
            <div class="card-body">
              <div v-if="lead.assignedTo" class="d-flex align-items-center justify-content-between">
                <div>
                  <strong>Assigned to:</strong>
                  <div class="text-muted">{{ getAssignedUserName(lead.assignedTo) }}</div>
                </div>
                <button class="btn btn-sm btn-outline-secondary" @click="reassignLead">
                  <i class="fas fa-exchange-alt"></i>
                </button>
              </div>
              <div v-else>
                <p class="text-muted mb-2">This lead is unassigned</p>
                <button class="btn btn-sm btn-primary w-100" @click="assignLead">
                  <i class="fas fa-user-plus me-1"></i>
                  Assign Lead
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Note Modal -->
    <AddNoteModal
      v-if="showAddNoteModal"
      :lead-id="leadId"
      @close="showAddNoteModal = false"
      @added="onNoteAdded"
    />

    <!-- Edit Lead Modal -->
    <EditLeadModal
      v-if="showEditModal && lead"
      :lead="lead"
      @close="showEditModal = false"
      @updated="onLeadUpdated"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import { leadService, type Lead, type LeadScoring } from '@/services/leadService'

// Components
import AddNoteModal from '@/components/leads/AddNoteModal.vue'
import EditLeadModal from '@/components/leads/EditLeadModal.vue'

// Stores
const authStore = useAuthStore()
const notificationStore = useNotificationStore()
const route = useRoute()
const router = useRouter()

// Data
const loading = ref(false)
const lead = ref<Lead | null>(null)
const leadScoring = ref<LeadScoring | null>(null)
const showAddNoteModal = ref(false)
const showEditModal = ref(false)

const leadId = route.params.id as string

// Computed
const timelineItems = computed(() => {
  if (!lead.value) return []
  
  const items = [
    ...lead.value.notes.map(note => ({
      id: note.id,
      type: 'note',
      title: `${note.type.charAt(0).toUpperCase() + note.type.slice(1)} Note`,
      content: note.content,
      timestamp: note.createdAt,
      createdBy: note.createdBy
    })),
    ...lead.value.activities.map(activity => ({
      id: activity.id,
      type: activity.type,
      title: activity.description,
      content: activity.metadata ? JSON.stringify(activity.metadata) : '',
      timestamp: activity.timestamp,
      createdBy: activity.performedBy
    })),
    ...lead.value.touchpoints.map(touchpoint => ({
      id: touchpoint.id,
      type: 'touchpoint',
      title: `${touchpoint.channel} ${touchpoint.type}`,
      content: touchpoint.content || touchpoint.subject || '',
      timestamp: touchpoint.createdAt,
      createdBy: touchpoint.createdBy
    }))
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  
  return items
})

const daysSinceCreated = computed(() => {
  if (!lead.value) return 0
  return Math.floor((Date.now() - lead.value.createdAt.getTime()) / (1000 * 60 * 60 * 24))
})

// Methods
const loadLead = async () => {
  if (!authStore.currentTeam) return

  loading.value = true
  try {
    lead.value = await leadService.getLead(authStore.currentTeam.id, leadId)
  } catch (error) {
    notificationStore.error('Failed to load lead')
    router.push('/leads')
  } finally {
    loading.value = false
  }
}

const loadLeadScoring = async () => {
  if (!authStore.currentTeam || !lead.value) return

  try {
    leadScoring.value = await leadService.getLeadScoring(authStore.currentTeam.id, lead.value.id)
  } catch (error) {
    notificationStore.error('Failed to load lead scoring')
  }
}

const sendEmail = () => {
  // TODO: Implement email functionality
  notificationStore.info('Email functionality coming soon')
}

const makeCall = () => {
  // TODO: Implement call functionality
  notificationStore.info('Call functionality coming soon')
}

const scheduleMeeting = () => {
  // TODO: Implement meeting scheduling
  notificationStore.info('Meeting scheduling coming soon')
}

const createTask = () => {
  // TODO: Implement task creation
  notificationStore.info('Task creation coming soon')
}

const assignLead = () => {
  // TODO: Implement lead assignment
  notificationStore.info('Lead assignment coming soon')
}

const reassignLead = () => {
  // TODO: Implement lead reassignment
  notificationStore.info('Lead reassignment coming soon')
}

const updateStatus = () => {
  // TODO: Implement status update
  notificationStore.info('Status update coming soon')
}

const enrichLead = async () => {
  if (!authStore.currentTeam || !lead.value) return

  try {
    await leadService.enrichLead(authStore.currentTeam.id, lead.value.id)
    notificationStore.success('Lead enrichment started')
    await loadLead() // Reload to get updated data
  } catch (error) {
    notificationStore.error('Failed to enrich lead')
  }
}

const deleteLead = async () => {
  if (!authStore.currentTeam || !lead.value) return
  
  if (!confirm(`Are you sure you want to delete "${lead.value.firstName} ${lead.value.lastName}"?`)) return

  try {
    await leadService.deleteLead(authStore.currentTeam.id, lead.value.id)
    notificationStore.success('Lead deleted successfully')
    router.push('/leads')
  } catch (error) {
    notificationStore.error('Failed to delete lead')
  }
}

const onNoteAdded = () => {
  loadLead() // Reload to get new note
  showAddNoteModal.value = false
}

const onLeadUpdated = (updatedLead: Lead) => {
  lead.value = updatedLead
  showEditModal.value = false
}

// Utility functions
const formatStatus = (status: string) => {
  return status.split('_').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

const formatSource = (source: string) => {
  return source.split('_').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

const formatFieldName = (fieldName: string) => {
  return fieldName.split('_').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

const formatRelativeDate = (date: Date) => {
  return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(
    Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
    'day'
  )
}

const getStatusBadgeClass = (status: string) => {
  const classes = {
    new: 'bg-info',
    contacted: 'bg-warning',
    qualified: 'bg-success',
    proposal_sent: 'bg-primary',
    won: 'bg-success',
    lost: 'bg-danger',
    nurturing: 'bg-secondary'
  }
  return classes[status as keyof typeof classes] || 'bg-light text-dark'
}

const getSourceBadgeClass = (source: string) => {
  const classes = {
    facebook_ads: 'bg-primary',
    google_ads: 'bg-warning text-dark',
    linkedin_ads: 'bg-info',
    organic_search: 'bg-success',
    referral: 'bg-secondary'
  }
  return classes[source as keyof typeof classes] || 'bg-light text-dark'
}

const getTimelineMarkerClass = (type: string) => {
  const classes = {
    note: 'bg-primary',
    call: 'bg-success',
    email: 'bg-info',
    meeting: 'bg-warning',
    touchpoint: 'bg-secondary',
    created: 'bg-success',
    updated: 'bg-info',
    status_changed: 'bg-warning'
  }
  return classes[type as keyof typeof classes] || 'bg-light'
}

const getTimelineIcon = (type: string) => {
  const icons = {
    note: 'fas fa-sticky-note',
    call: 'fas fa-phone',
    email: 'fas fa-envelope',
    meeting: 'fas fa-calendar',
    touchpoint: 'fas fa-handshake',
    created: 'fas fa-plus',
    updated: 'fas fa-edit',
    status_changed: 'fas fa-flag'
  }
  return icons[type as keyof typeof icons] || 'fas fa-circle'
}

const getAssignedUserName = (userId: string) => {
  // TODO: Get user name from user service
  return 'User ' + userId.slice(-4)
}

// Lifecycle
onMounted(() => {
  loadLead()
})
</script>

<style scoped>
.lead-detail {
  padding: 1.5rem;
}

.progress-circle {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: conic-gradient(#0d6efd 0deg, #0d6efd calc(var(--progress) * 3.6deg), #e9ecef calc(var(--progress) * 3.6deg), #e9ecef 360deg);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.progress-circle::before {
  content: '';
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: white;
  position: absolute;
}

.score-text {
  font-size: 1.5rem;
  font-weight: bold;
  color: #0d6efd;
  z-index: 1;
}

.timeline {
  position: relative;
  padding-left: 2rem;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 1rem;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #e9ecef;
}

.timeline-item {
  position: relative;
  margin-bottom: 2rem;
}

.timeline-marker {
  position: absolute;
  left: -2rem;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 0.8rem;
}

.timeline-content {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 0.5rem;
  border-left: 3px solid #0d6efd;
}

.stat-item {
  padding: 0.5rem;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: bold;
}

.stat-label {
  font-size: 0.875rem;
  color: #6c757d;
}

.scoring-breakdown {
  max-height: 200px;
  overflow-y: auto;
}
</style>


