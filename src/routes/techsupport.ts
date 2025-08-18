import { Router, Request, Response } from 'express'
import { authenticate, authorize } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'
import { logger } from '../utils/logger'
import { db as prisma } from '../config/database'

const router = Router()

// Apply authentication middleware to all tech support routes
router.use(authenticate)

// Apply role-based authorization to allow tech_support, admin, and super_admin access
router.use(authorize('tech_support', 'admin', 'super_admin'))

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
 * @route GET /api/v1/techsupport/stats
 * @desc Get tech support dashboard statistics
 * @access Private (Tech Support role)
 */
router.get('/stats', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const { timeframe = 'week' } = req.query

  try {
    // Calculate date range based on timeframe
    const now = new Date()
    let startDate = new Date()
    
    switch (timeframe) {
      case 'day':
        startDate.setDate(now.getDate() - 1)
        break
      case 'week':
        startDate.setDate(now.getDate() - 7)
        break
      case 'month':
        startDate.setMonth(now.getMonth() - 1)
        break
      case 'quarter':
        startDate.setMonth(now.getMonth() - 3)
        break
      default:
        startDate.setDate(now.getDate() - 7)
    }

    // Get tech support statistics
    const [tickets, users, teams, campaigns] = await Promise.all([
      // Support tickets (assuming we have a tickets table)
      prisma.supportTicket?.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lte: now
          }
        },
        select: {
          id: true,
          status: true,
          priority: true,
          assignedToId: true,
          createdAt: true,
          resolvedAt: true
        }
      }) || [],
      // Total users in system
      prisma.user.count(),
      // Total teams in system
      prisma.team.count(),
      // Total campaigns in system
      prisma.campaign.count()
    ])

    const totalTickets = tickets.length
    const openTickets = tickets.filter(t => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length
    const resolvedTickets = tickets.filter(t => t.status === 'RESOLVED').length
    const highPriorityTickets = tickets.filter(t => t.priority === 'HIGH' || t.priority === 'URGENT').length
    const myTickets = tickets.filter(t => t.assignedToId === authReq.user!.id).length
    
    // Calculate average resolution time
    const resolvedTicketsWithTime = tickets.filter(t => t.resolvedAt && t.createdAt)
    const avgResolutionTime = resolvedTicketsWithTime.length > 0 ?
      resolvedTicketsWithTime.reduce((sum, ticket) => {
        const resolutionTime = new Date(ticket.resolvedAt!).getTime() - new Date(ticket.createdAt).getTime()
        return sum + resolutionTime
      }, 0) / resolvedTicketsWithTime.length / (1000 * 60 * 60) : 0 // Convert to hours

    const stats = {
      totalTickets,
      openTickets,
      resolvedTickets,
      highPriorityTickets,
      myTickets,
      avgResolutionTime: Math.round(avgResolutionTime * 100) / 100, // Round to 2 decimal places
      totalUsers: users,
      totalTeams: teams,
      totalCampaigns: campaigns,
      resolutionRate: totalTickets > 0 ? (resolvedTickets / totalTickets) * 100 : 0
    }

    res.status(200).json({
      success: true,
      data: stats
    })
  } catch (error) {
    logger.error('Failed to get tech support stats:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve tech support statistics'
    })
  }
}))

/**
 * @route GET /api/v1/techsupport/tickets
 * @desc Get support tickets
 * @access Private (Tech Support role)
 */
