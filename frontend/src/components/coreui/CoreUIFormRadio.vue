<template>
  <div class="mb-3">
    <CFormLabel v-if="label">{{ label }}</CFormLabel>
    <div v-for="option in options" :key="getOptionValue(option)" class="form-check">
      <CFormCheck
        :id="`${radioId}-${getOptionValue(option)}`"
        :name="name || radioId"
        :value="String(getOptionValue(option))"
        :checked="modelValue === getOptionValue(option)"
        :disabled="disabled"
        :invalid="invalid"
        :valid="valid"
        type="radio"
        @update:checked="updateValue(getOptionValue(option))"
      >
        {{ getOptionLabel(option) }}
      </CFormCheck>
    </div>
    <CFormFeedback v-if="errorMessage" :invalid="true">
      {{ errorMessage }}
    </CFormFeedback>
    <CFormText v-if="helpText">{{ helpText }}</CFormText>
  </div>
</template>

<script setup lang="ts">
import { CFormCheck, CFormLabel, CFormFeedback, CFormText } from '@coreui/vue'
import { computed } from 'vue'

interface Option {
  value: string | number
  label: string
}

interface Props {
  modelValue?: string | number
  label?: string
  name?: string
  disabled?: boolean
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

const radioId = computed(() => props.id || `radio-${Math.random().toString(36).substr(2, 9)}`)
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


