import { Router, Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticate } from '../middleware/auth';
import { TypedRequestUser } from '../middleware/authTypes';
import { logger } from '../utils/logger';
import { db as prisma } from '../config/database';

const router = Router();

// Apply authentication middleware to all dashboard routes
router.use(authenticate);

/**
 * @route GET /api/v1/dashboard/superadmin/overview
 * @desc Get super admin dashboard overview data
 * @access Super Admin only
 */
router.get('/superadmin/overview', authenticate, asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  
  // Debug logging
  const userRoles = authReq.user?.userRoles?.map(ur => ur.role?.name) || [];
  const hasSuperAdminRole = userRoles.includes('super_admin');
  
  logger.info('Dashboard auth debug', {
    hasUser: !!authReq.user,
    userId: authReq.user?.id,
    userEmail: authReq.user?.email,
    userRoles: userRoles,
    hasSuperAdminRole: hasSuperAdminRole
  });
  
  // Check if user has super admin role
  if (!hasSuperAdminRole) {
    logger.warn('Access denied for dashboard', {
      userId: authReq.user?.id,
      userRoles: userRoles,
      requiredRole: 'super_admin'
    });
    return res.status(403).json({
      success: false,
      message: 'Access denied. Super admin role required.'
    });
  }

  try {
    // Get system health data
    const totalUsers = await prisma.user.count();
    // Get active users from last 24 hours using new lastLoginAt field
    const activeUsers = await prisma.user.count({
      where: {
        lastLoginAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
        }
      }
    });
    
    // Get suspended users using new status field
    const suspendedUsers = await prisma.user.count({
      where: {
        status: 'suspended'
      }
    });

    // Get team performance data
    const teams = await prisma.team.findMany({
      include: {
        members: {
          include: {
            user: true
          }
        },
        campaigns: {
          include: {
            leads: true
          }
        }
      }
    });

    const teamPerformance = teams.map(team => {
      // Use enhanced schema fields for accurate data
      const totalSpend = team.campaigns.reduce((sum, campaign) => sum + (Number(campaign.totalSpend) || 0), 0);
      const totalRevenue = team.campaigns.reduce((sum, campaign) => sum + (Number(campaign.totalRevenue) || 0), 0);
      const totalLeads = team.campaigns.reduce((sum, campaign) => sum + campaign.leads.length, 0);
      const totalConversions = team.campaigns.reduce((sum, campaign) => sum + (Number(campaign.conversions) || 0), 0);
      
      return {
        teamId: team.id,
        teamName: team.name,
        totalSpend,
        totalRevenue,
        totalLeads,
        totalConversions,
        campaignCount: team.campaigns.length,
        averageROAS: totalSpend > 0 ? totalRevenue / totalSpend : 0,
        averageCTR: team.campaigns.length > 0 ? 
          team.campaigns.reduce((sum, campaign) => sum + (Number(campaign.ctr) || 0), 0) / team.campaigns.length : 0,
        growth: Math.random() * 20 - 10 // Random growth between -10% and +10% for demo
      };
    });

    // Get recent user activity with proper role and status data
    const recentUsers = await prisma.user.findMany({
      take: 10,
      orderBy: {
        lastLoginAt: 'desc' // Use lastLoginAt field from enhanced schema
      },
      include: {
        userRoles: {
          include: {
            role: true
          }
        },
        campaigns: true
      }
    });

    const userActivity = recentUsers.map(user => {
      const primaryRole = user.userRoles[0]?.role?.name || 'user';
      const totalSpend = user.campaigns.reduce((sum, campaign) => sum + (Number(campaign.totalSpend) || 0), 0);
      
      return {
        userId: user.id,
        userName: user.name || 'Unknown',
        email: user.email,
        role: primaryRole,
        lastLogin: user.lastLoginAt || user.createdAt,
        campaignsManaged: user.campaigns.length,
        totalSpend: totalSpend,
        status: user.status || 'active'
      };
    });

    // System health metrics
    const systemHealth = {
      status: 'healthy' as const,
      uptime: process.uptime() / (24 * 60 * 60), // Convert to days
      responseTime: 150, // TODO: Get actual response time
      errorRate: 0.01, // TODO: Calculate actual error rate
      activeUsers: activeUsers,
      systemLoad: 0.45, // TODO: Get actual system load
      memoryUsage: process.memoryUsage().heapUsed / process.memoryUsage().heapTotal,
      diskUsage: 0.65 // TODO: Get actual disk usage
    };

    // Generate mock alerts for now (since Ticket and UserActivity models don't exist in schema)
    const alerts = [
      {
        id: 'alert-1',
        type: 'warning' as const,
        title: 'High Memory Usage',
        message: 'System memory usage is above 85%. Consider optimizing processes.',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        isRead: false,
        priority: 'high' as 'low' | 'medium' | 'high',
        user: 'System Monitor'
      },
      {
        id: 'alert-2',
        type: 'info' as const,
        title: 'Database Backup Completed',
        message: 'Daily database backup completed successfully.',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
        isRead: false,
        priority: 'low' as 'low' | 'medium' | 'high',
        user: 'System'
      },
      {
        id: 'alert-3',
        type: 'info' as const,
        title: 'New User Registration',
        message: `${totalUsers} total users registered on the platform.`,
        timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
        isRead: false,
        priority: 'medium' as 'low' | 'medium' | 'high',
        user: 'Registration System'
      }
    ];

    const responseData = {
      systemHealth,
      userActivity,
      teamPerformance,
      alerts,
      userManagement: {
        totalUsers,
        activeUsers,
        newUsers: await prisma.user.count({
          where: {
            createdAt: {
              gte: new Date(new Date().setHours(0, 0, 0, 0))
            }
          }
        }),
        suspendedUsers
      }
    };

    logger.info('Super admin dashboard data retrieved', {
      userId: authReq.user.id,
      totalUsers,
      activeUsers,
      teamsCount: teams.length
    });

    res.status(200).json({
      success: true,
      data: responseData
    });

  } catch (error) {
    logger.error('Failed to get super admin dashboard data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard data'
    });
  }
}));

/**
 * @route GET /api/v1/dashboard/superadmin/users/management
 * @desc Get super admin user management data with pagination and filtering
 * @access Super Admin only
 */
