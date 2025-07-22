<template>
  <div class="profile-security">
    <!-- Password Change Section -->
    <div class="card mb-4">
      <div class="card-header">
        <h5 class="card-title mb-0">
          <i class="ti ti-lock me-2"></i>
          Change Password
        </h5>
      </div>
      <div class="card-body">
        <form @submit.prevent="handlePasswordChange" class="password-form">
          <!-- Current Password -->
          <div class="mb-3">
            <CoreUIFormInput
              v-model="passwordForm.currentPassword"
              :type="showCurrentPassword ? 'text' : 'password'"
              label="Current Password"
              placeholder="Enter your current password"
              icon="ti ti-lock"
              :error="passwordErrors.currentPassword"
              required
              :disabled="isLoading"
            >
              <template #append>
                <CoreUIFormButton
                  variant="outline-secondary"
                  @click="showCurrentPassword = !showCurrentPassword"
                  :icon="showCurrentPassword ? 'ti ti-eye-off' : 'ti ti-eye'"
                  size="small"
                />
              </template>
            </CoreUIFormInput>
          </div>

          <!-- New Password -->
          <div class="mb-3">
            <CoreUIFormInput
              v-model="passwordForm.newPassword"
              :type="showNewPassword ? 'text' : 'password'"
              label="New Password"
              placeholder="Enter your new password"
              icon="ti ti-key"
              :error="passwordErrors.newPassword"
              required
              :disabled="isLoading"
              @input="checkPasswordStrength"
            >
              <template #append>
                <CoreUIFormButton
                  variant="outline-secondary"
                  @click="showNewPassword = !showNewPassword"
                  :icon="showNewPassword ? 'ti ti-eye-off' : 'ti ti-eye'"
                  size="small"
                />
              </template>
            </CoreUIFormInput>
            
            <!-- Password Strength Indicator -->
            <div v-if="passwordForm.newPassword" class="password-strength mt-2">
              <div class="d-flex align-items-center">
                <div class="flex-grow-1">
                  <div class="progress" style="height: 4px;">
                    <div
                      class="progress-bar"
                      :class="passwordStrengthClass"
                      :style="{ width: passwordStrengthWidth }"
                    ></div>
                  </div>
                </div>
                <small class="ms-2" :class="passwordStrengthClass">
                  {{ passwordStrengthText }}
                </small>
              </div>
            </div>
          </div>

          <!-- Confirm New Password -->
          <div class="mb-4">
            <CoreUIFormInput
              v-model="passwordForm.confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              label="Confirm New Password"
              placeholder="Confirm your new password"
              icon="ti ti-lock-check"
              :error="passwordErrors.confirmPassword"
              required
              :disabled="isLoading"
            >
              <template #append>
                <CoreUIFormButton
                  variant="outline-secondary"
                  @click="showConfirmPassword = !showConfirmPassword"
                  :icon="showConfirmPassword ? 'ti ti-eye-off' : 'ti ti-eye'"
                  size="small"
                />
              </template>
            </CoreUIFormInput>
          </div>

          <!-- Submit Button -->
          <div class="d-flex justify-content-end gap-2">
            <CoreUIFormButton
              variant="outline-secondary"
              @click="resetPasswordForm"
              :disabled="isLoading"
              icon="ti ti-refresh"
            >
              Reset
            </CoreUIFormButton>
            <CoreUIFormButton
              type="submit"
              variant="primary"
              :disabled="isLoading || !isPasswordFormValid"
              :loading="isLoading"
              icon="ti ti-device-floppy"
            >
              {{ isLoading ? 'Changing...' : 'Change Password' }}
            </CoreUIFormButton>
          </div>
        </form>
      </div>
    </div>

    <!-- Two-Factor Authentication Section -->
    <div class="card mb-4">
      <div class="card-header">
        <div class="d-flex justify-content-between align-items-center">
          <h5 class="card-title mb-0">
            <i class="ti ti-shield-lock me-2"></i>
            Two-Factor Authentication
          </h5>
          <div class="form-check form-switch">
            <input
              id="twoFactorSwitch"
              v-model="twoFactorEnabled"
              class="form-check-input"
              type="checkbox"
              :disabled="isLoading"
              @change="handleTwoFactorToggle"
            />
            <label class="form-check-label" for="twoFactorSwitch">
              {{ twoFactorEnabled ? 'Enabled' : 'Disabled' }}
            </label>
          </div>
        </div>
      </div>
      <div class="card-body">
        <div v-if="!twoFactorEnabled" class="two-factor-disabled">
          <div class="alert alert-warning" role="alert">
            <i class="ti ti-alert-triangle me-2"></i>
            <strong>Two-factor authentication is disabled.</strong><br>
            Your account security could be improved. Enable 2FA to add an extra layer of security to your account.
          </div>
          <p class="text-muted">
            Two-factor authentication (2FA) helps protect your account by requiring a second form of verification when signing in.
          </p>
        </div>

        <div v-else class="two-factor-enabled">
          <div class="alert alert-success" role="alert">
            <i class="ti ti-shield-check me-2"></i>
            <strong>Two-factor authentication is enabled.</strong><br>
            Your account is protected with an additional security layer.
          </div>

          <!-- 2FA Methods -->
          <div class="two-factor-methods">
            <h6 class="mb-3">Authentication Methods</h6>
            
            <div class="method-item mb-3">
              <div class="d-flex align-items-center justify-content-between">
                <div class="method-info">
                  <div class="method-title">
                    <i class="ri-smartphone-line me-2"></i>
                    Authenticator App
                  </div>
                  <div class="method-description text-muted">
                    Use an authenticator app like Google Authenticator or Authy
                  </div>
                </div>
                <div class="method-status">
                  <span class="badge bg-success">Active</span>
                </div>
              </div>
            </div>

            <div v-if="user?.phone" class="method-item mb-3">
              <div class="d-flex align-items-center justify-content-between">
                <div class="method-info">
                  <div class="method-title">
                    <i class="ri-message-3-line me-2"></i>
                    SMS Authentication
                  </div>
                  <div class="method-description text-muted">
                    Receive codes via SMS to {{ maskedPhone }}
                  </div>
                </div>
                <div class="method-actions">
                  <button
                    type="button"
                    class="btn btn-sm btn-outline-primary"
                    @click="toggleSmsAuth"
                    :disabled="isLoading"
                  >
                    {{ smsAuthEnabled ? 'Disable' : 'Enable' }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Backup Codes -->
          <div class="backup-codes-section">
            <h6 class="mb-3">Backup Codes</h6>
            <p class="text-muted mb-3">
              Backup codes can be used to access your account if you lose access to your primary 2FA method.
            </p>
            
            <div class="d-flex gap-2">
              <button
                type="button"
                class="btn btn-outline-primary"
                @click="showBackupCodes"
                :disabled="isLoading"
              >
                <i class="ri-eye-line me-1"></i>
                View Codes
              </button>
              <button
                type="button"
                class="btn btn-outline-warning"
                @click="generateBackupCodes"
                :disabled="isLoading"
              >
                <i class="ri-refresh-line me-1"></i>
                Generate New Codes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Login Activity Section -->
    <div class="card">
      <div class="card-header">
        <h5 class="card-title mb-0">
          <i class="ri-history-line me-2"></i>
          Recent Login Activity
        </h5>
      </div>
      <div class="card-body">
        <div v-if="loginActivity.length === 0" class="text-center text-muted py-4">
          <i class="ri-history-line" style="font-size: 3rem; opacity: 0.3;"></i>
          <p class="mt-2 mb-0">No recent login activity</p>
        </div>
        
        <div v-else class="login-activity">
          <div
            v-for="activity in loginActivity"
            :key="activity.id"
            class="activity-item"
          >
            <div class="d-flex align-items-start">
              <div class="activity-icon me-3">
                <i class="ri-login-circle-line text-success" v-if="activity.type === 'login'"></i>
                <i class="ri-logout-circle-line text-warning" v-else-if="activity.type === 'logout'"></i>
                <i class="ri-error-warning-line text-danger" v-else></i>
              </div>
              <div class="activity-details flex-grow-1">
                <div class="activity-title">{{ activity.description }}</div>
                <div class="activity-meta text-muted">
                  <span>{{ activity.location }}</span>
                  <span class="mx-2">•</span>
                  <span>{{ activity.device }}</span>
                  <span class="mx-2">•</span>
                  <span>{{ formatDate(activity.timestamp) }}</span>
                </div>
              </div>
              <div class="activity-status">
                <span
                  class="badge"
                  :class="{
                    'bg-success': activity.type === 'login',
                    'bg-warning': activity.type === 'logout',
                    'bg-danger': activity.type === 'failed'
                  }"
                >
                  {{ activity.type }}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        <div class="text-center mt-3">
          <button
            type="button"
            class="btn btn-outline-primary btn-sm"
            @click="loadMoreActivity"
            :disabled="isLoading"
          >
            <i class="ri-more-line me-1"></i>
            Load More
          </button>
        </div>
      </div>
    </div>

    <!-- Backup Codes Modal -->
    <div v-if="showBackupCodesModal" class="modal d-block" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Backup Codes</h5>
            <button
              type="button"
              class="btn-close"
              @click="showBackupCodesModal = false"
            ></button>
          </div>
          <div class="modal-body">
            <div class="alert alert-warning" role="alert">
              <i class="ri-information-line me-2"></i>
              <strong>Important:</strong> Save these codes in a secure location. Each code can only be used once.
            </div>
            
            <div class="backup-codes-list">
              <div
                v-for="(code, index) in backupCodes"
                :key="index"
                class="backup-code"
              >
                {{ code }}
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-outline-primary"
              @click="downloadBackupCodes"
            >
              <i class="ri-download-line me-1"></i>
              Download
            </button>
            <button
              type="button"
              class="btn btn-primary"
              @click="showBackupCodesModal = false"
            >
              I've Saved These Codes
            </button>
          </div>
        </div>
      </div>
    </div>
    <div v-if="showBackupCodesModal" class="modal-backdrop"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'
