<template>
  <div class="profile-general">
    <div class="card">
      <div class="card-header">
        <h5 class="card-title mb-0">
          <i class="ti ti-user me-2"></i>
          General Information
        </h5>
      </div>
      <div class="card-body">
        <!-- Avatar Section -->
        <div class="avatar-section mb-4">
          <div class="d-flex align-items-center">
            <div class="avatar-wrapper me-3">
              <div class="avatar-preview">
                <img
                  v-if="user?.avatar"
                  :src="user.avatar"
                  :alt="user.name || 'User Avatar'"
                  class="avatar-img"
                />
                <div v-else class="avatar-placeholder">
                  <i class="ti ti-user"></i>
                </div>
              </div>
              <div class="avatar-overlay">
                <label for="avatarInput" class="avatar-upload-btn">
                  <i class="ti ti-camera"></i>
                </label>
                <input
                  id="avatarInput"
                  type="file"
                  accept="image/*"
                  class="d-none"
                  @change="handleAvatarChange"
                  :disabled="isLoading"
                />
              </div>
            </div>
            <div class="avatar-info">
              <h6 class="mb-1">Profile Picture</h6>
              <p class="text-muted small mb-2">
                Upload a new avatar. JPG, PNG or GIF. Max size 2MB.
              </p>
              <div class="avatar-actions">
                <CoreUIFormButton
                  variant="outline-primary"
                  size="small"
                  @click="triggerAvatarUpload"
                  :disabled="isLoading"
                  icon="ti ti-upload"
                  class="me-2"
                >
                  Upload New
                </CoreUIFormButton>
                <CoreUIFormButton
                  v-if="user?.avatar"
                  variant="outline-danger"
                  size="small"
                  @click="removeAvatar"
                  :disabled="isLoading"
                  icon="ti ti-trash"
                >
                  Remove
                </CoreUIFormButton>
              </div>
            </div>
          </div>
        </div>

        <!-- Profile Form -->
        <form @submit.prevent="handleSubmit" class="profile-form">
          <div class="row">
            <!-- First Name -->
            <div class="col-md-6 mb-3">
              <CoreUIFormInput
                v-model="form.firstName"
                label="First Name"
                placeholder="Enter your first name"
                icon="ti ti-user"
                :error="errors.firstName"
                required
                :disabled="isLoading"
              />
            </div>

            <!-- Last Name -->
            <div class="col-md-6 mb-3">
              <CoreUIFormInput
                v-model="form.lastName"
                label="Last Name"
                placeholder="Enter your last name"
                icon="ti ti-user"
                :error="errors.lastName"
                required
                :disabled="isLoading"
              />
            </div>
          </div>

          <div class="row">
            <!-- Username -->
            <div class="col-md-6 mb-3">
              <CoreUIFormInput
                v-model="form.username"
                label="Username"
                placeholder="Enter your username"
                prepend="@"
                icon="ti ti-at"
                :error="errors.username"
                @input="checkUsernameAvailability"
                required
                :disabled="isLoading"
              >
                <template #help>
                  <div v-if="usernameStatus === 'checking'" class="form-text text-info">
                    <div class="spinner-border spinner-border-sm me-1" role="status"></div>
                    Checking availability...
                  </div>
                  <div v-else-if="usernameStatus === 'available'" class="form-text text-success">
                    <i class="ti ti-check me-1"></i>
                    Username is available
                  </div>
                  <div v-else-if="usernameStatus === 'taken'" class="form-text text-danger">
                    <i class="ti ti-x me-1"></i>
                    Username is already taken
                  </div>
                </template>
              </CoreUIFormInput>
            </div>

            <!-- Email -->
            <div class="col-md-6 mb-3">
              <CoreUIFormInput
                v-model="form.email"
                type="email"
                icon="ti ti-mail"
                :error="errors.email"
                @input="checkEmailAvailability"
                required
                :disabled="isLoading"
                placeholder="Enter your email address"
              >
                <template #label>
                  Email Address
                  <span v-if="!user?.emailVerifiedAt" class="badge bg-warning ms-1">Unverified</span>
                </template>
                <template #help>
                  <div v-if="emailStatus === 'checking'" class="form-text text-info">
                    <div class="spinner-border spinner-border-sm me-1" role="status"></div>
                    Checking availability...
                  </div>
                  <div v-else-if="emailStatus === 'available'" class="form-text text-success">
                    <i class="ti ti-check me-1"></i>
                    Email is available
                  </div>
                  <div v-else-if="emailStatus === 'taken'" class="form-text text-danger">
                    <i class="ti ti-x me-1"></i>
                    Email is already in use
                  </div>
                  <div v-if="form.email !== user?.email && !errors.email" class="form-text text-warning">
                    <i class="ti ti-info-circle me-1"></i>
                    Changing your email will require re-verification
                  </div>
                </template>
              </CoreUIFormInput>
            </div>
          </div>

          <div class="row">
            <!-- Phone -->
            <div class="col-md-6 mb-3">
              <CoreUIFormInput
                v-model="form.phone"
                type="tel"
                label="Phone Number"
                placeholder="Enter your phone number"
                icon="ti ti-phone"
                :error="errors.phone"
                :disabled="isLoading"
                help="Optional - for account recovery"
              />
            </div>

            <!-- Timezone -->
            <div class="col-md-6 mb-3">
              <CoreUIFormSelect
                v-model="form.timezone"
                label="Timezone"
                placeholder="Select your timezone"
                :options="timezones"
                icon="ti ti-world"
                :error="errors.timezone"
                :disabled="isLoading"
              />
            </div>
          </div>

          <!-- Bio -->
          <div class="mb-3">
            <CoreUIFormTextarea
              v-model="form.bio"
              label="Bio"
              placeholder="Tell us about yourself..."
              icon="ti ti-file-text"
              :rows="4"
              :maxlength="500"
              :error="errors.bio"
              :disabled="isLoading"
              :help="`${form.bio?.length || 0}/500 characters`"
            />
          </div>

          <!-- Company Information -->
          <div class="row">
            <!-- Company -->
            <div class="col-md-6 mb-3">
              <CoreUIFormInput
                v-model="form.company"
                label="Company"
                placeholder="Enter your company name"
                icon="ti ti-building"
                :error="errors.company"
                :disabled="isLoading"
              />
            </div>

            <!-- Job Title -->
            <div class="col-md-6 mb-3">
              <CoreUIFormInput
                v-model="form.jobTitle"
                label="Job Title"
                placeholder="Enter your job title"
                icon="ti ti-briefcase"
                :error="errors.jobTitle"
                :disabled="isLoading"
              />
            </div>
          </div>

          <!-- Form Actions -->
          <div class="d-flex justify-content-end gap-2 pt-3 border-top">
            <CoreUIFormButton
              variant="outline-secondary"
              @click="resetForm"
              :disabled="isLoading"
              icon="ti ti-refresh"
            >
              Reset
            </CoreUIFormButton>
            <CoreUIFormButton
              type="submit"
              variant="primary"
              :disabled="isLoading || !hasChanges"
              :loading="isLoading"
              icon="ti ti-device-floppy"
            >
              {{ isLoading ? 'Saving...' : 'Save Changes' }}
            </CoreUIFormButton>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
