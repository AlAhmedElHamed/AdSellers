import { PrismaClient } from '@prisma/client';
import { logger } from '../../utils/logger';
import crypto from 'crypto';
import { auditLoggingService } from './AuditLoggingService';

interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
  conditions?: Record<string, any>;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: Permission[];
  isSystemRole: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface UserRole {
  userId: string;
  roleId: string;
  assignedAt: Date;
  assignedBy: string;
  expiresAt?: Date;
  isActive: boolean;
}

interface AccessContext {
  userId: string;
  resource: string;
  action: string;
  resourceId?: string;
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

interface AccessPolicy {
  id: string;
  name: string;
  description?: string;
  rules: AccessRule[];
  isActive: boolean;
  priority: number;
  createdAt: Date;
  updatedAt: Date;
}

interface AccessRule {
  id: string;
  effect: 'allow' | 'deny';
  subjects: string[]; // User IDs or role names
  resources: string[];
  actions: string[];
  conditions?: Record<string, any>;
  timeRestrictions?: {
    startTime?: string;
    endTime?: string;
    daysOfWeek?: number[];
    timezone?: string;
  };
}

interface SecurityGroup {
  id: string;
  name: string;
  description?: string;
  members: string[]; // User IDs
  permissions: Permission[];
  parentGroupId?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

type ResourceType = 
  | 'campaigns'
  | 'leads'
  | 'analytics'
  | 'users'
  | 'teams'
  | 'settings'
  | 'billing'
  | 'ai_tools'
  | 'meta_ads'
  | 'ab_testing'
  | 'reports'
  | 'admin'
  | 'security';

type ActionType = 
  | 'create'
  | 'read'
  | 'update'
  | 'delete'
  | 'execute'
  | 'approve'
  | 'export'
  | 'import'
  | 'manage'
  | 'configure';

export class RBACService {
  private prisma: PrismaClient;
  private permissionCache: Map<string, Permission[]> = new Map();
  private roleCache: Map<string, Role> = new Map();
  private cacheExpiry: number = 5 * 60 * 1000; // 5 minutes
  private lastCacheUpdate: number = 0;

  constructor() {
    this.prisma = new PrismaClient();
    this.initializeSystemRoles();
  }

  /**
   * Check if a user has permission to perform an action
   */
  async hasPermission(context: AccessContext): Promise<boolean> {
    try {
      const userPermissions = await this.getUserPermissions(context.userId);
      const hasDirectPermission = this.checkDirectPermission(userPermissions, context);
      
      if (hasDirectPermission) {
        // Check access policies for additional restrictions
        const policyResult = await this.evaluateAccessPolicies(context);
        
        // Log the access attempt
        await auditLoggingService.logEvent(
          'authorization',
          context.resource,
          context.action,
          policyResult ? 'success' : 'failure',
          {
            userId: context.userId,
            resource: context.resource,
            action: context.action,
            resourceId: context.resourceId,
            hasDirectPermission,
            policyResult
          },
          {
            userId: context.userId,
            ipAddress: context.ipAddress,
            userAgent: context.userAgent
          }
        );
        
        return policyResult;
      }

      // Log failed authorization
      await auditLoggingService.logEvent(
        'authorization',
        context.resource,
        context.action,
        'failure',
        {
          userId: context.userId,
          resource: context.resource,
          action: context.action,
          reason: 'insufficient_permissions'
        },
        {
          userId: context.userId,
          ipAddress: context.ipAddress,
          userAgent: context.userAgent
        }
      );

      return false;
    } catch (error) {
      logger.error('Permission check failed:', error);
      return false;
    }
  }



  /**
   * Create a new role with permissions as JSON
   */
  async createRoleWithPermissions(
    name: string,
    description?: string,
    permissions: string[] = [],
    isSystemRole: boolean = false
  ): Promise<Role> {
    try {
      const role = await this.prisma.role.create({
        data: {
          name,
          description: description || '',
          permissions: JSON.stringify(permissions),
          isSystem: isSystemRole
        }
      });

      this.clearCache();

      logger.info('Role created', {
        roleId: role.id,
        name: role.name,
        permissionCount: permissions.length
      });

      return {
        id: role.id,
        name: role.name,
        description: role.description || '',
        permissions: [],
        isSystemRole: role.isSystem,
        createdAt: role.createdAt,
        updatedAt: role.updatedAt
      };
    } catch (error) {
      logger.error('Failed to create role:', error);
      throw new Error('Failed to create role');
    }
  }

