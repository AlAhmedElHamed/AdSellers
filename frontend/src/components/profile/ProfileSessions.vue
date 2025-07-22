<template>
  <div class="profile-sessions">
    <div class="card">
      <div class="card-header">
        <div class="d-flex justify-content-between align-items-center">
          <h5 class="card-title mb-0">
            <i class="ti ti-devices me-2"></i>
            Active Sessions
          </h5>
          <CoreUIFormButton
            variant="outline-primary"
            size="small"
            @click="refreshSessions"
            :disabled="isLoading"
            :loading="isLoading"
            icon="ti ti-refresh"
          >
            Refresh
          </CoreUIFormButton>
        </div>
      </div>
      <div class="card-body">
        <div class="sessions-info mb-4">
          <div class="alert alert-info" role="alert">
            <i class="ti ti-info-circle me-2"></i>
            <strong>Security Notice:</strong> These are all the devices and browsers where you're currently signed in. 
            If you see any unfamiliar sessions, revoke them immediately and change your password.
          </div>
        </div>

        <!-- Current Session -->
        <div class="current-session mb-4">
          <h6 class="section-title">Current Session</h6>
          <div class="session-item current">
            <div class="d-flex align-items-start">
              <div class="session-icon me-3">
                <i class="ti ti-device-desktop text-success"></i>
              </div>
              <div class="session-details flex-grow-1">
                <div class="session-header">
                  <div class="session-device">
                    <strong>{{ currentSession.device }}</strong>
                    <span class="badge bg-success ms-2">Current</span>
                  </div>
                  <div class="session-location text-muted">
                    {{ currentSession.location }}
                  </div>
                </div>
                <div class="session-meta">
                  <div class="session-info">
                    <span class="info-item">
                      <i class="ti ti-world me-1"></i>
                      {{ currentSession.ipAddress }}
                    </span>
                    <span class="info-item">
                      <i class="ti ti-clock me-1"></i>
                      Active since {{ formatDate(currentSession.lastActivity) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Other Sessions -->
        <div class="other-sessions">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h6 class="section-title mb-0">Other Sessions</h6>
            <CoreUIFormButton
              v-if="otherSessions.length > 0"
              variant="outline-danger"
              size="small"
              @click="showRevokeAllModal = true"
              :disabled="isLoading"
              icon="ti ti-logout"
            >
              Revoke All
            </CoreUIFormButton>
          </div>

          <div v-if="otherSessions.length === 0" class="no-sessions text-center py-4">
            <i class="ti ti-shield-check text-success" style="font-size: 3rem; opacity: 0.5;"></i>
            <p class="mt-2 mb-0 text-muted">No other active sessions</p>
            <small class="text-muted">You're only signed in on this device</small>
          </div>

          <div v-else class="sessions-list">
            <div
              v-for="session in otherSessions"
              :key="session.id"
              class="session-item"
            >
              <div class="d-flex align-items-start">
                <div class="session-icon me-3">
                  <i :class="getDeviceIcon(session.device)" class="text-primary"></i>
                </div>
                <div class="session-details flex-grow-1">
                  <div class="session-header">
                    <div class="session-device">
                      <strong>{{ session.device }}</strong>
                      <span v-if="session.isSuspicious" class="badge bg-warning ms-2">
                        <i class="ri-error-warning-line me-1"></i>
                        Suspicious
                      </span>
                    </div>
                    <div class="session-location text-muted">
                      {{ session.location }}
                    </div>
                  </div>
                  <div class="session-meta">
                    <div class="session-info">
                      <span class="info-item">
                        <i class="ri-global-line me-1"></i>
                        {{ session.ipAddress }}
                      </span>
                      <span class="info-item">
                        <i class="ri-time-line me-1"></i>
                        Last active {{ formatRelativeTime(session.lastActivity) }}
                      </span>
                      <span class="info-item">
                        <i class="ri-calendar-line me-1"></i>
                        Started {{ formatDate(session.createdAt) }}
                      </span>
                    </div>
                  </div>
                </div>
                <div class="session-actions">
                  <CoreUIFormButton
                    variant="outline-danger"
                    size="small"
                    @click="revokeSession(session.id)"
                    :disabled="isLoading"
                    icon="ti ti-logout"
                  >
                    Revoke
                  </CoreUIFormButton>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Session Security Tips -->
        <div class="security-tips mt-4">
          <h6 class="section-title">Security Tips</h6>
          <div class="tips-grid">
            <div class="tip-item">
              <div class="tip-icon">
                <i class="ri-shield-check-line text-success"></i>
              </div>
              <div class="tip-content">
                <div class="tip-title">Regular Review</div>
              </div>
            </div>
            
            <div class="tip-item">
              <div class="tip-icon">
                <i class="tabler-icon tabler-eye text-info"></i>
              </div>
              <div class="tip-content">
                <div class="tip-title">Monitor Activity</div>
                <div class="tip-description">Watch for suspicious login locations</div>
              </div>
            </div>
            
            <div class="tip-item">
              <div class="tip-icon">
                <i class="tabler-icon tabler-lock text-primary"></i>
              </div>
              <div class="tip-content">
                <div class="tip-title">Strong Password</div>
                <div class="tip-description">Use a strong, unique password</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Revoke All Sessions Modal -->
    <div v-if="showRevokeAllModal" class="modal d-block" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Revoke All Sessions</h5>
            <button
              type="button"
              class="btn-close"
              @click="showRevokeAllModal = false"
            ></button>
          </div>
          <div class="modal-body">
            <div class="alert alert-warning" role="alert">
              <i class="ri-error-warning-line me-2"></i>
              <strong>Are you sure?</strong><br>
              This will sign you out of all devices except this one. You'll need to sign in again on those devices.
            </div>
            
            <p class="mb-3">
              This action will revoke <strong>{{ otherSessions.length }}</strong> active session(s):
            </p>
            
            <ul class="session-list">
              <li v-for="session in otherSessions" :key="session.id" class="mb-2">
                <strong>{{ session.device }}</strong> - {{ session.location }}
              </li>
            </ul>
          </div>
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-outline-secondary"
              @click="showRevokeAllModal = false"
              :disabled="isLoading"
            >
              Cancel
            </button>
            <button
              type="button"
              class="btn btn-danger"
              @click="revokeAllSessions"
              :disabled="isLoading"
            >
              <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              {{ isLoading ? 'Revoking...' : 'Revoke All Sessions' }}
            </button>
          </div>
        </div>
      </div>
    </div>
    <div v-if="showRevokeAllModal" class="modal-backdrop"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue'

// Types
interface Session {
  id: string
  device: string
  location: string
  ipAddress: string
  lastActivity: Date
  createdAt: Date
  isSuspicious?: boolean
}

// Props
interface Props {
  isLoading: boolean
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  sessionRevoke: [sessionId: string]
  sessionsRefresh: []
}>()

// Composables
// Mock notification service for demonstration
const notifications = {
  success: (title: string, message: string) => console.log(`Success: ${title} - ${message}`),
  error: (title: string, message: string) => console.log(`Error: ${title} - ${message}`),
  info: (title: string, message: string) => console.log(`Info: ${title} - ${message}`)
}

// State
const showRevokeAllModal = ref(false)

// Mock session data (in real app, this would come from API)
const currentSession = ref({
  id: 'current',
  device: 'Chrome on Windows 11',
  location: 'New York, NY, US',
  ipAddress: '192.168.1.100',
  lastActivity: new Date(),
  createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
})

const otherSessions = ref([
  {
    id: 'session-1',
    device: 'Safari on iPhone 14',
    location: 'New York, NY, US',
    ipAddress: '192.168.1.101',
    lastActivity: new Date(Date.now() - 30 * 60 * 1000),
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    isSuspicious: false
  },
  {
    id: 'session-2',
    device: 'Firefox on Ubuntu',
    location: 'San Francisco, CA, US',
    ipAddress: '203.0.113.42',
    lastActivity: new Date(Date.now() - 2 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    isSuspicious: true
  },
  {
    id: 'session-3',
    device: 'Chrome on Android',
    location: 'New York, NY, US',
    ipAddress: '192.168.1.102',
    lastActivity: new Date(Date.now() - 6 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    isSuspicious: false
  }
])

// Methods
const getDeviceIcon = (device: string): string => {
  if (device.includes('iPhone') || device.includes('Android')) {
    return 'ri-smartphone-line'
  } else if (device.includes('iPad') || device.includes('Tablet')) {
    return 'ri-tablet-line'
  } else {
    return 'ri-computer-line'
  }
}

const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

const formatRelativeTime = (date: Date): string => {
  const now = new Date()
  const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
  
  if (diffInMinutes < 1) {
    return 'just now'
  } else if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`
  } else if (diffInMinutes < 1440) { // 24 hours
    const hours = Math.floor(diffInMinutes / 60)
    return `${hours} hour${hours > 1 ? 's' : ''} ago`
  } else {
    const days = Math.floor(diffInMinutes / 1440)
    return `${days} day${days > 1 ? 's' : ''} ago`
  }
}

const refreshSessions = async () => {
  try {
    emit('sessionsRefresh')
    // In a real app, this would fetch fresh session data
    notifications.success('Sessions Refreshed', 'Active sessions have been updated')
  } catch (error: any) {
    notifications.error('Refresh Failed', error.message || 'Failed to refresh sessions')
  }
}

const revokeSession = async (sessionId: string) => {
  try {
    emit('sessionRevoke', sessionId)
    
    // Remove from local state
    const index = otherSessions.value.findIndex(s => s.id === sessionId)
    if (index > -1) {
      const session = otherSessions.value[index]
      otherSessions.value.splice(index, 1)
      notifications.success('Session Revoked', `Signed out from ${session.device}`)
    }
  } catch (error: any) {
    notifications.error('Revoke Failed', error.message || 'Failed to revoke session')
  }
}

const revokeAllSessions = async () => {
  try {
    const sessionCount = otherSessions.value.length
    
    // Revoke all sessions
    for (const session of otherSessions.value) {
      emit('sessionRevoke', session.id)
    }
    
    // Clear local state
    otherSessions.value = []
    showRevokeAllModal.value = false
    
    notifications.success(
      'All Sessions Revoked', 
      `Successfully signed out from ${sessionCount} device${sessionCount > 1 ? 's' : ''}`
    )
  } catch (error: any) {
    notifications.error('Revoke Failed', error.message || 'Failed to revoke all sessions')
  }
}
</script>

<style lang="scss" scoped>
.profile-sessions {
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

.section-title {
  font-size: 1rem;
  font-weight: 600;
  color: #495057;
  margin-bottom: 1rem;
}

.session-item {
  border: 1px solid #e9ecef;
  border-radius: 0.5rem;
  padding: 1.25rem;
  margin-bottom: 1rem;
  transition: all 0.2s;
  
  &:hover {
    border-color: #007bff;
    box-shadow: 0 2px 4px rgba(0, 123, 255, 0.1);
  }
  
  &.current {
    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
    border-color: #28a745;
  }
  
  &:last-child {
    margin-bottom: 0;
  }
  
  .session-icon {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: #f8f9fa;
    display: flex;
    align-items: center;
    justify-content: center;
    
    i {
      font-size: 1.5rem;
    }
  }
  
  .session-device {
    font-size: 1rem;
    margin-bottom: 0.25rem;
    
    .badge {
      font-size: 0.7rem;
    }
  }
  
  .session-location {
    font-size: 0.875rem;
    margin-bottom: 0.75rem;
  }
  
  .session-info {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    
    .info-item {
      display: flex;
      align-items: center;
      font-size: 0.8rem;
      color: #6c757d;
      
      i {
        opacity: 0.7;
      }
    }
  }
  
  .session-actions {
    .btn {
      font-size: 0.8rem;
      padding: 0.375rem 0.75rem;
    }
  }
}

.no-sessions {
  padding: 2rem 1rem;
  
  i {
    margin-bottom: 1rem;
  }
}

.security-tips {
  background: #f8f9fa;
  border-radius: 0.5rem;
  padding: 1.5rem;
  margin-top: 1.5rem;
  
  .tips-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
    margin-top: 1rem;
  }
  
  .tip-item {
    display: flex;
    align-items: center;
    
    .tip-icon {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 0.75rem;
      
      i {
        font-size: 1.25rem;
      }
    }
    
    .tip-title {
      font-weight: 500;
      color: #495057;
      margin-bottom: 0.25rem;
    }
    
    .tip-description {
      font-size: 0.8rem;
      color: #6c757d;
    }
  }
}

.modal {
  background: rgba(0, 0, 0, 0.5);
  
  .session-list {
    max-height: 200px;
    overflow-y: auto;
    padding-left: 1rem;
    
    li {
      font-size: 0.875rem;
    }
  }
}

// Dark theme support
:global(.theme-dark) {
  .profile-sessions {
    .card-header {
      background: #404040;
      border-color: #555;
      
      .card-title {
        color: #fff;
      }
    }
  }
  
  .section-title {
    color: #fff;
  }
  
  .session-item {
    background: #404040;
    border-color: #555;
    
    &:hover {
      border-color: #007bff;
    }
    
    &.current {
      background: linear-gradient(135deg, #404040 0%, #505050 100%);
      border-color: #28a745;
    }
    
    .session-icon {
      background: #505050;
    }
    
    .session-device strong {
      color: #fff;
    }
  }
  
  .security-tips {
    background: #404040;
    
    .tip-item {
      .tip-icon {
        background: #505050;
      }
      
      .tip-title {
        color: #fff;
      }
    }
  }
}

// Responsive adjustments
@media (max-width: 767.98px) {
  .session-item {
    .d-flex {
      flex-direction: column;
      text-align: center;
      
      .session-icon {
        margin-right: 0 !important;
        margin-bottom: 1rem;
        align-self: center;
      }
      
      .session-actions {
        margin-top: 1rem;
        
        .btn {
          width: 100%;
        }
      }
    }
    
    .session-info {
      justify-content: center;
      flex-direction: column;
      gap: 0.5rem;
      
      .info-item {
        justify-content: center;
      }
    }
  }
  
  .security-tips .tips-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 575.98px) {
  .session-item {
    padding: 1rem;
    
    .session-info .info-item {
      font-size: 0.75rem;
    }
  }
  
  .security-tips {
    padding: 1rem;
    
    .tip-item {
      .tip-icon {
        width: 32px;
        height: 32px;
        
        i {
          font-size: 1rem;
        }
      }
      
      .tip-title {
        font-size: 0.9rem;
      }
      
      .tip-description {
        font-size: 0.75rem;
      }
    }
  }
}
</style>
