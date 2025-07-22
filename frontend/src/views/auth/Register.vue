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
      <div class="grid grid-cols-2 gap-4 mb-4">
        <div class="form-group">
          <label for="firstName" class="block text-sm font-medium text-gray-700 mb-2">First Name</label>
          <input
            id="firstName"
            v-model="form.firstName"
            type="text"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="John"
            :disabled="isLoading"
            autocomplete="given-name"
            required
            autofocus
          />
          <div v-if="errors.firstName" class="text-red-500 text-sm mt-1">{{ errors.firstName }}</div>
        </div>
        <div class="form-group">
          <label for="lastName" class="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
          <input
            id="lastName"
            v-model="form.lastName"
            type="text"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Doe"
            :disabled="isLoading"
            autocomplete="family-name"
            required
          />
          <div v-if="errors.lastName" class="text-red-500 text-sm mt-1">{{ errors.lastName }}</div>
        </div>
      </div>

      <!-- Username Field -->
      <div class="form-group mb-4">
        <label for="username" class="block text-sm font-medium text-gray-700 mb-2">Username</label>
        <div class="relative">
          <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">@</span>
          <input
            id="username"
            v-model="form.username"
            type="text"
            class="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="johndoe"
            :disabled="isLoading"
            autocomplete="username"
            @blur="checkUsernameAvailability"
          />
          <div v-if="usernameChecking" class="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
          </div>
        </div>
        <div v-if="errors.username" class="text-red-500 text-sm mt-1">{{ errors.username }}</div>
        <div v-if="usernameAvailable === true" class="text-green-500 text-sm mt-1">
          ✓ Username is available
        </div>
        <div v-if="usernameAvailable === false" class="text-red-500 text-sm mt-1">
          ✗ Username is already taken
        </div>
      </div>

      <!-- Email Field -->
      <div class="form-group mb-4">
        <label for="email" class="block text-sm font-medium text-gray-700 mb-2">Email</label>
        <input
          id="email"
          v-model="form.email"
          type="email"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="john@example.com"
          :disabled="isLoading"
          autocomplete="email"
          required
          @blur="checkEmailAvailability"
        />
        <div v-if="errors.email" class="text-red-500 text-sm mt-1">{{ errors.email }}</div>
        <div v-if="emailChecking" class="text-gray-500 text-sm mt-1">
          <div class="inline-flex items-center">
            <div class="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-500 mr-1"></div>
            Checking availability...
          </div>
        </div>
        <div v-if="emailAvailable === true" class="text-green-500 text-sm mt-1">
          ✓ Email is available
        </div>
        <div v-if="emailAvailable === false" class="text-red-500 text-sm mt-1">
          ✗ Email is already registered
        </div>
      </div>

      <!-- Phone Field (Optional) -->
      <div class="form-group mb-4">
        <label for="phone" class="block text-sm font-medium text-gray-700 mb-2">Phone Number <span class="text-gray-400">(Optional)</span></label>
        <input
          id="phone"
          v-model="form.phone"
          type="tel"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="+1 (555) 123-4567"
          :disabled="isLoading"
          autocomplete="tel"
        />
        <div v-if="errors.phone" class="text-red-500 text-sm mt-1">{{ errors.phone }}</div>
      </div>

      <!-- Password Field -->
      <div class="form-group mb-4">
        <label for="password" class="block text-sm font-medium text-gray-700 mb-2">Password</label>
        <div class="relative">
          <input
            id="password"
            v-model="form.password"
            :type="showPassword ? 'text' : 'password'"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
            placeholder="············"
            :disabled="isLoading"
            autocomplete="new-password"
            required
            @input="checkPasswordStrength"
          />
          <button
            type="button"
            class="absolute inset-y-0 right-0 pr-3 flex items-center"
            @click="showPassword = !showPassword"
          >
            <span v-if="showPassword">👁️</span>
            <span v-else>🙈</span>
          </button>
        </div>
        <div v-if="errors.password" class="text-red-500 text-sm mt-1">{{ errors.password }}</div>
        
        <!-- Password Strength Indicator -->
        <div v-if="form.password" class="mt-2">
          <div class="flex items-center">
            <div class="flex-grow">
              <div class="w-full bg-gray-200 rounded-full h-1">
                <div
                  class="h-1 rounded-full transition-all duration-300"
                  :class="passwordStrengthClass"
                  :style="{ width: passwordStrengthWidth }"
                ></div>
              </div>
            </div>
            <span class="ml-2 text-xs" :class="passwordStrengthTextClass">
              {{ passwordStrengthText }}
            </span>
          </div>
          <div v-if="passwordFeedback.length > 0" class="text-xs text-gray-500 mt-1">
            <ul class="list-disc list-inside">
              <li v-for="feedback in passwordFeedback" :key="feedback">{{ feedback }}</li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Confirm Password Field -->
      <div class="form-group mb-4">
        <label for="passwordConfirmation" class="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
        <div class="relative">
          <input
            id="passwordConfirmation"
            v-model="form.passwordConfirmation"
            :type="showPasswordConfirmation ? 'text' : 'password'"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
            placeholder="············"
            :disabled="isLoading"
            autocomplete="new-password"
            required
          />
          <button
            type="button"
            class="absolute inset-y-0 right-0 pr-3 flex items-center"
            @click="showPasswordConfirmation = !showPasswordConfirmation"
          >
            <span v-if="showPasswordConfirmation">👁️</span>
            <span v-else>🙈</span>
          </button>
        </div>
        <div v-if="errors.passwordConfirmation" class="text-red-500 text-sm mt-1">{{ errors.passwordConfirmation }}</div>
      </div>

      <!-- Terms and Conditions -->
      <div class="form-group mb-4">
        <div class="flex items-start">
          <input
            id="agreeToTerms"
            v-model="form.agreeToTerms"
            type="checkbox"
            class="mt-1 mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            :disabled="isLoading"
            required
          />
          <label for="agreeToTerms" class="text-sm text-gray-700">
            I agree to the
            <router-link to="/terms" class="text-blue-600 hover:text-blue-800 underline">
              Terms and Conditions
            </router-link>
            and
            <router-link to="/privacy" class="text-blue-600 hover:text-blue-800 underline">
              Privacy Policy
            </router-link>
          </label>
        </div>
        <div v-if="errors.agreeToTerms" class="text-red-500 text-sm mt-1">{{ errors.agreeToTerms }}</div>
      </div>

      <!-- Newsletter Subscription -->
      <div class="form-group mb-6">
        <div class="flex items-start">
          <input
            id="subscribeToNewsletter"
            v-model="form.subscribeToNewsletter"
            type="checkbox"
            class="mt-1 mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            :disabled="isLoading"
          />
          <label for="subscribeToNewsletter" class="text-sm text-gray-700">
            Subscribe to our newsletter for updates and tips
          </label>
        </div>
      </div>

      <!-- Submit Button -->
      <div class="mb-6">
        <button
          type="submit"
          :disabled="!canSubmit || isLoading"
          class="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-md transition duration-200"
        >
          <span v-if="isLoading" class="flex items-center justify-center">
            <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Creating Account...
          </span>
          <span v-else>Sign Up</span>
        </button>
      </div>

      <!-- Error Message -->
      <div v-if="errorMessage" class="alert alert-danger" role="alert">
        <i class="ri-error-warning-line me-2"></i>
        {{ errorMessage }}
      </div>
    </form>


  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import CoreUIFormInput from '@/components/coreui/CoreUIFormInput.vue'
import CoreUIFormCheckbox from '@/components/coreui/CoreUIFormCheckbox.vue'
import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue'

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
      return 'bg-red-500'
    case 2:
      return 'bg-yellow-500'
    case 3:
      return 'bg-blue-500'
    case 4:
      return 'bg-green-500'
    default:
      return 'bg-gray-300'
  }
})

const passwordStrengthTextClass = computed(() => {
  switch (passwordStrength.value) {
    case 0:
    case 1:
      return 'text-red-500'
    case 2:
      return 'text-yellow-500'
    case 3:
      return 'text-blue-500'
    case 4:
      return 'text-green-500'
    default:
      return 'text-gray-500'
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
