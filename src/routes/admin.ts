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
    const managers = await AdminService.getManagers()
    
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
    const users = await AdminService.getUsersDirectory({
      role: role as string,
      search: search as string,
      limit: limit ? parseInt(limit as string) : undefined,
      offset: offset ? parseInt(offset as string) : undefined
    })
    
    res.status(200).json({
      success: true,
      data: users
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
 * @route POST /api/v1/admin/users
 * @desc Create a new user
 * @access Private (Admin role)
 */
router.post('/users', asyncHandler(async (req: Request, res: Response) => {
  try {
    const user = await AdminService.createUser(req.body)
    
    res.status(201).json({
      success: true,
      data: user,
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
    const clients = await AdminService.getAllClients()
    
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
    const config = await AdminService.getSystemConfig()
    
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
    const config = await AdminService.updateSystemConfig(req.body)
    
    res.status(200).json({
      success: true,
      data: config,
      message: 'System configuration updated successfully'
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
    const results = await AdminService.testIntegrations(req.body)
    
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
    const audiences = await AdminService.getCustomAudiences()
    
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
    const campaign = await AdminService.createCampaign(req.body)
    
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

export default router
