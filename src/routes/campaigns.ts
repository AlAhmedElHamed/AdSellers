import { Router, Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticate } from '../middleware/auth';
import campaignService from '../services/CampaignService';
import { validateRequest } from '../utils/zodValidation';
import { z } from 'zod';
import { AuthenticatedRequest } from '../types/auth';

const router = Router();

// Schema for campaign creation
const createCampaignSchema = z.object({
  name: z.string().min(3, 'Campaign name must be at least 3 characters'),
  description: z.string().optional(),
  platform: z.string().min(1, 'Platform is required'),
  budget: z.number().optional(),
  startDate: z.string().optional().transform(val => val ? new Date(val) : undefined),
  endDate: z.string().optional().transform(val => val ? new Date(val) : undefined),
  status: z.string().optional(),
  settings: z.string().optional(),
  teamId: z.string().optional(),
});

// Schema for campaign update
const updateCampaignSchema = z.object({
  name: z.string().min(3, 'Campaign name must be at least 3 characters').optional(),
  description: z.string().optional(),
  platform: z.string().optional(),
  budget: z.number().optional(),
  startDate: z.string().optional().transform(val => val ? new Date(val) : undefined),
  endDate: z.string().optional().transform(val => val ? new Date(val) : undefined),
  status: z.string().optional(),
  settings: z.string().optional(),
  teamId: z.string().optional(),
});

// Get all campaigns
router.get('/', authenticate, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  
  // Extract filter parameters
  const filters: any = {};
  
  // Always filter by the current user
  filters.userId = req.user!.id;
  
  // Optional filters
  if (req.query.teamId) filters.teamId = req.query.teamId as string;
  if (req.query.platform) filters.platform = req.query.platform as string;
  if (req.query.status) filters.status = req.query.status as string;
  if (req.query.startDate) filters.startDate = new Date(req.query.startDate as string);
  if (req.query.endDate) filters.endDate = new Date(req.query.endDate as string);
  
  const result = await campaignService.getAllCampaigns(filters, page, limit);
  
  res.status(200).json({
    success: true,
    data: result.campaigns,
    pagination: {
      total: result.total,
      page: result.page,
      limit: result.limit,
      pages: Math.ceil(result.total / result.limit)
    }
  });
}));

// Create a new campaign
router.post('/', authenticate, validateRequest(createCampaignSchema), asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const campaignData = {
    ...req.body,
    userId: req.user!.id
  };
  
  const campaign = await campaignService.createCampaign(campaignData);
  
  res.status(201).json({
    success: true,
    data: campaign
  });
}));

// Get campaign by ID
router.get('/:id', authenticate, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const campaign = await campaignService.getCampaignById(id, req.user!.id);
  
  res.status(200).json({
    success: true,
    data: campaign
  });
}));

// Update campaign
router.put('/:id', authenticate, validateRequest(updateCampaignSchema), asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const campaign = await campaignService.updateCampaign(id, req.user!.id, req.body);
  
  res.status(200).json({
    success: true,
    data: campaign
  });
}));

// Delete campaign
router.delete('/:id', authenticate, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const result = await campaignService.deleteCampaign(id, req.user!.id);
  
  res.status(200).json(result);
}));

// Get campaign performance metrics
router.get('/:id/performance', authenticate, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  
  // Parse date range if provided
  let startDate: Date | undefined;
  let endDate: Date | undefined;
  
  if (req.query.startDate) {
    startDate = new Date(req.query.startDate as string);
  }
  
  if (req.query.endDate) {
    endDate = new Date(req.query.endDate as string);
  }
  
  const performanceData = await campaignService.getCampaignPerformance(id, req.user!.id, startDate, endDate);
  
  res.status(200).json({
    success: true,
    data: performanceData
  });
}));

// Get campaign metrics summary for dashboard
router.get('/metrics/summary', authenticate, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const timeframe = req.query.timeframe as string || 'week';
  const teamId = req.query.teamId as string;
  
  const metrics = await campaignService.getCampaignMetricsSummary(req.user!.id, timeframe, teamId);
  
  res.status(200).json({
    success: true,
    data: metrics
  });
}));

// Get campaign performance trends
router.get('/analytics/trends', authenticate, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const timeframe = req.query.timeframe as string || 'week';
  const metric = req.query.metric as string || 'impressions';
  const teamId = req.query.teamId as string;
  
  const trends = await campaignService.getCampaignTrends(req.user!.id, timeframe, metric, teamId);
  
  res.status(200).json({
    success: true,
    data: trends
  });
}));

// Get budget utilization data
router.get('/budget/utilization', authenticate, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const timeframe = req.query.timeframe as string || 'month';
  const teamId = req.query.teamId as string;
  
  const budgetData = await campaignService.getBudgetUtilization(req.user!.id, timeframe, teamId);
  
  res.status(200).json({
    success: true,
    data: budgetData
  });
}));

// Get top performing campaigns
router.get('/analytics/top-performing', authenticate, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 5;
  const metric = req.query.metric as string || 'roas';
  const timeframe = req.query.timeframe as string || 'week';
  const teamId = req.query.teamId as string;
  
  const topCampaigns = await campaignService.getTopPerformingCampaigns(req.user!.id, limit, metric, timeframe, teamId);
  
  res.status(200).json({
    success: true,
    data: topCampaigns
  });
}));

// Get campaign insights and recommendations
router.get('/insights', authenticate, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const campaignId = req.query.campaignId as string;
  const teamId = req.query.teamId as string;
  
  const insights = await campaignService.getCampaignInsights(req.user!.id, campaignId, teamId);
  
  res.status(200).json({
    success: true,
    data: insights
  });
}));

export { router as campaignRoutes };
