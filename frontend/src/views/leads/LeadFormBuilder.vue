<template>
  <div class="lead-form-builder">
    <!-- Page Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-1">Lead Form Builder</h1>
        <p class="text-muted mb-0">Create and customize lead capture forms for your campaigns</p>
      </div>
      <div class="d-flex gap-2">
        <CoreUIFormButton
          variant="outline-secondary"
          @click="previewForm"
          :disabled="!currentForm.fields.length"
          icon="ti ti-eye"
        >
          Preview
        </CoreUIFormButton>
        <CoreUIFormButton
          variant="outline-primary"
          @click="saveForm"
          :disabled="saving || !currentForm.name"
          :loading="saving"
          icon="ti ti-device-floppy"
        >
          {{ saving ? 'Saving...' : 'Save Form' }}
        </CoreUIFormButton>
        <CoreUIFormButton
          variant="primary"
          @click="publishForm"
          :disabled="!currentForm.fields.length || !currentForm.name"
          icon="ti ti-rocket"
        >
          Publish
        </CoreUIFormButton>
      </div>
    </div>

    <div class="row">
      <!-- Form Builder Panel -->
      <div class="col-lg-8">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white">
            <div class="d-flex justify-content-between align-items-center">
              <h5 class="mb-0">
                <i class="ti ti-edit me-2"></i>
                Form Builder
              </h5>
              <div class="d-flex gap-2">
                <CoreUIFormButton
                  size="sm"
                  variant="outline-secondary"
                  @click="clearForm"
                  icon="ti ti-trash"
                >
                  Clear
                </CoreUIFormButton>
                <div class="dropdown">
                  <CoreUIFormButton
                    size="sm"
                    variant="outline-primary"
                    type="button"
                    data-bs-toggle="dropdown"
                    icon="ti ti-wand"
                    class="dropdown-toggle"
                  >
                    Templates
                  </CoreUIFormButton>
                  <ul class="dropdown-menu">
                    <li v-for="template in formTemplates" :key="template.id">
                      <a 
                        class="dropdown-item" 
                        href="#" 
                        @click.prevent="loadTemplate(template)"
                      >
                        {{ template.name }}
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
          <div class="card-body">
            <!-- Form Settings -->
            <div class="mb-4">
              <div class="row g-3">
                <div class="col-md-6">
                  <CoreUIFormInput
                    v-model="currentForm.name"
                    label="Form Name *"
                    placeholder="Enter form name"
                    icon="ti ti-forms"
                    required
                  />
                </div>
                <div class="col-md-6">
                  <CoreUIFormSelect
                    v-model="currentForm.type"
                    label="Form Type"
                    icon="ti ti-category"
                    :options="[
                      { value: 'contact', label: 'Contact Form' },
                      { value: 'newsletter', label: 'Newsletter Signup' },
                      { value: 'demo', label: 'Demo Request' },
                      { value: 'quote', label: 'Quote Request' },
                      { value: 'download', label: 'Download Form' }
                    ]"
                  />
                </div>
                <div class="col-12">
                  <CoreUIFormTextarea
                    v-model="currentForm.description"
                    label="Description"
                    placeholder="Brief description of this form"
                    icon="ti ti-file-text"
                    :rows="2"
                  />
                </div>
              </div>
            </div>

            <!-- Form Fields -->
            <div class="form-fields">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <h6 class="mb-0">Form Fields</h6>
                <small class="text-muted">{{ currentForm.fields.length }} fields</small>
              </div>

              <!-- Empty State -->
              <div v-if="currentForm.fields.length === 0" class="text-center py-4 border rounded bg-light">
                <i class="fas fa-plus-circle text-muted mb-2" style="font-size: 2rem;"></i>
                <p class="text-muted mb-0">No fields added yet. Drag fields from the sidebar to get started.</p>
              </div>

              <!-- Field List -->
              <div v-else class="field-list">
                <draggable 
                  v-model="currentForm.fields" 
                  group="fields"
                  @start="drag = true" 
                  @end="drag = false"
                  item-key="id"
                >
                  <template #item="{ element: field, index }">
                    <div class="field-item mb-3 p-3 border rounded bg-white">
                      <div class="d-flex justify-content-between align-items-start mb-2">
                        <div class="d-flex align-items-center">
                          <i class="ti ti-grip-vertical text-muted me-2"></i>
                          <i :class="getFieldIcon(field.type)" class="me-2"></i>
                          <span class="fw-medium">{{ field.label }}</span>
                          <span v-if="field.required" class="text-danger ms-1">*</span>
                        </div>
                        <div class="d-flex gap-1">
                          <CoreUIFormButton
                            size="sm"
                            variant="outline-primary"
                            @click="editField(field, index)"
                            icon="ti ti-edit"
                          />
                          <CoreUIFormButton
                            size="sm"
                            variant="outline-danger"
                            @click="removeField(index)"
                            icon="ti ti-trash"
                          />
                        </div>
                      </div>
                      
                      <!-- Field Preview -->
                      <div class="field-preview">
                        <component 
                          :is="getFieldComponent(field.type)"
                          :field="field"
                          :disabled="true"
                        />
                      </div>
                    </div>
                  </template>
                </draggable>
              </div>
            </div>

            <!-- Form Actions -->
            <div class="mt-4">
              <h6 class="mb-3">Form Actions</h6>
              <div class="row g-3">
                <div class="col-md-6">
                  <CoreUIFormInput
                    v-model="currentForm.submitText"
                    label="Submit Button Text"
                    placeholder="Submit"
                    icon="ti ti-click"
                  />
                </div>
                <div class="col-md-6">
                  <CoreUIFormInput
                    v-model="currentForm.successMessage"
                    label="Success Message"
                    placeholder="Thank you for your submission!"
                    icon="ti ti-check-circle"
                  />
                </div>
                <div class="col-12">
                  <CoreUIFormInput
                    v-model="currentForm.redirectUrl"
                    label="Redirect URL (optional)"
                    type="url"
                    placeholder="https://example.com/thank-you"
                    icon="ti ti-external-link"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Field Palette -->
      <div class="col-lg-4">
        <div class="card border-0 shadow-sm sticky-top" style="top: 1rem;">
          <div class="card-header bg-white">
            <h6 class="mb-0">
              <i class="fas fa-toolbox me-2"></i>
              Field Types
            </h6>
          </div>
          <div class="card-body">
            <div class="field-palette">
              <div 
                v-for="fieldType in availableFields" 
                :key="fieldType.type"
                class="field-type-item mb-2 p-2 border rounded cursor-pointer"
                @click="addField(fieldType)"
                :class="{ 'border-primary': fieldType.popular }"
              >
                <div class="d-flex align-items-center">
                  <i :class="fieldType.icon" class="me-2"></i>
                  <div class="flex-grow-1">
                    <div class="fw-medium">{{ fieldType.name }}</div>
                    <small class="text-muted">{{ fieldType.description }}</small>
                  </div>
                  <span v-if="fieldType.popular" class="badge bg-primary">Popular</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Form Settings Panel -->
        <div class="card border-0 shadow-sm mt-3">
          <div class="card-header bg-white">
            <h6 class="mb-0">
              <i class="fas fa-cog me-2"></i>
              Form Settings
            </h6>
          </div>
          <div class="card-body">
            <div class="mb-3">
              <label class="form-label">Theme</label>
              <select class="form-select" v-model="currentForm.theme">
                <option value="default">Default</option>
                <option value="modern">Modern</option>
                <option value="minimal">Minimal</option>
                <option value="corporate">Corporate</option>
              </select>
            </div>

            <div class="mb-3">
              <div class="form-check">
                <input 
                  class="form-check-input" 
                  type="checkbox" 
                  id="enableCaptcha"
                  v-model="currentForm.enableCaptcha"
                >
                <label class="form-check-label" for="enableCaptcha">
                  Enable CAPTCHA
                </label>
              </div>
            </div>

            <div class="mb-3">
              <div class="form-check">
                <input 
                  class="form-check-input" 
                  type="checkbox" 
                  id="enableTracking"
                  v-model="currentForm.enableTracking"
                >
                <label class="form-check-label" for="enableTracking">
                  Enable Analytics Tracking
                </label>
              </div>
            </div>

            <div class="mb-3">
              <div class="form-check">
                <input 
                  class="form-check-input" 
                  type="checkbox" 
                  id="enableNotifications"
                  v-model="currentForm.enableNotifications"
                >
                <label class="form-check-label" for="enableNotifications">
                  Email Notifications
                </label>
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label">Lead Score Weight</label>
              <select class="form-select" v-model="currentForm.leadScoreWeight">
                <option value="low">Low (1-3 points)</option>
                <option value="medium">Medium (4-7 points)</option>
                <option value="high">High (8-10 points)</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Field Editor Modal -->
    <FieldEditorModal
      v-if="showFieldEditor"
      :field="editingField"
      :index="editingFieldIndex"
      @close="showFieldEditor = false"
      @save="saveField"
    />

    <!-- Form Preview Modal -->
    <FormPreviewModal
      v-if="showFormPreview"
      :form="currentForm"
      @close="showFormPreview = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import draggable from 'vuedraggable'

