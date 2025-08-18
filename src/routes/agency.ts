import { Router, Request, Response } from 'express'
import { authenticate, authorize } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'
import { logger } from '../utils/logger'
import { db as prisma } from '../config/database'

const router = Router()

// Apply authentication middleware to all agency routes
router.use(authenticate)

// Apply role-based authorization to allow agency, admin, and super_admin access
router.use(authorize('agency', 'admin', 'super_admin'))

interface AuthenticatedRequest extends Request {
  user?: {
    id: string
    email: string
    primaryRole: string
    teamId?: string
    userRoles?: Array<{
      role: {
        name: string
      }
    }>
    teamMemberships?: Array<{
      teamId: string
      team: {
        id: string
        name: string
      }
    }>
  }
}

/**
 * @route GET /api/v1/agency/stats
 * @desc Get agency dashboard statistics
 * @access Private (Agency role)
 */
router.get('/stats', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const { timeframe = 'week' } = req.query

  try {
    // Get user's team ID (agency)
    const teamId = authReq.user?.teamMemberships?.[0]?.teamId || authReq.user?.teamId
    
    if (!teamId) {
      return res.status(400).json({
        success: false,
        message: 'User is not associated with any team'
      })
    }

    // Get agency statistics
    const [campaigns, team, clients] = await Promise.all([
      // Total campaigns for this agency
      prisma.campaign.findMany({
        where: { teamId },
        select: {
          id: true,
          status: true,
          totalSpend: true,
          totalRevenue: true,
          roas: true
        }
      }),
      // Team members count
      prisma.teamMember.count({
        where: { teamId }
      }),
      // Client count (count all teams except current team)
      prisma.team.count({
        where: { 
          NOT: { id: teamId }
        }
      })
    ])

    const activeCampaigns = campaigns.filter(c => c.status === 'ACTIVE').length
    const totalSpend = campaigns.reduce((sum, c) => sum + Number(c.totalSpend || 0), 0)
    const totalRevenue = campaigns.reduce((sum, c) => sum + Number(c.totalRevenue || 0), 0)
    const avgRoas = campaigns.length > 0 ? 
      campaigns.reduce((sum, c) => sum + Number(c.roas || 0), 0) / campaigns.length : 0

    const stats = {
      totalCampaigns: campaigns.length,
      activeCampaigns,
      totalSpend,
      totalRevenue,
      avgRoas,
      teamMembers: team,
      clientCount: clients
    }

    res.status(200).json({
      success: true,
      data: stats
    })
  } catch (error) {
    logger.error('Failed to get agency stats:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve agency statistics'
    })
  }
}))

/**
 * @route GET /api/v1/agency/campaigns
 * @desc Get agency campaigns
 * @access Private (Agency role)
 */
router.get('/campaigns', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const { page = '1', limit = '10', status, search } = req.query

  try {
    const teamId = authReq.user?.teamMemberships?.[0]?.teamId || authReq.user?.teamId
    
    if (!teamId) {
      return res.status(400).json({
        success: false,
        message: 'User is not associated with any team'
      })
    }

    const pageNum = parseInt(page as string)
    const limitNum = parseInt(limit as string)
    const offset = (pageNum - 1) * limitNum

    const where: any = { teamId }
    
    if (status) {
      where.status = status
    }
    
    if (search) {
      where.name = {
        contains: search as string,
        mode: 'insensitive'
      }
    }

    const [campaigns, total] = await Promise.all([
      prisma.campaign.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          team: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limitNum
      }),
      prisma.campaign.count({ where })
    ])

    res.status(200).json({
      success: true,
      data: {
        campaigns,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    })
  } catch (error) {
    logger.error('Failed to get agency campaigns:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve campaigns'
    })
  }
}))

/**
 * @route GET /api/v1/agency/team
 * @desc Get agency team members
 * @access Private (Agency role)
 */
