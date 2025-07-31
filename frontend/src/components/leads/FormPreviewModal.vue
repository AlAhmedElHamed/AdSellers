<template>
  <div class="modal fade" id="formPreviewModal" tabindex="-1" aria-labelledby="formPreviewModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-xl">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="formPreviewModalLabel">Form Preview</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          <div class="row">
            <!-- Desktop Preview -->
            <div class="col-lg-8">
              <div class="preview-container">
                <div class="preview-header">
                  <div class="d-flex justify-content-between align-items-center mb-3">
                    <h6 class="mb-0">Desktop Preview</h6>
                    <div class="btn-group" role="group">
                      <input type="radio" class="btn-check" name="previewMode" id="desktop" v-model="previewMode" value="desktop">
                      <label class="btn btn-outline-primary btn-sm" for="desktop">
                        <i class="fas fa-desktop"></i> Desktop
                      </label>
                      <input type="radio" class="btn-check" name="previewMode" id="tablet" v-model="previewMode" value="tablet">
                      <label class="btn btn-outline-primary btn-sm" for="tablet">
                        <i class="fas fa-tablet-alt"></i> Tablet
                      </label>
                      <input type="radio" class="btn-check" name="previewMode" id="mobile" v-model="previewMode" value="mobile">
                      <label class="btn btn-outline-primary btn-sm" for="mobile">
                        <i class="fas fa-mobile-alt"></i> Mobile
                      </label>
                    </div>
                  </div>
                </div>
                
                <div class="preview-frame" :class="previewMode">
                  <div class="form-preview">
                    <form @submit.prevent="submitPreview">
                      <div v-if="formData.title" class="form-title mb-4">
                        <h3>{{ formData.title }}</h3>
                        <p v-if="formData.description" class="text-muted">{{ formData.description }}</p>
                      </div>

                      <div v-for="field in formData.fields" :key="field.id" class="mb-3">
                        <!-- Text Input -->
                        <div v-if="field.type === 'text'" class="form-group">
                          <label :for="field.name" class="form-label">
                            {{ field.label }}
                            <span v-if="field.required" class="text-danger">*</span>
                          </label>
                          <input 
                            :id="field.name"
                            :name="field.name"
                            type="text" 
                            class="form-control"
                            :class="field.cssClasses"
                            :placeholder="field.placeholder"
                            :required="field.required"
                            :minlength="field.minLength"
                            :maxlength="field.maxLength"
                          >
                          <div v-if="field.helpText" class="form-text">{{ field.helpText }}</div>
                        </div>

                        <!-- Email Input -->
                        <div v-else-if="field.type === 'email'" class="form-group">
                          <label :for="field.name" class="form-label">
                            {{ field.label }}
                            <span v-if="field.required" class="text-danger">*</span>
                          </label>
                          <input 
                            :id="field.name"
                            :name="field.name"
                            type="email" 
                            class="form-control"
                            :class="field.cssClasses"
                            :placeholder="field.placeholder"
                            :required="field.required"
                          >
                          <div v-if="field.helpText" class="form-text">{{ field.helpText }}</div>
                        </div>

                        <!-- Phone Input -->
                        <div v-else-if="field.type === 'tel'" class="form-group">
                          <label :for="field.name" class="form-label">
                            {{ field.label }}
                            <span v-if="field.required" class="text-danger">*</span>
                          </label>
                          <input 
                            :id="field.name"
                            :name="field.name"
                            type="tel" 
                            class="form-control"
                            :class="field.cssClasses"
                            :placeholder="field.placeholder"
                            :required="field.required"
                          >
                          <div v-if="field.helpText" class="form-text">{{ field.helpText }}</div>
                        </div>

                        <!-- Number Input -->
                        <div v-else-if="field.type === 'number'" class="form-group">
                          <label :for="field.name" class="form-label">
                            {{ field.label }}
                            <span v-if="field.required" class="text-danger">*</span>
                          </label>
                          <input 
                            :id="field.name"
                            :name="field.name"
                            type="number" 
                            class="form-control"
                            :class="field.cssClasses"
                            :placeholder="field.placeholder"
                            :required="field.required"
                            :min="field.minValue"
                            :max="field.maxValue"
                          >
                          <div v-if="field.helpText" class="form-text">{{ field.helpText }}</div>
                        </div>

                        <!-- Textarea -->
                        <div v-else-if="field.type === 'textarea'" class="form-group">
                          <label :for="field.name" class="form-label">
                            {{ field.label }}
                            <span v-if="field.required" class="text-danger">*</span>
                          </label>
                          <textarea 
                            :id="field.name"
                            :name="field.name"
                            class="form-control"
                            :class="field.cssClasses"
                            :placeholder="field.placeholder"
                            :required="field.required"
                            :minlength="field.minLength"
                            :maxlength="field.maxLength"
                            rows="3"
                          ></textarea>
                          <div v-if="field.helpText" class="form-text">{{ field.helpText }}</div>
                        </div>

                        <!-- Select Dropdown -->
                        <div v-else-if="field.type === 'select'" class="form-group">
                          <label :for="field.name" class="form-label">
                            {{ field.label }}
                            <span v-if="field.required" class="text-danger">*</span>
                          </label>
                          <select 
                            :id="field.name"
                            :name="field.name"
                            class="form-select"
                            :class="field.cssClasses"
                            :required="field.required"
                          >
                            <option value="">Choose...</option>
                            <option v-for="option in field.options" :key="option.value" :value="option.value">
                              {{ option.label }}
                            </option>
                          </select>
                          <div v-if="field.helpText" class="form-text">{{ field.helpText }}</div>
                        </div>

                        <!-- Radio Buttons -->
                        <div v-else-if="field.type === 'radio'" class="form-group">
                          <label class="form-label">
                            {{ field.label }}
                            <span v-if="field.required" class="text-danger">*</span>
                          </label>
                          <div v-for="option in field.options" :key="option.value" class="form-check">
                            <input 
                              :id="`${field.name}_${option.value}`"
                              :name="field.name"
                              type="radio" 
                              class="form-check-input"
                              :value="option.value"
                              :required="field.required"
                            >
                            <label :for="`${field.name}_${option.value}`" class="form-check-label">
                              {{ option.label }}
                            </label>
                          </div>
                          <div v-if="field.helpText" class="form-text">{{ field.helpText }}</div>
                        </div>

                        <!-- Checkboxes -->
                        <div v-else-if="field.type === 'checkbox'" class="form-group">
                          <label class="form-label">
                            {{ field.label }}
                            <span v-if="field.required" class="text-danger">*</span>
                          </label>
                          <div v-for="option in field.options" :key="option.value" class="form-check">
                            <input 
                              :id="`${field.name}_${option.value}`"
                              :name="`${field.name}[]`"
                              type="checkbox" 
                              class="form-check-input"
                              :value="option.value"
                            >
                            <label :for="`${field.name}_${option.value}`" class="form-check-label">
                              {{ option.label }}
                            </label>
                          </div>
                          <div v-if="field.helpText" class="form-text">{{ field.helpText }}</div>
                        </div>

                        <!-- Date Input -->
                        <div v-else-if="field.type === 'date'" class="form-group">
                          <label :for="field.name" class="form-label">
                            {{ field.label }}
                            <span v-if="field.required" class="text-danger">*</span>
                          </label>
                          <input 
                            :id="field.name"
                            :name="field.name"
                            type="date" 
                            class="form-control"
                            :class="field.cssClasses"
                            :required="field.required"
                          >
                          <div v-if="field.helpText" class="form-text">{{ field.helpText }}</div>
                        </div>

                        <!-- File Upload -->
                        <div v-else-if="field.type === 'file'" class="form-group">
                          <label :for="field.name" class="form-label">
                            {{ field.label }}
                            <span v-if="field.required" class="text-danger">*</span>
                          </label>
                          <input 
                            :id="field.name"
                            :name="field.name"
                            type="file" 
                            class="form-control"
                            :class="field.cssClasses"
                            :required="field.required"
                          >
                          <div v-if="field.helpText" class="form-text">{{ field.helpText }}</div>
                        </div>
                      </div>

                      <div class="form-actions mt-4">
                        <button type="submit" class="btn btn-primary">
                          {{ formData.submitButtonText || 'Submit' }}
                        </button>
                        <button type="reset" class="btn btn-secondary ms-2">
                          Reset
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>

            <!-- Form Settings -->
            <div class="col-lg-4">
              <div class="card">
                <div class="card-header">
                  <h6 class="mb-0">Form Information</h6>
                </div>
                <div class="card-body">
                  <div class="mb-3">
                    <strong>Total Fields:</strong> {{ formData.fields?.length || 0 }}
                  </div>
                  <div class="mb-3">
                    <strong>Required Fields:</strong> {{ requiredFieldsCount }}
                  </div>
                  <div class="mb-3">
                    <strong>Form Type:</strong> {{ formData.type || 'Lead Form' }}
                  </div>
                  <div class="mb-3">
                    <strong>Created:</strong> {{ formatDate(formData.createdAt) }}
                  </div>
                  <div class="mb-3">
                    <strong>Last Modified:</strong> {{ formatDate(formData.updatedAt) }}
                  </div>
                </div>
              </div>

              <div class="card mt-3">
                <div class="card-header">
                  <h6 class="mb-0">Actions</h6>
                </div>
                <div class="card-body">
                  <button class="btn btn-success btn-sm w-100 mb-2" @click="testForm">
                    <i class="fas fa-play"></i> Test Form
                  </button>
                  <button class="btn btn-info btn-sm w-100 mb-2" @click="exportForm">
                    <i class="fas fa-download"></i> Export HTML
                  </button>
                  <button class="btn btn-warning btn-sm w-100" @click="shareForm">
                    <i class="fas fa-share"></i> Get Share Link
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
          <button type="button" class="btn btn-primary" @click="saveAndPublish">
            Save & Publish
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

