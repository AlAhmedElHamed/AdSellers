<template>
  <div class="profile-danger-zone">
    <div class="card border-danger">
      <div class="card-header bg-danger text-white">
        <h5 class="card-title mb-0">
          <i class="ti ti-alert-triangle me-2"></i>
          Danger Zone
        </h5>
      </div>
      <div class="card-body">
        <div class="danger-warning mb-4">
          <div class="alert alert-danger" role="alert">
            <i class="ti ti-alert-triangle me-2"></i>
            <strong>Warning:</strong> Actions in this section are permanent and cannot be undone. 
            Please proceed with caution.
          </div>
        </div>

        <!-- Export Data Section -->
        <div class="danger-section mb-4">
          <div class="section-header">
            <div class="section-info">
              <h6 class="section-title">Export Your Data</h6>
              <p class="section-description text-muted">
                Download a copy of all your data including campaigns, leads, analytics, and settings.
              </p>
            </div>
            <div class="section-action">
              <CoreUIFormButton
                variant="outline-primary"
                @click="handleDataExport"
                :disabled="isLoading"
                :loading="isLoading"
                icon="ti ti-download"
              >
                {{ isLoading ? 'Exporting...' : 'Export Data' }}
              </CoreUIFormButton>
            </div>
          </div>
          
          <div class="export-details">
            <div class="details-grid">
              <div class="detail-item">
                <i class="ti ti-user text-primary"></i>
                <span>Profile Information</span>
              </div>
              <div class="detail-item">
                <i class="ti ti-speakerphone text-primary"></i>
                <span>Campaign Data</span>
              </div>
              <div class="detail-item">
                <i class="ti ti-users text-primary"></i>
                <span>Lead Information</span>
              </div>
              <div class="detail-item">
                <i class="ti ti-chart-bar text-primary"></i>
                <span>Analytics & Reports</span>
              </div>
              <div class="detail-item">
                <i class="ti ti-settings text-primary"></i>
                <span>Account Settings</span>
              </div>
              <div class="detail-item">
                <i class="ti ti-users-group text-primary"></i>
                <span>Team Data</span>
              </div>
            </div>
            <div class="export-note">
              <small class="text-muted">
                <i class="ti ti-info-circle me-1"></i>
                Data will be exported in JSON format. Large datasets may take several minutes to process.
              </small>
            </div>
          </div>
        </div>

        <!-- Deactivate Account Section -->
        <div class="danger-section mb-4">
          <div class="section-header">
            <div class="section-info">
              <h6 class="section-title text-warning">Deactivate Account</h6>
              <p class="section-description text-muted">
                Temporarily disable your account. You can reactivate it later by signing in.
              </p>
            </div>
            <div class="section-action">
              <CoreUIFormButton
                variant="outline-warning"
                @click="showDeactivateModal = true"
                :disabled="isLoading"
                icon="ti ti-player-pause"
              >
                Deactivate Account
              </CoreUIFormButton>
            </div>
          </div>
          
          <div class="deactivate-effects">
            <h6 class="effects-title">What happens when you deactivate:</h6>
            <ul class="effects-list">
              <li>Your campaigns will be paused</li>
              <li>Team members won't be able to access shared resources</li>
              <li>You'll stop receiving notifications</li>
              <li>Your data will be preserved for reactivation</li>
              <li>Active subscriptions will be paused</li>
            </ul>
          </div>
        </div>

        <!-- Delete Account Section -->
        <div class="danger-section">
          <div class="section-header">
            <div class="section-info">
              <h6 class="section-title text-danger">Delete Account</h6>
              <p class="section-description text-muted">
                Permanently delete your account and all associated data. This action cannot be undone.
              </p>
            </div>
            <div class="section-action">
              <CoreUIFormButton
                variant="outline-danger"
                @click="showDeleteModal = true"
                :disabled="isLoading"
                icon="ti ti-trash"
              >
                Delete Account
              </CoreUIFormButton>
            </div>
          </div>
          
          <div class="delete-effects">
            <h6 class="effects-title">What will be permanently deleted:</h6>
            <ul class="effects-list">
              <li>All campaigns and their data</li>
              <li>All leads and contact information</li>
              <li>Analytics and performance data</li>
              <li>Team memberships and shared resources</li>
              <li>Payment history and billing information</li>
              <li>All account settings and preferences</li>
            </ul>
            
            <div class="delete-warning mt-3">
              <div class="alert alert-danger" role="alert">
                <i class="ri-error-warning-line me-2"></i>
                <strong>This action is irreversible!</strong> Once deleted, your account and all data cannot be recovered.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Deactivate Account Modal -->
    <div v-if="showDeactivateModal" class="modal d-block" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Deactivate Account</h5>
            <button
              type="button"
              class="btn-close"
              @click="showDeactivateModal = false"
            ></button>
          </div>
          <div class="modal-body">
            <div class="alert alert-warning" role="alert">
              <i class="ri-error-warning-line me-2"></i>
              <strong>Are you sure you want to deactivate your account?</strong>
            </div>
            
            <p class="mb-3">
              Your account will be temporarily disabled, but you can reactivate it anytime by signing in again.
            </p>
            
            <div class="form-group mb-3">
              <label for="deactivateReason" class="form-label">Reason for deactivation (optional)</label>
              <select
                id="deactivateReason"
                v-model="deactivateForm.reason"
                class="form-select"
              >
                <option value="">Select a reason...</option>
                <option value="taking_break">Taking a break</option>
                <option value="too_expensive">Too expensive</option>
                <option value="not_using">Not using the service</option>
                <option value="found_alternative">Found an alternative</option>
                <option value="privacy_concerns">Privacy concerns</option>
                <option value="other">Other</option>
              </select>
            </div>
            
            <div v-if="deactivateForm.reason === 'other'" class="form-group mb-3">
              <label for="deactivateOther" class="form-label">Please specify</label>
              <textarea
                id="deactivateOther"
                v-model="deactivateForm.otherReason"
                class="form-control"
                rows="3"
                placeholder="Tell us more about your reason..."
              ></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-outline-secondary"
              @click="showDeactivateModal = false"
              :disabled="isLoading"
            >
              Cancel
            </button>
            <button
              type="button"
              class="btn btn-warning"
              @click="deactivateAccount"
              :disabled="isLoading"
            >
              <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              {{ isLoading ? 'Deactivating...' : 'Deactivate Account' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Account Modal -->
    <div v-if="showDeleteModal" class="modal d-block" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-danger text-white">
            <h5 class="modal-title">Delete Account</h5>
            <button
              type="button"
              class="btn-close btn-close-white"
              @click="showDeleteModal = false"
            ></button>
          </div>
          <div class="modal-body">
            <div class="alert alert-danger" role="alert">
              <i class="ri-error-warning-line me-2"></i>
              <strong>This action cannot be undone!</strong><br>
              All your data will be permanently deleted.
            </div>
            
            <p class="mb-3">
              To confirm deletion, please type <strong>"DELETE"</strong> in the field below:
            </p>
            
            <div class="form-group mb-3">
              <input
                v-model="deleteForm.confirmation"
                type="text"
                class="form-control"
                :class="{ 'is-invalid': deleteForm.confirmation && deleteForm.confirmation !== 'DELETE' }"
                placeholder="Type DELETE to confirm"
                :disabled="isLoading"
              />
              <div v-if="deleteForm.confirmation && deleteForm.confirmation !== 'DELETE'" class="invalid-feedback">
                Please type "DELETE" exactly as shown
              </div>
            </div>
            
            <div class="form-group mb-3">
              <label for="deleteReason" class="form-label">Reason for deletion (optional)</label>
              <select
                id="deleteReason"
                v-model="deleteForm.reason"
                class="form-select"
                :disabled="isLoading"
              >
                <option value="">Select a reason...</option>
                <option value="not_satisfied">Not satisfied with service</option>
                <option value="too_expensive">Too expensive</option>
                <option value="found_alternative">Found a better alternative</option>
                <option value="privacy_concerns">Privacy concerns</option>
                <option value="business_closed">Business closed</option>
                <option value="other">Other</option>
              </select>
            </div>
            
            <div v-if="deleteForm.reason === 'other'" class="form-group mb-3">
              <label for="deleteOther" class="form-label">Please specify</label>
              <textarea
                id="deleteOther"
                v-model="deleteForm.otherReason"
                class="form-control"
                rows="3"
                placeholder="Tell us more about your reason..."
                :disabled="isLoading"
              ></textarea>
            </div>
            
            <div class="final-warning">
              <div class="alert alert-danger" role="alert">
                <i class="ri-error-warning-line me-2"></i>
                <strong>Final Warning:</strong> This will permanently delete your account, all campaigns, leads, analytics data, and cannot be recovered.
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-outline-secondary"
              @click="showDeleteModal = false"
              :disabled="isLoading"
            >
              Cancel
            </button>
            <button
              type="button"
              class="btn btn-danger"
              @click="deleteAccount"
              :disabled="isLoading || deleteForm.confirmation !== 'DELETE'"
            >
              <span v-if="isLoading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              {{ isLoading ? 'Deleting...' : 'Permanently Delete Account' }}
            </button>
          </div>
        </div>
      </div>
    </div>
    <div v-if="showDeactivateModal || showDeleteModal" class="modal-backdrop"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import CoreUIFormButton from '@/components/coreui/CoreUIFormButton.vue'
import CoreUIFormSelect from '@/components/coreui/CoreUIFormSelect.vue'
import CoreUIFormTextarea from '@/components/coreui/CoreUIFormTextarea.vue'

// Mock notification service
const useNotifications = () => ({
  success: (message: string) => console.log('Success:', message),
  error: (message: string) => console.log('Error:', message),
  info: (message: string) => console.log('Info:', message)
})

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
  accountDelete: [confirmation: string]
  dataExport: []
}>()

// Composables
const notifications = useNotifications()

// State
const showDeactivateModal = ref(false)
const showDeleteModal = ref(false)

const deactivateForm = reactive({
  reason: '',
  otherReason: ''
})

const deleteForm = reactive({
  confirmation: '',
  reason: '',
  otherReason: ''
})

// Methods
const handleDataExport = async () => {
  emit('dataExport')
}

const deactivateAccount = async () => {
  try {
    // In a real app, this would call the deactivation API
    showDeactivateModal.value = false
    
    // Reset form
    deactivateForm.reason = ''
    deactivateForm.otherReason = ''
    
    notifications.success(
      'Account Deactivated',
      'Your account has been deactivated. You can reactivate it by signing in.'
    )
    
    // Redirect to login or handle deactivation
    // router.push('/auth/login')
    
  } catch (error: any) {
    notifications.error('Deactivation Failed', error.message || 'Failed to deactivate account')
  }
}

const deleteAccount = async () => {
  if (deleteForm.confirmation !== 'DELETE') {
    notifications.error('Invalid Confirmation', 'Please type "DELETE" to confirm')
    return
  }
  
  try {
    emit('accountDelete', deleteForm.confirmation)
    
    showDeleteModal.value = false
    
    // Reset form
    deleteForm.confirmation = ''
    deleteForm.reason = ''
    deleteForm.otherReason = ''
    
  } catch (error: any) {
    notifications.error('Deletion Failed', error.message || 'Failed to delete account')
  }
}

// Watch for modal close to reset forms
watch(showDeactivateModal, (newValue) => {
  if (!newValue) {
    deactivateForm.reason = ''
    deactivateForm.otherReason = ''
  }
})

watch(showDeleteModal, (newValue) => {
  if (!newValue) {
    deleteForm.confirmation = ''
    deleteForm.reason = ''
    deleteForm.otherReason = ''
  }
})
</script>

<style lang="scss" scoped>
.profile-danger-zone {
  .card {
    .card-header {
      .card-title {
        font-size: 1.125rem;
        font-weight: 600;
      }
    }
  }
}

.danger-section {
  border-bottom: 1px solid #e9ecef;
  padding-bottom: 1.5rem;
  
  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
  
  .section-header {
    display: flex;
    justify-content: between;
    align-items: flex-start;
    margin-bottom: 1rem;
    
    .section-info {
      flex-grow: 1;
      margin-right: 1rem;
    }
    
    .section-title {
      font-size: 1rem;
      font-weight: 600;
      color: #495057;
      margin-bottom: 0.5rem;
    }
    
    .section-description {
      font-size: 0.875rem;
      margin-bottom: 0;
    }
    
    .section-action {
      flex-shrink: 0;
    }
  }
}

.export-details {
  .details-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 0.75rem;
    margin-bottom: 1rem;
    
    .detail-item {
      display: flex;
      align-items: center;
      padding: 0.5rem;
      background: #f8f9fa;
      border-radius: 0.375rem;
      font-size: 0.875rem;
      
      i {
        margin-right: 0.5rem;
        font-size: 1rem;
      }
    }
  }
  
  .export-note {
    padding: 0.75rem;
    background: #e7f3ff;
    border-radius: 0.375rem;
    border-left: 3px solid #007bff;
  }
}

