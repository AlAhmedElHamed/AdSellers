<template>
  <div class="not-found-wrapper">
    <div class="container-fluid">
      <div class="row justify-content-center">
        <div class="col-lg-6 col-md-8">
          <div class="text-center">
            <!-- Error Icon -->
            <div class="error-icon mb-4">
              <div class="icon-circle">
                <i class="ti ti-file-x"></i>
              </div>
            </div>
            
            <!-- Error Content -->
            <div class="error-content">
              <h1 class="error-code mb-3">404</h1>
              <h2 class="error-title mb-3">Page Not Found</h2>
              <p class="error-description mb-4">
                The page you're looking for doesn't exist. It might have been moved, deleted, or you entered the wrong URL.
              </p>
              
              <!-- Action Buttons -->
              <div class="error-actions">
                <router-link to="/dashboard" class="btn btn-primary me-3">
                  <i class="ti ti-home me-2"></i>
                  Go to Dashboard
                </router-link>
                <button @click="$router.go(-1)" class="btn btn-outline-secondary">
                  <i class="ti ti-arrow-left me-2"></i>
                  Go Back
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
// 404 Not Found component
</script>

<style lang="scss" scoped>
.not-found-wrapper {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  background: linear-gradient(135deg, var(--bs-primary-bg-subtle) 0%, var(--bs-secondary-bg-subtle) 100%);
}

.error-icon {
  .icon-circle {
    width: 120px;
    height: 120px;
    background: var(--bs-light);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto;
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
    
    i {
      font-size: 3rem;
      color: var(--bs-secondary);
    }
  }
}

.error-content {
  .error-code {
    font-size: 6rem;
    font-weight: 700;
    color: var(--bs-heading-color);
    line-height: 1;
    margin-bottom: 1rem;
  }
  
  .error-title {
    font-size: 2rem;
    font-weight: 600;
    color: var(--bs-heading-color);
    margin-bottom: 1rem;
  }
  
  .error-description {
    font-size: 1.1rem;
    color: var(--bs-body-color);
    opacity: 0.8;
    max-width: 400px;
    margin: 0 auto 2rem;
    line-height: 1.6;
  }
}

.error-actions {
  .btn {
    padding: 0.75rem 1.5rem;
    font-weight: 500;
    border-radius: var(--bs-border-radius-lg);
    transition: all 0.3s ease;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
  }
}

// Responsive adjustments
@media (max-width: 767.98px) {
  .error-content {
    .error-code {
      font-size: 4rem;
    }
    
    .error-title {
      font-size: 1.5rem;
    }
    
    .error-description {
      font-size: 1rem;
    }
  }
  
  .error-actions {
    .btn {
      display: block;
      width: 100%;
      margin-bottom: 0.75rem;
      
      &:last-child {
        margin-bottom: 0;
      }
    }
  }
}

// Dark theme support
:global(.theme-dark) {
  .not-found-wrapper {
    background: linear-gradient(135deg, var(--bs-dark) 0%, var(--bs-gray-900) 100%);
  }
  
  .error-icon .icon-circle {
    background: var(--bs-gray-800);
    
    i {
      color: var(--bs-light);
    }
  }
}
</style>


