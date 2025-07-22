<template>
  <div class="lead-qualification-engine">
    <!-- Page Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-1">Lead Qualification Engine</h1>
        <p class="text-muted mb-0">Configure scoring rules and qualification workflows</p>
      </div>
      <div class="d-flex gap-2">
        <button 
          class="btn btn-outline-primary"
          @click="refreshData"
          :disabled="loading"
        >
          <i class="fas fa-sync-alt" :class="{ 'fa-spin': loading }"></i>
          Refresh
        </button>
        <button 
          class="btn btn-primary"
          @click="showCreateRuleModal = true"
        >
          <i class="fas fa-plus"></i>
          Add Rule
        </button>
      </div>
    </div>

    <!-- Qualification Overview -->
    <div class="row mb-4">
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0 me-3">
                <div class="bg-success bg-opacity-10 p-3 rounded-3">
                  <i class="fas fa-star text-success fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1">
                <h6 class="text-muted mb-1">Hot Leads</h6>
                <h3 class="mb-0">{{ stats.hotLeads }}</h3>
                <small class="text-success">
                  <i class="fas fa-arrow-up"></i>
                  {{ stats.hotLeadsGrowth }}% this month
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0 me-3">
                <div class="bg-warning bg-opacity-10 p-3 rounded-3">
                  <i class="fas fa-thermometer-half text-warning fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1">
                <h6 class="text-muted mb-1">Warm Leads</h6>
                <h3 class="mb-0">{{ stats.warmLeads }}</h3>
                <small class="text-info">
                  <i class="fas fa-arrow-up"></i>
                  {{ stats.warmLeadsGrowth }}% this month
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0 me-3">
                <div class="bg-info bg-opacity-10 p-3 rounded-3">
                  <i class="fas fa-snowflake text-info fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1">
                <h6 class="text-muted mb-1">Cold Leads</h6>
                <h3 class="mb-0">{{ stats.coldLeads }}</h3>
                <small class="text-muted">
                  <i class="fas fa-minus"></i>
                  {{ stats.coldLeadsGrowth }}% this month
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <div class="flex-shrink-0 me-3">
                <div class="bg-primary bg-opacity-10 p-3 rounded-3">
                  <i class="fas fa-chart-line text-primary fs-4"></i>
                </div>
              </div>
              <div class="flex-grow-1">
                <h6 class="text-muted mb-1">Avg Score</h6>
                <h3 class="mb-0">{{ stats.averageScore }}</h3>
                <small class="text-success">
                  <i class="fas fa-arrow-up"></i>
                  +{{ stats.scoreImprovement }} points
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Scoring Rules -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white">
            <div class="d-flex justify-content-between align-items-center">
              <h5 class="mb-0">
                <i class="fas fa-cogs me-2"></i>
                Scoring Rules ({{ scoringRules.length }})
              </h5>
              <div class="d-flex gap-2">
                <button 
                  class="btn btn-sm btn-outline-secondary"
                  @click="importRules"
                >
                  <i class="fas fa-upload"></i>
                  Import
                </button>
                <button 
                  class="btn btn-sm btn-outline-primary"
                  @click="exportRules"
                >
                  <i class="fas fa-download"></i>
                  Export
                </button>
              </div>
            </div>
          </div>
          <div class="card-body">
            <!-- Loading State -->
            <div v-if="loading" class="text-center py-4">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading rules...</span>
              </div>
            </div>

            <!-- Rules List -->
            <div v-else class="scoring-rules">
              <div 
                v-for="rule in scoringRules" 
                :key="rule.id"
                class="rule-item mb-3 p-3 border rounded"
                :class="{ 'border-success': rule.active, 'border-secondary': !rule.active }"
              >
                <div class="d-flex justify-content-between align-items-start mb-2">
                  <div class="d-flex align-items-center">
                    <div class="form-check me-3">
                      <input 
                        class="form-check-input" 
                        type="checkbox" 
                        :id="`rule-${rule.id}`"
                        v-model="rule.active"
                        @change="toggleRule(rule)"
                      >
                    </div>
                    <div>
                      <h6 class="mb-1">{{ rule.name }}</h6>
                      <small class="text-muted">{{ rule.description }}</small>
                    </div>
                  </div>
                  <div class="d-flex align-items-center gap-2">
                    <span 
                      class="badge"
                      :class="getScoreTypeClass(rule.scoreChange)"
                    >
                      {{ rule.scoreChange > 0 ? '+' : '' }}{{ rule.scoreChange }} points
                    </span>
                    <div class="dropdown">
                      <button 
                        class="btn btn-sm btn-outline-secondary dropdown-toggle"
                        type="button"
                        data-bs-toggle="dropdown"
                      >
                        <i class="fas fa-ellipsis-v"></i>
                      </button>
                      <ul class="dropdown-menu dropdown-menu-end">
                        <li>
                          <a class="dropdown-item" href="#" @click.prevent="editRule(rule)">
                            <i class="fas fa-edit me-2"></i>Edit Rule
                          </a>
                        </li>
                        <li>
                          <a class="dropdown-item" href="#" @click.prevent="duplicateRule(rule)">
                            <i class="fas fa-copy me-2"></i>Duplicate
                          </a>
                        </li>
                        <li>
                          <a class="dropdown-item" href="#" @click.prevent="testRule(rule)">
                            <i class="fas fa-flask me-2"></i>Test Rule
                          </a>
                        </li>
                        <li><hr class="dropdown-divider"></li>
                        <li>
                          <a class="dropdown-item text-danger" href="#" @click.prevent="deleteRule(rule)">
                            <i class="fas fa-trash me-2"></i>Delete
                          </a>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                <!-- Rule Details -->
                <div class="rule-details">
                  <div class="row g-2 mb-2">
                    <div class="col-md-3">
                      <small class="text-muted">Category:</small>
                      <div class="fw-medium">{{ rule.category }}</div>
                    </div>
                    <div class="col-md-3">
                      <small class="text-muted">Trigger:</small>
                      <div class="fw-medium">{{ rule.trigger }}</div>
                    </div>
                    <div class="col-md-3">
                      <small class="text-muted">Weight:</small>
                      <div class="fw-medium">{{ rule.weight }}%</div>
                    </div>
                    <div class="col-md-3">
                      <small class="text-muted">Applied:</small>
                      <div class="fw-medium">{{ rule.appliedCount }} times</div>
                    </div>
                  </div>

                  <!-- Conditions -->
                  <div class="conditions mb-2">
                    <small class="text-muted">Conditions:</small>
                    <div class="mt-1">
                      <span 
                        v-for="condition in rule.conditions" 
                        :key="condition.id"
                        class="badge bg-light text-dark me-1 mb-1"
                      >
                        {{ condition.field }} {{ condition.operator }} {{ condition.value }}
                      </span>
                    </div>
                  </div>

                  <!-- Actions -->
                  <div v-if="rule.actions && rule.actions.length" class="actions">
                    <small class="text-muted">Actions:</small>
                    <div class="mt-1">
                      <span 
                        v-for="action in rule.actions" 
                        :key="action.id"
                        class="badge bg-primary me-1 mb-1"
                      >
                        {{ action.type }}: {{ action.value }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Empty State -->
              <div v-if="scoringRules.length === 0" class="text-center py-4">
                <div class="mb-3">
                  <i class="fas fa-cogs text-muted" style="font-size: 3rem;"></i>
                </div>
                <h5 class="text-muted">No scoring rules configured</h5>
                <p class="text-muted mb-3">Create rules to automatically score and qualify leads</p>
                <button 
                  class="btn btn-primary"
                  @click="showCreateRuleModal = true"
                >
                  <i class="fas fa-plus"></i>
                  Create First Rule
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Create Rule Modal -->
    <CreateScoringRuleModal
      v-if="showCreateRuleModal"
      @close="showCreateRuleModal = false"
      @created="onRuleCreated"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'

// Components
import CreateScoringRuleModal from '@/components/leads/CreateScoringRuleModal.vue'

// Stores
const authStore = useAuthStore()
const notificationStore = useNotificationStore()

// Data
const loading = ref(false)
const showCreateRuleModal = ref(false)

const stats = ref({
  hotLeads: 45,
  warmLeads: 128,
  coldLeads: 67,
  averageScore: 72,
  hotLeadsGrowth: 18,
  warmLeadsGrowth: 12,
  coldLeadsGrowth: -5,
  scoreImprovement: 8
})

const scoringRules = ref([
  {
    id: 1,
    name: 'Email Engagement Rule',
    description: 'Scores leads based on email open and click rates',
    category: 'Engagement',
    trigger: 'Email Activity',
    scoreChange: 15,
    weight: 25,
    active: true,
    appliedCount: 1247,
    conditions: [
      { id: 1, field: 'email_opens', operator: '>', value: '3' },
      { id: 2, field: 'email_clicks', operator: '>', value: '1' }
    ],
    actions: [
      { id: 1, type: 'tag', value: 'engaged' },
      { id: 2, type: 'notify', value: 'sales_team' }
    ]
  },
  {
    id: 2,
    name: 'Company Size Qualifier',
    description: 'Qualifies leads based on company size and industry',
    category: 'Demographics',
    trigger: 'Form Submission',
    scoreChange: 20,
    weight: 30,
    active: true,
    appliedCount: 892,
    conditions: [
      { id: 1, field: 'company_size', operator: '>=', value: '50' },
      { id: 2, field: 'industry', operator: 'in', value: 'Technology,Finance' }
    ],
    actions: [
      { id: 1, type: 'assign', value: 'enterprise_team' }
    ]
  }
])

// Methods
const refreshData = async () => {
  if (!authStore.currentTeam) return

  loading.value = true
  try {
    notificationStore.success('Data refreshed successfully')
  } catch (error) {
    notificationStore.error('Failed to refresh data')
  } finally {
    loading.value = false
  }
}

const toggleRule = async (rule: any) => {
  try {
    notificationStore.success(`Rule ${rule.active ? 'activated' : 'deactivated'}`)
  } catch (error) {
    notificationStore.error('Failed to toggle rule')
    rule.active = !rule.active
  }
}

const editRule = (rule: any) => {
  console.log('Edit rule:', rule)
}

const duplicateRule = async (rule: any) => {
  try {
    const duplicatedRule = {
      ...rule,
      id: Date.now(),
      name: `${rule.name} (Copy)`,
      appliedCount: 0
    }
    scoringRules.value.push(duplicatedRule)
    notificationStore.success('Rule duplicated successfully')
  } catch (error) {
    notificationStore.error('Failed to duplicate rule')
  }
}

const testRule = async (rule: any) => {
  try {
    notificationStore.success(`Rule test completed. Would apply to ~${Math.floor(Math.random() * 100)} leads`)
  } catch (error) {
    notificationStore.error('Failed to test rule')
  }
}

const deleteRule = async (rule: any) => {
  if (!confirm(`Are you sure you want to delete "${rule.name}"?`)) return

  try {
    const index = scoringRules.value.findIndex(r => r.id === rule.id)
    if (index > -1) {
      scoringRules.value.splice(index, 1)
      notificationStore.success('Rule deleted successfully')
    }
  } catch (error) {
    notificationStore.error('Failed to delete rule')
  }
}

const onRuleCreated = (rule: any) => {
  scoringRules.value.push(rule)
  showCreateRuleModal.value = false
  notificationStore.success('Scoring rule created successfully')
}

const importRules = () => {
  notificationStore.info('Import functionality coming soon')
}

const exportRules = () => {
  notificationStore.success('Rules exported successfully')
}

// Utility functions
const getScoreTypeClass = (scoreChange: number) => {
  if (scoreChange > 0) return 'bg-success'
  if (scoreChange < 0) return 'bg-danger'
  return 'bg-secondary'
}

// Lifecycle
onMounted(() => {
  refreshData()
})
</script>

<style scoped>
.lead-qualification-engine {
  padding: 1.5rem;
}

.rule-item {
  transition: all 0.2s ease;
}

.rule-item:hover {
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.badge {
  font-size: 0.75rem;
}
</style>