router.get('/team', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const { page = '1', limit = '10', role } = req.query

  try {
    const teamId = authReq.user?.teamMemberships?.[0]?.teamId || authReq.user?.teamId
    
    if (!teamId) {
      return res.status(400).json({
        success: false,
        message: 'User is not associated with any team'
      })
    }

    const pageNum = parseInt(page as string)
    const limitNum = parseInt(limit as string)
    const offset = (pageNum - 1) * limitNum

    const where: any = { teamId }
    
    if (role) {
      where.role = role
    }

    const [teamMembers, total] = await Promise.all([
      prisma.teamMember.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              createdAt: true
            }
          },
          team: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limitNum
      }),
      prisma.teamMember.count({ where })
    ])

    // Get campaign counts for each team member
    const membersWithStats = await Promise.all(
      teamMembers.map(async (member) => {
        const campaignCount = await prisma.campaign.count({
          where: { userId: member.userId }
        })
        
        return {
          ...member,
          activeCampaigns: campaignCount
        }
      })
    )

    res.status(200).json({
      success: true,
      data: {
        teamMembers: membersWithStats,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    })
  } catch (error) {
    logger.error('Failed to get agency team:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve team members'
    })
  }
}))

/**
 * @route GET /api/v1/agency/clients
 * @desc Get agency clients
 * @access Private (Agency role)
 */
router.get('/clients', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const { page = '1', limit = '10', search, status } = req.query

  try {
    const teamId = authReq.user?.teamMemberships?.[0]?.teamId || authReq.user?.teamId
    
    if (!teamId) {
      return res.status(400).json({
        success: false,
        message: 'User is not associated with any team'
      })
    }

    const pageNum = parseInt(page as string)
    const limitNum = parseInt(limit as string)
    const offset = (pageNum - 1) * limitNum

    // Get all teams except the current team (as potential clients)
    const where: any = { 
      NOT: { id: teamId } // Exclude the current team
    }
    
    if (search) {
      where.name = {
        contains: search as string,
        mode: 'insensitive'
      }
    }

    const [clients, total] = await Promise.all([
      prisma.team.findMany({
        where,
        include: {
          _count: {
            select: {
              campaigns: true,
              members: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limitNum
      }),
      prisma.team.count({ where })
    ])

    // Get additional stats for each client
    const clientsWithStats = await Promise.all(
      clients.map(async (client) => {
        const campaigns = await prisma.campaign.findMany({
          where: { teamId: client.id },
          select: {
            totalSpend: true,
            totalRevenue: true,
            status: true
          }
        })

        const totalSpend = campaigns.reduce((sum, c) => sum + Number(c.totalSpend || 0), 0)
        const totalRevenue = campaigns.reduce((sum, c) => sum + Number(c.totalRevenue || 0), 0)
        const activeCampaigns = campaigns.filter(c => c.status === 'ACTIVE').length

        return {
          ...client,
          totalSpend,
          totalRevenue,
          activeCampaigns,
          status: activeCampaigns > 0 ? 'active' : 'inactive'
        }
      })
    )

    res.status(200).json({
      success: true,
      data: {
        clients: clientsWithStats,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    })
  } catch (error) {
    logger.error('Failed to get agency clients:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve clients'
    })
  }
}))

/**
 * @route GET /api/v1/agency/campaigns/:id
 * @desc Get specific campaign details
 * @access Private (Agency role)
 */
router.get('/campaigns/:id', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const { id } = req.params

  try {
    const teamId = authReq.user?.teamMemberships?.[0]?.teamId || authReq.user?.teamId
    
    if (!teamId) {
      return res.status(400).json({
        success: false,
        message: 'User is not associated with any team'
      })
    }

    const campaign = await prisma.campaign.findFirst({
      where: {
        id,
        teamId // Ensure campaign belongs to user's team
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        team: {
          select: {
            id: true,
            name: true
          }
        },
        adSets: {
          include: {
            creatives: true
          }
        },
        leads: {
          select: {
            id: true,
            status: true,
            createdAt: true
          }
        }
      }
    })

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      })
    }

    res.status(200).json({
      success: true,
      data: campaign
    })
  } catch (error) {
    logger.error('Failed to get campaign details:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve campaign details'
    })
  }
}))

/**
 * @route POST /api/v1/agency/campaigns
 * @desc Create a new campaign
 * @access Private (Agency role)
 */
