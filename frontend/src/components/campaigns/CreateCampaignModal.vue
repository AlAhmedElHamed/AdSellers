<template>
  <div class="modal fade show d-block" tabindex="-1" style="background-color: rgba(0,0,0,0.5)">
    <div class="modal-dialog modal-xl modal-dialog-scrollable">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">
            <i class="ti ti-speakerphone me-2"></i>
            Create New Campaign
          </h5>
          <button type="button" class="btn-close" @click="$emit('close')"></button>
        </div>

        <div class="modal-body">
          <!-- Step Progress -->
          <div class="row mb-4">
            <div class="col-12">
              <div class="d-flex justify-content-between align-items-center">
                <div 
                  v-for="(step, index) in steps" 
                  :key="step.id"
                  class="d-flex align-items-center"
                  :class="{ 'flex-fill': index < steps.length - 1 }"
                >
                  <div 
                    class="rounded-circle d-flex align-items-center justify-content-center"
                    :class="getStepClass(index)"
                    style="width: 40px; height: 40px;"
                  >
                    <i v-if="index < currentStep" class="ti ti-check text-white"></i>
                    <span v-else class="fw-bold text-white">{{ index + 1 }}</span>
                  </div>
                  <div class="ms-2">
                    <div class="fw-bold" :class="{ 'text-primary': index === currentStep }">
                      {{ step.title }}
                    </div>
                    <small class="text-muted">{{ step.description }}</small>
                  </div>
                  <div 
                    v-if="index < steps.length - 1" 
                    class="flex-fill mx-3"
                    style="height: 2px;"
                    :class="index < currentStep ? 'bg-success' : 'bg-light'"
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Step Content -->
          <div class="step-content">
            <!-- Step 1: Basic Information -->
            <div v-if="currentStep === 0" class="step-panel">
              <h6 class="mb-3">Campaign Basic Information</h6>
              
              <div class="row g-3">
                <div class="col-md-8">
                  <CoreUIFormInput
                    v-model="form.name"
                    label="Campaign Name"
                    icon="ti ti-tag"
                    placeholder="Enter campaign name"
                    :error="errors.name"
                    required
                  />
                </div>

                <div class="col-md-4">
                  <CoreUIFormSelect
                    v-model="form.type"
                    label="Campaign Type"
                    icon="ti ti-category"
                    placeholder="Select Type"
                    :options="[
                      { label: 'Lead Generation', value: 'lead_generation' },
                      { label: 'Brand Awareness', value: 'brand_awareness' },
                      { label: 'Website Traffic', value: 'traffic' },
                      { label: 'Conversions', value: 'conversions' },
                      { label: 'Engagement', value: 'engagement' }
                    ]"
                    :error="errors.type"
                    required
                  />
                </div>

                <div class="col-12">
                  <CoreUIFormTextarea
                    v-model="form.description"
                    label="Description"
                    icon="ti ti-file-text"
                    placeholder="Describe your campaign goals and strategy"
                    :rows="3"
                  />
                </div>

                <div class="col-md-6">
                  <CoreUIFormSelect
                    v-model="form.objective"
                    label="Campaign Objective"
                    icon="ti ti-target"
                    placeholder="Select Objective"
                    :options="[
                      { label: 'Awareness', value: 'awareness' },
                      { label: 'Consideration', value: 'consideration' },
                      { label: 'Conversion', value: 'conversion' },
                      { label: 'Engagement', value: 'engagement' }
                    ]"
                    :error="errors.objective"
                    required
                  />
                </div>

                <div class="col-md-6">
                  <label class="form-label">Platforms *</label>
                  <div class="d-flex flex-wrap gap-2">
                    <CoreUIFormCheckbox
                      v-for="platform in availablePlatforms" 
                      :key="platform.id"
                      :model-value="form.platforms.includes(platform.id)"
                      @update:model-value="(checked) => {
                        if (checked) {
                          if (!form.platforms.includes(platform.id)) {
                            form.platforms.push(platform.id)
                          }
                        } else {
                          const index = form.platforms.indexOf(platform.id)
                          if (index > -1) form.platforms.splice(index, 1)
                        }
                      }"
                      :label="platform.name"
                      :value="platform.id"
                      inline
                    />
                  </div>
                  <div v-if="errors.platforms" class="text-danger small">{{ errors.platforms }}</div>
                </div>
              </div>
            </div>

            <!-- Step 2: Budget & Schedule -->
            <div v-if="currentStep === 1" class="step-panel">
              <h6 class="mb-3">Budget & Schedule Configuration</h6>
              
              <div class="row g-3">
                <div class="col-md-6">
                  <CoreUIFormRadio
                    v-model="form.budget.type"
                    group-label="Budget Type"
                    icon="ti ti-wallet"
                    :options="[
                      { label: 'Daily Budget', value: 'daily' },
                      { label: 'Lifetime Budget', value: 'lifetime' }
                    ]"
                    inline
                    required
                  />
                </div>

                <div class="col-md-6">
                  <CoreUIFormInput
                    v-model="form.budget.amount"
                    :label="`${form.budget.type === 'daily' ? 'Daily' : 'Total'} Budget Amount`"
                    type="number"
                    icon="ti ti-currency-dollar"
                    prepend="$"
                    placeholder="0"
                    :error="errors.budgetAmount"
                    min="1"
                    step="1"
                    required
                  />
                </div>

                <div class="col-md-6">
                  <CoreUIFormSelect
                    v-model="form.budget.bidStrategy"
                    label="Bid Strategy"
                    icon="ti ti-trending-up"
                    :options="[
                      { label: 'Lowest Cost', value: 'lowest_cost' },
                      { label: 'Cost Cap', value: 'cost_cap' },
                      { label: 'Bid Cap', value: 'bid_cap' },
                      { label: 'Target Cost', value: 'target_cost' }
                    ]"
                  />
                </div>

                <div class="col-md-6" v-if="form.budget.bidStrategy !== 'lowest_cost'">
                  <label class="form-label">Bid Amount</label>
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <input
                      type="number"
                      class="form-control"
                      v-model.number="form.budget.bidAmount"
                      min="0.01"
                      step="0.01"
                      placeholder="0.00"
                    >
                  </div>
                </div>

                <div class="col-md-6">
                  <CoreUIFormInput
                    v-model="form.schedule.startDate"
                    label="Start Date"
                    type="datetime-local"
                    icon="ti ti-calendar"
                    :error="errors.startDate"
                    required
                  />
                </div>

                <div class="col-md-6">
                  <CoreUIFormInput
                    v-model="form.schedule.endDate"
                    label="End Date"
                    type="datetime-local"
                    icon="ti ti-calendar-off"
                    help="Leave empty for continuous campaign"
                  />
                </div>

                <div class="col-12">
                  <CoreUIFormSelect
                    v-model="form.schedule.timezone"
                    label="Timezone"
                    icon="ti ti-world"
                    :options="[
                      { label: 'Eastern Time (ET)', value: 'America/New_York' },
                      { label: 'Central Time (CT)', value: 'America/Chicago' },
                      { label: 'Mountain Time (MT)', value: 'America/Denver' },
                      { label: 'Pacific Time (PT)', value: 'America/Los_Angeles' },
                      { label: 'UTC', value: 'UTC' }
                    ]"
                  />
                </div>
              </div>
            </div>

            <!-- Step 3: Targeting -->
            <div v-if="currentStep === 2" class="step-panel">
              <h6 class="mb-3">Audience Targeting</h6>
              
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label mb-3">Age Range</label>
                  <div class="row g-2">
                    <div class="col-6">
                      <CoreUIFormSelect
                        v-model="form.targeting.demographics.ageMin"
                        placeholder="Min Age"
                        :options="ageOptions.map(age => ({ label: age.toString(), value: age }))"
                      />
                    </div>
                    <div class="col-6">
                      <CoreUIFormSelect
                        v-model="form.targeting.demographics.ageMax"
                        placeholder="Max Age"
                        :options="ageOptions.map(age => ({ label: age.toString(), value: age }))"
                      />
                    </div>
                  </div>
                </div>

                <div class="col-md-6">
                  <label class="form-label mb-3">Gender</label>
                  <div class="d-flex gap-3">
                    <CoreUIFormCheckbox
                      :model-value="form.targeting.demographics.genders.includes('all')"
                      @update:model-value="(checked) => {
                        if (checked) {
                          if (!form.targeting.demographics.genders.includes('all')) {
                            form.targeting.demographics.genders.push('all')
                          }
                        } else {
                          const index = form.targeting.demographics.genders.indexOf('all')
                          if (index > -1) form.targeting.demographics.genders.splice(index, 1)
                        }
                      }"
                      label="All"
                      inline
                    />
                    <CoreUIFormCheckbox
                      :model-value="form.targeting.demographics.genders.includes('male')"
                      @update:model-value="(checked) => {
                        if (checked) {
                          if (!form.targeting.demographics.genders.includes('male')) {
                            form.targeting.demographics.genders.push('male')
                          }
                        } else {
                          const index = form.targeting.demographics.genders.indexOf('male')
                          if (index > -1) form.targeting.demographics.genders.splice(index, 1)
                        }
                      }"
                      label="Male"
                      inline
                    />
                    <CoreUIFormCheckbox
                      :model-value="form.targeting.demographics.genders.includes('female')"
                      @update:model-value="(checked) => {
                        if (checked) {
                          if (!form.targeting.demographics.genders.includes('female')) {
                            form.targeting.demographics.genders.push('female')
                          }
                        } else {
                          const index = form.targeting.demographics.genders.indexOf('female')
                          if (index > -1) form.targeting.demographics.genders.splice(index, 1)
                        }
                      }"
                      label="Female"
                      inline
                    />
                  </div>
                </div>

                <div class="col-12">
                  <label class="form-label">Locations</label>
                  <div class="input-group mb-2">
                    <input
                      type="text"
                      class="form-control"
                      v-model="locationSearch"
                      placeholder="Search for countries, states, cities..."
                      @input="searchLocations"
                    >
                    <button class="btn btn-outline-secondary" type="button">
                      <i class="fas fa-search"></i>
                    </button>
                  </div>
                  <div class="selected-locations">
                    <span 
                      v-for="location in form.targeting.locations" 
                      :key="location.key"
                      class="badge bg-primary me-2 mb-2"
                    >
                      {{ location.name }}
                      <button 
                        type="button" 
                        class="btn-close btn-close-white ms-1" 
                        style="font-size: 0.7em;"
                        @click="removeLocation(location)"
                      ></button>
                    </span>
                  </div>
                </div>

                <div class="col-12">
                  <label class="form-label">Interests</label>
                  <input
                    type="text"
                    class="form-control"
                    v-model="interestSearch"
                    placeholder="Type interests separated by commas (e.g., fitness, technology, cooking)"
                    @blur="addInterests"
                  >
                  <div class="selected-interests mt-2">
                    <span 
                      v-for="interest in form.targeting.interests" 
                      :key="interest"
                      class="badge bg-info me-2 mb-2"
                    >
                      {{ interest }}
                      <button 
                        type="button" 
                        class="btn-close btn-close-white ms-1" 
                        style="font-size: 0.7em;"
                        @click="removeInterest(interest)"
                      ></button>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Step 4: Review -->
            <div v-if="currentStep === 3" class="step-panel">
              <h6 class="mb-3">Review Campaign Details</h6>
              
              <div class="row g-3">
                <div class="col-md-6">
                  <div class="card border-0 bg-light">
                    <div class="card-body">
                      <h6 class="card-title">
                        <i class="fas fa-info-circle me-2"></i>
                        Basic Information
                      </h6>
                      <dl class="row mb-0">
                        <dt class="col-4">Name:</dt>
                        <dd class="col-8">{{ form.name }}</dd>
                        <dt class="col-4">Type:</dt>
                        <dd class="col-8">{{ formatCampaignType(form.type) }}</dd>
                        <dt class="col-4">Objective:</dt>
                        <dd class="col-8">{{ formatCampaignType(form.objective) }}</dd>
                        <dt class="col-4">Platforms:</dt>
                        <dd class="col-8">
                          <span 
                            v-for="platform in form.platforms" 
                            :key="platform"
                            class="badge bg-primary me-1"
                          >
                            {{ platform }}
                          </span>
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>

                <div class="col-md-6">
                  <div class="card border-0 bg-light">
                    <div class="card-body">
                      <h6 class="card-title">
                        <i class="fas fa-dollar-sign me-2"></i>
                        Budget & Schedule
                      </h6>
                      <dl class="row mb-0">
                        <dt class="col-4">Budget:</dt>
                        <dd class="col-8">${{ form.budget.amount }} ({{ form.budget.type }})</dd>
                        <dt class="col-4">Bid Strategy:</dt>
                        <dd class="col-8">{{ formatBidStrategy(form.budget.bidStrategy) }}</dd>
                        <dt class="col-4">Start Date:</dt>
                        <dd class="col-8">{{ formatDateTime(form.schedule.startDate) }}</dd>
                        <dt class="col-4">End Date:</dt>
                        <dd class="col-8">{{ form.schedule.endDate ? formatDateTime(form.schedule.endDate) : 'Continuous' }}</dd>
                      </dl>
                    </div>
                  </div>
                </div>

                <div class="col-12">
                  <div class="card border-0 bg-light">
                    <div class="card-body">
                      <h6 class="card-title">
                        <i class="fas fa-bullseye me-2"></i>
                        Targeting Summary
                      </h6>
                      <div class="row">
                        <div class="col-md-4">
                          <strong>Demographics:</strong>
                          <ul class="list-unstyled mb-0">
                            <li>Age: {{ form.targeting.demographics.ageMin || 18 }}-{{ form.targeting.demographics.ageMax || 65 }}</li>
                            <li>Gender: {{ form.targeting.demographics.genders.join(', ') || 'All' }}</li>
                          </ul>
                        </div>
                        <div class="col-md-4">
                          <strong>Locations:</strong>
                          <ul class="list-unstyled mb-0">
                            <li v-for="location in form.targeting.locations.slice(0, 3)" :key="location.key">
                              {{ location.name }}
                            </li>
                            <li v-if="form.targeting.locations.length > 3">
                              +{{ form.targeting.locations.length - 3 }} more
                            </li>
                          </ul>
                        </div>
                        <div class="col-md-4">
                          <strong>Interests:</strong>
                          <ul class="list-unstyled mb-0">
                            <li v-for="interest in form.targeting.interests.slice(0, 3)" :key="interest">
                              {{ interest }}
                            </li>
                            <li v-if="form.targeting.interests.length > 3">
                              +{{ form.targeting.interests.length - 3 }} more
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <CoreUIFormButton
            text="Cancel"
            variant="secondary"
            icon="ti ti-x"
            @click="$emit('close')"
          />
          
          <CoreUIFormButton
            v-if="currentStep > 0"
            text="Previous"
            variant="outline-primary"
            icon="ti ti-arrow-left"
            @click="previousStep"
          />
          
          <CoreUIFormButton
            v-if="currentStep < steps.length - 1"
            text="Next"
            variant="primary"
            icon="ti ti-arrow-right"
            :disabled="!canProceed"
            @click="nextStep"
          />
          
          <CoreUIFormButton
            v-if="currentStep === steps.length - 1"
            text="Create Campaign"
            loading-text="Creating..."
            variant="success"
            icon="ti ti-rocket"
            :loading="creating"
            :disabled="!canProceed"
            @click="createCampaign"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import { campaignService, type CreateCampaignRequest, type Campaign } from '@/services/campaignService'
