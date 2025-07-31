<template>
  <div class="auth-verify-wrapper">
    <!-- Header -->
    <div class="auth-header text-center mb-6">
      <div class="auth-icon mb-4">
        <i class="icon-base ti tabler-mail-check icon-48px text-primary"></i>
      </div>
      <h4 class="mb-1">Verify Your Email 📧</h4>
      <p class="mb-6">
        We've sent a verification link to your email address
      </p>
    </div>

    <!-- Verification Success -->
    <div v-if="verificationSuccess" class="auth-success text-center">
      <div class="success-icon mb-4">
        <i class="icon-base ti tabler-check icon-48px text-success"></i>
      </div>
      <h4 class="success-title mb-4">Email Verified Successfully!</h4>
      <p class="success-message mb-6">
        Your email has been verified. You can now access all features of your account.
      </p>
      
      <div class="d-grid">
        <CoreUIFormButton
          type="button"
          variant="primary"
          size="lg"
          @click="$router.push(authStore.defaultDashboardRoute)"
          block
          icon="ti ti-dashboard"
        >
          Continue to Dashboard
        </CoreUIFormButton>
      </div>
    </div>

    <!-- Verification Failed -->
    <div v-else-if="verificationFailed" class="auth-error text-center">
      <div class="error-icon mb-4">
        <i class="icon-base ti tabler-alert-triangle icon-48px text-danger"></i>
      </div>
      <h4 class="error-title mb-4">Verification Failed</h4>
      <p class="error-message mb-6">
        {{ errorMessage || 'The verification link is invalid or has expired.' }}
      </p>
      
      <div class="d-grid gap-2">
        <CoreUIFormButton
          type="button"
          variant="primary"
          size="lg"
          @click="resendVerification"
          :loading="isLoading"
          :disabled="resendCooldown > 0"
          block
          icon="ti ti-send"
        >
          {{ resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Send New Verification Email' }}
        </CoreUIFormButton>
        <CoreUIFormButton
          type="button"
          variant="outline-secondary"
          size="lg"
          @click="$router.push(authStore.defaultDashboardRoute)"
          block
          icon="ti ti-dashboard"
        >
          Continue to Dashboard
        </CoreUIFormButton>
      </div>
    </div>

    <!-- Pending Verification -->
    <div v-else class="auth-pending">
      <!-- User Email Display -->
      <div class="email-display text-center mb-6">
        <div class="email-badge">
          <i class="icon-base ti tabler-mail me-2"></i>
          <strong>{{ userEmail }}</strong>
        </div>
      </div>

      <!-- Instructions -->
      <div class="verification-instructions text-center mb-6">
        <h5 class="instructions-title mb-4">Check your inbox</h5>
        <p class="instructions-text text-muted mb-4">
          We've sent a verification email with a link to verify your account. 
          Click the link in the email to complete your registration.
        </p>
        
        <div class="alert alert-info" role="alert">
          <i class="icon-base ti tabler-info-circle me-2"></i>
          <strong>Didn't receive the email?</strong><br>
          Check your spam folder or click the button below to resend.
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="verification-actions">
        <div class="d-grid gap-2 mb-4">
          <CoreUIFormButton
            type="button"
            variant="primary"
            size="lg"
            @click="resendVerification"
            :loading="isLoading"
            :disabled="resendCooldown > 0"
            block
            icon="ti ti-send"
          >
            {{ resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Verification Email' }}
          </CoreUIFormButton>
          
          <CoreUIFormButton
            type="button"
            variant="outline-secondary"
            size="lg"
            @click="checkVerificationStatus"
            :loading="isLoading"
            block
            icon="ti ti-refresh"
          >
            Check Verification Status
          </CoreUIFormButton>
        </div>

        <!-- Change Email Option -->
        <div class="text-center">
          <CoreUIFormButton
            type="button"
            variant="link"
            size="sm"
            @click="showChangeEmail = !showChangeEmail"
            icon="ti ti-edit"
            class="text-muted"
          >
            Wrong email address?
          </CoreUIFormButton>
        </div>

        <!-- Change Email Form -->
        <div v-if="showChangeEmail" class="change-email-form mt-3">
          <div class="card">
            <div class="card-body">
              <h6 class="card-title">Update Email Address</h6>
              <form @submit.prevent="updateEmail">
                <CoreUIFormInput
                  id="newEmail"
                  v-model="newEmailForm.email"
                  label="New Email Address"
                  type="email"
                  placeholder="Enter new email address"
                  :required="true"
                  autocomplete="email"
                  :disabled="isLoading"
                  :error="newEmailErrors.email"
                  icon="ti ti-mail"
                  class="mb-4"
                />
                
                <div class="d-flex gap-2">
                  <CoreUIFormButton
                    type="submit"
                    variant="primary"
                    size="sm"
                    :loading="isLoading"
                    :disabled="!newEmailForm.email"
                    icon="ti ti-check"
                    class="flex-grow-1"
                  >
                    Update Email
                  </CoreUIFormButton>
                  <CoreUIFormButton
                    type="button"
                    variant="outline-secondary"
                    size="sm"
                    @click="showChangeEmail = false"
                    icon="ti ti-x"
                  >
                    Cancel
                  </CoreUIFormButton>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      <!-- Help Section -->
      <div class="verification-help text-center mt-4">
        <div class="help-section">
          <h6 class="help-title">Still having trouble?</h6>
          <ul class="help-list text-muted small">
            <li>Check your spam or junk folder</li>
            <li>Make sure the email address is correct</li>
            <li>Verification links expire after 24 hours</li>
            <li>Contact support if you continue having issues</li>
          </ul>
        </div>
        
        <div class="help-contact mt-3">
          <a href="mailto:support@adsellers.com" class="text-primary text-decoration-none">
            <i class="icon-base ti tabler-headset me-1"></i>
            Contact Support
          </a>
        </div>
      </div>
    </div>

    <!-- Navigation -->
    <p class="text-center">
      <CoreUIFormButton
        type="button"
        variant="link"
        size="sm"
        @click="$router.push(authStore.defaultDashboardRoute)"
        icon="ti ti-dashboard"
        class="text-muted me-3"
      >
        Go to Dashboard
      </CoreUIFormButton>
      <CoreUIFormButton
        type="button"
        variant="link"
        size="sm"
        @click="logout"
        icon="ti ti-logout"
        class="text-muted p-0"
      >
        Sign Out
      </CoreUIFormButton>
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import CoreUIFormInput from '@/components/coreui/CoreUIFormInput.vue'
import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue'

// Composables
const authStore = useAuthStore()
const notifications = useNotificationStore()
const route = useRoute()
const router = useRouter()

// State
const isLoading = ref(false)
const verificationSuccess = ref(false)
const verificationFailed = ref(false)
const errorMessage = ref('')
const resendCooldown = ref(0)
const resendTimer = ref<NodeJS.Timeout | null>(null)
const showChangeEmail = ref(false)

const newEmailForm = reactive({
  email: ''
})

const newEmailErrors = reactive<Record<string, string>>({})

// Computed
const userEmail = computed(() => {
  return authStore.user?.email || 'your email'
})

// Methods
const verifyEmail = async (token: string) => {
  try {
    isLoading.value = true
    
    // Simulate API call for email verification
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // Simulate random success/failure for demo
    const isValid = token && token.length > 10
    
    if (isValid) {
      verificationSuccess.value = true
      
      notifications.addNotification({
        type: 'success',
        title: 'Email Verified!',
        message: 'Your email has been successfully verified'
      })
    } else {
      throw new Error('Invalid verification token')
    }
    
  } catch (error: any) {
    verificationFailed.value = true
    
    errorMessage.value = error.message || 'Verification failed'
    
    notifications.addNotification({
      type: 'error',
      title: 'Verification Failed',
      message: errorMessage.value
    })
  } finally {
    isLoading.value = false
  }
}

const resendVerification = async () => {
  if (resendCooldown.value > 0) return
  
  try {
    isLoading.value = true
    
    // Simulate API call for resending verification email
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    startResendCooldown()
    
    notifications.addNotification({
      type: 'success',
      title: 'Verification Email Sent',
      message: 'A new verification email has been sent to your inbox'
    })
    
  } catch (error: any) {
    errorMessage.value = error.message || 'Failed to resend verification email'
    
    notifications.addNotification({
      type: 'error',
      title: 'Resend Failed',
      message: errorMessage.value
    })
  } finally {
    isLoading.value = false
  }
}

const checkVerificationStatus = async () => {
  try {
    isLoading.value = true
    
    // Simulate API call to check verification status
    await new Promise(resolve => setTimeout(resolve, 800))
    
    // Simulate random verification status for demo
    const isVerified = Math.random() > 0.7
    
    if (isVerified) {
      verificationSuccess.value = true
      notifications.addNotification({
        type: 'success',
        title: 'Already Verified',
        message: 'Your email is already verified!'
      })
    } else {
      notifications.addNotification({
        type: 'info',
        title: 'Not Verified',
        message: 'Your email is still pending verification'
      })
    }
    
  } catch (error: any) {
    notifications.addNotification({
      type: 'error',
      title: 'Check Failed',
      message: error.message || 'Failed to check verification status'
    })
  } finally {
    isLoading.value = false
  }
}

const updateEmail = async () => {
  // Clear previous errors
  Object.keys(newEmailErrors).forEach(key => delete newEmailErrors[key])
  
  if (!newEmailForm.email) {
    newEmailErrors.email = 'Email is required'
    return
  }
  
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmailForm.email)) {
    newEmailErrors.email = 'Please enter a valid email address'
    return
  }
  
  try {
    isLoading.value = true
    
    // Simulate API call for updating email
    await new Promise(resolve => setTimeout(resolve, 1200))
    
    // Simulate email already exists check
    if (newEmailForm.email === 'existing@example.com') {
      newEmailErrors.email = 'This email address is already in use'
      return
    }
    
    showChangeEmail.value = false
    newEmailForm.email = ''
    
    notifications.addNotification({
      type: 'success',
      title: 'Email Updated',
      message: 'Your email has been updated. A new verification email has been sent.'
    })
    
  } catch (error: any) {
    notifications.addNotification({
      type: 'error',
      title: 'Update Failed',
      message: error.message || 'Failed to update email'
    })
  } finally {
    isLoading.value = false
  }
}

const logout = async () => {
  try {
    await authStore.logout()
    router.push('/auth/login')
  } catch (error) {
    // Handle logout error silently or show notification
    router.push('/auth/login')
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

// Initialize verification
onMounted(async () => {
  const token = route.query.token as string
  
  // If there's a token in the URL, attempt verification
  if (token) {
    await verifyEmail(token)
  } else {
    // Check if user is already verified
    if (authStore.user?.emailVerifiedAt) {
      verificationSuccess.value = true
    }
  }
})

// Cleanup timer
onUnmounted(() => {
  if (resendTimer.value) {
    clearInterval(resendTimer.value)
  }
})
</script>

<style lang="scss" scoped>
.auth-verify-wrapper {
  width: 100%;
  max-width: 500px;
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

.email-display {
  .email-badge {
    display: inline-flex;
    align-items: center;
    background: #f8f9fa;
    border: 1px solid #e9ecef;
    border-radius: 0.5rem;
    padding: 0.75rem 1rem;
    font-size: 0.875rem;
    color: #495057;
  }
}

.verification-instructions {
  .instructions-title {
    font-size: 1.125rem;
    font-weight: 600;
    color: #495057;
  }
  
  .instructions-text {
    font-size: 0.875rem;
    line-height: 1.6;
  }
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

.change-email-form {
  .card {
    border: 1px solid #e9ecef;
    border-radius: 0.5rem;
    
    .card-title {
      font-size: 0.875rem;
      font-weight: 600;
      color: #495057;
      margin-bottom: 1rem;
    }
  }
}

.verification-help {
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
  .success-title,
  .error-title,
  .instructions-title {
    color: #fff;
  }
  
  .email-badge {
    background: #404040 !important;
    border-color: #555 !important;
    color: #fff !important;
  }
  
  .change-email-form .card {
    background: #404040;
    border-color: #555;
    
    .card-title {
      color: #fff;
    }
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

// Animations
.auth-success,
.auth-error {
  animation: fadeInUp 0.5s ease-out;
}

.change-email-form {
  animation: slideDown 0.3s ease-out;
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
  
  .email-badge {
    font-size: 0.8rem;
    padding: 0.5rem 0.75rem;
  }
  
  .help-list li {
    font-size: 0.8rem;
  }
}
</style>


