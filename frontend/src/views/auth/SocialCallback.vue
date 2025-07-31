<template>
  <div class="social-callback-page">
    <div class="container-fluid">
      <div class="row justify-content-center">
        <div class="col-md-6 col-lg-4">
          <div class="card shadow-lg border-0">
            <div class="card-body text-center p-5">
              <!-- Loading State -->
              <div v-if="loading" class="loading-state">
                <div class="spinner-border text-primary mb-3" role="status">
                  <span class="visually-hidden">Loading...</span>
                </div>
                <h4 class="mb-2">{{ $t('auth.processing') }}</h4>
                <p class="text-muted">{{ $t('auth.socialCallback.processing') }}</p>
              </div>

              <!-- Success State -->
              <div v-else-if="success" class="success-state">
                <div class="success-icon mb-3">
                  <i class="fas fa-check-circle text-success" style="font-size: 3rem;"></i>
                </div>
                <h4 class="text-success mb-2">{{ $t('auth.socialCallback.success') }}</h4>
                <p class="text-muted">{{ $t('auth.socialCallback.redirecting') }}</p>
              </div>

              <!-- Error State -->
              <div v-else-if="error" class="error-state">
                <div class="error-icon mb-3">
                  <i class="fas fa-times-circle text-danger" style="font-size: 3rem;"></i>
                </div>
                <h4 class="text-danger mb-2">{{ $t('auth.socialCallback.error') }}</h4>
                <p class="text-muted mb-4">{{ errorMessage }}</p>
                <button 
                  @click="redirectToLogin" 
                  class="btn btn-primary"
                >
                  {{ $t('auth.backToLogin') }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'

// Stores
const authStore = useAuthStore()
const notificationStore = useNotificationStore()
const route = useRoute()
const router = useRouter()

// State
const loading = ref(true)
const success = ref(false)
const error = ref(false)
const errorMessage = ref('')

// Methods
const handleSocialCallback = async () => {
  try {
    const { provider, code, state, error: authError } = route.query

    // Check for authentication errors
    if (authError) {
      throw new Error(authError as string)
    }

    // Validate required parameters
    if (!provider || !code) {
      throw new Error('Missing required authentication parameters')
    }

    // Process social authentication
    await authStore.handleSocialCallback({
      provider: provider as string,
      code: code as string,
      state: state as string
    })

    // Show success state
    success.value = true
    loading.value = false

    // Redirect to role-based dashboard after delay
    setTimeout(() => {
      const defaultRoute = authStore.defaultDashboardRoute
      router.push(defaultRoute)
    }, 2000)

  } catch (err: any) {
    // Social callback error
    
    // Show error state
    error.value = true
    loading.value = false
    errorMessage.value = err.message || 'An unexpected error occurred'

    // Show notification
    notificationStore.error('Social authentication failed')
  }
}

const redirectToLogin = () => {
  router.push('/auth/login')
}

// Lifecycle
onMounted(() => {
  handleSocialCallback()
})
</script>

<style scoped>
.social-callback-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 0;
}

.card {
  border-radius: 1rem;
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.95);
}

.loading-state,
.success-state,
.error-state {
  animation: fadeIn 0.5s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.spinner-border {
  width: 3rem;
  height: 3rem;
}

.success-icon,
.error-icon {
  animation: scaleIn 0.5s ease-in-out;
}

@keyframes scaleIn {
  from {
    transform: scale(0);
  }
  to {
    transform: scale(1);
  }
}

/* Dark theme support */
[data-theme="dark"] .card {
  background: rgba(40, 48, 70, 0.95);
  color: #d0d2d6;
}

/* RTL support */
[dir="rtl"] .text-center {
  text-align: center;
}
</style>