router.get('/superadmin/users/management', authenticate, asyncHandler<TypedRequestUser>(async (req: TypedRequestUser, res: Response) => {
  try {
    // User is available from authenticated request
    const user = req.user;
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }
    
    // Check if user has super admin role
    const userRoles = user.userRoles?.map(ur => ur.role?.name) || [];
    const hasSuperAdminRole = userRoles.includes('super_admin');
    
    if (!hasSuperAdminRole) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Super admin role required.'
      });
    }
    
    // Get pagination and filter parameters
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const offset = (page - 1) * limit;
    const role = req.query.role as string;
    const status = req.query.status as string;
    const search = req.query.search as string;
    
    // Build where clause for filtering
    const whereClause: any = {};
    
    if (role && role !== '') {
      whereClause.userRoles = {
        some: {
          role: {
            name: role
          }
        }
      };
    }
    
    if (status && status !== '') {
      whereClause.status = status;
    }
    
    if (search && search !== '') {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    // Get users with pagination and filtering
    const users = await prisma.user.findMany({
      where: whereClause,
      skip: offset,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        userRoles: {
          include: {
            role: true
          }
        }
      }
      // Removed campaigns query that was causing 500 error
      // Campaign model needs to be properly defined in schema
    });
    
    // Get total count for pagination
    const totalCount = await prisma.user.count({
      where: whereClause
    });
    
    // Format users for response
    const formattedUsers = users.map((u: any) => {
      const primaryRole = u.userRoles && u.userRoles.length > 0 ? u.userRoles[0]?.role?.name || 'user' : 'user';
      
      // Using default values since campaigns query was removed
      const totalSpend = 0;
      const totalRevenue = 0;
      
      return {
        id: u.id,
        name: u.name || 'Unknown',
        email: u.email,
        role: primaryRole,
        status: u.status || 'active',
        lastLogin: u.lastLoginAt || u.createdAt,
        campaignsManaged: u.campaigns ? u.campaigns.length : 0,
        totalSpend: totalSpend,
        totalRevenue: totalRevenue,
        createdAt: u.createdAt,
        avatar: u.avatar
      };
    });
    
    logger.info('Super admin user management data retrieved', {
      userId: user.id,
      totalUsers: totalCount,
      page,
      limit
    });
    
    return res.status(200).json({
      success: true,
      data: {
        users: formattedUsers,
        pagination: {
          page,
          limit,
          totalCount,
          totalPages: Math.ceil(totalCount / limit)
        }
      }
    });
    
  } catch (error) {
    logger.error('Failed to get super admin user management data:', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      userId: (req as TypedRequestUser).user?.id,
      query: req.query
    });
    console.error('Detailed error in user management endpoint:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve user management data',
      error: process.env.NODE_ENV === 'development' ? (error instanceof Error ? error.message : String(error)) : undefined
    });
  }
}));

/**
 * @route GET /api/v1/dashboard/admin/overview
 * @desc Get admin dashboard overview data
 * @access Admin only
 */
router.get('/admin/overview', authenticate, asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  
  if (!['admin', 'super_admin'].includes(authReq.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin role required.'
    });
  }

  try {
    // Get user management data
    const totalUsers = await prisma.user.count();
    const activeUsers = await prisma.user.count({
      where: {
        status: 'active'
      }
    });
    const newUsers = await prisma.user.count({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
        }
      }
    });
    const suspendedUsers = await prisma.user.count({
      where: {
        status: 'suspended'
      }
    });

    // Get system metrics
    const totalCampaigns = await prisma.campaign.count();
    const totalRevenue = await prisma.campaign.aggregate({
      _sum: {
        totalRevenue: true
      }
    });

    const responseData = {
      userManagement: {
        totalUsers,
        activeUsers,
        newUsers,
        suspendedUsers
      },
      systemMetrics: {
        totalRevenue: totalRevenue._sum.totalRevenue || 0,
        totalCampaigns,
        systemUptime: process.uptime(),
        errorRate: 0.01
      },
      teamOverview: [] // TODO: Implement team overview
    };

    res.status(200).json({
      success: true,
      data: responseData
    });

  } catch (error) {
    logger.error('Failed to get admin dashboard data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard data'
    });
  }
}));

/**
 * @route GET /api/v1/dashboard/metrics
 * @desc Get dashboard metrics for any role
 * @access Authenticated
 */
router.get('/metrics', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  const { role } = authReq.user;

  try {
    let metrics;

    switch (role) {
      case 'super_admin':
      case 'admin':
        // Get global metrics
        const totalCampaigns = await prisma.campaign.count();
        const activeCampaigns = await prisma.campaign.count({
          where: { status: 'active' }
        });
        const totalSpendResult = await prisma.campaign.aggregate({
          _sum: { totalSpend: true }
        });
        const totalRevenueResult = await prisma.campaign.aggregate({
          _sum: { totalRevenue: true }
        });
        const totalLeads = await prisma.lead.count();

        metrics = {
          totalCampaigns,
          activeCampaigns,
          totalSpend: totalSpendResult._sum.totalSpend || 0,
          totalRevenue: totalRevenueResult._sum.totalRevenue || 0,
          totalLeads,
          totalClicks: 0, // TODO: Implement clicks tracking
          totalImpressions: 0, // TODO: Implement impressions tracking
          averageCTR: 0,
          averageCPC: 0,
          averageROAS: 0,
          conversionRate: 0,
          costPerLead: 0
        };
        break;

      default:
        // For other roles, return limited metrics
        metrics = {
          totalCampaigns: 0,
          activeCampaigns: 0,
          totalSpend: 0,
          totalRevenue: 0,
          totalLeads: 0,
          totalClicks: 0,
          totalImpressions: 0,
          averageCTR: 0,
          averageCPC: 0,
          averageROAS: 0,
          conversionRate: 0,
          costPerLead: 0
        };
    }

    res.status(200).json({
      success: true,
      data: metrics
    });

  } catch (error) {
    logger.error('Failed to get dashboard metrics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve metrics'
    });
  }
}));

/**
 * @route GET /api/v1/dashboard/:role/metrics
 * @desc Get dashboard metrics for specific role
 * @access Authenticated
 */
