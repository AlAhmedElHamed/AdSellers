import { useApi } from '@/plugins/api'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'

// RBAC Types and Interfaces
export interface Permission {
  id: string
  name: string
  description: string
  resource: string
  action: string
  conditions?: PermissionCondition[]
  createdAt: Date
  updatedAt: Date
}

export interface Role {
  id: string
  name: string
  description: string
  permissions: Permission[]
  isSystem: boolean
  isActive: boolean
  teamId?: string
  createdAt: Date
  updatedAt: Date
}

export interface UserRole {
  id: string
  userId: string
  roleId: string
  role: Role
  assignedBy: string
  assignedAt: Date
  expiresAt?: Date
  isActive: boolean
}

export interface PermissionCondition {
  field: string
  operator: 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'greater_than' | 'less_than' | 'in' | 'not_in'
  value: any
  logicalOperator?: 'AND' | 'OR'
}

export interface ResourceAccess {
  resource: string
  actions: string[]
  conditions?: PermissionCondition[]
}

export interface AccessContext {
  userId: string
  teamId?: string
  resource: string
  action: string
  data?: any
  metadata?: Record<string, any>
}

export interface RoleTemplate {
  id: string
  name: string
  description: string
  permissions: string[]
  category: 'admin' | 'manager' | 'user' | 'custom'
  isDefault: boolean
}

export interface AccessAuditLog {
  id: string
  userId: string
  resource: string
  action: string
  result: 'granted' | 'denied'
  reason?: string
  context: AccessContext
  timestamp: Date
}

// RBAC Service Class
export class RBACService {
  private api = useApi()
  private authStore = useAuthStore()
  private notificationStore = useNotificationStore()
  private permissionCache = new Map<string, Permission[]>()
  private roleCache = new Map<string, Role>()

