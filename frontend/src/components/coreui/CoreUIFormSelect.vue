<template>
  <div class="mb-3">
    <CFormLabel v-if="label" :for="selectId">{{ label }}</CFormLabel>
    <CFormSelect
      :id="selectId"
      :disabled="disabled"
      :size="size"
      :model-value="String(modelValue || '')"
      :invalid="invalid"
      :valid="valid"
      :class="customClass"
      @update:model-value="updateValue"
    >
      <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
      <option
        v-for="option in options"
        :key="getOptionValue(option)"
        :value="getOptionValue(option)"
      >
        {{ getOptionLabel(option) }}
      </option>
    </CFormSelect>
    <CFormFeedback v-if="errorMessage" :invalid="true">
      {{ errorMessage }}
    </CFormFeedback>
    <CFormText v-if="helpText">{{ helpText }}</CFormText>
  </div>
</template>

<script setup lang="ts">
import { CFormSelect, CFormLabel, CFormFeedback, CFormText } from '@coreui/vue'
import { computed } from 'vue'

interface Option {
  value: string | number
  label: string
}

interface Props {
  modelValue?: string | number
  label?: string
  placeholder?: string
  disabled?: boolean
  size?: 'sm' | 'lg'
  options?: Option[] | string[] | number[]
  errorMessage?: string
  helpText?: string
  customClass?: string
  id?: string
}

interface Emits {
  (e: 'update:modelValue', value: string | number): void
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  options: () => []
})

const emit = defineEmits<Emits>()

const selectId = computed(() => props.id || `select-${Math.random().toString(36).substr(2, 9)}`)
const invalid = computed(() => !!props.errorMessage)
const valid = computed(() => !props.errorMessage && props.modelValue !== undefined && props.modelValue !== '')

const getOptionValue = (option: Option | string | number): string | number => {
  if (typeof option === 'object' && option !== null) {
    return option.value
  }
  return option
}

const getOptionLabel = (option: Option | string | number): string => {
  if (typeof option === 'object' && option !== null) {
    return option.label
  }
  return String(option)
}

const updateValue = (value: string | number) => {
  emit('update:modelValue', value)
}
</script>