// CoreUI Components
import CoreUIFormInput from '@/components/coreui/CoreUIFormInput.vue'
import CoreUIFormSelect from '@/components/coreui/CoreUIFormSelect.vue'
import CoreUIFormTextarea from '@/components/coreui/CoreUIFormTextarea.vue'
import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue'

// Components
import FieldEditorModal from '@/components/leads/FieldEditorModal.vue'
import FormPreviewModal from '@/components/leads/FormPreviewModal.vue'

// Stores
const authStore = useAuthStore()
const notificationStore = useNotificationStore()

// Data
const saving = ref(false)
const drag = ref(false)
const showFieldEditor = ref(false)
const showFormPreview = ref(false)
const editingField = ref<any>(null)
const editingFieldIndex = ref(-1)

const currentForm = ref({
  id: null,
  name: '',
  description: '',
  type: 'contact',
  theme: 'default',
  submitText: 'Submit',
  successMessage: 'Thank you for your submission!',
  redirectUrl: '',
  enableCaptcha: false,
  enableTracking: true,
  enableNotifications: true,
  leadScoreWeight: 'medium',
  fields: [] as any[]
})

const availableFields = ref([
  {
    type: 'text',
    name: 'Text Input',
    description: 'Single line text field',
    icon: 'fas fa-font',
    popular: true
  },
  {
    type: 'email',
    name: 'Email',
    description: 'Email address field',
    icon: 'fas fa-envelope',
    popular: true
  },
  {
    type: 'phone',
    name: 'Phone',
    description: 'Phone number field',
    icon: 'fas fa-phone',
    popular: true
  },
  {
    type: 'textarea',
    name: 'Text Area',
    description: 'Multi-line text field',
    icon: 'fas fa-align-left',
    popular: false
  },
  {
    type: 'select',
    name: 'Dropdown',
    description: 'Select from options',
    icon: 'fas fa-chevron-down',
    popular: true
  },
  {
    type: 'checkbox',
    name: 'Checkbox',
    description: 'Single checkbox',
    icon: 'fas fa-check-square',
    popular: false
  },
  {
    type: 'radio',
    name: 'Radio Buttons',
    description: 'Choose one option',
    icon: 'fas fa-dot-circle',
    popular: false
  },
  {
    type: 'number',
    name: 'Number',
    description: 'Numeric input field',
    icon: 'fas fa-hashtag',
    popular: false
  },
  {
    type: 'date',
    name: 'Date',
    description: 'Date picker field',
    icon: 'fas fa-calendar',
    popular: false
  },
  {
    type: 'file',
    name: 'File Upload',
    description: 'File upload field',
    icon: 'fas fa-upload',
    popular: false
  }
])

