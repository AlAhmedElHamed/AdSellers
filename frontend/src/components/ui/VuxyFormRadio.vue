<template>
  <div class="form-radio-group" :class="{ 'form-radio-inline': inline }">
    <!-- Label for the group -->
    <label v-if="groupLabel" class="form-label mb-3" :class="{ 'required': required }">
      <i v-if="icon" :class="icon" class="me-2"></i>
      {{ groupLabel }}
      <span v-if="required" class="text-danger">*</span>
    </label>

    <!-- Radio Options -->
    <div class="radio-options" :class="{ 'd-flex flex-wrap gap-3': inline }">
      <div 
        v-for="option in normalizedOptions" 
        :key="option.value"
        class="form-check"
        :class="{ 'form-check-inline': inline }"
      >
        <input
          :id="`${radioGroupId}-${option.value}`"
          :class="radioClasses"
          type="radio"
          :name="name || radioGroupId"
          :value="option.value"
          :checked="modelValue === option.value"
          :disabled="disabled || option.disabled"
          :required="required"
          @change="handleChange"
          @blur="handleBlur"
          @focus="handleFocus"
          v-bind="$attrs"
        />
        <label 
          :for="`${radioGroupId}-${option.value}`" 
          class="form-check-label"
          :class="{ 'text-muted': disabled || option.disabled }"
        >
          {{ option.label }}
        </label>
      </div>
    </div>
    
    <!-- Validation Feedback -->
    <div v-if="error" class="invalid-feedback d-block mt-2">
      {{ error }}
    </div>
    
    <!-- Help Text -->
    <div v-if="help" class="form-text mt-2">
      {{ help }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

interface RadioOption {
  label: string
  value: string | number | boolean
  disabled?: boolean
}

interface Props {
  modelValue?: string | number | boolean
  options: (RadioOption | string | number)[]
  groupLabel?: string
  name?: string
  icon?: string
  error?: string
  help?: string
  disabled?: boolean
  required?: boolean
  inline?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: string | number | boolean): void
  (e: 'blur', event: FocusEvent): void
  (e: 'focus', event: FocusEvent): void
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  required: false,
  inline: false
})

const emit = defineEmits<Emits>()

// Generate unique radio group ID
const radioGroupId = ref(`vuxy-radio-${Math.random().toString(36).substr(2, 9)}`)

// Normalize options to consistent format
const normalizedOptions = computed(() => {
  return props.options.map(option => {
    if (typeof option === 'object' && option !== null) {
      return option as RadioOption
    }
    return {
      label: String(option),
      value: option,
      disabled: false
    }
  })
})

// Computed classes
const radioClasses = computed(() => {
  const classes = ['form-check-input']
  
  if (props.error) {
    classes.push('is-invalid')
  }
  
  return classes
})

// Event handlers
const handleChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  let value: string | number | boolean = target.value
  
  // Try to convert to number if it's a numeric string
  if (!isNaN(Number(value)) && value !== '') {
    value = Number(value)
  }
  
  // Convert string booleans to actual booleans
  if (value === 'true') value = true
  if (value === 'false') value = false
  
  emit('update:modelValue', value)
}

const handleBlur = (event: FocusEvent) => {
  emit('blur', event)
}

const handleFocus = (event: FocusEvent) => {
  emit('focus', event)
}
</script>

<style scoped>
.form-radio-group {
  margin-bottom: 1rem;
}

.form-label.required::after {
  content: '';
}

.form-check {
  margin-bottom: 0.75rem;
}

.form-check:last-child {
  margin-bottom: 0;
}

.form-check-input {
  border-radius: 50%;
  border: 2px solid var(--bs-border-color);
  transition: all 0.2s ease-in-out;
}

.form-check-input:focus {
  border-color: var(--bs-primary);
  box-shadow: 0 0 0 0.2rem rgba(var(--bs-primary-rgb), 0.25);
}

.form-check-input:checked {
  background-color: var(--bs-primary);
  border-color: var(--bs-primary);
}

.form-check-input.is-invalid {
  border-color: var(--bs-danger);
}

.form-check-input.is-invalid:focus {
  border-color: var(--bs-danger);
  box-shadow: 0 0 0 0.2rem rgba(var(--bs-danger-rgb), 0.25);
}

.form-check-label {
  font-weight: 500;
  cursor: pointer;
  transition: color 0.2s ease-in-out;
}

.form-check-input:disabled + .form-check-label {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Inline styling */
.form-radio-inline .radio-options {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
}

.form-radio-inline .form-check {
  margin-bottom: 0;
}

.form-text {
  font-size: 0.875rem;
  color: var(--bs-secondary);
}

/* Dark theme adjustments */
[data-theme="dark"] .form-check-input {
  background-color: var(--bs-gray-800);
  border-color: var(--bs-gray-600);
}

[data-theme="dark"] .form-check-input:focus {
  background-color: var(--bs-gray-800);
}

[data-theme="dark"] .form-check-input:checked {
  background-color: var(--bs-primary);
  border-color: var(--bs-primary);
}

[data-theme="dark"] .form-check-label {
  color: var(--bs-gray-100);
}
</style>
