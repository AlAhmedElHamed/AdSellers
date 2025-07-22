<template>
  <div class="mb-6">
    <!-- Label -->
    <label 
      v-if="label" 
      :for="selectId" 
      class="form-label"
      :class="{ 'required': required }"
    >
      <i v-if="icon" :class="icon" class="me-2"></i>
      {{ label }}
      <span v-if="required" class="text-danger">*</span>
    </label>

    <!-- Select Field -->
    <select
      :id="selectId"
      :class="selectClasses"
      :disabled="disabled"
      :required="required"
      :value="modelValue"
      @change="handleChange"
      @blur="handleBlur"
      @focus="handleFocus"
      v-bind="$attrs"
    >
      <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
      <option
        v-for="option in normalizedOptions"
        :key="option.value"
        :value="option.value"
        :disabled="option.disabled"
      >
        {{ option.label }}
      </option>
    </select>

    <!-- Validation Feedback -->
    <div v-if="error" class="invalid-feedback d-block">
      {{ error }}
    </div>

    <!-- Help Text -->
    <div v-if="help" class="form-text">
      {{ help }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

interface Option {
  label: string
  value: string | number
  disabled?: boolean
}

interface Props {
  modelValue?: string | number
  label?: string
  placeholder?: string
  icon?: string
  options?: Option[] | string[] | Record<string, string>
  error?: string
  help?: string
  disabled?: boolean
  required?: boolean
  size?: 'sm' | 'lg'
}

interface Emits {
  (e: 'update:modelValue', value: string | number): void
  (e: 'blur', event: FocusEvent): void
  (e: 'focus', event: FocusEvent): void
  (e: 'change', value: string | number): void
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  required: false,
  options: () => []
})

const emit = defineEmits<Emits>()

// Generate unique select ID
const selectId = ref(`vuxy-select-${Math.random().toString(36).substr(2, 9)}`)

// Normalize options to consistent format
const normalizedOptions = computed(() => {
  if (!props.options) return []
  
  if (Array.isArray(props.options)) {
    return props.options.map(option => {
      if (typeof option === 'string') {
        return { label: option, value: option }
      }
      return option
    })
  }
  
  if (typeof props.options === 'object') {
    return Object.entries(props.options).map(([value, label]) => ({
      label,
      value
    }))
  }
  
  return []
})

// Computed classes
const selectClasses = computed(() => {
  const classes = ['form-select']
  
  if (props.size) {
    classes.push(`form-select-${props.size}`)
  }
  
  if (props.error) {
    classes.push('is-invalid')
  }
  
  if (props.disabled) {
    classes.push('disabled')
  }
  
  return classes
})

// Event handlers
const handleChange = (event: Event) => {
  const target = event.target as HTMLSelectElement
  let value: string | number = target.value
  
  // Try to convert to number if the original option value was a number
  const originalOption = normalizedOptions.value.find(opt => opt.value.toString() === value)
  if (originalOption && typeof originalOption.value === 'number') {
    value = originalOption.value
  }
  
  emit('update:modelValue', value)
  emit('change', value)
}

const handleBlur = (event: FocusEvent) => {
  emit('blur', event)
}

const handleFocus = (event: FocusEvent) => {
  emit('focus', event)
}
</script>

<style scoped>
.form-label.required::after {
  content: '';
}

.form-select {
  border-radius: 0.5rem;
  border: 1px solid var(--bs-border-color);
  transition: all 0.2s ease-in-out;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23343a40' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m1 6 7 7 7-7'/%3e%3c/svg%3e");
}

.form-select:focus {
  border-color: var(--bs-primary);
  box-shadow: 0 0 0 0.2rem rgba(var(--bs-primary-rgb), 0.25);
}

.form-select.is-invalid {
  border-color: var(--bs-danger);
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23dc3545' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m1 6 7 7 7-7'/%3e%3c/svg%3e");
}

.form-select.is-invalid:focus {
  border-color: var(--bs-danger);
  box-shadow: 0 0 0 0.2rem rgba(var(--bs-danger-rgb), 0.25);
}

.form-text {
  font-size: 0.875rem;
  color: var(--bs-secondary);
}

/* Dark theme adjustments */
[data-theme="dark"] .form-select {
  background-color: var(--bs-gray-900);
  border-color: var(--bs-gray-700);
  color: var(--bs-gray-100);
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23adb5bd' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m1 6 7 7 7-7'/%3e%3c/svg%3e");
}

[data-theme="dark"] .form-select:focus {
  background-color: var(--bs-gray-900);
  border-color: var(--bs-primary);
}

[data-theme="dark"] .form-select option {
  background-color: var(--bs-gray-900);
  color: var(--bs-gray-100);
}
</style>