const formTemplates = ref([
  {
    id: 1,
    name: 'Contact Form',
    fields: [
      { type: 'text', label: 'Full Name', required: true },
      { type: 'email', label: 'Email Address', required: true },
      { type: 'phone', label: 'Phone Number', required: false },
      { type: 'textarea', label: 'Message', required: true }
    ]
  },
  {
    id: 2,
    name: 'Newsletter Signup',
    fields: [
      { type: 'text', label: 'First Name', required: true },
      { type: 'email', label: 'Email Address', required: true },
      { type: 'checkbox', label: 'I agree to receive marketing emails', required: true }
    ]
  },
  {
    id: 3,
    name: 'Demo Request',
    fields: [
      { type: 'text', label: 'Full Name', required: true },
      { type: 'email', label: 'Email Address', required: true },
      { type: 'text', label: 'Company Name', required: true },
      { type: 'phone', label: 'Phone Number', required: true },
      { type: 'select', label: 'Company Size', required: true, options: ['1-10', '11-50', '51-200', '200+'] },
      { type: 'textarea', label: 'Tell us about your needs', required: false }
    ]
  }
])

// Methods
const addField = (fieldType: any) => {
  const newField = {
    id: Date.now(),
    type: fieldType.type,
    label: fieldType.name,
    placeholder: `Enter ${fieldType.name.toLowerCase()}`,
    required: false,
    options: fieldType.type === 'select' || fieldType.type === 'radio' ? ['Option 1', 'Option 2'] : undefined
  }
  
  currentForm.value.fields.push(newField)
}

