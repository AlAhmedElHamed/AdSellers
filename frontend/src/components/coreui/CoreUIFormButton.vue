<template>
  <CButton
    :color="color"
    :variant="variant"
    :size="size"
    :disabled="disabled"
    :type="type"
    :class="customClass"
    @click="handleClick"
  >
    <CIcon v-if="icon" :icon="icon" class="me-2" />
    <slot>{{ label }}</slot>
  </CButton>
</template>

<script setup lang="ts">
import { CButton } from '@coreui/vue'
import { CIcon } from '@coreui/icons-vue'

interface Props {
  color?: string
  variant?: 'solid' | 'outline' | 'ghost'
  size?: 'sm' | 'lg'
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  icon?: string
  label?: string
  customClass?: string
}

interface Emits {
  (e: 'click', event: MouseEvent): void
}

const props = withDefaults(defineProps<Props>(), {
  color: 'primary',
  variant: 'solid',
  type: 'button',
  disabled: false
})

const emit = defineEmits<Emits>()

const handleClick = (event: MouseEvent) => {
  if (!props.disabled) {
    emit('click', event)
  }
}
</script>