router.post('/campaigns', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const campaignData = req.body

  try {
    const teamId = authReq.user?.teamMemberships?.[0]?.teamId || authReq.user?.teamId
    
    if (!teamId) {
      return res.status(400).json({
        success: false,
        message: 'User is not associated with any team'
      })
    }

    const campaign = await prisma.campaign.create({
      data: {
        ...campaignData,
        userId: authReq.user!.id,
        teamId,
        status: campaignData.status || 'DRAFT'
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        team: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })

    res.status(201).json({
      success: true,
      data: campaign,
      message: 'Campaign created successfully'
    })
  } catch (error) {
    logger.error('Failed to create campaign:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create campaign'
    })
  }
}))

/**
 * @route PUT /api/v1/agency/campaigns/:id
 * @desc Update campaign
 * @access Private (Agency role)
 */
router.put('/campaigns/:id', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const { id } = req.params
  const updateData = req.body

  try {
    const teamId = authReq.user?.teamMemberships?.[0]?.teamId || authReq.user?.teamId
    
    if (!teamId) {
      return res.status(400).json({
        success: false,
        message: 'User is not associated with any team'
      })
    }

    // Verify campaign belongs to user's team
    const existingCampaign = await prisma.campaign.findFirst({
      where: {
        id,
        teamId
      }
    })

    if (!existingCampaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      })
    }

    const campaign = await prisma.campaign.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        team: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })

    res.status(200).json({
      success: true,
      data: campaign,
      message: 'Campaign updated successfully'
    })
  } catch (error) {
    logger.error('Failed to update campaign:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update campaign'
    })
  }
}))

/**
 * @route DELETE /api/v1/agency/campaigns/:id
 * @desc Delete campaign
 * @access Private (Agency role)
 */
router.delete('/campaigns/:id', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const { id } = req.params

  try {
    const teamId = authReq.user?.teamMemberships?.[0]?.teamId || authReq.user?.teamId
    
    if (!teamId) {
      return res.status(400).json({
        success: false,
        message: 'User is not associated with any team'
      })
    }

    // Verify campaign belongs to user's team
    const existingCampaign = await prisma.campaign.findFirst({
      where: {
        id,
        teamId
      }
    })

    if (!existingCampaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      })
    }

    await prisma.campaign.delete({
      where: { id }
    })

    res.status(200).json({
      success: true,
      message: 'Campaign deleted successfully'
    })
  } catch (error) {
    logger.error('Failed to delete campaign:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete campaign'
    })
  }
}))

/**
 * @route GET /api/v1/agency/analytics
 * @desc Get agency analytics data (can be filtered by agencyId for admin users)
 * @access Private (Agency role)
 */