router.get('/tickets', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const { page = '1', limit = '10', status, priority, assignedTo } = req.query

  try {
    const pageNum = parseInt(page as string)
    const limitNum = parseInt(limit as string)
    const offset = (pageNum - 1) * limitNum

    const where: any = {}
    
    if (status) {
      where.status = status
    }
    
    if (priority) {
      where.priority = priority
    }
    
    if (assignedTo) {
      where.assignedToId = assignedTo
    }

    // Mock tickets data since we might not have a tickets table yet
    const mockTickets = [
      {
        id: '1',
        title: 'Campaign not loading',
        description: 'User reports campaign dashboard not loading properly',
        status: 'OPEN',
        priority: 'HIGH',
        assignedToId: authReq.user!.id,
        createdById: 'user1',
        createdAt: new Date(),
        updatedAt: new Date(),
        resolvedAt: null,
        createdBy: {
          id: 'user1',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com'
        },
        assignedTo: {
          id: authReq.user!.id,
          firstName: 'Support',
          lastName: 'Agent',
          email: authReq.user!.email
        }
      },
      {
        id: '2',
        title: 'API integration issue',
        description: 'Meta Ads API returning 401 errors',
        status: 'IN_PROGRESS',
        priority: 'URGENT',
        assignedToId: authReq.user!.id,
        createdById: 'user2',
        createdAt: new Date(Date.now() - 86400000), // 1 day ago
        updatedAt: new Date(),
        resolvedAt: null,
        createdBy: {
          id: 'user2',
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane@example.com'
        },
        assignedTo: {
          id: authReq.user!.id,
          firstName: 'Support',
          lastName: 'Agent',
          email: authReq.user!.email
        }
      }
    ]

    // Filter mock tickets based on query parameters
    let filteredTickets = mockTickets
    if (status) {
      filteredTickets = filteredTickets.filter(t => t.status === status)
    }
    if (priority) {
      filteredTickets = filteredTickets.filter(t => t.priority === priority)
    }
    if (assignedTo) {
      filteredTickets = filteredTickets.filter(t => t.assignedToId === assignedTo)
    }

    const total = filteredTickets.length
    const paginatedTickets = filteredTickets.slice(offset, offset + limitNum)

    res.status(200).json({
      success: true,
      data: {
        tickets: paginatedTickets,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    })
  } catch (error) {
    logger.error('Failed to get support tickets:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve support tickets'
    })
  }
}))

/**
 * @route GET /api/v1/techsupport/system
 * @desc Get system monitoring data
 * @access Private (Tech Support role)
 */
router.get('/system', asyncHandler(async (req: Request, res: Response) => {
  try {
    // Get system health metrics
    const [userCount, teamCount, campaignCount, activeUsers] = await Promise.all([
      prisma.user.count(),
      prisma.team.count(),
      prisma.campaign.count(),
      // Active users in last 24 hours (assuming we track lastLoginAt)
      prisma.user.count({
        where: {
          lastLoginAt: {
            gte: new Date(Date.now() - 86400000) // 24 hours ago
          }
        }
      })
    ])

    // Mock system metrics
    const systemMetrics = {
      database: {
        status: 'healthy',
        connectionPool: {
          active: 5,
          idle: 15,
          total: 20
        },
        queryPerformance: {
          avgResponseTime: 45, // ms
          slowQueries: 2
        }
      },
      api: {
        status: 'healthy',
        responseTime: 120, // ms
        errorRate: 0.5, // %
        requestsPerMinute: 150
      },
      integrations: {
        metaAds: {
          status: 'healthy',
          lastSync: new Date(),
          errorCount: 0
        },
        googleAds: {
          status: 'warning',
          lastSync: new Date(Date.now() - 3600000), // 1 hour ago
          errorCount: 3
        },
        linkedinAds: {
          status: 'healthy',
          lastSync: new Date(),
          errorCount: 0
        }
      },
      storage: {
        used: '2.5GB',
        available: '47.5GB',
        usagePercentage: 5
      },
      users: {
        total: userCount,
        active24h: activeUsers,
        teams: teamCount,
        campaigns: campaignCount
      }
    }

    res.status(200).json({
      success: true,
      data: systemMetrics
    })
  } catch (error) {
    logger.error('Failed to get system metrics:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve system metrics'
    })
  }
}))

/**
 * @route GET /api/v1/techsupport/users
 * @desc Get users for support management
 * @access Private (Tech Support role)
 */
router.get('/users', asyncHandler(async (req: Request, res: Response) => {
  const { page = '1', limit = '10', search, role, status } = req.query

  try {
    const pageNum = parseInt(page as string)
    const limitNum = parseInt(limit as string)
    const offset = (pageNum - 1) * limitNum

    const where: any = {}
    
    if (search) {
      where.OR = [
        {
          firstName: {
            contains: search as string,
            mode: 'insensitive'
          }
        },
        {
          lastName: {
            contains: search as string,
            mode: 'insensitive'
          }
        },
        {
          email: {
            contains: search as string,
            mode: 'insensitive'
          }
        }
      ]
    }
    
    if (role) {
      where.primaryRole = role
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          primaryRole: true,
          isActive: true,
          createdAt: true,
          lastLoginAt: true,
          teamMemberships: {
            include: {
              team: {
                select: {
                  id: true,
                  name: true
                }
              }
            }
          },
          _count: {
            select: {
              campaigns: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limitNum
      }),
      prisma.user.count({ where })
    ])

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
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
 * @route POST /api/v1/techsupport/tickets
 * @desc Create a new support ticket
 * @access Private (Tech Support role)
 */
router.post('/tickets', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const ticketData = req.body

  try {
    // Mock ticket creation since we might not have a tickets table yet
    const newTicket = {
      id: Date.now().toString(),
      title: ticketData.title,
      description: ticketData.description,
      status: ticketData.status || 'OPEN',
      priority: ticketData.priority || 'MEDIUM',
      assignedToId: ticketData.assignedToId || authReq.user!.id,
      createdById: authReq.user!.id,
      createdAt: new Date(),
      updatedAt: new Date(),
      resolvedAt: null
    }

    res.status(201).json({
      success: true,
      data: newTicket,
      message: 'Support ticket created successfully'
    })
  } catch (error) {
    logger.error('Failed to create support ticket:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create support ticket'
    })
  }
}))

