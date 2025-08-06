<template>
  <div class="team-setup-wizard">
    <div class="wizard-overlay" @click="closeWizard"></div>
    <div class="wizard-container">
      <div class="wizard-header">
        <div class="header-content">
          <h2 class="wizard-title">
            <i class="fas fa-users"></i>
            Team Setup Wizard
          </h2>
          <p class="wizard-subtitle">Create and configure a new team</p>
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
        <!-- Step 1: Team Information -->
        <div v-if="currentStep === 1" class="wizard-step">
          <div class="step-header">
            <h3 class="step-title">
              <i class="fas fa-info-circle"></i>
              Team Information
            </h3>
            <p class="step-description">Set up basic team information and structure</p>
          </div>
          <div class="step-content">
            <div class="form-grid">
              <div class="form-group full-width">
                <label class="form-label required">Team Name</label>
                <input 
                  v-model="teamData.name" 
                  type="text" 
                  class="form-input"
                  placeholder="Enter team name"
                  :class="{ 'error': errors.name }"
                >
                <span v-if="errors.name" class="error-message">{{ errors.name }}</span>
              </div>
              <div class="form-group">
                <label class="form-label required">Team Type</label>
                <select v-model="teamData.type" class="form-select" :class="{ 'error': errors.type }">
                  <option value="">Select team type</option>
                  <option value="creative">Creative Team</option>
                  <option value="media_buying">Media Buying Team</option>
                  <option value="account_management">Account Management</option>
                  <option value="strategy">Strategy Team</option>
                  <option value="analytics">Analytics Team</option>
                  <option value="development">Development Team</option>
                  <option value="support">Support Team</option>
                </select>
                <span v-if="errors.type" class="error-message">{{ errors.type }}</span>
              </div>
              <div class="form-group">
                <label class="form-label required">Department</label>
                <select v-model="teamData.department" class="form-select" :class="{ 'error': errors.department }">
                  <option value="">Select department</option>
                  <option value="marketing">Marketing</option>
                  <option value="sales">Sales</option>
                  <option value="operations">Operations</option>
                  <option value="technology">Technology</option>
                  <option value="finance">Finance</option>
                  <option value="hr">Human Resources</option>
                </select>
                <span v-if="errors.department" class="error-message">{{ errors.department }}</span>
              </div>
              <div class="form-group">
                <label class="form-label">Team Lead</label>
                <select v-model="teamData.leadId" class="form-select">
                  <option value="">Select team lead</option>
                  <option v-for="user in availableUsers" :key="user.id" :value="user.id">
                    {{ user.name }} - {{ user.role }}
                  </option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Parent Team</label>
                <select v-model="teamData.parentTeamId" class="form-select">
                  <option value="">No parent team</option>
                  <option v-for="team in existingTeams" :key="team.id" :value="team.id">
                    {{ team.name }} ({{ team.type }})
                  </option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Location</label>
                <select v-model="teamData.location" class="form-select">
                  <option value="">Select location</option>
                  <option value="remote">Remote</option>
                  <option value="new_york">New York</option>
                  <option value="los_angeles">Los Angeles</option>
                  <option value="chicago">Chicago</option>
                  <option value="london">London</option>
                  <option value="toronto">Toronto</option>
                </select>
              </div>
              <div class="form-group full-width">
                <label class="form-label">Description</label>
                <textarea 
                  v-model="teamData.description" 
                  class="form-textarea"
                  rows="3"
                  placeholder="Describe the team's purpose and responsibilities"
                ></textarea>
              </div>
            </div>

            <div class="team-goals">
              <h4 class="section-title">Team Goals & Objectives</h4>
              <div class="goals-list">
                <div 
                  v-for="(goal, index) in teamData.goals" 
                  :key="index" 
                  class="goal-item"
                >
                  <input 
                    v-model="goal.title" 
                    type="text" 
                    class="goal-input"
                    placeholder="Enter goal title"
                  >
                  <select v-model="goal.priority" class="goal-priority">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                  <button @click="removeGoal(index)" class="remove-goal">
                    <i class="fas fa-times"></i>
                  </button>
                </div>
                <button @click="addGoal" class="add-goal-btn">
                  <i class="fas fa-plus"></i>
                  Add Goal
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 2: Team Members -->
        <div v-if="currentStep === 2" class="wizard-step">
          <div class="step-header">
            <h3 class="step-title">
              <i class="fas fa-user-friends"></i>
              Team Members
            </h3>
            <p class="step-description">Add team members and assign roles</p>
          </div>
          <div class="step-content">
            <div class="member-search">
              <h4 class="section-title">Add Team Members</h4>
              <div class="search-section">
                <div class="search-input-group">
                  <input 
                    v-model="memberSearch" 
                    type="text" 
                    class="search-input"
                    placeholder="Search users by name, email, or role"
                    @input="searchUsers"
                  >
                  <button class="search-btn">
                    <i class="fas fa-search"></i>
                  </button>
                </div>
                <div class="search-filters">
                  <select v-model="searchFilters.role" class="filter-select">
                    <option value="">All Roles</option>
                    <option value="admin">Admin</option>
                    <option value="manager">Manager</option>
                    <option value="specialist">Specialist</option>
                    <option value="analyst">Analyst</option>
                    <option value="coordinator">Coordinator</option>
                  </select>
                  <select v-model="searchFilters.department" class="filter-select">
                    <option value="">All Departments</option>
                    <option value="marketing">Marketing</option>
                    <option value="sales">Sales</option>
                    <option value="operations">Operations</option>
                    <option value="technology">Technology</option>
                  </select>
                </div>
              </div>

              <div v-if="searchResults.length > 0" class="search-results">
                <div 
                  v-for="user in searchResults" 
                  :key="user.id" 
                  class="user-result"
                  :class="{ 'selected': isUserSelected(user.id) }"
                  @click="toggleUserSelection(user)"
                >
                  <div class="user-avatar">
                    <img v-if="user.avatar" :src="user.avatar" :alt="user.name">
                    <div v-else class="avatar-placeholder">
                      {{ getUserInitials(user.name) }}
                    </div>
                  </div>
                  <div class="user-info">
                    <div class="user-name">{{ user.name }}</div>
                    <div class="user-details">{{ user.email }} • {{ user.role }}</div>
                    <div class="user-department">{{ user.department }}</div>
                  </div>
                  <div class="user-status">
                    <span class="status-badge" :class="user.status">{{ user.status }}</span>
                  </div>
                  <div class="selection-indicator">
                    <i v-if="isUserSelected(user.id)" class="fas fa-check-circle"></i>
                    <i v-else class="far fa-circle"></i>
                  </div>
                </div>
              </div>
            </div>

            <div class="selected-members">
              <h4 class="section-title">Selected Team Members ({{ teamData.members.length }})</h4>
              <div v-if="teamData.members.length === 0" class="empty-state">
                <i class="fas fa-users"></i>
                <p>No team members selected yet</p>
                <p class="empty-hint">Search and select users to add them to the team</p>
              </div>
              <div v-else class="members-list">
                <div 
                  v-for="member in teamData.members" 
                  :key="member.userId" 
                  class="member-item"
                >
                  <div class="member-avatar">
                    <img v-if="member.avatar" :src="member.avatar" :alt="member.name">
                    <div v-else class="avatar-placeholder">
                      {{ getUserInitials(member.name) }}
                    </div>
                  </div>
                  <div class="member-info">
                    <div class="member-name">{{ member.name }}</div>
                    <div class="member-email">{{ member.email }}</div>
                  </div>
                  <div class="member-role-assignment">
                    <label class="role-label">Team Role:</label>
                    <select v-model="member.teamRole" class="role-select">
                      <option value="member">Member</option>
                      <option value="lead">Lead</option>
                      <option value="senior">Senior</option>
                      <option value="coordinator">Coordinator</option>
                      <option value="specialist">Specialist</option>
                    </select>
                  </div>
                  <div class="member-permissions">
                    <label class="permission-toggle">
                      <input 
                        type="checkbox" 
                        v-model="member.canManageTeam"
                        class="toggle-input"
                      >
                      <span class="toggle-slider"></span>
                      <span class="toggle-label">Can manage team</span>
                    </label>
                  </div>
                  <button @click="removeMember(member.userId)" class="remove-member">
                    <i class="fas fa-times"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 3: Permissions & Access -->
        <div v-if="currentStep === 3" class="wizard-step">
          <div class="step-header">
            <h3 class="step-title">
              <i class="fas fa-shield-alt"></i>
              Permissions & Access
            </h3>
            <p class="step-description">Configure team permissions and access levels</p>
          </div>
          <div class="step-content">
            <div class="permissions-section">
              <h4 class="section-title">Team Permissions</h4>
              <div class="permission-categories">
                <div 
                  v-for="category in permissionCategories" 
                  :key="category.id" 
                  class="permission-category"
                >
                  <div class="category-header">
                    <h5 class="category-title">
                      <i :class="category.icon"></i>
                      {{ category.name }}
                    </h5>
                    <p class="category-description">{{ category.description }}</p>
                  </div>
                  <div class="category-permissions">
                    <label 
                      v-for="permission in category.permissions" 
                      :key="permission.id" 
                      class="permission-item"
                    >
                      <input 
                        type="checkbox" 
                        :value="permission.id"
                        v-model="teamData.permissions"
                        class="checkbox-input"
                      >
                      <span class="checkbox-custom"></span>
                      <div class="permission-info">
                        <div class="permission-name">{{ permission.name }}</div>
                        <div class="permission-description">{{ permission.description }}</div>
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div class="access-settings">
              <h4 class="section-title">Access Settings</h4>
              <div class="access-options">
                <div class="access-option">
                  <label class="option-toggle">
                    <input 
                      type="checkbox" 
                      v-model="teamData.accessSettings.canCreateCampaigns"
                      class="toggle-input"
                    >
                    <span class="toggle-slider"></span>
                    <div class="option-info">
                      <div class="option-name">Create Campaigns</div>
                      <div class="option-description">Allow team to create new advertising campaigns</div>
                    </div>
                  </label>
                </div>
                <div class="access-option">
                  <label class="option-toggle">
                    <input 
                      type="checkbox" 
                      v-model="teamData.accessSettings.canManageClients"
                      class="toggle-input"
                    >
                    <span class="toggle-slider"></span>
                    <div class="option-info">
                      <div class="option-name">Manage Clients</div>
                      <div class="option-description">Allow team to manage client accounts and information</div>
                    </div>
                  </label>
                </div>
                <div class="access-option">
                  <label class="option-toggle">
                    <input 
                      type="checkbox" 
                      v-model="teamData.accessSettings.canViewReports"
                      class="toggle-input"
                    >
                    <span class="toggle-slider"></span>
                    <div class="option-info">
                      <div class="option-name">View Reports</div>
                      <div class="option-description">Allow team to access performance reports and analytics</div>
                    </div>
                  </label>
                </div>
                <div class="access-option">
                  <label class="option-toggle">
                    <input 
                      type="checkbox" 
                      v-model="teamData.accessSettings.canManageBudgets"
                      class="toggle-input"
                    >
                    <span class="toggle-slider"></span>
                    <div class="option-info">
                      <div class="option-name">Manage Budgets</div>
                      <div class="option-description">Allow team to modify campaign budgets and spending</div>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <div class="resource-access">
              <h4 class="section-title">Resource Access</h4>
              <div class="resource-grid">
                <div class="resource-section">
                  <h5 class="resource-title">Accessible Clients</h5>
                  <div class="client-selection">
                    <label class="select-all">
                      <input 
                        type="checkbox" 
                        :checked="allClientsSelected"
                        @change="toggleAllClients"
                        class="checkbox-input"
                      >
                      <span class="checkbox-custom"></span>
                      <span>All Clients</span>
                    </label>
                    <div class="client-list">
                      <label 
                        v-for="client in availableClients" 
                        :key="client.id" 
                        class="client-item"
                      >
                        <input 
                          type="checkbox" 
                          :value="client.id"
                          v-model="teamData.accessibleClients"
                          class="checkbox-input"
                        >
                        <span class="checkbox-custom"></span>
                        <div class="client-info">
                          <div class="client-name">{{ client.name }}</div>
                          <div class="client-industry">{{ client.industry }}</div>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>

                <div class="resource-section">
                  <h5 class="resource-title">Platform Access</h5>
                  <div class="platform-selection">
                    <label 
                      v-for="platform in availablePlatforms" 
                      :key="platform.id" 
                      class="platform-item"
                    >
                      <input 
                        type="checkbox" 
                        :value="platform.id"
                        v-model="teamData.accessiblePlatforms"
                        class="checkbox-input"
                      >
                      <span class="checkbox-custom"></span>
                      <div class="platform-info">
                        <i :class="platform.icon" class="platform-icon"></i>
                        <span class="platform-name">{{ platform.name }}</span>
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 4: Review & Create -->
        <div v-if="currentStep === 4" class="wizard-step">
          <div class="step-header">
            <h3 class="step-title">
              <i class="fas fa-check-circle"></i>
              Review & Create
            </h3>
            <p class="step-description">Review team configuration before creating</p>
          </div>
          <div class="step-content">
            <div class="review-sections">
              <div class="review-section">
                <h4 class="review-title">
                  <i class="fas fa-info-circle"></i>
                  Team Information
                </h4>
                <div class="review-content">
                  <div class="review-item">
                    <span class="review-label">Name:</span>
                    <span class="review-value">{{ teamData.name }}</span>
                  </div>
                  <div class="review-item">
                    <span class="review-label">Type:</span>
                    <span class="review-value">{{ formatTeamType(teamData.type) }}</span>
                  </div>
                  <div class="review-item">
                    <span class="review-label">Department:</span>
                    <span class="review-value">{{ formatDepartment(teamData.department) }}</span>
                  </div>
                  <div class="review-item" v-if="teamData.leadId">
                    <span class="review-label">Team Lead:</span>
                    <span class="review-value">{{ getTeamLeadName() }}</span>
                  </div>
                  <div class="review-item" v-if="teamData.location">
                    <span class="review-label">Location:</span>
                    <span class="review-value">{{ formatLocation(teamData.location) }}</span>
                  </div>
                  <div class="review-item" v-if="teamData.goals.length > 0">
                    <span class="review-label">Goals:</span>
                    <div class="review-goals">
                      <span 
                        v-for="goal in teamData.goals" 
                        :key="goal.title" 
                        class="goal-tag"
                        :class="goal.priority"
                      >
                        {{ goal.title }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="review-section">
                <h4 class="review-title">
                  <i class="fas fa-user-friends"></i>
                  Team Members ({{ teamData.members.length }})
                </h4>
                <div class="review-content">
                  <div v-if="teamData.members.length === 0" class="empty-review">
                    <span class="empty-text">No team members added</span>
                  </div>
                  <div v-else class="members-review">
                    <div 
                      v-for="member in teamData.members" 
                      :key="member.userId" 
                      class="member-review"
                    >
                      <div class="member-avatar-small">
                        <img v-if="member.avatar" :src="member.avatar" :alt="member.name">
                        <div v-else class="avatar-placeholder-small">
                          {{ getUserInitials(member.name) }}
                        </div>
                      </div>
                      <div class="member-details">
                        <div class="member-name">{{ member.name }}</div>
                        <div class="member-role">{{ formatTeamRole(member.teamRole) }}</div>
                      </div>
                      <div v-if="member.canManageTeam" class="member-badge">
                        <span class="badge manager">Manager</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="review-section">
                <h4 class="review-title">
                  <i class="fas fa-shield-alt"></i>
                  Permissions & Access
                </h4>
                <div class="review-content">
                  <div class="review-item">
                    <span class="review-label">Permissions:</span>
                    <div class="review-tags">
                      <span 
                        v-for="permissionId in teamData.permissions.slice(0, 5)" 
                        :key="permissionId" 
                        class="review-tag"
                      >
                        {{ getPermissionName(permissionId) }}
                      </span>
                      <span v-if="teamData.permissions.length > 5" class="review-tag more">
                        +{{ teamData.permissions.length - 5 }} more
                      </span>
                    </div>
                  </div>
                  <div class="review-item">
                    <span class="review-label">Accessible Clients:</span>
                    <span class="review-value">{{ teamData.accessibleClients.length }} client(s)</span>
                  </div>
                  <div class="review-item">
                    <span class="review-label">Platform Access:</span>
                    <div class="review-platforms">
                      <span 
                        v-for="platformId in teamData.accessiblePlatforms" 
                        :key="platformId" 
                        class="platform-badge"
                      >
                        <i :class="getPlatformIcon(platformId)"></i>
                        {{ getPlatformName(platformId) }}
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
                    v-model="creationOptions.sendInvitations"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="option-info">
                    <div class="option-name">Send Team Invitations</div>
                    <div class="option-description">Automatically send invitations to team members</div>
                  </div>
                </label>
                <label class="option-toggle">
                  <input 
                    type="checkbox" 
                    v-model="creationOptions.createSlackChannel"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="option-info">
                    <div class="option-name">Create Slack Channel</div>
                    <div class="option-description">Create a dedicated Slack channel for the team</div>
                  </div>
                </label>
                <label class="option-toggle">
                  <input 
                    type="checkbox" 
                    v-model="creationOptions.setupCalendar"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="option-info">
                    <div class="option-name">Setup Team Calendar</div>
                    <div class="option-description">Create a shared calendar for team events and meetings</div>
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
            @click="createTeam" 
            class="btn-success"
            :disabled="isCreating"
          >
            <i v-if="isCreating" class="fas fa-spinner fa-spin"></i>
            <i v-else class="fas fa-users"></i>
            {{ isCreating ? 'Creating...' : 'Create Team' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
import { api } from '@/services/api'

interface TeamMember {
  userId: string
  name: string
  email: string
  avatar?: string
  teamRole: string
  canManageTeam: boolean
}

interface TeamGoal {
  title: string
  priority: 'low' | 'medium' | 'high'
}

interface TeamData {
  name: string
  type: string
  department: string
  leadId: string
  parentTeamId: string
  location: string
  description: string
  goals: TeamGoal[]
  members: TeamMember[]
  permissions: string[]
  accessSettings: {
    canCreateCampaigns: boolean
    canManageClients: boolean
    canViewReports: boolean
    canManageBudgets: boolean
  }
  accessibleClients: string[]
  accessiblePlatforms: string[]
}

const emit = defineEmits(['close', 'team-created'])
const notificationStore = useNotificationStore()

// Reactive data
const currentStep = ref(1)
const isCreating = ref(false)
const errors = ref<Record<string, string>>({})
const memberSearch = ref('')
const searchResults = ref<any[]>([])

const teamData = reactive<TeamData>({
  name: '',
  type: '',
  department: '',
  leadId: '',
  parentTeamId: '',
  location: '',
  description: '',
  goals: [],
  members: [],
  permissions: [],
  accessSettings: {
    canCreateCampaigns: true,
    canManageClients: false,
    canViewReports: true,
    canManageBudgets: false
  },
  accessibleClients: [],
  accessiblePlatforms: []
})

const searchFilters = reactive({
  role: '',
  department: ''
})

const creationOptions = reactive({
  sendInvitations: true,
  createSlackChannel: false,
  setupCalendar: false
})

// Static data
const steps = [
  { id: 'info', title: 'Information', description: 'Team details' },
  { id: 'members', title: 'Members', description: 'Add team members' },
  { id: 'permissions', title: 'Permissions', description: 'Set permissions' },
  { id: 'review', title: 'Review', description: 'Create team' }
]

// Reactive data for API responses
const availableUsers = ref<any[]>([])
const loadingUsers = ref(false)

const existingTeams = ref<any[]>([])
const loadingTeams = ref(false)

const permissionCategories = [
  {
    id: 'campaigns',
    name: 'Campaign Management',
    description: 'Permissions related to campaign creation and management',
    icon: 'fas fa-bullhorn',
    permissions: [
      { id: 'create_campaigns', name: 'Create Campaigns', description: 'Create new advertising campaigns' },
      { id: 'edit_campaigns', name: 'Edit Campaigns', description: 'Modify existing campaigns' },
      { id: 'delete_campaigns', name: 'Delete Campaigns', description: 'Remove campaigns' },
      { id: 'pause_campaigns', name: 'Pause/Resume Campaigns', description: 'Control campaign status' }
    ]
  },
  {
    id: 'clients',
    name: 'Client Management',
    description: 'Permissions for managing client accounts and relationships',
    icon: 'fas fa-handshake',
    permissions: [
      { id: 'view_clients', name: 'View Clients', description: 'Access client information' },
      { id: 'create_clients', name: 'Create Clients', description: 'Add new client accounts' },
      { id: 'edit_clients', name: 'Edit Clients', description: 'Modify client information' },
      { id: 'delete_clients', name: 'Delete Clients', description: 'Remove client accounts' }
    ]
  },
  {
    id: 'reporting',
    name: 'Reporting & Analytics',
    description: 'Access to reports and performance data',
    icon: 'fas fa-chart-bar',
    permissions: [
      { id: 'view_reports', name: 'View Reports', description: 'Access performance reports' },
      { id: 'export_reports', name: 'Export Reports', description: 'Download report data' },
      { id: 'create_dashboards', name: 'Create Dashboards', description: 'Build custom dashboards' },
      { id: 'share_reports', name: 'Share Reports', description: 'Share reports with others' }
    ]
  }
]

const availableClients = ref<any[]>([])
const loadingClients = ref(false)

const availablePlatforms = ref([
  { id: 'facebook', name: 'Facebook', icon: 'fab fa-facebook' },
  { id: 'instagram', name: 'Instagram', icon: 'fab fa-instagram' },
  { id: 'google', name: 'Google Ads', icon: 'fab fa-google' },
  { id: 'tiktok', name: 'TikTok', icon: 'fab fa-tiktok' },
  { id: 'linkedin', name: 'LinkedIn', icon: 'fab fa-linkedin' },
  { id: 'snapchat', name: 'Snapchat', icon: 'fab fa-snapchat' }
])

// Computed properties
const canProceed = computed(() => {
  switch (currentStep.value) {
    case 1:
      return teamData.name && teamData.type && teamData.department
    case 2:
      return true // Members are optional
    case 3:
      return true // Permissions are optional
    case 4:
      return true
    default:
      return false
  }
})

const allClientsSelected = computed(() => {
  return teamData.accessibleClients.length === availableClients.value.length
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
      if (!teamData.name) errors.value.name = 'Team name is required'
      if (!teamData.type) errors.value.type = 'Team type is required'
      if (!teamData.department) errors.value.department = 'Department is required'
      break
  }
  
  return Object.keys(errors.value).length === 0
}

// Goal management
const addGoal = () => {
  teamData.goals.push({ title: '', priority: 'medium' })
}

const removeGoal = (index: number) => {
  teamData.goals.splice(index, 1)
}

// API functions
const fetchUsers = async () => {
  loadingUsers.value = true
  try {
    const response = await api.get('/admin/users/directory')
    if (response.data.success) {
      availableUsers.value = response.data.data.map((user: any) => ({
        id: user.id,
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        role: user.primaryRole || 'User',
        department: user.department || 'General',
        status: user.status,
        avatar: user.avatar
      }))
      // Initialize search results with all users
      searchResults.value = availableUsers.value
    }
  } catch (error) {
    console.error('Failed to fetch users:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Failed to Load Users',
      message: 'Could not load available users. Please try again.'
    })
  } finally {
    loadingUsers.value = false
  }
}

const fetchTeams = async () => {
  loadingTeams.value = true
  try {
    const response = await api.get('/admin/teams')
    if (response.data.success) {
      existingTeams.value = response.data.data.map((team: any) => ({
        id: team.id,
        name: team.name,
        type: team.type || 'general'
      }))
    }
  } catch (error) {
    console.error('Failed to fetch teams:', error)
    // Set empty array as fallback
    existingTeams.value = []
  } finally {
    loadingTeams.value = false
  }
}

const fetchClients = async () => {
  loadingClients.value = true
  try {
    const response = await api.get('/admin/clients')
    if (response.data.success) {
      availableClients.value = response.data.data.map((client: any) => ({
        id: client.id,
        name: client.name,
        industry: client.industry || 'General'
      }))
    }
  } catch (error) {
    console.error('Failed to fetch clients:', error)
    // Set default clients as fallback
    availableClients.value = [
      { id: 'client_001', name: 'Sample Client 1', industry: 'Technology' },
      { id: 'client_002', name: 'Sample Client 2', industry: 'Retail' }
    ]
  } finally {
    loadingClients.value = false
  }
}

// Member management
const searchUsers = () => {
  const query = memberSearch.value.toLowerCase()
  searchResults.value = availableUsers.value.filter(user => 
    user.name.toLowerCase().includes(query) ||
    user.email.toLowerCase().includes(query) ||
    user.role.toLowerCase().includes(query)
  ).filter(user => {
    if (searchFilters.role && user.role.toLowerCase() !== searchFilters.role.toLowerCase()) return false
    if (searchFilters.department && user.department.toLowerCase() !== searchFilters.department.toLowerCase()) return false
    return true
  })
}

const isUserSelected = (userId: string): boolean => {
  return teamData.members.some(member => member.userId === userId)
}

const toggleUserSelection = (user: any) => {
  const existingIndex = teamData.members.findIndex(member => member.userId === user.id)
  
  if (existingIndex > -1) {
    teamData.members.splice(existingIndex, 1)
  } else {
    teamData.members.push({
      userId: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      teamRole: 'member',
      canManageTeam: false
    })
  }
}

const removeMember = (userId: string) => {
  const index = teamData.members.findIndex(member => member.userId === userId)
  if (index > -1) {
    teamData.members.splice(index, 1)
  }
}

// Client management
const toggleAllClients = () => {
  if (allClientsSelected.value) {
    teamData.accessibleClients = []
  } else {
    teamData.accessibleClients = availableClients.value.map(client => client.id)
  }
}

// Team creation
const createTeam = async () => {
  isCreating.value = true
  
  try {
    const teamPayload = {
      name: teamData.name,
      type: teamData.type,
      department: teamData.department,
      leadId: teamData.leadId || null,
      parentTeamId: teamData.parentTeamId || null,
      location: teamData.location,
      description: teamData.description,
      goals: teamData.goals,
      members: teamData.members.map(member => ({
        userId: member.userId,
        teamRole: member.teamRole,
        canManageTeam: member.canManageTeam
      })),
      permissions: teamData.permissions,
      accessSettings: teamData.accessSettings,
      accessibleClients: teamData.accessibleClients,
      accessiblePlatforms: teamData.accessiblePlatforms,
      creationOptions: {
        sendInvitations: creationOptions.sendInvitations,
        createSlackChannel: creationOptions.createSlackChannel,
        setupCalendar: creationOptions.setupCalendar
      }
    }

    const response = await api.post('/admin/teams', teamPayload)
    
    if (response.data.success) {
      const newTeam = response.data.data
      emit('team-created', newTeam)
      
      notificationStore.addNotification({
        type: 'success',
        title: 'Team Created Successfully',
        message: `Team "${teamData.name}" has been created with ${teamData.members.length} members`
      })
      
      closeWizard()
    } else {
      throw new Error(response.data.message || 'Failed to create team')
    }
  } catch (error: any) {
    console.error('Team creation failed:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Team Creation Failed',
      message: error.response?.data?.message || error.message || 'An error occurred while creating the team'
    })
  } finally {
    isCreating.value = false
  }
}

// Utility functions
const getUserInitials = (name: string): string => {
  return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2)
}

