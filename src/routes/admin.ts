import { Router, Request, Response } from 'express'
import { authenticate, authorize } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'
import AdminService from '../services/AdminService'
import { logger } from '../utils/logger'

const router = Router()

// Apply authentication middleware to all admin routes
router.use(authenticate)

// Apply role-based authorization to allow admin, super_admin, and tech_support access
router.use(authorize('admin', 'super_admin', 'tech_support'))

interface AuthenticatedRequest extends Request {
  user?: {
    id: string
    email: string
    primaryRole: string
    teamId?: string
  }
}

/**
 * @route GET /api/v1/admin/stats
 * @desc Get admin dashboard statistics
 * @access Private (Admin role)
 */
router.get('/stats', asyncHandler(async (req: Request, res: Response) => {
  try {
    const result = await AdminService.getAdminStats()
    
    if (result.success) {
      res.status(200).json({
        success: true,
        data: result.data
      })
    } else {
      res.status(500).json({
        success: false,
        message: result.message
      })
    }
  } catch (error) {
    logger.error('Failed to get admin stats:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve admin statistics'
    })
  }
}))

/**
 * @route GET /api/v1/admin/alerts
 * @desc Get admin dashboard alerts
 * @access Private (Admin role)
 */
router.get('/alerts', asyncHandler(async (req: Request, res: Response) => {
  try {
    // Mock alerts data - replace with actual implementation
    const alerts = [
      {
        id: '1',
        type: 'warning',
        title: 'High Campaign Spend Alert',
        message: 'Campaign "Summer Sale 2024" has exceeded 80% of daily budget',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        severity: 'medium',
        read: false
      },
      {
        id: '2',
        type: 'error',
        title: 'API Integration Issue',
        message: 'Facebook Ads API connection experiencing intermittent failures',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        severity: 'high',
        read: false
      },
      {
        id: '3',
        type: 'info',
        title: 'System Maintenance Scheduled',
        message: 'Scheduled maintenance window: Tonight 2:00 AM - 4:00 AM EST',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        severity: 'low',
        read: true
      }
    ]
    
    res.status(200).json({
      success: true,
      data: alerts
    })
  } catch (error) {
    logger.error('Failed to get admin dashboard alerts:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard alerts'
    })
  }
}))

/**
 * @route GET /api/v1/admin/activities
 * @desc Get admin dashboard recent activities
 * @access Private (Admin role)
 */
router.get('/activities', asyncHandler(async (req: Request, res: Response) => {
  try {
    // Mock activities data - replace with actual implementation
    const activities = [
      {
        id: '1',
        type: 'campaign_created',
        title: 'New Campaign Created',
        description: 'Sarah Johnson created "Holiday Promotion 2024"',
        user: {
          id: 'user_123',
          name: 'Sarah Johnson',
          avatar: 'https://ui-avatars.com/api/?name=Sarah+Johnson&background=388e3c&color=fff'
        },
        timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        metadata: {
          campaignId: 'camp_456',
          campaignName: 'Holiday Promotion 2024'
        }
      },
      {
        id: '2',
        type: 'user_registered',
        title: 'New User Registration',
        description: 'Mike Wilson registered as Media Buyer',
        user: {
          id: 'user_789',
          name: 'Mike Wilson',
          avatar: 'https://ui-avatars.com/api/?name=Mike+Wilson&background=f57c00&color=fff'
        },
        timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
        metadata: {
          role: 'media_buyer',
          agency: 'Growth Solutions'
        }
      },
      {
        id: '3',
        type: 'payment_processed',
        title: 'Payment Processed',
        description: 'Monthly subscription payment of $299 processed',
        user: {
          id: 'user_456',
          name: 'Digital Marketing Pro',
          avatar: 'https://ui-avatars.com/api/?name=Digital+Marketing+Pro&background=1976d2&color=fff'
        },
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        metadata: {
          amount: 299,
          currency: 'USD',
          plan: 'Professional'
        }
      }
    ]
    
    res.status(200).json({
      success: true,
      data: activities
    })
  } catch (error) {
    logger.error('Failed to get admin dashboard activities:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard activities'
    })
  }
}))

/**
 * @route GET /api/v1/admin/teams/metrics
 * @desc Get admin team metrics
 * @access Private (Admin role)
 */
router.get('/teams/metrics', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const { timeframe = 'week', teamId } = req.query

  try {
    const metrics = await AdminService.getAdminTeamMetrics(
      timeframe as string,
      (teamId as string) || authReq.user?.teamId
    )

    res.status(200).json({
      success: true,
      data: metrics
    })
  } catch (error) {
    logger.error('Failed to get admin team metrics:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve admin team metrics'
    })
  }
}))

/**
 * @route GET /api/v1/admin/teams/top-performing
 * @desc Get top performing teams
 * @access Private (Admin role)
 */
router.get('/teams/top-performing', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const { timeframe = 'week', limit = '10', teamId } = req.query

  try {
    const teams = await AdminService.getTopPerformingTeams(
      timeframe as string,
      parseInt(limit as string),
      (teamId as string) || authReq.user?.teamId
    )

    res.status(200).json({
      success: true,
      data: teams
    })
  } catch (error) {
    logger.error('Failed to get top performing teams:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve top performing teams'
    })
  }
}))

/**
 * @route GET /api/v1/admin/activities
 * @desc Get system activities
 * @access Private (Admin role)
 */
router.get('/activities', asyncHandler(async (req: Request, res: Response) => {
  const { 
    timeframe = '24h', 
    type = 'all', 
    severity = 'all', 
    limit = '50', 
    offset = '0' 
  } = req.query

  try {
    const activities = await AdminService.getSystemActivities(
      timeframe as string,
      type as string,
      severity as string,
      parseInt(limit as string),
      parseInt(offset as string)
    )

    res.status(200).json({
      success: true,
      data: activities
    })
  } catch (error) {
    logger.error('Failed to get system activities:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve system activities'
    })
  }
}))

/**
 * @route GET /api/v1/admin/teams/activities
 * @desc Get team activities
 * @access Private (Admin role)
 */
router.get('/teams/activities', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const { timeframe = 'week', limit = '10', teamId } = req.query

  try {
    const activities = await AdminService.getTeamActivities(
      timeframe as string,
      parseInt(limit as string),
      (teamId as string) || authReq.user?.teamId
    )

    res.status(200).json({
      success: true,
      data: activities
    })
  } catch (error) {
    logger.error('Failed to get team activities:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve team activities'
    })
  }
}))

/**
 * @route GET /api/v1/admin/teams
 * @desc Get all teams for admin management
 * @access Private (Admin role)
 */
router.get('/teams', asyncHandler(async (req: Request, res: Response) => {
  try {
    const teams = await AdminService.getAllTeams()
    
    res.status(200).json({
      success: true,
      data: teams
    })
  } catch (error) {
    logger.error('Failed to get teams:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve teams'
    })
  }
}))

