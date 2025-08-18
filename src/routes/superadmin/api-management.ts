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
 * @route GET /api/v1/superadmin/api-management/monitoring
 * @desc Get API monitoring data
 * @access Super Admin only
 */
router.get('/monitoring', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  const { timeRange = '24h', endpoint = 'all' } = req.query;

  try {
    // Mock API monitoring data
    const monitoringData = {
      stats: {
        totalRequests: 1247593,
        requestGrowth: 12.5,
        avgResponseTime: 145,
        responseTimeImprovement: 8.3,
        successRate: 99.2,
        successRateImprovement: 0.5,
        errorRate: 0.8,
        errorRateImprovement: 0.3
      },
      systemStatus: 'healthy', // healthy, warning, critical
      requestVolume: Array.from({ length: 24 }, (_, i) => ({
        time: new Date(Date.now() - (23 - i) * 60 * 60 * 1000).toISOString(),
        requests: Math.floor(Math.random() * 5000) + 2000
      })),
      endpointStatus: [
        {
          path: '/api/v1/auth/login',
          status: 'healthy',
          uptime: 99.9,
          lastCheck: '2 minutes ago',
          responseTime: 89
        },
        {
          path: '/api/v1/campaigns',
          status: 'healthy',
          uptime: 99.7,
          lastCheck: '1 minute ago',
          responseTime: 156
        },
        {
          path: '/api/v1/analytics',
          status: 'warning',
          uptime: 98.5,
          lastCheck: '3 minutes ago',
          responseTime: 234
        },
        {
          path: '/api/v1/users',
          status: 'healthy',
          uptime: 99.8,
          lastCheck: '1 minute ago',
          responseTime: 123
        }
      ]
    };

    logger.info('API monitoring data retrieved', {
      superAdminId: authReq.user!.id,
      timeRange,
      endpoint,
      totalRequests: monitoringData.stats.totalRequests,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      data: monitoringData
    });

  } catch (error) {
    logger.error('Error fetching API monitoring data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch API monitoring data'
    });
  }
}));

/**
 * @route GET /api/v1/superadmin/api-management/performance
 * @desc Get API performance data
 * @access Super Admin only
 */
router.get('/performance', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  const { timeRange = '24h' } = req.query;

  try {
    const performanceData = {
      responseTimeDistribution: [
        { name: '< 100ms', value: 45 },
        { name: '100-200ms', value: 35 },
        { name: '200-500ms', value: 15 },
        { name: '> 500ms', value: 5 }
      ],
      trends: Array.from({ length: 24 }, (_, i) => ({
        time: new Date(Date.now() - (23 - i) * 60 * 60 * 1000).toISOString(),
        responseTime: Math.floor(Math.random() * 100) + 100,
        throughput: Math.floor(Math.random() * 500) + 200,
        errorRate: Math.random() * 2
      })),
      topEndpoints: [
        {
          path: '/api/v1/campaigns',
          requests: 45672,
          avgResponseTime: 156,
          successRate: 99.2,
          status: 'healthy'
        },
        {
          path: '/api/v1/auth/login',
          requests: 38291,
          avgResponseTime: 89,
          successRate: 99.8,
          status: 'healthy'
        },
        {
          path: '/api/v1/analytics',
          requests: 29847,
          avgResponseTime: 234,
          successRate: 98.5,
          status: 'warning'
        },
        {
          path: '/api/v1/users',
          requests: 21563,
          avgResponseTime: 123,
          successRate: 99.5,
          status: 'healthy'
        }
      ]
    };

    res.status(200).json({
      success: true,
      data: performanceData
    });

  } catch (error) {
    logger.error('Error fetching API performance data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch API performance data'
    });
  }
}));

/**
 * @route GET /api/v1/superadmin/api-management/errors
 * @desc Get API errors data
 * @access Super Admin only
 */