import CoreUIFormInput from '@/components/coreui/CoreUIFormInput.vue'
import CoreUIFormSelect from '@/components/coreui/CoreUIFormSelect.vue'
import CoreUIFormTextarea from '@/components/coreui/CoreUIFormTextarea.vue'
import CoreUIFormCheckbox from '@/components/coreui/CoreUIFormCheckbox.vue'
import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue'

// Emits
const emit = defineEmits<{
  close: []
  created: [campaign: Campaign]
}>()

// Stores
const authStore = useAuthStore()
const notificationStore = useNotificationStore()

// Data
const currentStep = ref(0)
const creating = ref(false)
const locationSearch = ref('')
const interestSearch = ref('')

const steps = [
  { id: 'basic', title: 'Basic Info', description: 'Campaign details' },
  { id: 'budget', title: 'Budget & Schedule', description: 'Budget and timing' },
  { id: 'targeting', title: 'Targeting', description: 'Audience selection' },
  { id: 'review', title: 'Review', description: 'Final review' }
]

const availablePlatforms = [
  { id: 'facebook', name: 'Facebook', icon: 'fab fa-facebook' },
  { id: 'instagram', name: 'Instagram', icon: 'fab fa-instagram' },
  { id: 'google', name: 'Google', icon: 'fab fa-google' },
  { id: 'linkedin', name: 'LinkedIn', icon: 'fab fa-linkedin' },
  { id: 'twitter', name: 'Twitter', icon: 'fab fa-twitter' }
]

