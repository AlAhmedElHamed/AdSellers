<template>
  <button
    :type="type"
    :class="buttonClasses"
    :disabled="disabled || loading"
    @click="handleClick"
    v-bind="$attrs"
  >
    <!-- Loading Spinner -->
    <span v-if="loading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
    
    <!-- Icon -->
    <i v-if="icon && !loading" :class="icon" class="me-2"></i>
    
    <!-- Button Text -->
    <span>{{ loading && loadingText ? loadingText : text }}</span>
    
    <!-- Badge -->
    <span v-if="badge" class="badge bg-light text-dark ms-2">{{ badge }}</span>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  text: string
  type?: 'button' | 'submit' | 'reset'
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'light' | 'dark' | 'link'
  outline?: boolean
  size?: 'sm' | 'lg'
  icon?: string
  loading?: boolean
  loadingText?: string
  disabled?: boolean
  block?: boolean
  badge?: string | number
}

interface Emits {
  (e: 'click', event: MouseEvent): void
}

const props = withDefaults(defineProps<Props>(), {
  type: 'button',
  variant: 'primary',
  outline: false,
  loading: false,
  disabled: false,
  block: false
})

const emit = defineEmits<Emits>()

// Computed classes
const buttonClasses = computed(() => {
  const classes = ['btn']
  
  // Variant
  if (props.outline) {
    classes.push(`btn-outline-${props.variant}`)
  } else {
    classes.push(`btn-${props.variant}`)
  }
  
  // Size
  if (props.size) {
    classes.push(`btn-${props.size}`)
  }
  
  // Block
  if (props.block) {
    classes.push('w-100')
  }
  
  // Loading state
  if (props.loading) {
    classes.push('btn-loading')
  }
  
  return classes
})

// Event handlers
const handleClick = (event: MouseEvent) => {
  if (!props.disabled && !props.loading) {
    emit('click', event)
  }
}
</script>

<style scoped>
.btn {
  border-radius: 0.5rem;
  font-weight: 500;
  transition: all 0.2s ease-in-out;
  position: relative;
  overflow: hidden;
}

.btn:hover:not(:disabled):not(.btn-loading) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.btn:active:not(:disabled):not(.btn-loading) {
  transform: translateY(0);
}

.btn-loading {
  pointer-events: none;
  position: relative;
}

/* Primary button enhancements */
.btn-primary {
  background: linear-gradient(135deg, var(--bs-primary) 0%, rgba(var(--bs-primary-rgb), 0.8) 100%);
  border-color: var(--bs-primary);
  box-shadow: 0 2px 8px rgba(var(--bs-primary-rgb), 0.3);
}

.btn-primary:hover:not(:disabled):not(.btn-loading) {
  background: linear-gradient(135deg, rgba(var(--bs-primary-rgb), 0.9) 0%, rgba(var(--bs-primary-rgb), 0.7) 100%);
  box-shadow: 0 6px 20px rgba(var(--bs-primary-rgb), 0.4);
}

/* Success button enhancements */
.btn-success {
  box-shadow: 0 2px 8px rgba(var(--bs-success-rgb), 0.3);
}

.btn-success:hover:not(:disabled):not(.btn-loading) {
  box-shadow: 0 6px 20px rgba(var(--bs-success-rgb), 0.4);
}

/* Danger button enhancements */
.btn-danger {
  box-shadow: 0 2px 8px rgba(var(--bs-danger-rgb), 0.3);
}

.btn-danger:hover:not(:disabled):not(.btn-loading) {
  box-shadow: 0 6px 20px rgba(var(--bs-danger-rgb), 0.4);
}

/* Outline button enhancements */
.btn-outline-primary:hover:not(:disabled):not(.btn-loading) {
  box-shadow: 0 4px 12px rgba(var(--bs-primary-rgb), 0.25);
}

.btn-outline-secondary:hover:not(:disabled):not(.btn-loading) {
  box-shadow: 0 4px 12px rgba(var(--bs-secondary-rgb), 0.25);
}

/* Spinner customization */
.spinner-border-sm {
  width: 1rem;
  height: 1rem;
}

/* Badge styling */
.badge {
  font-size: 0.75rem;
  border-radius: 0.375rem;
}

/* Dark theme adjustments */
[data-theme="dark"] .btn-light {
  background-color: var(--bs-gray-800);
  border-color: var(--bs-gray-700);
  color: var(--bs-gray-100);
}

[data-theme="dark"] .btn-light:hover:not(:disabled):not(.btn-loading) {
  background-color: var(--bs-gray-700);
  border-color: var(--bs-gray-600);
}

[data-theme="dark"] .badge.bg-light {
  background-color: var(--bs-gray-700) !important;
  color: var(--bs-gray-100) !important;
}
</style>
