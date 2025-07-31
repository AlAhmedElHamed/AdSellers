<template>
  <div class="misc-wrapper-container">
    <!-- Coming Soon Content -->
    <div class="container-xxl container-p-y">
      <div class="misc-wrapper">
        <div class="mb-4">
          <i class="ti ti-rocket text-primary" style="font-size: 4rem;"></i>
        </div>
        <h1 class="mb-2 mx-2" style="line-height: 4rem; font-size: 3.5rem">{{ $t('comingSoon.title') }}</h1>
        <h4 class="mb-4 mx-2">{{ $t('comingSoon.subtitle') }} 🚀</h4>
        <p class="mb-6 mx-2">{{ $t('comingSoon.description') }}</p>
        
        <!-- Launch Countdown -->
        <div class="card border-primary mb-6" style="max-width: 500px;">
          <div class="card-body">
            <div class="text-center mb-4">
              <h6 class="text-primary mb-0">{{ $t('comingSoon.launchCountdown') }}</h6>
            </div>
            <div class="row g-2 text-center">
              <div class="col-3">
                <div class="countdown-item">
                  <div class="countdown-number">{{ countdown.days }}</div>
                  <div class="countdown-label">{{ $t('comingSoon.days') }}</div>
                </div>
              </div>
              <div class="col-3">
                <div class="countdown-item">
                  <div class="countdown-number">{{ countdown.hours }}</div>
                  <div class="countdown-label">{{ $t('comingSoon.hours') }}</div>
                </div>
              </div>
              <div class="col-3">
                <div class="countdown-item">
                  <div class="countdown-number">{{ countdown.minutes }}</div>
                  <div class="countdown-label">{{ $t('comingSoon.minutes') }}</div>
                </div>
              </div>
              <div class="col-3">
                <div class="countdown-item">
                  <div class="countdown-number">{{ countdown.seconds }}</div>
                  <div class="countdown-label">{{ $t('comingSoon.seconds') }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Notify Me Form -->
        <div class="card mb-6" style="max-width: 400px;">
          <div class="card-body">
            <h6 class="text-center mb-4">{{ $t('comingSoon.notifyMe') }}</h6>
            <form @submit.prevent="subscribeToNotifications" class="d-flex gap-2">
              <input
                v-model="email"
                type="email"
                class="form-control"
                :placeholder="$t('comingSoon.emailPlaceholder')"
                required />
              <button type="submit" class="btn btn-primary" :disabled="isSubscribing">
                <i v-if="isSubscribing" class="ti ti-loader-2 ti-spin"></i>
                <i v-else class="ti ti-bell"></i>
              </button>
            </form>
            <small class="text-muted mt-2 d-block text-center">
              {{ $t('comingSoon.privacyNote') }}
            </small>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="d-flex gap-3 justify-content-center flex-wrap mb-6">
          <router-link to="/dashboard" class="btn btn-outline-primary">
            <i class="ti ti-arrow-left me-2"></i>
            {{ $t('common.backToHome') }}
          </router-link>
          <a href="mailto:info@adsellers.com" class="btn btn-outline-secondary">
            <i class="ti ti-mail me-2"></i>
            {{ $t('common.contactUs') }}
          </a>
        </div>

        <!-- Social Links -->
        <div class="text-center mb-6">
          <p class="text-muted mb-3">{{ $t('comingSoon.followUs') }}</p>
          <div class="d-flex gap-3 justify-content-center">
            <a href="#" class="btn btn-icon btn-outline-primary rounded-circle">
              <i class="ti ti-brand-twitter"></i>
            </a>
            <a href="#" class="btn btn-icon btn-outline-primary rounded-circle">
              <i class="ti ti-brand-facebook"></i>
            </a>
            <a href="#" class="btn btn-icon btn-outline-primary rounded-circle">
              <i class="ti ti-brand-linkedin"></i>
            </a>
            <a href="#" class="btn btn-icon btn-outline-primary rounded-circle">
              <i class="ti ti-brand-instagram"></i>
            </a>
          </div>
        </div>

        <!-- Illustration -->
        <div class="mt-4">
          <img
            src="@/assets/img/coreui/illustrations/page-misc-coming-soon.png"
            alt="coming-soon-illustration"
            width="350"
            class="img-fluid" />
        </div>
      </div>
    </div>
    
    <!-- Background Shape -->
    <div class="container-fluid misc-bg-wrapper">
      <img
        src="@/assets/img/coreui/illustrations/bg-shape-image-light.png"
        height="355"
        alt="coming-soon-bg"
        class="misc-bg-img"
        :class="{ 'dark-mode': isDarkMode }" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, reactive, onMounted, onUnmounted } from 'vue'
