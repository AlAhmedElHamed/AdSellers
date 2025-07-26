import { Router, Request, Response } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { authenticate } from '../../middleware/auth';
import { rateLimit } from 'express-rate-limit';
import { AdAccountConnection } from '../../models/ai/AdAccountConnection';
import { logger } from '../../utils/logger';

// Lazy load service to avoid circular dependencies
const getAdAccountIntegrationService = async () => {
  const { adAccountIntegrationService } = await import('../../services/ai/integration/AdAccountIntegrationService');
  return adAccountIntegrationService;
};

const router = Router();

// Rate limiting for integration operations
const integrationRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each user to 5 integration requests per windowMs
  message: {
    error: 'Too many integration requests, please try again later.',
    retryAfter: 15 * 60 // seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Validation middleware
const validateConnection = [
  body('platform')
    .isIn(['google', 'facebook', 'microsoft', 'linkedin'])
    .withMessage('Platform must be google, facebook, microsoft, or linkedin'),
  body('credentials.accessToken')
    .isLength({ min: 10 })
    .withMessage('Valid access token is required'),
  body('credentials.accountId')
    .isLength({ min: 1, max: 100 })
    .withMessage('Account ID is required and must be under 100 characters'),
  body('credentials.accountName')
    .isLength({ min: 1, max: 255 })
    .withMessage('Account name is required and must be under 255 characters'),
  body('credentials.refreshToken')
    .optional()
    .isLength({ min: 10 })
    .withMessage('Refresh token must be valid if provided'),
];

const validateConnectionId = [
  param('connectionId')
    .isUUID()
    .withMessage('Valid connection ID is required'),
];

const validateInsightsRequest = [
  param('connectionId')
    .isUUID()
    .withMessage('Valid connection ID is required'),
  body('websiteUrl')
    .optional()
    .isURL()
    .withMessage('Website URL must be valid if provided'),
  body('options.includeCompetitorAnalysis')
    .optional()
    .isBoolean()
    .withMessage('includeCompetitorAnalysis must be boolean'),
  body('options.includePredictions')
    .optional()
    .isBoolean()
    .withMessage('includePredictions must be boolean'),
];

const validateSyncSettings = [
  param('connectionId')
    .isUUID()
    .withMessage('Valid connection ID is required'),
  body('autoSync')
    .optional()
    .isBoolean()
    .withMessage('autoSync must be boolean'),
  body('syncFrequency')
    .optional()
    .isIn(['hourly', 'daily', 'weekly'])
    .withMessage('syncFrequency must be hourly, daily, or weekly'),
  body('syncCampaigns')
    .optional()
    .isBoolean()
    .withMessage('syncCampaigns must be boolean'),
  body('syncAudiences')
    .optional()
    .isBoolean()
    .withMessage('syncAudiences must be boolean'),
  body('syncKeywords')
    .optional()
    .isBoolean()
    .withMessage('syncKeywords must be boolean'),
  body('syncPerformance')
    .optional()
    .isBoolean()
    .withMessage('syncPerformance must be boolean'),
];

// POST /api/ai/ad-accounts/connect
// Connect a new ad account
router.post(
  '/connect',
  authenticate,
  integrationRateLimit,
  validateConnection,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const { platform, credentials } = req.body;
      const userId = req.user!.id;

      logger.info('Ad account connection requested', {
        userId,
        platform,
        accountId: credentials.accountId
      });

      // Check if connection already exists
      const existingConnection = await AdAccountConnection.findOne({
        where: {
          userId,
          platform,
          accountId: credentials.accountId,
          status: ['active', 'expired']
        }
      });

      if (existingConnection) {
        if (existingConnection.status === 'active') {
          return res.status(409).json({
            error: 'Account already connected',
            data: {
              connectionId: existingConnection.id,
              status: existingConnection.status
            }
          });
        } else {
          // Reactivate expired connection
          await existingConnection.update({
            accessToken: credentials.accessToken,
            refreshToken: credentials.refreshToken,
            tokenExpiry: new Date(Date.now() + 3600000), // 1 hour
            status: 'active',
            lastSync: new Date()
          });

          logger.info('Ad account connection reactivated', {
            userId,
            connectionId: existingConnection.id
          });

          return res.json({
            success: true,
            data: existingConnection,
            message: 'Account connection reactivated'
          });
        }
      }

      // Create new connection
      const adAccountIntegrationService = await getAdAccountIntegrationService();
      const connection = await adAccountIntegrationService.connectAdAccount(
        userId,
        platform,
        credentials
      );

      logger.info('Ad account connected successfully', {
        userId,
        connectionId: connection.id,
        platform
      });

      res.status(201).json({
        success: true,
        data: connection,
        message: 'Ad account connected successfully'
      });

    } catch (error: any) {
      logger.error('Ad account connection failed', {
        userId: req.user?.id,
        platform: req.body.platform,
        error: error.message
      });

      if (error.message.includes('Invalid credentials') || error.message.includes('Authentication failed')) {
        return res.status(401).json({
          error: 'Authentication failed',
          message: 'Invalid credentials provided'
        });
      }

      if (error.message.includes('Insufficient permissions')) {
        return res.status(403).json({
          error: 'Insufficient permissions',
          message: 'Account does not have required permissions'
        });
      }

      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to connect ad account'
      });
    }
  }
);

