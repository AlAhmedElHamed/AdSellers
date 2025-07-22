<template>
  <div class="auth-forgot-wrapper">
    <!-- Header -->
    <div class="auth-header text-center mb-6">
      <div class="auth-icon mb-4">
        <i class="icon-base ti tabler-lock-open icon-48px text-primary"></i>
      </div>
      <h4 class="mb-1">Forgot Password? 🔒</h4>
      <p class="mb-6">
        Enter your email and we'll send you instructions to reset your password
      </p>
    </div>

    <!-- Success State -->
    <div v-if="emailSent" class="auth-success text-center">
      <div class="success-icon mb-4">
        <i class="icon-base ti tabler-mail-check icon-48px text-success"></i>
      </div>
      <h4 class="success-title mb-4">Check your email</h4>
      <p class="success-message mb-6">
        We've sent password reset instructions to
        <strong>{{ form.email }}</strong>
      </p>
      <div class="alert alert-info" role="alert">
        <i class="icon-base ti tabler-info-circle me-2"></i>
        Didn't receive the email? Check your spam folder or try again.
      </div>
      
      <div class="d-grid gap-2 mt-6">
        <VuxyFormButton
          type="button"
          variant="outline-primary"
          size="lg"
          @click="resendEmail"
          :loading="isLoading"
          :disabled="resendCooldown > 0"
          block
          icon="ti ti-refresh"
        >
          {{ resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Email' }}
        </VuxyFormButton>
        
        <VuxyFormButton
          type="button"
          variant="primary"
          size="lg"
          @click="$router.push('/auth/login')"
          block
          icon="ti ti-arrow-left"
        >
          Back to Login
        </VuxyFormButton>
      </div>
    </div>

    <!-- Form State -->
    <div v-else>
      <form @submit.prevent="handleForgotPassword" class="auth-form">
        <!-- Email Field -->
        <VuxyFormInput
          id="email"
          v-model="form.email"
          label="Email"
          type="email"
          placeholder="Enter your email"
          :required="true"
          autocomplete="email"
          :disabled="isLoading"
          :error="errors.email"
          icon="ti ti-mail"
          help="We'll send reset instructions to this email address"
          class="mb-6"
        />

        <!-- Submit Button -->
        <div class="mb-6">
          <VuxyFormButton
            type="submit"
            variant="primary"
            size="lg"
            :loading="isLoading"
            :disabled="!canSubmit"
            block
            icon="ti ti-send"
          >
            {{ isLoading ? 'Sending...' : 'Send Reset Link' }}
          </VuxyFormButton>
        </div>

        <!-- Error Message -->
        <div v-if="errorMessage" class="alert alert-danger" role="alert">
          <i class="icon-base ti tabler-alert-triangle me-2"></i>
          {{ errorMessage }}
        </div>
      </form>

      <!-- Help Text -->
      <div class="auth-help text-center">
        <div class="help-section mb-4">
          <h6 class="help-title">Having trouble?</h6>
          <ul class="help-list text-muted small">
            <li>Make sure you entered the correct email address</li>
            <li>Check your spam or junk folder</li>
            <li>The reset link expires in 1 hour</li>
          </ul>
        </div>
        
        <div class="help-contact">
          <p class="small text-muted mb-2">
            Still need help?
          </p>
          <a href="mailto:support@adsellers.com" class="text-primary text-decoration-none">
            <i class="icon-base ti tabler-headset me-1"></i>
            Contact Support
          </a>
        </div>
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
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useNotificationStore } from '@/stores/notifications'
import VuxyFormInput from '@/components/ui/VuxyFormInput.vue'
import VuxyFormButton from '@/components/ui/VuxyFormButton.vue'

// Composables
const notifications = useNotificationStore()
const route = useRoute()
const router = useRouter()

// State
const form = reactive({
  email: ''
})

const isLoading = ref(false)
const emailSent = ref(false)
const errorMessage = ref('')
const errors = reactive<Record<string, string>>({})
const resendCooldown = ref(0)
const resendTimer = ref<NodeJS.Timeout | null>(null)

// Computed
const canSubmit = computed(() => {
  return form.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
})

// Methods
const validateForm = (): boolean => {
  // Clear previous errors
  Object.keys(errors).forEach(key => delete errors[key])
  
  let isValid = true

  // Email validation
  if (!form.email) {
    errors.email = 'Email is required'
    isValid = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = 'Please enter a valid email address'
    isValid = false
  }

  return isValid
}

const handleForgotPassword = async () => {
  if (!validateForm()) return

  try {
    isLoading.value = true
    errorMessage.value = ''

    // Simulate API call for forgot password
    await new Promise(resolve => setTimeout(resolve, 2000))
    // In real implementation, this would call the auth store method
    // await auth.forgotPassword(form.email)
    
    emailSent.value = true
    startResendCooldown()
    
    notifications.success(
      'Reset Email Sent', 
      'Password reset instructions have been sent to your email'
    )
    
  } catch (error: any) {
    if (error.response?.status === 404) {
      errorMessage.value = 'No account found with this email address'
    } else if (error.response?.status === 429) {
      errorMessage.value = 'Too many reset attempts. Please try again later.'
    } else if (error.response?.status === 422) {
      // Handle validation errors
      const validationErrors = error.response.data.errors
      if (validationErrors) {
        Object.keys(validationErrors).forEach(field => {
          errors[field] = validationErrors[field][0]
        })
      }
    } else {
      errorMessage.value = error.message || 'Failed to send reset email'
    }
    
    notifications.error('Reset Failed', errorMessage.value)
  } finally {
    isLoading.value = false
  }
}

const resendEmail = async () => {
  if (resendCooldown.value > 0) return
  
  try {
    isLoading.value = true
    // Simulate API call for resend email
    await new Promise(resolve => setTimeout(resolve, 1000))
    // In real implementation, this would call the auth store method
    // await auth.forgotPassword(form.email)
    startResendCooldown()
    notifications.success('Email Resent', 'Reset instructions sent again')
  } catch (error: any) {
    notifications.error('Resend Failed', error.message || 'Failed to resend email')
  } finally {
    isLoading.value = false
  }
}

const startResendCooldown = () => {
  resendCooldown.value = 60
  resendTimer.value = setInterval(() => {
    resendCooldown.value--
    if (resendCooldown.value <= 0) {
      clearInterval(resendTimer.value!)
      resendTimer.value = null
    }
  }, 1000)
}

// Auto-focus email field
onMounted(() => {
  const emailInput = document.getElementById('email')
  if (emailInput) {
    emailInput.focus()
  }
})

// Cleanup timer
onUnmounted(() => {
  if (resendTimer.value) {
    clearInterval(resendTimer.value)
  }
})

// Handle pre-filled email from route query
onMounted(() => {
  const route = useRoute()
  const email = route.query.email as string
  
  if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    form.email = email
  }
})
</script>

