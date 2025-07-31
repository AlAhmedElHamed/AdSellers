<template>
  <div class="mb-3">
    <CFormCheck
      :id="checkboxId"
      :checked="modelValue"
      :disabled="disabled"
      :invalid="invalid"
      :valid="valid"
      :class="customClass"
      @update:checked="updateValue"
    >
      {{ label }}
    </CFormCheck>
    <CFormFeedback v-if="errorMessage" :invalid="true">
      {{ errorMessage }}
    </CFormFeedback>
    <CFormText v-if="helpText">{{ helpText }}</CFormText>
  </div>
</template>

<script setup lang="ts">
import { CFormCheck, CFormFeedback, CFormText } from '@coreui/vue'
import { computed } from 'vue'

interface Props {
  modelValue?: boolean
  label?: string
  disabled?: boolean
  errorMessage?: string
  helpText?: string
  customClass?: string
  id?: string
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  disabled: false
})

const emit = defineEmits<Emits>()

const checkboxId = computed(() => props.id || `checkbox-${Math.random().toString(36).substr(2, 9)}`)
const invalid = computed(() => !!props.errorMessage)
const valid = computed(() => !props.errorMessage && props.modelValue !== undefined)

const updateValue = (value: boolean) => {
  emit('update:modelValue', value)
}
</script>


