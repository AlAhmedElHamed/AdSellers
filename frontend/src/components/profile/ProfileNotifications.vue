<template>
  <div class="profile-notifications">
    <div class="card">
      <div class="card-header">
        <h5 class="card-title mb-0">
          <i class="ti ti-bell me-2"></i>
          Notification Preferences
        </h5>
      </div>
      <div class="card-body">
        <form @submit.prevent="handleSubmit" class="notifications-form">
          <!-- Email Notifications -->
          <div class="notification-section mb-4">
            <h6 class="section-title">Email Notifications</h6>
            <p class="section-description text-muted">
              Choose which email notifications you'd like to receive
            </p>
            
            <div class="notification-options">
              <div class="notification-item">
                <CoreUIFormCheckbox
                  v-model="form.email.campaigns"
                  label="Campaign Updates"
                  help="Get notified about campaign performance and status changes"
                  :disabled="isLoading"
                  switch
                />
              </div>

              <div class="notification-item">
                <CoreUIFormCheckbox
                  v-model="form.email.leads"
                  label="New Leads"
                  help="Receive notifications when new leads are generated"
                  :disabled="isLoading"
                  switch
                />
              </div>

              <div class="notification-item">
                <CoreUIFormCheckbox
                  v-model="form.email.team"
                  label="Team Activity"
                  help="Get updates about team member activities and invitations"
                  :disabled="isLoading"
                  switch
                />
              </div>

              <div class="notification-item">
                <CoreUIFormCheckbox
                  v-model="form.email.security"
                  label="Security Alerts"
                  help="Important security notifications and login alerts"
                  :disabled="isLoading"
                  switch
                />
              </div>

              <div class="notification-item">
                <CoreUIFormCheckbox
                  v-model="form.email.marketing"
                  label="Marketing Updates"
                  help="Product updates, tips, and promotional content"
                  :disabled="isLoading"
                  switch
                />
              </div>
            </div>
          </div>

          <!-- Push Notifications -->
          <div class="notification-section mb-4">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h6 class="section-title mb-1">Push Notifications</h6>
                <p class="section-description text-muted mb-0">
                  Real-time notifications in your browser
                </p>
              </div>
              <CoreUIFormButton
                v-if="!pushPermissionGranted"
                variant="primary"
                size="small"
                @click="requestPushPermission"
                :disabled="isLoading"
                icon="ti ti-bell-plus"
              >
                Enable Push
              </CoreUIFormButton>
              <span v-else class="badge bg-success">Enabled</span>
            </div>
            
            <div v-if="pushPermissionGranted" class="notification-options">
              <div class="notification-item">
                <CoreUIFormCheckbox
                  v-model="form.push.campaigns"
                  label="Campaign Alerts"
                  help="Instant notifications for important campaign events"
                  :disabled="isLoading"
                  switch
                />
                <div class="form-check form-switch">
                  <input
                    id="pushCampaigns"
                    v-model="form.push.campaigns"
                    class="form-check-input"
                    type="checkbox"
                    :disabled="isLoading"
                  />
                  <label class="form-check-label" for="pushCampaigns">
                    <div class="option-title">Campaign Alerts</div>
                    <div class="option-description">Instant notifications for important campaign events</div>
                  </label>
                </div>
              </div>

              <div class="notification-item">
                <div class="form-check form-switch">
                  <input
                    id="pushLeads"
                    v-model="form.push.leads"
                    class="form-check-input"
                    type="checkbox"
                    :disabled="isLoading"
                  />
                  <label class="form-check-label" for="pushLeads">
                    <div class="option-title">Lead Notifications</div>
                    <div class="option-description">Get notified immediately when new leads arrive</div>
                  </label>
                </div>
              </div>

              <div class="notification-item">
                <div class="form-check form-switch">
                  <input
                    id="pushTeam"
                    v-model="form.push.team"
                    class="form-check-input"
                    type="checkbox"
                    :disabled="isLoading"
                  />
                  <label class="form-check-label" for="pushTeam">
                    <div class="option-title">Team Messages</div>
                    <div class="option-description">Real-time team collaboration notifications</div>
                  </label>
                </div>
              </div>
            </div>
            
            <div v-else class="alert alert-info" role="alert">
              <i class="ti ti-info-circle me-2"></i>
              Enable push notifications to receive real-time alerts in your browser.
            </div>
          </div>

          <!-- SMS Notifications -->
          <div class="notification-section mb-4">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h6 class="section-title mb-1">SMS Notifications</h6>
                <p class="section-description text-muted mb-0">
                  Text message notifications to your phone
                </p>
              </div>
              <span v-if="user?.phone" class="badge bg-success">{{ maskedPhone }}</span>
              <CoreUIFormButton
                v-else
                variant="outline-primary"
                size="small"
                @click="$router.push('/profile?tab=general')"
                icon="ti ti-phone-plus"
              >
                Add Phone
              </CoreUIFormButton>
            </div>
            
            <div v-if="user?.phone" class="notification-options">
              <div class="notification-item">
                <div class="form-check form-switch">
                  <input
                    id="smsCritical"
                    v-model="form.sms.critical"
                    class="form-check-input"
                    type="checkbox"
                    :disabled="isLoading"
                  />
                  <label class="form-check-label" for="smsCritical">
                    <div class="option-title">Critical Alerts</div>
                    <div class="option-description">Important security and system notifications only</div>
                  </label>
                </div>
              </div>

              <div class="notification-item">
                <div class="form-check form-switch">
                  <input
                    id="smsLeads"
                    v-model="form.sms.leads"
                    class="form-check-input"
                    type="checkbox"
                    :disabled="isLoading"
                  />
                  <label class="form-check-label" for="smsLeads">
                    <div class="option-title">High-Value Leads</div>
                    <div class="option-description">SMS alerts for leads above your set threshold</div>
                  </label>
                </div>
              </div>
            </div>
            
            <div v-else class="alert alert-warning" role="alert">
              <i class="ri-information-line me-2"></i>
              Add a phone number to your profile to enable SMS notifications.
            </div>
          </div>

          <!-- Notification Frequency -->
          <div class="notification-section mb-4">
            <h6 class="section-title">Notification Frequency</h6>
            <p class="section-description text-muted">
              Control how often you receive digest emails
            </p>
            
            <div class="frequency-options">
              <div class="form-check">
                <input
                  id="frequencyReal"
                  v-model="form.frequency"
                  class="form-check-input"
                  type="radio"
                  value="realtime"
                  :disabled="isLoading"
                />
                <label class="form-check-label" for="frequencyReal">
                  <div class="option-title">Real-time</div>
                  <div class="option-description">Receive notifications as they happen</div>
                </label>
              </div>

              <div class="form-check">
                <input
                  id="frequencyDaily"
                  v-model="form.frequency"
                  class="form-check-input"
                  type="radio"
                  value="daily"
                  :disabled="isLoading"
                />
                <label class="form-check-label" for="frequencyDaily">
                  <div class="option-title">Daily Digest</div>
                  <div class="option-description">One email per day with all updates</div>
                </label>
              </div>

              <div class="form-check">
                <input
                  id="frequencyWeekly"
                  v-model="form.frequency"
                  class="form-check-input"
                  type="radio"
                  value="weekly"
                  :disabled="isLoading"
                />
                <label class="form-check-label" for="frequencyWeekly">
                  <div class="option-title">Weekly Summary</div>
                  <div class="option-description">Weekly recap of important activities</div>
                </label>
              </div>
            </div>
          </div>

          <!-- Do Not Disturb -->
          <div class="notification-section mb-4">
            <h6 class="section-title">Do Not Disturb</h6>
            <p class="section-description text-muted">
              Set quiet hours when you don't want to receive notifications
            </p>
            
            <div class="form-check form-switch mb-3">
              <input
                id="dndEnabled"
                v-model="form.doNotDisturb.enabled"
                class="form-check-input"
                type="checkbox"
                :disabled="isLoading"
              />
              <label class="form-check-label" for="dndEnabled">
                Enable Do Not Disturb
              </label>
            </div>
            
            <div v-if="form.doNotDisturb.enabled" class="dnd-settings">
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label for="dndStart" class="form-label">Start Time</label>
                  <input
                    id="dndStart"
                    v-model="form.doNotDisturb.startTime"
                    type="time"
                    class="form-control"
                    :disabled="isLoading"
                  />
                </div>
                <div class="col-md-6 mb-3">
                  <label for="dndEnd" class="form-label">End Time</label>
                  <input
                    id="dndEnd"
                    v-model="form.doNotDisturb.endTime"
                    type="time"
                    class="form-control"
                    :disabled="isLoading"
                  />
                </div>
              </div>
              
              <div class="form-text">
                Notifications will be silenced during these hours (based on your timezone)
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
              Reset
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
import CoreUIFormCheckbox from '@/components/coreui/CoreUIFormCheckbox.vue'
import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue'
import CoreUIFormRadio from '@/components/coreui/CoreUIFormRadio.vue'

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
  update: [settings: any]
}>()

