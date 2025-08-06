<template>
  <div class="user-setup-wizard">
    <div class="wizard-overlay" @click="closeWizard"></div>
    <div class="wizard-container">
      <div class="wizard-header">
        <div class="header-content">
          <h2 class="wizard-title">
            <i class="fas fa-user-plus"></i>
            User Setup Wizard
          </h2>
          <p class="wizard-subtitle">Create and configure a new user account</p>
        </div>
        <button @click="closeWizard" class="close-btn">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <div class="wizard-progress">
        <div class="progress-steps">
          <div 
            v-for="(step, index) in steps" 
            :key="step.id" 
            class="progress-step"
            :class="{
              'active': currentStep === index + 1,
              'completed': currentStep > index + 1,
              'disabled': currentStep < index + 1
            }"
          >
            <div class="step-indicator">
              <i v-if="currentStep > index + 1" class="fas fa-check"></i>
              <span v-else>{{ index + 1 }}</span>
            </div>
            <div class="step-info">
              <div class="step-title">{{ step.title }}</div>
              <div class="step-description">{{ step.description }}</div>
            </div>
          </div>
        </div>
        <div class="progress-bar">
          <div 
            class="progress-fill" 
            :style="{ width: `${(currentStep / steps.length) * 100}%` }"
          ></div>
        </div>
      </div>

      <div class="wizard-content">
        <!-- Step 1: Basic Information -->
        <div v-if="currentStep === 1" class="wizard-step">
          <div class="step-header">
            <h3 class="step-title">
              <i class="fas fa-user"></i>
              Basic Information
            </h3>
            <p class="step-description">Enter the user's basic details and contact information</p>
          </div>
          <div class="step-content">
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label required">First Name</label>
                <input 
                  v-model="userData.firstName" 
                  type="text" 
                  class="form-input"
                  placeholder="Enter first name"
                  :class="{ 'error': errors.firstName }"
                >
                <span v-if="errors.firstName" class="error-message">{{ errors.firstName }}</span>
              </div>
              <div class="form-group">
                <label class="form-label required">Last Name</label>
                <input 
                  v-model="userData.lastName" 
                  type="text" 
                  class="form-input"
                  placeholder="Enter last name"
                  :class="{ 'error': errors.lastName }"
                >
                <span v-if="errors.lastName" class="error-message">{{ errors.lastName }}</span>
              </div>
              <div class="form-group full-width">
                <label class="form-label required">Email Address</label>
                <input 
                  v-model="userData.email" 
                  type="email" 
                  class="form-input"
                  placeholder="Enter email address"
                  :class="{ 'error': errors.email }"
                >
                <span v-if="errors.email" class="error-message">{{ errors.email }}</span>
              </div>
              <div class="form-group">
                <label class="form-label">Phone Number</label>
                <input 
                  v-model="userData.phone" 
                  type="tel" 
                  class="form-input"
                  placeholder="Enter phone number"
                >
              </div>
              <div class="form-group">
                <label class="form-label">Department</label>
                <select v-model="userData.department" class="form-select">
                  <option value="">Select department</option>
                  <option value="marketing">Marketing</option>
                  <option value="sales">Sales</option>
                  <option value="support">Support</option>
                  <option value="finance">Finance</option>
                  <option value="operations">Operations</option>
                  <option value="technology">Technology</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Job Title</label>
                <input 
                  v-model="userData.jobTitle" 
                  type="text" 
                  class="form-input"
                  placeholder="Enter job title"
                >
              </div>
              <div class="form-group">
                <label class="form-label">Manager</label>
                <select v-model="userData.managerId" class="form-select">
                  <option value="">Select manager</option>
                  <option v-for="manager in managers" :key="manager.id" :value="manager.id">
                    {{ manager.name }}
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 2: Role & Permissions -->
        <div v-if="currentStep === 2" class="wizard-step">
          <div class="step-header">
            <h3 class="step-title">
              <i class="fas fa-user-shield"></i>
              Role & Permissions
            </h3>
            <p class="step-description">Assign user role and configure access permissions</p>
          </div>
          <div class="step-content">
            <div class="role-selection">
              <h4 class="section-title">Select User Role</h4>
              <div class="role-cards">
                <div 
                  v-for="role in roles" 
                  :key="role.id" 
                  class="role-card"
                  :class="{ 'selected': userData.roleId === role.id }"
                  @click="selectRole(role.id)"
                >
                  <div class="role-icon">
                    <i :class="role.icon"></i>
                  </div>
                  <div class="role-info">
                    <div class="role-name">{{ role.name }}</div>
                    <div class="role-description">{{ role.description }}</div>
                    <div class="role-permissions">
                      <span class="permission-count">{{ role.permissions.length }} permissions</span>
                    </div>
                  </div>
                </div>
              </div>
              <span v-if="errors.roleId" class="error-message">{{ errors.roleId }}</span>
            </div>

            <div v-if="userData.roleId" class="permissions-preview">
              <h4 class="section-title">Role Permissions</h4>
              <div class="permissions-grid">
                <div 
                  v-for="permission in selectedRolePermissions" 
                  :key="permission.id" 
                  class="permission-item"
                >
                  <div class="permission-icon">
                    <i :class="permission.icon"></i>
                  </div>
                  <div class="permission-info">
                    <div class="permission-name">{{ permission.name }}</div>
                    <div class="permission-description">{{ permission.description }}</div>
                  </div>
                </div>
              </div>
            </div>

            <div class="additional-permissions">
              <h4 class="section-title">Additional Permissions (Optional)</h4>
              <div class="permission-toggles">
                <label 
                  v-for="permission in additionalPermissions" 
                  :key="permission.id" 
                  class="permission-toggle"
                >
                  <input 
                    type="checkbox" 
                    :value="permission.id"
                    v-model="userData.additionalPermissions"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="toggle-info">
                    <div class="toggle-name">{{ permission.name }}</div>
                    <div class="toggle-description">{{ permission.description }}</div>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 3: Team Assignment -->
        <div v-if="currentStep === 3" class="wizard-step">
          <div class="step-header">
            <h3 class="step-title">
              <i class="fas fa-users"></i>
              Team Assignment
            </h3>
            <p class="step-description">Assign user to teams and configure collaboration settings</p>
          </div>
          <div class="step-content">
            <div class="team-assignment">
              <h4 class="section-title">Primary Team</h4>
              <div class="team-selection">
                <select v-model="userData.primaryTeamId" class="form-select">
                  <option value="">Select primary team</option>
                  <option v-for="team in teams" :key="team.id" :value="team.id">
                    {{ team.name }} ({{ team.memberCount }} members)
                  </option>
                </select>
                <span v-if="errors.primaryTeamId" class="error-message">{{ errors.primaryTeamId }}</span>
              </div>
            </div>

            <div class="additional-teams">
              <h4 class="section-title">Additional Teams (Optional)</h4>
              <div class="teams-grid">
                <label 
                  v-for="team in teams" 
                  :key="team.id" 
                  class="team-checkbox"
                  :class="{ 'disabled': team.id === userData.primaryTeamId }"
                >
                  <input 
                    type="checkbox" 
                    :value="team.id"
                    v-model="userData.additionalTeams"
                    :disabled="team.id === userData.primaryTeamId"
                    class="checkbox-input"
                  >
                  <span class="checkbox-custom"></span>
                  <div class="team-info">
                    <div class="team-name">{{ team.name }}</div>
                    <div class="team-description">{{ team.description }}</div>
                    <div class="team-stats">
                      <span class="member-count">
                        <i class="fas fa-users"></i>
                        {{ team.memberCount }} members
                      </span>
                      <span class="team-lead">
                        <i class="fas fa-user-tie"></i>
                        {{ team.leadName }}
                      </span>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <div class="collaboration-settings">
              <h4 class="section-title">Collaboration Settings</h4>
              <div class="settings-grid">
                <label class="setting-toggle">
                  <input 
                    type="checkbox" 
                    v-model="userData.settings.allowDirectMessages"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="setting-info">
                    <div class="setting-name">Allow Direct Messages</div>
                    <div class="setting-description">Enable other users to send direct messages</div>
                  </div>
                </label>
                <label class="setting-toggle">
                  <input 
                    type="checkbox" 
                    v-model="userData.settings.showOnlineStatus"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="setting-info">
                    <div class="setting-name">Show Online Status</div>
                    <div class="setting-description">Display online/offline status to team members</div>
                  </div>
                </label>
                <label class="setting-toggle">
                  <input 
                    type="checkbox" 
                    v-model="userData.settings.emailNotifications"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="setting-info">
                    <div class="setting-name">Email Notifications</div>
                    <div class="setting-description">Receive email notifications for important updates</div>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 4: Account Settings -->
        <div v-if="currentStep === 4" class="wizard-step">
          <div class="step-header">
            <h3 class="step-title">
              <i class="fas fa-cog"></i>
              Account Settings
            </h3>
            <p class="step-description">Configure account security and access settings</p>
          </div>
          <div class="step-content">
            <div class="security-settings">
              <h4 class="section-title">Security Settings</h4>
              <div class="settings-grid">
                <label class="setting-toggle">
                  <input 
                    type="checkbox" 
                    v-model="userData.security.requireMFA"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="setting-info">
                    <div class="setting-name">Require Multi-Factor Authentication</div>
                    <div class="setting-description">User must set up MFA on first login</div>
                  </div>
                </label>
                <label class="setting-toggle">
                  <input 
                    type="checkbox" 
                    v-model="userData.security.forcePasswordChange"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="setting-info">
                    <div class="setting-name">Force Password Change</div>
                    <div class="setting-description">User must change password on first login</div>
                  </div>
                </label>
                <label class="setting-toggle">
                  <input 
                    type="checkbox" 
                    v-model="userData.security.restrictIPAccess"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="setting-info">
                    <div class="setting-name">Restrict IP Access</div>
                    <div class="setting-description">Limit access to specific IP addresses</div>
                  </div>
                </label>
              </div>
            </div>

            <div class="access-settings">
              <h4 class="section-title">Access Settings</h4>
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label">Account Status</label>
                  <select v-model="userData.status" class="form-select">
                    <option value="active">Active</option>
                    <option value="pending">Pending Activation</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Access Level</label>
                  <select v-model="userData.accessLevel" class="form-select">
                    <option value="full">Full Access</option>
                    <option value="limited">Limited Access</option>
                    <option value="read_only">Read Only</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Session Timeout (minutes)</label>
                  <input 
                    v-model.number="userData.sessionTimeout" 
                    type="number" 
                    class="form-input"
                    min="15"
                    max="480"
                    placeholder="60"
                  >
                </div>
                <div class="form-group">
                  <label class="form-label">Account Expiry Date</label>
                  <input 
                    v-model="userData.expiryDate" 
                    type="date" 
                    class="form-input"
                  >
                </div>
              </div>
            </div>

            <div class="notification-settings">
              <h4 class="section-title">Notification Preferences</h4>
              <div class="notification-types">
                <label 
                  v-for="notification in notificationTypes" 
                  :key="notification.id" 
                  class="notification-toggle"
                >
                  <input 
                    type="checkbox" 
                    :value="notification.id"
                    v-model="userData.notifications"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="notification-info">
                    <div class="notification-name">{{ notification.name }}</div>
                    <div class="notification-description">{{ notification.description }}</div>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 5: Review & Confirm -->
        <div v-if="currentStep === 5" class="wizard-step">
          <div class="step-header">
            <h3 class="step-title">
              <i class="fas fa-check-circle"></i>
              Review & Confirm
            </h3>
            <p class="step-description">Review all settings before creating the user account</p>
          </div>
          <div class="step-content">
            <div class="review-sections">
              <div class="review-section">
                <h4 class="review-title">
                  <i class="fas fa-user"></i>
                  Basic Information
                </h4>
                <div class="review-content">
                  <div class="review-item">
                    <span class="review-label">Name:</span>
                    <span class="review-value">{{ userData.firstName }} {{ userData.lastName }}</span>
                  </div>
                  <div class="review-item">
                    <span class="review-label">Email:</span>
                    <span class="review-value">{{ userData.email }}</span>
                  </div>
                  <div class="review-item" v-if="userData.phone">
                    <span class="review-label">Phone:</span>
                    <span class="review-value">{{ userData.phone }}</span>
                  </div>
                  <div class="review-item" v-if="userData.department">
                    <span class="review-label">Department:</span>
                    <span class="review-value">{{ formatDepartment(userData.department) }}</span>
                  </div>
                  <div class="review-item" v-if="userData.jobTitle">
                    <span class="review-label">Job Title:</span>
                    <span class="review-value">{{ userData.jobTitle }}</span>
                  </div>
                </div>
              </div>

              <div class="review-section">
                <h4 class="review-title">
                  <i class="fas fa-user-shield"></i>
                  Role & Permissions
                </h4>
                <div class="review-content">
                  <div class="review-item">
                    <span class="review-label">Role:</span>
                    <span class="review-value">{{ getSelectedRole()?.name }}</span>
                  </div>
                  <div class="review-item" v-if="userData.additionalPermissions.length > 0">
                    <span class="review-label">Additional Permissions:</span>
                    <div class="review-tags">
                      <span 
                        v-for="permId in userData.additionalPermissions" 
                        :key="permId" 
                        class="review-tag"
                      >
                        {{ getPermissionName(permId) }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="review-section">
                <h4 class="review-title">
                  <i class="fas fa-users"></i>
                  Team Assignment
                </h4>
                <div class="review-content">
                  <div class="review-item" v-if="userData.primaryTeamId">
                    <span class="review-label">Primary Team:</span>
                    <span class="review-value">{{ getTeamName(userData.primaryTeamId) }}</span>
                  </div>
                  <div class="review-item" v-if="userData.additionalTeams.length > 0">
                    <span class="review-label">Additional Teams:</span>
                    <div class="review-tags">
                      <span 
                        v-for="teamId in userData.additionalTeams" 
                        :key="teamId" 
                        class="review-tag"
                      >
                        {{ getTeamName(teamId) }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="review-section">
                <h4 class="review-title">
                  <i class="fas fa-cog"></i>
                  Account Settings
                </h4>
                <div class="review-content">
                  <div class="review-item">
                    <span class="review-label">Status:</span>
                    <span class="review-value status" :class="userData.status">{{ formatStatus(userData.status) }}</span>
                  </div>
                  <div class="review-item">
                    <span class="review-label">Access Level:</span>
                    <span class="review-value">{{ formatAccessLevel(userData.accessLevel) }}</span>
                  </div>
                  <div class="review-item">
                    <span class="review-label">Security:</span>
                    <div class="review-security">
                      <span v-if="userData.security.requireMFA" class="security-item enabled">
                        <i class="fas fa-shield-alt"></i>
                        MFA Required
                      </span>
                      <span v-if="userData.security.forcePasswordChange" class="security-item enabled">
                        <i class="fas fa-key"></i>
                        Password Change Required
                      </span>
                      <span v-if="userData.security.restrictIPAccess" class="security-item enabled">
                        <i class="fas fa-lock"></i>
                        IP Restricted
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="creation-options">
              <h4 class="section-title">Creation Options</h4>
              <div class="options-grid">
                <label class="option-toggle">
                  <input 
                    type="checkbox" 
                    v-model="creationOptions.sendWelcomeEmail"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="option-info">
                    <div class="option-name">Send Welcome Email</div>
                    <div class="option-description">Send account setup instructions to user</div>
                  </div>
                </label>
                <label class="option-toggle">
                  <input 
                    type="checkbox" 
                    v-model="creationOptions.generateTempPassword"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="option-info">
                    <div class="option-name">Generate Temporary Password</div>
                    <div class="option-description">Create a temporary password for initial login</div>
                  </div>
                </label>
                <label class="option-toggle">
                  <input 
                    type="checkbox" 
                    v-model="creationOptions.notifyManager"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="option-info">
                    <div class="option-name">Notify Manager</div>
                    <div class="option-description">Send notification to assigned manager</div>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="wizard-footer">
        <div class="footer-actions">
          <button 
            v-if="currentStep > 1" 
            @click="previousStep" 
            class="btn-secondary"
          >
            <i class="fas fa-chevron-left"></i>
            Previous
          </button>
          <div class="spacer"></div>
          <button 
            v-if="currentStep < steps.length" 
            @click="nextStep" 
            class="btn-primary"
            :disabled="!canProceed"
          >
            Next
            <i class="fas fa-chevron-right"></i>
          </button>
          <button 
            v-if="currentStep === steps.length" 
            @click="createUser" 
            class="btn-success"
            :disabled="isCreating"
          >
            <i v-if="isCreating" class="fas fa-spinner fa-spin"></i>
            <i v-else class="fas fa-user-plus"></i>
            {{ isCreating ? 'Creating...' : 'Create User' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
import { rbacService } from '@/services/rbacService'
import api from '@/services/api'

interface UserData {
  firstName: string
  lastName: string
  email: string
  phone: string
  department: string
  jobTitle: string
  managerId: string
  roleId: string
  additionalPermissions: string[]
  primaryTeamId: string
  additionalTeams: string[]
  status: 'active' | 'pending' | 'suspended'
  accessLevel: 'full' | 'limited' | 'read_only'
  sessionTimeout: number
  expiryDate: string
  notifications: string[]
  settings: {
    allowDirectMessages: boolean
    showOnlineStatus: boolean
    emailNotifications: boolean
  }
  security: {
    requireMFA: boolean
    forcePasswordChange: boolean
    restrictIPAccess: boolean
  }
}

interface Role {
  id: string
  name: string
  description: string
  icon: string
  permissions: string[]
}

interface Permission {
  id: string
  name: string
  description: string
  icon: string
}

interface Team {
  id: string
  name: string
  description: string
  memberCount: number
  leadName: string
}

interface Manager {
  id: string
  name: string
}

interface NotificationType {
  id: string
  name: string
  description: string
}

interface WizardStep {
  id: string
  title: string
  description: string
}

const emit = defineEmits(['close', 'user-created'])
const notificationStore = useNotificationStore()

// Reactive data
const currentStep = ref(1)
const isCreating = ref(false)
const errors = ref<Record<string, string>>({})

const userData = reactive<UserData>({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  department: '',
  jobTitle: '',
  managerId: '',
  roleId: '',
  additionalPermissions: [],
  primaryTeamId: '',
  additionalTeams: [],
  status: 'active',
  accessLevel: 'full',
  sessionTimeout: 60,
  expiryDate: '',
  notifications: ['system_updates', 'security_alerts'],
  settings: {
    allowDirectMessages: true,
    showOnlineStatus: true,
    emailNotifications: true
  },
  security: {
    requireMFA: false,
    forcePasswordChange: true,
    restrictIPAccess: false
  }
})

const creationOptions = reactive({
  sendWelcomeEmail: true,
  generateTempPassword: true,
  notifyManager: true
})

// Wizard steps configuration
const steps: WizardStep[] = [
  {
    id: 'basic',
    title: 'Basic Info',
    description: 'Personal details'
  },
  {
    id: 'role',
    title: 'Role & Permissions',
    description: 'Access configuration'
  },
  {
    id: 'team',
    title: 'Team Assignment',
    description: 'Team membership'
  },
  {
    id: 'settings',
    title: 'Account Settings',
    description: 'Security & preferences'
  },
  {
    id: 'review',
    title: 'Review',
    description: 'Confirm details'
  }
]

// API data refs
const roles = ref<Role[]>([])
const additionalPermissions = ref<Permission[]>([])
const teams = ref<Team[]>([])
const managers = ref<Manager[]>([])
const notificationTypes = ref<NotificationType[]>([])

// Loading states
const loadingRoles = ref(false)
const loadingTeams = ref(false)
const loadingManagers = ref(false)


// Computed properties
const canProceed = computed(() => {
  switch (currentStep.value) {
    case 1:
      return userData.firstName && userData.lastName && userData.email && isValidEmail(userData.email)
    case 2:
      return userData.roleId
    case 3:
      return userData.primaryTeamId
    case 4:
      return true
    case 5:
      return true
    default:
      return false
  }
})

const selectedRolePermissions = computed(() => {
  const role = roles.value.find(r => r.id === userData.roleId)
  if (!role) return []
  
  return role.permissions.map(permId => {
    // Mock permission details
    return {
      id: permId,
      name: formatPermissionName(permId),
      description: `Access to ${formatPermissionName(permId).toLowerCase()}`,
      icon: getPermissionIcon(permId)
    }
  })
})

// Methods
const closeWizard = () => {
  emit('close')
}

const nextStep = () => {
  if (validateCurrentStep()) {
    currentStep.value++
  }
}

const previousStep = () => {
  currentStep.value--
  errors.value = {}
}

const validateCurrentStep = (): boolean => {
  errors.value = {}
  
  switch (currentStep.value) {
    case 1:
      if (!userData.firstName) errors.value.firstName = 'First name is required'
      if (!userData.lastName) errors.value.lastName = 'Last name is required'
      if (!userData.email) {
        errors.value.email = 'Email is required'
      } else if (!isValidEmail(userData.email)) {
        errors.value.email = 'Please enter a valid email address'
      }
      break
    case 2:
      if (!userData.roleId) errors.value.roleId = 'Please select a role'
      break
    case 3:
      if (!userData.primaryTeamId) errors.value.primaryTeamId = 'Please select a primary team'
      break
  }
  
  return Object.keys(errors.value).length === 0
}

const selectRole = (roleId: string) => {
  userData.roleId = roleId
  errors.value.roleId = ''
}

// API functions
const fetchRoles = async () => {
  loadingRoles.value = true
  try {
    const fetchedRoles = await rbacService.getRoles()
    roles.value = fetchedRoles.map(role => ({
      id: role.id,
      name: role.name,
      description: role.description || `${role.name} role with system permissions`,
      icon: getRoleIcon(role.name),
      permissions: role.permissions?.map(p => p.name) || []
    }))
  } catch (error) {
    console.error('Failed to fetch roles:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Failed to Load Roles',
      message: 'Could not load available roles. Please try again.'
    })
  } finally {
    loadingRoles.value = false
  }
}

const fetchTeams = async () => {
  loadingTeams.value = true
  try {
    const response = await api.get('/admin/teams')
    if (response.data.success) {
      teams.value = response.data.data.map((team: any) => ({
        id: team.id,
        name: team.name,
        description: team.description || `${team.name} team`,
        memberCount: team.memberCount || 0,
        leadName: team.leadName || 'No lead assigned'
      }))
    }
  } catch (error) {
    console.error('Failed to fetch teams:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Failed to Load Teams',
      message: 'Could not load available teams. Please try again.'
    })
  } finally {
    loadingTeams.value = false
  }
}

const fetchManagers = async () => {
  loadingManagers.value = true
  try {
    const response = await api.get('/admin/users/managers')
    if (response.data.success) {
      managers.value = response.data.data.map((manager: any) => ({
        id: manager.id,
        name: `${manager.firstName} ${manager.lastName}`
      }))
    }
  } catch (error) {
    console.error('Failed to fetch managers:', error)
    // Use fallback empty array if managers endpoint fails
    managers.value = []
  } finally {
    loadingManagers.value = false
  }
}

const fetchAdditionalPermissions = async () => {
  try {
    const permissions = await rbacService.getPermissions()
    additionalPermissions.value = permissions.map(permission => ({
      id: permission.id,
      name: permission.name,
      description: permission.description || `${permission.name} permission`,
      icon: getPermissionIcon(permission.resource || permission.name)
    }))
  } catch (error) {
    console.error('Failed to fetch permissions:', error)
    // Set default additional permissions if API fails
    additionalPermissions.value = [
      {
        id: 'advanced_analytics',
        name: 'Advanced Analytics',
        description: 'Access to detailed analytics and reporting',
        icon: 'fas fa-chart-line'
      },
      {
        id: 'api_access',
        name: 'API Access',
        description: 'Access to platform APIs and integrations',
        icon: 'fas fa-code'
      },
      {
        id: 'export_data',
        name: 'Data Export',
        description: 'Export data and generate reports',
        icon: 'fas fa-download'
      },
      {
        id: 'billing_access',
        name: 'Billing Access',
        description: 'View and manage billing information',
        icon: 'fas fa-credit-card'
      }
    ]
  }
}

const initializeNotificationTypes = () => {
  notificationTypes.value = [
    {
      id: 'system_updates',
      name: 'System Updates',
      description: 'Platform updates and maintenance notifications'
    },
    {
      id: 'security_alerts',
      name: 'Security Alerts',
      description: 'Security-related notifications and alerts'
    },
    {
      id: 'campaign_notifications',
      name: 'Campaign Notifications',
      description: 'Campaign performance and status updates'
    },
    {
      id: 'team_updates',
      name: 'Team Updates',
      description: 'Team activity and collaboration notifications'
    },
    {
      id: 'billing_notifications',
      name: 'Billing Notifications',
      description: 'Payment and billing related notifications'
    }
  ]
}

const createUser = async () => {
  isCreating.value = true
  
  try {
    const userPayload = {
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      phone: userData.phone,
      department: userData.department,
      jobTitle: userData.jobTitle,
      managerId: userData.managerId || null,
      roleId: userData.roleId,
      additionalPermissions: userData.additionalPermissions,
      primaryTeamId: userData.primaryTeamId,
      additionalTeams: userData.additionalTeams,
      status: userData.status,
      accessLevel: userData.accessLevel,
      sessionTimeout: userData.sessionTimeout,
      expiryDate: userData.expiryDate || null,
      notifications: userData.notifications,
      settings: userData.settings,
      security: userData.security,
      sendWelcomeEmail: creationOptions.sendWelcomeEmail,
      generateTempPassword: creationOptions.generateTempPassword,
      notifyManager: creationOptions.notifyManager
    }

    const response = await api.post('/admin/users', userPayload)
    
    if (response.data.success) {
      const newUser = response.data.data
      emit('user-created', newUser)
      
      notificationStore.addNotification({
        type: 'success',
        title: 'User Created Successfully',
        message: `User account for ${userData.firstName} ${userData.lastName} has been created`
      })
      
      closeWizard()
    } else {
      throw new Error(response.data.message || 'Failed to create user')
    }
  } catch (error: any) {
    console.error('User creation failed:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'User Creation Failed',
      message: error.response?.data?.message || error.message || 'An error occurred while creating the user account'
    })
  } finally {
    isCreating.value = false
  }
}

// Utility functions
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

const getSelectedRole = () => {
  return roles.value.find(r => r.id === userData.roleId)
}

const getPermissionName = (permId: string): string => {
  const permission = additionalPermissions.value.find(p => p.id === permId)
  return permission?.name || formatPermissionName(permId)
}

const getTeamName = (teamId: string): string => {
  const team = teams.value.find(t => t.id === teamId)
  return team?.name || 'Unknown Team'
}

const formatPermissionName = (permId: string): string => {
  return permId.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}

const formatDepartment = (dept: string): string => {
  return dept.charAt(0).toUpperCase() + dept.slice(1)
}

const formatStatus = (status: string): string => {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const formatAccessLevel = (level: string): string => {
  return level.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}

const getRoleIcon = (roleName: string): string => {
  const iconMap: Record<string, string> = {
    'Administrator': 'fas fa-crown',
    'Admin': 'fas fa-crown',
    'Super Admin': 'fas fa-crown',
    'Agency Manager': 'fas fa-building',
    'Agency': 'fas fa-building',
    'Media Buyer': 'fas fa-bullhorn',
    'MediaBuyer': 'fas fa-bullhorn',
    'Tech Support': 'fas fa-headset',
    'TechSupport': 'fas fa-headset',
    'Support': 'fas fa-headset'
  }
  return iconMap[roleName] || 'fas fa-user'
}

const getPermissionIcon = (permId: string): string => {
  const iconMap: Record<string, string> = {
    user_management: 'fas fa-users',
    system_settings: 'fas fa-cogs',
    audit_logs: 'fas fa-list-alt',
    financial_management: 'fas fa-dollar-sign',
    team_management: 'fas fa-users-cog',
    campaign_management: 'fas fa-bullhorn',
    client_management: 'fas fa-handshake',
    campaign_creation: 'fas fa-plus-circle',
    campaign_optimization: 'fas fa-chart-line',
    performance_analytics: 'fas fa-analytics',
    user_support: 'fas fa-life-ring',
    system_monitoring: 'fas fa-desktop',
    ticket_management: 'fas fa-ticket-alt',
    advanced_analytics: 'fas fa-chart-line',
    api_access: 'fas fa-code',
    export_data: 'fas fa-download',
    billing_access: 'fas fa-credit-card'
  }
  return iconMap[permId] || 'fas fa-circle'
}

// Lifecycle
onMounted(async () => {
  // Initialize data from APIs
  initializeNotificationTypes()
  
  // Fetch data in parallel for better performance
  await Promise.all([
    fetchRoles(),
    fetchTeams(),
    fetchManagers(),
    fetchAdditionalPermissions()
  ])
})
</script>

<style scoped>
.user-setup-wizard {
  @apply fixed inset-0 z-50 flex items-center justify-center;
}

.wizard-overlay {
  @apply absolute inset-0 bg-black bg-opacity-50;
}

.wizard-container {
  @apply relative bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[95vh] overflow-hidden;
}

.wizard-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200 bg-gray-50;
}

.header-content {
  @apply flex-1;
}

.wizard-title {
  @apply text-xl font-semibold text-gray-900 flex items-center gap-3;
}

.wizard-subtitle {
  @apply text-sm text-gray-600 mt-1;
}

.close-btn {
  @apply p-2 text-gray-400 hover:text-gray-600 rounded-lg transition-colors;
}

.wizard-progress {
  @apply p-6 bg-gray-50 border-b border-gray-200;
}

.progress-steps {
  @apply flex items-center justify-between mb-4;
}

.progress-step {
  @apply flex items-center gap-3 flex-1;
}

.progress-step.disabled {
  @apply opacity-50;
}

.step-indicator {
  @apply w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors;
}

.progress-step.active .step-indicator {
  @apply bg-blue-500 text-white;
}

.progress-step.completed .step-indicator {
  @apply bg-green-500 text-white;
}

.progress-step:not(.active):not(.completed) .step-indicator {
  @apply bg-gray-300 text-gray-600;
}

.step-info {
  @apply flex-1 min-w-0;
}

.step-title {
  @apply text-sm font-medium text-gray-900;
}

.step-description {
  @apply text-xs text-gray-600;
}

.progress-bar {
  @apply w-full h-2 bg-gray-200 rounded-full overflow-hidden;
}

.progress-fill {
  @apply h-full bg-blue-500 transition-all duration-300;
}

.wizard-content {
  @apply p-6 max-h-[60vh] overflow-y-auto;
}

.wizard-step {
  @apply space-y-6;
}

.step-header {
  @apply text-center;
}

.step-title {
  @apply text-lg font-semibold text-gray-900 flex items-center justify-center gap-2;
}

.step-description {
  @apply text-gray-600 mt-2;
}

.step-content {
  @apply space-y-6;
}

.form-grid {
  @apply grid grid-cols-1 md:grid-cols-2 gap-4;
}

.form-group {
  @apply space-y-2;
}

.form-group.full-width {
  @apply md:col-span-2;
}

.form-label {
  @apply block text-sm font-medium text-gray-700;
}

.form-label.required::after {
  content: '*';
  @apply text-red-500 ml-1;
}

.form-input,
.form-select {
  @apply w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors;
}

.form-input.error,
.form-select.error {
  @apply border-red-500 focus:ring-red-500 focus:border-red-500;
}

.error-message {
  @apply text-sm text-red-600;
}

.section-title {
  @apply text-base font-semibold text-gray-900 mb-4;
}

/* Role Selection */
.role-cards {
  @apply grid grid-cols-1 md:grid-cols-2 gap-4;
}

.role-card {
  @apply p-4 border border-gray-200 rounded-lg cursor-pointer transition-all hover:border-blue-300 hover:shadow-md;
}

.role-card.selected {
  @apply border-blue-500 bg-blue-50 shadow-md;
}

.role-icon {
  @apply w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-xl text-gray-600 mb-3;
}

.role-card.selected .role-icon {
  @apply bg-blue-100 text-blue-600;
}

.role-name {
  @apply font-semibold text-gray-900 mb-2;
}

.role-description {
  @apply text-sm text-gray-600 mb-3;
}

.permission-count {
  @apply text-xs text-blue-600 font-medium;
}

/* Permissions */
.permissions-grid {
  @apply grid grid-cols-1 md:grid-cols-2 gap-3;
}

.permission-item {
  @apply flex items-center gap-3 p-3 bg-gray-50 rounded-lg;
}

.permission-icon {
  @apply w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600;
}

.permission-info {
  @apply flex-1;
}

.permission-name {
  @apply font-medium text-gray-900;
}

.permission-description {
  @apply text-sm text-gray-600;
}

/* Toggles */
.permission-toggles,
.settings-grid,
.options-grid {
  @apply space-y-4;
}

.permission-toggle,
.setting-toggle,
.option-toggle,
.notification-toggle {
  @apply flex items-center gap-4 p-4 border border-gray-200 rounded-lg;
}

.toggle-input {
  @apply sr-only;
}

.toggle-slider {
  @apply relative w-12 h-6 bg-gray-300 rounded-full transition-colors cursor-pointer;
}

.toggle-slider::after {
  content: '';
  @apply absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform;
}

.toggle-input:checked + .toggle-slider {
  @apply bg-blue-500;
}

.toggle-input:checked + .toggle-slider::after {
  @apply transform translate-x-6;
}

.toggle-info,
.setting-info,
.option-info,
.notification-info {
  @apply flex-1;
}

.toggle-name,
.setting-name,
.option-name,
.notification-name {
  @apply font-medium text-gray-900;
}

.toggle-description,
.setting-description,
.option-description,
.notification-description {
  @apply text-sm text-gray-600 mt-1;
}

/* Teams */
.teams-grid {
  @apply grid grid-cols-1 gap-4;
}

.team-checkbox {
  @apply flex items-start gap-4 p-4 border border-gray-200 rounded-lg cursor-pointer transition-colors hover:bg-gray-50;
}

.team-checkbox.disabled {
  @apply opacity-50 cursor-not-allowed;
}

.checkbox-input {
  @apply sr-only;
}

.checkbox-custom {
  @apply w-5 h-5 border-2 border-gray-300 rounded flex items-center justify-center transition-colors mt-1;
}

.checkbox-input:checked + .checkbox-custom {
  @apply bg-blue-500 border-blue-500;
}

.checkbox-input:checked + .checkbox-custom::after {
  content: '✓';
  @apply text-white text-sm font-bold;
}

.team-info {
  @apply flex-1;
}

.team-name {
  @apply font-semibold text-gray-900;
}

.team-description {
  @apply text-sm text-gray-600 mt-1;
}

.team-stats {
  @apply flex items-center gap-4 text-xs text-gray-500 mt-2;
}

.member-count,
.team-lead {
  @apply flex items-center gap-1;
}

/* Review */
.review-sections {
  @apply space-y-6;
}

.review-section {
  @apply border border-gray-200 rounded-lg p-4;
}

.review-title {
  @apply text-base font-semibold text-gray-900 flex items-center gap-2 mb-4 pb-2 border-b border-gray-200;
}

.review-content {
  @apply space-y-3;
}

.review-item {
  @apply flex items-start gap-3;
}

.review-label {
  @apply text-sm font-medium text-gray-600 min-w-[120px];
}

.review-value {
  @apply text-sm text-gray-900;
}

.review-value.status {
  @apply px-2 py-1 rounded-full text-xs font-medium;
}

.review-value.status.active {
  @apply bg-green-100 text-green-800;
}

.review-value.status.pending {
  @apply bg-yellow-100 text-yellow-800;
}

.review-value.status.suspended {
  @apply bg-red-100 text-red-800;
}

.review-tags {
  @apply flex flex-wrap gap-2;
}

.review-tag {
  @apply px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full;
}

.review-security {
  @apply flex flex-wrap gap-2;
}

.security-item {
  @apply flex items-center gap-1 px-2 py-1 text-xs rounded-full;
}

.security-item.enabled {
  @apply bg-green-100 text-green-800;
}

.wizard-footer {
  @apply p-6 border-t border-gray-200 bg-gray-50;
}

.footer-actions {
  @apply flex items-center;
}

.spacer {
  @apply flex-1;
}

.btn-secondary {
  @apply flex items-center gap-2 px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors;
}

.btn-primary {
  @apply flex items-center gap-2 px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed;
}

.btn-success {
  @apply flex items-center gap-2 px-4 py-2 text-sm bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed;
}
</style>


