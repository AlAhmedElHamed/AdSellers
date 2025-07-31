<template>
  <div class="modal fade" id="createABTestModal" tabindex="-1" aria-labelledby="createABTestModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-xl">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="createABTestModalLabel">
            Create A/B Test
          </h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="handleSubmit">
            <!-- Test Name -->
            <div class="mb-3">
              <label for="testName" class="form-label">Test Name</label>
              <input
                id="testName"
                v-model="form.name"
                type="text"
                class="form-control"
                placeholder="Enter A/B test name"
                required
              />
            </div>

            <!-- Test Description -->
            <div class="mb-3">
              <label for="testDescription" class="form-label">Description</label>
              <textarea
                id="testDescription"
                v-model="form.description"
                class="form-control"
                rows="3"
                placeholder="Describe what you're testing"
              ></textarea>
            </div>

            <!-- Test Type -->
            <div class="mb-3">
              <label for="testType" class="form-label">Test Type</label>
              <select id="testType" v-model="form.type" class="form-select" required>
                <option value="">Select test type</option>
                <option value="creative">Creative/Ad Copy</option>
                <option value="audience">Audience</option>
                <option value="placement">Placement</option>
                <option value="bidding">Bidding Strategy</option>
                <option value="landing_page">Landing Page</option>
              </select>
            </div>

            <!-- Campaign Selection -->
            <div class="mb-3">
              <label for="baseCampaign" class="form-label">Base Campaign</label>
              <select id="baseCampaign" v-model="form.baseCampaignId" class="form-select" required>
                <option value="">Select base campaign</option>
                <option v-for="campaign in campaigns" :key="campaign.id" :value="campaign.id">
                  {{ campaign.name }}
                </option>
              </select>
            </div>

            <!-- Test Variants -->
            <div class="mb-4">
              <label class="form-label">Test Variants</label>
              <div class="border rounded p-3">
                <div v-for="(variant, index) in form.variants" :key="index" class="mb-3">
                  <div class="card">
                    <div class="card-header d-flex justify-content-between align-items-center">
                      <h6 class="mb-0">Variant {{ String.fromCharCode(65 + index) }}</h6>
                      <button
                        v-if="form.variants.length > 2"
                        type="button"
                        class="btn btn-outline-danger btn-sm"
                        @click="removeVariant(index)"
                      >
                        Remove
                      </button>
                    </div>
                    <div class="card-body">
                      <div class="row">
                        <div class="col-md-6">
                          <label class="form-label">Variant Name</label>
                          <input
                            v-model="variant.name"
                            type="text"
                            class="form-control"
                            :placeholder="`Variant ${String.fromCharCode(65 + index)}`"
                            required
                          />
                        </div>
                        <div class="col-md-6">
                          <label class="form-label">Traffic Split (%)</label>
                          <input
                            v-model.number="variant.trafficSplit"
                            type="number"
                            class="form-control"
                            min="1"
                            max="100"
                            required
                          />
                        </div>
                      </div>
                      <div class="mt-3">
                        <label class="form-label">Configuration</label>
                        <textarea
                          v-model="variant.configuration"
                          class="form-control"
                          rows="3"
                          placeholder="Enter variant-specific configuration (JSON format)"
                        ></textarea>
                      </div>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  class="btn btn-outline-primary btn-sm"
                  @click="addVariant"
                >
                  Add Variant
                </button>
              </div>
            </div>

            <!-- Test Duration -->
            <div class="row mb-3">
              <div class="col-md-6">
                <label for="startDate" class="form-label">Start Date</label>
                <input
                  id="startDate"
                  v-model="form.startDate"
                  type="datetime-local"
                  class="form-control"
                  required
                />
              </div>
              <div class="col-md-6">
                <label for="endDate" class="form-label">End Date</label>
                <input
                  id="endDate"
                  v-model="form.endDate"
                  type="datetime-local"
                  class="form-control"
                  required
                />
              </div>
            </div>

            <!-- Success Metrics -->
            <div class="mb-3">
              <label class="form-label">Success Metrics</label>
              <div class="row">
                <div class="col-md-4">
                  <div class="form-check">
                    <input
                      id="metricCTR"
                      v-model="form.metrics"
                      class="form-check-input"
                      type="checkbox"
                      value="ctr"
                    />
                    <label class="form-check-label" for="metricCTR">
                      Click-Through Rate
                    </label>
                  </div>
                </div>
                <div class="col-md-4">
                  <div class="form-check">
                    <input
                      id="metricConversion"
                      v-model="form.metrics"
                      class="form-check-input"
                      type="checkbox"
                      value="conversion"
                    />
                    <label class="form-check-label" for="metricConversion">
                      Conversion Rate
                    </label>
                  </div>
                </div>
                <div class="col-md-4">
                  <div class="form-check">
                    <input
                      id="metricCPA"
                      v-model="form.metrics"
                      class="form-check-input"
                      type="checkbox"
                      value="cpa"
                    />
                    <label class="form-check-label" for="metricCPA">
                      Cost Per Acquisition
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <!-- Statistical Significance -->
            <div class="mb-3">
              <label for="confidenceLevel" class="form-label">Confidence Level</label>
              <select id="confidenceLevel" v-model="form.confidenceLevel" class="form-select">
                <option value="90">90%</option>
                <option value="95">95%</option>
                <option value="99">99%</option>
              </select>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
            Cancel
          </button>
          <button type="button" class="btn btn-primary" @click="handleSubmit" :disabled="isLoading">
            <span v-if="isLoading">Creating...</span>
            <span v-else>Create A/B Test</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'