router.get('/analytics', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const { dateRange = 'last_30_days', platform = '', metric = 'spend', agencyId } = req.query

  try {
    // Determine which agency's data to fetch
    let targetTeamId: string | undefined
    
    if (agencyId && (authReq.user?.primaryRole === 'admin' || authReq.user?.primaryRole === 'super_admin' || authReq.user?.primaryRole === 'tech_support')) {
      // Admin users can view specific agency analytics
      targetTeamId = agencyId as string
    } else {
      // Regular agency users see their own data
      targetTeamId = authReq.user?.teamMemberships?.[0]?.teamId || authReq.user?.teamId
    }
    
    if (!targetTeamId) {
      return res.status(400).json({
        success: false,
        message: 'Unable to determine target agency'
      })
    }

    logger.info(`Agency analytics request: teamId=${targetTeamId}, dateRange=${dateRange}, platform=${platform}, metric=${metric}`)

    // Get agency-specific analytics data
    const [campaigns, team] = await Promise.all([
      prisma.campaign.findMany({
        where: { teamId: targetTeamId },
        select: {
          id: true,
          name: true,
          status: true,
          totalSpend: true,
          totalRevenue: true,
          // impressions: true, // Field not available in current schema
          // clicks: true, // Field not available in current schema
          conversions: true,
          ctr: true,
          cpc: true,
          cpm: true,
          roas: true,
          platform: true,
          createdAt: true
        }
      }),
      prisma.team.findUnique({
        where: { id: targetTeamId },
        select: {
          id: true,
          name: true,
          email: true
        }
      })
    ])

    // Calculate totals
    const totalSpend = campaigns.reduce((sum, c) => sum + Number(c.totalSpend || 0), 0)
    const totalImpressions = 0 // Field not available in current schema
    const totalClicks = 0 // Field not available in current schema
    const totalConversions = campaigns.reduce((sum, c) => sum + Number(c.conversions || 0), 0)
    const averageCTR = campaigns.length > 0 ? campaigns.reduce((sum, c) => sum + Number(c.ctr || 0), 0) / campaigns.length : 0
    const averageCPC = campaigns.length > 0 ? campaigns.reduce((sum, c) => sum + Number(c.cpc || 0), 0) / campaigns.length : 0
    const averageCPM = campaigns.length > 0 ? campaigns.reduce((sum, c) => sum + Number(c.cpm || 0), 0) / campaigns.length : 0
    const averageROAS = campaigns.length > 0 ? campaigns.reduce((sum, c) => sum + Number(c.roas || 0), 0) / campaigns.length : 0

    // Mock analytics data structured to match frontend AnalyticsData interface
    const analyticsData = {
      overview: {
        totalSpend,
        totalImpressions,
        totalClicks,
        totalConversions,
        averageCTR,
        averageCPC,
        averageCPM,
        averageROAS,
        trends: {
          spend: 8.5,
          impressions: 12.3,
          clicks: 15.2,
          conversions: 18.7,
          ctr: 2.1,
          cpc: -1.5
        }
      },
      timeSeriesData: [
        { date: '2024-01-01', spend: totalSpend * 0.1, impressions: totalImpressions * 0.1, clicks: totalClicks * 0.1, conversions: totalConversions * 0.1, ctr: averageCTR, cpc: averageCPC, cpm: averageCPM, roas: averageROAS },
        { date: '2024-01-02', spend: totalSpend * 0.12, impressions: totalImpressions * 0.12, clicks: totalClicks * 0.12, conversions: totalConversions * 0.12, ctr: averageCTR, cpc: averageCPC, cpm: averageCPM, roas: averageROAS },
        { date: '2024-01-03', spend: totalSpend * 0.15, impressions: totalImpressions * 0.15, clicks: totalClicks * 0.15, conversions: totalConversions * 0.15, ctr: averageCTR, cpc: averageCPC, cpm: averageCPM, roas: averageROAS },
        { date: '2024-01-04', spend: totalSpend * 0.18, impressions: totalImpressions * 0.18, clicks: totalClicks * 0.18, conversions: totalConversions * 0.18, ctr: averageCTR, cpc: averageCPC, cpm: averageCPM, roas: averageROAS },
        { date: '2024-01-05', spend: totalSpend * 0.20, impressions: totalImpressions * 0.20, clicks: totalClicks * 0.20, conversions: totalConversions * 0.20, ctr: averageCTR, cpc: averageCPC, cpm: averageCPM, roas: averageROAS },
        { date: '2024-01-06', spend: totalSpend * 0.17, impressions: totalImpressions * 0.17, clicks: totalClicks * 0.17, conversions: totalConversions * 0.17, ctr: averageCTR, cpc: averageCPC, cpm: averageCPM, roas: averageROAS },
        { date: '2024-01-07', spend: totalSpend * 0.08, impressions: totalImpressions * 0.08, clicks: totalClicks * 0.08, conversions: totalConversions * 0.08, ctr: averageCTR, cpc: averageCPC, cpm: averageCPM, roas: averageROAS }
      ],
      platformData: [
        { platform: 'Facebook', spend: totalSpend * 0.4, impressions: totalImpressions * 0.4, clicks: totalClicks * 0.4, conversions: totalConversions * 0.4, ctr: averageCTR, cpc: averageCPC, cpm: averageCPM, roas: averageROAS },
        { platform: 'Google', spend: totalSpend * 0.35, impressions: totalImpressions * 0.35, clicks: totalClicks * 0.35, conversions: totalConversions * 0.35, ctr: averageCTR, cpc: averageCPC, cpm: averageCPM, roas: averageROAS },
        { platform: 'TikTok', spend: totalSpend * 0.15, impressions: totalImpressions * 0.15, clicks: totalClicks * 0.15, conversions: totalConversions * 0.15, ctr: averageCTR, cpc: averageCPC, cpm: averageCPM, roas: averageROAS },
        { platform: 'Instagram', spend: totalSpend * 0.1, impressions: totalImpressions * 0.1, clicks: totalClicks * 0.1, conversions: totalConversions * 0.1, ctr: averageCTR, cpc: averageCPC, cpm: averageCPM, roas: averageROAS }
      ],
      campaignData: campaigns.map(campaign => ({
        id: campaign.id,
        name: campaign.name,
        spend: Number(campaign.totalSpend || 0),
        impressions: 0, // Field not available in current schema
        clicks: 0, // Field not available in current schema
        conversions: Number(campaign.conversions || 0),
        ctr: Number(campaign.ctr || 0),
        cpc: Number(campaign.cpc || 0),
        cpm: Number(campaign.cpm || 0),
        roas: Number(campaign.roas || 0),
        status: campaign.status || 'active'
      })),
      audienceData: [
        { id: '1', name: 'Primary Audience', size: Math.floor(totalImpressions * 0.4), spend: totalSpend * 0.4, conversions: totalConversions * 0.4, ctr: averageCTR, conversionRate: 4.5 },
        { id: '2', name: 'Lookalike Audience', size: Math.floor(totalImpressions * 0.3), spend: totalSpend * 0.3, conversions: totalConversions * 0.3, ctr: averageCTR, conversionRate: 3.8 },
        { id: '3', name: 'Retargeting', size: Math.floor(totalImpressions * 0.2), spend: totalSpend * 0.2, conversions: totalConversions * 0.2, ctr: averageCTR, conversionRate: 6.2 },
        { id: '4', name: 'Interest-Based', size: Math.floor(totalImpressions * 0.1), spend: totalSpend * 0.1, conversions: totalConversions * 0.1, ctr: averageCTR, conversionRate: 3.1 }
      ],
      keywordData: [
        { keyword: `${team?.name || 'agency'} services`, impressions: Math.floor(totalImpressions * 0.25), clicks: Math.floor(totalClicks * 0.25), spend: totalSpend * 0.25, conversions: Math.floor(totalConversions * 0.25), ctr: averageCTR, cpc: averageCPC, conversionRate: 4.5 },
        { keyword: 'lead generation', impressions: Math.floor(totalImpressions * 0.2), clicks: Math.floor(totalClicks * 0.2), spend: totalSpend * 0.2, conversions: Math.floor(totalConversions * 0.2), ctr: averageCTR, cpc: averageCPC, conversionRate: 3.8 },
        { keyword: 'digital marketing', impressions: Math.floor(totalImpressions * 0.3), clicks: Math.floor(totalClicks * 0.3), spend: totalSpend * 0.3, conversions: Math.floor(totalConversions * 0.3), ctr: averageCTR, cpc: averageCPC, conversionRate: 4.2 },
        { keyword: 'advertising agency', impressions: Math.floor(totalImpressions * 0.25), clicks: Math.floor(totalClicks * 0.25), spend: totalSpend * 0.25, conversions: Math.floor(totalConversions * 0.25), ctr: averageCTR, cpc: averageCPC, conversionRate: 3.9 }
      ],
      creativeData: campaigns.slice(0, 4).map((campaign, index) => ({
        id: campaign.id,
        name: `${campaign.name} - Creative ${index + 1}`,
        impressions: 0, // Field not available in current schema
        clicks: 0, // Field not available in current schema
        spend: Number(campaign.totalSpend || 0),
        conversions: Number(campaign.conversions || 0),
        ctr: Number(campaign.ctr || 0),
        conversionRate: 0 // Cannot calculate without clicks data
      }))
    }

    res.status(200).json({
      success: true,
      data: analyticsData,
      message: `Analytics retrieved successfully${team ? ` for ${team.name}` : ''}`
    })
  } catch (error) {
    logger.error('Failed to get agency analytics:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve agency analytics'
    })
  }
}))

