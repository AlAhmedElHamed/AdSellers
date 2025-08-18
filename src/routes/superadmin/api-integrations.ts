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
  };
}

/**
 * @route GET /api/v1/superadmin/api/management
 * @desc Get API management overview and statistics
 * @access Super Admin only
 */
router.get('/management', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;

  try {
    const totalUsers = await prisma.user.count();
    const totalTeams = await prisma.team.count();

    // Mock API management data (would be replaced with actual API monitoring)
    const apiData = {
      overview: {
        totalEndpoints: 45,
        activeEndpoints: 43,
        deprecatedEndpoints: 2,
        totalRequests: Math.floor(Math.random() * 1000000) + 500000, // 500k-1.5M requests
        successRate: 99.2,
        averageResponseTime: 145, // milliseconds
        errorRate: 0.8
      },
      usage: {
        requestsPerMinute: Math.floor(Math.random() * 1000) + 500,
        peakRequestsPerMinute: Math.floor(Math.random() * 2000) + 1500,
        bandwidthUsage: '2.5TB',
        topEndpoints: [
          { endpoint: '/api/v1/campaigns', requests: 125000, avgResponseTime: 120 },
          { endpoint: '/api/v1/analytics', requests: 98000, avgResponseTime: 180 },
          { endpoint: '/api/v1/users', requests: 87000, avgResponseTime: 95 },
          { endpoint: '/api/v1/dashboard', requests: 76000, avgResponseTime: 110 },
          { endpoint: '/api/v1/auth', requests: 65000, avgResponseTime: 85 }
        ]
      },
      clients: {
        totalApiKeys: totalUsers + totalTeams, // Users + Teams have API keys
        activeApiKeys: Math.floor((totalUsers + totalTeams) * 0.8),
        revokedApiKeys: Math.floor((totalUsers + totalTeams) * 0.1),
        expiredApiKeys: Math.floor((totalUsers + totalTeams) * 0.1),
        topConsumers: [
          { client: 'Agency Dashboard', requests: 45000, quota: 100000 },
          { client: 'Mobile App', requests: 38000, quota: 50000 },
          { client: 'Analytics Service', requests: 32000, quota: 75000 },
          { client: 'Campaign Manager', requests: 28000, quota: 60000 },
          { client: 'Reporting Tool', requests: 22000, quota: 40000 }
        ]
      },
      rateLimiting: {
        totalLimits: 15,
        activeLimits: 15,
        violationsToday: Math.floor(Math.random() * 50) + 10,
        blockedRequests: Math.floor(Math.random() * 200) + 50,
        limitsByTier: [
          { tier: 'Free', limit: '1000/hour', clients: Math.floor(totalUsers * 0.3) },
          { tier: 'Professional', limit: '10000/hour', clients: Math.floor(totalUsers * 0.5) },
          { tier: 'Enterprise', limit: '100000/hour', clients: Math.floor(totalUsers * 0.2) }
        ]
      },
      security: {
        authenticatedRequests: 99.5,
        unauthorizedAttempts: Math.floor(Math.random() * 100) + 25,
        suspiciousActivity: Math.floor(Math.random() * 10) + 2,
        blockedIPs: Math.floor(Math.random() * 50) + 15,
        apiKeyRotations: Math.floor(Math.random() * 20) + 5
      }
    };

    logger.info('API management data retrieved', {
      superAdminId: authReq.user!.id,
      totalEndpoints: apiData.overview.totalEndpoints,
      totalRequests: apiData.overview.totalRequests,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      data: apiData
    });

  } catch (error) {
    logger.error('Error fetching API management data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch API management data'
    });
  }
}));

/**
 * @route GET /api/v1/superadmin/api/analytics
 * @desc Get detailed API analytics and performance metrics
 * @access Super Admin only
 */
