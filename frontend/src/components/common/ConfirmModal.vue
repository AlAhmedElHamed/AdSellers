<template>
  <div class="modal fade show d-block" tabindex="-1" style="background-color: rgba(0,0,0,0.5)">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">
            <i :class="iconClass" class="me-2"></i>
            {{ title }}
          </h5>
          <button type="button" class="btn-close" @click="$emit('cancel')"></button>
        </div>

        <div class="modal-body">
          <p class="mb-0">{{ message }}</p>
          <div v-if="details" class="mt-3 p-3 bg-light rounded">
            <small class="text-muted">{{ details }}</small>
          </div>
        </div>

        <div class="modal-footer">
          <CoreUIFormButton
            type="button"
            variant="secondary"
            @click="$emit('cancel')"
            icon="ti ti-x"
          >
            {{ cancelText }}
          </CoreUIFormButton>
          <CoreUIFormButton
            type="button"
            :variant="confirmVariant"
            @click="$emit('confirm')"
            :loading="confirming"
            :icon="confirmIconClass"
          >
            {{ confirming ? 'Processing...' : confirmText }}
          </CoreUIFormButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue'

// Props
const props = withDefaults(defineProps<{
  title: string
  message: string
  details?: string
  confirmText?: string
  cancelText?: string
  confirmVariant?: 'primary' | 'success' | 'warning' | 'danger'
  confirming?: boolean
}>(), {
  confirmText: 'Confirm',
  cancelText: 'Cancel',
  confirmVariant: 'primary',
  confirming: false
})

// Emits
defineEmits<{
  confirm: []
  cancel: []
}>()

// Computed
const iconClass = computed(() => {
  const icons = {
    primary: 'ti ti-info-circle text-primary',
    success: 'ti ti-circle-check text-success',
    warning: 'ti ti-alert-triangle text-warning',
    danger: 'ti ti-alert-triangle text-danger'
  }
  return icons[props.confirmVariant]
})

const confirmIconClass = computed(() => {
  const icons = {
    primary: 'ti ti-check',
    success: 'ti ti-check',
    warning: 'ti ti-alert-triangle',
    danger: 'ti ti-trash'
  }
  return icons[props.confirmVariant]
})
</script>