const ageOptions = Array.from({ length: 48 }, (_, i) => i + 18) // 18-65

// Form data
const form = reactive({
  name: '',
  description: '',
  type: '',
  objective: '',
  platforms: [] as string[],
  budget: {
    type: 'daily' as 'daily' | 'lifetime',
    amount: 0,
    currency: 'USD',
    bidStrategy: 'lowest_cost' as 'lowest_cost' | 'cost_cap' | 'bid_cap' | 'target_cost',
    bidAmount: undefined as number | undefined
  },
  schedule: {
    startDate: '',
    endDate: '',
    timezone: 'America/New_York'
  },
  targeting: {
    locations: [] as any[],
    demographics: {
      ageMin: undefined as number | undefined,
      ageMax: undefined as number | undefined,
      genders: [] as string[],
      languages: [] as string[]
    },
    interests: [] as string[],
    behaviors: [] as string[],
    customAudiences: [] as string[],
    lookalikeSources: [] as string[],
    exclusions: {
      locations: [] as any[],
      interests: [] as string[],
      behaviors: [] as string[],
      customAudiences: [] as string[]
    },
    placements: [] as string[]
  }
})

// Validation errors
const errors = reactive({
  name: '',
  type: '',
  objective: '',
  platforms: '',
  budgetAmount: '',
  startDate: ''
})