// Composables
// Mock notification store for demonstration
const notifications = {
  success: (title: string, message: string) => console.log(`Success: ${title} - ${message}`),
  error: (title: string, message: string) => console.log(`Error: ${title} - ${message}`),
  info: (title: string, message: string) => console.log(`Info: ${title} - ${message}`)
}

// State
const form = reactive({
  email: {
    campaigns: true,
    leads: true,
    team: true,
    security: true,
    marketing: false
  },
  push: {
    campaigns: true,
    leads: true,
    team: false
  },
  sms: {
    critical: true,
    leads: false
  },
  frequency: 'realtime',
  doNotDisturb: {
    enabled: false,
    startTime: '22:00',
    endTime: '08:00'
  }
})

const originalForm = ref({})
const pushPermissionGranted = ref(false)

// Computed
const hasChanges = computed(() => {
  return JSON.stringify(form) !== JSON.stringify(originalForm.value)
})

const maskedPhone = computed(() => {
  if (!props.user?.phone) return ''
  const phone = props.user.phone
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
})

// Methods
const initializeForm = () => {
  // In a real app, this would load from user preferences
  const defaultSettings = {
    email: {
      campaigns: true,
      leads: true,
      team: true,
      security: true,
      marketing: false
    },
    push: {
      campaigns: true,
      leads: true,
      team: false
    },
    sms: {
      critical: true,
      leads: false
    },
    frequency: 'realtime',
    doNotDisturb: {
      enabled: false,
      startTime: '22:00',
      endTime: '08:00'
    }
  }
  
  Object.assign(form, defaultSettings)
  originalForm.value = JSON.parse(JSON.stringify(form))
}

