<template>
  <div class="auth-layout">
    <!-- Background -->
    <div class="auth-background">
      <div class="auth-background-overlay"></div>
    </div>

    <!-- Main Content -->
    <div class="auth-content">
      <div class="w-full">
        <div class="flex min-h-screen">
          <!-- Left Side - Branding -->
          <div class="hidden lg:flex lg:w-1/2 items-center justify-center">
            <div class="auth-branding text-center">
                <div class="auth-logo mb-4">
                  <div class="w-16 h-16 bg-white rounded-lg flex items-center justify-center mx-auto">
                    <span class="text-blue-600 font-bold text-2xl">AS</span>
                  </div>
                </div>
                <h1 class="auth-title text-white mb-3">
                  Welcome to AdSellers
                </h1>
                <p class="auth-subtitle text-white opacity-75 mb-4">
                  AI-Powered Lead Generation Platform
                </p>
                <div class="auth-features">
                  <div class="feature-item flex items-center mb-3">
                    <i class="fas fa-check-circle text-green-400 mr-3"></i>
                    <span class="text-white">Smart Lead Generation</span>
                  </div>
                  <div class="feature-item flex items-center mb-3">
                    <i class="fas fa-check-circle text-green-400 mr-3"></i>
                    <span class="text-white">Advanced Analytics</span>
                  </div>
                  <div class="feature-item flex items-center mb-3">
                    <i class="fas fa-check-circle text-green-400 mr-3"></i>
                    <span class="text-white">Team Collaboration</span>
                  </div>
                  <div class="feature-item flex items-center">
                    <i class="fas fa-check-circle text-green-400 mr-3"></i>
                    <span class="text-white">Real-time Insights</span>
                  </div>
                </div>
            </div>
          </div>

          <!-- Right Side - Auth Form -->
          <div class="w-full lg:w-1/2 flex items-center justify-center">
            <div class="w-full max-w-md">
              <div class="authentication-wrapper authentication-basic">
                <div class="authentication-inner py-6">
                  <!-- Auth Card -->
                  <div class="auth-card">
                    <div class="auth-card-body">
                      <!-- Logo for Mobile -->
                      <div class="app-brand flex justify-center mb-6 lg:hidden">
                        <a href="#" class="app-brand-link">
                          <span class="app-brand-logo">
                            <div class="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                              <span class="text-white font-bold text-sm">AS</span>
                            </div>
                          </span>
                          <span class="app-brand-text font-bold ml-2">AdSellers</span>
                        </a>
                      </div>

                      <!-- Router View for Auth Pages -->
                      <router-view v-slot="{ Component, route }">
                        <transition
                          :name="route.meta.transition || 'fade'"
                          mode="out-in"
                          appear
                        >
                          <component :is="Component" :key="route.path" />
                        </transition>
                      </router-view>

                      <!-- Footer Links -->
                      <div class="auth-footer mt-4 text-center">
                        <div class="auth-links">
                          <router-link to="/auth/login" class="auth-link mr-3">
                            Sign In
                          </router-link>
                          <router-link to="/auth/register" class="auth-link mr-3">
                            Sign Up
                          </router-link>
                          <router-link to="/auth/forgot-password" class="auth-link">
                            Forgot Password?
                          </router-link>
                        </div>
                        <div class="auth-copyright mt-3">
                          <small class="text-gray-500">
                            © {{ currentYear }} AdSellers. All rights reserved.
                          </small>
                        </div>
                      </div>
                    </div>
                  </div>
                  <!-- /Auth Card -->
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading Overlay -->
    <div v-if="isLoading" class="auth-loading-overlay">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
// import { useAppStore } from '@/stores/app' // Commented out until stores are implemented

// Stores (commented out until implemented)
// const appStore = useAppStore()

// Computed
const isLoading = computed(() => false) // Temporary until store is implemented
const currentYear = computed(() => new Date().getFullYear())

// Lifecycle
onMounted(() => {
  // Set page theme for auth pages
  document.body.classList.add('auth-page')
})

onUnmounted(() => {
  document.body.classList.remove('auth-page')
})
</script>

<style lang="scss" scoped>
// Import Vuxy auth page styles (commented out - using Tailwind CSS)
// @import '@/assets/scss/vuxy/pages/page-auth';

.auth-layout {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
}

.auth-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 50%;
  height: 100%;
  background: linear-gradient(135deg, #3b82f6 0%, #1e40af 100%);
  z-index: 1;

  @media (max-width: 991.98px) {
    width: 100%;
    opacity: 0.1;
  }

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image: 
      radial-gradient(circle at 20% 50%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
      radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
      radial-gradient(circle at 40% 80%, rgba(255, 255, 255, 0.1) 0%, transparent 50%);
  }
}

.auth-background-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.2);
}

.auth-content {
  position: relative;
  z-index: 2;
  min-height: 100vh;
}

.auth-branding {
  max-width: 400px;
  padding: 2rem;
}

.auth-title {
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.2;
}

.auth-subtitle {
  font-size: 1.125rem;
  line-height: 1.6;
}

.feature-item {
  font-size: 1rem;
  
  i {
    font-size: 1.125rem;
  }
}

// Vuxy authentication wrapper styling
.authentication-wrapper {
  display: flex;
  flex-basis: 100%;
  min-height: 100vh;
  width: 100%;
}

.authentication-inner {
  width: 100%;
  max-width: 400px;
  margin: auto;
}

// Card styling for AdSellers branding (Tailwind compatible)
.auth-card {
  border: 0;
  box-shadow: 0 0.25rem 1rem rgba(161, 172, 184, 0.45);
  background: white;
  border-radius: 0.5rem;
  
  .auth-card-body {
    padding: 2rem;
  }
}

// App brand styling for AdSellers
.app-brand {
  display: flex;
  align-items: center;
  
  .app-brand-link {
    display: flex;
    align-items: center;
    text-decoration: none;
    
    .app-brand-text {
      color: #3b82f6;
      font-size: 1.25rem;
    }
  }
}

.auth-links {
  .auth-link {
    color: #6c757d;
    text-decoration: none;
    font-size: 0.875rem;
    transition: color 0.2s ease;

    &:hover {
      color: #3b82f6;
      text-decoration: none;
    }

    &.router-link-active {
      color: #3b82f6;
      font-weight: 500;
    }
  }
}

.auth-loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;

  .spinner-border {
    width: 3rem;
    height: 3rem;
  }
}

// Transitions
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-left-enter-active,
.slide-left-leave-active {
  transition: all 0.3s ease;
}

.slide-left-enter-from {
  transform: translateX(30px);
  opacity: 0;
}

.slide-left-leave-to {
  transform: translateX(-30px);
  opacity: 0;
}

// Dark theme support
:global(.theme-dark) {
  .auth-card {
    background: #1f2937;
    border-color: rgba(255, 255, 255, 0.1);
    color: #fff;
  }

  .auth-links .auth-link {
    color: #a8aaae;

    &:hover,
    &.router-link-active {
      color: #3b82f6;
    }
  }
  
  .app-brand .app-brand-text {
    color: #3b82f6;
  }
}

// Mobile responsive
@media (max-width: 575.98px) {
  .authentication-inner {
    padding: 1rem;
  }

  .auth-card .auth-card-body {
    padding: 1.5rem;
  }

  .auth-title {
    font-size: 2rem;
  }
}
</style>
