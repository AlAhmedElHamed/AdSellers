<template>
  <div class="role-permission-manager">
    <div class="manager-header">
      <div class="header-content">
        <h3 class="manager-title">
          <i class="fas fa-user-shield"></i>
          Role & Permission Manager
        </h3>
        <p class="manager-subtitle">Manage user roles and system permissions</p>
      </div>
      <div class="header-actions">
        <button @click="openCreateRoleModal" class="create-role-btn">
          <i class="fas fa-plus"></i>
          Create Role
        </button>
      </div>
    </div>

    <div class="manager-content">
      <div class="roles-section">
        <div class="section-header">
          <h4 class="section-title">System Roles</h4>
          <div class="role-stats">
            <span class="stat-item">
              <span class="stat-value">{{ roles.length }}</span>
              <span class="stat-label">Total Roles</span>
            </span>
            <span class="stat-item">
              <span class="stat-value">{{ activeRoles }}</span>
              <span class="stat-label">Active</span>
            </span>
          </div>
        </div>

        <div class="roles-grid">
          <div 
            v-for="role in roles" 
            :key="role.id" 
            class="role-card"
            :class="{ active: selectedRole?.id === role.id }"
            @click="selectRole(role)"
          >
            <div class="role-header">
              <div class="role-info">
                <div class="role-name">{{ role.name }}</div>
                <div class="role-description">{{ role.description }}</div>
              </div>
              <div class="role-status">
                <span class="status-badge" :class="role.status">
                  {{ formatStatus(role.status) }}
                </span>
              </div>
            </div>
            <div class="role-details">
              <div class="role-users">
                <i class="fas fa-users"></i>
                <span>{{ role.userCount }} users</span>
              </div>
              <div class="role-permissions">
                <i class="fas fa-key"></i>
                <span>{{ role.permissions.length }} permissions</span>
              </div>
            </div>
            <div class="role-actions">
              <button @click.stop="editRole(role)" class="action-btn edit">
                <i class="fas fa-edit"></i>
              </button>
              <button @click.stop="duplicateRole(role)" class="action-btn duplicate">
                <i class="fas fa-copy"></i>
              </button>
              <button 
                v-if="!role.isSystem" 
                @click.stop="deleteRole(role)" 
                class="action-btn delete"
              >
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="permissions-section" v-if="selectedRole">
        <div class="section-header">
          <h4 class="section-title">
            Permissions for {{ selectedRole.name }}
          </h4>
          <div class="permission-actions">
            <button @click="savePermissions" class="save-btn" :disabled="!hasChanges">
              <i class="fas fa-save"></i>
              Save Changes
            </button>
            <button @click="resetPermissions" class="reset-btn">
              <i class="fas fa-undo"></i>
              Reset
            </button>
          </div>
        </div>

        <div class="permissions-content">
          <div class="permission-search">
            <div class="search-input-wrapper">
              <i class="fas fa-search search-icon"></i>
              <input 
                v-model="permissionSearch" 
                type="text" 
                placeholder="Search permissions..."
                class="search-input"
              >
            </div>
          </div>

          <div class="permission-categories">
            <div 
              v-for="category in filteredPermissionCategories" 
              :key="category.name" 
              class="permission-category"
            >
              <div class="category-header" @click="toggleCategory(category.name)">
                <div class="category-info">
                  <i class="category-icon" :class="category.icon"></i>
                  <span class="category-name">{{ category.name }}</span>
                  <span class="category-count">({{ category.permissions.length }})</span>
                </div>
                <div class="category-controls">
                  <button 
                    @click.stop="toggleAllInCategory(category)"
                    class="toggle-all-btn"
                    :class="{ active: isAllCategorySelected(category) }"
                  >
                    {{ isAllCategorySelected(category) ? 'Deselect All' : 'Select All' }}
                  </button>
                  <i 
                    class="fas fa-chevron-down expand-icon"
                    :class="{ expanded: expandedCategories.includes(category.name) }"
                  ></i>
                </div>
              </div>
              
              <div 
                v-if="expandedCategories.includes(category.name)"
                class="category-permissions"
              >
                <div 
                  v-for="permission in category.permissions" 
                  :key="permission.id"
                  class="permission-item"
                >
                  <label class="permission-label">
                    <input 
                      type="checkbox" 
                      :checked="isPermissionSelected(permission.id)"
                      @change="togglePermission(permission.id)"
                      class="permission-checkbox"
                    >
                    <div class="permission-info">
                      <div class="permission-name">{{ permission.name }}</div>
                      <div class="permission-description">{{ permission.description }}</div>
                    </div>
                  </label>
                  <div class="permission-level">
                    <span class="level-badge" :class="permission.level">
                      {{ formatLevel(permission.level) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="no-role-selected">
        <div class="empty-state">
          <div class="empty-icon">
            <i class="fas fa-user-shield"></i>
          </div>
          <div class="empty-title">Select a Role</div>
          <div class="empty-description">
            Choose a role from the list to view and manage its permissions
          </div>
        </div>
      </div>
    </div>

    <!-- Create/Edit Role Modal -->
    <div v-if="showRoleModal" class="modal-overlay" @click="closeRoleModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3 class="modal-title">
            {{ editingRole ? 'Edit Role' : 'Create New Role' }}
          </h3>
          <button @click="closeRoleModal" class="modal-close">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="saveRole" class="role-form">
            <div class="form-group">
              <label class="form-label">Role Name *</label>
              <input 
                v-model="roleForm.name" 
                type="text" 
                class="form-input" 
                placeholder="Enter role name"
                required
              >
            </div>
            <div class="form-group">
              <label class="form-label">Description</label>
              <textarea 
                v-model="roleForm.description" 
                class="form-textarea" 
                placeholder="Describe the role's purpose and responsibilities"
                rows="3"
              ></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Status</label>
              <select v-model="roleForm.status" class="form-select">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input 
                  v-model="roleForm.isDefault" 
                  type="checkbox" 
                  class="checkbox"
                >
                Set as default role for new users
              </label>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button @click="closeRoleModal" class="btn-secondary">
            Cancel
          </button>
          <button @click="saveRole" class="btn-primary" :disabled="!isRoleFormValid">
            <i class="fas" :class="editingRole ? 'fa-save' : 'fa-plus'"></i>
            {{ editingRole ? 'Update Role' : 'Create Role' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

interface Permission {
  id: string
  name: string
  description: string
  category: string
  level: 'basic' | 'advanced' | 'critical'
}

interface Role {
  id: string
  name: string
  description: string
  status: 'active' | 'inactive'
  isSystem: boolean
  isDefault: boolean
  userCount: number
  permissions: string[]
  createdAt: Date
  updatedAt: Date
}

interface PermissionCategory {
  name: string
  icon: string
  permissions: Permission[]
}

interface RoleForm {
  name: string
  description: string
  status: 'active' | 'inactive'
  isDefault: boolean
}

const notificationStore = useNotificationStore()

// Reactive data
const selectedRole = ref<Role | null>(null)
const permissionSearch = ref('')
const expandedCategories = ref<string[]>(['User Management'])
const showRoleModal = ref(false)
const editingRole = ref<Role | null>(null)
const hasChanges = ref(false)
const originalPermissions = ref<string[]>([])

const roleForm = reactive<RoleForm>({
  name: '',
  description: '',
  status: 'active',
  isDefault: false
})

// Mock data
const roles = ref<Role[]>([
  {
    id: '1',
    name: 'Super Admin',
    description: 'Full system access with all permissions',
    status: 'active',
    isSystem: true,
    isDefault: false,
    userCount: 2,
    permissions: ['user.create', 'user.read', 'user.update', 'user.delete', 'role.manage', 'system.config'],
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: '2',
    name: 'Admin',
    description: 'Administrative access with user and content management',
    status: 'active',
    isSystem: true,
    isDefault: false,
    userCount: 5,
    permissions: ['user.create', 'user.read', 'user.update', 'campaign.manage', 'content.moderate'],
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-15')
  },
  {
    id: '3',
    name: 'Agency',
    description: 'Agency-level access for managing campaigns and media buyers',
    status: 'active',
    isSystem: true,
    isDefault: true,
    userCount: 12,
    permissions: ['campaign.create', 'campaign.read', 'campaign.update', 'media.manage', 'report.view'],
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-02-01')
  },
  {
    id: '4',
    name: 'Media Buyer',
    description: 'Campaign execution and optimization access',
    status: 'active',
    isSystem: true,
    isDefault: false,
    userCount: 25,
    permissions: ['campaign.read', 'campaign.execute', 'creative.manage', 'report.view'],
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-02-15')
  },
  {
    id: '5',
    name: 'Tech Support',
    description: 'Technical support and troubleshooting access',
    status: 'active',
    isSystem: true,
    isDefault: false,
    userCount: 8,
    permissions: ['user.read', 'system.monitor', 'support.manage', 'log.view'],
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-03-01')
  },
  {
    id: '6',
    name: 'Custom Manager',
    description: 'Custom role for specific management tasks',
    status: 'inactive',
    isSystem: false,
    isDefault: false,
    userCount: 0,
    permissions: ['user.read', 'campaign.read', 'report.view'],
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-02-01')
  }
])

const allPermissions = ref<Permission[]>([
  // User Management
  { id: 'user.create', name: 'Create Users', description: 'Create new user accounts', category: 'User Management', level: 'advanced' },
  { id: 'user.read', name: 'View Users', description: 'View user profiles and information', category: 'User Management', level: 'basic' },
  { id: 'user.update', name: 'Edit Users', description: 'Modify user profiles and settings', category: 'User Management', level: 'advanced' },
  { id: 'user.delete', name: 'Delete Users', description: 'Remove user accounts from the system', category: 'User Management', level: 'critical' },
  { id: 'user.impersonate', name: 'Impersonate Users', description: 'Login as another user for support purposes', category: 'User Management', level: 'critical' },
  
  // Role Management
  { id: 'role.manage', name: 'Manage Roles', description: 'Create, edit, and delete user roles', category: 'Role Management', level: 'critical' },
  { id: 'role.assign', name: 'Assign Roles', description: 'Assign roles to users', category: 'Role Management', level: 'advanced' },
  { id: 'permission.manage', name: 'Manage Permissions', description: 'Configure role permissions', category: 'Role Management', level: 'critical' },
  
  // Campaign Management
  { id: 'campaign.create', name: 'Create Campaigns', description: 'Create new advertising campaigns', category: 'Campaign Management', level: 'advanced' },
  { id: 'campaign.read', name: 'View Campaigns', description: 'View campaign details and performance', category: 'Campaign Management', level: 'basic' },
  { id: 'campaign.update', name: 'Edit Campaigns', description: 'Modify campaign settings and content', category: 'Campaign Management', level: 'advanced' },
  { id: 'campaign.delete', name: 'Delete Campaigns', description: 'Remove campaigns from the system', category: 'Campaign Management', level: 'critical' },
  { id: 'campaign.execute', name: 'Execute Campaigns', description: 'Launch and manage campaign execution', category: 'Campaign Management', level: 'advanced' },
  { id: 'campaign.manage', name: 'Full Campaign Management', description: 'Complete campaign lifecycle management', category: 'Campaign Management', level: 'critical' },
  
  // Content Management
  { id: 'content.create', name: 'Create Content', description: 'Create new content and creatives', category: 'Content Management', level: 'basic' },
  { id: 'content.moderate', name: 'Moderate Content', description: 'Review and approve content submissions', category: 'Content Management', level: 'advanced' },
  { id: 'creative.manage', name: 'Manage Creatives', description: 'Upload and organize creative assets', category: 'Content Management', level: 'basic' },
  { id: 'template.manage', name: 'Manage Templates', description: 'Create and edit content templates', category: 'Content Management', level: 'advanced' },
  
  // Media Management
  { id: 'media.manage', name: 'Manage Media', description: 'Upload and organize media files', category: 'Media Management', level: 'basic' },
  { id: 'media.approve', name: 'Approve Media', description: 'Review and approve media submissions', category: 'Media Management', level: 'advanced' },
  
  // Financial Management
  { id: 'finance.view', name: 'View Financial Data', description: 'Access financial reports and data', category: 'Financial Management', level: 'advanced' },
  { id: 'finance.manage', name: 'Manage Finances', description: 'Handle billing and payment processing', category: 'Financial Management', level: 'critical' },
  { id: 'invoice.manage', name: 'Manage Invoices', description: 'Create and manage invoices', category: 'Financial Management', level: 'advanced' },
  
  // Reporting
  { id: 'report.view', name: 'View Reports', description: 'Access system and performance reports', category: 'Reporting', level: 'basic' },
  { id: 'report.create', name: 'Create Reports', description: 'Generate custom reports', category: 'Reporting', level: 'advanced' },
  { id: 'report.export', name: 'Export Reports', description: 'Export reports in various formats', category: 'Reporting', level: 'basic' },
  
  // System Management
  { id: 'system.config', name: 'System Configuration', description: 'Configure system settings and parameters', category: 'System Management', level: 'critical' },
  { id: 'system.monitor', name: 'System Monitoring', description: 'Monitor system health and performance', category: 'System Management', level: 'advanced' },
  { id: 'log.view', name: 'View Logs', description: 'Access system and audit logs', category: 'System Management', level: 'advanced' },
  { id: 'backup.manage', name: 'Manage Backups', description: 'Create and restore system backups', category: 'System Management', level: 'critical' },
  
  // Support
  { id: 'support.manage', name: 'Manage Support', description: 'Handle support tickets and requests', category: 'Support', level: 'basic' },
  { id: 'support.escalate', name: 'Escalate Support', description: 'Escalate support issues to higher levels', category: 'Support', level: 'advanced' }
])

// Computed properties
const activeRoles = computed(() => roles.value.filter(r => r.status === 'active').length)

const permissionCategories = computed(() => {
  const categories: { [key: string]: PermissionCategory } = {}
  
  allPermissions.value.forEach(permission => {
    if (!categories[permission.category]) {
      categories[permission.category] = {
        name: permission.category,
        icon: getCategoryIcon(permission.category),
        permissions: []
      }
    }
    categories[permission.category].permissions.push(permission)
  })
  
  return Object.values(categories)
})

const filteredPermissionCategories = computed(() => {
  if (!permissionSearch.value) {
    return permissionCategories.value
  }
  
  const search = permissionSearch.value.toLowerCase()
  return permissionCategories.value.map(category => ({
    ...category,
    permissions: category.permissions.filter(permission => 
      permission.name.toLowerCase().includes(search) ||
      permission.description.toLowerCase().includes(search)
    )
  })).filter(category => category.permissions.length > 0)
})

const isRoleFormValid = computed(() => {
  return roleForm.name.trim().length > 0
})

// Methods
const selectRole = (role: Role) => {
  if (hasChanges.value) {
    if (!confirm('You have unsaved changes. Are you sure you want to switch roles?')) {
      return
    }
  }
  
  selectedRole.value = role
  originalPermissions.value = [...role.permissions]
  hasChanges.value = false
}

const toggleCategory = (categoryName: string) => {
  const index = expandedCategories.value.indexOf(categoryName)
  if (index > -1) {
    expandedCategories.value.splice(index, 1)
  } else {
    expandedCategories.value.push(categoryName)
  }
}

const isPermissionSelected = (permissionId: string) => {
  return selectedRole.value?.permissions.includes(permissionId) || false
}

const togglePermission = (permissionId: string) => {
  if (!selectedRole.value) return
  
  const index = selectedRole.value.permissions.indexOf(permissionId)
  if (index > -1) {
    selectedRole.value.permissions.splice(index, 1)
  } else {
    selectedRole.value.permissions.push(permissionId)
  }
  
  hasChanges.value = !arraysEqual(selectedRole.value.permissions, originalPermissions.value)
}

const isAllCategorySelected = (category: PermissionCategory) => {
  if (!selectedRole.value) return false
  return category.permissions.every(permission => 
    selectedRole.value!.permissions.includes(permission.id)
  )
}

const toggleAllInCategory = (category: PermissionCategory) => {
  if (!selectedRole.value) return
  
  const allSelected = isAllCategorySelected(category)
  
  category.permissions.forEach(permission => {
    const index = selectedRole.value!.permissions.indexOf(permission.id)
    if (allSelected && index > -1) {
      selectedRole.value!.permissions.splice(index, 1)
    } else if (!allSelected && index === -1) {
      selectedRole.value!.permissions.push(permission.id)
    }
  })
  
  hasChanges.value = !arraysEqual(selectedRole.value.permissions, originalPermissions.value)
}

const savePermissions = () => {
  if (!selectedRole.value) return
  
  // Update the role in the roles array
  const roleIndex = roles.value.findIndex(r => r.id === selectedRole.value!.id)
  if (roleIndex > -1) {
    roles.value[roleIndex] = { ...selectedRole.value, updatedAt: new Date() }
    originalPermissions.value = [...selectedRole.value.permissions]
    hasChanges.value = false
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Permissions Updated',
      message: `Permissions for ${selectedRole.value.name} have been saved`
    })
  }
}

const resetPermissions = () => {
  if (!selectedRole.value) return
  
  selectedRole.value.permissions = [...originalPermissions.value]
  hasChanges.value = false
  
  notificationStore.addNotification({
    type: 'info',
    title: 'Permissions Reset',
    message: 'Changes have been reverted to the last saved state'
  })
}

const openCreateRoleModal = () => {
  editingRole.value = null
  Object.assign(roleForm, {
    name: '',
    description: '',
    status: 'active',
    isDefault: false
  })
  showRoleModal.value = true
}

const editRole = (role: Role) => {
  editingRole.value = role
  Object.assign(roleForm, {
    name: role.name,
    description: role.description,
    status: role.status,
    isDefault: role.isDefault
  })
  showRoleModal.value = true
}

const closeRoleModal = () => {
  showRoleModal.value = false
  editingRole.value = null
}

const saveRole = () => {
  if (!isRoleFormValid.value) return
  
  if (editingRole.value) {
    // Update existing role
    const roleIndex = roles.value.findIndex(r => r.id === editingRole.value!.id)
    if (roleIndex > -1) {
      roles.value[roleIndex] = {
        ...roles.value[roleIndex],
        name: roleForm.name,
        description: roleForm.description,
        status: roleForm.status,
        isDefault: roleForm.isDefault,
        updatedAt: new Date()
      }
      
      notificationStore.addNotification({
        type: 'success',
        title: 'Role Updated',
        message: `Role ${roleForm.name} has been updated`
      })
    }
  } else {
    // Create new role
    const newRole: Role = {
      id: Date.now().toString(),
      name: roleForm.name,
      description: roleForm.description,
      status: roleForm.status,
      isSystem: false,
      isDefault: roleForm.isDefault,
      userCount: 0,
      permissions: [],
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    roles.value.push(newRole)
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Role Created',
      message: `Role ${roleForm.name} has been created`
    })
  }
  
  closeRoleModal()
}

const duplicateRole = (role: Role) => {
  const duplicatedRole: Role = {
    ...role,
    id: Date.now().toString(),
    name: `${role.name} (Copy)`,
    isSystem: false,
    userCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  }
  
  roles.value.push(duplicatedRole)
  
  notificationStore.addNotification({
    type: 'success',
    title: 'Role Duplicated',
    message: `Role ${duplicatedRole.name} has been created`
  })
}

const deleteRole = (role: Role) => {
  if (role.userCount > 0) {
    notificationStore.addNotification({
      type: 'error',
      title: 'Cannot Delete Role',
      message: 'This role is assigned to users and cannot be deleted'
    })
    return
  }
  
  if (confirm(`Are you sure you want to delete the role "${role.name}"?`)) {
    const index = roles.value.findIndex(r => r.id === role.id)
    if (index > -1) {
      roles.value.splice(index, 1)
      
      if (selectedRole.value?.id === role.id) {
        selectedRole.value = null
      }
      
      notificationStore.addNotification({
        type: 'success',
        title: 'Role Deleted',
        message: `Role ${role.name} has been deleted`
      })
    }
  }
}

// Utility functions
const formatStatus = (status: string) => {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const formatLevel = (level: string) => {
  return level.charAt(0).toUpperCase() + level.slice(1)
}

const getCategoryIcon = (category: string) => {
  const iconMap: { [key: string]: string } = {
    'User Management': 'fas fa-users',
    'Role Management': 'fas fa-user-shield',
    'Campaign Management': 'fas fa-bullhorn',
    'Content Management': 'fas fa-file-alt',
    'Media Management': 'fas fa-photo-video',
    'Financial Management': 'fas fa-dollar-sign',
    'Reporting': 'fas fa-chart-bar',
    'System Management': 'fas fa-cogs',
    'Support': 'fas fa-life-ring'
  }
  return iconMap[category] || 'fas fa-key'
}

const arraysEqual = (a: string[], b: string[]) => {
  if (a.length !== b.length) return false
  const sortedA = [...a].sort()
  const sortedB = [...b].sort()
  return sortedA.every((val, index) => val === sortedB[index])
}

// Lifecycle
onMounted(() => {
  // Auto-select first role
  if (roles.value.length > 0) {
    selectRole(roles.value[0])
  }
})
</script>

<style scoped>
.role-permission-manager {
  @apply bg-white rounded-lg shadow-sm border border-gray-200;
}

.manager-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200;
}

.header-content {
  @apply flex-1;
}

.manager-title {
  @apply text-lg font-semibold text-gray-900 flex items-center gap-2;
}

.manager-subtitle {
  @apply text-sm text-gray-600 mt-1;
}

.header-actions {
  @apply flex items-center gap-3;
}

.create-role-btn {
  @apply flex items-center gap-2 px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors;
}

.manager-content {
  @apply p-6 space-y-6;
}

.section-header {
  @apply flex items-center justify-between mb-4;
}

.section-title {
  @apply text-base font-semibold text-gray-900;
}

.role-stats {
  @apply flex items-center gap-4;
}

.stat-item {
  @apply text-center;
}

.stat-value {
  @apply block text-lg font-bold text-gray-900;
}

.stat-label {
  @apply text-xs text-gray-600;
}

.roles-grid {
  @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4;
}

.role-card {
  @apply p-4 border border-gray-200 rounded-lg cursor-pointer transition-all hover:border-blue-300 hover:shadow-md;
}

.role-card.active {
  @apply border-blue-500 bg-blue-50;
}

.role-header {
  @apply flex items-start justify-between mb-3;
}

.role-info {
  @apply flex-1;
}

.role-name {
  @apply font-semibold text-gray-900;
}

.role-description {
  @apply text-sm text-gray-600 mt-1;
}

.role-status {
  @apply flex-shrink-0;
}

.status-badge {
  @apply px-2 py-1 rounded-full text-xs font-medium;
}

.status-badge.active {
  @apply bg-green-100 text-green-800;
}

.status-badge.inactive {
  @apply bg-gray-100 text-gray-800;
}

.role-details {
  @apply flex items-center justify-between text-sm text-gray-600 mb-3;
}

.role-users,
.role-permissions {
  @apply flex items-center gap-1;
}

.role-actions {
  @apply flex items-center gap-1;
}

.action-btn {
  @apply p-2 rounded-lg transition-colors;
}

.action-btn.edit {
  @apply text-blue-600 hover:bg-blue-100;
}

.action-btn.duplicate {
  @apply text-green-600 hover:bg-green-100;
}

.action-btn.delete {
  @apply text-red-600 hover:bg-red-100;
}

.permissions-section {
  @apply border-t border-gray-200 pt-6;
}

.permission-actions {
  @apply flex items-center gap-3;
}

.save-btn {
  @apply flex items-center gap-2 px-4 py-2 text-sm bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed;
}

.reset-btn {
  @apply flex items-center gap-2 px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors;
}

.permissions-content {
  @apply space-y-4;
}

.permission-search {
  @apply mb-4;
}

.search-input-wrapper {
  @apply relative max-w-md;
}

.search-icon {
  @apply absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400;
}

.search-input {
  @apply w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.permission-categories {
  @apply space-y-2;
}

.permission-category {
  @apply border border-gray-200 rounded-lg overflow-hidden;
}

.category-header {
  @apply flex items-center justify-between p-4 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors;
}

.category-info {
  @apply flex items-center gap-3;
}

.category-icon {
  @apply text-gray-600;
}

.category-name {
  @apply font-medium text-gray-900;
}

.category-count {
  @apply text-sm text-gray-600;
}

.category-controls {
  @apply flex items-center gap-3;
}

.toggle-all-btn {
  @apply px-3 py-1 text-sm text-blue-600 hover:bg-blue-100 rounded transition-colors;
}

.toggle-all-btn.active {
  @apply bg-blue-100;
}

.expand-icon {
  @apply transition-transform;
}

.expand-icon.expanded {
  @apply transform rotate-180;
}

.category-permissions {
  @apply divide-y divide-gray-200;
}

.permission-item {
  @apply flex items-center justify-between p-4 hover:bg-gray-50 transition-colors;
}

.permission-label {
  @apply flex items-center gap-3 flex-1 cursor-pointer;
}

.permission-checkbox {
  @apply w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500;
}

.permission-info {
  @apply flex-1;
}

.permission-name {
  @apply font-medium text-gray-900;
}

.permission-description {
  @apply text-sm text-gray-600 mt-1;
}

.permission-level {
  @apply flex-shrink-0;
}

.level-badge {
  @apply px-2 py-1 rounded-full text-xs font-medium;
}

.level-badge.basic {
  @apply bg-green-100 text-green-800;
}

.level-badge.advanced {
  @apply bg-yellow-100 text-yellow-800;
}

.level-badge.critical {
  @apply bg-red-100 text-red-800;
}

.no-role-selected {
  @apply border-t border-gray-200 pt-6;
}

.empty-state {
  @apply text-center py-12;
}

.empty-icon {
  @apply text-4xl text-gray-400 mb-4;
}

.empty-title {
  @apply text-lg font-medium text-gray-900 mb-2;
}

.empty-description {
  @apply text-gray-600;
}

/* Modal Styles */
.modal-overlay {
  @apply fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50;
}

.modal-content {
  @apply bg-white rounded-lg shadow-xl max-w-lg w-full mx-4 max-h-[90vh] overflow-hidden;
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
  @apply p-6;
}

.role-form {
  @apply space-y-4;
}

.form-group {
  @apply space-y-2;
}

.form-label {
  @apply block text-sm font-medium text-gray-700;
}

.form-input {
  @apply w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.form-textarea {
  @apply w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-vertical;
}

.form-select {
  @apply w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.checkbox-label {
  @apply flex items-center gap-2 text-sm text-gray-700;
}

.checkbox {
  @apply w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500;
}

.modal-footer {
  @apply flex items-center justify-end gap-3 p-6 border-t border-gray-200;
}

.btn-secondary {
  @apply px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors;
}

.btn-primary {
  @apply flex items-center gap-2 px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed;
}
</style>


