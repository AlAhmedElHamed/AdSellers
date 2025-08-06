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
import { useRBAC, type Role as RBACRole, type Permission as RBACPermission } from '@/services/rbacService'
import { useNotificationStore } from '@/stores/notifications'

// Extend RBAC types to match component needs
interface Role extends Omit<RBACRole, 'permissions'> {
  status: 'active' | 'inactive'
  userCount: number
  permissions: string[]
}

interface Permission extends RBACPermission {
  category: string
  level: 'basic' | 'advanced' | 'critical'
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

// Services
const { rbacService } = useRBAC()
const notificationStore = useNotificationStore()

// Reactive data
const selectedRole = ref<Role | null>(null)
const originalPermissions = ref<string[]>([])
const hasChanges = ref(false)
const permissionSearch = ref('')
const expandedCategories = ref<string[]>(['User Management', 'Role Management'])

const isLoading = ref(false)
const isLoadingPermissions = ref(false)
const roles = ref<Role[]>([])
const allPermissions = ref<Permission[]>([])

const roleForm = reactive<RoleForm>({
  name: '',
  description: '',
  status: 'active',
  isDefault: false
})

const editingRole = ref<Role | null>(null)
const showRoleModal = ref(false)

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

const savePermissions = async () => {
  if (!selectedRole.value || !hasChanges.value) return
  
  try {
    isLoading.value = true
    
    // Get permission objects from IDs
    const permissionObjects = allPermissions.value.filter((p: any) => 
      selectedRole.value!.permissions.includes(p.id)
    )
    
    // Update role via API
    const updatedRole = await rbacService.updateRole(selectedRole.value.id, {
      permissions: permissionObjects
    })
    
    // Update local state
    const roleIndex = roles.value.findIndex(r => r.id === selectedRole.value!.id)
    if (roleIndex !== -1) {
      roles.value[roleIndex] = {
        ...updatedRole,
        status: updatedRole.isActive ? 'active' : 'inactive',
        userCount: roles.value[roleIndex].userCount,
        permissions: updatedRole.permissions.map((p: any) => p.id)
      }
      selectedRole.value = roles.value[roleIndex]
    }
    
    originalPermissions.value = [...selectedRole.value.permissions]
    hasChanges.value = false
  } catch (error) {
    console.error('Failed to save permissions:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Failed to save permissions',
      message: 'Unable to update role permissions. Please try again.'
    })
  } finally {
    isLoading.value = false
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

const createRole = async () => {
  if (!isRoleFormValid.value) return
  
  try {
    isLoading.value = true
    
    const newRoleData = {
      name: roleForm.name,
      description: roleForm.description,
      isSystem: false,
      isActive: roleForm.status === 'active',
      permissions: []
    }
    
    const newRole = await rbacService.createRole(newRoleData)
    
    // Transform and add to local state
    const transformedRole: Role = {
      ...newRole,
      status: newRole.isActive ? 'active' : 'inactive',
      userCount: 0,
      permissions: newRole.permissions.map((p: any) => p.id)
    }
    
    roles.value.push(transformedRole)
    
    // Reset form and close modal
    Object.assign(roleForm, {
      name: '',
      description: '',
      status: 'active',
      isDefault: false
    })
    
    showRoleModal.value = false
  } catch (error) {
    console.error('Failed to create role:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Failed to create role',
      message: 'Unable to create new role. Please try again.'
    })
  } finally {
    isLoading.value = false
  }
}

const editRole = (role: Role) => {
  editingRole.value = role
  Object.assign(roleForm, {
    name: role.name,
    description: role.description,
    status: role.status,
    isDefault: false // RBAC roles don't have isDefault property
  })
  showRoleModal.value = true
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

const closeRoleModal = () => {
  showRoleModal.value = false
  editingRole.value = null
}

const saveRole = async () => {
  if (editingRole.value) {
    // Update existing role - placeholder for future implementation
    closeRoleModal()
  } else {
    await createRole()
  }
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

const deleteRole = async (role: Role) => {
  if (role.isSystem) {
    notificationStore.addNotification({
      type: 'warning',
      title: 'Cannot delete system role',
      message: 'System roles cannot be deleted.'
    })
    return
  }
  
  if (!confirm(`Are you sure you want to delete the role "${role.name}"? This action cannot be undone.`)) {
    return
  }
  
  try {
    isLoading.value = true
    
    await rbacService.deleteRole(role.id)
    
    // Remove from local state
    const roleIndex = roles.value.findIndex(r => r.id === role.id)
    if (roleIndex !== -1) {
      roles.value.splice(roleIndex, 1)
    }
    
    // Clear selection if deleted role was selected
    if (selectedRole.value?.id === role.id) {
      selectedRole.value = null
      originalPermissions.value = []
      hasChanges.value = false
    }
  } catch (error) {
    console.error('Failed to delete role:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Failed to delete role',
      message: 'Unable to delete role. Please try again.'
    })
  } finally {
    isLoading.value = false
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

// Lifecycle hooks
onMounted(async () => {
  // Initialize expanded categories
  expandedCategories.value = ['User Management', 'Role Management']
  
  // Fetch data from API
  await Promise.all([
    fetchRoles(),
    fetchPermissions()
  ])
})

const fetchRoles = async () => {
  try {
    isLoading.value = true
    const rbacRoles = await rbacService.getRoles()
    
    // Transform RBAC roles to component format
    roles.value = rbacRoles.map((role: any) => ({
      ...role,
      status: role.isActive ? 'active' : 'inactive' as 'active' | 'inactive',
      userCount: 0, // TODO: Get actual user count from API
      permissions: role.permissions.map((p: any) => p.id)
    }))
  } catch (error) {
    console.error('Failed to fetch roles:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Failed to fetch roles',
      message: 'Unable to retrieve roles. Please try again.'
    })
  } finally {
    isLoading.value = false
  }
}

const fetchPermissions = async () => {
  try {
    isLoadingPermissions.value = true
    const rbacPermissions = await rbacService.getPermissions()
    
    // Transform RBAC permissions to component format
    allPermissions.value = rbacPermissions.map((permission: any) => ({
      ...permission,
      category: getCategoryFromResource(permission.resource),
      level: getPermissionLevel(permission.action)
    }))
  } catch (error) {
    console.error('Failed to fetch permissions:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Failed to fetch permissions',
      message: 'Unable to retrieve permissions. Please try again.'
    })
  } finally {
    isLoadingPermissions.value = false
  }
}

const getCategoryFromResource = (resource: string): string => {
  const categoryMap: Record<string, string> = {
    'user': 'User Management',
    'role': 'Role Management',
    'campaign': 'Campaign Management',
    'content': 'Content Management',
    'media': 'Media Management',
    'finance': 'Financial Management',
    'report': 'Reporting',
    'system': 'System Management',
    'support': 'Support'
  }
  return categoryMap[resource] || 'Other'
}

const getPermissionLevel = (action: string): 'basic' | 'advanced' | 'critical' => {
  if (['delete', 'manage', 'config'].some(a => action.includes(a))) {
    return 'critical'
  }
  if (['create', 'update', 'assign', 'approve'].some(a => action.includes(a))) {
    return 'advanced'
  }
  return 'basic'
}
</script>

<style scoped>
/* ... */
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


