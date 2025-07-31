<template>
  <div class="auth-reset-wrapper">
    <!-- Header -->
    <div class="auth-header text-center mb-6">
      <div class="auth-icon mb-4">
        <i class="icon-base ti tabler-lock icon-48px text-primary"></i>
      </div>
      <h4 class="mb-1">Reset Password 🔐</h4>
      <p class="mb-6">
        Enter your new password below
      </p>
    </div>

    <!-- Success State -->
    <div v-if="resetSuccess" class="auth-success text-center">
      <div class="success-icon mb-4">
        <i class="icon-base ti tabler-check icon-48px text-success"></i>
      </div>
      <h4 class="success-title mb-4">Password Reset Successful!</h4>
      <p class="success-message mb-6">
        Your password has been successfully updated. You can now sign in with your new password.
      </p>
      
      <div class="d-grid">
        <CoreUIFormButton
          type="button"
          variant="primary"
          size="lg"
          @click="$router.push('/auth/login')"
          block
          icon="ti ti-login"
        >
          Continue to Login
        </CoreUIFormButton>
      </div>
    </div>

    <!-- Form State -->
    <div v-else>
      <!-- Token Validation -->
      <div v-if="!tokenValid" class="auth-error text-center">
        <div class="error-icon mb-4">
          <i class="icon-base ti tabler-alert-triangle icon-48px text-danger"></i>
        </div>
        <h4 class="error-title mb-4">Invalid Reset Link</h4>
        <p class="error-message mb-6">
          This password reset link is invalid or has expired. Please request a new one.
        </p>
        
        <div class="d-grid gap-2">
          <CoreUIFormButton
            type="button"
            variant="primary"
            size="lg"
            @click="$router.push('/auth/forgot-password')"
            block
            icon="ti ti-refresh"
          >
            Request New Reset Link
          </CoreUIFormButton>
          <CoreUIFormButton
            type="button"
            variant="outline-secondary"
            size="lg"
            @click="$router.push('/auth/login')"
            block
            icon="ti ti-arrow-left"
          >
            Back to Login
          </CoreUIFormButton>
        </div>
      </div>

      <!-- Reset Form -->
      <form v-else @submit.prevent="handleResetPassword" class="auth-form">
        <!-- New Password Field -->
        <CoreUIFormInput
          id="password"
          v-model="form.password"
          label="New Password"
          :type="showPassword ? 'text' : 'password'"
          placeholder="Enter your new password"
          :required="true"
          autocomplete="new-password"
          :disabled="isLoading"
          :error="errors.password"
          icon="ti ti-lock"
          :append-clickable="true"
          @append-click="showPassword = !showPassword"
          @input="checkPasswordStrength"
          class="mb-6"
        >
          <template #append>
            <i :class="showPassword ? 'ti ti-eye-off' : 'ti ti-eye'"></i>
          </template>
          <template #help>
            <!-- Password Strength Indicator -->
            <div v-if="form.password" class="password-strength mt-2">
              <div class="d-flex align-items-center">
                <div class="flex-grow-1">
                  <div class="progress" style="height: 4px;">
                    <div
                      class="progress-bar"
                      :class="passwordStrengthClass"
                      :style="{ width: passwordStrengthWidth }"
                    ></div>
                  </div>
                </div>
                <small class="ms-2" :class="passwordStrengthClass">
                  {{ passwordStrengthText }}
                </small>
              </div>
              <div v-if="passwordFeedback.length > 0" class="small text-muted mt-1">
                <ul class="mb-0 ps-3">
                  <li v-for="feedback in passwordFeedback" :key="feedback">{{ feedback }}</li>
                </ul>
              </div>
            </div>
          </template>
        </CoreUIFormInput>

        <!-- Confirm Password Field -->
        <CoreUIFormInput
          id="passwordConfirmation"
          v-model="form.passwordConfirmation"
          label="Confirm New Password"
          :type="showConfirmPassword ? 'text' : 'password'"
          placeholder="Confirm your new password"
          :required="true"
          autocomplete="new-password"
          :disabled="isLoading"
          :error="errors.passwordConfirmation"
          icon="ti ti-lock"
          :append-clickable="true"
          @append-click="showConfirmPassword = !showConfirmPassword"
          class="mb-6"
        >
          <template #append>
            <i :class="showConfirmPassword ? 'ti ti-eye-off' : 'ti ti-eye'"></i>
          </template>
        </CoreUIFormInput>

        <!-- Submit Button -->
        <div class="mb-6">
          <CoreUIFormButton
            type="submit"
            variant="primary"
            size="lg"
            :loading="isLoading"
            :disabled="!canSubmit"
            block
            icon="ti ti-key"
          >
            {{ isLoading ? 'Resetting...' : 'Reset Password' }}
          </CoreUIFormButton>
        </div>

        <!-- Error Message -->
        <div v-if="errorMessage" class="alert alert-danger" role="alert">
          <i class="icon-base ti tabler-alert-triangle me-2"></i>
          {{ errorMessage }}
        </div>
      </form>

      <!-- Security Tips -->
      <div class="auth-security-tips">
        <h6 class="tips-title">Password Security Tips</h6>
        <ul class="tips-list text-muted small">
          <li>Use at least 8 characters</li>
          <li>Include uppercase and lowercase letters</li>
          <li>Add numbers and special characters</li>
          <li>Avoid common words or personal information</li>
          <li>Don't reuse passwords from other accounts</li>
        </ul>
      </div>
    </div>

    <!-- Back to Login -->
    <p class="text-center">
      <router-link to="/auth/login">
        <i class="icon-base ti tabler-chevron-left me-1"></i>
        <span>Back to login</span>
      </router-link>
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useNotificationStore } from '@/stores/notifications'
import CoreUIFormInput from '@/components/coreui/CoreUIFormInput.vue'
import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue'