router.get('/analytics', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  const { timeframe = 'day' } = req.query;

  try {
    // Generate mock time-series data based on timeframe
    const generateTimeSeriesData = (timeframe: string) => {
      const data = [];
      let intervals = 24; // hours for day
      let intervalMs = 60 * 60 * 1000; // 1 hour

      switch (timeframe) {
        case 'week':
          intervals = 7;
          intervalMs = 24 * 60 * 60 * 1000; // 1 day
          break;
        case 'month':
          intervals = 30;
          intervalMs = 24 * 60 * 60 * 1000; // 1 day
          break;
        case 'year':
          intervals = 12;
          intervalMs = 30 * 24 * 60 * 60 * 1000; // 1 month
          break;
      }

      for (let i = intervals - 1; i >= 0; i--) {
        const timestamp = new Date(Date.now() - i * intervalMs);
        const baseRequests = 1000 + Math.random() * 2000;
        const errorRate = Math.random() * 2;
        
        data.push({
          timestamp: timestamp.toISOString(),
          requests: Math.floor(baseRequests),
          errors: Math.floor(baseRequests * errorRate / 100),
          responseTime: Math.floor(Math.random() * 100) + 100, // 100-200ms
          bandwidth: Math.floor(Math.random() * 100) + 50 // 50-150MB
        });
      }

      return data;
    };

    const analyticsData = {
      timeSeries: generateTimeSeriesData(timeframe as string),
      endpointAnalytics: [
        {
          endpoint: '/api/v1/campaigns',
          method: 'GET',
          requests: 125000,
          errors: 250,
          avgResponseTime: 120,
          p95ResponseTime: 180,
          errorRate: 0.2,
          popularityRank: 1
        },
        {
          endpoint: '/api/v1/analytics',
          method: 'GET',
          requests: 98000,
          errors: 490,
          avgResponseTime: 180,
          p95ResponseTime: 280,
          errorRate: 0.5,
          popularityRank: 2
        },
        {
          endpoint: '/api/v1/users',
          method: 'GET',
          requests: 87000,
          errors: 174,
          avgResponseTime: 95,
          p95ResponseTime: 140,
          errorRate: 0.2,
          popularityRank: 3
        }
      ],
      errorAnalysis: {
        errorsByCode: [
          { code: 400, count: 450, percentage: 35.2 },
          { code: 401, count: 320, percentage: 25.1 },
          { code: 403, count: 180, percentage: 14.1 },
          { code: 404, count: 150, percentage: 11.7 },
          { code: 500, count: 120, percentage: 9.4 },
          { code: 429, count: 60, percentage: 4.7 }
        ],
        topErrors: [
          { endpoint: '/api/v1/auth/login', error: 'Invalid credentials', count: 125 },
          { endpoint: '/api/v1/campaigns', error: 'Validation error', count: 98 },
          { endpoint: '/api/v1/analytics', error: 'Rate limit exceeded', count: 76 }
        ]
      },
      performanceMetrics: {
        averageResponseTime: 145,
        p50ResponseTime: 120,
        p95ResponseTime: 280,
        p99ResponseTime: 450,
        slowestEndpoints: [
          { endpoint: '/api/v1/reports/export', avgTime: 2500 },
          { endpoint: '/api/v1/analytics/complex', avgTime: 1800 },
          { endpoint: '/api/v1/campaigns/bulk', avgTime: 1200 }
        ]
      },
      geographicDistribution: [
        { region: 'North America', requests: 450000, percentage: 45 },
        { region: 'Europe', requests: 280000, percentage: 28 },
        { region: 'Asia Pacific', requests: 180000, percentage: 18 },
        { region: 'South America', requests: 60000, percentage: 6 },
        { region: 'Africa', requests: 30000, percentage: 3 }
      ]
    };

    logger.info('API analytics retrieved', {
      superAdminId: authReq.user!.id,
      timeframe,
      dataPoints: analyticsData.timeSeries.length,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      data: analyticsData
    });

  } catch (error) {
    logger.error('Error fetching API analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch API analytics'
    });
  }
}));

/**
 * @route GET /api/v1/superadmin/api/integrations
 * @desc Get third-party integrations overview
 * @access Super Admin only
 */
router.get('/integrations', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;

  try {
    // Mock integrations data
    const integrationsData = {
      overview: {
        totalIntegrations: 12,
        activeIntegrations: 10,
        pendingIntegrations: 1,
        failedIntegrations: 1,
        totalConnections: 450,
        healthyConnections: 425
      },
      platforms: [
        {
          name: 'Facebook Ads',
          type: 'advertising',
          status: 'active',
          connections: 125,
          healthyConnections: 122,
          lastSync: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
          apiVersion: 'v18.0',
          rateLimitStatus: 'healthy',
          errorRate: 0.8
        },
        {
          name: 'Google Ads',
          type: 'advertising',
          status: 'active',
          connections: 98,
          healthyConnections: 95,
          lastSync: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
          apiVersion: 'v14',
          rateLimitStatus: 'healthy',
          errorRate: 1.2
        },
        {
          name: 'TikTok Ads',
          type: 'advertising',
          status: 'active',
          connections: 67,
          healthyConnections: 65,
          lastSync: new Date(Date.now() - 20 * 60 * 1000), // 20 minutes ago
          apiVersion: 'v1.3',
          rateLimitStatus: 'warning',
          errorRate: 2.1
        },
        {
          name: 'Shopify',
          type: 'ecommerce',
          status: 'active',
          connections: 45,
          healthyConnections: 44,
          lastSync: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
          apiVersion: '2023-10',
          rateLimitStatus: 'healthy',
          errorRate: 0.5
        },
        {
          name: 'Stripe',
          type: 'payment',
          status: 'active',
          connections: 38,
          healthyConnections: 38,
          lastSync: new Date(Date.now() - 2 * 60 * 1000), // 2 minutes ago
          apiVersion: '2023-10-16',
          rateLimitStatus: 'healthy',
          errorRate: 0.1
        }
      ],
      webhooks: {
        totalWebhooks: 25,
        activeWebhooks: 23,
        failedWebhooks: 2,
        averageResponseTime: 250, // milliseconds
        successRate: 96.8,
        recentEvents: [
          {
            id: 'wh_event_1',
            source: 'Facebook Ads',
            event: 'campaign.updated',
            timestamp: new Date(Date.now() - 5 * 60 * 1000),
            status: 'delivered',
            responseTime: 180
          },
          {
            id: 'wh_event_2',
            source: 'Google Ads',
            event: 'campaign.created',
            timestamp: new Date(Date.now() - 8 * 60 * 1000),
            status: 'delivered',
            responseTime: 220
          },
          {
            id: 'wh_event_3',
            source: 'Shopify',
            event: 'order.created',
            timestamp: new Date(Date.now() - 12 * 60 * 1000),
            status: 'failed',
            responseTime: 5000
          }
        ]
      },
      syncStatus: {
        lastFullSync: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
        nextScheduledSync: new Date(Date.now() + 60 * 60 * 1000), // 1 hour from now
        syncFrequency: 'hourly',
        averageSyncDuration: '3m 45s',
        syncErrors: 2,
        dataFreshness: 'up to date'
      }
    };

    logger.info('Integrations data retrieved', {
      superAdminId: authReq.user!.id,
      totalIntegrations: integrationsData.overview.totalIntegrations,
      activeIntegrations: integrationsData.overview.activeIntegrations,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      data: integrationsData
    });

  } catch (error) {
    logger.error('Error fetching integrations data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch integrations data'
    });
  }
}));

export default router;