  /**
   * Create a new role (legacy method)
   */
  async createRole(
    name: string,
    description?: string,
    permissionIds: string[] = [],
    isSystemRole: boolean = false
  ): Promise<Role> {
    return this.createRoleWithPermissions(name, description, permissionIds, isSystemRole);
  }

  /**
   * Assign role to user
   */
  async assignRoleToUser(
    userId: string,
    roleId: string,
    assignedBy: string,
    expiresAt?: Date
  ): Promise<void> {
    try {
      const userRole: UserRole = {
        userId,
        roleId,
        assignedAt: new Date(),
        assignedBy,
        expiresAt,
        isActive: true
      };

      await this.prisma.$executeRaw`
        INSERT INTO user_roles (
          user_id, role_id, assigned_at, assigned_by, expires_at, is_active
        ) VALUES (
          ${userRole.userId}, ${userRole.roleId}, ${userRole.assignedAt},
          ${userRole.assignedBy}, ${userRole.expiresAt}, ${userRole.isActive}
        )
        ON CONFLICT (user_id, role_id) 
        DO UPDATE SET 
          assigned_at = ${userRole.assignedAt},
          assigned_by = ${userRole.assignedBy},
          expires_at = ${userRole.expiresAt},
          is_active = ${userRole.isActive}
      `;

      this.clearUserPermissionCache(userId);

      await auditLoggingService.logEvent(
        'admin_action',
        'user_roles',
        'assign_role',
        'success',
        {
          targetUserId: userId,
          roleId,
          assignedBy,
          expiresAt
        },
        { userId: assignedBy }
      );

      logger.info('Role assigned to user', {
        userId,
        roleId,
        assignedBy
      });
    } catch (error) {
      logger.error('Failed to assign role to user:', error);
      throw new Error('Failed to assign role to user');
    }
  }

  /**
   * Remove role from user
   */
  async removeRoleFromUser(
    userId: string,
    roleId: string,
    removedBy: string
  ): Promise<void> {
    try {
      await this.prisma.$executeRaw`
        UPDATE user_roles 
        SET is_active = false, updated_at = ${new Date()}
        WHERE user_id = ${userId} AND role_id = ${roleId}
      `;

      this.clearUserPermissionCache(userId);

      await auditLoggingService.logEvent(
        'admin_action',
        'user_roles',
        'remove_role',
        'success',
        {
          targetUserId: userId,
          roleId,
          removedBy
        },
        { userId: removedBy }
      );

      logger.info('Role removed from user', {
        userId,
        roleId,
        removedBy
      });
    } catch (error) {
      logger.error('Failed to remove role from user:', error);
      throw new Error('Failed to remove role from user');
    }
  }

  /**
   * Get user permissions (including inherited from roles)
   */
  async getUserPermissions(userId: string): Promise<Permission[]> {
    const cacheKey = `user_permissions_${userId}`;
    
    if (this.isValidCache() && this.permissionCache.has(cacheKey)) {
      return this.permissionCache.get(cacheKey)!;
    }

    try {
      const userRoles = await this.prisma.userRole.findMany({
        where: {
          userId: userId
        },
        include: {
          role: true
        }
      });

      const allPermissions: Permission[] = [];
      
      for (const userRole of userRoles) {
        const rolePermissions = JSON.parse(userRole.role.permissions || '[]') as string[];
        
        for (const permissionStr of rolePermissions) {
          if (permissionStr === '*') {
            // Super admin - has all permissions
            allPermissions.push({
              id: 'super_admin_all',
              name: 'all_permissions',
              resource: '*',
              action: '*',
              conditions: {},
              description: 'All permissions',
              createdAt: new Date(),
              updatedAt: new Date()
            });
          } else {
            const [resource, actions] = permissionStr.split(':');
            const actionList = actions === '*' ? ['*'] : actions.split(',');
            
            for (const action of actionList) {
              allPermissions.push({
                id: `${resource}_${action}`,
                name: `${resource}_${action}`,
                resource,
                action,
                conditions: {},
                description: `${action} ${resource}`,
                createdAt: new Date(),
                updatedAt: new Date()
              });
            }
          }
        }
      }

      this.permissionCache.set(cacheKey, allPermissions);
      return allPermissions;
    } catch (error) {
      logger.error('Failed to get user permissions:', error);
      return [];
    }
  }

