<template>
  <div class="access-control-panel">
    <div class="panel-header">
      <div class="header-content">
        <h3 class="panel-title">
          <i class="fas fa-shield-alt"></i>
          Access Control Panel
        </h3>
        <p class="panel-subtitle">Manage user permissions, security policies, and access controls</p>
      </div>
      <div class="header-actions">
        <button @click="refreshData" class="refresh-btn" :disabled="isLoading">
          <i class="fas fa-sync-alt" :class="{ 'fa-spin': isLoading }"></i>
          Refresh
        </button>
        <button @click="showCreatePolicyModal = true" class="create-btn">
          <i class="fas fa-plus"></i>
          Create Policy
        </button>
      </div>
    </div>

    <div class="panel-content">
      <div class="content-grid">
        <!-- Security Overview -->
        <div class="overview-section">
          <div class="section-header">
            <h4 class="section-title">
              <i class="fas fa-chart-pie"></i>
              Security Overview
            </h4>
          </div>
          <div class="overview-stats">
            <div class="stat-card">
              <div class="stat-icon active-users">
                <i class="fas fa-users"></i>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ securityStats.activeUsers }}</div>
                <div class="stat-label">Active Users</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon security-policies">
                <i class="fas fa-shield-alt"></i>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ securityStats.activePolicies }}</div>
                <div class="stat-label">Active Policies</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon failed-attempts">
                <i class="fas fa-exclamation-triangle"></i>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ securityStats.failedAttempts }}</div>
                <div class="stat-label">Failed Attempts (24h)</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon blocked-ips">
                <i class="fas fa-ban"></i>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ securityStats.blockedIPs }}</div>
                <div class="stat-label">Blocked IPs</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Access Policies -->
        <div class="policies-section">
          <div class="section-header">
            <h4 class="section-title">
              <i class="fas fa-file-shield"></i>
              Access Policies
            </h4>
            <div class="section-filters">
              <select v-model="selectedPolicyType" @change="filterPolicies" class="filter-select">
                <option value="all">All Types</option>
                <option value="authentication">Authentication</option>
                <option value="authorization">Authorization</option>
                <option value="data_access">Data Access</option>
                <option value="api_access">API Access</option>
                <option value="network">Network</option>
              </select>
              <select v-model="selectedPolicyStatus" @change="filterPolicies" class="filter-select">
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>
          <div class="policies-list">
            <div 
              v-for="policy in filteredPolicies" 
              :key="policy.id" 
              class="policy-card"
              :class="policy.status"
            >
              <div class="policy-header">
                <div class="policy-info">
                  <div class="policy-name">{{ policy.name }}</div>
                  <div class="policy-type">
                    <i class="type-icon" :class="getPolicyTypeIcon(policy.type)"></i>
                    {{ formatPolicyType(policy.type) }}
                  </div>
                </div>
                <div class="policy-status">
                  <span class="status-badge" :class="policy.status">
                    {{ formatStatus(policy.status) }}
                  </span>
                </div>
              </div>
              <div class="policy-description">{{ policy.description }}</div>
              <div class="policy-details">
                <div class="detail-item">
                  <i class="fas fa-users"></i>
                  <span>{{ policy.affectedUsers }} users affected</span>
                </div>
                <div class="detail-item">
                  <i class="fas fa-calendar"></i>
                  <span>Updated {{ formatRelativeTime(policy.lastUpdated) }}</span>
                </div>
                <div class="detail-item">
                  <i class="fas fa-user"></i>
                  <span>By {{ policy.updatedBy }}</span>
                </div>
              </div>
              <div class="policy-actions">
                <button @click="viewPolicy(policy)" class="action-btn view">
                  <i class="fas fa-eye"></i>
                  View
                </button>
                <button @click="editPolicy(policy)" class="action-btn edit">
                  <i class="fas fa-edit"></i>
                  Edit
                </button>
                <button @click="togglePolicy(policy)" class="action-btn toggle" :class="policy.status">
                  <i class="fas" :class="policy.status === 'active' ? 'fa-pause' : 'fa-play'"></i>
                  {{ policy.status === 'active' ? 'Disable' : 'Enable' }}
                </button>
                <button @click="deletePolicy(policy.id)" class="action-btn delete">
                  <i class="fas fa-trash"></i>
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Permission Matrix -->
        <div class="permissions-section">
          <div class="section-header">
            <h4 class="section-title">
              <i class="fas fa-table"></i>
              Permission Matrix
            </h4>
            <div class="section-filters">
              <select v-model="selectedRole" @change="updatePermissionMatrix" class="filter-select">
                <option value="all">All Roles</option>
                <option v-for="role in roles" :key="role.id" :value="role.id">
                  {{ role.name }}
                </option>
              </select>
              <div class="search-input-wrapper">
                <i class="fas fa-search search-icon"></i>
                <input 
                  v-model="permissionSearch" 
                  @input="filterPermissions"
                  type="text" 
                  placeholder="Search permissions..."
                  class="search-input"
                >
              </div>
            </div>
          </div>
          <div class="permissions-matrix">
            <div class="matrix-header">
              <div class="permission-column">Permission</div>
              <div class="role-columns">
                <div v-for="role in visibleRoles" :key="role.id" class="role-column">
                  {{ role.name }}
                </div>
              </div>
            </div>
            <div class="matrix-body">
              <div 
                v-for="permission in filteredPermissions" 
                :key="permission.id" 
                class="matrix-row"
              >
                <div class="permission-info">
                  <div class="permission-name">{{ permission.name }}</div>
                  <div class="permission-description">{{ permission.description }}</div>
                </div>
                <div class="permission-roles">
                  <div v-for="role in visibleRoles" :key="role.id" class="role-permission">
                    <label class="permission-checkbox">
                      <input 
                        type="checkbox" 
                        :checked="hasPermission(role.id, permission.id)"
                        @change="togglePermission(role.id, permission.id, $event)"
                        class="checkbox-input"
                      >
                      <span class="checkbox-custom"></span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Security Logs -->
        <div class="logs-section">
          <div class="section-header">
            <h4 class="section-title">
              <i class="fas fa-list-alt"></i>
              Recent Security Events
            </h4>
            <div class="section-actions">
              <button @click="exportLogs" class="export-btn">
                <i class="fas fa-download"></i>
                Export
              </button>
              <button @click="viewAllLogs" class="view-all-btn">
                <i class="fas fa-external-link-alt"></i>
                View All
              </button>
            </div>
          </div>
          <div class="logs-list">
            <div 
              v-for="log in recentLogs" 
              :key="log.id" 
              class="log-item"
              :class="log.severity"
            >
              <div class="log-indicator">
                <div class="indicator-dot" :class="log.severity">
                  <i class="indicator-icon" :class="getLogIcon(log.type)"></i>
                </div>
              </div>
              <div class="log-content">
                <div class="log-header">
                  <div class="log-title">{{ log.title }}</div>
                  <div class="log-time">{{ formatTime(log.timestamp) }}</div>
                </div>
                <div class="log-details">
                  <span v-if="log.user" class="log-user">
                    <i class="fas fa-user"></i>
                    {{ log.user }}
                  </span>
                  <span v-if="log.ipAddress" class="log-ip">
                    <i class="fas fa-globe"></i>
                    {{ log.ipAddress }}
                  </span>
                  <span class="log-action">
                    <i class="fas fa-cog"></i>
                    {{ log.action }}
                  </span>
                </div>
              </div>
              <div class="log-actions">
                <button @click="viewLogDetails(log)" class="log-action-btn">
                  <i class="fas fa-eye"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Create Policy Modal -->
    <div v-if="showCreatePolicyModal" class="modal-overlay" @click="closeCreatePolicyModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3 class="modal-title">Create Security Policy</h3>
          <button @click="closeCreatePolicyModal" class="modal-close">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="createPolicy" class="policy-form">
            <div class="form-group">
              <label class="form-label">Policy Name</label>
              <input 
                v-model="newPolicy.name" 
                type="text" 
                class="form-input" 
                placeholder="Enter policy name"
                required
              >
            </div>
            <div class="form-group">
              <label class="form-label">Policy Type</label>
              <select v-model="newPolicy.type" class="form-select" required>
                <option value="">Select type</option>
                <option value="authentication">Authentication</option>
                <option value="authorization">Authorization</option>
                <option value="data_access">Data Access</option>
                <option value="api_access">API Access</option>
                <option value="network">Network</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Description</label>
              <textarea 
                v-model="newPolicy.description" 
                class="form-textarea" 
                placeholder="Describe the policy purpose and scope"
                rows="3"
                required
              ></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Policy Rules (JSON)</label>
              <textarea 
                v-model="newPolicy.rules" 
                class="form-textarea code" 
                placeholder="Enter policy rules in JSON format"
                rows="6"
                required
              ></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Status</label>
              <select v-model="newPolicy.status" class="form-select" required>
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button @click="closeCreatePolicyModal" class="btn-secondary">
            Cancel
          </button>
          <button @click="createPolicy" class="btn-primary" :disabled="!isValidPolicy">
            <i class="fas fa-plus"></i>
            Create Policy
          </button>
        </div>
      </div>
    </div>

    <!-- Policy Details Modal -->
    <div v-if="showPolicyModal" class="modal-overlay" @click="closePolicyModal">
      <div class="modal-content large" @click.stop>
        <div class="modal-header">
          <h3 class="modal-title">Policy Details</h3>
          <button @click="closePolicyModal" class="modal-close">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body" v-if="selectedPolicy">
          <div class="policy-details-content">
            <div class="details-section">
              <h4 class="details-title">Basic Information</h4>
              <div class="details-grid">
                <div class="detail-item">
                  <label class="detail-label">Name:</label>
                  <span class="detail-value">{{ selectedPolicy.name }}</span>
                </div>
                <div class="detail-item">
                  <label class="detail-label">Type:</label>
                  <span class="type-badge" :class="selectedPolicy.type">
                    {{ formatPolicyType(selectedPolicy.type) }}
                  </span>
                </div>
                <div class="detail-item">
                  <label class="detail-label">Status:</label>
                  <span class="status-badge" :class="selectedPolicy.status">
                    {{ formatStatus(selectedPolicy.status) }}
                  </span>
                </div>
                <div class="detail-item">
                  <label class="detail-label">Created:</label>
                  <span class="detail-value">{{ formatDateTime(selectedPolicy.createdAt) }}</span>
                </div>
              </div>
            </div>
            
            <div class="details-section">
              <h4 class="details-title">Description</h4>
              <p class="policy-description-full">{{ selectedPolicy.description }}</p>
            </div>
            
            <div class="details-section">
              <h4 class="details-title">Policy Rules</h4>
              <div class="rules-content">
                <pre class="rules-json">{{ JSON.stringify(selectedPolicy.rules, null, 2) }}</pre>
              </div>
            </div>
            
            <div class="details-section">
              <h4 class="details-title">Impact Analysis</h4>
              <div class="impact-stats">
                <div class="impact-item">
                  <div class="impact-value">{{ selectedPolicy.affectedUsers }}</div>
                  <div class="impact-label">Affected Users</div>
                </div>
                <div class="impact-item">
                  <div class="impact-value">{{ selectedPolicy.affectedRoles || 0 }}</div>
                  <div class="impact-label">Affected Roles</div>
                </div>
                <div class="impact-item">
                  <div class="impact-value">{{ selectedPolicy.enforcementCount || 0 }}</div>
                  <div class="impact-label">Enforcements (24h)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="editPolicy(selectedPolicy)" class="btn-secondary">
            <i class="fas fa-edit"></i>
            Edit Policy
          </button>
          <button @click="closePolicyModal" class="btn-primary">
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