const removeField = (index: number) => {
  currentForm.value.fields.splice(index, 1)
}

const editField = (field: any, index: number) => {
  editingField.value = { ...field }
  editingFieldIndex.value = index
  showFieldEditor.value = true
}

const saveField = (field: any, index: number) => {
  currentForm.value.fields[index] = field
  showFieldEditor.value = false
}

const clearForm = () => {
  if (confirm('Are you sure you want to clear the form? This will remove all fields.')) {
    currentForm.value.fields = []
  }
}

const loadTemplate = (template: any) => {
  if (confirm('Loading a template will replace the current form. Continue?')) {
    currentForm.value.fields = template.fields.map((field: any, index: number) => ({
      ...field,
      id: Date.now() + index
    }))
    currentForm.value.name = template.name
  }
}

const saveForm = async () => {
  if (!currentForm.value.name) {
    notificationStore.error('Please enter a form name')
    return
  }

  saving.value = true
  try {
    // Save form logic here
    await new Promise(resolve => setTimeout(resolve, 1000)) // Mock API call
    notificationStore.success('Form saved successfully')
  } catch (error) {
    notificationStore.error('Failed to save form')
  } finally {
    saving.value = false
  }
}

const publishForm = async () => {
  if (!currentForm.value.fields.length) {
    notificationStore.error('Please add at least one field before publishing')
    return
  }

  try {
    // Publish form logic here
    await new Promise(resolve => setTimeout(resolve, 1000)) // Mock API call
    notificationStore.success('Form published successfully')
  } catch (error) {
    notificationStore.error('Failed to publish form')
  }
}

const previewForm = () => {
  showFormPreview.value = true
}

// Utility functions
const getFieldIcon = (type: string) => {
  const icons = {
    text: 'ti ti-typography',
    email: 'ti ti-mail',
    phone: 'ti ti-phone',
    textarea: 'ti ti-align-left',
    select: 'ti ti-chevron-down',
    checkbox: 'ti ti-checkbox',
    radio: 'ti ti-circle-dot',
    number: 'ti ti-hash',
    date: 'ti ti-calendar',
    file: 'ti ti-upload'
  }
  return icons[type as keyof typeof icons] || 'ti ti-help'
}

const getFieldComponent = (type: string) => {
  // Return appropriate Vue component for field type
  return 'div' // Placeholder
}

// Lifecycle
onMounted(() => {
  // Load existing forms or initialize
})
</script>

<style scoped>
.lead-form-builder {
  padding: 1.5rem;
}

.field-item {
  transition: all 0.2s ease;
}

.field-item:hover {
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.field-type-item {
  transition: all 0.2s ease;
}

.field-type-item:hover {
  background-color: #f8f9fa;
  border-color: #007bff !important;
}

.cursor-pointer {
  cursor: pointer;
}

.sticky-top {
  position: sticky;
}
</style>