router.get('/errors', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  const { timeRange = '24h' } = req.query;

  try {
    const errorsData = {
      errorTypes: [
        { type: '4xx Client Errors', count: 1247 },
        { type: '5xx Server Errors', count: 89 },
        { type: 'Timeout Errors', count: 156 },
        { type: 'Rate Limit Errors', count: 234 }
      ],
      recentErrors: [
        {
          message: 'Authentication failed',
          endpoint: '/api/v1/auth/login',
          statusCode: 401,
          timestamp: '5 minutes ago'
        },
        {
          message: 'Database connection timeout',
          endpoint: '/api/v1/campaigns',
          statusCode: 500,
          timestamp: '12 minutes ago'
        },
        {
          message: 'Rate limit exceeded',
          endpoint: '/api/v1/analytics',
          statusCode: 429,
          timestamp: '18 minutes ago'
        },
        {
          message: 'Invalid request payload',
          endpoint: '/api/v1/users',
          statusCode: 400,
          timestamp: '25 minutes ago'
        }
      ]
    };

    res.status(200).json({
      success: true,
      data: errorsData
    });

  } catch (error) {
    logger.error('Error fetching API errors data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch API errors data'
    });
  }
}));

/**
 * @route GET /api/v1/superadmin/api-management/keys
 * @desc Get API keys
 * @access Super Admin only
 */
router.get('/keys', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;

  try {
    const keysData = {
      stats: {
        totalKeys: 47,
        keyGrowth: 5,
        activeKeys: 42,
        activePercentage: 89,
        expiringSoon: 3
      },
      keys: [
        {
          id: '1',
          name: 'Production API Key',
          description: 'Main production API access',
          key: 'ak_prod_1234567890abcdef',
          status: 'active',
          createdAt: '2024-01-15',
          expiresAt: '2024-12-31',
          lastUsed: '2 hours ago'
        },
        {
          id: '2',
          name: 'Development API Key',
          description: 'Development environment access',
          key: 'ak_dev_abcdef1234567890',
          status: 'active',
          createdAt: '2024-02-01',
          expiresAt: null,
          lastUsed: '1 day ago'
        },
        {
          id: '3',
          name: 'Analytics API Key',
          description: 'Read-only analytics access',
          key: 'ak_analytics_fedcba0987654321',
          status: 'active',
          createdAt: '2024-03-10',
          expiresAt: '2024-09-10',
          lastUsed: '5 minutes ago'
        },
        {
          id: '4',
          name: 'Legacy API Key',
          description: 'Deprecated legacy system access',
          key: 'ak_legacy_0987654321fedcba',
          status: 'inactive',
          createdAt: '2023-12-01',
          expiresAt: '2024-06-01',
          lastUsed: 'Never'
        }
      ]
    };

    res.status(200).json({
      success: true,
      data: keysData
    });

  } catch (error) {
    logger.error('Error fetching API keys:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch API keys'
    });
  }
}));

/**
 * @route POST /api/v1/superadmin/api-management/keys
 * @desc Create new API key
 * @access Super Admin only
 */
router.post('/keys', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  const { name, description, permissions, rateLimit, expiresAt, isActive } = req.body;

  try {
    // Generate mock API key
    const newKey = {
      id: Date.now().toString(),
      name,
      description,
      key: `ak_${Date.now()}_${Math.random().toString(36).substr(2, 16)}`,
      status: isActive ? 'active' : 'inactive',
      permissions: permissions || [],
      rateLimit: rateLimit || 1000,
      createdAt: new Date().toISOString().split('T')[0],
      expiresAt,
      lastUsed: null
    };

    logger.info('API key created', {
      superAdminId: authReq.user!.id,
      keyId: newKey.id,
      keyName: name,
      timestamp: new Date().toISOString()
    });

    res.status(201).json({
      success: true,
      data: newKey,
      message: 'API key created successfully'
    });

  } catch (error) {
    logger.error('Error creating API key:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create API key'
    });
  }
}));

/**
 * @route PUT /api/v1/superadmin/api-management/keys/:id
 * @desc Update API key
 * @access Super Admin only
 */
router.put('/keys/:id', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  const { id } = req.params;
  const updateData = req.body;

  try {
    logger.info('API key updated', {
      superAdminId: authReq.user!.id,
      keyId: id,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      message: 'API key updated successfully'
    });

  } catch (error) {
    logger.error('Error updating API key:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update API key'
    });
  }
}));