/**
 * @route POST /api/v1/admin/teams
 * @desc Create a new team
 * @access Private (Admin role)
 */
router.post('/teams', asyncHandler(async (req: Request, res: Response) => {
  try {
    const team = await AdminService.createTeam(req.body)
    
    res.status(201).json({
      success: true,
      data: team,
      message: 'Team created successfully'
    })
  } catch (error) {
    logger.error('Failed to create team:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create team'
    })
  }
}))

/**
 * @route GET /api/v1/admin/users/managers
 * @desc Get all managers for user assignment
 * @access Private (Admin role)
 */
router.get('/users/managers', asyncHandler(async (req: Request, res: Response) => {
  try {
    // Mock managers data - replace with actual implementation
    const managers = [
      { id: '1', name: 'John Manager', email: 'john@example.com', role: 'manager' },
      { id: '2', name: 'Jane Manager', email: 'jane@example.com', role: 'manager' }
    ]
    
    res.status(200).json({
      success: true,
      data: managers
    })
  } catch (error) {
    logger.error('Failed to get managers:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve managers'
    })
  }
}))

/**
 * @route GET /api/v1/admin/users/directory
 * @desc Get users directory with optional role filtering
 * @access Private (Admin role)
 */
router.get('/users/directory', asyncHandler(async (req: Request, res: Response) => {
  const { role, search, limit, offset } = req.query
  
  try {
    const result = await AdminService.getAllUsers(
      offset ? parseInt(offset as string) / (limit ? parseInt(limit as string) : 50) + 1 : 1,
      limit ? parseInt(limit as string) : 50
    )
    
    res.status(200).json({
      success: true,
      data: result.data
    })
  } catch (error) {
    logger.error('Failed to get users directory:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve users directory'
    })
  }
}))

/**
 * @route GET /api/v1/admin/users
 * @desc Get all users with search, filtering, and pagination
 * @access Private (Admin role)
 */
router.get('/users', asyncHandler(async (req: Request, res: Response) => {
  try {
    const { 
      search = '', 
      role = '', 
      page = '1', 
      limit = '10',
      status = 'all'
    } = req.query

    // Mock users data - replace with actual database implementation
    const allUsers = [
      {
        id: '1',
        name: 'John Smith',
        email: 'john.smith@adsellers.com',
        role: 'admin',
        status: 'active',
        avatar: 'https://ui-avatars.com/api/?name=John+Smith&background=1976d2&color=fff',
        lastLogin: '2024-01-14T10:30:00Z',
        createdAt: '2024-01-01T00:00:00Z',
        teamId: 'team-1',
        teamName: 'Admin Team'
      },
      {
        id: '2',
        name: 'Sarah Johnson',
        email: 'sarah.johnson@agency1.com',
        role: 'agency',
        status: 'active',
        avatar: 'https://ui-avatars.com/api/?name=Sarah+Johnson&background=388e3c&color=fff',
        lastLogin: '2024-01-14T09:15:00Z',
        createdAt: '2024-01-02T00:00:00Z',
        teamId: 'team-2',
        teamName: 'Digital Marketing Pro'
      },
      {
        id: '3',
        name: 'Mike Wilson',
        email: 'mike.wilson@agency2.com',
        role: 'media_buyer',
        status: 'active',
        avatar: 'https://ui-avatars.com/api/?name=Mike+Wilson&background=f57c00&color=fff',
        lastLogin: '2024-01-14T08:45:00Z',
        createdAt: '2024-01-03T00:00:00Z',
        teamId: 'team-3',
        teamName: 'Growth Solutions'
      },
      {
        id: '4',
        name: 'Emily Davis',
        email: 'emily.davis@adsellers.com',
        role: 'super_admin',
        status: 'active',
        avatar: 'https://ui-avatars.com/api/?name=Emily+Davis&background=7b1fa2&color=fff',
        lastLogin: '2024-01-14T11:00:00Z',
        createdAt: '2024-01-01T00:00:00Z',
        teamId: 'team-1',
        teamName: 'Admin Team'
      },
      {
        id: '5',
        name: 'David Brown',
        email: 'david.brown@agency3.com',
        role: 'agency',
        status: 'inactive',
        avatar: 'https://ui-avatars.com/api/?name=David+Brown&background=d32f2f&color=fff',
        lastLogin: '2024-01-10T14:20:00Z',
        createdAt: '2024-01-05T00:00:00Z',
        teamId: 'team-4',
        teamName: 'Performance Hub'
      },
      {
        id: '6',
        name: 'Lisa Anderson',
        email: 'lisa.anderson@adsellers.com',
        role: 'tech_support',
        status: 'active',
        avatar: 'https://ui-avatars.com/api/?name=Lisa+Anderson&background=00796b&color=fff',
        lastLogin: '2024-01-14T07:30:00Z',
        createdAt: '2024-01-04T00:00:00Z',
        teamId: 'team-1',
        teamName: 'Admin Team'
      }
    ]

    // Apply filters
    let filteredUsers = allUsers

    // Search filter
    if (search) {
      const searchLower = search.toString().toLowerCase()
      filteredUsers = filteredUsers.filter(user => 
        user.name.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower) ||
        user.teamName.toLowerCase().includes(searchLower)
      )
    }

    // Role filter
    if (role && role !== '') {
      filteredUsers = filteredUsers.filter(user => user.role === role)
    }

    // Status filter
    if (status && status !== 'all') {
      filteredUsers = filteredUsers.filter(user => user.status === status)
    }

    // Pagination
    const pageNum = parseInt(page.toString())
    const limitNum = parseInt(limit.toString())
    const startIndex = (pageNum - 1) * limitNum
    const endIndex = startIndex + limitNum
    const paginatedUsers = filteredUsers.slice(startIndex, endIndex)

    // Response with pagination metadata
    const response = {
      users: paginatedUsers,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(filteredUsers.length / limitNum),
        totalUsers: filteredUsers.length,
        hasNextPage: endIndex < filteredUsers.length,
        hasPrevPage: pageNum > 1
      }
    }

    res.status(200).json({
      success: true,
      data: response
    })
  } catch (error) {
    logger.error('Failed to get users:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve users'
    })
  }
}))

/**
 * @route POST /api/v1/admin/users
 * @desc Create a new user
 * @access Private (Admin role)
 */
router.post('/users', asyncHandler(async (req: Request, res: Response) => {
  try {
    // Mock user creation - replace with actual implementation
    const userData = req.body
    
    const newUser = {
      id: Date.now().toString(),
      ...userData,
      createdAt: new Date().toISOString(),
      status: 'active'
    }

    res.status(201).json({
      success: true,
      data: newUser,
      message: 'User created successfully'
    })
  } catch (error) {
    logger.error('Failed to create user:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create user'
    })
  }
}))

