<template>
  <div class="form-check" :class="{ 'form-switch': isSwitch, 'form-check-inline': inline }">
    <input
      :id="checkboxId"
      :class="checkboxClasses"
      :type="isSwitch ? 'checkbox' : 'checkbox'"
      :checked="modelValue"
      :disabled="disabled"
      :required="required"
      :value="value"
      @change="handleChange"
      @blur="handleBlur"
      @focus="handleFocus"
      v-bind="$attrs"
    />
    <label :for="checkboxId" class="form-check-label" :class="{ 'text-danger': error }">
      <span v-if="label">{{ label }}</span>
      <span v-if="required" class="text-danger ms-1">*</span>
    </label>
    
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

interface Props {
  modelValue?: boolean
  label?: string
  value?: string | number | boolean
  error?: string
  help?: string
  disabled?: boolean
  required?: boolean
  isSwitch?: boolean
  inline?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'blur', event: FocusEvent): void
  (e: 'focus', event: FocusEvent): void
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  required: false,
  isSwitch: false,
  inline: false,
  value: true
})

const emit = defineEmits<Emits>()

// Generate unique checkbox ID
const checkboxId = ref(`vuxy-checkbox-${Math.random().toString(36).substr(2, 9)}`)

// Computed classes
const checkboxClasses = computed(() => {
  const classes = ['form-check-input']
  
  if (props.error) {
    classes.push('is-invalid')
  }
  
  return classes
})

// Event handlers
const handleChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.checked)
}

const handleBlur = (event: FocusEvent) => {
  emit('blur', event)
}

const handleFocus = (event: FocusEvent) => {
  emit('focus', event)
}
</script>

<style scoped>
.form-check {
  margin-bottom: 1rem;
}

.form-check-input {
  border-radius: 0.375rem;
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

/* Switch specific styling */
.form-switch .form-check-input {
  border-radius: 2rem;
  width: 2rem;
}

.form-switch .form-check-input:checked {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'%3e%3ccircle r='3' fill='%23fff'/%3e%3c/svg%3e");
}

/* Inline styling */
.form-check-inline {
  display: inline-block;
  margin-right: 1rem;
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
