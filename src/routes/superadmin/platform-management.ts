import { Router, Request, Response } from 'express';
import { asyncHandler } from '../../middleware/errorHandler';
import { logger } from '../../utils/logger';
import { db as prisma } from '../../config/database';

const router = Router();

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    primaryRole: string;
    teamId?: string;
  };
}

// Organizations Management Endpoints

/**
 * @route GET /api/v1/superadmin/platform-management/organizations/stats
 * @desc Get organizations statistics
 * @access Super Admin only
 */
router.get('/organizations/stats', asyncHandler(async (req: Request, res: Response) => {
  try {
    // Mock data for organizations stats (replace with real database queries)
    const stats = {
      totalOrganizations: 125,
      activeOrganizations: 98,
      suspendedOrganizations: 12,
      pendingOrganizations: 15,
      totalRevenue: 2450000,
      averageRevenue: 19600
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    logger.error('Error fetching organization stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch organization statistics'
    });
  }
}));

/**
 * @route GET /api/v1/superadmin/platform-management/organizations
 * @desc Get all organizations/agencies with detailed information
 * @access Super Admin only
 */
router.get('/organizations', asyncHandler(async (req: Request, res: Response) => {
  const { search } = req.query;

  try {
    // Mock data for organizations (replace with real database queries)
    const organizations = [
      {
        id: '1',
        name: 'Digital Marketing Pro',
        type: 'agency',
        status: 'active',
        email: 'contact@digitalmarketingpro.com',
        phone: '+1-555-0123',
        website: 'https://digitalmarketingpro.com',
        address: '123 Business Ave, New York, NY 10001',
        userCount: 15,
        campaignCount: 45,
        totalRevenue: 125000,
        createdAt: '2024-01-15T08:00:00Z',
        lastActivity: '2024-08-14T18:30:00Z',
        subscription: {
          plan: 'Professional',
          status: 'active',
          expiresAt: '2024-12-31T23:59:59Z'
        }
      },
      {
        id: '2',
        name: 'Growth Solutions Inc',
        type: 'enterprise',
        status: 'active',
        email: 'admin@growthsolutions.com',
        phone: '+1-555-0456',
        website: 'https://growthsolutions.com',
        address: '456 Corporate Blvd, San Francisco, CA 94105',
        userCount: 32,
        campaignCount: 78,
        totalRevenue: 285000,
        createdAt: '2023-11-20T10:15:00Z',
        lastActivity: '2024-08-14T16:45:00Z',
        subscription: {
          plan: 'Enterprise',
          status: 'active',
          expiresAt: '2025-01-31T23:59:59Z'
        }
      },
      {
        id: '3',
        name: 'StartUp Boost',
        type: 'startup',
        status: 'pending',
        email: 'hello@startupboost.io',
        phone: '+1-555-0789',
        website: 'https://startupboost.io',
        address: '789 Innovation St, Austin, TX 78701',
        userCount: 5,
        campaignCount: 12,
        totalRevenue: 15000,
        createdAt: '2024-08-01T14:30:00Z',
        lastActivity: '2024-08-14T12:20:00Z',
        subscription: {
          plan: 'Starter',
          status: 'trial',
          expiresAt: '2024-09-01T23:59:59Z'
        }
      }
    ];

    // Filter by search query if provided
    let filteredOrganizations = organizations;
    if (search) {
      const searchTerm = (search as string).toLowerCase();
      filteredOrganizations = organizations.filter(org =>
        org.name.toLowerCase().includes(searchTerm) ||
        org.email.toLowerCase().includes(searchTerm) ||
        org.type.toLowerCase().includes(searchTerm)
      );
    }

    res.json({
      success: true,
      data: filteredOrganizations
    });
  } catch (error) {
    logger.error('Error fetching organizations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch organizations'
    });
  }
}));

// Users Management Endpoints

/**
 * @route GET /api/v1/superadmin/platform-management/users/stats
 * @desc Get users statistics
 * @access Super Admin only
 */
router.get('/users/stats', asyncHandler(async (req: Request, res: Response) => {
  try {
    // Mock data for users stats (replace with real database queries)
    const stats = {
      totalUsers: 1247,
      activeUsers: 1156,
      inactiveUsers: 45,
      suspendedUsers: 28,
      pendingUsers: 18,
      usersByRole: {
        super_admin: 3,
        admin: 12,
        tech_support: 8,
        agency: 125,
        media_buyer: 1099
      }
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    logger.error('Error fetching user stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user statistics'
    });
  }
}));

/**
 * @route GET /api/v1/superadmin/platform-management/users
 * @desc Get all users with detailed information
 * @access Super Admin only
 */