/**
 * @route GET /api/v1/admin/clients
 * @desc Get all clients for team/campaign assignment
 * @access Private (Admin role)
 */
router.get('/clients', asyncHandler(async (req: Request, res: Response) => {
  try {
    // Mock clients data - replace with actual implementation
    const clients = [
      { id: '1', name: 'Client A', email: 'clienta@example.com', status: 'active' },
      { id: '2', name: 'Client B', email: 'clientb@example.com', status: 'active' }
    ]
    
    res.status(200).json({
      success: true,
      data: clients
    })
  } catch (error) {
    logger.error('Failed to get clients:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve clients'
    })
  }
}))

/**
 * @route GET /api/v1/admin/system/config
 * @desc Get current system configuration
 * @access Private (Admin role)
 */
router.get('/system/config', asyncHandler(async (req: Request, res: Response) => {
  try {
    // Mock system config - replace with actual implementation
    const config = {
      maintenance: false,
      maxUsers: 10000,
      features: {
        aiRecommendations: true,
        advancedAnalytics: true,
        multiPlatform: true
      }
    }
    
    res.status(200).json({
      success: true,
      data: config
    })
  } catch (error) {
    logger.error('Failed to get system config:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve system configuration'
    })
  }
}))

/**
 * @route PUT /api/v1/admin/system/config
 * @desc Update system configuration
 * @access Private (Admin role)
 */
router.put('/system/config', asyncHandler(async (req: Request, res: Response) => {
  try {
    const result = await AdminService.updateSystemSettings(req.body)
    
    res.status(200).json({
      success: true,
      data: req.body,
      message: result.message
    })
  } catch (error) {
    logger.error('Failed to update system config:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update system configuration'
    })
  }
}))

/**
 * @route POST /api/v1/admin/system/integrations/test
 * @desc Test system integrations
 * @access Private (Admin role)
 */
router.post('/system/integrations/test', asyncHandler(async (req: Request, res: Response) => {
  try {
    // Mock integration test results - replace with actual implementation
    const results = {
      facebook: { status: 'connected', latency: 120 },
      google: { status: 'connected', latency: 95 },
      tiktok: { status: 'connected', latency: 150 },
      database: { status: 'connected', latency: 25 }
    }
    
    res.status(200).json({
      success: true,
      data: results
    })
  } catch (error) {
    logger.error('Failed to test integrations:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to test integrations'
    })
  }
}))

/**
 * @route GET /api/v1/admin/campaigns/audiences
 * @desc Get custom audiences for campaign setup
 * @access Private (Admin role)
 */
router.get('/campaigns/audiences', asyncHandler(async (req: Request, res: Response) => {
  try {
    // Mock custom audiences - replace with actual implementation
    const audiences = [
      { id: '1', name: 'High Value Customers', size: 15000, platform: 'facebook' },
      { id: '2', name: 'Lookalike Audience', size: 25000, platform: 'facebook' },
      { id: '3', name: 'Website Visitors', size: 8500, platform: 'google' }
    ]
    
    res.status(200).json({
      success: true,
      data: audiences
    })
  } catch (error) {
    logger.error('Failed to get custom audiences:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve custom audiences'
    })
  }
}))

/**
 * @route POST /api/v1/admin/campaigns
 * @desc Create a new campaign
 * @access Private (Admin role)
 */
router.post('/campaigns', asyncHandler(async (req: Request, res: Response) => {
  try {
    // Mock campaign creation - replace with actual implementation
    const campaign = {
      id: Date.now().toString(),
      ...req.body,
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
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
 * @route GET /api/v1/admin/approvals/pending
 * @desc Get pending approvals for admin review
 * @access Private (Admin role)
 */
router.get('/approvals/pending', asyncHandler(async (req: Request, res: Response) => {
  const { type = 'all', limit = '50', offset = '0' } = req.query

  try {
    // Mock pending approvals data - replace with actual implementation
    const approvals = [
      {
        id: '1',
        type: 'user_registration',
        title: 'New User Registration',
        description: 'John Doe wants to register as a media buyer',
        requestedBy: {
          id: 'user_123',
          name: 'John Doe',
          email: 'john.doe@example.com'
        },
        requestedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        priority: 'medium',
        status: 'pending',
        details: {
          role: 'mediabuyer',
          company: 'Digital Marketing Co'
        }
      },
      {
        id: '2',
        type: 'campaign_approval',
        title: 'Campaign Budget Increase',
        description: 'Request to increase campaign budget to $50,000',
        requestedBy: {
          id: 'user_456',
          name: 'Sarah Smith',
          email: 'sarah.smith@agency.com'
        },
        requestedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        priority: 'high',
        status: 'pending',
        details: {
          campaignId: 'camp_789',
          currentBudget: 25000,
          requestedBudget: 50000
        }
      },
      {
        id: '3',
        type: 'agency_verification',
        title: 'Agency Verification Request',
        description: 'New agency requesting verification status',
        requestedBy: {
          id: 'agency_789',
          name: 'Premium Marketing Agency',
          email: 'admin@premiummarketing.com'
        },
        requestedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        priority: 'low',
        status: 'pending',
        details: {
          agencySize: 'medium',
          monthlySpend: 100000
        }
      }
    ]

    // Filter by type if specified
    const filteredApprovals = type === 'all' 
      ? approvals 
      : approvals.filter(approval => approval.type === type)

    // Apply pagination
    const startIndex = parseInt(offset as string)
    const limitNum = parseInt(limit as string)
    const paginatedApprovals = filteredApprovals.slice(startIndex, startIndex + limitNum)

    res.status(200).json({
      success: true,
      data: paginatedApprovals,
      pagination: {
        total: filteredApprovals.length,
        limit: limitNum,
        offset: startIndex,
        hasMore: startIndex + limitNum < filteredApprovals.length
      }
    })
  } catch (error) {
    logger.error('Failed to get pending approvals:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve pending approvals'
    })
  }
}))

/**
 * @route POST /api/v1/admin/approvals/:id/approve
 * @desc Approve a pending request
 * @access Private (Admin role)
 */
router.post('/approvals/:id/approve', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params
  const { comments } = req.body

  try {
    // Mock approval processing - replace with actual implementation
    const approval = {
      id,
      status: 'approved',
      approvedAt: new Date().toISOString(),
      approvedBy: 'admin_user',
      comments: comments || 'Approved by admin'
    }

    res.status(200).json({
      success: true,
      data: approval,
      message: 'Request approved successfully'
    })
  } catch (error) {
    logger.error('Failed to approve request:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to approve request'
    })
  }
}))

/**
 * @route POST /api/v1/admin/approvals/:id/reject
 * @desc Reject a pending request
 * @access Private (Admin role)
 */
router.post('/approvals/:id/reject', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params
  const { reason } = req.body

  try {
    // Mock rejection processing - replace with actual implementation
    const approval = {
      id,
      status: 'rejected',
      rejectedAt: new Date().toISOString(),
      rejectedBy: 'admin_user',
      reason: reason || 'Rejected by admin'
    }

    res.status(200).json({
      success: true,
      data: approval,
      message: 'Request rejected successfully'
    })
  } catch (error) {
    logger.error('Failed to reject request:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to reject request'
    })
  }
}))

