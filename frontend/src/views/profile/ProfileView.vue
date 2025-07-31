<template>
  <div class="profile-view">
    <!-- Page Header -->
    <div class="page-header mb-4">
      <div class="d-flex justify-content-between align-items-center">
        <div>
          <h1 class="page-title mb-2">Profile Settings</h1>
          <p class="page-subtitle text-muted mb-0">
            Manage your account information and preferences
          </p>
        </div>
        <div class="page-actions">
          <button
            type="button"
            class="btn btn-outline-primary"
            @click="refreshProfile"
            :disabled="isLoading"
          >
            <i class="ri-refresh-line me-1"></i>
            Refresh
          </button>
        </div>
      </div>
    </div>

    <!-- Profile Content -->
    <div class="row">
      <!-- Profile Navigation -->
      <div class="col-lg-3 mb-4">
        <div class="profile-nav">
          <div class="nav nav-pills flex-column" role="tablist">
            <button
              class="nav-link"
              :class="{ active: activeTab === 'general' }"
              @click="setActiveTab('general')"
              type="button"
            >
              <i class="ri-user-line me-2"></i>
              General Information
            </button>
            <button
              class="nav-link"
              :class="{ active: activeTab === 'security' }"
              @click="setActiveTab('security')"
              type="button"
            >
              <i class="ri-shield-user-line me-2"></i>
              Security Settings
            </button>
            <button
              class="nav-link"
              :class="{ active: activeTab === 'notifications' }"
              @click="setActiveTab('notifications')"
              type="button"
            >
              <i class="ri-notification-3-line me-2"></i>
              Notifications
            </button>
            <button
              class="nav-link"
              :class="{ active: activeTab === 'preferences' }"
              @click="setActiveTab('preferences')"
              type="button"
            >
              <i class="ri-settings-3-line me-2"></i>
              Preferences
            </button>
            <button
              class="nav-link"
              :class="{ active: activeTab === 'sessions' }"
              @click="setActiveTab('sessions')"
              type="button"
            >
              <i class="ri-computer-line me-2"></i>
              Active Sessions
            </button>
            <button
              class="nav-link text-danger"
              :class="{ active: activeTab === 'danger' }"
              @click="setActiveTab('danger')"
              type="button"
            >
              <i class="ri-error-warning-line me-2"></i>
              Danger Zone
            </button>
          </div>
        </div>
      </div>

      <!-- Profile Content -->
      <div class="col-lg-9">
        <div class="tab-content">
          <!-- General Information Tab -->
          <div v-if="activeTab === 'general'" class="tab-pane active">
            <ProfileGeneral
              :user="user"
              :is-loading="isLoading"
              @update="handleProfileUpdate"
              @avatar-update="handleAvatarUpdate"
            />
          </div>

          <!-- Security Settings Tab -->
          <div v-if="activeTab === 'security'" class="tab-pane active">
            <ProfileSecurity
              :user="user"
              :is-loading="isLoading"
              @password-change="handlePasswordChange"
              @two-factor-toggle="handleTwoFactorToggle"
              @backup-codes-generate="handleBackupCodesGenerate"
            />
          </div>

          <!-- Notifications Tab -->
          <div v-if="activeTab === 'notifications'" class="tab-pane active">
            <ProfileNotifications
              :user="user"
              :is-loading="isLoading"
              @update="handleNotificationUpdate"
            />
          </div>

          <!-- Preferences Tab -->
          <div v-if="activeTab === 'preferences'" class="tab-pane active">
            <ProfilePreferences
              :user="user"
              :is-loading="isLoading"
              @update="handlePreferencesUpdate"
            />
          </div>

          <!-- Active Sessions Tab -->
          <div v-if="activeTab === 'sessions'" class="tab-pane active">
            <ProfileSessions
              :is-loading="isLoading"
              @session-revoke="handleSessionRevoke"
              @sessions-refresh="handleSessionsRefresh"
            />
          </div>

          <!-- Danger Zone Tab -->
          <div v-if="activeTab === 'danger'" class="tab-pane active">
            <ProfileDangerZone
              :user="user"
              :is-loading="isLoading"
              @account-delete="handleAccountDelete"
              @data-export="handleDataExport"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { useNotifications } from '@/plugins/notifications'
import { authService } from '@/services/authService'
import type { User } from '@/types/auth'