// GET /api/ai/ad-accounts
// List user's connected ad accounts
router.get(
  '/',
  authenticate,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user!.id;
      const platform = req.query.platform as string;
      const status = req.query.status as string;

      const where: any = { userId };
      
      if (platform && ['google', 'facebook', 'microsoft', 'linkedin'].includes(platform)) {
        where.platform = platform;
      }
      
      if (status && ['active', 'expired', 'revoked', 'error'].includes(status)) {
        where.status = status;
      }

      const connections = await AdAccountConnection.findAll({
        where,
        order: [['createdAt', 'DESC']],
        attributes: {
          exclude: ['accessToken', 'refreshToken'] // Don't expose tokens
        }
      });

      res.json({
        success: true,
        data: connections
      });

    } catch (error: any) {
      logger.error('Failed to list ad account connections', {
        userId: req.user?.id,
        error: error.message
      });

      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to retrieve connections'
      });
    }
  }
);

// GET /api/ai/ad-accounts/:connectionId
// Get specific ad account connection
router.get(
  '/:connectionId',
  authenticate,
  validateConnectionId,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const { connectionId } = req.params;
      const userId = req.user!.id;

      const connection = await AdAccountConnection.findOne({
        where: {
          id: connectionId,
          userId
        },
        attributes: {
          exclude: ['accessToken', 'refreshToken'] // Don't expose tokens
        }
      });

      if (!connection) {
        return res.status(404).json({
          error: 'Connection not found'
        });
      }

      res.json({
        success: true,
        data: connection
      });

    } catch (error: any) {
      logger.error('Failed to retrieve ad account connection', {
        userId: req.user?.id,
        connectionId: req.params.connectionId,
        error: error.message
      });

      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to retrieve connection'
      });
    }
  }
);

// POST /api/ai/ad-accounts/:connectionId/sync
// Manually sync ad account data
router.post(
  '/:connectionId/sync',
  authenticate,
  validateConnectionId,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const { connectionId } = req.params;
      const userId = req.user!.id;

      // Verify connection belongs to user
      const connection = await AdAccountConnection.findOne({
        where: {
          id: connectionId,
          userId,
          status: 'active'
        }
      });

      if (!connection) {
        return res.status(404).json({
          error: 'Active connection not found'
        });
      }

      logger.info('Manual sync requested', {
        userId,
        connectionId,
        platform: connection.platform
      });

      // Update sync status
      await connection.updateSyncStatus('syncing');

      // Start sync asynchronously
      setImmediate(async () => {
        try {
          const adAccountIntegrationService = await getAdAccountIntegrationService();
      const adAccountData = await adAccountIntegrationService.syncAdAccountData(connectionId);
          await connection.updateSyncStatus('completed');
          
          logger.info('Manual sync completed', {
            userId,
            connectionId,
            campaignsCount: adAccountData.campaigns.length
          });
        } catch (error: any) {
          await connection.updateSyncStatus('failed', error.message);
          
          logger.error('Manual sync failed', {
            userId,
            connectionId,
            error: error.message
          });
        }
      });

      res.json({
        success: true,
        data: {
          connectionId,
          syncStatus: 'syncing',
          estimatedCompletionTime: '30-60 seconds'
        },
        message: 'Sync started successfully'
      });

    } catch (error: any) {
      logger.error('Failed to start sync', {
        userId: req.user?.id,
        connectionId: req.params.connectionId,
        error: error.message
      });

      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to start sync'
      });
    }
  }
);