const getTeamLeadName = (): string => {
  const lead = availableUsers.value.find(user => user.id === teamData.leadId)
  return lead?.name || 'Unknown'
}

const getPermissionName = (permissionId: string): string => {
  for (const category of permissionCategories) {
    const permission = category.permissions.find(p => p.id === permissionId)
    if (permission) return permission.name
  }
  return 'Unknown'
}

const getPlatformName = (platformId: string): string => {
  const platform = availablePlatforms.value.find(p => p.id === platformId)
  return platform?.name || 'Unknown'
}

const getPlatformIcon = (platformId: string): string => {
  const platform = availablePlatforms.value.find(p => p.id === platformId)
  return platform?.icon || 'fas fa-globe'
}

const formatTeamType = (type: string): string => {
  return type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}

const formatDepartment = (department: string): string => {
  return department.charAt(0).toUpperCase() + department.slice(1)
}

const formatLocation = (location: string): string => {
  return location.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}

const formatTeamRole = (role: string): string => {
  return role.charAt(0).toUpperCase() + role.slice(1)
}

// Lifecycle
onMounted(async () => {
  // Initialize data from APIs
  await Promise.all([
    fetchUsers(),
    fetchTeams(),
    fetchClients()
  ])
})
</script>

<style scoped>
/* Reusing styles from previous wizards with team-specific additions */
.team-setup-wizard {
  @apply fixed inset-0 z-50 flex items-center justify-center;
}