// Import child components
import ProfileGeneral from '@/components/profile/ProfileGeneral.vue'
import ProfileSecurity from '@/components/profile/ProfileSecurity.vue'
import ProfileNotifications from '@/components/profile/ProfileNotifications.vue'
import ProfilePreferences from '@/components/profile/ProfilePreferences.vue'
import ProfileSessions from '@/components/profile/ProfileSessions.vue'
import ProfileDangerZone from '@/components/profile/ProfileDangerZone.vue'

// Composables
const authStore = useAuthStore()
const notifications = useNotifications()
const route = useRoute()
const router = useRouter()

// State
const isLoading = ref(false)
const activeTab = ref('general')

// Computed
const user = computed(() => authStore.user)

// Methods
const setActiveTab = (tab: string) => {
  activeTab.value = tab
  
  // Update URL without navigation
  router.replace({
    query: { ...route.query, tab }
  })
}

const refreshProfile = async () => {
  try {
    isLoading.value = true
    await authStore.fetchUser()
    notifications.success('Profile Refreshed', 'Your profile information has been updated')
  } catch (error: any) {
    notifications.error('Refresh Failed', error.message || 'Failed to refresh profile')
  } finally {
    isLoading.value = false
  }
}

const handleProfileUpdate = async (profileData: Partial<User>) => {
  try {
    isLoading.value = true
    await authStore.updateProfile(profileData)
    notifications.success('Profile Updated', 'Your profile has been successfully updated')
  } catch (error: any) {
    notifications.error('Update Failed', error.message || 'Failed to update profile')
  } finally {
    isLoading.value = false
  }
}

const handleAvatarUpdate = async (avatarFile: File) => {
  try {
    isLoading.value = true
    await authStore.updateAvatar(avatarFile)
    notifications.success('Avatar Updated', 'Your profile picture has been updated')
  } catch (error: any) {
    notifications.error('Upload Failed', error.message || 'Failed to update avatar')
  } finally {
    isLoading.value = false
  }
}

const handlePasswordChange = async (passwordData: { currentPassword: string; newPassword: string }) => {
  try {
    isLoading.value = true
    await authStore.changePassword(passwordData.currentPassword, passwordData.newPassword)
    notifications.success('Password Changed', 'Your password has been successfully updated')
  } catch (error: any) {
    notifications.error('Password Change Failed', error.message || 'Failed to change password')
  } finally {
    isLoading.value = false
  }
}

const handleTwoFactorToggle = async (enabled: boolean) => {
  try {
    isLoading.value = true
    
    if (enabled) {
      await authStore.enableTwoFactor()
      notifications.success('2FA Enabled', 'Two-factor authentication has been enabled')
    } else {
      await authStore.disableTwoFactor()
      notifications.success('2FA Disabled', 'Two-factor authentication has been disabled')
    }
  } catch (error: any) {
    notifications.error('2FA Toggle Failed', error.message || 'Failed to toggle two-factor authentication')
  } finally {
    isLoading.value = false
  }
}

const handleBackupCodesGenerate = async () => {
  try {
    isLoading.value = true
    const codes = await authStore.generateBackupCodes()
    notifications.success('Backup Codes Generated', 'New backup codes have been generated')
    return codes
  } catch (error: any) {
    notifications.error('Generation Failed', error.message || 'Failed to generate backup codes')
    return []
  } finally {
    isLoading.value = false
  }
}

const handleNotificationUpdate = async (notificationSettings: any) => {
  try {
    isLoading.value = true
    await authService.updateNotificationSettings(notificationSettings)
    notifications.success('Settings Updated', 'Your notification preferences have been saved')
  } catch (error: any) {
    notifications.error('Update Failed', error.message || 'Failed to update notification settings')
  } finally {
    isLoading.value = false
  }
}

const handlePreferencesUpdate = async (preferences: any) => {
  try {
    isLoading.value = true
    await authService.updateUserPreferences(preferences)
    notifications.success('Preferences Updated', 'Your preferences have been saved')
  } catch (error: any) {
    notifications.error('Update Failed', error.message || 'Failed to update preferences')
  } finally {
    isLoading.value = false
  }
}

const handleSessionRevoke = async (sessionId: string) => {
  try {
    isLoading.value = true
    await authService.revokeSession(sessionId)
    notifications.success('Session Revoked', 'The session has been terminated')
  } catch (error: any) {
    notifications.error('Revoke Failed', error.message || 'Failed to revoke session')
  } finally {
    isLoading.value = false
  }
}