  /**
   * Get user roles
   */
  async getUserRoles(userId: string): Promise<Role[]> {
    try {
      const userRoles = await this.prisma.$queryRaw`
        SELECT r.id, r.name, r.description, r."isSystem", r.created_at, r.updated_at
        FROM roles r
        INNER JOIN user_roles ur ON r.id = ur.role_id
        WHERE ur.user_id = ${userId} 
        AND ur.is_active = true 
        AND (ur.expires_at IS NULL OR ur.expires_at > ${new Date()})
      ` as any[];

      const roles: Role[] = [];
      for (const roleData of userRoles) {
        const role = await this.getRole(roleData.id);
        if (role) roles.push(role);
      }

      return roles;
    } catch (error) {
      logger.error('Failed to get user roles:', error);
      return [];
    }
  }

  /**
   * Create access policy
   */
  async createAccessPolicy(
    name: string,
    description: string,
    rules: Omit<AccessRule, 'id'>[],
    priority: number = 100
  ): Promise<AccessPolicy> {
    try {
      const policy: AccessPolicy = {
        id: crypto.randomUUID(),
        name,
        description,
        rules: rules.map(rule => ({ ...rule, id: crypto.randomUUID() })),
        isActive: true,
        priority,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await this.prisma.$executeRaw`
        INSERT INTO access_policies (
          id, name, description, rules, is_active, priority, created_at, updated_at
        ) VALUES (
          ${policy.id}, ${policy.name}, ${policy.description}, 
          ${JSON.stringify(policy.rules)}, ${policy.isActive}, 
          ${policy.priority}, ${policy.createdAt}, ${policy.updatedAt}
        )
      `;

      logger.info('Access policy created', {
        policyId: policy.id,
        name: policy.name,
        rulesCount: policy.rules.length
      });

      return policy;
    } catch (error) {
      logger.error('Failed to create access policy:', error);
      throw new Error('Failed to create access policy');
    }
  }

  /**
   * Create security group
   */
  async createSecurityGroup(
    name: string,
    description: string,
    members: string[] = [],
    permissionIds: string[] = [],
    parentGroupId?: string
  ): Promise<SecurityGroup> {
    try {
      const groupId = crypto.randomUUID();
      const now = new Date();

      const permissions = await this.getPermissionsByIds(permissionIds);

      const group: SecurityGroup = {
        id: groupId,
        name,
        description,
        members,
        permissions,
        parentGroupId,
        isActive: true,
        createdAt: now,
        updatedAt: now
      };

      await this.prisma.$executeRaw`
        INSERT INTO security_groups (
          id, name, description, members, permissions, parent_group_id, 
          is_active, created_at, updated_at
        ) VALUES (
          ${group.id}, ${group.name}, ${group.description}, 
          ${JSON.stringify(group.members)}, ${JSON.stringify(group.permissions)}, 
          ${group.parentGroupId}, ${group.isActive}, ${group.createdAt}, ${group.updatedAt}
        )
      `;

      logger.info('Security group created', {
        groupId: group.id,
        name: group.name,
        memberCount: members.length
      });

      return group;
    } catch (error) {
      logger.error('Failed to create security group:', error);
      throw new Error('Failed to create security group');
    }
  }

  /**
   * Get effective permissions for a resource
   */
  async getResourcePermissions(
    userId: string,
    resource: string
  ): Promise<{ actions: string[]; conditions: Record<string, any> }> {
    try {
      const userPermissions = await this.getUserPermissions(userId);
      const resourcePermissions = userPermissions.filter(p => 
        p.resource === resource || p.resource === '*'
      );

      const actions = [...new Set(resourcePermissions.map(p => p.action))];
      const conditions = resourcePermissions.reduce((acc, p) => {
        return { ...acc, ...p.conditions };
      }, {});

      return { actions, conditions };
    } catch (error) {
      logger.error('Failed to get resource permissions:', error);
      return { actions: [], conditions: {} };
    }
  }

  /**
   * Bulk permission check for multiple resources
   */
  async checkMultiplePermissions(
    userId: string,
    checks: Array<{ resource: string; action: string; resourceId?: string }>
  ): Promise<Record<string, boolean>> {
    const results: Record<string, boolean> = {};
    
    for (const check of checks) {
      const key = `${check.resource}:${check.action}${check.resourceId ? `:${check.resourceId}` : ''}`;
      results[key] = await this.hasPermission({
        userId,
        resource: check.resource,
        action: check.action,
        resourceId: check.resourceId
      });
    }

    return results;
  }

  // Private helper methods
  private async initializeSystemRoles(): Promise<void> {
    try {
      // Check if system roles exist
      const existingRoles = await this.prisma.$queryRaw`
        SELECT COUNT(*) as count FROM roles WHERE "isSystem" = true
      ` as any[];

      if (parseInt(existingRoles[0].count) > 0) {
        return; // System roles already exist
      }

      // Create default system roles
      await this.createDefaultSystemRoles();
    } catch (error) {
      logger.error('Failed to initialize system roles:', error);
    }
  }

  private async createDefaultSystemRoles(): Promise<void> {
    // Create default system roles with permissions as JSON
    
    // Super Admin role
    await this.createRoleWithPermissions(
      'super_admin',
      'Full system access',
      ['*'],
      true
    );

    // Admin role
    await this.createRoleWithPermissions(
      'admin',
      'Administrative access',
      ['campaigns:*', 'leads:*', 'analytics:*', 'users:*', 'teams:*', 'settings:*'],
      true
    );

    // Manager role
    await this.createRoleWithPermissions(
      'manager',
      'Management access',
      ['campaigns:read,create,update', 'leads:read,create,update', 'analytics:read', 'teams:read,create,update'],
      true
    );

    // User role
    await this.createRoleWithPermissions(
      'user',
      'Standard user access',
      ['campaigns:read,create', 'leads:read,create', 'analytics:read'],
      true
    );

    // Viewer role
    await this.createRoleWithPermissions(
      'viewer',
      'Read-only access',
      ['campaigns:read', 'leads:read', 'analytics:read'],
      true
    );
  }



  private checkDirectPermission(
    permissions: Permission[],
    context: AccessContext
  ): boolean {
    return permissions.some(permission => {
      // Check resource match
      const resourceMatch = permission.resource === '*' || 
                           permission.resource === context.resource;
      
      // Check action match
      const actionMatch = permission.action === '*' || 
                         permission.action === context.action;
      
      // Check conditions if any
      const conditionsMatch = this.evaluateConditions(
        permission.conditions || {},
        context
      );

      return resourceMatch && actionMatch && conditionsMatch;
    });
  }

  private evaluateConditions(
    conditions: Record<string, any>,
    context: AccessContext
  ): boolean {
    if (Object.keys(conditions).length === 0) {
      return true; // No conditions to check
    }

    // Evaluate resource-specific conditions
    if (conditions.resourceId && context.resourceId) {
      if (conditions.resourceId !== context.resourceId) {
        return false;
      }
    }

    // Evaluate time-based conditions
    if (conditions.timeRestrictions) {
      if (!this.evaluateTimeRestrictions(conditions.timeRestrictions)) {
        return false;
      }
    }

    // Evaluate IP-based conditions
    if (conditions.allowedIPs && context.ipAddress) {
      if (!conditions.allowedIPs.includes(context.ipAddress)) {
        return false;
      }
    }

    return true;
  }

  private evaluateTimeRestrictions(restrictions: any): boolean {
    const now = new Date();
    const currentHour = now.getHours();
    const currentDay = now.getDay();

    if (restrictions.startTime && restrictions.endTime) {
      const startHour = parseInt(restrictions.startTime.split(':')[0]);
      const endHour = parseInt(restrictions.endTime.split(':')[0]);
      
      if (currentHour < startHour || currentHour > endHour) {
        return false;
      }
    }

    if (restrictions.daysOfWeek && restrictions.daysOfWeek.length > 0) {
      if (!restrictions.daysOfWeek.includes(currentDay)) {
        return false;
      }
    }

    return true;
  }

  private async evaluateAccessPolicies(context: AccessContext): Promise<boolean> {
    try {
      const policies = await this.prisma.$queryRaw`
        SELECT * FROM access_policies 
        WHERE is_active = true 
        ORDER BY priority ASC
      ` as any[];

      for (const policyData of policies) {
        const policy: AccessPolicy = {
          id: policyData.id,
          name: policyData.name,
          description: policyData.description,
          rules: JSON.parse(policyData.rules),
          isActive: policyData.is_active,
          priority: policyData.priority,
          createdAt: policyData.created_at,
          updatedAt: policyData.updated_at
        };

        const result = this.evaluatePolicyRules(policy.rules, context);
        if (result === 'deny') {
          return false; // Explicit deny
        }
      }

      return true; // No explicit deny found
    } catch (error) {
      logger.error('Failed to evaluate access policies:', error);
      return true; // Default to allow on error
    }
  }

  private evaluatePolicyRules(
    rules: AccessRule[],
    context: AccessContext
  ): 'allow' | 'deny' | 'neutral' {
    for (const rule of rules) {
      if (this.ruleMatches(rule, context)) {
        return rule.effect;
      }
    }
    return 'neutral';
  }

  private ruleMatches(rule: AccessRule, context: AccessContext): boolean {
    // Check subjects (users or roles)
    const subjectMatch = rule.subjects.includes(context.userId) ||
                        rule.subjects.includes('*');
    
    // Check resources
    const resourceMatch = rule.resources.includes(context.resource) ||
                         rule.resources.includes('*');
    
    // Check actions
    const actionMatch = rule.actions.includes(context.action) ||
                       rule.actions.includes('*');
    
    // Check time restrictions
    const timeMatch = !rule.timeRestrictions || 
                     this.evaluateTimeRestrictions(rule.timeRestrictions);
    
    return subjectMatch && resourceMatch && actionMatch && timeMatch;
  }

  private async getRole(roleId: string): Promise<Role | null> {
    if (this.isValidCache() && this.roleCache.has(roleId)) {
      return this.roleCache.get(roleId)!;
    }

    try {
      const roleData = await this.prisma.$queryRaw`
        SELECT * FROM roles WHERE id = ${roleId}
      ` as any[];

      if (roleData.length === 0) return null;

      const permissions = await this.prisma.$queryRaw`
        SELECT p.* FROM permissions p
        INNER JOIN role_permissions rp ON p.id = rp.permission_id
        WHERE rp.role_id = ${roleId}
      ` as any[];

      const role: Role = {
        id: roleData[0].id,
        name: roleData[0].name,
        description: roleData[0].description,
        permissions: permissions.map(p => ({
          id: p.id,
          name: p.name,
          resource: p.resource,
          action: p.action,
          conditions: JSON.parse(p.conditions || '{}'),
          description: p.description,
          createdAt: p.created_at,
          updatedAt: p.updated_at
        })),
        isSystemRole: roleData[0].isSystem,
        createdAt: roleData[0].created_at,
        updatedAt: roleData[0].updated_at
      };

      this.roleCache.set(roleId, role);
      return role;
    } catch (error) {
      logger.error('Failed to get role:', error);
      return null;
    }
  }

  private async getPermissionsByIds(permissionIds: string[]): Promise<Permission[]> {
    if (permissionIds.length === 0) return [];

    try {
      const permissions = await this.prisma.$queryRaw`
        SELECT * FROM permissions WHERE id = ANY(${permissionIds})
      ` as any[];

      return permissions.map(p => ({
        id: p.id,
        name: p.name,
        resource: p.resource,
        action: p.action,
        conditions: JSON.parse(p.conditions || '{}'),
        description: p.description,
        createdAt: p.created_at,
        updatedAt: p.updated_at
      }));
    } catch (error) {
      logger.error('Failed to get permissions by IDs:', error);
      return [];
    }
  }

  private isValidCache(): boolean {
    return Date.now() - this.lastCacheUpdate < this.cacheExpiry;
  }

  private clearCache(): void {
    this.permissionCache.clear();
    this.roleCache.clear();
    this.lastCacheUpdate = 0;
  }

  private clearUserPermissionCache(userId: string): void {
    const cacheKey = `user_permissions_${userId}`;
    this.permissionCache.delete(cacheKey);
  }
}

// Export singleton instance
export const rbacService = new RBACService();