interface SecurityPolicy {
  id: string
  name: string
  type: 'authentication' | 'authorization' | 'data_access' | 'api_access' | 'network'
  status: 'active' | 'inactive' | 'draft'
  description: string
  rules: any
  affectedUsers: number
  affectedRoles?: number
  enforcementCount?: number
  lastUpdated: Date
  createdAt: Date
  updatedBy: string
}

interface Role {
  id: string
  name: string
  permissions: string[]
}

interface Permission {
  id: string
  name: string
  description: string
  category: string
}

interface SecurityLog {
  id: string
  timestamp: Date
  type: 'login' | 'permission_change' | 'policy_update' | 'access_denied' | 'security_breach'
  severity: 'info' | 'warning' | 'error' | 'critical'
  title: string
  action: string
  user?: string
  ipAddress?: string
}

interface SecurityStats {
  activeUsers: number
  activePolicies: number
  failedAttempts: number
  blockedIPs: number
}

const notificationStore = useNotificationStore()

// Reactive data
const isLoading = ref(false)
const selectedPolicyType = ref('all')
const selectedPolicyStatus = ref('all')
const selectedRole = ref('all')
const permissionSearch = ref('')
const showCreatePolicyModal = ref(false)
const showPolicyModal = ref(false)
const selectedPolicy = ref<SecurityPolicy | null>(null)

