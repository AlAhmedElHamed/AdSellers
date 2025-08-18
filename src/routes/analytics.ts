import { Router, Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticate, authorize } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/auth';
import { logger } from '../utils/logger';

const router = Router();

// Apply authentication to all analytics routes
router.use(authenticate);

/**
 * @route GET /api/v1/analytics/dashboard
 * @desc Get dashboard analytics data
 * @access Private (Admin, SuperAdmin, Agency, MediaBuyer)
 */
router.get('/dashboard', 
  authorize('admin', 'super_admin', 'agency', 'media_buyer'),
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    try {
      logger.info('📊 Fetching dashboard analytics', { userId: authReq.user.id, role: authReq.user.role });

      // Mock analytics data - replace with actual database queries
      const analyticsData = {
        overview: {
          totalSpend: 45230.50,
          totalImpressions: 2450000,
          totalClicks: 34500,
          totalConversions: 1250,
          ctr: 1.41,
          cpc: 1.31,
          cpm: 18.45,
          roas: 3.2
        },
        trends: {
          spend: [
            { date: '2024-01-01', value: 1200 },
            { date: '2024-01-02', value: 1350 },
            { date: '2024-01-03', value: 1100 },
            { date: '2024-01-04', value: 1450 },
            { date: '2024-01-05', value: 1600 }
          ],
          impressions: [
            { date: '2024-01-01', value: 45000 },
            { date: '2024-01-02', value: 52000 },
            { date: '2024-01-03', value: 48000 },
            { date: '2024-01-04', value: 55000 },
            { date: '2024-01-05', value: 61000 }
          ],
          clicks: [
            { date: '2024-01-01', value: 650 },
            { date: '2024-01-02', value: 720 },
            { date: '2024-01-03', value: 680 },
            { date: '2024-01-04', value: 780 },
            { date: '2024-01-05', value: 850 }
          ]
        },
        topCampaigns: [
          { id: '1', name: 'Summer Sale Campaign', spend: 5200, impressions: 125000, clicks: 1850, conversions: 95, roas: 4.2 },
          { id: '2', name: 'Brand Awareness Q1', spend: 3800, impressions: 98000, clicks: 1200, conversions: 65, roas: 3.8 },
          { id: '3', name: 'Product Launch', spend: 4500, impressions: 110000, clicks: 1650, conversions: 88, roas: 3.9 }
        ]
      };

      res.json({
        success: true,
        data: analyticsData,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      logger.error('Error fetching dashboard analytics:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch dashboard analytics'
      });
    }
  })
);

/**
 * @route GET /api/v1/analytics/campaigns
 * @desc Get campaign analytics data
 * @access Private (Admin, SuperAdmin, Agency, MediaBuyer)
 */
router.get('/campaigns',
  authorize('admin', 'super_admin', 'agency', 'media_buyer'),
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    try {
      const { dateRange = 'last_30_days', platform = '', campaign = '', metric = 'spend' } = req.query;
      
      logger.info('📊 Fetching campaign analytics', { 
        userId: authReq.user.id, 
        role: authReq.user.role,
        filters: { dateRange, platform, campaign, metric }
      });

      // Mock campaign analytics data
      const campaignAnalytics = {
        summary: {
          totalCampaigns: 15,
          activeCampaigns: 12,
          pausedCampaigns: 3,
          totalSpend: 28450.75,
          avgCPC: 1.28,
          avgCTR: 1.45,
          avgROAS: 3.1
        },
        campaigns: [
          {
            id: '1',
            name: 'Summer Sale Campaign',
            platform: 'Google Ads',
            status: 'active',
            spend: 5200.50,
            impressions: 125000,
            clicks: 1850,
            conversions: 95,
            ctr: 1.48,
            cpc: 2.81,
            roas: 4.2,
            startDate: '2024-01-01',
            endDate: '2024-01-31'
          },
          {
            id: '2',
            name: 'Brand Awareness Q1',
            platform: 'Facebook Ads',
            status: 'active',
            spend: 3800.25,
            impressions: 98000,
            clicks: 1200,
            conversions: 65,
            ctr: 1.22,
            cpc: 3.17,
            roas: 3.8,
            startDate: '2024-01-01',
            endDate: '2024-03-31'
          }
        ],
        chartData: {
          labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
          datasets: [
            {
              label: 'Spend',
              data: [1200, 1350, 1100, 1450],
              backgroundColor: '#3b82f6'
            },
            {
              label: 'Conversions',
              data: [25, 30, 22, 35],
              backgroundColor: '#10b981'
            }
          ]
        }
      };

      res.json({
        success: true,
        data: campaignAnalytics,
        filters: { dateRange, platform, campaign, metric },
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      logger.error('Error fetching campaign analytics:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch campaign analytics'
      });
    }
  })
);

/**
 * @route GET /api/v1/analytics/performance
 * @desc Get performance analytics data
 * @access Private (Admin, SuperAdmin, Agency, MediaBuyer)
 */
router.get('/performance',
  authorize('admin', 'super_admin', 'agency', 'media_buyer'),
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    try {
      logger.info('📊 Fetching performance analytics', { userId: authReq.user.id, role: authReq.user.role });

      const performanceData = {
        metrics: {
          impressions: { current: 2450000, previous: 2180000, change: 12.4 },
          clicks: { current: 34500, previous: 31200, change: 10.6 },
          conversions: { current: 1250, previous: 1100, change: 13.6 },
          spend: { current: 45230.50, previous: 42100.25, change: 7.4 }
        },
        topPerformers: [
          { metric: 'CTR', value: 1.41, benchmark: 1.2, performance: 'above' },
          { metric: 'CPC', value: 1.31, benchmark: 1.5, performance: 'above' },
          { metric: 'ROAS', value: 3.2, benchmark: 2.8, performance: 'above' },
          { metric: 'Conversion Rate', value: 3.6, benchmark: 3.2, performance: 'above' }
        ]
      };

      res.json({
        success: true,
        data: performanceData,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      logger.error('Error fetching performance analytics:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch performance analytics'
      });
    }
  })
);

/**
 * @route POST /api/v1/analytics/performance
 * @desc Receive performance monitoring reports from frontend
 * @access Private (Admin, SuperAdmin, Agency, MediaBuyer)
 */
router.post('/performance',
  authorize('admin', 'super_admin', 'agency', 'media_buyer'),
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    try {
      const performanceReport = req.body;
      
      logger.info('📊 Received performance report', { 
        userId: authReq.user.id, 
        role: authReq.user.role,
        reportId: performanceReport.id,
        metricsCount: performanceReport.metrics?.length || 0,
        alertsCount: performanceReport.alerts?.length || 0,
        score: performanceReport.score
      });

      // In a real application, you would save this report to the database
      // For now, we'll just acknowledge receipt
      res.json({
        success: true,
        message: 'Performance report received successfully',
        reportId: performanceReport.id,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      logger.error('Error processing performance report:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to process performance report'
      });
    }
  })
);

export { router as analyticsRoutes };
