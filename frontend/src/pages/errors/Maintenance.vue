<template>
  <div class="misc-wrapper-container">
    <!-- Maintenance Content -->
    <div class="container-xxl container-p-y">
      <div class="misc-wrapper">
        <div class="mb-4">
          <i class="ti ti-tools text-warning" style="font-size: 4rem;"></i>
        </div>
        <h1 class="mb-2 mx-2" style="line-height: 4rem; font-size: 3.5rem">{{ $t('maintenance.title') }}</h1>
        <h4 class="mb-4 mx-2">{{ $t('maintenance.subtitle') }} 🔧</h4>
        <p class="mb-6 mx-2">{{ $t('maintenance.description') }}</p>
        
        <!-- Estimated Time -->
        <div class="card border-warning mb-6" style="max-width: 400px;">
          <div class="card-body text-center">
            <div class="d-flex align-items-center justify-content-center mb-2">
              <i class="ti ti-clock text-warning me-2"></i>
              <h6 class="mb-0">{{ $t('maintenance.estimatedTime') }}</h6>
            </div>
            <div class="countdown-timer">
              <span class="badge bg-warning text-dark fs-6 px-3 py-2">
                {{ formatTime(estimatedEndTime) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="d-flex gap-3 justify-content-center flex-wrap mb-6">
          <button @click="refreshPage" class="btn btn-primary">
            <i class="ti ti-refresh me-2"></i>
            {{ $t('common.refresh') }}
          </button>
          <router-link to="/dashboard" class="btn btn-outline-secondary">
            <i class="ti ti-arrow-left me-2"></i>
            {{ $t('common.backToHome') }}
          </router-link>
        </div>

        <!-- Contact Support -->
        <div class="text-center">
          <p class="text-muted mb-2">{{ $t('maintenance.needHelp') }}</p>
          <a href="mailto:support@adsellers.com" class="text-primary text-decoration-none">
            <i class="ti ti-mail me-1"></i>
            support@adsellers.com
          </a>
        </div>

        <!-- Illustration -->
        <div class="mt-6">
          <img
            src="@/assets/img/coreui/illustrations/page-misc-under-maintenance.png"
            alt="maintenance-illustration"
            width="300"
            class="img-fluid" />
        </div>
      </div>
    </div>
    
    <!-- Background Shape -->
    <div class="container-fluid misc-bg-wrapper">
      <img
        src="@/assets/img/coreui/illustrations/bg-shape-image-light.png"
        height="355"
        alt="maintenance-bg"
        class="misc-bg-img"
        :class="{ 'dark-mode': isDarkMode }" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useAppStore } from '@/stores/app'
import { useI18n } from 'vue-i18n'

// Stores
const appStore = useAppStore()
const { t } = useI18n()

// Reactive data
const estimatedEndTime = ref(new Date(Date.now() + 2 * 60 * 60 * 1000)) // 2 hours from now
const currentTime = ref(new Date())
let timeInterval: NodeJS.Timeout

// Computed properties
const isDarkMode = computed(() => appStore.theme === 'dark')

// Methods
const refreshPage = () => {
  window.location.reload()
}

const formatTime = (endTime: Date) => {
  const diff = endTime.getTime() - currentTime.value.getTime()
  if (diff <= 0) return t('maintenance.completed')
  
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
}

const updateTime = () => {
  currentTime.value = new Date()
}

// Lifecycle
onMounted(() => {
  timeInterval = setInterval(updateTime, 60000) // Update every minute
})

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
  }
})

// Set page title
document.title = `${t('maintenance.title')} - AdSellers`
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
  color: var(--bs-warning);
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
  background: rgba(var(--bs-body-bg-rgb), 0.8);
}

.countdown-timer {
  font-family: 'Courier New', monospace;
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

.btn-outline-secondary:hover {
  transform: translateY(-2px);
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
  
  .btn {
    padding: 0.625rem 1.5rem;
    font-size: 0.9rem;
  }
  
  .misc-wrapper img {
    width: 200px !important;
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
  
  .misc-wrapper img {
    width: 180px !important;
  }
}
</style>