// Composables
const notifications = useNotificationStore()
const route = useRoute()
const router = useRouter()

// State
const form = reactive({
  password: '',
  passwordConfirmation: ''
})

const resetToken = ref('')
const tokenValid = ref(true)
const isLoading = ref(false)
const resetSuccess = ref(false)
const errorMessage = ref('')
const errors = reactive<Record<string, string>>({})

const showPassword = ref(false)
const showConfirmPassword = ref(false)

// Password strength
const passwordStrength = ref(0)
const passwordFeedback = ref<string[]>([])

// Computed
const canSubmit = computed(() => {
  return (
    form.password &&
    form.passwordConfirmation &&
    form.password === form.passwordConfirmation &&
    passwordStrength.value >= 2
  )
})

const passwordStrengthClass = computed(() => {
  switch (passwordStrength.value) {
    case 0:
    case 1:
      return 'text-danger bg-danger'
    case 2:
      return 'text-warning bg-warning'
    case 3:
      return 'text-info bg-info'
    case 4:
      return 'text-success bg-success'
    default:
      return 'text-muted bg-secondary'
  }
})

const passwordStrengthWidth = computed(() => {
  return `${(passwordStrength.value / 4) * 100}%`
})

const passwordStrengthText = computed(() => {
  switch (passwordStrength.value) {
    case 0:
    case 1:
      return 'Weak'
    case 2:
      return 'Fair'
    case 3:
      return 'Good'
    case 4:
      return 'Strong'
    default:
      return ''
  }
})

// Methods
const togglePassword = () => {
  showPassword.value = !showPassword.value
}

const toggleConfirmPassword = () => {
  showConfirmPassword.value = !showConfirmPassword.value
}

const checkPasswordStrength = async () => {
  if (!form.password) {
    passwordStrength.value = 0
    passwordFeedback.value = []
    return
  }

  try {
    const response = await authService.validatePasswordStrength(form.password)
    passwordStrength.value = response.score
    passwordFeedback.value = response.feedback
  } catch (error) {
    // Fallback client-side validation
    let score = 0
    const feedback: string[] = []

    if (form.password.length >= 8) score++
    else feedback.push('Use at least 8 characters')

    if (/[A-Z]/.test(form.password)) score++
    else feedback.push('Include uppercase letters')

    if (/[a-z]/.test(form.password)) score++
    else feedback.push('Include lowercase letters')

    if (/\d/.test(form.password)) score++
    else feedback.push('Include numbers')

    if (/[^A-Za-z0-9]/.test(form.password)) score++
    else feedback.push('Include special characters')

    passwordStrength.value = Math.min(score, 4)
    passwordFeedback.value = feedback
  }
}

const validateForm = (): boolean => {
  // Clear previous errors
  Object.keys(errors).forEach(key => delete errors[key])
  
  let isValid = true

  // Password validation
  if (!form.password) {
    errors.password = 'Password is required'
    isValid = false
  } else if (form.password.length < 8) {
    errors.password = 'Password must be at least 8 characters'
    isValid = false
  }

  // Password confirmation validation
  if (!form.passwordConfirmation) {
    errors.passwordConfirmation = 'Please confirm your password'
    isValid = false
  } else if (form.password !== form.passwordConfirmation) {
    errors.passwordConfirmation = 'Passwords do not match'
    isValid = false
  }

  return isValid
}