router.get('/users', asyncHandler(async (req: Request, res: Response) => {
  const { search, role, status } = req.query;

  try {
    // Mock data for users (replace with real database queries)
    const users = [
      {
        id: '1',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@digitalmarketingpro.com',
        phone: '+1-555-0111',
        role: 'agency',
        status: 'active',
        avatar: null,
        organizationId: '1',
        organizationName: 'Digital Marketing Pro',
        lastLogin: '2024-08-14T18:30:00Z',
        createdAt: '2024-01-15T08:00:00Z',
        isVerified: true,
        permissions: ['campaigns.read', 'campaigns.write', 'analytics.read']
      },
      {
        id: '2',
        firstName: 'Sarah',
        lastName: 'Johnson',
        email: 'sarah.johnson@growthsolutions.com',
        phone: '+1-555-0222',
        role: 'admin',
        status: 'active',
        avatar: null,
        organizationId: '2',
        organizationName: 'Growth Solutions Inc',
        lastLogin: '2024-08-14T16:45:00Z',
        createdAt: '2023-11-20T10:15:00Z',
        isVerified: true,
        permissions: ['users.read', 'users.write', 'campaigns.read', 'campaigns.write', 'analytics.read']
      },
      {
        id: '3',
        firstName: 'Mike',
        lastName: 'Chen',
        email: 'mike.chen@startupboost.io',
        phone: '+1-555-0333',
        role: 'media_buyer',
        status: 'pending',
        avatar: null,
        organizationId: '3',
        organizationName: 'StartUp Boost',
        lastLogin: null,
        createdAt: '2024-08-01T14:30:00Z',
        isVerified: false,
        permissions: ['campaigns.read']
      }
    ];

    // Filter users based on query parameters
    let filteredUsers = users;
    
    if (search) {
      const searchTerm = (search as string).toLowerCase();
      filteredUsers = filteredUsers.filter(user =>
        user.firstName.toLowerCase().includes(searchTerm) ||
        user.lastName.toLowerCase().includes(searchTerm) ||
        user.email.toLowerCase().includes(searchTerm) ||
        (user.organizationName && user.organizationName.toLowerCase().includes(searchTerm))
      );
    }

    if (role && role !== 'all') {
      filteredUsers = filteredUsers.filter(user => user.role === role);
    }

    if (status && status !== 'all') {
      filteredUsers = filteredUsers.filter(user => user.status === status);
    }

    res.json({
      success: true,
      data: filteredUsers
    });
  } catch (error) {
    logger.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users'
    });
  }
}));

// Roles & Permissions Management Endpoints

/**
 * @route GET /api/v1/superadmin/platform-management/roles/stats
 * @desc Get roles and permissions statistics
 * @access Super Admin only
 */
router.get('/roles/stats', asyncHandler(async (req: Request, res: Response) => {
  try {
    // Mock data for roles stats (replace with real database queries)
    const stats = {
      totalRoles: 8,
      systemRoles: 5,
      customRoles: 3,
      totalPermissions: 45,
      permissionsByCategory: {
        users: 8,
        campaigns: 12,
        analytics: 6,
        billing: 5,
        system: 14
      }
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    logger.error('Error fetching roles stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch roles statistics'
    });
  }
}));

/**
 * @route GET /api/v1/superadmin/platform-management/roles
 * @desc Get all roles with permissions
 * @access Super Admin only
 */
router.get('/roles', asyncHandler(async (req: Request, res: Response) => {
  const { search } = req.query;

  try {
    // Mock data for roles (replace with real database queries)
    const roles = [
      {
        id: '1',
        name: 'super_admin',
        displayName: 'Super Administrator',
        description: 'Full system access with all permissions',
        level: 5,
        isSystem: true,
        userCount: 3,
        permissions: [
          { id: '1', name: 'system.admin', description: 'Full system administration', category: 'system', resource: 'system', action: 'admin' },
          { id: '2', name: 'users.manage', description: 'Manage all users', category: 'users', resource: 'users', action: 'manage' }
        ],
        createdAt: '2023-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      },
      {
        id: '2',
        name: 'admin',
        displayName: 'Administrator',
        description: 'Administrative access with limited system permissions',
        level: 4,
        isSystem: true,
        userCount: 12,
        permissions: [
          { id: '3', name: 'users.read', description: 'View users', category: 'users', resource: 'users', action: 'read' },
          { id: '4', name: 'campaigns.manage', description: 'Manage campaigns', category: 'campaigns', resource: 'campaigns', action: 'manage' }
        ],
        createdAt: '2023-01-01T00:00:00Z',
        updatedAt: '2024-06-15T10:30:00Z'
      },
      {
        id: '3',
        name: 'agency',
        displayName: 'Agency Owner',
        description: 'Agency-level access for managing campaigns and team members',
        level: 3,
        isSystem: true,
        userCount: 125,
        permissions: [
          { id: '5', name: 'campaigns.read', description: 'View campaigns', category: 'campaigns', resource: 'campaigns', action: 'read' },
          { id: '6', name: 'campaigns.write', description: 'Create and edit campaigns', category: 'campaigns', resource: 'campaigns', action: 'write' },
          { id: '7', name: 'team.manage', description: 'Manage team members', category: 'users', resource: 'team', action: 'manage' }
        ],
        createdAt: '2023-01-01T00:00:00Z',
        updatedAt: '2024-03-20T14:15:00Z'
      }
    ];

    // Filter by search query if provided
    let filteredRoles = roles;
    if (search) {
      const searchTerm = (search as string).toLowerCase();
      filteredRoles = roles.filter(role =>
        role.displayName.toLowerCase().includes(searchTerm) ||
        role.description.toLowerCase().includes(searchTerm) ||
        role.name.toLowerCase().includes(searchTerm)
      );
    }

    res.json({
      success: true,
      data: filteredRoles
    });
  } catch (error) {
    logger.error('Error fetching roles:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch roles'
    });
  }
}));