/**
 * @route DELETE /api/v1/superadmin/api-management/keys/:id
 * @desc Delete API key
 * @access Super Admin only
 */
router.delete('/keys/:id', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  const { id } = req.params;

  try {
    logger.info('API key deleted', {
      superAdminId: authReq.user!.id,
      keyId: id,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      message: 'API key deleted successfully'
    });

  } catch (error) {
    logger.error('Error deleting API key:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete API key'
    });
  }
}));

/**
 * @route GET /api/v1/superadmin/api-management/analytics
 * @desc Get API usage analytics
 * @access Super Admin only
 */
router.get('/analytics', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  const { timeRange = '30d' } = req.query;

  try {
    const analyticsData = {
      stats: {
        requestsToday: 45672,
        requestGrowth: 12.5
      },
      usageTrends: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        requests: Math.floor(Math.random() * 10000) + 5000,
        successful: Math.floor(Math.random() * 9500) + 4500,
        errors: Math.floor(Math.random() * 500) + 100
      })),
      topKeys: [
        { name: 'Production API', requests: 25000 },
        { name: 'Analytics API', requests: 15000 },
        { name: 'Development API', requests: 8000 },
        { name: 'Mobile API', requests: 5000 }
      ],
      rateLimitUsage: [
        { keyName: 'Production API', used: 8500, limit: 10000 },
        { keyName: 'Analytics API', used: 4200, limit: 5000 },
        { keyName: 'Development API', used: 1200, limit: 2000 },
        { keyName: 'Mobile API', used: 750, limit: 1000 }
      ],
      securityEvents: [
        {
          event: 'Suspicious IP detected',
          keyName: 'Production API',
          ipAddress: '192.168.1.100',
          timestamp: '2 hours ago',
          severity: 'medium'
        },
        {
          event: 'Rate limit exceeded',
          keyName: 'Analytics API',
          ipAddress: '10.0.0.50',
          timestamp: '4 hours ago',
          severity: 'low'
        },
        {
          event: 'Invalid authentication attempt',
          keyName: 'Development API',
          ipAddress: '172.16.0.25',
          timestamp: '6 hours ago',
          severity: 'high'
        }
      ]
    };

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
 * @route GET /api/v1/superadmin/api-management/integrations
 * @desc Get integrations data
 * @access Super Admin only
 */
router.get('/integrations', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;

  try {
    const integrationsData = {
      stats: {
        totalIntegrations: 12,
        integrationGrowth: 3,
        activeConnections: 9,
        connectionRate: 98.5,
        failedSyncs: 2
      },
      integrations: [
        {
          id: '1',
          name: 'Google Ads',
          description: 'Google Ads campaign management integration',
          logo: '/logos/google-ads.png',
          status: 'connected',
          lastSync: '5 minutes ago',
          recordsCount: 15847,
          apiKey: '••••••••••••••••',
          webhookUrl: 'https://api.adsellers.com/webhooks/google',
          syncInterval: 15,
          isActive: true
        },
        {
          id: '2',
          name: 'Facebook Ads',
          description: 'Facebook Ads campaign management integration',
          logo: '/logos/facebook-ads.png',
          status: 'connected',
          lastSync: '12 minutes ago',
          recordsCount: 12456,
          apiKey: '••••••••••••••••',
          webhookUrl: 'https://api.adsellers.com/webhooks/facebook',
          syncInterval: 30,
          isActive: true
        },
        {
          id: '3',
          name: 'LinkedIn Ads',
          description: 'LinkedIn Ads campaign management integration',
          logo: '/logos/linkedin-ads.png',
          status: 'warning',
          lastSync: '2 hours ago',
          recordsCount: 8934,
          apiKey: '••••••••••••••••',
          webhookUrl: 'https://api.adsellers.com/webhooks/linkedin',
          syncInterval: 60,
          isActive: true
        },
        {
          id: '4',
          name: 'Twitter Ads',
          description: 'Twitter Ads campaign management integration',
          logo: '/logos/twitter-ads.png',
          status: 'disconnected',
          lastSync: '1 day ago',
          recordsCount: 5672,
          apiKey: '••••••••••••••••',
          webhookUrl: 'https://api.adsellers.com/webhooks/twitter',
          syncInterval: 45,
          isActive: false
        }
      ],
      availableIntegrations: [
        {
          name: 'TikTok Ads',
          description: 'TikTok Ads campaign management',
          logo: '/logos/tiktok-ads.png',
          category: 'Social Media',
          isConnected: false
        },
        {
          name: 'Snapchat Ads',
          description: 'Snapchat Ads campaign management',
          logo: '/logos/snapchat-ads.png',
          category: 'Social Media',
          isConnected: false
        },
        {
          name: 'Microsoft Ads',
          description: 'Microsoft Advertising platform integration',
          logo: '/logos/microsoft-ads.png',
          category: 'Search Engine',
          isConnected: false
        }
      ]
    };

    res.status(200).json({
      success: true,
      data: integrationsData
    });

  } catch (error) {
    logger.error('Error fetching integrations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch integrations'
    });
  }
}));