// Note: Store imports will be available once store infrastructure is set up
// import { useNotificationStore } from '@/stores/notification'
// import { useAuthStore } from '@/stores/auth'
import CoreUIFormInput from '@/components/coreui/CoreUIFormInput.vue'
import CoreUIFormSelect from '@/components/coreui/CoreUIFormSelect.vue'
import CoreUIFormTextarea from '@/components/coreui/CoreUIFormTextarea.vue'
import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue'

// Types
interface User {
  id: string
  name: string
  firstName: string
  lastName: string
  username: string
  email: string
  phone?: string
  timezone?: string
  bio?: string
  company?: string
  jobTitle?: string
  avatar?: string
  emailVerifiedAt?: string
}

// Props
interface Props {
  user: User | null
  isLoading: boolean
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  update: [profileData: Partial<User>]
  avatarUpdate: [file: File]
}>()

// Composables
// Mock notification store for demonstration
const notifications = {
  success: (title: string, message: string) => console.log(`Success: ${title} - ${message}`),
  error: (title: string, message: string) => console.log(`Error: ${title} - ${message}`)
}

// Mock auth store for demonstration
const authStore = {
  user: null
}

// Mock authService for demonstration
const authService = {
  checkUsernameAvailability: async (username: string) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    return Math.random() > 0.5 // Random availability
  },
  checkEmailAvailability: async (email: string) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    return Math.random() > 0.5 // Random availability
  }
}