// Computed
const canProceed = computed(() => {
  switch (currentStep.value) {
    case 0:
      return form.name && form.type && form.objective && form.platforms.length > 0
    case 1:
      return form.budget.amount > 0 && form.schedule.startDate
    case 2:
      return true // Targeting is optional
    case 3:
      return true
    default:
      return false
  }
})

// Methods
const getStepClass = (index: number) => {
  if (index < currentStep.value) return 'bg-success'
  if (index === currentStep.value) return 'bg-primary'
  return 'bg-light text-dark'
}

const nextStep = () => {
  if (validateCurrentStep()) {
    currentStep.value++
  }
}

const previousStep = () => {
  currentStep.value--
}

const validateCurrentStep = () => {
  clearErrors()
  
  switch (currentStep.value) {
    case 0:
      if (!form.name) errors.name = 'Campaign name is required'
      if (!form.type) errors.type = 'Campaign type is required'
      if (!form.objective) errors.objective = 'Campaign objective is required'
      if (form.platforms.length === 0) errors.platforms = 'At least one platform is required'
      break
    case 1:
      if (!form.budget.amount || form.budget.amount <= 0) errors.budgetAmount = 'Budget amount must be greater than 0'
      if (!form.schedule.startDate) errors.startDate = 'Start date is required'
      break
  }
  
  return Object.values(errors).every(error => !error)
}