import CoreUIFormInput from '@/components/coreui/CoreUIFormInput.vue'
import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue'

// Types
interface User {
  id: string
  name: string
  email: string
  twoFactorEnabled?: boolean
  smsAuthEnabled?: boolean
}

// Props
interface Props {
  user: User | null
  isLoading: boolean
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  passwordChange: [data: { currentPassword: string; newPassword: string }]
  twoFactorToggle: [enabled: boolean]
  backupCodesGenerate: []
}>()

// Composables
// Mock notification store for demonstration
const notifications = {
  success: (title: string, message: string) => console.log(`Success: ${title} - ${message}`),
  error: (title: string, message: string) => console.log(`Error: ${title} - ${message}`),
  info: (title: string, message: string) => console.log(`Info: ${title} - ${message}`)
}

// State
const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const passwordErrors = reactive<Record<string, string>>({})
const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)
const passwordStrength = ref(0)

const twoFactorEnabled = ref(false)
const smsAuthEnabled = ref(false)
const showBackupCodesModal = ref(false)
const backupCodes = ref<string[]>([])

const loginActivity = ref([
  {
    id: 1,
    type: 'login',
    description: 'Successful login',
    location: 'New York, US',
    device: 'Chrome on Windows',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000)
  },
  {
    id: 2,
    type: 'login',
    description: 'Successful login',
    location: 'New York, US',
    device: 'Safari on iPhone',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000)
  },
  {
    id: 3,
    type: 'failed',
    description: 'Failed login attempt',
    location: 'Unknown',
    device: 'Chrome on Windows',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
  }
])

