<template>
  <div class="misc-wrapper-container">
    <!-- Error Content -->
    <div class="container-xxl container-p-y">
      <div class="misc-wrapper">
        <h1 class="mb-2 mx-2" style="line-height: 6rem; font-size: 6rem">500</h1>
        <h4 class="mb-2 mx-2">{{ $t('errors.serverError') }} 🔧</h4>
        <p class="mb-6 mx-2">{{ $t('errors.serverErrorDescription') }}</p>
        <div class="d-flex gap-3 justify-content-center flex-wrap">
          <router-link to="/dashboard" class="btn btn-primary">
            <i class="ti ti-arrow-left me-2"></i>
            {{ $t('common.backToHome') }}
          </router-link>
          <button @click="refreshPage" class="btn btn-outline-secondary">
            <i class="ti ti-refresh me-2"></i>
            {{ $t('common.tryAgain') }}
          </button>
        </div>
        <div class="mt-4">
          <img
            src="@/assets/img/coreui/illustrations/page-misc-error.png"
            alt="server-error"
            width="225"
            class="img-fluid" />
        </div>
      </div>
    </div>
    
    <!-- Background Shape -->
    <div class="container-fluid misc-bg-wrapper">
      <img
        src="@/assets/img/coreui/illustrations/bg-shape-image-light.png"
        height="355"
        alt="server-error-bg"
        class="misc-bg-img"
        :class="{ 'dark-mode': isDarkMode }" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { useI18n } from 'vue-i18n'

// Stores
const appStore = useAppStore()
const { t } = useI18n()

// Computed properties
const isDarkMode = computed(() => appStore.theme === 'dark')

// Methods
const refreshPage = () => {
  window.location.reload()
}

// Set page title
document.title = `${t('errors.serverError')} - AdSellers`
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
  color: var(--bs-danger);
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
  max-width: 450px;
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
    font-size: 4rem !important;
    line-height: 4rem !important;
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
    width: 180px !important;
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
    font-size: 3rem !important;
    line-height: 3rem !important;
  }
  
  .misc-wrapper img {
    width: 150px !important;
  }
}
</style>