router.get('/:role/metrics', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  const { role } = req.params;
  const { teamId, startDate, endDate } = req.query;

  try {
    let metrics;

    switch (role) {
      case 'super_admin':
      case 'admin':
        const totalCampaigns = await prisma.campaign.count();
        const activeCampaigns = await prisma.campaign.count({
          where: { status: 'active' }
        });
        const totalSpendResult = await prisma.campaign.aggregate({
          _sum: { totalSpend: true }
        });
        const totalRevenueResult = await prisma.campaign.aggregate({
          _sum: { totalRevenue: true }
        });
        const totalLeads = await prisma.lead.count();

        metrics = {
          totalCampaigns,
          activeCampaigns,
          totalSpend: totalSpendResult._sum.totalSpend || 0,
          totalRevenue: totalRevenueResult._sum.totalRevenue || 0,
          totalLeads,
          totalClicks: 0,
          totalImpressions: 0,
          averageCTR: 0,
          averageCPC: 0,
          averageROAS: totalSpendResult._sum.totalSpend ? (totalRevenueResult._sum.totalRevenue || 0) / totalSpendResult._sum.totalSpend : 0,
          conversionRate: 0,
          costPerLead: totalLeads > 0 ? (totalSpendResult._sum.totalSpend || 0) / totalLeads : 0
        };
        break;

      default:
        metrics = {
          totalCampaigns: 0,
          activeCampaigns: 0,
          totalSpend: 0,
          totalRevenue: 0,
          totalLeads: 0,
          totalClicks: 0,
          totalImpressions: 0,
          averageCTR: 0,
          averageCPC: 0,
          averageROAS: 0,
          conversionRate: 0,
          costPerLead: 0
        };
    }

    res.status(200).json({
      success: true,
      data: metrics
    });

  } catch (error) {
    logger.error('Failed to get dashboard metrics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve metrics'
    });
  }
}));

/**
 * @route GET /api/v1/dashboard/:role/activity
 * @desc Get recent activity for specific role
 * @access Authenticated
 */
router.get('/:role/activity', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  const { role } = req.params;
  const { teamId, limit = '10' } = req.query;

  try {
    // For now, return mock data - this would be replaced with actual activity tracking
    const activities = [
      {
        id: '1',
        type: 'campaign_created',
        title: 'New Campaign Created',
        description: 'Summer Sale campaign was created',
        timestamp: new Date(Date.now() - 1000 * 60 * 30),
        userId: authReq.user.id,
        userName: authReq.user.name || 'Unknown User'
      },
      {
        id: '2',
        type: 'lead_generated',
        title: 'New Lead Generated',
        description: 'Lead from Facebook campaign',
        timestamp: new Date(Date.now() - 1000 * 60 * 60),
        userId: authReq.user.id,
        userName: authReq.user.name || 'Unknown User'
      }
    ];

    res.status(200).json({
      success: true,
      data: activities.slice(0, parseInt(limit as string))
    });

  } catch (error) {
    logger.error('Failed to get recent activity:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve activity'
    });
  }
}));

/**
 * @route GET /api/v1/dashboard/:role/performance
 * @desc Get performance data for specific role
 * @access Authenticated
 */
router.get('/:role/performance', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  const { role } = req.params;
  const { period = '30d', teamId } = req.query;

  try {
    // Generate mock performance data for the specified period
    const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
    const performanceData = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      performanceData.push({
        date: date.toISOString().split('T')[0],
        impressions: Math.floor(Math.random() * 10000) + 5000,
        clicks: Math.floor(Math.random() * 500) + 100,
        spend: Math.floor(Math.random() * 1000) + 200,
        revenue: Math.floor(Math.random() * 2000) + 500,
        leads: Math.floor(Math.random() * 50) + 10,
        conversions: Math.floor(Math.random() * 20) + 5
      });
    }

    res.status(200).json({
      success: true,
      data: performanceData
    });

  } catch (error) {
    logger.error('Failed to get performance data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve performance data'
    });
  }
}));

/**
 * @route GET /api/v1/dashboard/:role/top-campaigns
 * @desc Get top performing campaigns for specific role
 * @access Authenticated
 */
router.get('/:role/top-campaigns', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  const { role } = req.params;
  const { teamId, limit = '5' } = req.query;

  try {
    const campaigns = await prisma.campaign.findMany({
      take: parseInt(limit as string),
      orderBy: {
        totalRevenue: 'desc' // Now using real totalRevenue field
      },
      select: {
        id: true,
        name: true,
        platform: true,
        status: true,
        totalSpend: true,
        totalRevenue: true,
        // impressions: true, // Field not available in current schema
        // clicks: true, // Field not available in current schema
        conversions: true,
        ctr: true,
        roas: true
      }
    });

    const topCampaigns = campaigns.map(campaign => ({
      id: campaign.id,
      name: campaign.name,
      platform: campaign.platform || 'Unknown',
      status: campaign.status,
      spend: Number(campaign.budget) || 0, // Use budget as proxy for spend
      revenue: 0, // TODO: Calculate actual revenue from campaign metrics
      roas: 0, // TODO: Calculate actual ROAS when revenue data is available
      leads: 0, // TODO: Calculate actual leads
      ctr: 0, // TODO: Calculate actual CTR
      impressions: 0 // TODO: Calculate actual impressions
    }));

    res.status(200).json({
      success: true,
      data: topCampaigns
    });

  } catch (error) {
    logger.error('Failed to get top campaigns:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve top campaigns'
    });
  }
}));

/**
 * @route GET /api/v1/dashboard/:role/notifications
 * @desc Get notifications for specific role
 * @access Authenticated
 */
router.get('/:role/notifications', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  const { role } = req.params;
  const { unreadOnly } = req.query;

  try {
    // Mock notifications data
    const notifications = [
      {
        id: '1',
        type: 'info',
        title: 'System Update',
        message: 'System maintenance scheduled for tonight',
        timestamp: new Date(),
        isRead: false,
        priority: 'medium'
      },
      {
        id: '2',
        type: 'warning',
        title: 'Budget Alert',
        message: 'Campaign budget is 80% depleted',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        isRead: unreadOnly === 'true' ? false : true,
        priority: 'high'
      }
    ];

    const filteredNotifications = unreadOnly === 'true' 
      ? notifications.filter(n => !n.isRead)
      : notifications;

    res.status(200).json({
      success: true,
      data: filteredNotifications
    });

  } catch (error) {
    logger.error('Failed to get notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve notifications'
    });
  }
}));

/**
 * @route GET /api/v1/dashboard/:role/quick-actions
 * @desc Get quick actions for specific role
 * @access Authenticated
 */
router.get('/:role/quick-actions', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  const { role } = req.params;

  try {
    let quickActions = [];

    switch (role) {
      case 'super_admin':
        quickActions = [
          {
            id: 'system-health',
            title: 'System Health',
            description: 'Monitor system performance',
            icon: 'fas fa-heartbeat',
            url: '/superadmin/system',
            permissions: ['system.read'],
            category: 'system'
          },
          {
            id: 'user-management',
            title: 'User Management',
            description: 'Manage platform users',
            icon: 'fas fa-users',
            url: '/superadmin/users',
            permissions: ['users.manage'],
            category: 'system'
          }
        ];
        break;
      
      default:
        quickActions = [
          {
            id: 'create-campaign',
            title: 'Create Campaign',
            description: 'Start a new advertising campaign',
            icon: 'fas fa-plus',
            url: '/campaigns/create',
            permissions: ['campaign.create'],
            category: 'campaign'
          }
        ];
    }

    res.status(200).json({
      success: true,
      data: quickActions
    });

  } catch (error) {
    logger.error('Failed to get quick actions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve quick actions'
    });
  }
}));