import { useAppStore } from '@/stores/app'
import { useI18n } from 'vue-i18n'
import { useNotificationStore } from '@/stores/notifications'

// Stores
const appStore = useAppStore()
const { t } = useI18n()
const notificationStore = useNotificationStore()

// Reactive data
const email = ref('')
const isSubscribing = ref(false)
const launchDate = new Date('2024-12-31T23:59:59') // Example launch date
const countdown = reactive({
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0
})

let countdownInterval: NodeJS.Timeout

// Computed properties
const isDarkMode = computed(() => appStore.theme === 'dark')

// Methods
const updateCountdown = () => {
  const now = new Date().getTime()
  const distance = launchDate.getTime() - now

  if (distance > 0) {
    countdown.days = Math.floor(distance / (1000 * 60 * 60 * 24))
    countdown.hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    countdown.minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))
    countdown.seconds = Math.floor((distance % (1000 * 60)) / 1000)
  } else {
    countdown.days = 0
    countdown.hours = 0
    countdown.minutes = 0
    countdown.seconds = 0
  }
}

const subscribeToNotifications = async () => {
  if (!email.value) return

  isSubscribing.value = true
  
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    notificationStore.addNotification({
      type: 'success',
      title: t('comingSoon.subscriptionSuccess'),
      message: t('comingSoon.subscriptionSuccessMessage', { email: email.value }),
      duration: 5000
    })
    
    email.value = ''
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: t('common.error'),
      message: t('comingSoon.subscriptionError'),
      duration: 5000
    })
  } finally {
    isSubscribing.value = false
  }
}

// Lifecycle
onMounted(() => {
  updateCountdown()
  countdownInterval = setInterval(updateCountdown, 1000)
})

onUnmounted(() => {
  if (countdownInterval) {
    clearInterval(countdownInterval)
  }
})

// Set page title
document.title = `${t('comingSoon.title')} - AdSellers`
</script>

<style scoped>
.misc-wrapper-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
  background: var(--bs-body-bg);
}

.misc-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  min-height: calc(100vh - 200px);
  z-index: 2;
  position: relative;
}

.misc-wrapper h1 {
  color: var(--bs-primary);
  font-weight: 800;
  text-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.misc-wrapper h4 {
  color: var(--bs-heading-color);
  font-weight: 600;
}

.misc-wrapper p {
  color: var(--bs-body-color);
  font-size: 1.1rem;
  max-width: 500px;
}

.card {
  backdrop-filter: blur(10px);
  background: rgba(var(--bs-body-bg-rgb), 0.9);
  border: 1px solid rgba(var(--bs-border-color-rgb), 0.5);
}

.countdown-item {
  padding: 0.5rem;
}

.countdown-number {
  font-size: 2rem;
  font-weight: 700;
  color: var(--bs-primary);
  font-family: 'Courier New', monospace;
}

.countdown-label {
  font-size: 0.75rem;
  color: var(--bs-body-color);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.btn {
  padding: 0.75rem 2rem;
  font-weight: 500;
  border-radius: 0.5rem;
  transition: all 0.3s ease;
}

.btn-primary {
  box-shadow: 0 4px 12px rgba(var(--bs-primary-rgb), 0.3);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(var(--bs-primary-rgb), 0.4);
}

.btn-outline-primary:hover,
.btn-outline-secondary:hover {
  transform: translateY(-2px);
}

.btn-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.form-control {
  border-radius: 0.5rem;
}

.misc-bg-wrapper {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 1;
  text-align: center;
  overflow: hidden;
}

.misc-bg-img {
  opacity: 0.1;
  transition: opacity 0.3s ease;
}

.misc-bg-img.dark-mode {
  filter: invert(1);
}

/* Responsive Design */
@media (max-width: 768px) {
  .misc-wrapper h1 {
    font-size: 2.5rem !important;
    line-height: 2.5rem !important;
  }
  
  .misc-wrapper h4 {
    font-size: 1.25rem;
  }
  
  .misc-wrapper p {
    font-size: 1rem;
    padding: 0 1rem;
  }
  
  .countdown-number {
    font-size: 1.5rem;
  }
  
  .btn {
    padding: 0.625rem 1.5rem;
    font-size: 0.9rem;
  }
  
  .misc-wrapper img {
    width: 250px !important;
  }
  
  .d-flex {
    flex-direction: column;
    align-items: center;
  }
  
  .d-flex .btn {
    width: 200px;
  }
}

@media (max-width: 480px) {
  .misc-wrapper h1 {
    font-size: 2rem !important;
    line-height: 2rem !important;
  }
  
  .countdown-number {
    font-size: 1.25rem;
  }
  
  .misc-wrapper img {
    width: 200px !important;
  }
}
</style>