/**
 * @route GET /api/v1/admin/agencies
 * @desc Get all agencies for admin management
 * @access Private (Admin role)
 */
router.get('/agencies', asyncHandler(async (req: Request, res: Response) => {
  const { search = '', status = '', limit = '50', offset = '0' } = req.query

  try {
    // Mock agencies data - replace with actual implementation
    const agencies = [
      {
        id: '1',
        name: 'Digital Marketing Pro',
        owner: 'John Smith',
        status: 'active',
        memberCount: 12,
        campaignCount: 45,
        revenue: 125000,
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        email: 'admin@digitalmarketingpro.com',
        phone: '+1-555-0123',
        address: '123 Business St, New York, NY'
      },
      {
        id: '2',
        name: 'Creative Ads Agency',
        owner: 'Sarah Johnson',
        status: 'active',
        memberCount: 8,
        campaignCount: 32,
        revenue: 89000,
        createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
        email: 'contact@creativeads.com',
        phone: '+1-555-0456',
        address: '456 Creative Ave, Los Angeles, CA'
      },
      {
        id: '3',
        name: 'Growth Marketing Solutions',
        owner: 'Mike Davis',
        status: 'pending',
        memberCount: 15,
        campaignCount: 67,
        revenue: 198000,
        createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        email: 'info@growthmarketing.com',
        phone: '+1-555-0789',
        address: '789 Growth Blvd, Chicago, IL'
      },
      {
        id: '4',
        name: 'Social Media Experts',
        owner: 'Lisa Chen',
        status: 'suspended',
        memberCount: 6,
        campaignCount: 23,
        revenue: 45000,
        createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        email: 'hello@socialmediaexperts.com',
        phone: '+1-555-0321',
        address: '321 Social St, Miami, FL'
      },
      {
        id: '5',
        name: 'Performance Marketing Hub',
        owner: 'David Wilson',
        status: 'active',
        memberCount: 20,
        campaignCount: 89,
        revenue: 275000,
        createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
        email: 'team@performancehub.com',
        phone: '+1-555-0654',
        address: '654 Performance Dr, Austin, TX'
      }
    ]

    // Filter by search query if provided
    let filteredAgencies = agencies
    if (search) {
      const searchLower = search.toLowerCase()
      filteredAgencies = agencies.filter(agency => 
        agency.name.toLowerCase().includes(searchLower) ||
        agency.owner.toLowerCase().includes(searchLower) ||
        agency.email.toLowerCase().includes(searchLower)
      )
    }

    // Filter by status if provided
    if (status && status !== 'all') {
      filteredAgencies = filteredAgencies.filter(agency => agency.status === status)
    }

    // Apply pagination
    const startIndex = parseInt(offset as string)
    const limitNum = parseInt(limit as string)
    const paginatedAgencies = filteredAgencies.slice(startIndex, startIndex + limitNum)

    res.status(200).json({
      success: true,
      data: paginatedAgencies,
      pagination: {
        total: filteredAgencies.length,
        limit: limitNum,
        offset: startIndex,
        hasMore: startIndex + limitNum < filteredAgencies.length
      }
    })
  } catch (error) {
    logger.error('Failed to get agencies:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve agencies'
    })
  }
}))

/**
 * @route GET /api/v1/admin/analytics
 * @desc Get system-wide analytics for all agencies and mediabuyers
 * @access Private (Admin role)
 */