.wizard-overlay {
  @apply absolute inset-0 bg-black bg-opacity-50;
}

.wizard-container {
  @apply relative bg-white rounded-lg shadow-xl max-w-5xl w-full mx-4 max-h-[95vh] overflow-hidden;
}

.wizard-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200;
}

.header-content {
  @apply flex-1;
}

.wizard-title {
  @apply text-2xl font-bold text-gray-900 flex items-center gap-3;
}

.wizard-subtitle {
  @apply text-gray-600 mt-1;
}

.close-btn {
  @apply p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors;
}

/* Progress styles */
.wizard-progress {
  @apply p-6 bg-gray-50 border-b border-gray-200;
}

.progress-steps {
  @apply flex justify-between mb-4;
}

.progress-step {
  @apply flex items-center gap-3 flex-1;
}

.progress-step:not(:last-child)::after {
  content: '';
  @apply flex-1 h-px bg-gray-300 ml-4;
}

.progress-step.completed:not(:last-child)::after {
  @apply bg-blue-500;
}

.step-indicator {
  @apply w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium;
  @apply bg-gray-200 text-gray-600;
}

.progress-step.active .step-indicator {
  @apply bg-blue-500 text-white;
}

.progress-step.completed .step-indicator {
  @apply bg-green-500 text-white;
}