// Props
interface Props {
  modelValue?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false
})

// Emits
interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'created', test: any): void
}

const emit = defineEmits<Emits>()

// State
const campaigns = ref([
  { id: '1', name: 'Summer Sale Campaign' },
  { id: '2', name: 'Product Launch Campaign' },
  { id: '3', name: 'Brand Awareness Campaign' }
])

const form = reactive({
  name: '',
  description: '',
  type: '',
  baseCampaignId: '',
  variants: [
    {
      name: 'Control',
      trafficSplit: 50,
      configuration: ''
    },
    {
      name: 'Variant A',
      trafficSplit: 50,
      configuration: ''
    }
  ],
  startDate: '',
  endDate: '',
  metrics: ['ctr', 'conversion'],
  confidenceLevel: '95'
})

const isLoading = ref(false)

// Computed
const totalTrafficSplit = computed(() => {
  return form.variants.reduce((total, variant) => total + variant.trafficSplit, 0)
})

// Methods
const addVariant = () => {
  const nextLetter = String.fromCharCode(65 + form.variants.length - 1)
  form.variants.push({
    name: `Variant ${nextLetter}`,
    trafficSplit: Math.floor(100 / (form.variants.length + 1)),
    configuration: ''
  })
  
  // Redistribute traffic evenly
  redistributeTraffic()
}

const removeVariant = (index: number) => {
  if (form.variants.length > 2) {
    form.variants.splice(index, 1)
    redistributeTraffic()
  }
}

const redistributeTraffic = () => {
  const equalSplit = Math.floor(100 / form.variants.length)
  const remainder = 100 % form.variants.length
  
  form.variants.forEach((variant, index) => {
    variant.trafficSplit = equalSplit + (index < remainder ? 1 : 0)
  })
}

const handleSubmit = async () => {
  if (isLoading.value) return

  try {
    isLoading.value = true

    // Validate form
    if (!form.name.trim()) {
      throw new Error('Test name is required')
    }

    if (!form.type) {
      throw new Error('Test type is required')
    }

    if (!form.baseCampaignId) {
      throw new Error('Base campaign is required')
    }

    if (totalTrafficSplit.value !== 100) {
      throw new Error('Traffic split must total 100%')
    }

    if (form.metrics.length === 0) {
      throw new Error('At least one success metric is required')
    }

    if (new Date(form.startDate) >= new Date(form.endDate)) {
      throw new Error('End date must be after start date')
    }

    const testData = {
      ...form,
      id: Date.now().toString(), // Temporary ID
      status: 'draft',
      createdAt: new Date().toISOString()
    }

    // Emit the created test
    emit('created', testData)

    // Reset form
    resetForm()

    // Close modal
    emit('update:modelValue', false)

  } catch (error) {
    console.error('Error creating A/B test:', error)
    // Handle error (show notification, etc.)
  } finally {
    isLoading.value = false
  }
}

const resetForm = () => {
  form.name = ''
  form.description = ''
  form.type = ''
  form.baseCampaignId = ''
  form.variants = [
    {
      name: 'Control',
      trafficSplit: 50,
      configuration: ''
    },
    {
      name: 'Variant A',
      trafficSplit: 50,
      configuration: ''
    }
  ]
  form.startDate = ''
  form.endDate = ''
  form.metrics = ['ctr', 'conversion']
  form.confidenceLevel = '95'
}

// Lifecycle
onMounted(() => {
  // Set default dates
  const now = new Date()
  const tomorrow = new Date(now)
  tomorrow.setDate(tomorrow.getDate() + 1)
  const nextWeek = new Date(now)
  nextWeek.setDate(nextWeek.getDate() + 7)
  
  form.startDate = tomorrow.toISOString().slice(0, 16)
  form.endDate = nextWeek.toISOString().slice(0, 16)
})
</script>

<style scoped>
.modal-body {
  max-height: 70vh;
  overflow-y: auto;
}

.form-label {
  font-weight: 600;
  color: #495057;
}

.card {
  border: 1px solid #dee2e6;
}

.card-header {
  background-color: #f8f9fa;
  border-bottom: 1px solid #dee2e6;
}

.btn-outline-danger {
  border-color: #dc3545;
  color: #dc3545;
}

.btn-outline-danger:hover {
  background-color: #dc3545;
  border-color: #dc3545;
  color: white;
}

.btn-outline-primary {
  border-color: #0d6efd;
  color: #0d6efd;
}

.btn-outline-primary:hover {
  background-color: #0d6efd;
  border-color: #0d6efd;
  color: white;
}

.form-check-input:checked {
  background-color: #0d6efd;
  border-color: #0d6efd;
}
</style>