router.get('/analytics', asyncHandler(async (req: Request, res: Response) => {
  const { dateRange = 'last_30_days', platform = '', metric = 'spend' } = req.query

  try {
    logger.info(`Admin analytics request: dateRange=${dateRange}, platform=${platform}, metric=${metric}`)

    // Mock admin analytics data - system-wide performance across all agencies
    // Structured to match frontend AnalyticsData interface exactly
    const adminAnalytics = {
      overview: {
        totalSpend: 2450000,
        totalImpressions: 125000000,
        totalClicks: 3750000,
        totalConversions: 187500,
        averageCTR: 3.0,
        averageCPC: 0.65,
        averageCPM: 19.6, // Added missing property
        averageROAS: 2.0,
        trends: {
          spend: 15.2,
          impressions: 12.8,
          clicks: 14.5,
          conversions: 18.7,
          ctr: 3.5,
          cpc: -2.1
        }
      },
      timeSeriesData: [
        { date: '2024-01-01', spend: 75000, impressions: 3800000, clicks: 114000, conversions: 3750, ctr: 3.0, cpc: 0.66, cpm: 19.7, roas: 2.0 },
        { date: '2024-01-02', spend: 78000, impressions: 3900000, clicks: 117000, conversions: 3900, ctr: 3.0, cpc: 0.67, cpm: 20.0, roas: 2.0 },
        { date: '2024-01-03', spend: 82000, impressions: 4100000, clicks: 123000, conversions: 4100, ctr: 3.0, cpc: 0.67, cpm: 20.0, roas: 2.0 },
        { date: '2024-01-04', spend: 85000, impressions: 4250000, clicks: 127500, conversions: 4250, ctr: 3.0, cpc: 0.67, cpm: 20.0, roas: 2.0 },
        { date: '2024-01-05', spend: 88000, impressions: 4400000, clicks: 132000, conversions: 4400, ctr: 3.0, cpc: 0.67, cpm: 20.0, roas: 2.0 },
        { date: '2024-01-06', spend: 90000, impressions: 4500000, clicks: 135000, conversions: 4500, ctr: 3.0, cpc: 0.67, cpm: 20.0, roas: 2.0 },
        { date: '2024-01-07', spend: 92000, impressions: 4600000, clicks: 138000, conversions: 4600, ctr: 3.0, cpc: 0.67, cpm: 20.0, roas: 2.0 }
      ],
      platformData: [
        { platform: 'Facebook', spend: 980000, impressions: 50000000, clicks: 1500000, conversions: 75000, ctr: 3.0, cpc: 0.65, cpm: 19.6, roas: 2.0 },
        { platform: 'Google', spend: 735000, impressions: 37500000, clicks: 1125000, conversions: 56250, ctr: 3.0, cpc: 0.65, cpm: 19.6, roas: 2.2 },
        { platform: 'TikTok', spend: 490000, impressions: 25000000, clicks: 750000, conversions: 37500, ctr: 3.0, cpc: 0.65, cpm: 19.6, roas: 1.9 },
        { platform: 'Snapchat', spend: 245000, impressions: 12500000, clicks: 375000, conversions: 18750, ctr: 3.0, cpc: 0.65, cpm: 19.6, roas: 1.56 }
      ],
      campaignData: [
        { id: '1', name: 'Digital Marketing Pro - Q1 Campaign', spend: 450000, impressions: 22500000, clicks: 675000, conversions: 22500, ctr: 3.0, cpc: 0.67, cpm: 20.0, roas: 2.0, status: 'active' },
        { id: '2', name: 'Growth Solutions - Lead Gen', spend: 380000, impressions: 19000000, clicks: 570000, conversions: 19000, ctr: 3.0, cpc: 0.67, cpm: 20.0, roas: 2.2, status: 'active' },
        { id: '3', name: 'Performance Hub - Conversion Focus', spend: 320000, impressions: 16000000, clicks: 480000, conversions: 16000, ctr: 3.0, cpc: 0.67, cpm: 20.0, roas: 1.9, status: 'active' },
        { id: '4', name: 'Scale Media - Brand Awareness', spend: 290000, impressions: 14500000, clicks: 435000, conversions: 14500, ctr: 3.0, cpc: 0.67, cpm: 20.0, roas: 2.0, status: 'active' },
        { id: '5', name: 'Conversion Masters - ROI Max', spend: 250000, impressions: 12500000, clicks: 375000, conversions: 12500, ctr: 3.0, cpc: 0.67, cpm: 20.0, roas: 2.1, status: 'active' }
      ],
      audienceData: [
        { id: '1', name: 'High-Value Prospects', size: 2500000, spend: 735000, conversions: 36750, ctr: 3.2, conversionRate: 5.0 },
        { id: '2', name: 'Lookalike Audiences', size: 1800000, spend: 490000, conversions: 24500, ctr: 2.9, conversionRate: 4.8 },
        { id: '3', name: 'Retargeting Pool', size: 850000, spend: 245000, conversions: 14700, ctr: 3.5, conversionRate: 6.0 },
        { id: '4', name: 'Interest-Based Targeting', size: 3200000, spend: 980000, conversions: 49000, ctr: 2.8, conversionRate: 4.5 }
      ],
      keywordData: [
        { keyword: 'digital marketing services', impressions: 5000000, clicks: 150000, spend: 97500, conversions: 7500, ctr: 3.0, cpc: 0.65, conversionRate: 5.0 },
        { keyword: 'lead generation agency', impressions: 3500000, clicks: 105000, spend: 68250, conversions: 5250, ctr: 3.0, cpc: 0.65, conversionRate: 5.0 },
        { keyword: 'performance marketing', impressions: 4200000, clicks: 126000, spend: 81900, conversions: 6300, ctr: 3.0, cpc: 0.65, conversionRate: 5.0 },
        { keyword: 'conversion optimization', impressions: 2800000, clicks: 84000, spend: 54600, conversions: 4200, ctr: 3.0, cpc: 0.65, conversionRate: 5.0 }
      ],
      creativeData: [
        { id: '1', name: 'Video Ad - Success Stories', impressions: 15000000, clicks: 450000, spend: 292500, conversions: 22500, ctr: 3.0, conversionRate: 5.0 },
        { id: '2', name: 'Carousel - Service Showcase', impressions: 12000000, clicks: 360000, spend: 234000, conversions: 18000, ctr: 3.0, conversionRate: 5.0 },
        { id: '3', name: 'Static Image - ROI Focus', impressions: 10000000, clicks: 300000, spend: 195000, conversions: 15000, ctr: 3.0, conversionRate: 5.0 },
        { id: '4', name: 'Interactive - Calculator Tool', impressions: 8000000, clicks: 240000, spend: 156000, conversions: 12000, ctr: 3.0, conversionRate: 5.0 }
      ]
    }

    res.status(200).json({
      success: true,
      data: adminAnalytics,
      message: 'Admin analytics retrieved successfully'
    })
  } catch (error) {
    logger.error('Failed to get admin analytics:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve admin analytics'
    })
  }
}))

/**
 * @route GET /api/v1/admin/alerts
 * @desc Get system alerts for admin dashboard
 * @access Private (Admin role)
 */
router.get('/alerts', asyncHandler(async (req: Request, res: Response) => {
  try {
    // Get system alerts - in production this would come from monitoring system
    const alerts = [
      {
        id: '1',
        type: 'info' as const,
        title: 'System Status',
        message: 'All systems operational',
        timestamp: new Date().toISOString(),
        resolved: true
      },
      {
        id: '2',
        type: 'warning' as const,
        title: 'High Memory Usage',
        message: 'Server memory usage is above 80%',
        timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15 minutes ago
        resolved: false
      },
      {
        id: '3',
        type: 'success' as const,
        title: 'Backup Completed',
        message: 'Daily database backup completed successfully',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        resolved: true
      }
    ];

    res.status(200).json({
      success: true,
      data: {
        alerts: alerts,
        total: alerts.length,
        unresolved: alerts.filter(alert => !alert.resolved).length
      }
    });

  } catch (error) {
    logger.error('Failed to fetch system alerts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch system alerts'
    });
  }
}))

/**
 * @route GET /api/v1/admin/system/health
 * @desc Get system health metrics for admin users
 * @access Private (Admin role)
 */
