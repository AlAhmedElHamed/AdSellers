<template>
  <div class="auth-register-wrapper">
    <!-- Header -->
    <div class="auth-header text-center mb-6">
      <h4 class="mb-1">Adventure starts here 🚀</h4>
      <p class="mb-6">Make your lead generation easy and fun with AdSellers!</p>
    </div>

    <!-- Registration Form -->
    <form @submit.prevent="handleRegister" class="mb-4">
      <!-- Name Fields -->
      <div class="row mb-6">
        <div class="col-6">
          <VuxyFormInput
            id="firstName"
            v-model="form.firstName"
            label="First Name"
            type="text"
            placeholder="John"
            :required="true"
            autocomplete="given-name"
            :disabled="isLoading"
            :error="errors.firstName"
            autofocus
          />
        </div>
        <div class="col-6">
          <VuxyFormInput
            id="lastName"
            v-model="form.lastName"
            label="Last Name"
            type="text"
            placeholder="Doe"
            :required="true"
            autocomplete="family-name"
            :disabled="isLoading"
            :error="errors.lastName"
          />
        </div>
      </div>

      <!-- Username Field -->
      <VuxyFormInput
        id="username"
        v-model="form.username"
        label="Username"
        type="text"
        placeholder="johndoe"
        autocomplete="username"
        :disabled="isLoading"
        :error="errors.username"
        prepend="@"
        :append-loading="usernameChecking"
        @blur="checkUsernameAvailability"
      >
        <template #help>
          <div v-if="usernameAvailable === true" class="text-success small mt-1">
            <i class="ti ti-check me-1"></i>Username is available
          </div>
          <div v-if="usernameAvailable === false" class="text-danger small mt-1">
            <i class="ti ti-x me-1"></i>Username is already taken
          </div>
        </template>
      </VuxyFormInput>

      <!-- Email Field -->
      <VuxyFormInput
        id="email"
        v-model="form.email"
        label="Email"
        type="email"
        placeholder="john@example.com"
        :required="true"
        autocomplete="email"
        :disabled="isLoading"
        :error="errors.email"
        icon="ti ti-mail"
        @blur="checkEmailAvailability"
      >
        <template #help>
          <div v-if="emailChecking" class="text-muted small mt-1">
            <div class="spinner-border spinner-border-sm me-1" role="status"></div>
            Checking availability...
          </div>
          <div v-if="emailAvailable === true" class="text-success small mt-1">
            <i class="ti ti-check me-1"></i>Email is available
          </div>
          <div v-if="emailAvailable === false" class="text-danger small mt-1">
            <i class="ti ti-x me-1"></i>Email is already registered
          </div>
        </template>
      </VuxyFormInput>

      <!-- Phone Field (Optional) -->
      <VuxyFormInput
        id="phone"
        v-model="form.phone"
        label="Phone Number"
        type="tel"
        placeholder="+1 (555) 123-4567"
        autocomplete="tel"
        :disabled="isLoading"
        :error="errors.phone"
        icon="ti ti-phone"
        help="Optional"
        class="mb-3"
      />

      <!-- Password Field -->
      <VuxyFormInput
        id="password"
        v-model="form.password"
        label="Password"
        :type="showPassword ? 'text' : 'password'"
        placeholder="············"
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
      </VuxyFormInput>

      <!-- Confirm Password Field -->
      <VuxyFormInput
        id="passwordConfirmation"
        v-model="form.passwordConfirmation"
        label="Confirm Password"
        :type="showPasswordConfirmation ? 'text' : 'password'"
        placeholder="············"
        autocomplete="new-password"
        :disabled="isLoading"
        :error="errors.passwordConfirmation"
        icon="ti ti-lock"
        :append-clickable="true"
        @append-click="showPasswordConfirmation = !showPasswordConfirmation"
        class="mb-6"
      >
        <template #append>
          <i :class="showPasswordConfirmation ? 'ti ti-eye-off' : 'ti ti-eye'"></i>
        </template>
      </VuxyFormInput>

      <!-- Terms and Conditions -->
      <div class="my-8">
        <VuxyFormCheckbox
          id="agreeToTerms"
          v-model="form.agreeToTerms"
          :required="true"
          :disabled="isLoading"
          :error="errors.agreeToTerms"
          class="mb-0 ms-2"
        >
          I agree to the
          <a href="#" class="text-primary">Terms and Conditions</a>
          and
          <a href="#" class="text-primary">Privacy Policy</a>
        </VuxyFormCheckbox>
        
        <!-- Newsletter Subscription -->
        <VuxyFormCheckbox
          id="subscribeToNewsletter"
          v-model="form.subscribeToNewsletter"
          :disabled="isLoading"
          class="mb-0 ms-2 mt-4"
        >
          Subscribe to our newsletter for updates and tips
        </VuxyFormCheckbox>
      </div>

      <!-- Submit Button -->
      <div class="mb-6">
        <VuxyFormButton
          type="submit"
          variant="primary"
          size="lg"
          :loading="isLoading"
          :disabled="!canSubmit"
          block
          icon="ti ti-user-plus"
        >
          {{ isLoading ? 'Creating Account...' : 'Sign Up' }}
        </VuxyFormButton>
      </div>

      <!-- Error Message -->
      <div v-if="errorMessage" class="alert alert-danger" role="alert">
        <i class="ri-error-warning-line me-2"></i>
        {{ errorMessage }}
      </div>
    </form>

    <!-- Login Link -->
    <p class="text-center">
      <span>Already have an account?</span>
      <router-link to="/auth/login">
        <span>Sign in instead</span>
      </router-link>
    </p>

    <!-- Social Registration -->
    <div class="divider my-6">
      <div class="divider-text">or</div>
    </div>

    <div class="d-flex justify-content-center">
      <a href="javascript:;" class="btn btn-icon rounded-circle btn-text-facebook me-1_5" @click="handleSocialRegister('facebook')">
        <i class="icon-base ti tabler-brand-facebook-filled icon-20px"></i>
      </a>
      <a href="javascript:;" class="btn btn-icon rounded-circle btn-text-twitter me-1_5" @click="handleSocialRegister('twitter')">
        <i class="icon-base ti tabler-brand-twitter-filled icon-20px"></i>
      </a>
      <a href="javascript:;" class="btn btn-icon rounded-circle btn-text-github me-1_5" @click="handleSocialRegister('github')">
        <i class="icon-base ti tabler-brand-github-filled icon-20px"></i>
      </a>
      <a href="javascript:;" class="btn btn-icon rounded-circle btn-text-google-plus" @click="handleSocialRegister('google')">
        <i class="icon-base ti tabler-brand-google-filled icon-20px"></i>
      </a>
    </div>

    <!-- Login Link -->
    <div class="text-center mt-4">
      <p class="mb-0">
        Already have an account?
        <router-link to="/auth/login" class="fw-medium text-primary text-decoration-underline">
          Sign in instead
        </router-link>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import VuxyFormInput from '@/components/ui/VuxyFormInput.vue'
