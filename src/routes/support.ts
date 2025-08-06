import { Router, Request, Response } from 'express'
import { authenticate } from '../middleware/auth'
import { asyncHandler } from '../middleware/errorHandler'
import SupportService from '../services/SupportService'
import { logger } from '../utils/logger'

const router = Router()

// Apply authentication middleware to all support routes
router.use(authenticate)

interface AuthenticatedRequest extends Request {
  user?: {
    id: string
    email: string
    primaryRole: string
    teamId?: string
  }
}

/**
 * @route GET /api/v1/support/metrics
 * @desc Get support metrics for TechSupport dashboard
 * @access Private (TechSupport role)
 */
router.get('/metrics', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const { timeframe = 'week', teamId } = req.query

  try {
    const metrics = await SupportService.getSupportMetrics(
      timeframe as string,
      (teamId as string) || authReq.user?.teamId
    )

    res.status(200).json({
      success: true,
      data: metrics
    })
  } catch (error) {
    logger.error('Failed to get support metrics:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve support metrics'
    })
  }
}))

/**
 * @route GET /api/v1/support/tickets/metrics
 * @desc Get ticket metrics for TechSupport dashboard
 * @access Private (TechSupport role)
 */
router.get('/tickets/metrics', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const { timeframe = 'week', teamId } = req.query

  try {
    const metrics = await SupportService.getTicketMetrics(
      timeframe as string,
      (teamId as string) || authReq.user?.teamId
    )

    res.status(200).json({
      success: true,
      data: metrics
    })
  } catch (error) {
    logger.error('Failed to get ticket metrics:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve ticket metrics'
    })
  }
}))

/**
 * @route GET /api/v1/support/team/performance
 * @desc Get team performance metrics for TechSupport dashboard
 * @access Private (TechSupport role)
 */
router.get('/team/performance', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const { timeframe = 'week', teamId } = req.query

  try {
    const performance = await SupportService.getTeamPerformance(
      timeframe as string,
      (teamId as string) || authReq.user?.teamId
    )

    res.status(200).json({
      success: true,
      data: performance
    })
  } catch (error) {
    logger.error('Failed to get team performance:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve team performance'
    })
  }
}))

/**
 * @route GET /api/v1/support/sla/metrics
 * @desc Get SLA metrics for TechSupport dashboard
 * @access Private (TechSupport role)
 */
router.get('/sla/metrics', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const { timeframe = 'week', teamId } = req.query

  try {
    const slaMetrics = await SupportService.getSLAMetrics(
      timeframe as string,
      (teamId as string) || authReq.user?.teamId
    )

    res.status(200).json({
      success: true,
      data: slaMetrics
    })
  } catch (error) {
    logger.error('Failed to get SLA metrics:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve SLA metrics'
    })
  }
}))

/**
 * @route GET /api/v1/support/channels/metrics
 * @desc Get channel metrics for TechSupport dashboard
 * @access Private (TechSupport role)
 */
router.get('/channels/metrics', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest
  const { timeframe = 'week', teamId } = req.query

  try {
    const channelMetrics = await SupportService.getChannelMetrics(
      timeframe as string,
      (teamId as string) || authReq.user?.teamId
    )

    res.status(200).json({
      success: true,
      data: channelMetrics
    })
  } catch (error) {
    logger.error('Failed to get channel metrics:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve channel metrics'
    })
  }
}))

export default router