interface FieldOption {
  label: string
  value: string
}

interface FormField {
  id: string
  type: string
  label: string
  name: string
  placeholder?: string
  required: boolean
  options?: FieldOption[]
  minLength?: number
  maxLength?: number
  minValue?: number
  maxValue?: number
  cssClasses?: string
  helpText?: string
}

interface FormData {
  id?: string
  title?: string
  description?: string
  type?: string
  fields: FormField[]
  submitButtonText?: string
  createdAt?: string
  updatedAt?: string
}

const props = defineProps<{
  formData: FormData
}>()

const emit = defineEmits<{
  saveAndPublish: [formData: FormData]
  testForm: [formData: FormData]
  exportForm: [formData: FormData]
  shareForm: [formData: FormData]
}>()

const previewMode = ref('desktop')

const requiredFieldsCount = computed(() => {
  return props.formData.fields?.filter(field => field.required).length || 0
})

const formatDate = (dateString?: string) => {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleDateString()
}

const submitPreview = () => {
  // This is just for preview, don't actually submit
  alert('This is a preview. Form submission is disabled.')
}

const testForm = () => {
  emit('testForm', props.formData)
}

const exportForm = () => {
  emit('exportForm', props.formData)
}

const shareForm = () => {
  emit('shareForm', props.formData)
}