// New policy form
const newPolicy = reactive({
  name: '',
  type: '',
  description: '',
  rules: '',
  status: 'draft'
})

// Mock data
const securityStats = ref<SecurityStats>({
  activeUsers: 1247,
  activePolicies: 23,
  failedAttempts: 15,
  blockedIPs: 8
})

const policies = ref<SecurityPolicy[]>([
  {
    id: 'pol_001',
    name: 'Multi-Factor Authentication',
    type: 'authentication',
    status: 'active',
    description: 'Requires MFA for all admin and agency users',
    rules: {
      requireMFA: true,
      roles: ['admin', 'agency'],
      exemptions: []
    },
    affectedUsers: 156,
    affectedRoles: 2,
    enforcementCount: 342,
    lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 2),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
    updatedBy: 'admin@example.com'
  },
  {
    id: 'pol_002',
    name: 'Campaign Data Access Control',
    type: 'data_access',
    status: 'active',
    description: 'Restricts campaign data access based on user role and agency affiliation',
    rules: {
      allowedRoles: ['admin', 'agency', 'media_buyer'],
      dataScope: 'agency_only',
      adminOverride: true
    },
    affectedUsers: 892,
    affectedRoles: 3,
    enforcementCount: 1205,
    lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 6),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15),
    updatedBy: 'security@example.com'
  },
  {
    id: 'pol_003',
    name: 'API Rate Limiting',
    type: 'api_access',
    status: 'active',
    description: 'Implements rate limiting for API endpoints to prevent abuse',
    rules: {
      rateLimit: {
        requests: 1000,
        window: '1h'
      },
      exemptRoles: ['admin'],
      blockOnExceed: true
    },
    affectedUsers: 1247,
    affectedRoles: 4,
    enforcementCount: 45,
    lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 12),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
    updatedBy: 'tech@example.com'
  },
  {
    id: 'pol_004',
    name: 'IP Whitelist for Admin Access',
    type: 'network',
    status: 'inactive',
    description: 'Restricts admin access to specific IP addresses',
    rules: {
      allowedIPs: ['192.168.1.0/24', '10.0.0.0/8'],
      blockUnknown: true,
      alertOnViolation: true
    },
    affectedUsers: 25,
    affectedRoles: 1,
    enforcementCount: 0,
    lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 45),
    updatedBy: 'admin@example.com'
  }
])

