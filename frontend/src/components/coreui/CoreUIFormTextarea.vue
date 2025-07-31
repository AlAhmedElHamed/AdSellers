<template>
  <div class="mb-3">
    <CFormLabel v-if="label" :for="textareaId">{{ label }}</CFormLabel>
    <CFormTextarea
      :id="textareaId"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :rows="rows"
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
import { CFormTextarea, CFormLabel, CFormFeedback, CFormText } from '@coreui/vue'
import { computed } from 'vue'

interface Props {
  modelValue?: string
  label?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  rows?: number
  errorMessage?: string
  helpText?: string
  customClass?: string
  id?: string
}

interface Emits {
  (e: 'update:modelValue', value: string): void
  (e: 'blur', event: FocusEvent): void
  (e: 'focus', event: FocusEvent): void
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  readonly: false,
  rows: 3
})

const emit = defineEmits<Emits>()

const textareaId = computed(() => props.id || `textarea-${Math.random().toString(36).substr(2, 9)}`)
const invalid = computed(() => !!props.errorMessage)
const valid = computed(() => !props.errorMessage && props.modelValue !== undefined && props.modelValue !== '')

const updateValue = (value: string) => {
  emit('update:modelValue', value)
}

const handleBlur = (event: FocusEvent) => {
  emit('blur', event)
}

const handleFocus = (event: FocusEvent) => {
  emit('focus', event)
}
</script>


