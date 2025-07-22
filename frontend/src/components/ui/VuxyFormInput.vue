<template>
  <div class="mb-6">
    <!-- Label -->
    <label 
      v-if="label" 
      :for="inputId" 
      class="form-label"
      :class="{ 'required': required }"
    >
      <i v-if="icon" :class="icon" class="me-2"></i>
      {{ label }}
      <span v-if="required" class="text-danger">*</span>
    </label>

    <!-- Input Group Wrapper -->
    <div 
      v-if="prepend || append" 
      class="input-group"
      :class="{ 'has-validation': error }"
    >
      <!-- Prepend -->
      <span v-if="prepend" class="input-group-text">
        <i v-if="typeof prepend === 'string' && prepend.startsWith('ti')" :class="prepend"></i>
        <span v-else>{{ prepend }}</span>
      </span>

      <!-- Input Field -->
      <input
        :id="inputId"
        :type="type"
        :class="inputClasses"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :min="min"
        :max="max"
        :step="step"
        :autocomplete="autocomplete"
        :value="modelValue"
        @input="handleInput"
        @blur="handleBlur"
        @focus="handleFocus"
        v-bind="$attrs"
      />

      <!-- Append -->
      <span v-if="append" class="input-group-text">
        <i v-if="typeof append === 'string' && append.startsWith('ti')" :class="append"></i>
        <span v-else>{{ append }}</span>
      </span>

      <!-- Validation Feedback -->
      <div v-if="error" class="invalid-feedback">
        {{ error }}
      </div>
    </div>

    <!-- Regular Input (without input group) -->
    <div v-else>
      <input
        :id="inputId"
        :type="type"
        :class="inputClasses"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :min="min"
        :max="max"
        :step="step"
        :autocomplete="autocomplete"
        :value="modelValue"
        @input="handleInput"
        @blur="handleBlur"
        @focus="handleFocus"
        v-bind="$attrs"
      />

      <!-- Validation Feedback -->
      <div v-if="error" class="invalid-feedback d-block">
        {{ error }}
      </div>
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
  modelValue?: string | number
  type?: string
  label?: string
  placeholder?: string
  icon?: string
  prepend?: string
  append?: string
  error?: string
  help?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  size?: 'sm' | 'lg'
  min?: string | number
  max?: string | number
  step?: string | number
  autocomplete?: string
}

interface Emits {
  (e: 'update:modelValue', value: string | number): void
  (e: 'blur', event: FocusEvent): void
  (e: 'focus', event: FocusEvent): void
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  disabled: false,
  readonly: false,
  required: false
})

const emit = defineEmits<Emits>()

// Generate unique input ID
const inputId = ref(`vuxy-input-${Math.random().toString(36).substr(2, 9)}`)

// Computed classes
const inputClasses = computed(() => {
  const classes = ['form-control']
  
  if (props.size) {
    classes.push(`form-control-${props.size}`)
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
const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  let value: string | number = target.value
  
  // Convert to number for numeric inputs
  if (props.type === 'number' && value !== '') {
    value = parseFloat(value)
  }
  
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
.form-label.required::after {
  content: '';
}

.form-control {
  border-radius: 0.5rem;
  border: 1px solid var(--bs-border-color);
  transition: all 0.2s ease-in-out;
}

.form-control:focus {
  border-color: var(--bs-primary);
  box-shadow: 0 0 0 0.2rem rgba(var(--bs-primary-rgb), 0.25);
}

.form-control.is-invalid {
  border-color: var(--bs-danger);
}

.form-control.is-invalid:focus {
  border-color: var(--bs-danger);
  box-shadow: 0 0 0 0.2rem rgba(var(--bs-danger-rgb), 0.25);
}

.input-group-text {
  background-color: var(--bs-gray-100);
  border-color: var(--bs-border-color);
  color: var(--bs-body-color);
}

.form-text {
  font-size: 0.875rem;
  color: var(--bs-secondary);
}

/* Dark theme adjustments */
[data-theme="dark"] .input-group-text {
  background-color: var(--bs-gray-800);
  border-color: var(--bs-gray-700);
  color: var(--bs-gray-300);
}

[data-theme="dark"] .form-control {
  background-color: var(--bs-gray-900);
  border-color: var(--bs-gray-700);
  color: var(--bs-gray-100);
}

[data-theme="dark"] .form-control:focus {
  background-color: var(--bs-gray-900);
  border-color: var(--bs-primary);
}
</style>
