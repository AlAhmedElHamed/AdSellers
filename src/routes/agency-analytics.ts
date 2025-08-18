import { Router, Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticate, authorize } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/auth';
import { logger } from '../utils/logger';

const router = Router();

// Apply authentication and agency authorization to all routes
router.use(authenticate);
router.use(authorize('agency'));

/**
 * @route GET /api/v1/agency/analytics
 * @desc Get agency-specific analytics data
 * @access Private (Agency only)
 */
router.get('/', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  try {
    const { dateRange = 'last_30_days', platform = '', campaign = '', metric = 'spend' } = req.query;
    
    logger.info('📊 Fetching agency analytics', { 
      userId: authReq.user.id, 
      role: authReq.user.role,
      filters: { dateRange, platform, campaign, metric }
    });

    // Mock agency analytics data matching frontend expectations
    const agencyAnalytics = {
      overview: {
        totalSpend: 45230.50,
        totalImpressions: 2450000,
        totalClicks: 34500,
        totalConversions: 1250,
        averageCTR: 1.41,
        averageCPC: 1.31,
        averageCPM: 18.45,
        averageROAS: 3.2,
        trends: {
          spend: 7.4,
          impressions: 12.4,
          clicks: 10.6,
          conversions: 13.6,
          ctr: -1.4,
          cpc: -3.0
        }
      },
      timeSeriesData: [
        { date: '2024-01-01', spend: 1200, impressions: 45000, clicks: 650, conversions: 25, ctr: 1.44, cpc: 1.85, roas: 3.1 },
        { date: '2024-01-02', spend: 1350, impressions: 52000, clicks: 720, conversions: 30, ctr: 1.38, cpc: 1.88, roas: 3.3 },
        { date: '2024-01-03', spend: 1100, impressions: 48000, clicks: 680, conversions: 22, ctr: 1.42, cpc: 1.62, roas: 2.9 },
        { date: '2024-01-04', spend: 1450, impressions: 55000, clicks: 780, conversions: 35, ctr: 1.42, cpc: 1.86, roas: 3.4 },
        { date: '2024-01-05', spend: 1600, impressions: 61000, clicks: 850, conversions: 40, ctr: 1.39, cpc: 1.88, roas: 3.5 },
        { date: '2024-01-06', spend: 1750, impressions: 58000, clicks: 820, conversions: 38, ctr: 1.41, cpc: 2.13, roas: 3.2 },
        { date: '2024-01-07', spend: 1650, impressions: 63000, clicks: 890, conversions: 42, ctr: 1.41, cpc: 1.85, roas: 3.6 }
      ],
      platformData: [
        { platform: 'Google Ads', spend: 18500.25, impressions: 980000, clicks: 13800, conversions: 520, ctr: 1.41, cpc: 1.34, roas: 3.4, color: '#4285F4' },
        { platform: 'Facebook Ads', spend: 15200.75, impressions: 820000, clicks: 11500, conversions: 410, ctr: 1.40, cpc: 1.32, roas: 3.1, color: '#1877F2' },
        { platform: 'LinkedIn Ads', spend: 8300.50, impressions: 450000, clicks: 6300, conversions: 230, ctr: 1.40, cpc: 1.32, roas: 2.9, color: '#0A66C2' },
        { platform: 'Twitter Ads', spend: 3229.00, impressions: 200000, clicks: 2900, conversions: 90, ctr: 1.45, cpc: 1.11, roas: 2.8, color: '#1DA1F2' }
      ],
      campaignData: [
        { 
          id: '1', 
          name: 'Summer Sale Campaign', 
          client: 'E-commerce Store',
          platform: 'Google Ads',
          spend: 5200.50, 
          impressions: 125000, 
          clicks: 1850, 
          conversions: 95, 
          ctr: 1.48,
          cpc: 2.81,
          roas: 4.2,
          performance: 'excellent'
        },
        { 
          id: '2', 
          name: 'Brand Awareness Q1', 
          client: 'Tech Startup',
          platform: 'Facebook Ads',
          spend: 3800.25, 
          impressions: 98000, 
          clicks: 1200, 
          conversions: 65, 
          ctr: 1.22,
          cpc: 3.17,
          roas: 3.8,
          performance: 'good'
        },
        { 
          id: '3', 
          name: 'Product Launch', 
          client: 'SaaS Company',
          platform: 'LinkedIn Ads',
          spend: 4500.75, 
          impressions: 110000, 
          clicks: 1650, 
          conversions: 88, 
          ctr: 1.50,
          cpc: 2.73,
          roas: 3.9,
          performance: 'excellent'
        }
      ],
      audienceData: [
        { segment: '25-34 Tech Professionals', impressions: 450000, clicks: 6300, conversions: 230, ctr: 1.40, conversionRate: 3.65 },
        { segment: '35-44 Business Owners', impressions: 380000, clicks: 5700, conversions: 210, ctr: 1.50, conversionRate: 3.68 },
        { segment: '25-44 Marketing Managers', impressions: 320000, clicks: 4800, conversions: 180, ctr: 1.50, conversionRate: 3.75 }
      ],
      keywordData: [
        { keyword: 'digital marketing', impressions: 125000, clicks: 1850, conversions: 95, ctr: 1.48, cpc: 2.81, quality_score: 8 },
        { keyword: 'social media ads', impressions: 98000, clicks: 1200, conversions: 65, ctr: 1.22, cpc: 3.17, quality_score: 7 },
        { keyword: 'ppc advertising', impressions: 110000, clicks: 1650, conversions: 88, ctr: 1.50, cpc: 2.73, quality_score: 9 }
      ],
      creativeData: [
        { id: '1', name: 'Summer Sale Video', type: 'video', impressions: 125000, clicks: 1850, conversions: 95, ctr: 1.48, performance: 'excellent' },
        { id: '2', name: 'Brand Story Image', type: 'image', impressions: 98000, clicks: 1200, conversions: 65, ctr: 1.22, performance: 'good' },
        { id: '3', name: 'Product Demo Text', type: 'text', impressions: 110000, clicks: 1650, conversions: 88, ctr: 1.50, performance: 'excellent' }
      ]
    };

    res.json({
      success: true,
      data: agencyAnalytics,
      filters: { dateRange, platform, campaign, metric },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error('Error fetching agency analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch agency analytics'
    });
  }
}));

export { router as agencyAnalyticsRoutes };