router.get('/system/health', asyncHandler(async (req: Request, res: Response) => {
  try {
    // Get system health data
    const systemHealth = {
      status: 'healthy' as 'healthy' | 'warning' | 'critical',
      services: [
        { name: 'Database', status: 'healthy', responseTime: 45 },
        { name: 'Redis Cache', status: 'healthy', responseTime: 12 },
        { name: 'API Gateway', status: 'healthy', responseTime: 23 },
        { name: 'File Storage', status: 'healthy', responseTime: 67 },
        { name: 'Email Service', status: 'healthy', responseTime: 89 },
      ],
      metrics: {
        cpu: Math.round(Math.random() * 30 + 40), // Mock CPU usage between 40-70%
        memory: Math.round(Math.random() * 25 + 50), // Mock memory usage between 50-75%
        disk: Math.round(Math.random() * 20 + 60), // Mock disk usage between 60-80%
        network: Math.round(Math.random() * 10 + 15), // Mock network I/O between 15-25 MB/s
        uptime: Math.floor(process.uptime()),
        activeConnections: Math.round(Math.random() * 50 + 100), // Mock 100-150 connections
        requestsPerMinute: Math.round(Math.random() * 200 + 300), // Mock 300-500 requests/min
      },
      alerts: [
        // Mock alerts - in production these would come from monitoring system
        ...(Math.random() > 0.7 ? [{
          id: '1',
          type: 'warning',
          message: 'High memory usage detected on server-01',
          timestamp: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
          severity: 'medium'
        }] : []),
        ...(Math.random() > 0.8 ? [{
          id: '2',
          type: 'info',
          message: 'Database backup completed successfully',
          timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
          severity: 'low'
        }] : [])
      ],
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
}))

/**
 * @route GET /api/v1/admin/notifications
 * @desc Get all notifications for management
 * @access Private (Admin role)
 */
router.get('/notifications', asyncHandler(async (req: Request, res: Response) => {
  const { type, status, limit = '50', offset = '0' } = req.query

  try {
    // Mock notifications data - replace with actual implementation
    const notifications = [
      {
        id: '1',
        type: 'campaign',
        title: 'Campaign Performance Alert',
        message: 'Your campaign "Summer Sale 2024" has exceeded 80% of daily budget',
        priority: 'high',
        targetType: 'role',
        targetValue: 'agency',
        createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        status: 'sent',
        recipientCount: 25
      },
      {
        id: '2',
        type: 'system',
        title: 'System Maintenance Notice',
        message: 'Scheduled maintenance window: Tonight 2:00 AM - 4:00 AM EST',
        priority: 'medium',
        targetType: 'all',
        targetValue: 'all',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        status: 'sent',
        recipientCount: 150
      }
    ]

    // Apply filters
    let filteredNotifications = notifications
    if (type && type !== 'all') {
      filteredNotifications = filteredNotifications.filter(n => n.type === type)
    }
    if (status && status !== 'all') {
      filteredNotifications = filteredNotifications.filter(n => n.status === status)
    }

    // Apply pagination
    const startIndex = parseInt(offset as string)
    const limitNum = parseInt(limit as string)
    const paginatedNotifications = filteredNotifications.slice(startIndex, startIndex + limitNum)

    res.status(200).json({
      success: true,
      data: paginatedNotifications,
      pagination: {
        total: filteredNotifications.length,
        limit: limitNum,
        offset: startIndex,
        hasMore: startIndex + limitNum < filteredNotifications.length
      }
    })
  } catch (error) {
    logger.error('Failed to get notifications:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve notifications'
    })
  }
}))

/**
 * @route POST /api/v1/admin/notifications
 * @desc Send a new notification
 * @access Private (Admin role)
 */
router.post('/notifications', asyncHandler(async (req: Request, res: Response) => {
  try {
    const { type, title, message, priority, targetType, targetValue } = req.body

    // Mock notification sending - replace with actual implementation
    const notification = {
      id: Date.now().toString(),
      type,
      title,
      message,
      priority,
      targetType,
      targetValue,
      createdAt: new Date().toISOString(),
      status: 'sent',
      recipientCount: targetType === 'all' ? 150 : 25
    }

    res.status(201).json({
      success: true,
      data: notification,
      message: 'Notification sent successfully'
    })
  } catch (error) {
    logger.error('Failed to send notification:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to send notification'
    })
  }
}))

/**
 * @route GET /api/v1/admin/notifications/templates
 * @desc Get notification templates
 * @access Private (Admin role)
 */
router.get('/notifications/templates', asyncHandler(async (req: Request, res: Response) => {
  try {
    // Mock templates data - replace with actual implementation
    const templates = [
      {
        id: '1',
        name: 'Campaign Performance Alert',
        type: 'campaign',
        title: 'Campaign Performance Update',
        message: 'Your campaign {{campaignName}} has {{status}}',
        priority: 'medium',
        isActive: true,
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: '2',
        name: 'System Maintenance Notice',
        type: 'system',
        title: 'Scheduled Maintenance',
        message: 'System maintenance scheduled for {{date}} from {{startTime}} to {{endTime}}',
        priority: 'high',
        isActive: true,
        createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
      }
    ]

    res.status(200).json({
      success: true,
      data: templates
    })
  } catch (error) {
    logger.error('Failed to get notification templates:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve notification templates'
    })
  }
}))

/**
 * @route POST /api/v1/admin/notifications/templates
 * @desc Create a new notification template
 * @access Private (Admin role)
 */
router.post('/notifications/templates', asyncHandler(async (req: Request, res: Response) => {
  try {
    const { name, type, title, message, priority } = req.body

    // Mock template creation - replace with actual implementation
    const template = {
      id: Date.now().toString(),
      name,
      type,
      title,
      message,
      priority,
      isActive: true,
      createdAt: new Date().toISOString()
    }

    res.status(201).json({
      success: true,
      data: template,
      message: 'Template created successfully'
    })
  } catch (error) {
    logger.error('Failed to create notification template:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create notification template'
    })
  }
}))

/**
 * @route PUT /api/v1/admin/notifications/templates/:id
 * @desc Update a notification template
 * @access Private (Admin role)
 */
router.put('/notifications/templates/:id', asyncHandler(async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const { name, type, title, message, priority, isActive } = req.body

    // Mock template update - replace with actual implementation
    const template = {
      id,
      name,
      type,
      title,
      message,
      priority,
      isActive,
      updatedAt: new Date().toISOString()
    }

    res.status(200).json({
      success: true,
      data: template,
      message: 'Template updated successfully'
    })
  } catch (error) {
    logger.error('Failed to update notification template:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update notification template'
    })
  }
}))

/**
 * @route DELETE /api/v1/admin/notifications/templates/:id
 * @desc Delete a notification template
 * @access Private (Admin role)
 */
router.delete('/notifications/templates/:id', asyncHandler(async (req: Request, res: Response) => {
  try {
    const { id } = req.params

    // Mock template deletion - replace with actual implementation
    res.status(200).json({
      success: true,
      message: 'Template deleted successfully'
    })
  } catch (error) {
    logger.error('Failed to delete notification template:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete notification template'
    })
  }
}))

/**
 * @route GET /api/v1/admin/help
 * @desc Get help center articles and support documentation
 * @access Private (Admin role)
 */