const roles = ref<Role[]>([
  {
    id: 'admin',
    name: 'Administrator',
    permissions: ['user_management', 'campaign_management', 'financial_management', 'system_settings', 'audit_logs']
  },
  {
    id: 'agency',
    name: 'Agency',
    permissions: ['campaign_management', 'user_management_limited', 'financial_view']
  },
  {
    id: 'media_buyer',
    name: 'Media Buyer',
    permissions: ['campaign_view', 'campaign_edit_own']
  },
  {
    id: 'tech_support',
    name: 'Tech Support',
    permissions: ['user_support', 'system_monitoring']
  }
])

const permissions = ref<Permission[]>([
  {
    id: 'user_management',
    name: 'User Management',
    description: 'Full access to user management features',
    category: 'Users'
  },
  {
    id: 'user_management_limited',
    name: 'Limited User Management',
    description: 'Limited access to user management within agency',
    category: 'Users'
  },
  {
    id: 'campaign_management',
    name: 'Campaign Management',
    description: 'Full access to campaign management',
    category: 'Campaigns'
  },
  {
    id: 'campaign_view',
    name: 'Campaign View',
    description: 'View access to campaigns',
    category: 'Campaigns'
  },
  {
    id: 'campaign_edit_own',
    name: 'Edit Own Campaigns',
    description: 'Edit access to own campaigns only',
    category: 'Campaigns'
  },
  {
    id: 'financial_management',
    name: 'Financial Management',
    description: 'Full access to financial features',
    category: 'Financial'
  },
  {
    id: 'financial_view',
    name: 'Financial View',
    description: 'View access to financial data',
    category: 'Financial'
  },
  {
    id: 'system_settings',
    name: 'System Settings',
    description: 'Access to system configuration',
    category: 'System'
  },
  {
    id: 'audit_logs',
    name: 'Audit Logs',
    description: 'Access to audit logs and security events',
    category: 'Security'
  },
  {
    id: 'user_support',
    name: 'User Support',
    description: 'Access to user support tools',
    category: 'Support'
  },
  {
    id: 'system_monitoring',
    name: 'System Monitoring',
    description: 'Access to system monitoring tools',
    category: 'System'
  }
])