/**
 * @route GET /api/v1/superadmin/platform-management/permissions
 * @desc Get all available permissions
 * @access Super Admin only
 */
router.get('/permissions', asyncHandler(async (req: Request, res: Response) => {
  try {
    // Mock data for permissions (replace with real database queries)
    const permissions = [
      // System permissions
      { id: '1', name: 'system.admin', description: 'Full system administration', category: 'system', resource: 'system', action: 'admin' },
      { id: '2', name: 'system.config', description: 'System configuration', category: 'system', resource: 'system', action: 'config' },
      
      // User permissions
      { id: '3', name: 'users.read', description: 'View users', category: 'users', resource: 'users', action: 'read' },
      { id: '4', name: 'users.write', description: 'Create and edit users', category: 'users', resource: 'users', action: 'write' },
      { id: '5', name: 'users.delete', description: 'Delete users', category: 'users', resource: 'users', action: 'delete' },
      { id: '6', name: 'users.manage', description: 'Full user management', category: 'users', resource: 'users', action: 'manage' },
      
      // Campaign permissions
      { id: '7', name: 'campaigns.read', description: 'View campaigns', category: 'campaigns', resource: 'campaigns', action: 'read' },
      { id: '8', name: 'campaigns.write', description: 'Create and edit campaigns', category: 'campaigns', resource: 'campaigns', action: 'write' },
      { id: '9', name: 'campaigns.delete', description: 'Delete campaigns', category: 'campaigns', resource: 'campaigns', action: 'delete' },
      { id: '10', name: 'campaigns.manage', description: 'Full campaign management', category: 'campaigns', resource: 'campaigns', action: 'manage' },
      
      // Analytics permissions
      { id: '11', name: 'analytics.read', description: 'View analytics', category: 'analytics', resource: 'analytics', action: 'read' },
      { id: '12', name: 'analytics.export', description: 'Export analytics data', category: 'analytics', resource: 'analytics', action: 'export' },
      
      // Billing permissions
      { id: '13', name: 'billing.read', description: 'View billing information', category: 'billing', resource: 'billing', action: 'read' },
      { id: '14', name: 'billing.manage', description: 'Manage billing and payments', category: 'billing', resource: 'billing', action: 'manage' }
    ];

    res.json({
      success: true,
      data: permissions
    });
  } catch (error) {
    logger.error('Error fetching permissions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch permissions'
    });
  }
}));

/**
 * @route GET /api/v1/superadmin/platform/users/global
 * @desc Get all users across all organizations with advanced filtering
 * @access Super Admin only
 */
router.get('/users/global', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  const { page = 1, limit = 10, search, role, status, organization } = req.query;

  try {
    const skip = (Number(page) - 1) * Number(limit);
    
    // Build where clause for filtering
    const where: any = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } }
      ];
    }
    
    if (status) {
      where.status = status;
    }

    if (role) {
      where.role = {
        name: role
      };
    }

    if (organization) {
      where.teamMemberships = {
        some: {
          teamId: organization as string
        }
      };
    }

    // Get users with basic info (simplified to avoid schema mismatches)
    const users = await prisma.user.findMany({
      skip,
      take: Number(limit),
      where,
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Get user team memberships separately
    const userIds = users.map(user => user.id);
    const teamMemberships = await Promise.all(
      userIds.map(async (userId) => {
        const memberships = await prisma.teamMember.findMany({
          where: { userId },
          include: {
            team: {
              select: {
                id: true,
                name: true
              }
            }
          }
        });
        return { userId, memberships };
      })
    );

    // Get user campaign counts separately
    const campaignCounts = await Promise.all(
      userIds.map(async (userId) => {
        const campaignCount = await prisma.campaign.count({
          where: { teamId: userId } // Use teamId instead of ownerId
        });
        return { userId, campaignCount };
      })
    );

    const totalUsers = await prisma.user.count({ where });

    // Transform data for frontend using separate data
    const transformedUsers = users.map(user => {
      const membershipData = teamMemberships.find(tm => tm.userId === user.id);
      const campaignData = campaignCounts.find(cc => cc.userId === user.id);
      
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        status: user.status,
        role: 'user', // Default role - will be enhanced later
        permissions: [], // Default empty array
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        lastLoginAt: user.lastLoginAt,
        organizations: membershipData?.memberships?.map(membership => ({
          id: membership.team.id,
          name: membership.team.name,
          joinedAt: membership.createdAt
        })) || [],
        campaignCount: campaignData?.campaignCount || 0,
        activeCampaigns: 0, // Will be calculated separately if needed
        organizationCount: membershipData?.memberships?.length || 0
      };
    });

    logger.info('Global users data retrieved', {
      superAdminId: authReq.user!.id,
      userCount: users.length,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      data: {
        users: transformedUsers,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total: totalUsers,
          pages: Math.ceil(totalUsers / Number(limit))
        }
      }
    });

  } catch (error) {
    logger.error('Error fetching global users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch global users'
    });
  }
}));