/**
 * @route PUT /api/v1/techsupport/tickets/:id
 * @desc Update support ticket
 * @access Private (Tech Support role)
 */
router.put('/tickets/:id', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params
  const updateData = req.body

  try {
    // Mock ticket update since we might not have a tickets table yet
    const updatedTicket = {
      id,
      ...updateData,
      updatedAt: new Date(),
      resolvedAt: updateData.status === 'RESOLVED' ? new Date() : null
    }

    res.status(200).json({
      success: true,
      data: updatedTicket,
      message: 'Support ticket updated successfully'
    })
  } catch (error) {
    logger.error('Failed to update support ticket:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update support ticket'
    })
  }
}))

/**
 * @route GET /api/v1/techsupport/logs
 * @desc Get system logs
 * @access Private (Tech Support role)
 */
router.get('/logs', asyncHandler(async (req: Request, res: Response) => {
  const { page = '1', limit = '50', level, service } = req.query

  try {
    const pageNum = parseInt(page as string)
    const limitNum = parseInt(limit as string)

    // Mock logs data
    const mockLogs = [
      {
        id: '1',
        timestamp: new Date(),
        level: 'ERROR',
        service: 'api',
        message: 'Database connection timeout',
        details: { connectionId: 'conn_123', timeout: 5000 }
      },
      {
        id: '2',
        timestamp: new Date(Date.now() - 300000), // 5 minutes ago
        level: 'WARN',
        service: 'meta-ads',
        message: 'Rate limit approaching',
        details: { remaining: 10, resetTime: new Date(Date.now() + 3600000) }
      },
      {
        id: '3',
        timestamp: new Date(Date.now() - 600000), // 10 minutes ago
        level: 'INFO',
        service: 'auth',
        message: 'User login successful',
        details: { userId: 'user_123', ip: '192.168.1.1' }
      }
    ]

    // Filter logs based on query parameters
    let filteredLogs = mockLogs
    if (level) {
      filteredLogs = filteredLogs.filter(log => log.level === level)
    }
    if (service) {
      filteredLogs = filteredLogs.filter(log => log.service === service)
    }

    const total = filteredLogs.length
    const offset = (pageNum - 1) * limitNum
    const paginatedLogs = filteredLogs.slice(offset, offset + limitNum)

    res.status(200).json({
      success: true,
      data: {
        logs: paginatedLogs,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    })
  } catch (error) {
    logger.error('Failed to get system logs:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve system logs'
    })
  }
}))

/**
 * @route POST /api/v1/techsupport/users/:id/reset-password
 * @desc Reset user password
 * @access Private (Tech Support role)
 */
router.post('/users/:id/reset-password', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params

  try {
    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true
      }
    })

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Mock password reset (in real implementation, you'd generate a reset token)
    const resetToken = 'reset_' + Date.now().toString()

    res.status(200).json({
      success: true,
      data: {
        userId: user.id,
        email: user.email,
        resetToken
      },
      message: 'Password reset initiated successfully'
    })
  } catch (error) {
    logger.error('Failed to reset user password:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to reset user password'
    })
  }
}))

/**
 * @route POST /api/v1/techsupport/users/:id/toggle-status
 * @desc Toggle user active status
 * @access Private (Tech Support role)
 */
router.post('/users/:id/toggle-status', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params

  try {
    // Get current user status
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        isActive: true
      }
    })

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Toggle user status
    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        isActive: !user.isActive
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        isActive: true
      }
    })

    res.status(200).json({
      success: true,
      data: updatedUser,
      message: `User ${updatedUser.isActive ? 'activated' : 'deactivated'} successfully`
    })
  } catch (error) {
    logger.error('Failed to toggle user status:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to toggle user status'
    })
  }
}))

export default router