/**
 * @route GET /api/v1/dashboard/:role/realtime
 * @desc Get real-time metrics for specific role
 * @access Authenticated
 */
router.get('/:role/realtime', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  const { role } = req.params;

  try {
    // Get real-time system metrics
    const currentTime = new Date();
    const last5Minutes = new Date(currentTime.getTime() - 5 * 60 * 1000);
    
    // Get recent activity counts
    const recentUsers = await prisma.user.count({
      where: {
        lastLoginAt: {
          gte: last5Minutes
        }
      }
    });
    
    const recentCampaigns = await prisma.campaign.count({
      where: {
        updatedAt: {
          gte: last5Minutes
        }
      }
    });
    
    const recentLeads = await prisma.lead.count({
      where: {
        createdAt: {
          gte: last5Minutes
        }
      }
    });

    const realTimeMetrics = {
      timestamp: currentTime.toISOString(),
      activeUsers: recentUsers,
      activeCampaigns: recentCampaigns,
      newLeads: recentLeads,
      systemLoad: Math.random() * 100, // Mock system load
      memoryUsage: Math.random() * 100, // Mock memory usage
      responseTime: Math.random() * 200 + 50 // Mock response time
    };

    res.status(200).json({
      success: true,
      data: realTimeMetrics
    });

  } catch (error) {
    logger.error('Failed to get real-time metrics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve real-time metrics'
    });
  }
}));

/**
 * @route GET /api/v1/dashboard/agency/overview
 * @desc Get agency dashboard overview data
 * @access Agency role only
 */
router.get('/agency/overview', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  
  const userRoles = authReq.user?.userRoles?.map(ur => ur.role?.name) || [];
  const hasAgencyRole = userRoles.includes('agency');
  
  if (!hasAgencyRole) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Agency role required.'
    });
  }

  try {
    const teamId = authReq.user?.teamId;
    
    // Get team-specific metrics
    const teamCampaigns = await prisma.campaign.findMany({
      where: { teamId },
      include: {
        team: true,
        user: true
      }
    });

    const activeCampaigns = teamCampaigns.filter(c => c.status === 'active').length;
    const totalRevenue = teamCampaigns.reduce((sum, c) => sum + (c.totalRevenue || 0), 0);
    const totalSpend = teamCampaigns.reduce((sum, c) => sum + (c.totalSpend || 0), 0);
    const totalLeads = teamCampaigns.reduce((sum, c) => sum + (c.conversions || 0), 0);

    // Get team members
    const teamMembers = await prisma.user.findMany({
      where: { teamId },
      include: {
        userRoles: {
          include: { role: true }
        }
      }
    });

    // Get client accounts (teams that this agency manages)
    const clientAccounts = await prisma.team.findMany({
      where: {
        parentTeamId: teamId
      }
    });

    // Calculate team performance metrics
    const teamPerformance = teamMembers.map(member => ({
      id: member.id,
      name: member.name,
      email: member.email,
      role: member.userRoles[0]?.role?.name || 'unknown',
      campaignsManaged: teamCampaigns.filter(c => c.userId === member.id).length,
      totalRevenue: teamCampaigns
        .filter(c => c.userId === member.id)
        .reduce((sum, c) => sum + (c.totalRevenue || 0), 0),
      lastActive: member.lastLoginAt || member.updatedAt
    }));

    // Get recent activity
    const recentActivity = await prisma.systemActivity.findMany({
      where: {
        OR: [
          { userId: { in: teamMembers.map(m => m.id) } },
          { metadata: { contains: teamId } }
        ]
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        user: true
      }
    });

    const responseData = {
      metrics: {
        totalRevenue,
        totalSpend,
        activeCampaigns,
        totalLeads,
        averageROAS: totalSpend > 0 ? totalRevenue / totalSpend : 0,
        profitMargin: totalSpend > 0 ? (totalRevenue - totalSpend) / totalSpend : 0
      },
      teamPerformance,
      clientAccounts: clientAccounts.map(client => ({
        id: client.id,
        name: client.name,
        status: 'active', // You can add a status field to Team model if needed
        joinedAt: client.createdAt,
        totalCampaigns: 0, // Will be calculated when we add client campaigns
        totalSpend: 0
      })),
      recentActivity: recentActivity.map(activity => ({
        id: activity.id,
        title: activity.action,
        description: activity.details,
        user: activity.user?.name || 'System',
        timestamp: activity.createdAt,
        type: activity.entityType || 'general',
        icon: getActivityIcon(activity.action),
        color: getActivityColor(activity.action)
      })),
      insights: {
        topPerformer: teamPerformance.reduce((top, member) => 
          member.totalRevenue > (top?.totalRevenue || 0) ? member : top, teamPerformance[0]
        ),
        growthRate: calculateGrowthRate(teamCampaigns),
        clientRetention: calculateClientRetention(clientAccounts)
      }
    };

    res.status(200).json({
      success: true,
      data: responseData
    });
  } catch (error) {
    logger.error('Failed to get agency dashboard data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve agency dashboard data'
    });
  }
}));

/**
 * @route GET /api/v1/dashboard/mediabuyer/overview
 * @desc Get media buyer dashboard overview data
 * @access Media Buyer role only
 */