.step-info {
  @apply text-left;
}

.step-title {
  @apply font-medium text-gray-900;
}

.step-description {
  @apply text-sm text-gray-500;
}

.progress-bar {
  @apply w-full bg-gray-200 rounded-full h-2;
}

.progress-fill {
  @apply bg-blue-500 h-2 rounded-full transition-all duration-300;
}

/* Content styles */
.wizard-content {
  @apply p-6 overflow-y-auto max-h-[60vh];
}

.wizard-step {
  @apply space-y-6;
}

.step-header {
  @apply text-center;
}

.step-title {
  @apply text-xl font-semibold text-gray-900 flex items-center justify-center gap-2;
}

.step-description {
  @apply text-gray-600 mt-2;
}

.step-content {
  @apply space-y-6;
}

/* Form styles */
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

.form-input, .form-select, .form-textarea {
  @apply w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.form-input.error, .form-select.error {
  @apply border-red-500 focus:ring-red-500 focus:border-red-500;
}

.error-message {
  @apply text-sm text-red-600;
}

.section-title {
  @apply text-lg font-semibold text-gray-900 mb-4;
}

/* Team goals */
.team-goals {
  @apply space-y-4;
}

.goals-list {
  @apply space-y-3;
}

.goal-item {
  @apply flex items-center gap-3;
}

.goal-input {
  @apply flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.goal-priority {
  @apply px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.remove-goal {
  @apply p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors;
}

.add-goal-btn {
  @apply flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors;
}

/* Member search */
.member-search {
  @apply space-y-4;
}

.search-section {
  @apply space-y-3;
}

.search-input-group {
  @apply flex gap-2;
}

.search-input {
  @apply flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.search-btn {
  @apply px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors;
}

.search-filters {
  @apply flex gap-3;
}

.filter-select {
  @apply px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.search-results {
  @apply max-h-64 overflow-y-auto border border-gray-200 rounded-lg;
}

.user-result {
  @apply flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0;
}

.user-result.selected {
  @apply bg-blue-50 border-blue-200;
}

.user-avatar {
  @apply w-10 h-10 rounded-full overflow-hidden;
}

.user-avatar img {
  @apply w-full h-full object-cover;
}

.avatar-placeholder {
  @apply w-full h-full bg-blue-500 text-white flex items-center justify-center font-bold text-sm;
}

.user-info {
  @apply flex-1;
}

.user-name {
  @apply font-medium text-gray-900;
}

.user-details {
  @apply text-sm text-gray-600;
}

.user-department {
  @apply text-xs text-gray-500;
}

.user-status {
  @apply flex items-center;
}

.status-badge {
  @apply px-2 py-1 rounded-full text-xs font-medium;
}

.status-badge.active {
  @apply bg-green-100 text-green-800;
}

.selection-indicator {
  @apply text-blue-500;
}

/* Selected members */
.selected-members {
  @apply space-y-4;
}

.empty-state {
  @apply text-center py-8 text-gray-500;
}

.empty-state i {
  @apply text-4xl mb-3;
}

.empty-hint {
  @apply text-sm;
}

.members-list {
  @apply space-y-3;
}

.member-item {
  @apply flex items-center gap-4 p-4 border border-gray-200 rounded-lg;
}

.member-avatar {
  @apply w-12 h-12 rounded-full overflow-hidden;
}

.member-avatar img {
  @apply w-full h-full object-cover;
}

.member-info {
  @apply flex-1;
}

.member-name {
  @apply font-medium text-gray-900;
}

.member-email {
  @apply text-sm text-gray-600;
}

.member-role-assignment {
  @apply space-y-1;
}

.role-label {
  @apply text-xs font-medium text-gray-700;
}

.role-select {
  @apply px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.member-permissions {
  @apply flex items-center;
}

.permission-toggle {
  @apply flex items-center gap-2;
}

.toggle-input {
  @apply sr-only;
}

.toggle-slider {
  @apply relative w-10 h-5 bg-gray-300 rounded-full transition-colors;
}

.toggle-input:checked + .toggle-slider {
  @apply bg-blue-500;
}

.toggle-slider::after {
  content: '';
  @apply absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform;
}

.toggle-input:checked + .toggle-slider::after {
  @apply transform translate-x-5;
}

.toggle-label {
  @apply text-sm text-gray-700;
}

.remove-member {
  @apply p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors;
}

/* Permissions */
.permissions-section {
  @apply space-y-6;
}

.permission-categories {
  @apply space-y-6;
}

.permission-category {
  @apply border border-gray-200 rounded-lg p-4;
}

.category-header {
  @apply mb-4;
}

.category-title {
  @apply text-lg font-semibold text-gray-900 flex items-center gap-2;
}

.category-description {
  @apply text-sm text-gray-600 mt-1;
}

.category-permissions {
  @apply space-y-3;
}

.permission-item {
  @apply flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer;
}

.checkbox-input {
  @apply sr-only;
}

.checkbox-custom {
  @apply w-4 h-4 border border-gray-300 rounded flex items-center justify-center mt-0.5;
}

.checkbox-input:checked + .checkbox-custom {
  @apply bg-blue-500 border-blue-500;
}

.checkbox-input:checked + .checkbox-custom::after {
  content: '✓';
  @apply text-white text-xs;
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

/* Access settings */
.access-settings {
  @apply space-y-4;
}

.access-options {
  @apply space-y-3;
}

.access-option {
  @apply border border-gray-200 rounded-lg;
}

.option-toggle {
  @apply flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50;
}

.option-info {
  @apply flex-1;
}

.option-name {
  @apply font-medium text-gray-900;
}

.option-description {
  @apply text-sm text-gray-600;
}

/* Resource access */
.resource-access {
  @apply space-y-4;
}

.resource-grid {
  @apply grid grid-cols-1 md:grid-cols-2 gap-6;
}

.resource-section {
  @apply space-y-3;
}

.resource-title {
  @apply font-medium text-gray-800;
}

.client-selection, .platform-selection {
  @apply space-y-2;
}

.select-all {
  @apply flex items-center gap-2 p-2 border-b border-gray-200 font-medium;
}

.client-list {
  @apply max-h-48 overflow-y-auto space-y-1;
}

.client-item, .platform-item {
  @apply flex items-center gap-2 p-2 hover:bg-gray-50 rounded;
}

.client-info {
  @apply flex-1;
}

.client-name {
  @apply font-medium text-gray-900;
}

.client-industry {
  @apply text-sm text-gray-600;
}

.platform-info {
  @apply flex items-center gap-2;
}

.platform-icon {
  @apply text-lg;
}

.platform-name {
  @apply font-medium text-gray-900;
}

/* Review styles */
.review-sections {
  @apply space-y-6;
}

.review-section {
  @apply border border-gray-200 rounded-lg p-4;
}

.review-title {
  @apply text-lg font-semibold text-gray-900 flex items-center gap-2 mb-4;
}

.review-content {
  @apply space-y-3;
}

.review-item {
  @apply flex justify-between items-start;
}

.review-label {
  @apply font-medium text-gray-700 min-w-0 flex-shrink-0 mr-4;
}

.review-value {
  @apply text-gray-900 text-right;
}

.review-goals {
  @apply flex flex-wrap gap-1 justify-end;
}

.goal-tag {
  @apply px-2 py-1 rounded text-xs font-medium;
}

.goal-tag.low {
  @apply bg-gray-100 text-gray-700;
}

.goal-tag.medium {
  @apply bg-yellow-100 text-yellow-800;
}

.goal-tag.high {
  @apply bg-red-100 text-red-800;
}

.empty-review {
  @apply text-gray-500 italic;
}

.members-review {
  @apply space-y-2;
}

.member-review {
  @apply flex items-center gap-3;
}

.member-avatar-small {
  @apply w-8 h-8 rounded-full overflow-hidden;
}

.member-avatar-small img {
  @apply w-full h-full object-cover;
}

.avatar-placeholder-small {
  @apply w-full h-full bg-blue-500 text-white flex items-center justify-center font-bold text-xs;
}

.member-details {
  @apply flex-1;
}

.member-role {
  @apply text-sm text-gray-600;
}

.member-badge {
  @apply flex items-center;
}

.badge {
  @apply px-2 py-1 rounded text-xs font-medium;
}

.badge.manager {
  @apply bg-blue-100 text-blue-800;
}

.review-tags {
  @apply flex flex-wrap gap-1 justify-end;
}

.review-tag {
  @apply px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs;
}

.review-tag.more {
  @apply bg-blue-100 text-blue-700;
}

.review-platforms {
  @apply flex flex-wrap gap-2 justify-end;
}

.platform-badge {
  @apply flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs;
}

/* Creation options */
.creation-options {
  @apply space-y-4;
}

.options-grid {
  @apply space-y-3;
}

/* Footer styles */
.wizard-footer {
  @apply p-6 border-t border-gray-200 bg-gray-50;
}

.footer-actions {
  @apply flex items-center gap-3;
}

.spacer {
  @apply flex-1;
}

.btn-secondary {
  @apply px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2;
}

.btn-primary {
  @apply px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2;
}

.btn-success {
  @apply px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2;
}
</style>