// Computed
const isPasswordFormValid = computed(() => {
  return (
    passwordForm.currentPassword &&
    passwordForm.newPassword &&
    passwordForm.confirmPassword &&
    passwordForm.newPassword === passwordForm.confirmPassword &&
    passwordStrength.value >= 2
  )
})

const passwordStrengthClass = computed(() => {
  switch (passwordStrength.value) {
    case 0:
    case 1:
      return 'text-danger bg-danger'
    case 2:
      return 'text-warning bg-warning'
    case 3:
      return 'text-info bg-info'
    case 4:
      return 'text-success bg-success'
    default:
      return 'text-muted bg-secondary'
  }
})

const passwordStrengthWidth = computed(() => {
  return `${(passwordStrength.value / 4) * 100}%`
})

const passwordStrengthText = computed(() => {
  switch (passwordStrength.value) {
    case 0:
    case 1:
      return 'Weak'
    case 2:
      return 'Fair'
    case 3:
      return 'Good'
    case 4:
      return 'Strong'
    default:
      return ''
  }
})

const maskedPhone = computed(() => {
  if (!props.user?.phone) return ''
  const phone = props.user.phone
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
})

// Methods
const checkPasswordStrength = () => {
  if (!passwordForm.newPassword) {
    passwordStrength.value = 0
    return
  }

  let score = 0
  
  if (passwordForm.newPassword.length >= 8) score++
  if (/[A-Z]/.test(passwordForm.newPassword)) score++
  if (/[a-z]/.test(passwordForm.newPassword)) score++
  if (/\d/.test(passwordForm.newPassword)) score++
  if (/[^A-Za-z0-9]/.test(passwordForm.newPassword)) score++

  passwordStrength.value = Math.min(score, 4)
}