const handleResetPassword = async () => {
  if (!validateForm()) return

  try {
    isLoading.value = true
    errorMessage.value = ''

    // Simulate API call for reset password
    await new Promise(resolve => setTimeout(resolve, 2000))
    // In real implementation, this would call the auth store method
    // await auth.resetPassword({
    //   token: resetToken.value,
    //   password: form.password,
    //   passwordConfirmation: form.passwordConfirmation
    // })
    notifications.success(
      'Password Updated', 
      'Your password has been successfully updated'
    )
    
  } catch (error: any) {
    if (error.response?.status === 400) {
      errorMessage.value = 'Invalid or expired reset token'
      tokenValid.value = false
    } else if (error.response?.status === 422) {
      // Handle validation errors
      const validationErrors = error.response.data.errors
      if (validationErrors) {
        Object.keys(validationErrors).forEach(field => {
          errors[field] = validationErrors[field][0]
        })
      }
    } else {
      errorMessage.value = error.message || 'Failed to reset password'
    }
    
    notifications.error('Reset Failed', errorMessage.value)
  } finally {
    isLoading.value = false
  }
}

const validateToken = async () => {
  if (!resetToken.value) {
    tokenValid.value = false
    return
  }

  try {
    // Simulate token validation
    await new Promise(resolve => setTimeout(resolve, 500))
    // In real implementation, this would validate the token with the backend
    tokenValid.value = true
  } catch (error) {
    tokenValid.value = false
  }
}

// Initialize from route
onMounted(async () => {
  const token = route.query.token as string
  
  if (!token) {
    tokenValid.value = false
    notifications.error('Invalid Link', 'No reset token provided')
    return
  }

  resetToken.value = token
  await validateToken()

  // Auto-focus password field if token is valid
  if (tokenValid.value) {
    nextTick(() => {
      const passwordInput = document.getElementById('password')
      if (passwordInput) {
        passwordInput.focus()
      }
    })
  }
})
</script>

<style lang="scss" scoped>
.auth-reset-wrapper {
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

.auth-success {
  .success-icon i {
    opacity: 0.8;
  }
  
  .success-title {
    font-size: 1.25rem;
    font-weight: 600;
    color: #5a5a5a;
  }
  
  .success-message {
    font-size: 0.875rem;
    line-height: 1.5;
    color: #6c757d;
  }
}

.auth-error {
  .error-icon i {
    opacity: 0.8;
  }
  
  .error-title {
    font-size: 1.25rem;
    font-weight: 600;
    color: #5a5a5a;
  }
  
  .error-message {
    font-size: 0.875rem;
    line-height: 1.5;
    color: #6c757d;
  }
}

.auth-pass-inputgroup {
  position: relative;
  
  .password-addon {
    position: absolute;
    right: 0.75rem;
    top: 50%;
    transform: translateY(-50%);
    z-index: 5;
    padding: 0;
    background: none;
    border: none;
    
    &:focus {
      box-shadow: none;
    }
  }
}

.password-strength {
  .progress {
    border-radius: 2px;
  }
}

.auth-security-tips {
  background: #f8f9fa;
  border-radius: 0.5rem;
  padding: 1rem;
  margin-top: 1.5rem;
  
  .tips-title {
    font-size: 0.875rem;
    font-weight: 600;
    color: #495057;
    margin-bottom: 0.5rem;
  }
  
  .tips-list {
    list-style: none;
    padding: 0;
    margin: 0;
    
    li {
      padding: 0.25rem 0;
      position: relative;
      padding-left: 1rem;
      
      &::before {
        content: '✓';
        position: absolute;
        left: 0;
        color: #28a745;
        font-weight: bold;
      }
    }
  }
}

// Dark theme support
:global(.theme-dark) {
  .auth-title,
  .success-title,
  .error-title {
    color: #fff;
  }
  
  .auth-security-tips {
    background: #404040;
    
    .tips-title {
      color: #fff;
    }
  }
}

// Loading state
.btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

// Animation for success/error states
.auth-success,
.auth-error {
  animation: fadeInUp 0.5s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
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
  .auth-title,
  .success-title,
  .error-title {
    font-size: 1.25rem;
  }
  
  .tips-list li {
    font-size: 0.8rem;
  }
}
</style>


