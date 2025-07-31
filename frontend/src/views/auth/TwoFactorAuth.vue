<template>
  <div class="auth-2fa-wrapper">
    <!-- Header -->
    <div class="auth-header text-center mb-4">
      <div class="auth-icon mb-3">
        <i class="ri-shield-check-line text-primary" style="font-size: 3rem;"></i>
      </div>
      <h2 class="auth-title mb-2">Two-Factor Authentication</h2>
      <p class="auth-subtitle text-muted">
        Enter the verification code from your authenticator app or choose an alternative method
      </p>
    </div>

    <!-- 2FA Method Tabs -->
    <div class="auth-2fa-methods mb-4" v-if="availableMethods.length > 1">
      <div class="nav nav-pills nav-justified" role="tablist">
        <button
          v-for="method in availableMethods"
          :key="method"
          type="button"
          class="nav-link"
          :class="{ active: selectedMethod === method }"
          @click="selectMethod(method)"
          :disabled="isLoading"
        >
          <i :class="getMethodIcon(method)" class="me-2"></i>
          {{ getMethodLabel(method) }}
        </button>
      </div>
    </div>

    <!-- TOTP Method -->
    <div v-if="selectedMethod === 'totp'" class="auth-method-content">
      <form @submit.prevent="handleVerify" class="auth-form">
        <div class="mb-3">
          <label for="totpCode" class="form-label">Authentication Code</label>
          <input
            id="totpCode"
            v-model="form.code"
            type="text"
            class="form-control text-center"
            :class="{ 'is-invalid': errors.code }"
            placeholder="000000"
            maxlength="6"
            pattern="[0-9]{6}"
            required
            autocomplete="one-time-code"
            :disabled="isLoading"
            @input="formatTotpCode"
            @paste="handlePaste"
          />
          <div v-if="errors.code" class="invalid-feedback">
            {{ errors.code }}
          </div>
          <div class="form-text">
            Enter the 6-digit code from your authenticator app
          </div>
        </div>

        <div class="mb-4">
          <button
            type="submit"
            class="btn btn-primary d-grid w-100"
            :disabled="isLoading || !canSubmit"
          >
            <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            {{ isLoading ? 'Verifying...' : 'Verify Code' }}
          </button>
        </div>
      </form>
    </div>

    <!-- SMS Method -->
    <div v-else-if="selectedMethod === 'sms'" class="auth-method-content">
      <div v-if="!smsSent" class="text-center mb-4">
        <p class="mb-3">We'll send a verification code to your registered phone number</p>
        <button
          type="button"
          class="btn btn-outline-primary"
          @click="sendSmsCode"
          :disabled="isLoading"
        >
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
          Send SMS Code
        </button>
      </div>

      <form v-else @submit.prevent="handleVerify" class="auth-form">
        <div class="mb-3">
          <label for="smsCode" class="form-label">SMS Verification Code</label>
          <input
            id="smsCode"
            v-model="form.code"
            type="text"
            class="form-control text-center"
            :class="{ 'is-invalid': errors.code }"
            placeholder="000000"
            maxlength="6"
            pattern="[0-9]{6}"
            required
            autocomplete="one-time-code"
            :disabled="isLoading"
            @input="formatTotpCode"
          />
          <div v-if="errors.code" class="invalid-feedback">
            {{ errors.code }}
          </div>
          <div class="form-text">
            Enter the 6-digit code sent to your phone
          </div>
        </div>

        <div class="mb-3">
          <button
            type="submit"
            class="btn btn-primary d-grid w-100"
            :disabled="isLoading || !canSubmit"
          >
            <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            {{ isLoading ? 'Verifying...' : 'Verify Code' }}
          </button>
        </div>

        <div class="text-center">
          <button
            type="button"
            class="btn btn-link btn-sm"
            @click="resendSmsCode"
            :disabled="isLoading || smsResendCooldown > 0"
          >
            {{ smsResendCooldown > 0 ? `Resend in ${smsResendCooldown}s` : 'Resend Code' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Email Method -->
    <div v-else-if="selectedMethod === 'email'" class="auth-method-content">
      <div v-if="!emailSent" class="text-center mb-4">
        <p class="mb-3">We'll send a verification code to your registered email address</p>
        <button
          type="button"
          class="btn btn-outline-primary"
          @click="sendEmailCode"
          :disabled="isLoading"
        >
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
          Send Email Code
        </button>
      </div>

      <form v-else @submit.prevent="handleVerify" class="auth-form">
        <div class="mb-3">
          <label for="emailCode" class="form-label">Email Verification Code</label>
          <input
            id="emailCode"
            v-model="form.code"
            type="text"
            class="form-control text-center"
            :class="{ 'is-invalid': errors.code }"
            placeholder="000000"
            maxlength="6"
            pattern="[0-9]{6}"
            required
            autocomplete="one-time-code"
            :disabled="isLoading"
            @input="formatTotpCode"
          />
          <div v-if="errors.code" class="invalid-feedback">
            {{ errors.code }}
          </div>
          <div class="form-text">
            Enter the 6-digit code sent to your email
          </div>
        </div>

        <div class="mb-3">
          <button
            type="submit"
            class="btn btn-primary d-grid w-100"
            :disabled="isLoading || !canSubmit"
          >
            <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            {{ isLoading ? 'Verifying...' : 'Verify Code' }}
          </button>
        </div>

        <div class="text-center">
          <button
            type="button"
            class="btn btn-link btn-sm"
            @click="resendEmailCode"
            :disabled="isLoading || emailResendCooldown > 0"
          >
            {{ emailResendCooldown > 0 ? `Resend in ${emailResendCooldown}s` : 'Resend Code' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Error Message -->
    <div v-if="errorMessage" class="alert alert-danger" role="alert">
      <i class="ri-error-warning-line me-2"></i>
      {{ errorMessage }}
    </div>

    <!-- Backup Codes Link -->
    <div class="text-center mt-4">
      <button
        type="button"
        class="btn btn-link btn-sm"
        @click="showBackupCodeInput = !showBackupCodeInput"
        :disabled="isLoading"
      >
        <i class="ri-key-line me-1"></i>
        Use backup code instead
      </button>
    </div>

    <!-- Backup Code Input -->
    <div v-if="showBackupCodeInput" class="backup-code-section mt-3">
      <form @submit.prevent="handleBackupCodeVerify" class="auth-form">
        <div class="mb-3">
          <label for="backupCode" class="form-label">Backup Code</label>
          <input
            id="backupCode"
            v-model="backupCode"
            type="text"
            class="form-control text-center"
            :class="{ 'is-invalid': errors.backupCode }"
            placeholder="Enter backup code"
            required
            :disabled="isLoading"
          />
          <div v-if="errors.backupCode" class="invalid-feedback">
            {{ errors.backupCode }}
          </div>
          <div class="form-text">
            Enter one of your backup codes
          </div>
        </div>

        <div class="mb-3">
          <button
            type="submit"
            class="btn btn-secondary d-grid w-100"
            :disabled="isLoading || !backupCode"
          >
            <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            {{ isLoading ? 'Verifying...' : 'Verify Backup Code' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Back to Login -->
    <div class="text-center mt-4">
      <router-link to="/auth/login" class="text-muted">
        <i class="ri-arrow-left-line me-1"></i>
        Back to login
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '@/plugins/auth'
import { useNotifications } from '@/plugins/notifications'
import { authService } from '@/services/authService'
import type { TwoFactorMethod } from '@/types/auth'

// Composables
const { verifyTwoFactor } = useAuth()
const notifications = useNotifications()
const router = useRouter()

// State
const form = reactive({
  code: ''
})

const selectedMethod = ref<TwoFactorMethod>('totp')
const availableMethods = ref<TwoFactorMethod[]>(['totp'])
const isLoading = ref(false)
const errorMessage = ref('')
const errors = reactive<Record<string, string>>({})

// SMS state
const smsSent = ref(false)
const smsResendCooldown = ref(0)
const smsResendTimer = ref<NodeJS.Timeout | null>(null)

// Email state
const emailSent = ref(false)
const emailResendCooldown = ref(0)
const emailResendTimer = ref<NodeJS.Timeout | null>(null)

// Backup code state
const showBackupCodeInput = ref(false)
const backupCode = ref('')

// Computed
const canSubmit = computed(() => {
  return form.code.length === 6 && /^\d{6}$/.test(form.code)
})

// Methods
const getMethodIcon = (method: TwoFactorMethod): string => {
  switch (method) {
    case 'totp':
      return 'ri-smartphone-line'
    case 'sms':
      return 'ri-message-3-line'
    case 'email':
      return 'ri-mail-line'
    default:
      return 'ri-shield-check-line'
  }
}

const getMethodLabel = (method: TwoFactorMethod): string => {
  switch (method) {
    case 'totp':
      return 'Authenticator App'
    case 'sms':
      return 'SMS'
    case 'email':
      return 'Email'
    default:
      return 'Unknown'
  }
}

const selectMethod = (method: TwoFactorMethod) => {
  selectedMethod.value = method
  form.code = ''
  errorMessage.value = ''
  Object.keys(errors).forEach(key => delete errors[key])
}

const formatTotpCode = (event: Event) => {
  const input = event.target as HTMLInputElement
  const value = input.value.replace(/\D/g, '').slice(0, 6)
  form.code = value
}

const handlePaste = (event: ClipboardEvent) => {
  event.preventDefault()
  const paste = event.clipboardData?.getData('text') || ''
  const code = paste.replace(/\D/g, '').slice(0, 6)
  form.code = code
}

const validateForm = (): boolean => {
  Object.keys(errors).forEach(key => delete errors[key])
  
  let isValid = true

  if (!form.code) {
    errors.code = 'Verification code is required'
    isValid = false
  } else if (form.code.length !== 6) {
    errors.code = 'Verification code must be 6 digits'
    isValid = false
  } else if (!/^\d{6}$/.test(form.code)) {
    errors.code = 'Verification code must contain only numbers'
    isValid = false
  }

  return isValid
}

const handleVerify = async () => {
  if (!validateForm()) return

  try {
    isLoading.value = true
    errorMessage.value = ''

    await verifyTwoFactor(form.code, selectedMethod.value)
    
    notifications.success('Verification Successful', 'You have been successfully authenticated')
    
    // Redirect will be handled by the auth store
    
  } catch (error: any) {
    if (error.response?.status === 400) {
      errorMessage.value = 'Invalid verification code'
      errors.code = 'Invalid verification code'
    } else if (error.response?.status === 429) {
      errorMessage.value = 'Too many attempts. Please try again later.'
    } else {
      errorMessage.value = error.message || 'Verification failed'
    }
    
    notifications.error('Verification Failed', errorMessage.value)
  } finally {
    isLoading.value = false
  }
}

const sendSmsCode = async () => {
  try {
    isLoading.value = true
    await authService.sendTwoFactorCode('sms')
    smsSent.value = true
    startSmsResendCooldown()
    notifications.success('SMS Sent', 'Verification code sent to your phone')
  } catch (error: any) {
    notifications.error('SMS Error', error.message || 'Failed to send SMS code')
  } finally {
    isLoading.value = false
  }
}

const resendSmsCode = async () => {
  if (smsResendCooldown.value > 0) return
  await sendSmsCode()
}

const startSmsResendCooldown = () => {
  smsResendCooldown.value = 60
  smsResendTimer.value = setInterval(() => {
    smsResendCooldown.value--
    if (smsResendCooldown.value <= 0) {
      clearInterval(smsResendTimer.value!)
      smsResendTimer.value = null
    }
  }, 1000)
}

const sendEmailCode = async () => {
  try {
    isLoading.value = true
    await authService.sendTwoFactorCode('email')
    emailSent.value = true
    startEmailResendCooldown()
    notifications.success('Email Sent', 'Verification code sent to your email')
  } catch (error: any) {
    notifications.error('Email Error', error.message || 'Failed to send email code')
  } finally {
    isLoading.value = false
  }
}

const resendEmailCode = async () => {
  if (emailResendCooldown.value > 0) return
  await sendEmailCode()
}

const startEmailResendCooldown = () => {
  emailResendCooldown.value = 60
  emailResendTimer.value = setInterval(() => {
    emailResendCooldown.value--
    if (emailResendCooldown.value <= 0) {
      clearInterval(emailResendTimer.value!)
      emailResendTimer.value = null
    }
  }, 1000)
}

const handleBackupCodeVerify = async () => {
  if (!backupCode.value) {
    errors.backupCode = 'Backup code is required'
    return
  }

  try {
    isLoading.value = true
    errorMessage.value = ''

    // Use backup code as verification code
    await verifyTwoFactor(backupCode.value, 'totp')
    
    notifications.success('Verification Successful', 'Backup code verified successfully')
    
  } catch (error: any) {
    if (error.response?.status === 400) {
      errorMessage.value = 'Invalid backup code'
      errors.backupCode = 'Invalid backup code'
    } else {
      errorMessage.value = error.message || 'Backup code verification failed'
    }
    
    notifications.error('Verification Failed', errorMessage.value)
  } finally {
    isLoading.value = false
  }
}

// Initialize available methods from route query or store
onMounted(() => {
  const route = useRoute()
  const methods = route.query.methods as string
  
  if (methods) {
    availableMethods.value = methods.split(',') as TwoFactorMethod[]
    if (availableMethods.value.length > 0) {
      selectedMethod.value = availableMethods.value[0]
    }
  }

  // Auto-focus code input
  nextTick(() => {
    const codeInput = document.querySelector('input[type="text"]') as HTMLInputElement
    if (codeInput) {
      codeInput.focus()
    }
  })
})

// Cleanup timers
onUnmounted(() => {
  if (smsResendTimer.value) {
    clearInterval(smsResendTimer.value)
  }
  if (emailResendTimer.value) {
    clearInterval(emailResendTimer.value)
  }
})
</script>

<style lang="scss" scoped>
.auth-2fa-wrapper {
  width: 100%;
  max-width: 400px;
}

.auth-icon {
  i {
    opacity: 0.8;
  }
}

.auth-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #5a5a5a;
}

.auth-subtitle {
  font-size: 0.875rem;
  line-height: 1.5;
}

.auth-2fa-methods {
  .nav-pills {
    background: #f8f9fa;
    border-radius: 0.5rem;
    padding: 0.25rem;
    
    .nav-link {
      border-radius: 0.375rem;
      font-size: 0.875rem;
      padding: 0.5rem 1rem;
      color: #6c757d;
      border: none;
      background: transparent;
      
      &:hover {
        background: rgba(255, 255, 255, 0.5);
      }
      
      &.active {
        background: #fff;
        color: #696cff;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      }
      
      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }
  }
}

.auth-method-content {
  input[type="text"] {
    font-size: 1.25rem;
    font-weight: 500;
    letter-spacing: 0.5rem;
    padding: 0.75rem;
  }
}

.backup-code-section {
  border-top: 1px solid #e9ecef;
  padding-top: 1rem;
  
  input[type="text"] {
    font-family: 'Courier New', monospace;
    font-size: 1rem;
    letter-spacing: 0.1rem;
  }
}

// Dark theme support
:global(.theme-dark) {
  .auth-title {
    color: #fff;
  }
  
  .auth-2fa-methods .nav-pills {
    background: #404040;
    
    .nav-link {
      color: #a8aaae;
      
      &:hover {
        background: rgba(255, 255, 255, 0.1);
      }
      
      &.active {
        background: #2b2c40;
        color: #696cff;
      }
    }
  }
  
  .backup-code-section {
    border-color: #404040;
  }
}

// Loading state
.btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

// Animation for error messages
.alert {
  animation: slideDown 0.3s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

// Responsive adjustments
@media (max-width: 575.98px) {
  .auth-title {
    font-size: 1.25rem;
  }
  
  .auth-2fa-methods .nav-pills .nav-link {
    font-size: 0.8rem;
    padding: 0.4rem 0.8rem;
  }
}
</style>