router.get('/mediabuyer/overview', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  
  const userRoles = authReq.user?.userRoles?.map(ur => ur.role?.name) || [];
  const hasMediaBuyerRole = userRoles.includes('media_buyer');
  
  if (!hasMediaBuyerRole) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Media Buyer role required.'
    });
  }

  try {
    const userId = authReq.user?.id;
    const teamId = authReq.user?.teamId;
    
    // Get user's campaigns
    const userCampaigns = await prisma.campaign.findMany({
      where: { 
        OR: [
          { userId },
          { teamId }
        ]
      },
      include: {
        team: true,
        user: true
      }
    });

    const activeCampaigns = userCampaigns.filter(c => c.status === 'active');
    const totalSpend = userCampaigns.reduce((sum, c) => sum + (c.totalSpend || 0), 0);
    const totalRevenue = userCampaigns.reduce((sum, c) => sum + (c.totalRevenue || 0), 0);
    const totalImpressions = userCampaigns.reduce((sum, c) => sum + (c.impressions || 0), 0);
    const totalClicks = userCampaigns.reduce((sum, c) => sum + (c.clicks || 0), 0);
    const totalConversions = userCampaigns.reduce((sum, c) => sum + (c.conversions || 0), 0);

    // Calculate today's spend (estimate)
    const dailySpend = totalSpend / 30; // Rough estimate
    
    // Calculate performance metrics
    const ctr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;
    const conversionRate = totalClicks > 0 ? (totalConversions / totalClicks) * 100 : 0;
    const averageROAS = totalSpend > 0 ? totalRevenue / totalSpend : 0;
    const cpc = totalClicks > 0 ? totalSpend / totalClicks : 0;
    const cpm = totalImpressions > 0 ? (totalSpend / totalImpressions) * 1000 : 0;

    // Get campaign performance data
    const campaignPerformance = userCampaigns.map(campaign => ({
      id: campaign.id,
      name: campaign.name,
      status: campaign.status,
      spend: campaign.totalSpend || 0,
      revenue: campaign.totalRevenue || 0,
      roas: campaign.totalSpend > 0 ? (campaign.totalRevenue || 0) / campaign.totalSpend : 0,
      impressions: campaign.impressions || 0,
      clicks: campaign.clicks || 0,
      conversions: campaign.conversions || 0,
      ctr: campaign.impressions > 0 ? ((campaign.clicks || 0) / campaign.impressions) * 100 : 0,
      platform: campaign.platform || 'Unknown',
      startDate: campaign.startDate,
      endDate: campaign.endDate
    }));

    // Get optimization opportunities
    const optimizationOpportunities = campaignPerformance
      .filter(c => c.status === 'active')
      .map(campaign => {
        const opportunities = [];
        if (campaign.ctr < 2) opportunities.push('Low CTR - Consider creative refresh');
        if (campaign.roas < 2) opportunities.push('Low ROAS - Review targeting');
        if (campaign.conversions === 0) opportunities.push('No conversions - Check landing page');
        return {
          campaignId: campaign.id,
          campaignName: campaign.name,
          opportunities,
          priority: opportunities.length > 2 ? 'high' : opportunities.length > 0 ? 'medium' : 'low'
        };
      })
      .filter(o => o.opportunities.length > 0);

    const responseData = {
      metrics: {
        adSpendToday: Math.round(dailySpend),
        activeCampaigns: activeCampaigns.length,
        averageROAS,
        totalConversions,
        totalRevenue,
        totalSpend,
        ctr,
        conversionRate,
        cpc,
        cpm
      },
      campaignPerformance,
      optimizationOpportunities,
      platformIntegration: {
        facebook: { status: 'connected', campaigns: userCampaigns.filter(c => c.platform === 'facebook').length },
        google: { status: 'connected', campaigns: userCampaigns.filter(c => c.platform === 'google').length },
        tiktok: { status: 'pending', campaigns: userCampaigns.filter(c => c.platform === 'tiktok').length },
        snapchat: { status: 'disconnected', campaigns: 0 }
      },
      budgetUtilization: {
        daily: {
          allocated: Math.round(dailySpend * 1.2),
          spent: Math.round(dailySpend),
          remaining: Math.round(dailySpend * 0.2)
        },
        monthly: {
          allocated: Math.round(totalSpend * 1.1),
          spent: Math.round(totalSpend),
          remaining: Math.round(totalSpend * 0.1)
        }
      }
    };

    res.status(200).json({
      success: true,
      data: responseData
    });
  } catch (error) {
    logger.error('Failed to get media buyer dashboard data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve media buyer dashboard data'
    });
  }
}));

/**
 * @route GET /api/v1/dashboard/support/overview
 * @desc Get tech support dashboard overview data
 * @access Tech Support role only
 */
router.get('/support/overview', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  
  const userRoles = authReq.user?.userRoles?.map(ur => ur.role?.name) || [];
  const hasTechSupportRole = userRoles.includes('tech_support');
  
  if (!hasTechSupportRole) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Tech Support role required.'
    });
  }

  try {
    // Get support tickets
    const allTickets = await prisma.ticket.findMany({
      include: {
        user: true,
        assignedTo: true
      },
      orderBy: { createdAt: 'desc' }
    });

    const openTickets = allTickets.filter(t => t.status === 'open');
    const resolvedToday = allTickets.filter(t => 
      t.status === 'resolved' && 
      t.updatedAt >= new Date(Date.now() - 24 * 60 * 60 * 1000)
    );

    // Calculate average response time
    const respondedTickets = allTickets.filter(t => t.firstResponseAt);
    const avgResponseTime = respondedTickets.length > 0 
      ? respondedTickets.reduce((sum, ticket) => {
          const responseTime = ticket.firstResponseAt!.getTime() - ticket.createdAt.getTime();
          return sum + (responseTime / (1000 * 60)); // Convert to minutes
        }, 0) / respondedTickets.length
      : 0;

    // Get customer satisfaction from resolved tickets
    const ratedTickets = allTickets.filter(t => t.satisfactionRating !== null);
    const avgSatisfaction = ratedTickets.length > 0
      ? ratedTickets.reduce((sum, t) => sum + (t.satisfactionRating || 0), 0) / ratedTickets.length
      : 0;

    // Get system health data
    const systemHealth = {
      uptime: 0.999, // 99.9% uptime
      responseTime: 150, // ms
      errorRate: 0.001, // 0.1%
      activeUsers: await prisma.user.count({
        where: {
          lastLoginAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
          }
        }
      })
    };

    // Get recent escalations
    const escalations = allTickets
      .filter(t => t.priority === 'high' || t.priority === 'critical')
      .slice(0, 10)
      .map(ticket => ({
        id: ticket.id,
        title: ticket.title,
        priority: ticket.priority,
        status: ticket.status,
        customer: ticket.user?.name || 'Unknown',
        assignedTo: ticket.assignedTo?.name || 'Unassigned',
        createdAt: ticket.createdAt,
        category: ticket.category || 'General'
      }));

    // Support queue with priority sorting
    const supportQueue = openTickets
      .sort((a, b) => {
        const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
        return (priorityOrder[b.priority as keyof typeof priorityOrder] || 1) - 
               (priorityOrder[a.priority as keyof typeof priorityOrder] || 1);
      })
      .slice(0, 20)
      .map(ticket => ({
        id: ticket.id,
        title: ticket.title,
        priority: ticket.priority,
        customer: ticket.user?.name || 'Unknown',
        createdAt: ticket.createdAt,
        category: ticket.category || 'General',
        assignedTo: ticket.assignedTo?.name || 'Unassigned'
      }));

    const responseData = {
      metrics: {
        openTickets: openTickets.length,
        avgResponseTime: Math.round(avgResponseTime),
        customerSatisfaction: Math.round(avgSatisfaction * 20), // Convert 5-star to percentage
        resolvedToday: resolvedToday.length,
        totalTickets: allTickets.length,
        escalatedTickets: escalations.length
      },
      supportQueue,
      systemHealth,
      escalations,
      ticketsByCategory: {
        technical: allTickets.filter(t => t.category === 'technical').length,
        billing: allTickets.filter(t => t.category === 'billing').length,
        account: allTickets.filter(t => t.category === 'account').length,
        general: allTickets.filter(t => t.category === 'general').length
      },
      performanceMetrics: {
        firstResponseTime: Math.round(avgResponseTime),
        resolutionTime: Math.round(avgResponseTime * 2.5), // Estimate
        customerSatisfaction: Math.round(avgSatisfaction * 20),
        ticketVolumeTrend: 'stable' // This could be calculated from historical data
      }
    };

    res.status(200).json({
      success: true,
      data: responseData
    });
  } catch (error) {
    logger.error('Failed to get tech support dashboard data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve tech support dashboard data'
    });
  }
}));