import VuxyFormCheckbox from '@/components/ui/VuxyFormCheckbox.vue'
import VuxyFormButton from '@/components/ui/VuxyFormButton.vue'

// Composables
const auth = useAuthStore()
const notifications = useNotificationStore()
const router = useRouter()

// State
const form = reactive({
  email: '',
  password: '',
  passwordConfirmation: '',
  firstName: '',
  lastName: '',
  username: '',
  phone: '',
  agreeToTerms: false,
  subscribeToNewsletter: false
})

const showPassword = ref(false)
const showPasswordConfirmation = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')
const errors = reactive<Record<string, string>>({})

// Availability checking
const emailChecking = ref(false)
const emailAvailable = ref<boolean | null>(null)
const usernameChecking = ref(false)
const usernameAvailable = ref<boolean | null>(null)

// Password strength
const passwordStrength = ref(0)
const passwordFeedback = ref<string[]>([])

// Computed
const canSubmit = computed(() => {
  return (
    form.firstName &&
    form.lastName &&
    form.email &&
    form.password &&
    form.passwordConfirmation &&
    form.agreeToTerms &&
    emailAvailable.value !== false &&
    usernameAvailable.value !== false &&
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
  showPasswordConfirmation.value = !showPasswordConfirmation.value
}

const checkEmailAvailability = async () => {
  if (!form.email || !form.email.includes('@')) {
    emailAvailable.value = null
    return
  }

  try {
    emailChecking.value = true
    // Simulate API call for email availability
    await new Promise(resolve => setTimeout(resolve, 1000))
    emailAvailable.value = Math.random() > 0.5
  } catch (error) {
    console.error('Error checking email availability:', error)
    emailAvailable.value = null
  } finally {
    emailChecking.value = false
  }
}

const checkUsernameAvailability = async () => {
  if (!form.username || form.username.length < 3) {
    usernameAvailable.value = null
    return
  }

  try {
    usernameChecking.value = true
    // Simulate API call for username availability
    await new Promise(resolve => setTimeout(resolve, 1000))
    usernameAvailable.value = Math.random() > 0.5
  } catch (error) {
    console.error('Error checking username availability:', error)
    usernameAvailable.value = null
  } finally {
    usernameChecking.value = false
  }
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

  // First name validation
  if (!form.firstName) {
    errors.firstName = 'First name is required'
    isValid = false
  }

  // Last name validation
  if (!form.lastName) {
    errors.lastName = 'Last name is required'
    isValid = false
  }

  // Username validation
  if (form.username && form.username.length < 3) {
    errors.username = 'Username must be at least 3 characters'
    isValid = false
  }

  // Email validation
  if (!form.email) {
    errors.email = 'Email is required'
    isValid = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = 'Please enter a valid email address'
    isValid = false
  }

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

  // Terms validation
  if (!form.agreeToTerms) {
    errors.agreeToTerms = 'You must agree to the terms and conditions'
    isValid = false
  }

  return isValid
}

const handleRegister = async () => {
  if (!validateForm()) return

  try {
    isLoading.value = true
    errorMessage.value = ''

    await auth.register(form)
    
    notifications.registrationSuccess()
    
    // Redirect will be handled by the auth store
    
  } catch (error: any) {
    if (error.response?.status === 422) {
      // Handle validation errors
      const validationErrors = error.response.data.errors
      if (validationErrors) {
        Object.keys(validationErrors).forEach(field => {
          errors[field] = validationErrors[field][0]
        })
      }
    } else {
      errorMessage.value = error.message || 'An error occurred during registration'
    }
    
    notifications.registrationError(errorMessage.value)
  } finally {
    isLoading.value = false
  }
}

const handleSocialRegister = async (provider: 'google' | 'facebook' | 'linkedin' | 'twitter') => {
  try {
    isLoading.value = true
    
    // Get social auth URL from backend
    const response = await fetch(`/api/auth/social/${provider}`)
    const data = await response.json()
    
    if (data.url) {
      // Redirect to social provider
      window.location.href = data.url
    } else {
      throw new Error('Failed to get social registration URL')
    }
  } catch (error: any) {
    notifications.error('Social Registration Error', error.message || 'Failed to initiate social registration')
    isLoading.value = false
  }
}

// Auto-focus first name field
onMounted(() => {
  const firstNameInput = document.getElementById('firstName')
  if (firstNameInput) {
    firstNameInput.focus()
  }
})
</script>

<style lang="scss" scoped>
.auth-register-wrapper {
  width: 100%;
  max-width: 400px;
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

.divider {
  position: relative;
  text-align: center;
  
  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 0;
    right: 0;
    height: 1px;
    background: #e9ecef;
  }
  
  .divider-text {
    background: #fff;
    padding: 0 1rem;
    color: #6c757d;
    font-size: 0.875rem;
  }
}

.auth-social-login {
  .btn {
    font-size: 0.875rem;
    padding: 0.5rem 1rem;
    
    i {
      font-size: 1rem;
    }
  }
}

.form-check-label {
  font-size: 0.875rem;
}

// Dark theme support
:global(.theme-dark) {
  .auth-title {
    color: #fff;
  }
  
  .divider::before {
    background: #404040;
  }
  
  .divider-text {
    background: #2b2c40;
    color: #a8aaae;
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
  
  .auth-social-login .btn {
    font-size: 0.8rem;
    padding: 0.4rem 0.8rem;
  }
}
</style>
