<template>
  <div class="modal fade" id="fieldEditorModal" tabindex="-1" aria-labelledby="fieldEditorModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="fieldEditorModalLabel">
            {{ isEditing ? 'Edit Field' : 'Add New Field' }}
          </h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="saveField">
            <!-- Field Type -->
            <div class="mb-3">
              <label for="fieldType" class="form-label">Field Type</label>
              <select v-model="fieldData.type" class="form-select" id="fieldType" required>
                <option value="">Select field type</option>
                <option value="text">Text Input</option>
                <option value="email">Email</option>
                <option value="tel">Phone Number</option>
                <option value="number">Number</option>
                <option value="textarea">Text Area</option>
                <option value="select">Dropdown</option>
                <option value="radio">Radio Buttons</option>
                <option value="checkbox">Checkboxes</option>
                <option value="date">Date</option>
                <option value="file">File Upload</option>
              </select>
            </div>

            <!-- Field Label -->
            <div class="mb-3">
              <label for="fieldLabel" class="form-label">Field Label</label>
              <input v-model="fieldData.label" type="text" class="form-control" id="fieldLabel" required>
            </div>

            <!-- Field Name/ID -->
            <div class="mb-3">
              <label for="fieldName" class="form-label">Field Name (ID)</label>
              <input v-model="fieldData.name" type="text" class="form-control" id="fieldName" required>
              <div class="form-text">Used for form submission and data processing</div>
            </div>

            <!-- Placeholder -->
            <div v-if="showPlaceholder" class="mb-3">
              <label for="fieldPlaceholder" class="form-label">Placeholder</label>
              <input v-model="fieldData.placeholder" type="text" class="form-control" id="fieldPlaceholder">
            </div>

            <!-- Options (for select, radio, checkbox) -->
            <div v-if="showOptions" class="mb-3">
              <label class="form-label">Options</label>
              <div v-for="(option, index) in fieldData.options" :key="index" class="input-group mb-2">
                <input v-model="option.label" type="text" class="form-control" placeholder="Option label">
                <input v-model="option.value" type="text" class="form-control" placeholder="Option value">
                <button type="button" class="btn btn-outline-danger" @click="removeOption(index)">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
              <button type="button" class="btn btn-outline-primary btn-sm" @click="addOption">
                <i class="fas fa-plus"></i> Add Option
              </button>
            </div>

            <!-- Validation Rules -->
            <div class="mb-3">
              <label class="form-label">Validation Rules</label>
              <div class="form-check">
                <input v-model="fieldData.required" class="form-check-input" type="checkbox" id="fieldRequired">
                <label class="form-check-label" for="fieldRequired">
                  Required field
                </label>
              </div>
              
              <!-- Min/Max Length for text fields -->
              <div v-if="showLengthValidation" class="row mt-2">
                <div class="col-md-6">
                  <label for="minLength" class="form-label">Min Length</label>
                  <input v-model.number="fieldData.minLength" type="number" class="form-control" id="minLength" min="0">
                </div>
                <div class="col-md-6">
                  <label for="maxLength" class="form-label">Max Length</label>
                  <input v-model.number="fieldData.maxLength" type="number" class="form-control" id="maxLength" min="0">
                </div>
              </div>

              <!-- Min/Max Value for number fields -->
              <div v-if="fieldData.type === 'number'" class="row mt-2">
                <div class="col-md-6">
                  <label for="minValue" class="form-label">Min Value</label>
                  <input v-model.number="fieldData.minValue" type="number" class="form-control" id="minValue">
                </div>
                <div class="col-md-6">
                  <label for="maxValue" class="form-label">Max Value</label>
                  <input v-model.number="fieldData.maxValue" type="number" class="form-control" id="maxValue">
                </div>
              </div>
            </div>

            <!-- CSS Classes -->
            <div class="mb-3">
              <label for="fieldClasses" class="form-label">CSS Classes</label>
              <input v-model="fieldData.cssClasses" type="text" class="form-control" id="fieldClasses">
              <div class="form-text">Additional CSS classes for styling</div>
            </div>

            <!-- Help Text -->
            <div class="mb-3">
              <label for="fieldHelp" class="form-label">Help Text</label>
              <textarea v-model="fieldData.helpText" class="form-control" id="fieldHelp" rows="2"></textarea>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
          <button type="button" class="btn btn-primary" @click="saveField">
            {{ isEditing ? 'Update Field' : 'Add Field' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

interface FieldOption {
  label: string
  value: string
}

interface FormField {
  id?: string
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

const props = defineProps<{
  field?: FormField
  isEditing?: boolean
}>()

const emit = defineEmits<{
  saveField: [field: FormField]
}>()

const fieldData = ref<FormField>({
  type: '',
  label: '',
  name: '',
  required: false,
  options: []
})

// Computed properties for conditional rendering
const showPlaceholder = computed(() => {
  return ['text', 'email', 'tel', 'number', 'textarea'].includes(fieldData.value.type)
})

const showOptions = computed(() => {
  return ['select', 'radio', 'checkbox'].includes(fieldData.value.type)
})

const showLengthValidation = computed(() => {
  return ['text', 'email', 'tel', 'textarea'].includes(fieldData.value.type)
})

// Watch for field prop changes
watch(() => props.field, (newField) => {
  if (newField) {
    fieldData.value = { ...newField }
    if (!fieldData.value.options) {
      fieldData.value.options = []
    }
  } else {
    resetForm()
  }
}, { immediate: true })

// Watch field type changes to reset options
watch(() => fieldData.value.type, (newType) => {
  if (!showOptions.value) {
    fieldData.value.options = []
  } else if (fieldData.value.options?.length === 0) {
    addOption()
  }
})

const addOption = () => {
  if (!fieldData.value.options) {
    fieldData.value.options = []
  }
  fieldData.value.options.push({ label: '', value: '' })
}

const removeOption = (index: number) => {
  fieldData.value.options?.splice(index, 1)
}

const saveField = () => {
  // Generate field name from label if not provided
  if (!fieldData.value.name && fieldData.value.label) {
    fieldData.value.name = fieldData.value.label
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '')
  }

  // Filter out empty options
  if (fieldData.value.options) {
    fieldData.value.options = fieldData.value.options.filter(option => 
      option.label.trim() !== '' && option.value.trim() !== ''
    )
  }

  emit('saveField', { ...fieldData.value })
  resetForm()
}

const resetForm = () => {
  fieldData.value = {
    type: '',
    label: '',
    name: '',
    required: false,
    options: []
  }
}
</script>

<style scoped>
.input-group .btn {
  border-left: 0;
}

.form-check {
  margin-bottom: 0.5rem;
}

.form-text {
  font-size: 0.875rem;
  color: #6c757d;
}
</style>


