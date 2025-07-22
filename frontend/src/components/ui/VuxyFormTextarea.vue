<template>
  <div class="mb-6">
    <!-- Label -->
    <label 
      v-if="label" 
      :for="textareaId" 
      class="form-label"
      :class="{ 'required': required }"
    >
      <i v-if="icon" :class="icon" class="me-2"></i>
      {{ label }}
      <span v-if="required" class="text-danger">*</span>
    </label>

    <!-- Textarea Field -->
    <textarea
      :id="textareaId"
      :class="textareaClasses"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :rows="rows"
      :maxlength="maxlength"
      :value="modelValue"
      @input="handleInput"
      @blur="handleBlur"
      @focus="handleFocus"
      v-bind="$attrs"
    ></textarea>

    <!-- Character Counter -->
    <div v-if="maxlength && showCounter" class="d-flex justify-content-between align-items-center mt-1">
      <div v-if="error" class="invalid-feedback d-block">
        {{ error }}
      </div>
      <small class="text-muted ms-auto">
        {{ characterCount }}/{{ maxlength }}
      </small>
    </div>

    <!-- Validation Feedback (when no counter) -->
    <div v-else-if="error" class="invalid-feedback d-block">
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
  modelValue?: string
  label?: string
  placeholder?: string
  icon?: string
  error?: string
  help?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  rows?: number
  maxlength?: number
  showCounter?: boolean
  resize?: 'none' | 'both' | 'horizontal' | 'vertical'
}

interface Emits {
  (e: 'update:modelValue', value: string): void
  (e: 'blur', event: FocusEvent): void
  (e: 'focus', event: FocusEvent): void
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  readonly: false,
  required: false,
  rows: 3,
  showCounter: true,
  resize: 'vertical'
})

const emit = defineEmits<Emits>()

// Generate unique textarea ID
const textareaId = ref(`vuxy-textarea-${Math.random().toString(36).substr(2, 9)}`)

// Character count
const characterCount = computed(() => {
  return props.modelValue ? props.modelValue.length : 0
})

// Computed classes
const textareaClasses = computed(() => {
  const classes = ['form-control']
  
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
  const target = event.target as HTMLTextAreaElement
  emit('update:modelValue', target.value)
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
  resize: v-bind(resize);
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

.form-text {
  font-size: 0.875rem;
  color: var(--bs-secondary);
}

/* Dark theme adjustments */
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