const recentLogs = ref<SecurityLog[]>([
  {
    id: 'log_001',
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    type: 'permission_change',
    severity: 'info',
    title: 'Permission Updated',
    action: 'Added campaign_management permission to user',
    user: 'admin@example.com',
    ipAddress: '192.168.1.100'
  },
  {
    id: 'log_002',
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
    type: 'access_denied',
    severity: 'warning',
    title: 'Access Denied',
    action: 'Attempted to access restricted resource',
    user: 'user@example.com',
    ipAddress: '203.0.113.45'
  },
  {
    id: 'log_003',
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    type: 'policy_update',
    severity: 'info',
    title: 'Policy Modified',
    action: 'Updated MFA policy settings',
    user: 'security@example.com',
    ipAddress: '192.168.1.101'
  },
  {
    id: 'log_004',
    timestamp: new Date(Date.now() - 1000 * 60 * 45),
    type: 'security_breach',
    severity: 'critical',
    title: 'Security Breach Detected',
    action: 'Multiple failed login attempts from suspicious IP',
    ipAddress: '198.51.100.42'
  }
])

// Computed properties
const filteredPolicies = computed(() => {
  let filtered = policies.value

  if (selectedPolicyType.value !== 'all') {
    filtered = filtered.filter(policy => policy.type === selectedPolicyType.value)
  }

  if (selectedPolicyStatus.value !== 'all') {
    filtered = filtered.filter(policy => policy.status === selectedPolicyStatus.value)
  }

  return filtered
})

const visibleRoles = computed(() => {
  if (selectedRole.value === 'all') {
    return roles.value
  }
  return roles.value.filter(role => role.id === selectedRole.value)
})

const filteredPermissions = computed(() => {
  if (!permissionSearch.value) {
    return permissions.value
  }
  
  const search = permissionSearch.value.toLowerCase()
  return permissions.value.filter(permission => 
    permission.name.toLowerCase().includes(search) ||
    permission.description.toLowerCase().includes(search) ||
    permission.category.toLowerCase().includes(search)
  )
})

const isValidPolicy = computed(() => {
  return newPolicy.name && newPolicy.type && newPolicy.description && newPolicy.rules
})

// Methods
const refreshData = async () => {
  isLoading.value = true
  
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  isLoading.value = false
  
  notificationStore.addNotification({
    type: 'success',
    title: 'Data Refreshed',
    message: 'Access control data has been updated'
  })
}

const filterPolicies = () => {
  // Filtering is handled by computed property
}

const updatePermissionMatrix = () => {
  // Matrix update is handled by computed property
}

const filterPermissions = () => {
  // Filtering is handled by computed property
}

const viewPolicy = (policy: SecurityPolicy) => {
  selectedPolicy.value = policy
  showPolicyModal.value = true
}

const editPolicy = (policy: SecurityPolicy) => {
  console.log('Editing policy:', policy)
  notificationStore.addNotification({
    type: 'info',
    title: 'Edit Policy',
    message: `Opening editor for policy: ${policy.name}`
  })
}

const togglePolicy = (policy: SecurityPolicy) => {
  const newStatus = policy.status === 'active' ? 'inactive' : 'active'
  policy.status = newStatus
  policy.lastUpdated = new Date()
  
  notificationStore.addNotification({
    type: 'success',
    title: 'Policy Updated',
    message: `Policy "${policy.name}" has been ${newStatus === 'active' ? 'enabled' : 'disabled'}`
  })
}

const deletePolicy = (policyId: string) => {
  const index = policies.value.findIndex(p => p.id === policyId)
  if (index !== -1) {
    const policyName = policies.value[index].name
    policies.value.splice(index, 1)
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Policy Deleted',
      message: `Policy "${policyName}" has been deleted`
    })
  }
}

const hasPermission = (roleId: string, permissionId: string): boolean => {
  const role = roles.value.find(r => r.id === roleId)
  return role ? role.permissions.includes(permissionId) : false
}

