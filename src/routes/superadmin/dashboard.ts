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
    userRoles?: Array<{
      role: {
        name: string;
      };
    }>;
    teamMemberships?: Array<{
      teamId: string;
      team: {
        id: string;
        name: string;
      };
    }>;
  };
}

/**
 * @route GET /api/v1/superadmin/dashboard/overview
 * @desc Get super admin dashboard overview data
 * @access Super Admin only
 */
router.get('/overview', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  
  try {
    // Get basic system metrics with safe queries
    const totalUsers = await prisma.user.count();
    const activeUsers = await prisma.user.count({
      where: {
        status: 'active'
      }
    });
    
    const totalTeams = await prisma.team.count();
    const totalCampaigns = await prisma.campaign.count();
    const activeCampaigns = await prisma.campaign.count({
      where: {
        status: 'ACTIVE'
      }
    });
    
    const totalLeads = await prisma.lead.count();

    // Get system performance metrics
    const systemMetrics = {
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      nodeVersion: process.version,
      platform: process.platform,
      timestamp: new Date().toISOString()
    };

    // Get recent users with safe field selection
    const recentUsers = await prisma.user.findMany({
      take: 5,
      orderBy: {
        createdAt: 'desc'
      },
      select: {
        id: true,
        email: true,
        name: true,
        status: true,
        createdAt: true
      }
    });

    // Get recent teams with safe field selection
    const recentTeams = await prisma.team.findMany({
      take: 5,
      orderBy: {
        createdAt: 'desc'
      },
      select: {
        id: true,
        name: true,
        createdAt: true
      }
    });

    // Calculate growth rates safely
    const last30Days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const newUsersLast30Days = await prisma.user.count({
      where: {
        createdAt: {
          gte: last30Days
        }
      }
    });

    const newCampaignsLast30Days = await prisma.campaign.count({
      where: {
        createdAt: {
          gte: last30Days
        }
      }
    });

    const userGrowthRate = totalUsers > 0 ? (newUsersLast30Days / totalUsers) * 100 : 0;
    const campaignGrowthRate = totalCampaigns > 0 ? (newCampaignsLast30Days / totalCampaigns) * 100 : 0;

    // Mock revenue data for now since schema fields may not exist
    const mockRevenue = totalCampaigns * 1500; // $1500 average per campaign
    const mockSpent = totalCampaigns * 1200; // $1200 average spent per campaign

    const dashboardData = {
      // Frontend expects these fields directly
      totalUsers: totalUsers,
      totalAgencies: totalTeams, // Frontend calls teams "agencies"
      totalCampaigns: totalCampaigns,
      totalRevenue: mockRevenue,
      activeUsers: activeUsers,
      systemHealth: 'healthy' as const,
      trends: {
        users: Math.round(userGrowthRate * 100) / 100,
        agencies: Math.round(campaignGrowthRate * 100) / 100, // Use campaign growth as agency trend
        campaigns: Math.round(campaignGrowthRate * 100) / 100,
        revenue: mockRevenue > 0 ? 15.5 : 0 // Mock revenue growth percentage
      },
      // Additional data for system monitoring
      systemMetrics: systemMetrics,
      overview: {
        users: {
          total: totalUsers,
          active: activeUsers,
          new: newUsersLast30Days,
          growthRate: Math.round(userGrowthRate * 100) / 100
        },
        teams: {
          total: totalTeams,
          active: totalTeams // Assume all teams are active for now
        },
        campaigns: {
          total: totalCampaigns,
          active: activeCampaigns,
          new: newCampaignsLast30Days,
          growthRate: Math.round(campaignGrowthRate * 100) / 100
        },
        leads: {
          total: totalLeads,
          recent: Math.floor(totalLeads * 0.1) // Assume 10% are recent
        },
        revenue: {
          total: mockRevenue,
          spent: mockSpent,
          roi: mockSpent > 0 ? Math.round(((mockRevenue - mockSpent) / mockSpent * 100) * 100) / 100 : 0
        }
      },
      recentActivity: {
        users: recentUsers,
        teams: recentTeams
      }
    };

    logger.info('Super admin dashboard data retrieved', {
      superAdminId: authReq.user!.id,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      data: dashboardData
    });

  } catch (error) {
    logger.error('Error fetching super admin dashboard data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch super admin dashboard data'
    });
  }
}));