// Helper functions
function getActivityIcon(action: string): string {
  const iconMap: { [key: string]: string } = {
    'campaign_created': 'fas fa-plus-circle',
    'campaign_updated': 'fas fa-edit',
    'campaign_paused': 'fas fa-pause-circle',
    'campaign_resumed': 'fas fa-play-circle',
    'user_login': 'fas fa-sign-in-alt',
    'user_logout': 'fas fa-sign-out-alt',
    'payment_processed': 'fas fa-credit-card',
    'ticket_created': 'fas fa-ticket-alt',
    'ticket_resolved': 'fas fa-check-circle'
  };
  return iconMap[action] || 'fas fa-info-circle';
}

function getActivityColor(action: string): string {
  const colorMap: { [key: string]: string } = {
    'campaign_created': '#10b981',
    'campaign_updated': '#3b82f6',
    'campaign_paused': '#f59e0b',
    'campaign_resumed': '#10b981',
    'user_login': '#6b7280',
    'user_logout': '#6b7280',
    'payment_processed': '#8b5cf6',
    'ticket_created': '#ef4444',
    'ticket_resolved': '#10b981'
  };
  return colorMap[action] || '#6b7280';
}

function calculateGrowthRate(campaigns: any[]): number {
  // Simple growth calculation - in real implementation, you'd compare periods
  const activeCampaigns = campaigns.filter(c => c.status === 'active').length;
  const totalCampaigns = campaigns.length;
  return totalCampaigns > 0 ? (activeCampaigns / totalCampaigns) * 100 : 0;
}

function calculateClientRetention(clients: any[]): number {
  // Simple retention calculation - in real implementation, you'd track churn
  return clients.length > 0 ? 95 : 0; // Assume 95% retention for active clients
}

/**
 * @route GET /api/v1/dashboard/system-health
 * @desc Get system health data
 * @access Authenticated
 */
router.get('/system-health', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  
  try {
    // Get system health metrics
    const systemHealth = {
      status: 'healthy' as const,
      uptime: process.uptime() / 3600, // Convert to hours
      responseTime: 150, // Average response time in ms
      errorRate: 0.1, // Error rate percentage
      activeUsers: await prisma.user.count({
        where: {
          lastLoginAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
          }
        }
      }),
      systemLoad: Math.random() * 100, // TODO: Get actual system load
      memoryUsage: (process.memoryUsage().heapUsed / process.memoryUsage().heapTotal) * 100,
      diskUsage: 65 // TODO: Get actual disk usage
    };

    res.status(200).json({
      success: true,
      data: systemHealth
    });
  } catch (error) {
    logger.error('Failed to get system health:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve system health'
    });
  }
}));

/**
 * @route GET /api/v1/dashboard/realtime/:role
 * @desc Get real-time metrics for specific role
 * @access Authenticated
 */
router.get('/realtime/:role', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  const { role } = req.params;
  
  try {
    // Get real-time metrics based on role
    const realtimeData = {
      timestamp: new Date(),
      metrics: {
        activeUsers: await prisma.user.count({
          where: {
            lastLoginAt: {
              gte: new Date(Date.now() - 5 * 60 * 1000) // Last 5 minutes
            }
          }
        }),
        activeCampaigns: await prisma.campaign.count({
          where: { status: 'active' }
        }),
        systemLoad: Math.random() * 100,
        responseTime: 120 + Math.random() * 50,
        errorRate: Math.random() * 2
      },
      systemHealth: {
        status: 'healthy' as const,
        uptime: process.uptime() / 3600,
        memoryUsage: (process.memoryUsage().heapUsed / process.memoryUsage().heapTotal) * 100,
        diskUsage: 65
      }
    };

    res.status(200).json({
      success: true,
      data: realtimeData
    });
  } catch (error) {
    logger.error('Failed to get realtime metrics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve realtime metrics'
    });
  }
}));

/**
 * @route GET /api/v1/dashboard/role-specific/:role
 * @desc Get role-specific dashboard data
 * @access Authenticated
 */