const clearErrors = () => {
  Object.keys(errors).forEach(key => {
    errors[key as keyof typeof errors] = ''
  })
}

const searchLocations = () => {
  // TODO: Implement location search API
  console.log('Searching locations:', locationSearch.value)
}

const removeLocation = (location: any) => {
  const index = form.targeting.locations.findIndex(l => l.key === location.key)
  if (index > -1) {
    form.targeting.locations.splice(index, 1)
  }
}

const addInterests = () => {
  if (interestSearch.value.trim()) {
    const interests = interestSearch.value.split(',').map(i => i.trim()).filter(i => i)
    interests.forEach(interest => {
      if (!form.targeting.interests.includes(interest)) {
        form.targeting.interests.push(interest)
      }
    })
    interestSearch.value = ''
  }
}

const removeInterest = (interest: string) => {
  const index = form.targeting.interests.indexOf(interest)
  if (index > -1) {
    form.targeting.interests.splice(index, 1)
  }
}

const createCampaign = async () => {
  if (!authStore.currentTeam) return
  
  creating.value = true
  
  try {
    const campaignData: CreateCampaignRequest = {
      name: form.name,
      description: form.description || undefined,
      type: form.type as any,
      objective: form.objective as any,
      budget: {
        type: form.budget.type,
        amount: form.budget.amount,
        currency: form.budget.currency,
        bidStrategy: form.budget.bidStrategy,
        bidAmount: form.budget.bidAmount
      },
      targeting: form.targeting,
      schedule: {
        startDate: new Date(form.schedule.startDate),
        endDate: form.schedule.endDate ? new Date(form.schedule.endDate) : undefined,
        timezone: form.schedule.timezone
      },
      platforms: form.platforms as any[]
    }
    
    const campaign = await campaignService.createCampaign(authStore.currentTeam.id, campaignData)
    emit('created', campaign)
    notificationStore.success('Campaign created successfully')
  } catch (error) {
    notificationStore.error('Failed to create campaign')
    console.error('Failed to create campaign:', error)
  } finally {
    creating.value = false
  }
}

// Utility functions
const formatCampaignType = (type: string) => {
  return type.split('_').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

const formatBidStrategy = (strategy: string) => {
  return strategy.split('_').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

const formatDateTime = (dateStr: string) => {
  return new Date(dateStr).toLocaleString()
}
</script>

<style scoped>
.step-panel {
  min-height: 400px;
}

.selected-locations,
.selected-interests {
  max-height: 100px;
  overflow-y: auto;
}
</style>