/**
 * @route GET /api/v1/superadmin/platform/roles
 * @desc Get all roles and permissions in the system
 * @access Super Admin only
 */
router.get('/roles', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;

  try {
    // Get all roles (simplified to avoid schema mismatches)
    const roles = await prisma.role.findMany({
      orderBy: {
        name: 'asc'
      }
    });

    // Get user counts for each role separately
    const totalUsers = await prisma.user.count();
    const roleUserCounts = await Promise.all(
      roles.map(async (role) => {
        const userCount = await prisma.userRole.count({
          where: { roleId: role.id }
        });
        return { roleId: role.id, userCount };
      })
    );

    // Transform data for frontend using separate counts
    const transformedRoles = roles.map(role => {
      const countData = roleUserCounts.find(ruc => ruc.roleId === role.id);
      
      return {
        id: role.id,
        name: role.name,
        description: role.description || '',
        permissions: role.permissions ? JSON.parse(role.permissions) : [],
        userCount: countData?.userCount || 0,
        users: [], // Will be populated separately if needed
        createdAt: role.createdAt,
        updatedAt: role.updatedAt
      };
    });

    // Get permission statistics
    const permissionStats = {
      totalRoles: roles.length,
      totalUsers,
      roleDistribution: transformedRoles.map(role => ({
        role: role.name,
        count: role.userCount,
        percentage: totalUsers > 0 ? Math.round((role.userCount / totalUsers) * 100) : 0
      }))
    };

    logger.info('Roles and permissions data retrieved', {
      superAdminId: authReq.user!.id,
      roleCount: roles.length,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      data: {
        roles: transformedRoles,
        statistics: permissionStats
      }
    });

  } catch (error) {
    logger.error('Error fetching roles:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch roles'
    });
  }
}));

/**
 * @route GET /api/v1/superadmin/platform/licenses
 * @desc Get license management information
 * @access Super Admin only
 */
router.get('/licenses', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;

  try {
    // Get organization license usage
    const organizations = await prisma.team.findMany({
      include: {
        _count: {
          select: {
            members: true,
            campaigns: true
          }
        }
      }
    });

    // Mock license data (would be replaced with actual license management)
    const licenseData = {
      totalLicenses: 1000,
      usedLicenses: organizations.reduce((sum, org) => sum + org._count.members, 0),
      availableLicenses: 1000 - organizations.reduce((sum, org) => sum + org._count.members, 0),
      organizationLicenses: organizations.map(org => ({
        organizationId: org.id,
        organizationName: org.name,
        allocatedLicenses: Math.max(org._count.members, 5), // Minimum 5 licenses per org
        usedLicenses: org._count.members,
        availableLicenses: Math.max(org._count.members, 5) - org._count.members,
        licenseType: 'standard', // Mock license type
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
        status: 'active'
      })),
      licenseTypes: [
        {
          type: 'standard',
          features: ['Basic Dashboard', 'Campaign Management', 'Basic Analytics'],
          maxUsers: 10,
          price: 99
        },
        {
          type: 'professional',
          features: ['Advanced Dashboard', 'Campaign Management', 'Advanced Analytics', 'AI Assistant'],
          maxUsers: 50,
          price: 299
        },
        {
          type: 'enterprise',
          features: ['Full Dashboard', 'Campaign Management', 'Advanced Analytics', 'AI Assistant', 'Custom Integrations'],
          maxUsers: -1, // Unlimited
          price: 999
        }
      ]
    };

    logger.info('License data retrieved', {
      superAdminId: authReq.user!.id,
      totalOrganizations: organizations.length,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      data: licenseData
    });

  } catch (error) {
    logger.error('Error fetching license data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch license data'
    });
  }
}));

export default router;