  // Permission Management
  async getPermissions(filters?: {
    resource?: string
    action?: string
    search?: string
  }): Promise<Permission[]> {
    try {
      const cacheKey = JSON.stringify(filters || {})
      if (this.permissionCache.has(cacheKey)) {
        return this.permissionCache.get(cacheKey)!
      }

      const response = await this.api.get('/rbac/permissions', { params: filters })
      const permissions = response.data.map((p: any) => ({
        ...p,
        createdAt: new Date(p.createdAt),
        updatedAt: new Date(p.updatedAt)
      }))

      this.permissionCache.set(cacheKey, permissions)
      return permissions
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load permissions',
        message: 'Unable to retrieve permission list'
      })
      throw error
    }
  }

  async createPermission(permission: Omit<Permission, 'id' | 'createdAt' | 'updatedAt'>): Promise<Permission> {
    try {
      const response = await this.api.post('/rbac/permissions', permission)
      const newPermission = {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt)
      }

      this.clearPermissionCache()
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Permission created',
        message: `Permission "${newPermission.name}" has been created successfully`
      })

      return newPermission
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to create permission',
        message: 'Unable to create new permission'
      })
      throw error
    }
  }

  async updatePermission(id: string, updates: Partial<Permission>): Promise<Permission> {
    try {
      const response = await this.api.put(`/rbac/permissions/${id}`, updates)
      const updatedPermission = {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt)
      }

      this.clearPermissionCache()
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Permission updated',
        message: `Permission has been updated successfully`
      })

      return updatedPermission
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to update permission',
        message: 'Unable to update permission'
      })
      throw error
    }
  }

  async deletePermission(id: string): Promise<void> {
    try {
      await this.api.delete(`/rbac/permissions/${id}`)
      this.clearPermissionCache()
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Permission deleted',
        message: 'Permission has been deleted successfully'
      })
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to delete permission',
        message: 'Unable to delete permission'
      })
      throw error
    }
  }

  // Role Management
  async getRoles(filters?: {
    teamId?: string
    isSystem?: boolean
    isActive?: boolean
    search?: string
  }): Promise<Role[]> {
    try {
      const response = await this.api.get('/rbac/roles', { params: filters })
      return response.data.map((r: any) => ({
        ...r,
        createdAt: new Date(r.createdAt),
        updatedAt: new Date(r.updatedAt)
      }))
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load roles',
        message: 'Unable to retrieve role list'
      })
      throw error
    }
  }

  async getRole(id: string): Promise<Role> {
    try {
      if (this.roleCache.has(id)) {
        return this.roleCache.get(id)!
      }

      const response = await this.api.get(`/rbac/roles/${id}`)
      const role = {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt)
      }

      this.roleCache.set(id, role)
      return role
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load role',
        message: 'Unable to retrieve role details'
      })
      throw error
    }
  }

  async createRole(role: Omit<Role, 'id' | 'createdAt' | 'updatedAt'>): Promise<Role> {
    try {
      const response = await this.api.post('/rbac/roles', role)
      const newRole = {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt)
      }

      this.roleCache.set(newRole.id, newRole)
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Role created',
        message: `Role "${newRole.name}" has been created successfully`
      })

      return newRole
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to create role',
        message: 'Unable to create new role'
      })
      throw error
    }
  }

  async updateRole(id: string, updates: Partial<Role>): Promise<Role> {
    try {
      const response = await this.api.put(`/rbac/roles/${id}`, updates)
      const updatedRole = {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt)
      }

      this.roleCache.set(id, updatedRole)
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Role updated',
        message: `Role has been updated successfully`
      })

      return updatedRole
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to update role',
        message: 'Unable to update role'
      })
      throw error
    }
  }

  async deleteRole(id: string): Promise<void> {
    try {
      await this.api.delete(`/rbac/roles/${id}`)
      this.roleCache.delete(id)
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Role deleted',
        message: 'Role has been deleted successfully'
      })
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to delete role',
        message: 'Unable to delete role'
      })
      throw error
    }
  }

  // User Role Assignment
  async getUserRoles(userId: string): Promise<UserRole[]> {
    try {
      const response = await this.api.get(`/rbac/users/${userId}/roles`)
      return response.data.map((ur: any) => ({
        ...ur,
        assignedAt: new Date(ur.assignedAt),
        expiresAt: ur.expiresAt ? new Date(ur.expiresAt) : undefined
      }))
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load user roles',
        message: 'Unable to retrieve user role assignments'
      })
      throw error
    }
  }

  async assignRole(userId: string, roleId: string, expiresAt?: Date): Promise<UserRole> {
    try {
      const response = await this.api.post(`/rbac/users/${userId}/roles`, {
        roleId,
        expiresAt: expiresAt?.toISOString()
      })

      const userRole = {
        ...response.data,
        assignedAt: new Date(response.data.assignedAt),
        expiresAt: response.data.expiresAt ? new Date(response.data.expiresAt) : undefined
      }

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Role assigned',
        message: 'Role has been assigned to user successfully'
      })

      return userRole
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to assign role',
        message: 'Unable to assign role to user'
      })
      throw error
    }
  }

  async revokeRole(userId: string, roleId: string): Promise<void> {
    try {
      await this.api.delete(`/rbac/users/${userId}/roles/${roleId}`)
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Role revoked',
        message: 'Role has been revoked from user successfully'
      })
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to revoke role',
        message: 'Unable to revoke role from user'
      })
      throw error
    }
  }

  // Access Control
  async checkAccess(context: AccessContext): Promise<boolean> {
    try {
      const response = await this.api.post('/rbac/check-access', context)
      return response.data.granted
    } catch (error) {
      console.error('Access check failed:', error)
      return false // Fail closed
    }
  }

  async getUserPermissions(userId?: string): Promise<ResourceAccess[]> {
    try {
      const targetUserId = userId || this.authStore.user?.id
      if (!targetUserId) return []

      const response = await this.api.get(`/rbac/users/${targetUserId}/permissions`)
      return response.data
    } catch (error) {
      console.error('Failed to get user permissions:', error)
      return []
    }
  }

  // Role Templates
  async getRoleTemplates(): Promise<RoleTemplate[]> {
    try {
      const response = await this.api.get('/rbac/role-templates')
      return response.data
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load role templates',
        message: 'Unable to retrieve role templates'
      })
      throw error
    }
  }

  async createRoleFromTemplate(templateId: string, roleName: string, teamId?: string): Promise<Role> {
    try {
      const response = await this.api.post('/rbac/roles/from-template', {
        templateId,
        name: roleName,
        teamId
      })

      const newRole = {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt)
      }

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Role created from template',
        message: `Role "${newRole.name}" has been created successfully`
      })

      return newRole
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to create role from template',
        message: 'Unable to create role from template'
      })
      throw error
    }
  }

  // Access Audit
  async getAccessAuditLogs(filters?: {
    userId?: string
    resource?: string
    action?: string
    result?: 'granted' | 'denied'
    startDate?: Date
    endDate?: Date
    limit?: number
    offset?: number
  }): Promise<{ logs: AccessAuditLog[], total: number }> {
    try {
      const params = {
        ...filters,
        startDate: filters?.startDate?.toISOString(),
        endDate: filters?.endDate?.toISOString()
      }

      const response = await this.api.get('/rbac/audit-logs', { params })
      
      return {
        logs: response.data.logs.map((log: any) => ({
          ...log,
          timestamp: new Date(log.timestamp)
        })),
        total: response.data.total
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load audit logs',
        message: 'Unable to retrieve access audit logs'
      })
      throw error
    }
  }

  // Utility Methods
  hasPermission(resource: string, action: string, userPermissions?: ResourceAccess[]): boolean {
    const permissions = userPermissions || []
    return permissions.some(p => 
      p.resource === resource && p.actions.includes(action)
    )
  }

  private clearPermissionCache(): void {
    this.permissionCache.clear()
  }

  // Bulk Operations
  async bulkAssignRoles(assignments: Array<{ userId: string, roleId: string, expiresAt?: Date }>): Promise<void> {
    try {
      await this.api.post('/rbac/bulk-assign-roles', { assignments })
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Roles assigned',
        message: `${assignments.length} role assignments completed successfully`
      })
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Bulk assignment failed',
        message: 'Some role assignments may have failed'
      })
      throw error
    }
  }

  async bulkRevokeRoles(revocations: Array<{ userId: string, roleId: string }>): Promise<void> {
    try {
      await this.api.post('/rbac/bulk-revoke-roles', { revocations })
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Roles revoked',
        message: `${revocations.length} role revocations completed successfully`
      })
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Bulk revocation failed',
        message: 'Some role revocations may have failed'
      })
      throw error
    }
  }
}

// Create singleton instance
export const rbacService = new RBACService()

// Composable for Vue components
export function useRBAC() {
  return {
    rbacService,
    checkAccess: rbacService.checkAccess.bind(rbacService),
    hasPermission: rbacService.hasPermission.bind(rbacService),
    getUserPermissions: rbacService.getUserPermissions.bind(rbacService)
  }
}