.deactivate-effects,
.delete-effects {
  .effects-title {
    font-size: 0.875rem;
    font-weight: 600;
    color: #495057;
    margin-bottom: 0.75rem;
  }
  
  .effects-list {
    font-size: 0.875rem;
    color: #6c757d;
    margin-bottom: 0;
    padding-left: 1.25rem;
    
    li {
      margin-bottom: 0.25rem;
      
      &:last-child {
        margin-bottom: 0;
      }
    }
  }
}

.modal {
  background: rgba(0, 0, 0, 0.5);
  
  .final-warning {
    margin-top: 1rem;
    padding-top: 1rem;
    border-top: 1px solid #e9ecef;
  }
}

// Dark theme support
:global(.theme-dark) {
  .profile-danger-zone {
    .card {
      background: #404040;
      border-color: #dc3545;
    }
  }
  
  .danger-section {
    border-color: #555;
    
    .section-title {
      color: #fff;
    }
  }
  
  .export-details {
    .details-grid .detail-item {
      background: #505050;
      color: #fff;
    }
    
    .export-note {
      background: #1a4b73;
      border-color: #007bff;
      color: #fff;
    }
  }
  
  .deactivate-effects,
  .delete-effects {
    .effects-title {
      color: #fff;
    }
  }
  
  .modal .final-warning {
    border-color: #555;
  }
}

// Responsive adjustments
@media (max-width: 767.98px) {
  .danger-section .section-header {
    flex-direction: column;
    align-items: stretch;
    
    .section-info {
      margin-right: 0;
      margin-bottom: 1rem;
    }
    
    .section-action {
      .btn {
        width: 100%;
      }
    }
  }
  
  .export-details .details-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 575.98px) {
  .danger-section {
    .section-title {
      font-size: 0.9rem;
    }
    
    .section-description {
      font-size: 0.8rem;
    }
  }
  
  .export-details .details-grid .detail-item {
    font-size: 0.8rem;
    padding: 0.375rem;
  }
  
  .deactivate-effects,
  .delete-effects {
    .effects-title {
      font-size: 0.8rem;
    }
    
    .effects-list {
      font-size: 0.8rem;
    }
  }
}
</style>
