<template>
  <div class="mb-3">
    <CFormLabel v-if="label" :for="inputId">{{ label }}</CFormLabel>
    <CFormInput
      :id="inputId"
      :type="type"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :size="size"
      :model-value="modelValue"
      :invalid="invalid"
      :valid="valid"
      :class="customClass"
      @update:model-value="updateValue"
      @blur="handleBlur"
      @focus="handleFocus"
    />
    <CFormFeedback v-if="errorMessage" :invalid="true">
      {{ errorMessage }}
    </CFormFeedback>
    <CFormText v-if="helpText">{{ helpText }}</CFormText>
  </div>
</template>

<script setup lang="ts">
import { CFormInput, CFormLabel, CFormFeedback, CFormText } from '@coreui/vue'
import { computed } from 'vue'

interface Props {
  modelValue?: string | number
  type?: string
  label?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  size?: 'sm' | 'lg'
  errorMessage?: string
  helpText?: string
  customClass?: string
  id?: string
}

interface Emits {
  (e: 'update:modelValue', value: string | number): void
  (e: 'blur', event: FocusEvent): void
  (e: 'focus', event: FocusEvent): void
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  disabled: false,
  readonly: false
})

const emit = defineEmits<Emits>()

const inputId = computed(() => props.id || `input-${Math.random().toString(36).substr(2, 9)}`)
const invalid = computed(() => !!props.errorMessage)
const valid = computed(() => !props.errorMessage && props.modelValue !== undefined && props.modelValue !== '')

const updateValue = (value: string | number) => {
  emit('update:modelValue', value)
}

const handleBlur = (event: FocusEvent) => {
  emit('blur', event)
}

const handleFocus = (event: FocusEvent) => {
  emit('focus', event)
}
</script>