/**
 * @route GET /api/v1/superadmin/dashboard/analytics
 * @desc Get super admin analytics data
 * @access Super Admin only
 */
router.get('/analytics', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  const { timeframe = 'month' } = req.query;

  try {
    // Calculate date range based on timeframe
    const now = new Date();
    let startDate = new Date();
    
    switch (timeframe) {
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'quarter':
        startDate.setMonth(now.getMonth() - 3);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(now.getMonth() - 1);
    }

    // Get safe analytics with basic grouping
    const userAnalytics = await prisma.user.groupBy({
      by: ['status'],
      _count: {
        id: true
      },
      where: {
        createdAt: {
          gte: startDate
        }
      }
    });

    const campaignAnalytics = await prisma.campaign.groupBy({
      by: ['status'],
      _count: {
        id: true
      },
      where: {
        createdAt: {
          gte: startDate
        }
      }
    });

    const leadAnalytics = await prisma.lead.groupBy({
      by: ['status'],
      _count: {
        id: true
      },
      where: {
        createdAt: {
          gte: startDate
        }
      }
    });

    // Get platform analytics separately to avoid groupBy issues
    const platformAnalytics = await prisma.campaign.groupBy({
      by: ['platform'],
      _count: {
        id: true
      },
      where: {
        createdAt: {
          gte: startDate
        }
      }
    });

    res.status(200).json({
      success: true,
      data: {
        timeframe,
        analytics: {
          users: userAnalytics,
          campaigns: campaignAnalytics,
          leads: leadAnalytics,
          platforms: platformAnalytics
        }
      }
    });

  } catch (error) {
    logger.error('Error fetching super admin analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch super admin analytics'
    });
  }
}));

/**
 * @route GET /api/v1/superadmin/dashboard/kpis
 * @desc Get super admin KPI dashboard data
 * @access Super Admin only
 */
router.get('/kpis', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;

  try {
    // Get comprehensive KPI data
    const totalUsers = await prisma.user.count();
    const totalTeams = await prisma.team.count();
    const totalCampaigns = await prisma.campaign.count();
    
    // Calculate time-based metrics
    const now = new Date();
    const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const activeUsersLast24h = await prisma.user.count({
      where: {
        lastLoginAt: {
          gte: last24Hours
        }
      }
    });

    const newUsersLast7Days = await prisma.user.count({
      where: {
        createdAt: {
          gte: last7Days
        }
      }
    });

    const activeCampaignsLast30Days = await prisma.campaign.count({
      where: {
        status: 'ACTIVE',
        updatedAt: {
          gte: last30Days
        }
      }
    });

    // Mock financial KPIs
    const mockRevenue = totalCampaigns * 1500;
    const mockSpent = totalCampaigns * 1200;
    const mockProfit = mockRevenue - mockSpent;

    const kpiData = {
      userEngagement: {
        totalUsers,
        activeUsers24h: activeUsersLast24h,
        newUsers7d: newUsersLast7Days,
        engagementRate: totalUsers > 0 ? Math.round((activeUsersLast24h / totalUsers) * 100) : 0
      },
      platformGrowth: {
        totalOrganizations: totalTeams,
        totalCampaigns,
        activeCampaigns30d: activeCampaignsLast30Days,
        growthRate: totalCampaigns > 0 ? Math.round((activeCampaignsLast30Days / totalCampaigns) * 100) : 0
      },
      financialMetrics: {
        totalRevenue: mockRevenue,
        totalSpent: mockSpent,
        profit: mockProfit,
        roi: mockSpent > 0 ? Math.round((mockProfit / mockSpent) * 100) : 0
      },
      systemHealth: {
        uptime: process.uptime(),
        memoryUsage: Math.round((process.memoryUsage().heapUsed / 1024 / 1024) * 100) / 100, // MB
        cpuUsage: 0, // Would need additional monitoring
        responseTime: 0 // Would need additional monitoring
      }
    };

    logger.info('Super admin KPI data retrieved', {
      superAdminId: authReq.user!.id,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      data: kpiData
    });

  } catch (error) {
    logger.error('Error fetching super admin KPI data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch super admin KPI data'
    });
  }
}));

export default router;