const resetForm = () => {
  Object.assign(form, originalForm.value)
}

const handleSubmit = async () => {
  emit('update', form)
  originalForm.value = JSON.parse(JSON.stringify(form))
}

const requestPushPermission = async () => {
  try {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        pushPermissionGranted.value = true
        notifications.success('Push Enabled', 'Push notifications have been enabled')
      } else {
        notifications.error('Permission Denied', 'Push notification permission was denied')
      }
    } else {
      notifications.error('Not Supported', 'Push notifications are not supported in this browser')
    }
  } catch (error) {
    notifications.error('Enable Failed', 'Failed to enable push notifications')
  }
}

const checkPushPermission = () => {
  if ('Notification' in window) {
    pushPermissionGranted.value = Notification.permission === 'granted'
  }
}

// Initialize
onMounted(() => {
  initializeForm()
  checkPushPermission()
})
</script>

<style lang="scss" scoped>
.profile-notifications {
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

.notification-section {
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

.notification-options {
  .notification-item {
    padding: 1rem;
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
    
    .form-check {
      margin-bottom: 0;
      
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
}

.frequency-options {
  .form-check {
    padding: 1rem;
    border: 1px solid #e9ecef;
    border-radius: 0.5rem;
    margin-bottom: 0.75rem;
    transition: all 0.2s;
    
    &:hover {
      border-color: #007bff;
      background-color: #f8f9fa;
    }
    
    &:last-child {
      margin-bottom: 0;
    }
    
    .form-check-input:checked ~ .form-check-label {
      .option-title {
        color: #007bff;
      }
    }
    
    .form-check-label {
      cursor: pointer;
      width: 100%;
      margin-left: 0.5rem;
      
      .option-title {
        font-weight: 500;
        color: #495057;
        margin-bottom: 0.25rem;
        transition: color 0.2s;
      }
      
      .option-description {
        font-size: 0.875rem;
        color: #6c757d;
        line-height: 1.4;
      }
    }
  }
}

.dnd-settings {
  background: #f8f9fa;
  border-radius: 0.5rem;
  padding: 1rem;
  margin-top: 1rem;
}

// Dark theme support
:global(.theme-dark) {
  .profile-notifications {
    .card-header {
      background: #404040;
      border-color: #555;
      
      .card-title {
        color: #fff;
      }
    }
  }
  
  .notification-section {
    border-color: #555;
    
    .section-title {
      color: #fff;
    }
  }
  
  .notification-options .notification-item {
    background: #404040;
    border-color: #555;
    
    &:hover {
      border-color: #007bff;
    }
    
    .option-title {
      color: #fff;
    }
  }
  
  .frequency-options .form-check {
    background: #404040;
    border-color: #555;
    
    &:hover {
      background-color: #505050;
    }
    
    .option-title {
      color: #fff;
    }
  }
  
  .dnd-settings {
    background: #404040;
    border-color: #555;
  }
}

// Responsive adjustments
@media (max-width: 575.98px) {
  .notification-options .notification-item,
  .frequency-options .form-check {
    padding: 0.75rem;
    
    .option-title {
      font-size: 0.9rem;
    }
    
    .option-description {
      font-size: 0.8rem;
    }
  }
}
</style>
