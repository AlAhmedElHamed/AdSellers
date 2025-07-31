<template>
  <div class="i18n-theme-example">
    <div class="card">
      <div class="card-header d-flex justify-content-between align-items-center">
        <h5 class="card-title mb-0">{{ $t('common.example_component') }}</h5>
        <div class="d-flex gap-2">
          <LanguageSwitcher />
          <ThemeSwitcher />
        </div>
      </div>
      
      <div class="card-body">
        <!-- Basic Translation Examples -->
        <div class="mb-4">
          <h6>{{ $t('common.basic_translations') }}</h6>
          <div class="row">
            <div class="col-md-6">
              <div class="list-group">
                <div class="list-group-item">
                  <strong>{{ $t('navigation.dashboard') }}</strong>
                  <small class="text-muted d-block">{{ $t('common.navigation_item') }}</small>
                </div>
                <div class="list-group-item">
                  <strong>{{ $t('campaigns.create') }}</strong>
                  <small class="text-muted d-block">{{ $t('common.action_button') }}</small>
                </div>
                <div class="list-group-item">
                  <strong>{{ $t('support.tickets') }}</strong>
                  <small class="text-muted d-block">{{ $t('common.feature_name') }}</small>
                </div>
              </div>
            </div>
            
            <div class="col-md-6">
              <div class="alert alert-info">
                <h6>{{ $t('common.current_language') }}</h6>
                <p class="mb-1">
                  <strong>{{ $t('common.locale') }}:</strong> {{ currentLocale }}
                </p>
                <p class="mb-1">
                  <strong>{{ $t('common.direction') }}:</strong> {{ currentDirection }}
                </p>
                <p class="mb-0">
                  <strong>{{ $t('common.font_family') }}:</strong> {{ currentFontFamily }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Dynamic Translation Examples -->
        <div class="mb-4">
          <h6>{{ $t('common.dynamic_translations') }}</h6>
          <div class="row">
            <div class="col-md-6">
              <div class="form-group mb-3">
                <label class="form-label">{{ $t('campaigns.name') }}</label>
                <input 
                  type="text" 
                  class="form-control" 
                  :placeholder="$t('campaigns.name')"
                  v-model="campaignName"
                >
              </div>
              
              <div class="form-group mb-3">
                <label class="form-label">{{ $t('campaigns.status') }}</label>
                <select class="form-select" v-model="campaignStatus">
                  <option value="">{{ $t('common.select') }}</option>
                  <option value="active">{{ $t('campaigns.active') }}</option>
                  <option value="paused">{{ $t('campaigns.paused') }}</option>
                  <option value="completed">{{ $t('campaigns.completed') }}</option>
                </select>
              </div>
            </div>
            
            <div class="col-md-6">
              <div class="alert alert-success" v-if="campaignName">
                <h6>{{ $t('common.preview') }}</h6>
                <p class="mb-1">
                  <strong>{{ $t('campaigns.name') }}:</strong> {{ campaignName }}
                </p>
                <p class="mb-0" v-if="campaignStatus">
                  <strong>{{ $t('campaigns.status') }}:</strong> {{ $t(`campaigns.${campaignStatus}`) }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Pluralization Examples -->
        <div class="mb-4">
          <h6>{{ $t('common.pluralization_examples') }}</h6>
          <div class="row">
            <div class="col-md-6">
              <div class="form-group mb-3">
                <label class="form-label">{{ $t('common.count') }}</label>
                <input 
                  type="number" 
                  class="form-control" 
                  v-model.number="itemCount"
                  min="0"
                  max="100"
                >
              </div>
            </div>
            
            <div class="col-md-6">
              <div class="alert alert-primary">
                <p class="mb-1">
                  {{ $t('messages.items_count', { count: itemCount }) }}
                </p>
                <p class="mb-0">
                  {{ $t('messages.campaigns_found', { count: itemCount }) }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Date and Number Formatting -->
        <div class="mb-4">
          <h6>{{ $t('common.formatting_examples') }}</h6>
          <div class="row">
            <div class="col-md-6">
              <div class="list-group">
                <div class="list-group-item">
                  <strong>{{ $t('common.current_date') }}:</strong>
                  <span class="float-end">{{ formatDate(new Date()) }}</span>
                </div>
                <div class="list-group-item">
                  <strong>{{ $t('common.currency') }}:</strong>
                  <span class="float-end">{{ formatCurrency(1234.56) }}</span>
                </div>
                <div class="list-group-item">
                  <strong>{{ $t('common.percentage') }}:</strong>
                  <span class="float-end">{{ formatPercentage(0.1234) }}</span>
                </div>
              </div>
            </div>
            
            <div class="col-md-6">
              <div class="alert alert-warning">
                <h6>{{ $t('common.note') }}</h6>
                <p class="mb-0">
                  {{ $t('messages.formatting_note') }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Theme Examples -->
        <div class="mb-4">
          <h6>{{ $t('common.theme_examples') }}</h6>
          <div class="row">
            <div class="col-md-12">
              <div class="d-flex gap-2 mb-3">
                <button class="btn btn-primary">{{ $t('common.primary_button') }}</button>
                <button class="btn btn-secondary">{{ $t('common.secondary_button') }}</button>
                <button class="btn btn-success">{{ $t('common.success_button') }}</button>
                <button class="btn btn-warning">{{ $t('common.warning_button') }}</button>
                <button class="btn btn-danger">{{ $t('common.danger_button') }}</button>
              </div>
              
              <div class="progress mb-3">
                <div 
                  class="progress-bar" 
                  role="progressbar" 
                  :style="{ width: '75%' }"
                  :aria-valuenow="75"
                  aria-valuemin="0" 
                  aria-valuemax="100"
                >
                  75%
                </div>
              </div>
              
              <div class="alert alert-info">
                <strong>{{ $t('common.theme_info') }}:</strong>
                {{ $t('messages.theme_changes_note') }}
              </div>
            </div>
          </div>
        </div>

        <!-- RTL Layout Examples -->
        <div class="mb-4" v-if="isRTL">
          <h6>{{ $t('common.rtl_examples') }}</h6>
          <div class="row">
            <div class="col-md-6">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span>{{ $t('common.text_alignment') }}</span>
                <i class="bx bx-left-arrow-alt"></i>
              </div>
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span>{{ $t('common.icon_position') }}</span>
                <i class="bx bx-star"></i>
              </div>
            </div>
            
            <div class="col-md-6">
              <div class="alert alert-success">
                <p class="mb-0">
                  {{ $t('messages.rtl_support_note') }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="d-flex gap-2 justify-content-end">
          <button 
            class="btn btn-outline-secondary"
            @click="resetForm"
          >
            {{ $t('common.reset') }}
          </button>
          <button 
            class="btn btn-primary"
            @click="showSuccessMessage"
          >
            {{ $t('common.test_translation') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useTheme } from '@/plugins/theme'
import { useNotificationStore } from '@/stores/notifications'
import LanguageSwitcher from '@/components/ui/LanguageSwitcher.vue'
import ThemeSwitcher from '@/components/ui/ThemeSwitcher.vue'

// Composables
const { t, locale } = useI18n()
const { currentTheme } = useTheme()
const notificationStore = useNotificationStore()

// Reactive data
const campaignName = ref('')
const campaignStatus = ref('')
const itemCount = ref(5)

// Computed properties
const currentLocale = computed(() => locale.value)
const currentDirection = computed(() => locale.value === 'ar' ? 'RTL' : 'LTR')
const currentFontFamily = computed(() => currentTheme.value.fontFamily)
const isRTL = computed(() => locale.value === 'ar')

// Methods
const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat(locale.value, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date)
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat(locale.value, {
    style: 'currency',
    currency: locale.value === 'ar' ? 'EGP' : 'USD'
  }).format(amount)
}

const formatPercentage = (value: number) => {
  return new Intl.NumberFormat(locale.value, {
    style: 'percent',
    minimumFractionDigits: 2
  }).format(value)
}

const resetForm = () => {
  campaignName.value = ''
  campaignStatus.value = ''
  itemCount.value = 5
  
  notificationStore.showSuccess(t('messages.form_reset'))
}

const showSuccessMessage = () => {
  notificationStore.showSuccess(
    t('messages.translation_test_success', {
      locale: currentLocale.value,
      direction: currentDirection.value
    })
  )
}
</script>

<style lang="scss" scoped>
.i18n-theme-example {
  .card {
    box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
    border: 1px solid rgba(0, 0, 0, 0.125);
    
    .card-header {
      background-color: var(--bs-light);
      border-bottom: 1px solid rgba(0, 0, 0, 0.125);
    }
  }
  
  .list-group-item {
    border: 1px solid rgba(0, 0, 0, 0.125);
    
    &:not(:last-child) {
      border-bottom: none;
    }
  }
  
  .progress {
    height: 1rem;
    
    .progress-bar {
      background-color: var(--bs-primary);
    }
  }
  
  .btn {
    transition: all 0.15s ease-in-out;
    
    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 0.25rem 0.5rem rgba(0, 0, 0, 0.1);
    }
  }
  
  // RTL specific styles
  [dir="rtl"] & {
    .float-end {
      float: right !important;
    }
    
    .d-flex {
      &.justify-content-end {
        justify-content: flex-start !important;
      }
      
      &.justify-content-between {
        .bx {
          order: -1;
        }
      }
    }
  }
}

// Theme-specific styles
:root {
  &[data-theme="dark"] {
    .i18n-theme-example {
      .card {
        background-color: var(--bs-dark);
        border-color: var(--bs-secondary);
        color: var(--bs-light);
        
        .card-header {
          background-color: var(--bs-secondary);
          border-bottom-color: var(--bs-secondary);
        }
      }
      
      .list-group-item {
        background-color: var(--bs-dark);
        border-color: var(--bs-secondary);
        color: var(--bs-light);
      }
      
      .form-control,
      .form-select {
        background-color: var(--bs-dark);
        border-color: var(--bs-secondary);
        color: var(--bs-light);
        
        &:focus {
          background-color: var(--bs-dark);
          border-color: var(--bs-primary);
          color: var(--bs-light);
        }
      }
    }
  }
}
</style>