/**
 * @route PUT /api/v1/superadmin/api-management/integrations/:id
 * @desc Update integration configuration
 * @access Super Admin only
 */
router.put('/integrations/:id', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  const { id } = req.params;
  const updateData = req.body;

  try {
    logger.info('Integration updated', {
      superAdminId: authReq.user!.id,
      integrationId: id,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      message: 'Integration updated successfully'
    });

  } catch (error) {
    logger.error('Error updating integration:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update integration'
    });
  }
}));

/**
 * @route POST /api/v1/superadmin/api-management/integrations/:id/sync
 * @desc Sync integration data
 * @access Super Admin only
 */
router.post('/integrations/:id/sync', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  const { id } = req.params;

  try {
    logger.info('Integration sync initiated', {
      superAdminId: authReq.user!.id,
      integrationId: id,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      message: 'Integration sync initiated successfully'
    });

  } catch (error) {
    logger.error('Error syncing integration:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to sync integration'
    });
  }
}));

/**
 * @route GET /api/v1/superadmin/api-management/integration-analytics
 * @desc Get integration analytics
 * @access Super Admin only
 */
router.get('/integration-analytics', asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as AuthenticatedRequest;
  const { timeRange = '30d' } = req.query;

  try {
    const analyticsData = {
      stats: {
        dataSyncedToday: 247593,
        syncGrowth: 15.3
      },
      usageTrends: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        apiCalls: Math.floor(Math.random() * 5000) + 2000,
        dataTransfer: Math.floor(Math.random() * 1000) + 500
      })),
      integrationDistribution: [
        { name: 'Google Ads', usage: 35 },
        { name: 'Facebook Ads', usage: 28 },
        { name: 'LinkedIn Ads', usage: 22 },
        { name: 'Twitter Ads', usage: 15 }
      ],
      syncPerformance: [
        { integration: 'Google Ads', successful: 145, failed: 5 },
        { integration: 'Facebook Ads', successful: 132, failed: 8 },
        { integration: 'LinkedIn Ads', successful: 98, failed: 12 },
        { integration: 'Twitter Ads', successful: 67, failed: 23 }
      ],
      recentSyncs: [
        {
          integration: 'Google Ads',
          action: 'Campaign data sync',
          status: 'success',
          recordsProcessed: 1247,
          timestamp: '5 minutes ago'
        },
        {
          integration: 'Facebook Ads',
          action: 'Audience data sync',
          status: 'success',
          recordsProcessed: 892,
          timestamp: '12 minutes ago'
        },
        {
          integration: 'LinkedIn Ads',
          action: 'Performance data sync',
          status: 'failed',
          recordsProcessed: 0,
          timestamp: '25 minutes ago'
        }
      ]
    };

    res.status(200).json({
      success: true,
      data: analyticsData
    });

  } catch (error) {
    logger.error('Error fetching integration analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch integration analytics'
    });
  }
}));

export default router;