/**
 * @route GET /api/v1/agency/help
 * @desc Get help articles and FAQs for agency users
 * @access Private (Agency role)
 */
router.get('/help', asyncHandler(async (req: Request, res: Response) => {
  const { search, category } = req.query

  try {
    // Mock help data for agency users
    const categories = [
      { id: 'getting-started', name: 'Getting Started', icon: 'School', count: 12 },
      { id: 'campaigns', name: 'Campaign Management', icon: 'Campaign', count: 18 },
      { id: 'analytics', name: 'Analytics & Reporting', icon: 'Analytics', count: 15 },
      { id: 'billing', name: 'Billing & Payments', icon: 'TrendingUp', count: 8 },
      { id: 'settings', name: 'Account Settings', icon: 'Settings', count: 10 },
    ]

    const articles = [
      {
        id: 1,
        title: 'Complete Guide to Campaign Optimization',
        excerpt: 'Learn advanced techniques to optimize your campaigns for better performance and ROI.',
        category: 'campaigns',
        readTime: '8 min read',
        views: 1250,
      },
      {
        id: 2,
        title: 'Understanding Analytics Dashboard',
        excerpt: 'A comprehensive guide to interpreting your campaign analytics and making data-driven decisions.',
        category: 'analytics',
        readTime: '6 min read',
        views: 980,
      },
      {
        id: 3,
        title: 'Setting Up Your First Campaign',
        excerpt: 'Step-by-step instructions for creating and launching your first advertising campaign.',
        category: 'getting-started',
        readTime: '10 min read',
        views: 2150,
      },
      {
        id: 4,
        title: 'Billing and Payment Options',
        excerpt: 'Learn about available payment methods, billing cycles, and how to manage your account.',
        category: 'billing',
        readTime: '5 min read',
        views: 750,
      },
    ]

    const faqs = [
      {
        id: 1,
        question: 'How do I create my first campaign?',
        answer: 'To create your first campaign, navigate to the Campaigns section and click the "Create Campaign" button. Follow the step-by-step wizard to set up your campaign objectives, targeting, budget, and creative assets.',
        category: 'getting-started',
      },
      {
        id: 2,
        question: 'How can I track campaign performance?',
        answer: 'You can track campaign performance in the Analytics section. View real-time metrics including impressions, clicks, conversions, and ROI. Use the date range selector to analyze performance over specific periods.',
        category: 'analytics',
      },
      {
        id: 3,
        question: 'What payment methods are accepted?',
        answer: 'We accept all major credit cards (Visa, MasterCard, American Express), PayPal, and bank transfers. You can manage your payment methods in the Billing section of your account.',
        category: 'billing',
      },
      {
        id: 4,
        question: 'How do I add team members to my account?',
        answer: 'To add team members, go to Team Management in your dashboard. Click "Invite Member" and enter their email address. You can assign different roles and permissions based on their responsibilities.',
        category: 'settings',
      },
      {
        id: 5,
        question: 'Can I pause or stop a campaign?',
        answer: 'Yes, you can pause or stop campaigns at any time. In the Campaigns section, use the action menu next to each campaign to pause, resume, or stop campaigns. Paused campaigns can be resumed later.',
        category: 'campaigns',
      },
    ]

    // Filter by search term if provided
    let filteredArticles = articles
    let filteredFAQs = faqs

    if (search) {
      const searchTerm = (search as string).toLowerCase()
      filteredArticles = articles.filter(article =>
        article.title.toLowerCase().includes(searchTerm) ||
        article.excerpt.toLowerCase().includes(searchTerm)
      )
      filteredFAQs = faqs.filter(faq =>
        faq.question.toLowerCase().includes(searchTerm) ||
        faq.answer.toLowerCase().includes(searchTerm)
      )
    }

    // Filter by category if provided
    if (category && category !== 'all') {
      filteredArticles = filteredArticles.filter(article => article.category === category)
      filteredFAQs = filteredFAQs.filter(faq => faq.category === category)
    }

    res.status(200).json({
      success: true,
      data: {
        articles: filteredArticles,
        faqs: filteredFAQs,
        categories
      }
    })
  } catch (error) {
    logger.error('Failed to get agency help data:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve help information'
    })
  }
}))

export default router