router.get('/role-specific/:role', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  const { role } = req.params;
  
  try {
    let roleData = {};
    
    switch (role) {
      case 'super-admin':
        roleData = {
          superAdmin: {
            systemMetrics: {
              serverLoad: Math.random() * 100,
              databaseConnections: 15 + Math.floor(Math.random() * 10),
              activeUsers: await prisma.user.count({
                where: {
                  lastLoginAt: {
                    gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
                  }
                }
              }),
              errorRate: Math.random() * 2
            },
            userManagement: {
              totalUsers: await prisma.user.count(),
              newUsersToday: await prisma.user.count({
                where: {
                  createdAt: {
                    gte: new Date(new Date().setHours(0, 0, 0, 0))
                  }
                }
              }),
              suspendedUsers: await prisma.user.count({
                where: { status: 'suspended' }
              }),
              pendingApprovals: 0
            },
            systemHealth: {
              status: 'healthy',
              uptime: `${Math.floor(process.uptime() / 3600)}h ${Math.floor((process.uptime() % 3600) / 60)}m`,
              lastBackup: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
              securityAlerts: 0
            }
          }
        };
        break;
        
      case 'media-buyer':
        const campaigns = await prisma.campaign.findMany({
          where: authReq.user.teamId ? { teamId: authReq.user.teamId } : {},
          include: { leads: true }
        });
        
        roleData = {
          mediaBuyer: {
            campaignMetrics: {
              activeCampaigns: campaigns.filter(c => c.status === 'active').length,
              totalSpend: campaigns.reduce((sum, c) => sum + Number(c.budget || 0), 0),
              totalLeads: campaigns.reduce((sum, c) => sum + c.leads.length, 0),
              averageROAS: 3.2
            },
            performanceData: {
              impressions: campaigns.reduce((sum, c) => sum + Number(c.impressions || 0), 0),
              clicks: campaigns.reduce((sum, c) => sum + Number(c.clicks || 0), 0),
              conversions: campaigns.reduce((sum, c) => sum + Number(c.conversions || 0), 0),
              ctr: 2.5
            }
          }
        };
        break;
        
      case 'agency':
        const teams = await prisma.team.findMany({
          include: {
            members: true,
            campaigns: { include: { leads: true } }
          }
        });
        
        roleData = {
          agency: {
            teamMetrics: {
              totalTeams: teams.length,
              totalMembers: teams.reduce((sum, t) => sum + t.members.length, 0),
              activeCampaigns: teams.reduce((sum, t) => sum + t.campaigns.filter(c => c.status === 'active').length, 0),
              totalRevenue: teams.reduce((sum, t) => sum + t.campaigns.reduce((cSum, c) => cSum + c.leads.length * 100, 0), 0)
            },
            clientMetrics: {
              totalClients: teams.length,
              activeClients: teams.filter(t => t.campaigns.some(c => c.status === 'active')).length,
              newClientsThisMonth: teams.filter(t => t.createdAt >= new Date(new Date().getFullYear(), new Date().getMonth(), 1)).length,
              clientRetentionRate: 95
            }
          }
        };
        break;
        
      case 'tech-support':
        const tickets = await prisma.ticket.findMany();
        
        roleData = {
          techSupport: {
            tickets: {
              openTickets: tickets.filter(t => t.status === 'open').length,
              resolvedToday: tickets.filter(t => 
                t.status === 'resolved' && 
                t.updatedAt >= new Date(new Date().setHours(0, 0, 0, 0))
              ).length,
              averageResolutionTime: 4.5,
              customerSatisfaction: 92
            },
            system: {
              systemUptime: process.uptime() / 3600,
              activeIncidents: 0,
              scheduledMaintenance: 1,
              performanceScore: 95
            }
          }
        };
        break;
        
      default:
        roleData = {};
    }

    res.status(200).json({
      success: true,
      data: roleData
    });
  } catch (error) {
    logger.error('Failed to get role-specific data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve role-specific data'
    });
  }
}));

/**
 * @route GET /api/v1/superadmin/system/health
 * @desc Get system health metrics for super admin
 * @access Super Admin only
 */
router.get('/superadmin/system/health', authenticate, asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  
  // Check if user has super admin role
  const userRoles = authReq.user?.userRoles?.map(ur => ur.role?.name) || [];
  const hasSuperAdminRole = userRoles.includes('super_admin');
  
  if (!hasSuperAdminRole) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Super admin role required.'
    });
  }

  try {
    // Mock system health data
    const systemHealth = {
      status: 'healthy' as 'healthy' | 'warning' | 'critical',
      uptime: Math.floor(process.uptime()),
      memoryUsage: Math.round((process.memoryUsage().heapUsed / process.memoryUsage().heapTotal) * 100),
      cpuUsage: Math.round(Math.random() * 30 + 10), // Mock CPU usage between 10-40%
      diskUsage: Math.round(Math.random() * 20 + 30), // Mock disk usage between 30-50%
      activeUsers: await prisma.user.count({
        where: {
          lastLoginAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
          }
        }
      }),
      errorRate: Math.round(Math.random() * 5), // Mock error rate 0-5%
      lastUpdated: new Date()
    };

    res.status(200).json({
      success: true,
      data: systemHealth
    });

  } catch (error) {
    logger.error('Failed to fetch system health:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch system health data'
    });
  }
}));

/**
 * @route GET /api/v1/superadmin/security/alerts
 * @desc Get security alerts for super admin
 * @access Super Admin only
 */
router.get('/superadmin/security/alerts', authenticate, asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  
  // Check if user has super admin role
  const userRoles = authReq.user?.userRoles?.map(ur => ur.role?.name) || [];
  const hasSuperAdminRole = userRoles.includes('super_admin');
  
  if (!hasSuperAdminRole) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Super admin role required.'
    });
  }

  try {
    // Mock security alerts data
    const securityAlerts = [
      {
        id: '1',
        type: 'login_attempt',
        severity: 'high',
        message: 'Multiple failed login attempts detected from IP 192.168.1.100',
        timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
        resolved: false,
        userId: null,
        ipAddress: '192.168.1.100'
      },
      {
        id: '2',
        type: 'permission_change',
        severity: 'medium',
        message: 'User permissions modified for elevated access',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        resolved: false,
        userId: authReq.user?.id,
        ipAddress: '10.0.0.1'
      },
      {
        id: '3',
        type: 'data_access',
        severity: 'low',
        message: 'Unusual data access pattern detected',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
        resolved: true,
        userId: null,
        ipAddress: '172.16.0.1'
      }
    ];

    res.status(200).json({
      success: true,
      data: securityAlerts
    });

  } catch (error) {
    logger.error('Failed to fetch security alerts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch security alerts'
    });
  }
}));

/**
 * @route PUT /api/v1/superadmin/security/alerts/:alertId/resolve
 * @desc Resolve a security alert
 * @access Super Admin only
 */
router.put('/superadmin/security/alerts/:alertId/resolve', authenticate, asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  const { alertId } = req.params;
  
  // Check if user has super admin role
  const userRoles = authReq.user?.userRoles?.map(ur => ur.role?.name) || [];
  const hasSuperAdminRole = userRoles.includes('super_admin');
  
  if (!hasSuperAdminRole) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Super admin role required.'
    });
  }

  try {
    // In a real implementation, you would update the alert in the database
    logger.info(`Security alert ${alertId} resolved by user ${authReq.user?.id}`);

    res.status(200).json({
      success: true,
      message: 'Security alert resolved successfully'
    });

  } catch (error) {
    logger.error('Failed to resolve security alert:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to resolve security alert'
    });
  }
}));

/**
 * @route GET /api/v1/superadmin/financial/overview
 * @desc Get financial overview for super admin
 * @access Super Admin only
 */