const saveAndPublish = () => {
  emit('saveAndPublish', props.formData)
}
</script>

<style scoped>
.preview-container {
  border: 1px solid #e3e6f0;
  border-radius: 0.35rem;
  padding: 1rem;
  background-color: #f8f9fc;
}

.preview-frame {
  background: white;
  border-radius: 0.25rem;
  padding: 2rem;
  min-height: 400px;
  transition: all 0.3s ease;
}

.preview-frame.desktop {
  max-width: 100%;
}

.preview-frame.tablet {
  max-width: 768px;
  margin: 0 auto;
}

.preview-frame.mobile {
  max-width: 375px;
  margin: 0 auto;
}

.form-title h3 {
  color: #5a5c69;
  margin-bottom: 0.5rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-label {
  font-weight: 600;
  color: #5a5c69;
  margin-bottom: 0.5rem;
}

.text-danger {
  color: #e74a3b !important;
}

.form-actions {
  border-top: 1px solid #e3e6f0;
  padding-top: 1rem;
}

.card {
  border: 1px solid #e3e6f0;
  border-radius: 0.35rem;
}

.card-header {
  background-color: #f8f9fc;
  border-bottom: 1px solid #e3e6f0;
}

.btn-group .btn {
  font-size: 0.75rem;
}
</style>