router.get('/help', asyncHandler(async (req: Request, res: Response) => {
  const { search = '', category = 'all', limit = '20', offset = '0' } = req.query

  try {
    // Mock help articles data - replace with actual implementation
    const allArticles = [
      {
        id: '1',
        title: 'Getting Started with AdSellers Admin Panel',
        category: 'getting-started',
        content: 'Complete guide to navigating the admin dashboard and managing users...',
        excerpt: 'Learn how to use the admin panel effectively',
        tags: ['admin', 'dashboard', 'getting-started'],
        author: 'AdSellers Support Team',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-15T10:30:00Z',
        views: 1250,
        helpful: 45,
        notHelpful: 3
      },
      {
        id: '2',
        title: 'User Management Best Practices',
        category: 'user-management',
        content: 'Guidelines for creating, managing, and organizing user accounts...',
        excerpt: 'Best practices for managing user accounts and permissions',
        tags: ['users', 'permissions', 'management'],
        author: 'AdSellers Support Team',
        createdAt: '2024-01-02T00:00:00Z',
        updatedAt: '2024-01-16T14:20:00Z',
        views: 890,
        helpful: 32,
        notHelpful: 2
      },
      {
        id: '3',
        title: 'Campaign Approval Workflow',
        category: 'campaigns',
        content: 'Understanding the campaign approval process and admin responsibilities...',
        excerpt: 'How to review and approve campaigns efficiently',
        tags: ['campaigns', 'approval', 'workflow'],
        author: 'AdSellers Support Team',
        createdAt: '2024-01-03T00:00:00Z',
        updatedAt: '2024-01-17T09:15:00Z',
        views: 675,
        helpful: 28,
        notHelpful: 1
      },
      {
        id: '4',
        title: 'System Configuration Guide',
        category: 'system',
        content: 'How to configure system settings, integrations, and feature flags...',
        excerpt: 'Complete guide to system configuration options',
        tags: ['system', 'configuration', 'settings'],
        author: 'AdSellers Support Team',
        createdAt: '2024-01-04T00:00:00Z',
        updatedAt: '2024-01-18T16:45:00Z',
        views: 543,
        helpful: 25,
        notHelpful: 0
      },
      {
        id: '5',
        title: 'Analytics and Reporting',
        category: 'analytics',
        content: 'Understanding admin analytics, generating reports, and data insights...',
        excerpt: 'Master the analytics dashboard and reporting features',
        tags: ['analytics', 'reports', 'data'],
        author: 'AdSellers Support Team',
        createdAt: '2024-01-05T00:00:00Z',
        updatedAt: '2024-01-19T11:30:00Z',
        views: 432,
        helpful: 19,
        notHelpful: 1
      }
    ]

    // Filter by search query
    let filteredArticles = allArticles
    if (search) {
      const searchLower = search.toString().toLowerCase()
      filteredArticles = allArticles.filter(article =>
        article.title.toLowerCase().includes(searchLower) ||
        article.content.toLowerCase().includes(searchLower) ||
        article.tags.some(tag => tag.toLowerCase().includes(searchLower))
      )
    }

    // Filter by category
    if (category && category !== 'all') {
      filteredArticles = filteredArticles.filter(article => article.category === category)
    }

    // Apply pagination
    const startIndex = parseInt(offset as string)
    const limitNum = parseInt(limit as string)
    const paginatedArticles = filteredArticles.slice(startIndex, startIndex + limitNum)

    // Get available categories
    const categories = [
      { id: 'all', name: 'All Categories', count: allArticles.length },
      { id: 'getting-started', name: 'Getting Started', count: allArticles.filter(a => a.category === 'getting-started').length },
      { id: 'user-management', name: 'User Management', count: allArticles.filter(a => a.category === 'user-management').length },
      { id: 'campaigns', name: 'Campaigns', count: allArticles.filter(a => a.category === 'campaigns').length },
      { id: 'system', name: 'System', count: allArticles.filter(a => a.category === 'system').length },
      { id: 'analytics', name: 'Analytics', count: allArticles.filter(a => a.category === 'analytics').length }
    ]

    res.status(200).json({
      success: true,
      data: {
        articles: paginatedArticles,
        categories,
        pagination: {
          total: filteredArticles.length,
          limit: limitNum,
          offset: startIndex,
          hasMore: startIndex + limitNum < filteredArticles.length
        }
      }
    })
  } catch (error) {
    logger.error('Failed to get help articles:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve help articles'
    })
  }
}))

/**
 * @route GET /api/v1/admin/contact
 * @desc Get contact information and support channels
 * @access Private (Admin role)
 */
router.get('/contact', asyncHandler(async (req: Request, res: Response) => {
  try {
    // Mock contact information - replace with actual implementation
    const contactInfo = {
      supportChannels: [
        {
          id: '1',
          type: 'email',
          name: 'Email Support',
          value: 'admin-support@adsellers.com',
          description: 'For general admin inquiries and technical support',
          availability: '24/7',
          responseTime: '2-4 hours',
          priority: 'high'
        },
        {
          id: '2',
          type: 'phone',
          name: 'Phone Support',
          value: '+1-800-ADSELL',
          description: 'For urgent issues and immediate assistance',
          availability: 'Mon-Fri 9AM-6PM EST',
          responseTime: 'Immediate',
          priority: 'urgent'
        },
        {
          id: '3',
          type: 'chat',
          name: 'Live Chat',
          value: 'Available in dashboard',
          description: 'Real-time chat support for quick questions',
          availability: 'Mon-Fri 9AM-6PM EST',
          responseTime: '< 5 minutes',
          priority: 'medium'
        },
        {
          id: '4',
          type: 'slack',
          name: 'Slack Channel',
          value: '#admin-support',
          description: 'Internal admin support channel',
          availability: '24/7',
          responseTime: '1-2 hours',
          priority: 'medium'
        }
      ],
      emergencyContacts: [
        {
          id: '1',
          name: 'System Administrator',
          role: 'Technical Issues',
          email: 'sysadmin@adsellers.com',
          phone: '+1-800-TECH-911',
          availability: '24/7'
        },
        {
          id: '2',
          name: 'Security Team',
          role: 'Security Incidents',
          email: 'security@adsellers.com',
          phone: '+1-800-SEC-HELP',
          availability: '24/7'
        }
      ],
      escalationProcedure: {
        level1: 'Contact regular support channels',
        level2: 'Escalate to team lead via Slack',
        level3: 'Contact emergency contacts',
        level4: 'Page on-call engineer'
      },
      supportHours: {
        regular: 'Monday-Friday 9:00 AM - 6:00 PM EST',
        emergency: '24/7 for critical issues',
        holidays: 'Limited support on major holidays'
      }
    }

    res.status(200).json({
      success: true,
      data: contactInfo
    })
  } catch (error) {
    logger.error('Failed to get contact information:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve contact information'
    })
  }
}))

/**
 * @route GET /api/v1/admin/bugs
 * @desc Get bug reports and issue tracking
 * @access Private (Admin role)
 */
