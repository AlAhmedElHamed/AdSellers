<template>
  <div class="profile-preferences">
    <div class="card">
      <div class="card-header">
        <h5 class="card-title mb-0">
          <i class="ti ti-settings me-2"></i>
          User Preferences
        </h5>
      </div>
      <div class="card-body">
        <form @submit.prevent="handleSubmit" class="preferences-form">
          <!-- Appearance Settings -->
          <div class="preference-section mb-4">
            <h6 class="section-title">Appearance</h6>
            <p class="section-description text-muted">
              Customize the look and feel of your dashboard
            </p>
            
            <div class="row">
              <div class="col-md-6 mb-3">
                <CoreUIFormSelect
                  v-model="form.appearance.theme"
                  label="Theme"
                  icon="ti ti-palette"
                  :options="[
                    { value: 'light', label: 'Light' },
                    { value: 'dark', label: 'Dark' },
                    { value: 'auto', label: 'Auto (System)' }
                  ]"
                  :disabled="isLoading"
                />
              </div>
              
              <div class="col-md-6 mb-3">
                <CoreUIFormSelect
                  v-model="form.appearance.sidebarStyle"
                  label="Sidebar Style"
                  icon="ti ti-layout-sidebar"
                  :options="[
                    { value: 'expanded', label: 'Always Expanded' },
                    { value: 'collapsed', label: 'Always Collapsed' },
                    { value: 'auto', label: 'Auto Collapse' }
                  ]"
                  :disabled="isLoading"
                />
              </div>
            </div>
            
            <div class="row">
              <div class="col-md-6 mb-3">
                <CoreUIFormInput
                  v-model="form.appearance.primaryColor"
                  type="color"
                  label="Primary Color"
                  icon="ti ti-color-swatch"
                  :disabled="isLoading"
                />
                <div class="color-presets mt-2">
                  <CoreUIFormButton
                    v-for="color in colorPresets"
                    :key="color"
                    variant="outline-secondary"
                    size="small"
                    :style="{ backgroundColor: color, borderColor: color }"
                    @click="form.appearance.primaryColor = color"
                    :disabled="isLoading"
                    class="color-preset-btn"
                  />
                </div>
              </div>
              
              <div class="col-md-6 mb-3">
                <CoreUIFormSelect
                  v-model="form.appearance.fontSize"
                  label="Font Size"
                  icon="ti ti-typography"
                  :options="[
                    { value: 'small', label: 'Small' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'large', label: 'Large' }
                  ]"
                  :disabled="isLoading"
                />
              </div>
            </div>
          </div>

          <!-- Dashboard Settings -->
          <div class="preference-section mb-4">
            <h6 class="section-title">Dashboard</h6>
            <p class="section-description text-muted">
              Configure your dashboard layout and default views
            </p>
            
            <div class="row">
              <div class="col-md-6 mb-3">
                <CoreUIFormSelect
                  v-model="form.dashboard.defaultView"
                  label="Default View"
                  icon="ti ti-dashboard"
                  :options="[
                    { value: 'overview', label: 'Overview' },
                    { value: 'campaigns', label: 'Campaigns' },
                    { value: 'leads', label: 'Leads' },
                    { value: 'analytics', label: 'Analytics' }
                  ]"
                  :disabled="isLoading"
                />
              </div>
              
              <div class="col-md-6 mb-3">
                <CoreUIFormSelect
                  v-model="form.dashboard.refreshInterval"
                  label="Auto Refresh"
                  icon="ti ti-refresh"
                  :options="[
                    { value: '0', label: 'Disabled' },
                    { value: '30', label: '30 seconds' },
                    { value: '60', label: '1 minute' },
                    { value: '300', label: '5 minutes' },
                    { value: '900', label: '15 minutes' }
                  ]"
                  :disabled="isLoading"
                />
              </div>
            </div>
            
            <div class="dashboard-widgets mb-3">
              <label class="form-label">Dashboard Widgets</label>
              <div class="widget-options">
                <div class="widget-item">
                  <CoreUIFormCheckbox
                    v-model="form.dashboard.widgets.campaigns"
                    label="Campaign Performance"
                    help="Show campaign metrics and performance data"
                    :disabled="isLoading"
                  />
                </div>
                
                <div class="widget-item">
                  <CoreUIFormCheckbox
                    v-model="form.dashboard.widgets.leads"
                    label="Recent Leads"
                    help="Display latest lead generation activity"
                    :disabled="isLoading"
                  />
                </div>
                
                <div class="widget-item">
                  <CoreUIFormCheckbox
                    v-model="form.dashboard.widgets.analytics"
                    label="Analytics Overview"
                    help="Show key analytics and insights"
                    :disabled="isLoading"
                  />
                </div>
                
                <div class="widget-item">
                  <CoreUIFormCheckbox
                    v-model="form.dashboard.widgets.team"
                    label="Team Activity"
                    help="Display team member activities and updates"
                    :disabled="isLoading"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Data & Privacy Settings -->
          <div class="preference-section mb-4">
            <h6 class="section-title">Data & Privacy</h6>
            <p class="section-description text-muted">
              Control how your data is collected and used
            </p>
            
            <div class="privacy-options">
              <div class="privacy-item">
                <CoreUIFormCheckbox
                  v-model="form.privacy.analytics"
                  label="Usage Analytics"
                  help="Help improve AdSellers by sharing anonymous usage data"
                  :disabled="isLoading"
                  switch
                />
              </div>
              
              <div class="privacy-item">
                <CoreUIFormCheckbox
                  v-model="form.privacy.crashReports"
                  label="Crash Reports"
                  help="Automatically send crash reports to help fix bugs"
                  :disabled="isLoading"
                  switch
                />
              </div>
              
              <div class="privacy-item">
                <CoreUIFormCheckbox
                  v-model="form.privacy.dataSharing"
                  label="Data Sharing"
                  help="Allow sharing aggregated data with partners for insights"
                  :disabled="isLoading"
                  switch
                />
              </div>
            </div>
          </div>

          <!-- Language & Region -->
          <div class="preference-section mb-4">
            <h6 class="section-title">Language & Region</h6>
            <p class="section-description text-muted">
              Set your language and regional preferences
            </p>
            
            <div class="row">
              <div class="col-md-6 mb-3">
                <CoreUIFormSelect
                  v-model="form.localization.language"
                  label="Language"
                  icon="ti ti-language"
                  :options="[
                    { value: 'en', label: 'English' },
                    { value: 'es', label: 'Español' },
                    { value: 'fr', label: 'Français' },
                    { value: 'de', label: 'Deutsch' },
                    { value: 'it', label: 'Italiano' },
                    { value: 'pt', label: 'Português' },
                    { value: 'zh', label: '中文' },
                    { value: 'ja', label: '日本語' }
                  ]"
                  :disabled="isLoading"
                />
              </div>
              
              <div class="col-md-6 mb-3">
                <CoreUIFormSelect
                  v-model="form.localization.currency"
                  label="Currency"
                  icon="ti ti-currency-dollar"
                  :options="[
                    { value: 'USD', label: 'USD - US Dollar' },
                    { value: 'EUR', label: 'EUR - Euro' },
                    { value: 'GBP', label: 'GBP - British Pound' },
                    { value: 'JPY', label: 'JPY - Japanese Yen' },
                    { value: 'CAD', label: 'CAD - Canadian Dollar' },
                    { value: 'AUD', label: 'AUD - Australian Dollar' }
                  ]"
                  :disabled="isLoading"
                />
              </div>
            </div>
            
            <div class="row">
              <div class="col-md-6 mb-3">
                <label for="dateFormat" class="form-label">Date Format</label>
                <select
                  id="dateFormat"
                  v-model="form.localization.dateFormat"
                  class="form-select"
                  :disabled="isLoading"
                >
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  <option value="DD MMM YYYY">DD MMM YYYY</option>
                </select>
              </div>
              
              <div class="col-md-6 mb-3">
                <label for="timeFormat" class="form-label">Time Format</label>
                <select
                  id="timeFormat"
                  v-model="form.localization.timeFormat"
                  class="form-select"
                  :disabled="isLoading"
                >
                  <option value="12">12-hour (AM/PM)</option>
                  <option value="24">24-hour</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Advanced Settings -->
          <div class="preference-section mb-4">
            <h6 class="section-title">Advanced</h6>
            <p class="section-description text-muted">
              Advanced configuration options
            </p>
            
            <div class="advanced-options">
              <div class="form-check form-switch">
                <input
                  id="betaFeatures"
                  v-model="form.advanced.betaFeatures"
                  class="form-check-input"
                  type="checkbox"
                  :disabled="isLoading"
                />
                <label class="form-check-label" for="betaFeatures">
                  <div class="option-title">Beta Features</div>
                  <div class="option-description">Enable experimental features and early access</div>
                </label>
              </div>
              
              <div class="form-check form-switch">
                <input
                  id="developerMode"
                  v-model="form.advanced.developerMode"
                  class="form-check-input"
                  type="checkbox"
                  :disabled="isLoading"
                />
                <label class="form-check-label" for="developerMode">
                  <div class="option-title">Developer Mode</div>
                  <div class="option-description">Show additional debugging information and tools</div>
                </label>
              </div>
              
              <div class="form-check form-switch">
                <input
                  id="keyboardShortcuts"
                  v-model="form.advanced.keyboardShortcuts"
                  class="form-check-input"
                  type="checkbox"
                  :disabled="isLoading"
                />
                <label class="form-check-label" for="keyboardShortcuts">
                  <div class="option-title">Keyboard Shortcuts</div>
                  <div class="option-description">Enable keyboard shortcuts for faster navigation</div>
                </label>
              </div>
            </div>
          </div>

          <!-- Submit Button -->
          <div class="d-flex justify-content-end">
            <button
              type="button"
              class="btn btn-outline-secondary me-2"
              @click="resetForm"
              :disabled="isLoading"
            >
              Reset to Defaults
            </button>
            <button
              type="submit"
              class="btn btn-primary"
              :disabled="isLoading || !hasChanges"
            >
              <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              {{ isLoading ? 'Saving...' : 'Save Preferences' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import CoreUIFormInput from '@/components/coreui/CoreUIFormInput.vue'
import CoreUIFormSelect from '@/components/coreui/CoreUIFormSelect.vue'
import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue'
import CoreUIFormCheckbox from '@/components/coreui/CoreUIFormCheckbox.vue'

// Types
interface User {
  id: string
  name: string
  email: string
  phone?: string
}

// Props
interface Props {
  user: User | null
  isLoading: boolean
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  update: [preferences: any]
}>()

// State
const form = reactive({
  appearance: {
    theme: 'light',
    sidebarStyle: 'expanded',
    primaryColor: '#007bff',
    fontSize: 'medium'
  },
  dashboard: {
    defaultView: 'overview',
    refreshInterval: 300,
    widgets: {
      campaigns: true,
      leads: true,
      analytics: true,
      team: false
    }
  },
  privacy: {
    analytics: true,
    crashReports: true,
    dataSharing: false
  },
  localization: {
    language: 'en',
    currency: 'USD',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12'
  },
  advanced: {
    betaFeatures: false,
    developerMode: false,
    keyboardShortcuts: true
  }
})

const originalForm = ref({})

const colorPresets = [
  '#007bff', '#6f42c1', '#e83e8c', '#dc3545',
  '#fd7e14', '#ffc107', '#28a745', '#20c997',
  '#17a2b8', '#6c757d', '#343a40'
]

// Computed
const hasChanges = computed(() => {
  return JSON.stringify(form) !== JSON.stringify(originalForm.value)
})

// Methods
const initializeForm = () => {
  // In a real app, this would load from user preferences
  const defaultPreferences = {
    appearance: {
      theme: 'light',
      sidebarStyle: 'expanded',
      primaryColor: '#007bff',
      fontSize: 'medium'
    },
    dashboard: {
      defaultView: 'overview',
      refreshInterval: 300,
      widgets: {
        campaigns: true,
        leads: true,
        analytics: true,
        team: false
      }
    },
    privacy: {
      analytics: true,
      crashReports: true,
      dataSharing: false
    },
    localization: {
      language: 'en',
      currency: 'USD',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12'
    },
    advanced: {
      betaFeatures: false,
      developerMode: false,
      keyboardShortcuts: true
    }
  }
  
  Object.assign(form, defaultPreferences)
  originalForm.value = JSON.parse(JSON.stringify(form))
}

const resetForm = () => {
  initializeForm()
}

const handleSubmit = async () => {
  emit('update', form)
  originalForm.value = JSON.parse(JSON.stringify(form))
}

// Initialize
onMounted(() => {
  initializeForm()
})
</script>

<style lang="scss" scoped>
.profile-preferences {
  .card-header {
    background: #f8f9fa;
    border-bottom: 1px solid #e9ecef;
    
    .card-title {
      font-size: 1.125rem;
      font-weight: 600;
      color: #495057;
    }
  }
}

.preference-section {
  border-bottom: 1px solid #e9ecef;
  padding-bottom: 1.5rem;
  
  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
  
  .section-title {
    font-size: 1rem;
    font-weight: 600;
    color: #495057;
    margin-bottom: 0.5rem;
  }
  
  .section-description {
    font-size: 0.875rem;
    margin-bottom: 1rem;
  }
}

.color-picker-wrapper {
  .form-control-color {
    width: 100%;
    height: 38px;
    border-radius: 0.375rem;
  }
  
  .color-presets {
    display: flex;
    gap: 0.5rem;
    margin-top: 0.5rem;
    
    .color-preset {
      width: 24px;
      height: 24px;
      border: 2px solid #e9ecef;
      border-radius: 50%;
      cursor: pointer;
      transition: all 0.2s;
      
      &:hover {
        transform: scale(1.1);
        border-color: #007bff;
      }
    }
  }
}

.widget-options,
.privacy-options,
.advanced-options {
  .form-check {
    padding: 0.75rem;
    border: 1px solid #e9ecef;
    border-radius: 0.5rem;
    margin-bottom: 0.75rem;
    transition: border-color 0.2s;
    
    &:hover {
      border-color: #007bff;
    }
    
    &:last-child {
      margin-bottom: 0;
    }
    
    .form-check-label {
      cursor: pointer;
      width: 100%;
      
      .option-title {
        font-weight: 500;
        color: #495057;
        margin-bottom: 0.25rem;
      }
      
      .option-description {
        font-size: 0.875rem;
        color: #6c757d;
        line-height: 1.4;
      }
    }
  }
}

// Dark theme support
:global(.theme-dark) {
  .profile-preferences {
    .card-header {
      background: #404040;
      border-color: #555;
      
      .card-title {
        color: #fff;
      }
    }
  }
  
  .preference-section {
    border-color: #555;
    
    .section-title {
      color: #fff;
    }
  }
  
  .color-picker-wrapper .color-presets .color-preset {
    border-color: #555;
  }
  
  .widget-options,
  .privacy-options,
  .advanced-options {
    .form-check {
      background: #404040;
      border-color: #555;
      
      &:hover {
        border-color: #007bff;
      }
      
      .option-title {
        color: #fff;
      }
    }
  }
}

// Responsive adjustments
@media (max-width: 575.98px) {
  .widget-options,
  .privacy-options,
  .advanced-options {
    .form-check {
      padding: 0.5rem;
      
      .option-title {
        font-size: 0.9rem;
      }
      
      .option-description {
        font-size: 0.8rem;
      }
    }
  }
  
  .color-picker-wrapper .color-presets {
    justify-content: center;
    
    .color-preset {
      width: 20px;
      height: 20px;
    }
  }
}
</style>