const handleSessionsRefresh = async () => {
  try {
    isLoading.value = true
    // This would be handled by the ProfileSessions component
    notifications.success('Sessions Refreshed', 'Active sessions have been updated')
  } catch (error: any) {
    notifications.error('Refresh Failed', error.message || 'Failed to refresh sessions')
  } finally {
    isLoading.value = false
  }
}

const handleAccountDelete = async (confirmation: string) => {
  try {
    isLoading.value = true
    await authService.deleteAccount(confirmation)
    notifications.success('Account Deleted', 'Your account has been permanently deleted')
    await authStore.logout()
    router.push('/auth/login')
  } catch (error: any) {
    notifications.error('Deletion Failed', error.message || 'Failed to delete account')
  } finally {
    isLoading.value = false
  }
}

const handleDataExport = async () => {
  try {
    isLoading.value = true
    const exportData = await authService.exportUserData()
    
    // Create and download file
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `adsellers-data-export-${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
    
    notifications.success('Data Exported', 'Your data has been downloaded')
  } catch (error: any) {
    notifications.error('Export Failed', error.message || 'Failed to export data')
  } finally {
    isLoading.value = false
  }
}

// Initialize
onMounted(() => {
  // Set active tab from URL query
  const tabFromQuery = route.query.tab as string
  if (tabFromQuery && ['general', 'security', 'notifications', 'preferences', 'sessions', 'danger'].includes(tabFromQuery)) {
    activeTab.value = tabFromQuery
  }
  
  // Ensure user data is loaded
  if (!user.value) {
    refreshProfile()
  }
})

// Watch for route changes
watch(() => route.query.tab, (newTab) => {
  if (newTab && typeof newTab === 'string') {
    activeTab.value = newTab
  }
})
</script>

<style lang="scss" scoped>
.profile-view {
  .page-header {
    .page-title {
      font-size: 1.75rem;
      font-weight: 600;
      color: #2c3e50;
      margin-bottom: 0.5rem;
    }
    
    .page-subtitle {
      font-size: 0.875rem;
      line-height: 1.5;
    }
    
    .page-actions {
      .btn {
        font-size: 0.875rem;
      }
    }
  }
  
  .profile-nav {
    .nav-pills {
      .nav-link {
        display: flex;
        align-items: center;
        padding: 0.75rem 1rem;
        margin-bottom: 0.25rem;
        border-radius: 0.5rem;
        color: #6c757d;
        text-decoration: none;
        transition: all 0.2s ease;
        border: 1px solid transparent;
        
        &:hover {
          background-color: #f8f9fa;
          color: #495057;
        }
        
        &.active {
          background-color: #007bff;
          color: #fff;
          border-color: #007bff;
        }
        
        &.text-danger {
          color: #dc3545;
          
          &:hover {
            background-color: #f8d7da;
            color: #721c24;
          }
          
          &.active {
            background-color: #dc3545;
            color: #fff;
            border-color: #dc3545;
          }
        }
        
        i {
          font-size: 1rem;
          opacity: 0.8;
        }
      }
    }
  }
  
  .tab-content {
    .tab-pane {
      min-height: 400px;
    }
  }
}

// Dark theme support
:global(.theme-dark) {
  .profile-view {
    .page-title {
      color: #fff;
    }
    
    .profile-nav .nav-pills .nav-link {
      color: #adb5bd;
      
      &:hover {
        background-color: #404040;
        color: #fff;
      }
      
      &.text-danger {
        color: #f5c6cb;
        
        &:hover {
          background-color: #721c24;
          color: #f8d7da;
        }
      }
    }
  }
}

// Responsive adjustments
@media (max-width: 991.98px) {
  .profile-view {
    .page-header {
      .d-flex {
        flex-direction: column;
        align-items: flex-start !important;
        gap: 1rem;
      }
    }
    
    .profile-nav {
      .nav-pills {
        flex-direction: row !important;
        flex-wrap: wrap;
        gap: 0.5rem;
        
        .nav-link {
          margin-bottom: 0;
          font-size: 0.875rem;
          padding: 0.5rem 0.75rem;
          
          i {
            display: none;
          }
        }
      }
    }
  }
}

@media (max-width: 575.98px) {
  .profile-view {
    .page-title {
      font-size: 1.5rem;
    }
    
    .profile-nav .nav-pills .nav-link {
      font-size: 0.8rem;
      padding: 0.4rem 0.6rem;
    }
  }
}
</style>