// State
const form = reactive({
  firstName: '',
  lastName: '',
  username: '',
  email: '',
  phone: '',
  timezone: '',
  bio: '',
  company: '',
  jobTitle: ''
})

const errors = reactive<Record<string, string>>({})
const usernameStatus = ref<'idle' | 'checking' | 'available' | 'taken'>('idle')
const emailStatus = ref<'idle' | 'checking' | 'available' | 'taken'>('idle')

// Timezones data
const timezones = ref([
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { value: 'America/New_York', label: 'Eastern Time (US & Canada)' },
  { value: 'America/Chicago', label: 'Central Time (US & Canada)' },
  { value: 'America/Denver', label: 'Mountain Time (US & Canada)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (US & Canada)' },
  { value: 'Europe/London', label: 'London (GMT)' },
  { value: 'Europe/Paris', label: 'Paris (CET)' },
  { value: 'Europe/Berlin', label: 'Berlin (CET)' },
  { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
  { value: 'Asia/Shanghai', label: 'Shanghai (CST)' },
  { value: 'Asia/Dubai', label: 'Dubai (GST)' },
  { value: 'Australia/Sydney', label: 'Sydney (AEST)' }
])

// Computed
const hasChanges = computed(() => {
  if (!props.user) return false
  
  return (
    form.firstName !== (props.user.firstName || '') ||
    form.lastName !== (props.user.lastName || '') ||
    form.username !== (props.user.username || '') ||
    form.email !== (props.user.email || '') ||
    form.phone !== (props.user.phone || '') ||
    form.timezone !== (props.user.timezone || '') ||
    form.bio !== (props.user.bio || '') ||
    form.company !== (props.user.company || '') ||
    form.jobTitle !== (props.user.jobTitle || '')
  )
})

// Methods
const initializeForm = () => {
  if (props.user) {
    form.firstName = props.user.firstName || ''
    form.lastName = props.user.lastName || ''
    form.username = props.user.username || ''
    form.email = props.user.email || ''
    form.phone = props.user.phone || ''
    form.timezone = props.user.timezone || ''
    form.bio = props.user.bio || ''
    form.company = props.user.company || ''
    form.jobTitle = props.user.jobTitle || ''
  }
}

const resetForm = () => {
  initializeForm()
  Object.keys(errors).forEach(key => delete errors[key])
  usernameStatus.value = 'idle'
  emailStatus.value = 'idle'
}

const validateForm = (): boolean => {
  Object.keys(errors).forEach(key => delete errors[key])
  
  let isValid = true

  if (!form.firstName.trim()) {
    errors.firstName = 'First name is required'
    isValid = false
  }

  if (!form.lastName.trim()) {
    errors.lastName = 'Last name is required'
    isValid = false
  }

  if (!form.username.trim()) {
    errors.username = 'Username is required'
    isValid = false
  } else if (!/^[a-zA-Z0-9_]+$/.test(form.username)) {
    errors.username = 'Username can only contain letters, numbers, and underscores'
    isValid = false
  } else if (form.username.length < 3) {
    errors.username = 'Username must be at least 3 characters'
    isValid = false
  }

  if (!form.email.trim()) {
    errors.email = 'Email is required'
    isValid = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = 'Please enter a valid email address'
    isValid = false
  }

  if (form.phone && !/^\+?[\d\s\-\(\)]+$/.test(form.phone)) {
    errors.phone = 'Please enter a valid phone number'
    isValid = false
  }

  if (form.bio && form.bio.length > 500) {
    errors.bio = 'Bio cannot exceed 500 characters'
    isValid = false
  }

  return isValid
}

const checkUsernameAvailability = async () => {
  if (!form.username || form.username === props.user?.username) {
    usernameStatus.value = 'idle'
    return
  }

  if (form.username.length < 3) {
    usernameStatus.value = 'idle'
    return
  }

  try {
    usernameStatus.value = 'checking'
    const isAvailable = await authService.checkUsernameAvailability(form.username)
    usernameStatus.value = isAvailable ? 'available' : 'taken'
    
    if (!isAvailable) {
      errors.username = 'Username is already taken'
    }
  } catch (error) {
    usernameStatus.value = 'idle'
  }
}

const checkEmailAvailability = async () => {
  if (!form.email || form.email === props.user?.email) {
    emailStatus.value = 'idle'
    return
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    emailStatus.value = 'idle'
    return
  }

  try {
    emailStatus.value = 'checking'
    const isAvailable = await authService.checkEmailAvailability(form.email)
    emailStatus.value = isAvailable ? 'available' : 'taken'
    
    if (!isAvailable) {
      errors.email = 'Email is already in use'
    }
  } catch (error) {
    emailStatus.value = 'idle'
  }
}

const handleSubmit = async () => {
  if (!validateForm()) return

  const profileData: Partial<User> = {
    firstName: form.firstName,
    lastName: form.lastName,
    username: form.username,
    email: form.email,
    phone: form.phone || undefined,
    timezone: form.timezone || undefined,
    bio: form.bio || undefined,
    company: form.company || undefined,
    jobTitle: form.jobTitle || undefined
  }

  emit('update', profileData)
}

const triggerAvatarUpload = () => {
  const input = document.getElementById('avatarInput') as HTMLInputElement
  input?.click()
}

const handleAvatarChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  
  if (!file) return

  // Validate file
  if (!file.type.startsWith('image/')) {
    notifications.error('Invalid File', 'Please select an image file')
    return
  }

  if (file.size > 2 * 1024 * 1024) { // 2MB
    notifications.error('File Too Large', 'Image must be less than 2MB')
    return
  }

  emit('avatarUpdate', file)
}