<style lang="scss" scoped>
.auth-forgot-wrapper {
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
    
    strong {
      color: #495057;
    }
  }
}

.auth-help {
  .help-title {
    font-size: 0.875rem;
    font-weight: 600;
    color: #495057;
    margin-bottom: 0.5rem;
  }
  
  .help-list {
    list-style: none;
    padding: 0;
    margin: 0;
    
    li {
      padding: 0.25rem 0;
      position: relative;
      padding-left: 1rem;
      
      &::before {
        content: '•';
        position: absolute;
        left: 0;
        color: #6c757d;
      }
    }
  }
  
  .help-contact {
    border-top: 1px solid #e9ecef;
    padding-top: 1rem;
    
    a {
      font-size: 0.875rem;
      font-weight: 500;
      
      &:hover {
        text-decoration: underline !important;
      }
    }
  }
}

// Dark theme support
:global(.theme-dark) {
  .auth-title,
  .success-title {
    color: #fff;
  }
  
  .success-message strong {
    color: #fff;
  }
  
  .help-title {
    color: #fff;
  }
  
  .help-contact {
    border-color: #404040;
  }
}

// Loading state
.btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

// Animation for success state
.auth-success {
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
  .success-title {
    font-size: 1.25rem;
  }
  
  .help-list li {
    font-size: 0.8rem;
  }
}
</style>
