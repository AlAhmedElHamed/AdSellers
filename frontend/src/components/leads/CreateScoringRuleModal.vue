<template>
  <div class="modal fade" id="createScoringRuleModal" tabindex="-1" aria-labelledby="createScoringRuleModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="createScoringRuleModalLabel">
            Create Scoring Rule
          </h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="handleSubmit">
            <!-- Rule Name -->
            <div class="mb-3">
              <label for="ruleName" class="form-label">Rule Name</label>
              <input
                id="ruleName"
                v-model="form.name"
                type="text"
                class="form-control"
                placeholder="Enter rule name"
                required
              />
            </div>

            <!-- Rule Description -->
            <div class="mb-3">
              <label for="ruleDescription" class="form-label">Description</label>
              <textarea
                id="ruleDescription"
                v-model="form.description"
                class="form-control"
                rows="3"
                placeholder="Enter rule description"
              ></textarea>
            </div>

            <!-- Criteria -->
            <div class="mb-3">
              <label class="form-label">Criteria</label>
              <div class="border rounded p-3">
                <div v-for="(criterion, index) in form.criteria" :key="index" class="mb-3">
                  <div class="row">
                    <div class="col-md-4">
                      <select v-model="criterion.field" class="form-select">
                        <option value="">Select Field</option>
                        <option value="email">Email</option>
                        <option value="phone">Phone</option>
                        <option value="company">Company</option>
                        <option value="source">Source</option>
                        <option value="engagement">Engagement</option>
                      </select>
                    </div>
                    <div class="col-md-3">
                      <select v-model="criterion.operator" class="form-select">
                        <option value="">Operator</option>
                        <option value="equals">Equals</option>
                        <option value="contains">Contains</option>
                        <option value="not_empty">Not Empty</option>
                        <option value="greater_than">Greater Than</option>
                        <option value="less_than">Less Than</option>
                      </select>
                    </div>
                    <div class="col-md-3">
                      <input
                        v-model="criterion.value"
                        type="text"
                        class="form-control"
                        placeholder="Value"
                      />
                    </div>
                    <div class="col-md-2">
                      <button
                        type="button"
                        class="btn btn-outline-danger btn-sm"
                        @click="removeCriterion(index)"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  class="btn btn-outline-primary btn-sm"
                  @click="addCriterion"
                >
                  Add Criterion
                </button>
              </div>
            </div>

            <!-- Score -->
            <div class="mb-3">
              <label for="ruleScore" class="form-label">Score</label>
              <input
                id="ruleScore"
                v-model.number="form.score"
                type="number"
                class="form-control"
                min="0"
                max="100"
                placeholder="Enter score (0-100)"
                required
              />
            </div>

            <!-- Active Status -->
            <div class="mb-3">
              <div class="form-check">
                <input
                  id="ruleActive"
                  v-model="form.active"
                  class="form-check-input"
                  type="checkbox"
                />
                <label class="form-check-label" for="ruleActive">
                  Active
                </label>
              </div>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
            Cancel
          </button>
          <button type="button" class="btn btn-primary" @click="handleSubmit">
            Create Rule
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'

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
  (e: 'created', rule: any): void
}

const emit = defineEmits<Emits>()

// State
const form = reactive({
  name: '',
  description: '',
  criteria: [
    {
      field: '',
      operator: '',
      value: ''
    }
  ],
  score: 0,
  active: true
})

const isLoading = ref(false)

// Methods
const addCriterion = () => {
  form.criteria.push({
    field: '',
    operator: '',
    value: ''
  })
}

const removeCriterion = (index: number) => {
  if (form.criteria.length > 1) {
    form.criteria.splice(index, 1)
  }
}

const handleSubmit = async () => {
  if (isLoading.value) return

  try {
    isLoading.value = true

    // Validate form
    if (!form.name.trim()) {
      throw new Error('Rule name is required')
    }

    if (form.score < 0 || form.score > 100) {
      throw new Error('Score must be between 0 and 100')
    }

    // Filter out empty criteria
    const validCriteria = form.criteria.filter(
      criterion => criterion.field && criterion.operator
    )

    if (validCriteria.length === 0) {
      throw new Error('At least one valid criterion is required')
    }

    const ruleData = {
      ...form,
      criteria: validCriteria
    }

    // Emit the created rule
    emit('created', ruleData)

    // Reset form
    resetForm()

    // Close modal
    emit('update:modelValue', false)

  } catch (error) {
    console.error('Error creating scoring rule:', error)
    // Handle error (show notification, etc.)
  } finally {
    isLoading.value = false
  }
}

const resetForm = () => {
  form.name = ''
  form.description = ''
  form.criteria = [
    {
      field: '',
      operator: '',
      value: ''
    }
  ]
  form.score = 0
  form.active = true
}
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

.border {
  border-color: #dee2e6 !important;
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
</style>