const togglePermission = (roleId: string, permissionId: string, event: Event) => {
  const target = event.target as HTMLInputElement
  const role = roles.value.find(r => r.id === roleId)
  
  if (role) {
    if (target.checked) {
      if (!role.permissions.includes(permissionId)) {
        role.permissions.push(permissionId)
      }
    } else {
      const index = role.permissions.indexOf(permissionId)
      if (index !== -1) {
        role.permissions.splice(index, 1)
      }
    }
    
    const permission = permissions.value.find(p => p.id === permissionId)
    notificationStore.addNotification({
      type: 'success',
      title: 'Permission Updated',
      message: `${target.checked ? 'Granted' : 'Revoked'} "${permission?.name}" for ${role.name}`
    })
  }
}

const exportLogs = () => {
  console.log('Exporting security logs:', recentLogs.value)
  notificationStore.addNotification({
    type: 'success',
    title: 'Export Started',
    message: 'Security logs export has been initiated'
  })
}

const viewAllLogs = () => {
  console.log('Opening full audit log viewer')
  notificationStore.addNotification({
    type: 'info',
    title: 'Audit Logs',
    message: 'Opening comprehensive audit log viewer'
  })
}

const viewLogDetails = (log: SecurityLog) => {
  console.log('Viewing log details:', log)
  notificationStore.addNotification({
    type: 'info',
    title: 'Log Details',
    message: `Viewing details for: ${log.title}`
  })
}

const createPolicy = () => {
  try {
    // Validate JSON rules
    const rules = JSON.parse(newPolicy.rules)
    
    const policy: SecurityPolicy = {
      id: `pol_${Date.now()}`,
      name: newPolicy.name,
      type: newPolicy.type as SecurityPolicy['type'],
      status: newPolicy.status as SecurityPolicy['status'],
      description: newPolicy.description,
      rules,
      affectedUsers: 0,
      lastUpdated: new Date(),
      createdAt: new Date(),
      updatedBy: 'current_user@example.com'
    }
    
    policies.value.unshift(policy)
    
    // Reset form
    Object.assign(newPolicy, {
      name: '',
      type: '',
      description: '',
      rules: '',
      status: 'draft'
    })
    
    showCreatePolicyModal.value = false
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Policy Created',
      message: `Security policy "${policy.name}" has been created`
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Invalid JSON',
      message: 'Please provide valid JSON for policy rules'
    })
  }
}

const closeCreatePolicyModal = () => {
  showCreatePolicyModal.value = false
  // Reset form
  Object.assign(newPolicy, {
    name: '',
    type: '',
    description: '',
    rules: '',
    status: 'draft'
  })
}

const closePolicyModal = () => {
  showPolicyModal.value = false
  selectedPolicy.value = null
}

// Utility functions
const formatPolicyType = (type: string) => {
  return type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}

const formatStatus = (status: string) => {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const formatRelativeTime = (date: Date) => {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / (1000 * 60))
  
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

const formatTime = (date: Date) => {
  return date.toLocaleTimeString()
}

const formatDateTime = (date: Date) => {
  return date.toLocaleString()
}

const getPolicyTypeIcon = (type: string) => {
  const iconMap = {
    authentication: 'fas fa-key',
    authorization: 'fas fa-user-shield',
    data_access: 'fas fa-database',
    api_access: 'fas fa-code',
    network: 'fas fa-network-wired'
  }
  return iconMap[type as keyof typeof iconMap] || 'fas fa-shield-alt'
}

const getLogIcon = (type: string) => {
  const iconMap = {
    login: 'fas fa-sign-in-alt',
    permission_change: 'fas fa-user-cog',
    policy_update: 'fas fa-file-alt',
    access_denied: 'fas fa-ban',
    security_breach: 'fas fa-exclamation-triangle'
  }
  return iconMap[type as keyof typeof iconMap] || 'fas fa-info-circle'
}

// Lifecycle
onMounted(() => {
  // Component initialization
})
</script>

<style scoped>
.access-control-panel {
  @apply bg-white rounded-lg shadow-sm border border-gray-200;
}

.panel-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200;
}

.header-content {
  @apply flex-1;
}

.panel-title {
  @apply text-lg font-semibold text-gray-900 flex items-center gap-2;
}

.panel-subtitle {
  @apply text-sm text-gray-600 mt-1;
}

.header-actions {
  @apply flex items-center gap-3;
}

.refresh-btn {
  @apply flex items-center gap-2 px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50;
}

.create-btn {
  @apply flex items-center gap-2 px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors;
}

.panel-content {
  @apply p-6;
}

.content-grid {
  @apply space-y-8;
}

.section-header {
  @apply flex items-center justify-between mb-4;
}

.section-title {
  @apply text-base font-semibold text-gray-900 flex items-center gap-2;
}