// POST /api/ai/ad-accounts/:connectionId/insights
// Generate AI insights for ad account
router.post(
  '/:connectionId/insights',
  authenticate,
  validateInsightsRequest,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const { connectionId } = req.params;
      const { websiteUrl, options = {} } = req.body;
      const userId = req.user!.id;

      // Verify connection belongs to user
      const connection = await AdAccountConnection.findOne({
        where: {
          id: connectionId,
          userId,
          status: 'active'
        }
      });

      if (!connection) {
        return res.status(404).json({
          error: 'Active connection not found'
        });
      }

      logger.info('AI insights requested', {
        userId,
        connectionId,
        websiteUrl,
        options
      });

      // Generate insights
      const adAccountIntegrationService = await getAdAccountIntegrationService();
      const insights = await adAccountIntegrationService.generateAIInsights(
        connectionId,
        websiteUrl,
        options
      );

      logger.info('AI insights generated', {
        userId,
        connectionId,
        confidence: insights.predictions.confidence
      });

      res.json({
        success: true,
        data: insights,
        message: 'AI insights generated successfully'
      });

    } catch (error: any) {
      logger.error('Failed to generate AI insights', {
        userId: req.user?.id,
        connectionId: req.params.connectionId,
        error: error.message
      });

      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to generate insights'
      });
    }
  }
);

// PUT /api/ai/ad-accounts/:connectionId/sync-settings
// Update sync settings for connection
router.put(
  '/:connectionId/sync-settings',
  authenticate,
  validateSyncSettings,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const { connectionId } = req.params;
      const userId = req.user!.id;
      const syncSettings = req.body;

      const connection = await AdAccountConnection.findOne({
        where: {
          id: connectionId,
          userId
        }
      });

      if (!connection) {
        return res.status(404).json({
          error: 'Connection not found'
        });
      }

      // Update sync settings
      const updatedSettings = {
        ...connection.syncSettings,
        ...syncSettings
      };

      await connection.update({
        syncSettings: updatedSettings
      });

      logger.info('Sync settings updated', {
        userId,
        connectionId,
        syncSettings: updatedSettings
      });

      res.json({
        success: true,
        data: {
          connectionId,
          syncSettings: updatedSettings
        },
        message: 'Sync settings updated successfully'
      });

    } catch (error: any) {
      logger.error('Failed to update sync settings', {
        userId: req.user?.id,
        connectionId: req.params.connectionId,
        error: error.message
      });

      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to update sync settings'
      });
    }
  }
);

// DELETE /api/ai/ad-accounts/:connectionId
// Disconnect ad account
router.delete(
  '/:connectionId',
  authenticate,
  validateConnectionId,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const { connectionId } = req.params;
      const userId = req.user!.id;

      const connection = await AdAccountConnection.findOne({
        where: {
          id: connectionId,
          userId
        }
      });

      if (!connection) {
        return res.status(404).json({
          error: 'Connection not found'
        });
      }

      const adAccountIntegrationService = await getAdAccountIntegrationService();
      await adAccountIntegrationService.disconnectAdAccount(connectionId);

      logger.info('Ad account disconnected', {
        userId,
        connectionId,
        platform: connection.platform
      });

      res.json({
        success: true,
        message: 'Ad account disconnected successfully'
      });

    } catch (error: any) {
      logger.error('Failed to disconnect ad account', {
        userId: req.user?.id,
        connectionId: req.params.connectionId,
        error: error.message
      });

      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to disconnect account'
      });
    }
  }
);

// POST /api/ai/ad-accounts/:connectionId/refresh
// Refresh connection tokens
router.post(
  '/:connectionId/refresh',
  authenticate,
  validateConnectionId,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const { connectionId } = req.params;
      const userId = req.user!.id;

      const connection = await AdAccountConnection.findOne({
        where: {
          id: connectionId,
          userId
        }
      });

      if (!connection) {
        return res.status(404).json({
          error: 'Connection not found'
        });
      }

      const adAccountIntegrationService = await getAdAccountIntegrationService();
      const refreshedConnection = await adAccountIntegrationService.refreshConnection(connectionId);

      logger.info('Connection refreshed', {
        userId,
        connectionId,
        platform: connection.platform
      });

      res.json({
        success: true,
        data: {
          connectionId,
          status: refreshedConnection.status,
          tokenExpiry: refreshedConnection.tokenExpiry
        },
        message: 'Connection refreshed successfully'
      });

    } catch (error: any) {
      logger.error('Failed to refresh connection', {
        userId: req.user?.id,
        connectionId: req.params.connectionId,
        error: error.message
      });

      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to refresh connection'
      });
    }
  }
);

export default router;