const removeAvatar = async () => {
  try {
    // Simulate avatar removal API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    notifications.success('Avatar Removed', 'Your profile picture has been removed')
  } catch (error: any) {
    notifications.error('Remove Failed', error.message || 'Failed to remove avatar')
  }
}

// Watch for user changes
watch(() => props.user, initializeForm, { immediate: true })
</script>

<style lang="scss" scoped>
.profile-general {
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

.avatar-section {
  .avatar-wrapper {
    position: relative;
    
    .avatar-preview {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      overflow: hidden;
      border: 3px solid #e9ecef;
      position: relative;
      
      .avatar-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      
      .avatar-placeholder {
        width: 100%;
        height: 100%;
        background: #f8f9fa;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #6c757d;
        font-size: 2rem;
      }
    }
    
    .avatar-overlay {
      position: absolute;
      bottom: 0;
      right: 0;
      
      .avatar-upload-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        background: #007bff;
        color: white;
        border-radius: 50%;
        cursor: pointer;
        transition: background-color 0.2s;
        
        &:hover {
          background: #0056b3;
        }
        
        i {
          font-size: 0.875rem;
        }
      }
    }
  }
  
  .avatar-info {
    h6 {
      font-weight: 600;
      color: #495057;
    }
    
    .avatar-actions {
      .btn {
        font-size: 0.8rem;
        padding: 0.25rem 0.5rem;
      }
    }
  }
}

.profile-form {
  .form-label {
    font-weight: 500;
    color: #495057;
    margin-bottom: 0.5rem;
    
    .badge {
      font-size: 0.7rem;
    }
  }
  
  .input-group-text {
    background: #f8f9fa;
    border-color: #ced4da;
    color: #6c757d;
  }
  
  .form-text {
    font-size: 0.8rem;
    margin-top: 0.25rem;
    
    &.text-info .spinner {
      animation: spin 1s linear infinite;
    }
  }
}

// Dark theme support
:global(.theme-dark) {
  .profile-general {
    .card-header {
      background: #404040;
      border-color: #555;
      
      .card-title {
        color: #fff;
      }
    }
  }
  
  .avatar-section {
    .avatar-preview {
      border-color: #555;
      
      .avatar-placeholder {
        background: #404040;
        color: #adb5bd;
      }
    }
    
    .avatar-info h6 {
      color: #fff;
    }
  }
  
  .profile-form {
    .form-label {
      color: #fff;
    }
    
    .input-group-text {
      background: #404040;
      border-color: #555;
      color: #adb5bd;
    }
  }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

// Responsive adjustments
@media (max-width: 575.98px) {
  .avatar-section {
    .d-flex {
      flex-direction: column;
      text-align: center;
      
      .avatar-wrapper {
        margin-right: 0 !important;
        margin-bottom: 1rem;
        align-self: center;
      }
    }
  }
}
</style>