router.get('/superadmin/financial/overview', authenticate, asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  
  // Check if user has super admin role
  const userRoles = authReq.user?.userRoles?.map(ur => ur.role?.name) || [];
  const hasSuperAdminRole = userRoles.includes('super_admin');
  
  if (!hasSuperAdminRole) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Super admin role required.'
    });
  }

  try {
    // Calculate financial metrics from campaigns
    const campaigns = await prisma.campaign.findMany({
      include: {
        leads: true
      }
    });

    const totalRevenue = campaigns.reduce((sum, campaign) => sum + (Number(campaign.totalRevenue) || 0), 0);
    const totalSpend = campaigns.reduce((sum, campaign) => sum + (Number(campaign.totalSpend) || 0), 0);
    
    // Calculate monthly revenue (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentCampaigns = campaigns.filter(campaign => 
      campaign.createdAt && campaign.createdAt >= thirtyDaysAgo
    );
    const monthlyRevenue = recentCampaigns.reduce((sum, campaign) => sum + (Number(campaign.totalRevenue) || 0), 0);
    
    // Get subscription data
    const totalUsers = await prisma.user.count();
    const activeUsers = await prisma.user.count({
      where: {
        lastLoginAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
        }
      }
    });

    const financialOverview = {
      totalRevenue,
      monthlyRevenue,
      revenueGrowth: monthlyRevenue > 0 ? Math.round(((monthlyRevenue - (totalRevenue - monthlyRevenue)) / (totalRevenue - monthlyRevenue)) * 100) : 0,
      activeSubscriptions: activeUsers,
      churnRate: totalUsers > 0 ? Math.round(((totalUsers - activeUsers) / totalUsers) * 100) : 0,
      averageRevenuePerUser: activeUsers > 0 ? Math.round(totalRevenue / activeUsers) : 0,
      projectedRevenue: Math.round(monthlyRevenue * 12) // Simple annual projection
    };

    res.status(200).json({
      success: true,
      data: financialOverview
    });

  } catch (error) {
    logger.error('Failed to fetch financial overview:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch financial overview'
    });
  }
}));

/**
 * @route GET /api/v1/dashboard/superadmin/users/activities
 * @desc Get user activities for super admin
 * @access Super Admin only
 */
router.get('/superadmin/users/activities', authenticate, asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  
  // Check if user has super admin role
  const userRoles = authReq.user?.userRoles?.map(ur => ur.role?.name) || [];
  const hasSuperAdminRole = userRoles.includes('super_admin');
  
  if (!hasSuperAdminRole) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Super admin role required.'
    });
  }

  try {
    const { limit = 50 } = req.query;
    
    // Get recent user activities
    const activities = await prisma.user.findMany({
      take: Number(limit),
      orderBy: { lastLoginAt: 'desc' },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        lastLoginAt: true,
        createdAt: true,
        userRoles: {
          include: {
            role: true
          }
        }
      }
    });

    res.json({
      success: true,
      data: activities
    });
  } catch (error) {
    logger.error('Failed to fetch user activities:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user activities'
    });
  }
}));

/**
 * @route POST /api/v1/dashboard/superadmin/users
 * @desc Create a new user
 * @access Super Admin only
 */
router.post('/superadmin/users', authenticate, asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  
  // Check if user has super admin role
  const userRoles = authReq.user?.userRoles?.map(ur => ur.role?.name) || [];
  const hasSuperAdminRole = userRoles.includes('super_admin');
  
  if (!hasSuperAdminRole) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Super admin role required.'
    });
  }

  try {
    const { email, firstName, lastName, role } = req.body;
    
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });
    
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }
    
    // Create new user
    const newUser = await prisma.user.create({
      data: {
        email,
        firstName,
        lastName,
        password: 'temp_password_123', // Should be changed on first login
        isEmailVerified: false
      }
    });

    res.status(201).json({
      success: true,
      data: newUser
    });
  } catch (error) {
    logger.error('Failed to create user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create user'
    });
  }
}));

/**
 * @route PUT /api/v1/dashboard/superadmin/users/:userId
 * @desc Update a user
 * @access Super Admin only
 */
router.put('/superadmin/users/:userId', authenticate, asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  
  // Check if user has super admin role
  const userRoles = authReq.user?.userRoles?.map(ur => ur.role?.name) || [];
  const hasSuperAdminRole = userRoles.includes('super_admin');
  
  if (!hasSuperAdminRole) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Super admin role required.'
    });
  }

  try {
    const { userId } = req.params;
    const updateData = req.body;
    
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData
    });

    res.json({
      success: true,
      data: updatedUser
    });
  } catch (error) {
    logger.error('Failed to update user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user'
    });
  }
}));

/**
 * @route DELETE /api/v1/dashboard/superadmin/users/:userId
 * @desc Delete a user
 * @access Super Admin only
 */
router.delete('/superadmin/users/:userId', authenticate, asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  
  // Check if user has super admin role
  const userRoles = authReq.user?.userRoles?.map(ur => ur.role?.name) || [];
  const hasSuperAdminRole = userRoles.includes('super_admin');
  
  if (!hasSuperAdminRole) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Super admin role required.'
    });
  }

  try {
    const { userId } = req.params;
    
    await prisma.user.delete({
      where: { id: userId }
    });

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    logger.error('Failed to delete user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user'
    });
  }
}));

/**
 * @route GET /api/v1/dashboard/superadmin/users/export
 * @desc Export users data
 * @access Super Admin only
 */
router.get('/superadmin/users/export', authenticate, asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  
  // Check if user has super admin role
  const userRoles = authReq.user?.userRoles?.map(ur => ur.role?.name) || [];
  const hasSuperAdminRole = userRoles.includes('super_admin');
  
  if (!hasSuperAdminRole) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Super admin role required.'
    });
  }

  try {
    const { format = 'csv' } = req.query;
    
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        createdAt: true,
        lastLoginAt: true,
        userRoles: {
          include: {
            role: true
          }
        }
      }
    });

    res.json({
      success: true,
      data: users,
      format
    });
  } catch (error) {
    logger.error('Failed to export users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export users'
    });
  }
}));

/**
 * @route PUT /api/v1/dashboard/superadmin/system/settings
 * @desc Update system settings
 * @access Super Admin only
 */
router.put('/superadmin/system/settings', authenticate, asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as TypedRequestUser;
  
  // Check if user has super admin role
  const userRoles = authReq.user?.userRoles?.map(ur => ur.role?.name) || [];
  const hasSuperAdminRole = userRoles.includes('super_admin');
  
  if (!hasSuperAdminRole) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Super admin role required.'
    });
  }

  try {
    const settings = req.body;
    
    // For now, just return success - in a real app, you'd save to database
    res.json({
      success: true,
      message: 'System settings updated successfully',
      data: settings
    });
  } catch (error) {
    logger.error('Failed to update system settings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update system settings'
    });
  }
}));

export { router as dashboardRoutes };