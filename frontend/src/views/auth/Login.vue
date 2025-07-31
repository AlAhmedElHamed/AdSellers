<template>
  <div class="auth-login-wrapper">
    <!-- Header -->
    <div class="auth-header text-center mb-6">
      <h4 class="mb-4 text-2xl font-bold text-gray-800">Welcome to AdSellers! 👋</h4>
      <p class="mb-6 text-gray-600">Please sign-in to your account and start the adventure</p>
    </div>

    <!-- Login Form -->
    <form @submit.prevent="handleLogin" class="mb-4 space-y-4">
      <!-- Email Field -->
      <div class="form-group">
        <label for="email" class="block text-sm font-medium text-gray-700 mb-2">Email or Username</label>
        <input
          id="email"
          v-model="form.email"
          type="email"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Enter your email or username"
          :disabled="isLoading"
          autocomplete="email"
          required
        />
        <div v-if="errors.email" class="text-red-500 text-sm mt-1">{{ errors.email }}</div>
      </div>

      <!-- Password Field -->
      <div class="form-group">
        <label for="password" class="block text-sm font-medium text-gray-700 mb-2">Password</label>
        <div class="relative">
          <input
            id="password"
            v-model="form.password"
            :type="showPassword ? 'text' : 'password'"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
            placeholder="Enter your password"
            :disabled="isLoading"
            autocomplete="current-password"
            required
          />
          <button
            type="button"
            class="absolute inset-y-0 right-0 pr-3 flex items-center"
            @click="togglePassword"
          >
            <span v-if="showPassword">👁️</span>
            <span v-else>🙈</span>
          </button>
        </div>
        <div v-if="errors.password" class="text-red-500 text-sm mt-1">{{ errors.password }}</div>
      </div>

      <!-- Remember Me & Forgot Password -->
      <div class="flex justify-between items-center my-4">
        <label class="flex items-center">
          <input
            v-model="form.remember"
            type="checkbox"
            class="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
            :disabled="isLoading"
          />
          <span class="ml-2 text-sm text-gray-600">Remember Me</span>
        </label>
        <router-link to="/auth/forgot-password" class="text-blue-600 hover:text-blue-800 text-sm">
          Forgot Password?
        </router-link>
      </div>

      <!-- Submit Button -->
      <button
        type="submit"
        class="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="!canSubmit || isLoading"
      >
        <span v-if="isLoading">Signing in...</span>
        <span v-else>Login</span>
      </button>

      <!-- Error Message -->
      <div v-if="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        {{ errorMessage }}
      </div>
    </form>

    <!-- Register Link -->
    <p class="text-center text-gray-600">
      <span>New on our platform? </span>
      <router-link to="/auth/register" class="text-blue-600 hover:text-blue-800">
        Create an account
      </router-link>
    </p>

    <!-- Social Login -->
    <div class="mt-6">
      <div class="relative">
        <div class="absolute inset-0 flex items-center">
          <div class="w-full border-t border-gray-300"></div>
        </div>
        <div class="relative flex justify-center text-sm">
          <span class="px-2 bg-white text-gray-500">or</span>
        </div>
      </div>

      <div class="mt-6 flex justify-center space-x-4">
        <button @click="handleSocialLogin('google')" class="bg-red-500 text-white p-2 rounded-full hover:bg-red-600">
          G
        </button>
        <button @click="handleSocialLogin('facebook')" class="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700">
          F
        </button>
        <button @click="handleSocialLogin('github')" class="bg-gray-800 text-white p-2 rounded-full hover:bg-gray-900">
          GH
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

// Composables
const router = useRouter()
const authStore = useAuthStore()

// State
const showPassword = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')

const form = reactive({
  email: '',
  password: '',
  remember: false
})

const errors = reactive({
  email: '',
  password: ''
})

// Computed
const canSubmit = computed(() => {
  return form.email && form.password && !isLoading.value
})

// Methods
const togglePassword = () => {
  showPassword.value = !showPassword.value
}

const validateForm = () => {
  errors.email = ''
  errors.password = ''
  
  if (!form.email) {
    errors.email = 'Email is required'
    return false
  }
  
  if (!form.password) {
    errors.password = 'Password is required'
    return false
  }
  
  if (form.password.length < 6) {
    errors.password = 'Password must be at least 6 characters'
    return false
  }
  
  return true
}

const handleLogin = async () => {
  if (!validateForm()) return
  
  isLoading.value = true
  errorMessage.value = ''
  
  try {
    const response = await authStore.login({
      email: form.email,
      password: form.password,
      remember: form.remember
    })
    
    if (response.requiresTwoFactor) {
      // Handle 2FA redirect if needed
      router.push('/auth/two-factor')
    } else if (response.user && response.accessToken) {
      // Successful login - redirect to role-based dashboard
      const defaultRoute = authStore.defaultDashboardRoute
      router.push(defaultRoute)
    }
    
  } catch (error) {
    errorMessage.value = error.message || 'Login failed'
  } finally {
    isLoading.value = false
  }
}

const handleSocialLogin = async (provider) => {
  // Social login clicked - coming soon
  errorMessage.value = `${provider} login coming soon!`
}
</script>

<style lang="scss" scoped>
.auth-login-wrapper {
  width: 100%;
  max-width: 400px;
}

// CoreUI form styling
.form-control-validation {
  .form-control {
    &.is-invalid {
      border-color: var(--bs-form-invalid-color, #ea5455);
      
      &:focus {
        border-color: var(--bs-form-invalid-color, #ea5455);
        box-shadow: 0 0 0 0.25rem rgba(234, 84, 85, 0.25);
      }
    }
  }
}

// Password toggle styling
.form-password-toggle {
  .input-group-merge {
    .input-group-text {
      background: transparent;
      border-left: 0;
      color: var(--bs-gray-600);
      
      &:hover {
        color: var(--bs-primary);
      }
    }
  }
}

// CoreUI divider styling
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
    background: var(--bs-border-color);
  }
  
  .divider-text {
    background: var(--bs-body-bg);
    padding: 0 1rem;
    color: var(--bs-body-color);
    font-size: 0.875rem;
  }
}

// Social login buttons
.btn-icon {
  &.rounded-circle {
    width: 2.375rem;
    height: 2.375rem;
    display: flex;
    align-items: center;
    justify-content: center;
    
    .icon-20px {
      font-size: 1.25rem;
    }
  }
  
  &.btn-text-facebook {
    color: #1877f2;
    &:hover {
      background-color: rgba(24, 119, 242, 0.08);
    }
  }
  
  &.btn-text-twitter {
    color: #1da1f2;
    &:hover {
      background-color: rgba(29, 161, 242, 0.08);
    }
  }
  
  &.btn-text-github {
    color: #333;
    &:hover {
      background-color: rgba(51, 51, 51, 0.08);
    }
  }
  
  &.btn-text-google-plus {
    color: #dd4b39;
    &:hover {
      background-color: rgba(221, 75, 57, 0.08);
    }
  }
}

// Spacing utilities matching Vuxy
.mb-6 {
  margin-bottom: 1.5rem !important;
}

.my-8 {
  margin-top: 2rem !important;
  margin-bottom: 2rem !important;
}

.me-1_5 {
  margin-right: 0.375rem !important;
}

// Dark theme support
:global(.theme-dark) {
  .divider::before {
    background: var(--bs-border-color);
  }
  
  .divider-text {
    background: var(--bs-body-bg);
    color: var(--bs-body-color);
  }
  
  .btn-text-github {
    color: #fff;
    &:hover {
      background-color: rgba(255, 255, 255, 0.08);
    }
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