.section-filters {
  @apply flex items-center gap-3;
}

.section-actions {
  @apply flex items-center gap-3;
}

.filter-select {
  @apply px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.search-input-wrapper {
  @apply relative;
}

.search-icon {
  @apply absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400;
}

.search-input {
  @apply pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.export-btn,
.view-all-btn {
  @apply flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors;
}

/* Overview Section */
.overview-stats {
  @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4;
}

.stat-card {
  @apply flex items-center gap-4 p-4 bg-gray-50 rounded-lg;
}

.stat-icon {
  @apply w-12 h-12 rounded-lg flex items-center justify-center text-white text-lg;
}

.stat-icon.active-users {
  @apply bg-blue-500;
}

.stat-icon.security-policies {
  @apply bg-green-500;
}

.stat-icon.failed-attempts {
  @apply bg-yellow-500;
}

.stat-icon.blocked-ips {
  @apply bg-red-500;
}

.stat-content {
  @apply flex-1;
}

.stat-value {
  @apply text-2xl font-bold text-gray-900;
}

.stat-label {
  @apply text-sm text-gray-600;
}

/* Policies Section */
.policies-list {
  @apply space-y-4;
}

.policy-card {
  @apply p-4 border border-gray-200 rounded-lg;
}

.policy-card.active {
  @apply border-green-200 bg-green-50;
}

.policy-card.inactive {
  @apply border-gray-300 bg-gray-50;
}

.policy-card.draft {
  @apply border-yellow-200 bg-yellow-50;
}

.policy-header {
  @apply flex items-center justify-between mb-3;
}

.policy-info {
  @apply flex-1;
}

.policy-name {
  @apply text-base font-semibold text-gray-900;
}

.policy-type {
  @apply flex items-center gap-2 text-sm text-gray-600 mt-1;
}

.type-icon {
  @apply text-gray-500;
}

.policy-status {
  @apply flex items-center;
}

.status-badge {
  @apply px-2 py-1 text-xs font-medium rounded-full;
}

.status-badge.active {
  @apply bg-green-100 text-green-800;
}

.status-badge.inactive {
  @apply bg-gray-100 text-gray-800;
}

.status-badge.draft {
  @apply bg-yellow-100 text-yellow-800;
}

.policy-description {
  @apply text-sm text-gray-700 mb-3;
}

.policy-details {
  @apply flex items-center gap-4 text-xs text-gray-600 mb-3;
}

.detail-item {
  @apply flex items-center gap-1;
}

.policy-actions {
  @apply flex items-center gap-2;
}

.action-btn {
  @apply flex items-center gap-1 px-3 py-1 text-sm rounded transition-colors;
}

.action-btn.view {
  @apply text-blue-600 hover:bg-blue-100;
}

.action-btn.edit {
  @apply text-gray-600 hover:bg-gray-100;
}

.action-btn.toggle.active {
  @apply text-yellow-600 hover:bg-yellow-100;
}

.action-btn.toggle.inactive {
  @apply text-green-600 hover:bg-green-100;
}

.action-btn.delete {
  @apply text-red-600 hover:bg-red-100;
}

/* Permission Matrix */
.permissions-matrix {
  @apply border border-gray-200 rounded-lg overflow-hidden;
}

.matrix-header {
  @apply flex bg-gray-50 border-b border-gray-200;
}

.permission-column {
  @apply flex-1 p-3 font-semibold text-gray-900 border-r border-gray-200;
}

.role-columns {
  @apply flex;
}

.role-column {
  @apply w-32 p-3 font-semibold text-gray-900 text-center border-r border-gray-200 last:border-r-0;
}

.matrix-body {
  @apply divide-y divide-gray-200;
}

.matrix-row {
  @apply flex hover:bg-gray-50;
}

.permission-info {
  @apply flex-1 p-3 border-r border-gray-200;
}

.permission-name {
  @apply font-medium text-gray-900;
}

.permission-description {
  @apply text-sm text-gray-600 mt-1;
}

.permission-roles {
  @apply flex;
}

.role-permission {
  @apply w-32 p-3 flex items-center justify-center border-r border-gray-200 last:border-r-0;
}

.permission-checkbox {
  @apply relative cursor-pointer;
}

.checkbox-input {
  @apply sr-only;
}

.checkbox-custom {
  @apply w-5 h-5 border-2 border-gray-300 rounded flex items-center justify-center transition-colors;
}

.checkbox-input:checked + .checkbox-custom {
  @apply bg-blue-500 border-blue-500;
}

.checkbox-input:checked + .checkbox-custom::after {
  content: '✓';
  @apply text-white text-sm font-bold;
}

/* Security Logs */
.logs-list {
  @apply space-y-3;
}

.log-item {
  @apply flex items-center gap-4 p-3 border border-gray-200 rounded-lg;
}

.log-item.critical {
  @apply border-red-200 bg-red-50;
}

.log-item.error {
  @apply border-orange-200 bg-orange-50;
}

.log-item.warning {
  @apply border-yellow-200 bg-yellow-50;
}

.log-indicator {
  @apply flex-shrink-0;
}

.indicator-dot {
  @apply w-8 h-8 rounded-full flex items-center justify-center text-white text-xs;
}

.indicator-dot.info {
  @apply bg-blue-500;
}

.indicator-dot.warning {
  @apply bg-yellow-500;
}

.indicator-dot.error {
  @apply bg-orange-500;
}

.indicator-dot.critical {
  @apply bg-red-500;
}

.log-content {
  @apply flex-1;
}

.log-header {
  @apply flex items-center justify-between;
}

.log-title {
  @apply font-medium text-gray-900;
}

.log-time {
  @apply text-sm text-gray-600;
}

.log-details {
  @apply flex items-center gap-4 text-sm text-gray-600 mt-1;
}

.log-user,
.log-ip,
.log-action {
  @apply flex items-center gap-1;
}

.log-actions {
  @apply flex-shrink-0;
}

.log-action-btn {
  @apply p-2 text-gray-400 hover:text-gray-600 rounded transition-colors;
}

/* Modal Styles */
.modal-overlay {
  @apply fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50;
}

.modal-content {
  @apply bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden;
}

.modal-content.large {
  @apply max-w-4xl;
}

.modal-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200;
}

.modal-title {
  @apply text-lg font-semibold text-gray-900;
}

.modal-close {
  @apply p-2 text-gray-400 hover:text-gray-600 rounded-lg transition-colors;
}

.modal-body {
  @apply p-6 max-h-[70vh] overflow-y-auto;
}

.modal-footer {
  @apply flex items-center justify-end gap-3 p-6 border-t border-gray-200;
}

.btn-secondary {
  @apply flex items-center gap-2 px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors;
}

.btn-primary {
  @apply flex items-center gap-2 px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed;
}

/* Form Styles */
.policy-form {
  @apply space-y-4;
}

.form-group {
  @apply space-y-2;
}

.form-label {
  @apply block text-sm font-medium text-gray-700;
}

.form-input,
.form-select,
.form-textarea {
  @apply w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.form-textarea.code {
  @apply font-mono text-sm;
}

/* Policy Details */
.policy-details-content {
  @apply space-y-6;
}

.details-section {
  @apply space-y-3;
}

.details-title {
  @apply text-base font-semibold text-gray-900 border-b border-gray-200 pb-2;
}

.details-grid {
  @apply grid grid-cols-1 md:grid-cols-2 gap-4;
}

.detail-item {
  @apply space-y-1;
}

.detail-label {
  @apply text-sm font-medium text-gray-700;
}

.detail-value {
  @apply text-sm text-gray-900;
}

.type-badge {
  @apply inline-flex px-2 py-1 text-xs font-medium rounded-full;
}

.type-badge.authentication {
  @apply bg-blue-100 text-blue-800;
}

.type-badge.authorization {
  @apply bg-green-100 text-green-800;
}

.type-badge.data_access {
  @apply bg-purple-100 text-purple-800;
}

.type-badge.api_access {
  @apply bg-yellow-100 text-yellow-800;
}

.type-badge.network {
  @apply bg-red-100 text-red-800;
}

.policy-description-full {
  @apply text-gray-700 leading-relaxed;
}

.rules-content {
  @apply bg-gray-50 rounded-lg p-4;
}

.rules-json {
  @apply text-sm font-mono text-gray-700 whitespace-pre-wrap;
}

.impact-stats {
  @apply grid grid-cols-3 gap-4;
}

.impact-item {
  @apply text-center p-3 bg-gray-50 rounded-lg;
}

.impact-value {
  @apply text-xl font-bold text-gray-900;
}

.impact-label {
  @apply text-sm text-gray-600 mt-1;
}
</style>