router.get('/bugs', asyncHandler(async (req: Request, res: Response) => {
  const { 
    status = 'all', 
    priority = 'all', 
    category = 'all',
    search = '',
    limit = '20', 
    offset = '0' 
  } = req.query

  try {
    // Mock bug reports data - replace with actual implementation
    const allBugs = [
      {
        id: 'BUG-001',
        title: 'Dashboard loading performance issue',
        description: 'Admin dashboard takes too long to load when there are many users',
        category: 'performance',
        priority: 'high',
        status: 'open',
        severity: 'medium',
        reportedBy: {
          id: 'admin_123',
          name: 'John Admin',
          email: 'john.admin@adsellers.com'
        },
        assignedTo: {
          id: 'dev_456',
          name: 'Sarah Developer',
          email: 'sarah.dev@adsellers.com'
        },
        createdAt: '2024-01-15T10:30:00Z',
        updatedAt: '2024-01-16T14:20:00Z',
        tags: ['dashboard', 'performance', 'loading'],
        reproductionSteps: [
          'Login as admin',
          'Navigate to dashboard',
          'Observe loading time > 5 seconds'
        ],
        environment: 'Production',
        browser: 'Chrome 120',
        attachments: []
      },
      {
        id: 'BUG-002',
        title: 'User search filter not working correctly',
        description: 'Search filter in user management returns incorrect results',
        category: 'functionality',
        priority: 'medium',
        status: 'in-progress',
        severity: 'low',
        reportedBy: {
          id: 'admin_789',
          name: 'Mike Admin',
          email: 'mike.admin@adsellers.com'
        },
        assignedTo: {
          id: 'dev_321',
          name: 'Alex Developer',
          email: 'alex.dev@adsellers.com'
        },
        createdAt: '2024-01-14T09:15:00Z',
        updatedAt: '2024-01-17T11:45:00Z',
        tags: ['search', 'users', 'filter'],
        reproductionSteps: [
          'Go to user management',
          'Enter search term',
          'Results do not match search criteria'
        ],
        environment: 'Production',
        browser: 'Firefox 121',
        attachments: ['screenshot-1.png']
      },
      {
        id: 'BUG-003',
        title: 'Campaign approval notification not sent',
        description: 'Email notifications for campaign approvals are not being sent to users',
        category: 'notifications',
        priority: 'high',
        status: 'resolved',
        severity: 'high',
        reportedBy: {
          id: 'admin_456',
          name: 'Lisa Admin',
          email: 'lisa.admin@adsellers.com'
        },
        assignedTo: {
          id: 'dev_654',
          name: 'Tom Developer',
          email: 'tom.dev@adsellers.com'
        },
        createdAt: '2024-01-12T16:20:00Z',
        updatedAt: '2024-01-16T10:30:00Z',
        resolvedAt: '2024-01-16T10:30:00Z',
        tags: ['notifications', 'email', 'campaigns'],
        reproductionSteps: [
          'Approve a campaign',
          'Check if notification email is sent',
          'Email is not received'
        ],
        environment: 'Production',
        browser: 'N/A',
        attachments: ['email-logs.txt'],
        resolution: 'Fixed email service configuration issue'
      },
      {
        id: 'BUG-004',
        title: 'Export functionality crashes with large datasets',
        description: 'Analytics export fails when trying to export more than 10,000 records',
        category: 'export',
        priority: 'medium',
        status: 'open',
        severity: 'medium',
        reportedBy: {
          id: 'admin_987',
          name: 'Emma Admin',
          email: 'emma.admin@adsellers.com'
        },
        assignedTo: null,
        createdAt: '2024-01-16T13:45:00Z',
        updatedAt: '2024-01-16T13:45:00Z',
        tags: ['export', 'analytics', 'performance'],
        reproductionSteps: [
          'Go to analytics page',
          'Select large date range',
          'Click export',
          'Export fails with timeout error'
        ],
        environment: 'Production',
        browser: 'Chrome 120',
        attachments: ['error-log.txt']
      }
    ]

    // Apply filters
    let filteredBugs = allBugs

    // Search filter
    if (search) {
      const searchLower = search.toString().toLowerCase()
      filteredBugs = filteredBugs.filter(bug =>
        bug.title.toLowerCase().includes(searchLower) ||
        bug.description.toLowerCase().includes(searchLower) ||
        bug.tags.some(tag => tag.toLowerCase().includes(searchLower))
      )
    }

    // Status filter
    if (status && status !== 'all') {
      filteredBugs = filteredBugs.filter(bug => bug.status === status)
    }

    // Priority filter
    if (priority && priority !== 'all') {
      filteredBugs = filteredBugs.filter(bug => bug.priority === priority)
    }

    // Category filter
    if (category && category !== 'all') {
      filteredBugs = filteredBugs.filter(bug => bug.category === category)
    }

    // Apply pagination
    const startIndex = parseInt(offset as string)
    const limitNum = parseInt(limit as string)
    const paginatedBugs = filteredBugs.slice(startIndex, startIndex + limitNum)

    // Get filter options
    const filterOptions = {
      statuses: [
        { id: 'all', name: 'All Statuses', count: allBugs.length },
        { id: 'open', name: 'Open', count: allBugs.filter(b => b.status === 'open').length },
        { id: 'in-progress', name: 'In Progress', count: allBugs.filter(b => b.status === 'in-progress').length },
        { id: 'resolved', name: 'Resolved', count: allBugs.filter(b => b.status === 'resolved').length },
        { id: 'closed', name: 'Closed', count: allBugs.filter(b => b.status === 'closed').length }
      ],
      priorities: [
        { id: 'all', name: 'All Priorities', count: allBugs.length },
        { id: 'low', name: 'Low', count: allBugs.filter(b => b.priority === 'low').length },
        { id: 'medium', name: 'Medium', count: allBugs.filter(b => b.priority === 'medium').length },
        { id: 'high', name: 'High', count: allBugs.filter(b => b.priority === 'high').length },
        { id: 'critical', name: 'Critical', count: allBugs.filter(b => b.priority === 'critical').length }
      ],
      categories: [
        { id: 'all', name: 'All Categories', count: allBugs.length },
        { id: 'functionality', name: 'Functionality', count: allBugs.filter(b => b.category === 'functionality').length },
        { id: 'performance', name: 'Performance', count: allBugs.filter(b => b.category === 'performance').length },
        { id: 'notifications', name: 'Notifications', count: allBugs.filter(b => b.category === 'notifications').length },
        { id: 'export', name: 'Export', count: allBugs.filter(b => b.category === 'export').length },
        { id: 'ui', name: 'User Interface', count: allBugs.filter(b => b.category === 'ui').length }
      ]
    }

    res.status(200).json({
      success: true,
      data: {
        bugs: paginatedBugs,
        filterOptions,
        pagination: {
          total: filteredBugs.length,
          limit: limitNum,
          offset: startIndex,
          hasMore: startIndex + limitNum < filteredBugs.length
        }
      }
    })
  } catch (error) {
    logger.error('Failed to get bug reports:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve bug reports'
    })
  }
}))

/**
 * @route POST /api/v1/admin/bugs
 * @desc Create a new bug report
 * @access Private (Admin role)
 */
router.post('/bugs', asyncHandler(async (req: Request, res: Response) => {
  try {
    const {
      title,
      description,
      category,
      priority,
      severity,
      reproductionSteps,
      environment,
      browser,
      tags
    } = req.body

    // Mock bug creation - replace with actual implementation
    const newBug = {
      id: `BUG-${Date.now()}`,
      title,
      description,
      category,
      priority,
      severity,
      status: 'open',
      reportedBy: {
        id: 'current_admin',
        name: 'Current Admin',
        email: 'current.admin@adsellers.com'
      },
      assignedTo: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      reproductionSteps: reproductionSteps || [],
      environment: environment || 'Unknown',
      browser: browser || 'Unknown',
      tags: tags || [],
      attachments: []
    }

    res.status(201).json({
      success: true,
      data: newBug,
      message: 'Bug report created successfully'
    })
  } catch (error) {
    logger.error('Failed to create bug report:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create bug report'
    })
  }
}))

export default router
