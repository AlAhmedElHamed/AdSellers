<template>
  <div class="modal fade show d-block" tabindex="-1" style="background-color: rgba(0,0,0,0.5);">
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">
            <i class="ti ti-plus me-2"></i>
            Add CRM Integration
          </h5>
          <button type="button" class="btn-close" @click="$emit('close')"></button>
        </div>

        <div class="modal-body">
          <!-- Step Indicator -->
          <div class="mb-4">
            <div class="d-flex justify-content-between align-items-center">
              <div 
                v-for="(step, index) in steps" 
                :key="index"
                class="d-flex align-items-center"
                :class="{ 'flex-fill': index < steps.length - 1 }"
              >
                <div 
                  class="rounded-circle d-flex align-items-center justify-content-center"
                  :class="getStepClass(index)"
                  style="width: 40px; height: 40px;"
                >
                  <i v-if="index < currentStep" class="ti ti-check"></i>
                  <span v-else>{{ index + 1 }}</span>
                </div>
                <div class="ms-2">
                  <div class="fw-bold small">{{ step.title }}</div>
                  <div class="text-muted small">{{ step.description }}</div>
                </div>
                <div 
                  v-if="index < steps.length - 1" 
                  class="flex-fill mx-3"
                  style="height: 2px; background-color: #e9ecef;"
                >
                  <div 
                    class="h-100 bg-primary"
                    :style="{ width: index < currentStep ? '100%' : '0%' }"
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Step 1: Select CRM -->
          <div v-if="currentStep === 0">
            <h6 class="mb-3">Select CRM System</h6>
            <div class="row g-3">
              <div 
                v-for="crm in availableCRMs" 
                :key="crm.id"
                class="col-md-6"
              >
                <div 
                  class="card border crm-option"
                  :class="{ 'border-primary': selectedCRM?.id === crm.id }"
                  @click="selectCRM(crm)"
                >
                  <div class="card-body text-center">
                    <div class="mb-3">
                      <i :class="crm.icon" class="fs-1" :style="{ color: crm.color }"></i>
                    </div>
                    <h6 class="mb-2">{{ crm.name }}</h6>
                    <p class="text-muted small mb-3">{{ crm.description }}</p>
                    <div class="mb-2">
                      <span 
                        v-for="feature in crm.features.slice(0, 3)" 
                        :key="feature"
                        class="badge bg-light text-dark me-1 mb-1"
                      >
                        {{ feature }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Step 2: Authentication -->
          <div v-if="currentStep === 1 && selectedCRM">
            <h6 class="mb-3">Authentication Settings</h6>
            
            <div class="alert alert-info">
              <i class="ti ti-info-circle me-2"></i>
              <strong>{{ selectedCRM.name }} Integration</strong><br>
              You'll need to provide your {{ selectedCRM.name }} credentials or API keys to establish the connection.
            </div>

            <form @submit.prevent="handleAuthenticate">
              <!-- API Key Method -->
              <div v-if="authMethod === 'api_key'" class="mb-4">
                <CoreUIFormInput
                  v-model="authData.apiKey"
                  label="API Key"
                  type="password"
                  placeholder="Enter your API key"
                  :required="true"
                  icon="ti ti-key"
                  class="mb-3"
                />
                <div class="form-text">
                  You can find your API key in {{ selectedCRM.name }} settings under API & Integrations.
                </div>

                <CoreUIFormInput
                  v-if="selectedCRM?.id === 'salesforce'"
                  v-model="authData.instanceUrl"
                  label="Instance URL"
                  type="url"
                  placeholder="https://yourinstance.salesforce.com"
                  :required="true"
                  icon="ti ti-world"
                  class="mb-3"
                />

                <CoreUIFormInput
                  v-if="selectedCRM?.id === 'hubspot'"
                  v-model="authData.portalId"
                  label="Portal ID"
                  type="text"
                  placeholder="12345678"
                  :required="true"
                  icon="ti ti-id"
                  class="mb-3"
                />
              </div>

              <!-- OAuth Method -->
              <div v-if="authMethod === 'oauth'" class="mb-4">
                <div class="text-center">
                  <i :class="selectedCRM.icon" class="fs-1 mb-3" :style="{ color: selectedCRM.color }"></i>
                  <h5>Connect with {{ selectedCRM.name }}</h5>
                  <p class="text-muted mb-4">
                    Click the button below to authorize AdSellers to access your {{ selectedCRM.name }} account.
                  </p>
                  <CoreUIFormButton
                    type="button"
                    variant="primary"
                    size="lg"
                    @click="initiateOAuth"
                    :loading="authenticating"
                    :icon="selectedCRM.icon"
                    block
                  >
                    {{ authenticating ? 'Connecting...' : `Connect with ${selectedCRM.name}` }}
                  </CoreUIFormButton>
                </div>
              </div>

              <!-- Auth Method Selection -->
              <div class="mb-3">
                <label class="form-label">Authentication Method</label>
                <div class="btn-group w-100" role="group">
                  <input 
                    type="radio" 
                    class="btn-check" 
                    id="oauth" 
                    v-model="authMethod" 
                    value="oauth"
                  >
                  <label class="btn btn-outline-primary" for="oauth">
                    <i class="ti ti-link me-2"></i>
                    OAuth
                  </label>

                  <input 
                    type="radio" 
                    class="btn-check" 
                    name="authMethod" 
                    id="api_key" 
                    value="api_key"
                    v-model="authMethod"
                  >
                  <label class="btn btn-outline-primary" for="api_key">
                    <i class="ti ti-key me-2"></i>
                    API Key
                  </label>
                </div>
              </div>
            </form>
          </div>

          <!-- Step 3: Configuration -->
          <div v-if="currentStep === 2">
            <h6 class="mb-3">Integration Configuration</h6>

            <form @submit.prevent="handleConfigure">
              <div class="row">
                <div class="col-md-6">
                  <CoreUIFormInput
                    v-model="config.name"
                    label="Integration Name"
                    type="text"
                    placeholder="My CRM Integration"
                    :required="true"
                    icon="ti ti-tag"
                    class="mb-3"
                  />
                </div>
                <div class="col-md-6">
                  <CoreUIFormSelect
                    v-model="config.syncFrequency"
                    label="Sync Frequency"
                    :options="[
                      { value: '', label: 'Select frequency' },
                      { value: 'realtime', label: 'Real-time' },
                      { value: 'hourly', label: 'Hourly' },
                      { value: 'daily', label: 'Daily' },
                      { value: 'weekly', label: 'Weekly' },
                      { value: 'manual', label: 'Manual Only' }
                    ]"
                    :required="true"
                    icon="ti ti-clock"
                    class="mb-3"
                  />
                </div>
              </div>

              <div class="row">
                <div class="col-md-6">
                  <CoreUIFormSelect
                    v-model="config.syncDirection"
                    label="Sync Direction"
                    :options="[
                      { value: '', label: 'Select direction' },
                      { value: 'bidirectional', label: 'Bidirectional' },
                      { value: 'to-crm', label: 'AdSellers → CRM' },
                      { value: 'from-crm', label: 'CRM → AdSellers' }
                    ]"
                    :required="true"
                    icon="ti ti-arrows-left-right"
                    class="mb-3"
                  />
                  <div class="mb-3">
                    <label class="form-label">Sync Direction</label>
                    <select v-model="config.syncDirection" class="form-select" required>
                      <option value="bidirectional">Bidirectional</option>
                      <option value="to-crm">AdSellers → CRM</option>
                      <option value="from-crm">CRM → AdSellers</option>
                    </select>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="mb-3">
                    <label class="form-label">Data Types</label>
                    <div class="form-check">
                      <input v-model="config.syncLeads" class="form-check-input" type="checkbox" id="syncLeads">
                      <label class="form-check-label" for="syncLeads">Leads</label>
                    </div>
                    <div class="form-check">
                      <input v-model="config.syncContacts" class="form-check-input" type="checkbox" id="syncContacts">
                      <label class="form-check-label" for="syncContacts">Contacts</label>
                    </div>
                    <div class="form-check">
                      <input v-model="config.syncCompanies" class="form-check-input" type="checkbox" id="syncCompanies">
                      <label class="form-check-label" for="syncCompanies">Companies</label>
                    </div>
                  </div>
                </div>
              </div>

              <div class="mb-3">
                <div class="form-check">
                  <input v-model="config.enableWebhooks" class="form-check-input" type="checkbox" id="enableWebhooks">
                  <label class="form-check-label" for="enableWebhooks">
                    Enable Webhooks (Real-time updates)
                  </label>
                </div>
              </div>

              <div class="mb-3">
                <div class="form-check">
                  <input v-model="config.enableFieldMapping" class="form-check-input" type="checkbox" id="enableFieldMapping">
                  <label class="form-check-label" for="enableFieldMapping">
                    Configure Custom Field Mapping
                  </label>
                </div>
              </div>
            </form>
          </div>

          <!-- Step 4: Field Mapping -->
          <div v-if="currentStep === 3">
            <h6 class="mb-3">Field Mapping</h6>
            
            <div class="alert alert-info">
              <i class="fas fa-info-circle me-2"></i>
              Map AdSellers fields to your {{ selectedCRM?.name }} fields for seamless data synchronization.
            </div>

            <div class="table-responsive">
              <table class="table table-sm">
                <thead>
                  <tr>
                    <th>AdSellers Field</th>
                    <th>{{ selectedCRM?.name }} Field</th>
                    <th>Required</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="mapping in fieldMappings" :key="mapping.adSellersField">
                    <td>
                      <strong>{{ mapping.adSellersField }}</strong>
                      <br>
                      <small class="text-muted">{{ mapping.description }}</small>
                    </td>
                    <td>
                      <select 
                        v-model="mapping.crmField" 
                        class="form-select form-select-sm"
                        :required="mapping.required"
                      >
                        <option value="">Select field...</option>
                        <option 
                          v-for="field in getCRMFields()" 
                          :key="field.value" 
                          :value="field.value"
                        >
                          {{ field.label }}
                        </option>
                      </select>
                    </td>
                    <td>
                      <span v-if="mapping.required" class="badge bg-danger">Required</span>
                      <span v-else class="badge bg-secondary">Optional</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Step 5: Review -->
          <div v-if="currentStep === 4">
            <h6 class="mb-3">Review Integration</h6>
            
            <div class="card">
              <div class="card-body">
                <div class="row">
                  <div class="col-md-6">
                    <h6>CRM System</h6>
                    <div class="d-flex align-items-center mb-3">
                      <i :class="selectedCRM?.icon" class="me-2 fs-4" :style="{ color: selectedCRM?.color }"></i>
                      <div>
                        <div class="fw-bold">{{ selectedCRM?.name }}</div>
                        <small class="text-muted">{{ selectedCRM?.description }}</small>
                      </div>
                    </div>

                    <h6>Authentication</h6>
                    <div class="mb-3">
                      <span class="badge bg-success">
                        <i class="fas fa-check me-1"></i>
                        {{ authMethod === 'oauth' ? 'OAuth Connected' : 'API Key Configured' }}
                      </span>
                    </div>
                  </div>

                  <div class="col-md-6">
                    <h6>Configuration</h6>
                    <ul class="list-unstyled">
                      <li><strong>Name:</strong> {{ config.name }}</li>
                      <li><strong>Sync:</strong> {{ config.syncFrequency }}</li>
                      <li><strong>Direction:</strong> {{ config.syncDirection }}</li>
                      <li><strong>Data Types:</strong> 
                        <span v-if="config.syncLeads" class="badge bg-light text-dark me-1">Leads</span>
                        <span v-if="config.syncContacts" class="badge bg-light text-dark me-1">Contacts</span>
                        <span v-if="config.syncCompanies" class="badge bg-light text-dark me-1">Companies</span>
                      </li>
                    </ul>

                    <h6>Field Mapping</h6>
                    <div class="mb-3">
                      <div class="progress" style="height: 6px;">
                        <div 
                          class="progress-bar bg-success"
                          :style="{ width: mappingProgress + '%' }"
                        ></div>
                      </div>
                      <small class="text-muted">{{ mappingProgress }}% complete</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="alert alert-warning mt-3">
              <i class="fas fa-exclamation-triangle me-2"></i>
              <strong>Important:</strong> After creating this integration, an initial sync will be performed to import existing data from your CRM.
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button 
            type="button" 
            class="btn btn-secondary"
            @click="previousStep"
            :disabled="currentStep === 0"
          >
            <i class="fas fa-arrow-left me-2"></i>
            Previous
          </button>
          
          <button 
            type="button" 
            class="btn btn-outline-secondary"
            @click="$emit('close')"
          >
            Cancel
          </button>
          
          <button 
            v-if="currentStep < steps.length - 1"
            type="button" 
            class="btn btn-primary"
            @click="nextStep"
            :disabled="!canProceed"
          >
            Next
            <i class="fas fa-arrow-right ms-2"></i>
          </button>
          
          <button 
            v-else
            type="button" 
            class="btn btn-success"
            @click="createIntegration"
            :disabled="creating"
          >
            <span v-if="creating" class="spinner-border spinner-border-sm me-2"></span>
            <i v-else class="fas fa-check me-2"></i>
            {{ creating ? 'Creating...' : 'Create Integration' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
import CoreUIFormInput from '@/components/coreui/CoreUIFormInput.vue'
import CoreUIFormSelect from '@/components/coreui/CoreUIFormSelect.vue'
import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue'

// Emits
const emit = defineEmits<{
  close: []
  added: [integration: any]
}>()

// Store
const notificationStore = useNotificationStore()

// Data
const currentStep = ref(0)
const authenticating = ref(false)
const creating = ref(false)

const steps = [
  { title: 'Select CRM', description: 'Choose your CRM system' },
  { title: 'Authenticate', description: 'Connect your account' },
  { title: 'Configure', description: 'Set sync preferences' },
  { title: 'Map Fields', description: 'Map data fields' },
  { title: 'Review', description: 'Confirm settings' }
]

const selectedCRM = ref<any>(null)
const authMethod = ref('oauth')
const authData = ref({
  apiKey: '',
  instanceUrl: '',
  portalId: ''
})

const config = ref({
  name: '',
  syncFrequency: 'daily',
  syncDirection: 'bidirectional',
  syncLeads: true,
  syncContacts: true,
  syncCompanies: false,
  enableWebhooks: true,
  enableFieldMapping: true
})

const fieldMappings = ref([
  {
    adSellersField: 'Email',
    description: 'Lead email address',
    crmField: '',
    required: true
  },
  {
    adSellersField: 'First Name',
    description: 'Lead first name',
    crmField: '',
    required: true
  },
  {
    adSellersField: 'Last Name',
    description: 'Lead last name',
    crmField: '',
    required: true
  },
  {
    adSellersField: 'Company',
    description: 'Lead company name',
    crmField: '',
    required: false
  },
  {
    adSellersField: 'Phone',
    description: 'Lead phone number',
    crmField: '',
    required: false
  },
  {
    adSellersField: 'Lead Score',
    description: 'AdSellers lead score',
    crmField: '',
    required: false
  }
])

const availableCRMs = [
  {
    id: 'salesforce',
    name: 'Salesforce',
    description: 'World\'s #1 CRM platform',
    icon: 'fab fa-salesforce',
    color: '#00A1E0',
    features: ['Contacts', 'Leads', 'Opportunities', 'Accounts']
  },
  {
    id: 'hubspot',
    name: 'HubSpot',
    description: 'Inbound marketing & sales',
    icon: 'fas fa-hubspot',
    color: '#FF7A59',
    features: ['Contacts', 'Companies', 'Deals', 'Marketing']
  },
  {
    id: 'pipedrive',
    name: 'Pipedrive',
    description: 'Sales-focused CRM',
    icon: 'fas fa-chart-line',
    color: '#1B5BF7',
    features: ['Deals', 'Contacts', 'Organizations', 'Pipeline']
  },
  {
    id: 'zoho',
    name: 'Zoho CRM',
    description: 'Complete CRM solution',
    icon: 'fas fa-building',
    color: '#E94B3C',
    features: ['Leads', 'Contacts', 'Deals', 'Analytics']
  }
]

// Computed
const canProceed = computed(() => {
  switch (currentStep.value) {
    case 0: return selectedCRM.value !== null
    case 1: return authMethod.value === 'oauth' || (authData.value.apiKey && validateAuthData())
    case 2: return config.value.name && config.value.syncFrequency
    case 3: return validateFieldMappings()
    default: return true
  }
})

const mappingProgress = computed(() => {
  const total = fieldMappings.value.length
  const mapped = fieldMappings.value.filter(m => m.crmField).length
  return Math.round((mapped / total) * 100)
})

// Methods
const selectCRM = (crm: any) => {
  selectedCRM.value = crm
  config.value.name = `${crm.name} Integration`
}

const getStepClass = (index: number) => {
  if (index < currentStep.value) return 'bg-success text-white'
  if (index === currentStep.value) return 'bg-primary text-white'
  return 'bg-light text-muted'
}

const nextStep = () => {
  if (canProceed.value && currentStep.value < steps.length - 1) {
    currentStep.value++
  }
}

const previousStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

const validateAuthData = () => {
  if (authMethod.value === 'api_key') {
    if (selectedCRM.value?.id === 'salesforce') {
      return authData.value.apiKey && authData.value.instanceUrl
    }
    if (selectedCRM.value?.id === 'hubspot') {
      return authData.value.apiKey && authData.value.portalId
    }
    return authData.value.apiKey
  }
  return true
}

const validateFieldMappings = () => {
  const requiredMappings = fieldMappings.value.filter(m => m.required)
  return requiredMappings.every(m => m.crmField)
}

const handleAuthenticate = async () => {
  if (authMethod.value === 'api_key') {
    if (validateAuthData()) {
      nextStep()
    }
  } else {
    await initiateOAuth()
  }
}

const handleConfigure = () => {
  if (canProceed.value) {
    nextStep()
  }
}

const initiateOAuth = async () => {
  authenticating.value = true
  try {
    // Simulate OAuth flow
    await new Promise(resolve => setTimeout(resolve, 2000))
    notificationStore.success(`Successfully connected to ${selectedCRM.value?.name}`)
    nextStep()
  } catch (error) {
    notificationStore.error('Authentication failed')
  } finally {
    authenticating.value = false
  }
}

const getCRMFields = () => {
  // Mock CRM fields based on selected CRM
  const commonFields = [
    { value: 'email', label: 'Email' },
    { value: 'first_name', label: 'First Name' },
    { value: 'last_name', label: 'Last Name' },
    { value: 'company', label: 'Company' },
    { value: 'phone', label: 'Phone' },
    { value: 'lead_score', label: 'Lead Score' },
    { value: 'lead_source', label: 'Lead Source' },
    { value: 'industry', label: 'Industry' },
    { value: 'job_title', label: 'Job Title' },
    { value: 'website', label: 'Website' }
  ]

  if (selectedCRM.value?.id === 'salesforce') {
    return [
      ...commonFields,
      { value: 'lead_status', label: 'Lead Status' },
      { value: 'rating', label: 'Rating' }
    ]
  }

  if (selectedCRM.value?.id === 'hubspot') {
    return [
      ...commonFields,
      { value: 'lifecycle_stage', label: 'Lifecycle Stage' },
      { value: 'hubspot_score', label: 'HubSpot Score' }
    ]
  }

  return commonFields
}

const createIntegration = async () => {
  creating.value = true
  try {
    // Simulate integration creation
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const newIntegration = {
      id: Date.now(),
      name: config.value.name,
      type: selectedCRM.value?.id,
      status: 'connected',
      syncing: false,
      stats: {
        totalSynced: 0,
        successRate: 100,
        lastSync: null
      },
      syncSettings: [
        config.value.syncFrequency,
        config.value.syncDirection,
        config.value.enableWebhooks ? 'Real-time' : 'Batch'
      ],
      fieldMappingComplete: mappingProgress.value
    }

    emit('added', newIntegration)
    notificationStore.success('CRM integration created successfully')
  } catch (error) {
    notificationStore.error('Failed to create integration')
  } finally {
    creating.value = false
  }
}
</script>

<style scoped>
.crm-option {
  cursor: pointer;
  transition: all 0.2s ease;
}

.crm-option:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.crm-option.border-primary {
  box-shadow: 0 0 0 2px rgba(13, 110, 253, 0.25);
}

.modal-dialog {
  max-width: 900px;
}

.table th {
  border-top: none;
  font-weight: 600;
}
</style>