const validatePasswordForm = (): boolean => {
  Object.keys(passwordErrors).forEach(key => delete passwordErrors[key])
  
  let isValid = true

  if (!passwordForm.currentPassword) {
    passwordErrors.currentPassword = 'Current password is required'
    isValid = false
  }

  if (!passwordForm.newPassword) {
    passwordErrors.newPassword = 'New password is required'
    isValid = false
  } else if (passwordForm.newPassword.length < 8) {
    passwordErrors.newPassword = 'Password must be at least 8 characters'
    isValid = false
  }

  if (!passwordForm.confirmPassword) {
    passwordErrors.confirmPassword = 'Please confirm your new password'
    isValid = false
  } else if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    passwordErrors.confirmPassword = 'Passwords do not match'
    isValid = false
  }

  if (passwordForm.currentPassword === passwordForm.newPassword) {
    passwordErrors.newPassword = 'New password must be different from current password'
    isValid = false
  }

  return isValid
}

const handlePasswordChange = async () => {
  if (!validatePasswordForm()) return

  emit('passwordChange', {
    currentPassword: passwordForm.currentPassword,
    newPassword: passwordForm.newPassword
  })

  resetPasswordForm()
}

const resetPasswordForm = () => {
  passwordForm.currentPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
  Object.keys(passwordErrors).forEach(key => delete passwordErrors[key])
  passwordStrength.value = 0
}

const handleTwoFactorToggle = () => {
  emit('twoFactorToggle', twoFactorEnabled.value)
}

const toggleSmsAuth = async () => {
  try {
    if (smsAuthEnabled.value) {
      await authService.disableSmsAuth()
      smsAuthEnabled.value = false
      notifications.success('SMS Auth Disabled', 'SMS authentication has been disabled')
    } else {
      await authService.enableSmsAuth()
      smsAuthEnabled.value = true
      notifications.success('SMS Auth Enabled', 'SMS authentication has been enabled')
    }
  } catch (error: any) {
    notifications.error('SMS Auth Failed', error.message || 'Failed to toggle SMS authentication')
  }
}

const showBackupCodes = async () => {
  try {
    const codes = await authService.getBackupCodes()
    backupCodes.value = codes
    showBackupCodesModal.value = true
  } catch (error: any) {
    notifications.error('Failed to Load', error.message || 'Failed to load backup codes')
  }
}

const generateBackupCodes = async () => {
  const codes = await emit('backupCodesGenerate')
  if (codes && Array.isArray(codes)) {
    backupCodes.value = codes
    showBackupCodesModal.value = true
  }
}

const downloadBackupCodes = () => {
  const content = backupCodes.value.join('\n')
  const blob = new Blob([content], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `adsellers-backup-codes-${new Date().toISOString().split('T')[0]}.txt`
  link.click()
  URL.revokeObjectURL(url)
}

const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

const loadMoreActivity = async () => {
  try {
    // This would load more activity from the API
    notifications.info('No More Activity', 'All recent activity has been loaded')
  } catch (error: any) {
    notifications.error('Load Failed', error.message || 'Failed to load more activity')
  }
}

// Initialize
onMounted(() => {
  if (props.user) {
    twoFactorEnabled.value = !!props.user.twoFactorEnabled
    smsAuthEnabled.value = !!props.user.smsAuthEnabled
  }
})

// Watch for user changes
watch(() => props.user, (newUser) => {
  if (newUser) {
    twoFactorEnabled.value = !!newUser.twoFactorEnabled
    smsAuthEnabled.value = !!newUser.smsAuthEnabled
  }
})
</script>

<style lang="scss" scoped>
.profile-security {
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

.password-form {
  .password-strength {
    .progress {
      border-radius: 2px;
    }
  }
}

.two-factor-methods {
  .method-item {
    border: 1px solid #e9ecef;
    border-radius: 0.5rem;
    padding: 1rem;
    
    .method-title {
      font-weight: 500;
      color: #495057;
      margin-bottom: 0.25rem;
    }
    
    .method-description {
      font-size: 0.875rem;
    }
  }
}

.backup-codes-section {
  border-top: 1px solid #e9ecef;
  padding-top: 1.5rem;
  margin-top: 1.5rem;
}

.login-activity {
  .activity-item {
    padding: 1rem 0;
    border-bottom: 1px solid #e9ecef;
    
    &:last-child {
      border-bottom: none;
    }
    
    .activity-icon {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #f8f9fa;
      display: flex;
      align-items: center;
      justify-content: center;
      
      i {
        font-size: 1.25rem;
      }
    }
    
    .activity-title {
      font-weight: 500;
      color: #495057;
      margin-bottom: 0.25rem;
    }
    
    .activity-meta {
      font-size: 0.875rem;
    }
  }
}

.modal {
  background: rgba(0, 0, 0, 0.5);
  
  .backup-codes-list {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
    margin: 1rem 0;
    
    .backup-code {
      background: #f8f9fa;
      border: 1px solid #e9ecef;
      border-radius: 0.25rem;
      padding: 0.75rem;
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
      font-size: 0.875rem;
      text-align: center;
      letter-spacing: 0.1em;
    }
  }
}

// Dark theme support
:global(.theme-dark) {
  .profile-security {
    .card-header {
      background: #404040;
      border-color: #555;
      
      .card-title {
        color: #fff;
      }
    }
  }
  
  .two-factor-methods .method-item {
    background: #404040;
    border-color: #555;
    
    .method-title {
      color: #fff;
    }
  }
  
  .backup-codes-section {
    border-color: #555;
  }
  
  .login-activity .activity-item {
    border-color: #555;
    
    .activity-icon {
      background: #404040;
    }
    
    .activity-title {
      color: #fff;
    }
  }
  
  .modal .backup-codes-list .backup-code {
    background: #404040;
    border-color: #555;
    color: #fff;
  }
}

// Responsive adjustments
@media (max-width: 575.98px) {
  .two-factor-methods .method-item {
    .d-flex {
      flex-direction: column;
      align-items: flex-start !important;
      
      .method-actions {
        margin-top: 1rem;
        width: 100%;
        
        .btn {
          width: 100%;
        }
      }
    }
  }
  
  .modal .backup-codes-list {
    grid-template-columns: 1fr;
  }
}
</style>
